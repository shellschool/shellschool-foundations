// The objects of Python. How values look in JavaScript:
//   None null, True/False booleans, int number or bigint, str string, everything else an instance of a class below. `cls` is the Python type.
import { frepr, istr, big } from './num.js';
export const T = {}; // the built-in types by name
export const R = { vm: null, ver: 1 }; // the running interpreter, and the version of all classes (for the attribute cache)
let uid = 0x7f1a2c40; const ids = new WeakMap(); export const idOf = (o) => { if (o === null) return 10746592; if (typeof o === 'boolean') return o ? 10744832 : 10744864; if (typeof o === 'number') return 10752232 + Math.abs(o % 1e9) * 32; if (typeof o !== 'object') { let h = 7; for (const c of String(o)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 139700000000000 + h * 16; } let i = ids.get(o); if (!i) { uid += 48; i = 139700000000000 + uid; ids.set(o, i); } return i; };
export const hex12 = (o) => '0x' + idOf(o).toString(16).padStart(12, '0');

export class PyErr extends Error { constructor(exc) { super(); this.exc = exc; } get message() { return errLine(this.exc); } set message(_) { /* made from exc */ } }
export const mkexc = (type, ...args) => new PyExc(typeof type === 'string' ? T[type] : type, args);
export function raise(type, ...args) { throw new PyErr(mkexc(type, ...args)); }
export class PyClass {
  constructor(name, bases = [], o = {}) { this.name = name; this.qual = o.qual ?? name; this.bases = bases; this.d = new PyDict(); this.cls = o.meta ?? T.type; this.native = !!o.native; this.mod = o.mod ?? 'builtins'; this.alloc = 'alloc' in o ? o.alloc : bases[0]?.alloc ?? null; this.make = o.make ?? null; this.mro = null; this.cache = new Map(); this.ver = 0; this.mro = mro(this); this.final = !!o.final; }
}
function mro(c) { // C3 order
  const seqs = [...c.bases.map((b) => [...b.mro]), [...c.bases]].filter((s) => s.length); const out = [c]; while (seqs.some((s) => s.length)) { let pick = null; for (const s of seqs) { if (s.length && !seqs.some((t) => t.indexOf(s[0]) > 0)) { pick = s[0]; break; } } if (!pick) raise('TypeError', `Cannot create a consistent method resolution order (MRO) for bases ${c.bases.map((b) => b.name).join(', ')}`); out.push(pick); for (const s of seqs) if (s[0] === pick) s.shift(); } return out;
}
export class PyFloat { constructor(v) { this.v = v; } }
export class PyTuple { constructor(a) { this.a = a; } }
export class PyList { constructor(a) { this.a = a; } }
export class PyBytes { constructor(b) { this.b = b; } } // Uint8Array
export class PyByteArray { constructor(a) { this.b = a; } } // normal array of numbers or Uint8Array, replaced as a whole when the length changes
export class PyRange { constructor(a, b, s) { this.start = a; this.stop = b; this.step = s; this.n = Math.max(0, Math.ceil((Number(b) - Number(a)) / Number(s))); } at(i) { const r = this.start + i * this.step; return r; } }
export class PySlice { constructor(a, b, c) { this.start = a; this.stop = b; this.step = c; } }
export class PyDict {
  constructor() { this.m = new Map(); }
  static of(o) { const d = new PyDict(); for (const [k, v] of Object.entries(o)) d.m.set(k, [k, v]); return d; }
  get(k) { const e = this.m.get(typeof k === 'number' ? k : hkey(k)); return e === undefined ? undefined : e[1]; }
  set(k, v) { const h = hkey(k); const e = this.m.get(h); if (e !== undefined) e[1] = v; else this.m.set(h, [k, v]); }
  has(k) { return this.m.has(hkey(k)); } del(k) { return this.m.delete(hkey(k)); } get size() { return this.m.size; }
  keys() { const o = []; for (const e of this.m.values()) o.push(e[0]); return o; } vals() { const o = []; for (const e of this.m.values()) o.push(e[1]); return o; } items() { return [...this.m.values()]; }
  copy() { const d = new PyDict(); for (const [h, e] of this.m) d.m.set(h, [e[0], e[1]]); return d; }
}
export class PySet {
  constructor(frozen = false) { this.m = new Map(); this.fz = frozen; this.cls = frozen ? T.frozenset : T.set; }
  static from(arr, fz) { const s = new PySet(fz); for (const x of arr) s.add(x); return s; }
  add(k) { const h = hkey(k); if (!this.m.has(h)) { this.m.set(h, k); this.o = null; } } has(k) { return this.m.has(hkey(k)); } del(k) { this.o = null; return this.m.delete(hkey(k)); } get size() { return this.m.size; }
  order() { // the order in which CPython shows a set: the place of each value in its hash table. Texts get another hash in every run
    if (this.o) return this.o; const v = [...this.m.values()]; if (v.length < 2 || v.length > 5000) return (this.o = v);
    const nums = v.every((x) => typeof x === 'number'); const H = nums ? (x) => (x === -1 ? -2 : x % 2305843009213693951) : (x) => { try { return hashOf(x); } catch { return 0; } };
    const mk = (n) => ({ m: n - 1, t: new Array(n), k: 0 }); const put = (T, [x, h]) => { let p = BigInt.asUintN(64, BigInt(h)); const M = BigInt(T.m), t = T.t; let i = Number(p & M); T.k++; for (;;) { const e = i + 9 <= T.m ? 9 : 0; for (let k = 0; k <= e; k++) if (t[i + k] === undefined) { t[i + k] = [x, h]; return; } p >>= 5n; i = Number((BigInt(i) * 5n + 1n + p) & M); } };
    const grow = (T, want) => { let n = 8; while (n <= want) n *= 2; const N = mk(n); for (const e of T.t) if (e !== undefined) put(N, e); return N; }; let T = mk(8); for (const x of v) { put(T, [x, H(x)]); if (T.k * 5 >= T.m * 3) T = grow(T, T.k > 50000 ? T.k * 2 : T.k * 4); }
    if (this.lit && T.m !== 7) { let n = 8; if (T.k * 5 >= 21) while (n <= T.k * 2) n *= 2; if (n - 1 !== T.m) T = grow(T, T.k * 2); } return (this.o = T.t.filter((e) => e !== undefined).map((e) => e[0]));
  }
}
export class PyObj { constructor(cls) { this.cls = cls; this.d = null; } }
export class PyExc { constructor(cls, args) { this.cls = cls; this.args = args; this.d = null; this.tb = null; this.cause = null; this.ctx = null; this.sup = false; this.notes = null; } }
export class PyFunc { constructor(code, g, defs, kwd, ann, cells) { this.code = code; this.g = g; this.defs = defs; this.kwd = kwd; this.ann = ann; this.cells = cells; this.name = code.name; this.qual = code.qual; this.doc = code.docs; this.d = null; } }
export class PyBuiltin { constructor(name, f, o) { this.name = name; this.f = f; this.min = 0; this.max = Infinity; this.kw = false; this.gen = f.constructor.name === 'GeneratorFunction'; this.owner = null; this.doc = null; Object.assign(this, o); } }
export class PyMethod { constructor(self, f) { this.self = self; this.f = f; } }
export class PyProp { constructor(g, s, d, doc) { this.g = g; this.s = s; this.del = d; this.doc = doc ?? null; } }
export class PyStatic { constructor(f) { this.f = f; } }
export class PyClassM { constructor(f) { this.f = f; } }
export class PyModule { constructor(name, d = new PyDict()) { this.name = name; this.d = d; d.set('__name__', name); if (!d.has('__doc__')) d.set('__doc__', null); } }
export class PyCell { constructor(v) { this.v = v; } }
export class PyGen { constructor(f, name, qual) { this.f = f; this.name = name; this.qual = qual; this.st = 'new'; this.ret = null; } }
export class PyIter { constructor(nx, name = 'iterator', gen = false) { this.nx = nx; this.tn = name; this.gen = gen; } } // nx() gives the next value or DONE. gen: nx is a generator function
export class PySuper { constructor(c, o) { this.c = c; this.o = o; } }
export class PyView { constructor(d, k) { this.dict = d; this.k = k; } }
export class PyAlias { constructor(o, a) { this.o = o; this.a = a; } } // list[int]
export class PyTB { constructor(L) { this.L = L; } }
export class PyMisc { constructor(r) { this.r = r; } } // Ellipsis and NotImplemented
export const DONE = Symbol('done');
// ---------- types ----------
T.object = Object.assign(new PyClass('object', [], { native: true }), { alloc: (c) => new PyObj(c) }); T.type = new PyClass('type', [T.object], { native: true }); T.object.cls = T.type; T.type.cls = T.type; T.type.alloc = null;
export const ntype = (name, o = {}, base = T.object) => (T[name] = new PyClass(name, [base], { native: true, alloc: null, ...o }));
for (const n of ['int', 'float', 'str', 'bytes', 'bytearray', 'list', 'tuple', 'dict', 'set', 'frozenset', 'range', 'slice', 'NoneType', 'ellipsis', 'NotImplementedType', 'function', 'builtin_function_or_method', 'method', 'property', 'staticmethod', 'classmethod', 'module', 'cell', 'generator', 'super', 'traceback', 'frame', 'code', 'dict_keys', 'dict_values', 'dict_items']) ntype(n); ntype('bool', {}, T.int); T.bool.final = true;
T.wrapper = ntype('method_descriptor'); T.alias = new PyClass('GenericAlias', [T.object], { native: true, mod: 'types' });
const P = (C, t) => { C.prototype.cls = t; }; P(PyFloat, T.float); P(PyTuple, T.tuple); P(PyList, T.list); P(PyBytes, T.bytes); P(PyByteArray, T.bytearray); P(PyRange, T.range); P(PySlice, T.slice); P(PyDict, T.dict); P(PyFunc, T.function); P(PyMethod, T.method); P(PyProp, T.property); P(PyStatic, T.staticmethod); P(PyClassM, T.classmethod); P(PyModule, T.module); P(PyCell, T.cell); P(PyGen, T.generator); P(PySuper, T.super); P(PyAlias, T.alias); P(PyTB, T.traceback);
Object.defineProperty(PyBuiltin.prototype, 'cls', { get() { return this.owner && !this.self && !this.stat ? T.wrapper : T.builtin_function_or_method; } });
const iterTypes = new Map(); export const iterType = (n) => { if (!iterTypes.has(n)) iterTypes.set(n, new PyClass(n, [T.object], { native: true, alloc: null })); return iterTypes.get(n); };
Object.defineProperty(PyIter.prototype, 'cls', { get() { return iterType(this.tn); } }); Object.defineProperty(PyView.prototype, 'cls', { get() { return T['dict_' + this.k]; } });
export const Ellipsis = new PyMisc('Ellipsis'), NotImpl = new PyMisc('NotImplemented'); Ellipsis.cls = T.ellipsis; NotImpl.cls = T.NotImplementedType;
// exceptions: name, parent
const EXC = 'BaseException:object Exception:BaseException SystemExit:BaseException KeyboardInterrupt:BaseException GeneratorExit:BaseException StopIteration StopAsyncIteration ArithmeticError ZeroDivisionError:ArithmeticError OverflowError:ArithmeticError FloatingPointError:ArithmeticError AssertionError AttributeError BufferError EOFError ImportError ModuleNotFoundError:ImportError LookupError IndexError:LookupError KeyError:LookupError MemoryError NameError UnboundLocalError:NameError OSError BlockingIOError:OSError ChildProcessError:OSError ConnectionError:OSError BrokenPipeError:ConnectionError ConnectionAbortedError:ConnectionError ConnectionRefusedError:ConnectionError ConnectionResetError:ConnectionError FileExistsError:OSError FileNotFoundError:OSError InterruptedError:OSError IsADirectoryError:OSError NotADirectoryError:OSError PermissionError:OSError ProcessLookupError:OSError TimeoutError:OSError ReferenceError RuntimeError NotImplementedError:RuntimeError RecursionError:RuntimeError SyntaxError IndentationError:SyntaxError TabError:IndentationError SystemError TypeError ValueError UnicodeError:ValueError UnicodeDecodeError:UnicodeError UnicodeEncodeError:UnicodeError Warning UserWarning:Warning DeprecationWarning:Warning RuntimeWarning:Warning SyntaxWarning:Warning FutureWarning:Warning ResourceWarning:Warning EncodingWarning:Warning';
for (const x of EXC.split(' ')) { const [n, p] = x.split(':'); T[n] = new PyClass(n, [T[p ?? 'Exception']], { native: true, alloc: (c, a) => new PyExc(c, a) }); } export const EXCS = EXC.split(' ').map((x) => x.split(':')[0]); T.IOError = T.OSError; T.EnvironmentError = T.OSError;

export const typeOf = (v) => { switch (typeof v) { case 'string': return T.str; case 'number': case 'bigint': return T.int; case 'boolean': return T.bool; case 'object': return v === null ? T.NoneType : v.cls; default: return T.object; } };
const FULL = new Set(['deque', 'defaultdict', 'OrderedDict', 'date', 'datetime', 'time', 'timedelta', 'timezone']); export const cname = (c) => (c.kit || (c.mod === 'datetime' || c.mod === 'collections') && FULL.has(c.name) ? `${c.mod}.${c.name}` : c.name); // the name as it stands in error messages
export const tname = (v) => cname(typeOf(v));
export const isInt = (v) => typeof v === 'number' || typeof v === 'bigint' || typeof v === 'boolean'; export const isNum = (v) => isInt(v) || v instanceof PyFloat;
export const sub = (c, p) => c === p || c.mro.includes(p); export const isa = (v, t) => sub(typeOf(v), t);
export const lookup = (c, n) => { if (c.ver !== R.ver) { c.cache.clear(); c.ver = R.ver; } let v = c.cache.get(n); if (v !== undefined) return v === DONE ? undefined : v; for (const k of c.mro) { const e = k.d.m.get(n); if (e !== undefined) { c.cache.set(n, e[1]); return e[1]; } } c.cache.set(n, DONE); return undefined; };
export const userDef = (c, n) => { if (c.native) return undefined; const v = lookup(c, n); if (v === undefined) return undefined; for (const k of c.mro) if (k.d.m.has(n)) return k.native ? undefined : v; return undefined; }; // a special method that a class of the learner defines
export const prim = (v) => (v instanceof PyObj && v.v !== undefined ? v.v : v); // the plain value inside an instance of class X(int) or X(str)
export const tup = (...a) => new PyTuple(a); export const flo = (x) => new PyFloat(x); export const lst = (a) => new PyList(a);
export const latin = (b) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.slice(i, i + 8192)); return s; }; export const unlatin = (s) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }; export const byt = (x) => new PyBytes(typeof x === 'string' ? unlatin(x) : x);

// ---------- hashing: a value to a key of a JavaScript Map ----------
const enc = (h) => (typeof h === 'string' ? `s${h.length}:${h}` : typeof h === 'number' || typeof h === 'bigint' ? 'n' + h : h === null ? 'N' : 'o' + idOf(h)); const canon = new Map(); let cn = 0;
export function hkey(k) {
  switch (typeof k) { case 'string': return k.charCodeAt(0) === 0 ? '\0s' + k : k; case 'number': case 'bigint': return k; case 'boolean': return k ? 1 : 0; }
  if (k === null) return null; const C = k.constructor; if (C === PyFloat) { const v = k.v; return Number.isInteger(v) ? (v === 0 ? 0 : Number.isSafeInteger(v) ? v : BigInt(v)) : v; }
  if (C === PyTuple && !userDef(k.cls, '__hash__')) return '\0t' + k.a.map((x) => enc(hkey(x))).join(','); if (C === PyBytes) return '\0b' + latin(k.b); if (C === PySet && k.fz) return '\0f' + [...k.m.keys()].map(enc).sort().join(); if (C === PyRange) return `\0r${k.n && k.start},${k.n},${k.n > 1 && k.step}`; if (C === PyMethod) return `\0m${enc(hkey(k.f))}${idOf(k.self)}`;
  const c = k.cls; const h = lookup(c, '__hash__'); if (h === null || [PyList, PyDict, PySet, PyByteArray].includes(C) && c.native || (!userDef(c, '__hash__') && (userDef(c, '__eq__') || [PyList, PyDict, PySet, PyByteArray].includes(C)))) raise('TypeError', `unhashable type: '${c.name}'`);
  if (userDef(c, '__hash__')) { const n = R.vm.callSync(h, [k]); if (!isInt(n)) raise('TypeError', '__hash__ method should return an integer'); if (!userDef(c, '__eq__')) return k; const l = canon.get(n) ?? []; for (const [o, i] of l) if (eq(o, k)) return i; const i = `\0u${++cn}`; l.push([k, i]); canon.set(n, l); return i; }
  if (k.v !== undefined && C === PyObj) return hkey(k.v); return k;
}
export function hashOf(k) { // the number that hash() shows
  const p = prim(k); if (isInt(p)) { const b = big(typeof p === 'boolean' ? +p : p); const M = 2305843009213693951n; let r = b < 0n ? -(-b % M) : b % M; if (r === -1n) r = -2n; return Number(r); } if (k instanceof PyFloat) { if (Number.isInteger(k.v)) return hashOf(Number.isSafeInteger(k.v) ? k.v : BigInt(k.v)); if (!Number.isFinite(k.v)) return k.v > 0 ? 314159 : k.v < 0 ? -314159 : 0; }
  const h = userDef(typeOf(k), '__hash__'); if (h) return R.vm.callSync(h, [k]); const x = hkey(k); if (typeof x === 'object' && x !== null) return Math.floor(idOf(x) / 16); let a = 0xcbf29ce4 ^ R.vm.seed, b = 0x9e3779b9; for (const ch of String(x)) { a = Math.imul(a ^ ch.codePointAt(0), 0x01000193); b = Math.imul(b ^ a, 0x85ebca6b) + 7; } return Number(BigInt.asIntN(64, (BigInt(a >>> 0) << 32n) | BigInt(b >>> 0)) >> 3n);
}
// ---------- equality and order ----------
export function eq(a, b) {
  if (a === b) return !(a instanceof PyFloat && Number.isNaN(a.v)); const ta = typeof a, tb = typeof b; if (ta !== 'object' && tb !== 'object') { if (ta === 'string' || tb === 'string') return false; return a == b; }
  if (a === null || b === null) { const o = a ?? b; if (!(o instanceof PyObj)) return false; }
  if (ta === 'object' && a !== null) { const u = userDef(a.cls, '__eq__'); if (u) { const r = R.vm.callSync(u, [a, b]); if (r !== NotImpl) return truth(r); } } if (tb === 'object' && b !== null) { const u = userDef(b.cls, '__eq__'); if (u) { const r = R.vm.callSync(u, [b, a]); if (r !== NotImpl) return truth(r); } }
  a = prim(a); b = prim(b); if (a === null || b === null) return a === b; if (typeof a !== 'object' && typeof b !== 'object') return typeof a === 'string' || typeof b === 'string' ? a === b : a == b;
  if (a instanceof PyFloat || b instanceof PyFloat) { if (!isNum(a) || !isNum(b)) return false; const x = a instanceof PyFloat ? a.v : a, y = b instanceof PyFloat ? b.v : b; if (typeof x === 'bigint' || typeof y === 'bigint') return x == y; return +x === +y; }
  if (typeof a !== 'object' || typeof b !== 'object') return false;
  if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) { if (a.a.length !== b.a.length) return false; deep(1); try { for (let i = 0; i < a.a.length; i++) if (a.a[i] !== b.a[i] && !eq(a.a[i], b.a[i])) return false; } finally { deep(-1); } return true; }
  if (a instanceof PyDict && b instanceof PyDict) { if (a.size !== b.size) return false; deep(1); try { for (const [h, e] of a.m) { const o = b.m.get(h); if (!o || !eq(e[1], o[1])) return false; } } finally { deep(-1); } return true; }
  if (a instanceof PySet && b instanceof PySet) { if (a.size !== b.size) return false; for (const h of a.m.keys()) if (!b.m.has(h)) return false; return true; }
  if ((a instanceof PyBytes || a instanceof PyByteArray) && (b instanceof PyBytes || b instanceof PyByteArray)) { if (a.b.length !== b.b.length) return false; for (let i = 0; i < a.b.length; i++) if (a.b[i] !== b.b[i]) return false; return true; }
  if (a instanceof PyRange && b instanceof PyRange) return hkey(a) === hkey(b); if (a instanceof PyView && b instanceof PyView && a.k !== 'values') return a.dict.size === b.dict.size && viewArr(a).every((x) => viewHas(b, x)); if (a instanceof PyView && b instanceof PySet) return a.k === 'keys' && a.dict.size === b.size && viewArr(a).every((x) => b.has(x)); if (b instanceof PyView && a instanceof PySet) return eq(b, a);
  if (a instanceof PySlice && b instanceof PySlice) return eq(a.start, b.start) && eq(a.stop, b.stop) && eq(a.step, b.step); if (a instanceof PyMethod && b instanceof PyMethod) return a.self === b.self && a.f === b.f; if (a instanceof PyAlias && b instanceof PyAlias) return a.o === b.o && eq(tup(...a.a), tup(...b.a)); return false;
}
let dep = 0; const deep = (n) => { dep += n; if (dep > 900) { dep = 0; raise('RecursionError', 'maximum recursion depth exceeded in comparison'); } };
export const viewArr = (v) => (v.k === 'keys' ? v.dict.keys() : v.k === 'values' ? v.dict.vals() : v.dict.items().map((e) => tup(e[0], e[1]))); export const viewHas = (v, x) => { if (v.k === 'keys') return v.dict.has(x); if (v.k === 'items') { if (!(x instanceof PyTuple) || x.a.length !== 2) return false; const y = v.dict.get(x.a[0]); return y !== undefined && eq(y, x.a[1]); } return v.dict.vals().some((y) => eq(x, y)); };
const cmpStr = (a, b) => { if (a === b) return 0; const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) { const x = a.charCodeAt(i), y = b.charCodeAt(i); if (x !== y) { const hx = x >= 0xd800 && x < 0xe000, hy = y >= 0xd800 && y < 0xe000; return hx !== hy ? (hx ? 1 : -1) : x < y ? -1 : 1; } } return a.length < b.length ? -1 : 1; };
const DUN = { '<': '__lt__', '<=': '__le__', '>': '__gt__', '>=': '__ge__' }, SWAP = { '<': '>', '<=': '>=', '>': '<', '>=': '<=' }; const ord = (op, c) => (op === '<' ? c < 0 : op === '<=' ? c <= 0 : op === '>' ? c > 0 : c >= 0);
export function cmp(op, a, b) { // < <= > >=. The result can be any object when a class defines it
  if (typeof a === 'number' && typeof b === 'number') return ord(op, a - b); if (typeof a === 'string' && typeof b === 'string') return ord(op, cmpStr(a, b));
  const ta = typeOf(a), tb = typeOf(b); if (!ta.native || !tb.native) { const L = userDef(ta, DUN[op]), Q = userDef(tb, DUN[SWAP[op]]); const first = Q && tb !== ta && sub(tb, ta); if (first) { const r = R.vm.callSync(Q, [b, a]); if (r !== NotImpl) return r; } if (L) { const r = R.vm.callSync(L, [a, b]); if (r !== NotImpl) return r; } if (Q && !first) { const r = R.vm.callSync(Q, [b, a]); if (r !== NotImpl) return r; } }
  const x = prim(a), y = prim(b); if (isNum(x) && isNum(y)) { const u = x instanceof PyFloat ? x.v : x, w = y instanceof PyFloat ? y.v : y; if (Number.isNaN(u) || Number.isNaN(w)) return false; return op === '<' ? u < w : op === '<=' ? u <= w : op === '>' ? u > w : u >= w; } if (typeof x === 'string' && typeof y === 'string') return ord(op, cmpStr(x, y));
  if ((x instanceof PyList && y instanceof PyList) || (x instanceof PyTuple && y instanceof PyTuple)) { const p = x.a, q = y.a; for (let i = 0; i < Math.min(p.length, q.length); i++) if (!eq(p[i], q[i])) return cmp(op, p[i], q[i]); return ord(op, p.length - q.length); }
  if (x instanceof PySet && y instanceof PySet) { const le = (s, t) => { for (const h of s.m.keys()) if (!t.m.has(h)) return false; return true; }; return op === '<=' ? le(x, y) : op === '<' ? x.size < y.size && le(x, y) : op === '>=' ? le(y, x) : y.size < x.size && le(y, x); }
  if (x instanceof PyView && (y instanceof PyView || y instanceof PySet)) return cmp(op, PySet.from(viewArr(x)), y instanceof PySet ? y : PySet.from(viewArr(y))); if ((x instanceof PyBytes || x instanceof PyByteArray) && (y instanceof PyBytes || y instanceof PyByteArray)) return ord(op, cmpStr(latin(x.b), latin(y.b)));
  raise('TypeError', `'${op}' not supported between instances of '${ta.name}' and '${tb.name}'`);
}
export function truth(v) {
  switch (typeof v) { case 'boolean': return v; case 'number': return v !== 0; case 'string': return v !== ''; case 'bigint': return true; } if (v === null) return false; const c = v.cls;
  if (!c.native) { const b = userDef(c, '__bool__'); if (b) { const r = R.vm.callSync(b, [v]); if (typeof r !== 'boolean') raise('TypeError', `__bool__ should return bool, returned ${tname(r)}`); return r; } const l = userDef(c, '__len__'); if (l) return truth(R.vm.callSync(l, [v])); if (v.v !== undefined) return truth(v.v); }
  if (v instanceof PyFloat) return v.v !== 0; if (v instanceof PyList || v instanceof PyTuple) return v.a.length > 0; if (v instanceof PyDict || v instanceof PySet) return v.m.size > 0; if (v instanceof PyBytes || v instanceof PyByteArray) return v.b.length > 0; if (v instanceof PyRange) return v.n > 0; if (v instanceof PyView) return v.dict.size > 0; if (v.len) return v.len() > 0; return true;
}
// ---------- text ----------
const PRINT = /[\p{C}\p{Z}]/u; const EC = { '\n': '\\n', '\r': '\\r', '\t': '\\t', '\\': '\\\\' };
export function strRepr(s, ascii = false) { const q = s.includes("'") && !s.includes('"') ? '"' : "'"; if (!ascii && /^[ !#-&(-\[\]-~]*$/.test(s)) return q + s + q; let o = q; for (const c of s) { if (c === q) o += '\\' + c; else if (EC[c]) o += EC[c]; else { const p = c.codePointAt(0); if (p >= 32 && p < 127) o += c; else if (p > 126 && !ascii && !PRINT.test(c)) o += c; else o += p < 256 ? '\\x' + p.toString(16).padStart(2, '0') : p < 65536 ? '\\u' + p.toString(16).padStart(4, '0') : '\\U' + p.toString(16).padStart(8, '0'); } } return o + q; }
export function bytesRepr(b) { let sq = false, dq = false; for (const x of b) { if (x === 39) sq = true; if (x === 34) dq = true; } const q = sq && !dq ? '"' : "'"; let o = 'b' + q; for (const x of b) { const c = String.fromCharCode(x); o += c === q || c === '\\' ? '\\' + c : c === '\n' ? '\\n' : c === '\r' ? '\\r' : c === '\t' ? '\\t' : x < 32 || x > 126 ? '\\x' + x.toString(16).padStart(2, '0') : c; } return o + q; }
const busy = new Set(); const guard = (o, t, f) => { if (busy.has(o)) return t; if (busy.size > 400) { busy.clear(); raise('RecursionError', 'maximum recursion depth exceeded while getting the repr of an object'); } busy.add(o); try { return f(); } finally { busy.delete(o); } };
const q2 = (c) => (c.mod === 'builtins' ? c.qual : `${c.mod}.${c.qual}`);
export function repr(v) {
  switch (typeof v) { case 'string': return strRepr(v); case 'number': return String(v); case 'boolean': return v ? 'True' : 'False'; case 'bigint': return istr(v); case 'undefined': return '<undefined>'; } if (v === null) return 'None';
  const c = v.cls; if (!c.native) { const u = userDef(c, '__repr__'); if (u) { const r = R.vm.callSync(u, [v]); if (typeof prim(r) !== 'string') raise('TypeError', `__repr__ returned non-string (type ${tname(r)})`); return prim(r); } if (v instanceof PyObj && v.v !== undefined) return repr(v.v); } if (v.rep) return v.rep();
  const L = (a) => a.map(repr).join(', ');
  if (v instanceof PyFloat) return frepr(v.v); if (v instanceof PyList) return guard(v, '[...]', () => `[${L(v.a)}]`); if (v instanceof PyTuple) return guard(v, '(...)', () => (v.a.length === 1 ? `(${repr(v.a[0])},)` : `(${L(v.a)})`)); if (v instanceof PyDict) return guard(v, '{...}', () => `{${v.items().map(([k, x]) => `${repr(k)}: ${repr(x)}`).join(', ')}}`);
  if (v instanceof PySet) return guard(v, `${c.name}(...)`, () => { const b = v.size ? `{${L(v.order())}}` : ''; return v.size && !v.fz && c.native ? b : `${c.name}(${b})`; }); if (v instanceof PyBytes) return bytesRepr(v.b); if (v instanceof PyByteArray) return `bytearray(${bytesRepr(v.b)})`; if (v instanceof PyRange) return `range(${v.start}, ${v.stop}${v.step === 1 ? '' : ', ' + v.step})`; if (v instanceof PySlice) return `slice(${repr(v.start)}, ${repr(v.stop)}, ${repr(v.step)})`;
  if (v instanceof PyExc) return `${c.name}(${v.args.length === 1 ? repr(v.args[0]) : L(v.args)})`; if (v instanceof PyMisc) return v.r; if (v instanceof PyClass) return `<class '${q2(v)}'>`; if (v instanceof PyFunc) return `<function ${v.qual} at ${hex12(v)}>`; if (v instanceof PyBuiltin) return v.owner && v.self === undefined ? `<method '${v.name}' of '${v.owner.name}' objects>` : v.self !== undefined && !(v.self instanceof PyModule) ? `<built-in method ${v.name} of ${tname(v.self)} object at ${hex12(v.self)}>` : v.name === 'help' && !v.owner ? 'Type help() for interactive help, or help(object) for help about object.' : `<built-in function ${v.name}>`;
  if (v instanceof PyMethod) return v.f instanceof PyBuiltin ? `<built-in method ${v.f.name} of ${tname(v.self)} object at ${hex12(v.self)}>` : `<bound method ${v.f.qual ?? v.f.name} of ${repr(v.self)}>`; if (v instanceof PyModule) { const f = v.d.get('__file__'); return `<module '${v.name}'${f ? ` from ${strRepr(f)}` : ' (built-in)'}>`; } if (v instanceof PyView) return guard(v.dict, '...', () => `dict_${v.k}([${L(viewArr(v))}])`); if (v instanceof PyGen) return `<generator object ${v.qual} at ${hex12(v)}>`; if (v instanceof PyAlias) return v.o?.rep?.() === 'Union' ? v.a.map((x) => (x instanceof PyClass ? (x.mod === 'builtins' ? x.name : q2(x)) : repr(x))).join(' | ') : `${v.o instanceof PyClass ? (v.o.mod === 'builtins' ? v.o.name : q2(v.o)) : repr(v.o)}[${v.a.map((x) => (x instanceof PyClass ? (x.mod === 'builtins' ? x.name : q2(x)) : x instanceof PyList ? `[${x.a.map((y) => (y instanceof PyClass ? y.name : repr(y))).join(', ')}]` : x === Ellipsis ? '...' : repr(x))).join(', ')}]`; if (v instanceof PySuper) return `<super: ${repr(v.c)}, <${tname(v.o)} object>>`;
  return `<${q2(c)} object at ${hex12(v)}>`;
}
export function str(v) {
  if (typeof v === 'string') return v; if (typeof v !== 'object' || v === null) return repr(v); const c = v.cls; if (!c.native) { const u = userDef(c, '__str__'); if (u) { const r = R.vm.callSync(u, [v]); if (typeof prim(r) !== 'string') raise('TypeError', `__str__ returned non-string (type ${tname(r)})`); return prim(r); } if (typeof v.v === 'string' && v instanceof PyObj && !userDef(c, '__repr__')) return v.v; }
  if (v instanceof PyExc) { if (v.strf) return v.strf(); if (sub(c, T.KeyError) && v.args.length === 1) return repr(v.args[0]); if (v.args.length === 0) return ''; if (sub(c, T.OSError) && v.args.length >= 2 && v.en !== undefined) return `[Errno ${str(v.en)}] ${str(v.es)}${v.fn != null ? `: ${repr(v.fn)}` : ''}${v.fn2 != null ? ` -> ${repr(v.fn2)}` : ''}`; if (v.args.length === 1) return str(v.args[0]); return repr(new PyTuple(v.args)); }
  if (v.stri) return v.stri(); return repr(v);
}
export const errLine = (e) => { let s; try { s = str(e); } catch { s = '<exception str() failed>'; } const c = e.cls; const n = (['builtins', '__main__'].includes(c.mod) ? '' : c.mod + '.') + c.qual; return s ? `${n}: ${s}` : n; };
