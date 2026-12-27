// The interpreter: runs bytecode in small slices, so the page never freezes and Ctrl+C always works.
import { T, R, PyFloat, PyTuple, PyList, PyBytes, PyDict, PySet, PyObj, PyExc, PyErr, PyFunc, PyBuiltin, PyMethod, PyProp, PyStatic, PyClassM, PyModule, PyCell, PyGen, PyIter, PySuper, PyClass, PySlice, PyAlias, PyTB, PyRange, Ellipsis, DONE, raise, mkexc, typeOf, tname, lookup, userDef, sub, isa, prim, eq, cmp, truth, repr, str, unlatin, strRepr } from './obj.js';
import { BINOPS, CMPS, Code } from './compile.js';
import { nbin, binG, getitem, setitem, delitem, contains, unary, iter, fast, TAIL } from './ops.js';
import { format, ascii } from './fmt.js';
import { iadd, isub, imul } from './num.js';

export class Call { constructor(f, a, kw) { this.f = f; this.a = a; this.kw = kw; } } // what a built-in generator function can ask for: call this
export class Resume { constructor(gen, val, exc) { this.gen = gen; this.val = val; this.exc = exc; } } // continue this generator
export class Wait { constructor(o) { Object.assign(this, o); } } // { until: time } or { ready: () => bool } or { promise }
export const TICK = Symbol('tick');
class Frame {
  constructor(code, G) { this.code = code; this.pc = 0; this.sp = 0; this.S = []; this.L = null; this.C = null; this.G = G; this.N = null; this.B = null; this.H = null; this.back = null; this.mode = 0; this.jt = 0; this.retv = undefined; this.g = undefined; this.inp = undefined; this.exc = null; this.gen = null; this.base = false; this.depth = 0; this.fn = null; this.line = 0; this.req = undefined; }
}
export const bi = (name, min, max, f, o) => new PyBuiltin(name, f, { min, max: max ?? min, ...o });
// a signature: "a b=None / *args c=1 **kw". The function gets one array with a value for each name
const CSTYLE = new Set(['int', 'print', 'open', 'round', 'pow', 'compile']);
export function sg(name, spec, f, consts = {}) {
  const P = []; let kwo = false, posonly = 0, star = -1, dstar = -1; for (const w of spec.split(/\s+/).filter(Boolean)) { if (w === '/') { posonly = P.length; continue; } if (w === '*') { kwo = true; continue; } if (w.startsWith('**')) { dstar = P.length; P.push({ n: w.slice(2) }); continue; } if (w[0] === '*') { star = P.length; P.push({ n: w.slice(1) }); kwo = true; continue; } const [n, d] = w.split('='); P.push({ n, kwo, d: d === undefined ? undefined : d in consts ? consts[d] : { None: null, True: true, False: false }[d] ?? (d === 'None' ? null : /^-?\d+$/.test(d) ? +d : d === "''" ? '' : d === "' '" ? ' ' : d), opt: d !== undefined }); }
  const pos = P.map((p, i) => i).filter((i) => !P[i].kwo && i !== star && i !== dstar); const bind = (a, kw) => { const o = new Array(P.length).fill(undefined); if (a.length > pos.length && star < 0) raise('TypeError', pos.length ? `${name}() takes ${P.some((p) => p.opt) ? 'at most' : 'exactly'} ${pos.length} argument${pos.length > 1 ? 's' : ''} (${a.length} given)` : `${name}() takes no positional arguments`); for (let i = 0; i < pos.length && i < a.length; i++) o[pos[i]] = a[i]; if (star >= 0) o[star] = a.slice(pos.length); if (dstar >= 0) o[dstar] = new PyDict(); if (kw) for (const [k, v] of kw.items()) { const i = P.findIndex((p, j) => p.n === k && j >= posonly && j !== star && j !== dstar); if (i < 0) { if (dstar < 0) raise('TypeError', CSTYLE.has(name) ? `'${k}' is an invalid keyword argument for ${name}()` : `${name}() got an unexpected keyword argument '${k}'`); o[dstar].set(k, v); continue; } if (o[i] !== undefined) raise('TypeError', `argument for ${name}() given by name ('${k}') and position (${pos.indexOf(i) + 1})`); o[i] = v; } for (let i = 0; i < P.length; i++) if (o[i] === undefined) { if (P[i].opt) o[i] = P[i].d; else if (i !== star && i !== dstar) raise('TypeError', `${name}() missing required argument '${P[i].n}' (pos ${i + 1})`); } return o; };
  const gen = f.constructor.name === 'GeneratorFunction'; const b = new PyBuiltin(name, gen ? function* (a, kw, vm) { return yield* f(bind(a, kw), vm); } : (a, kw, vm) => f(bind(a, kw), vm), { kw: true }); return b;
}
const an = (n) => `${n} argument${n === 1 ? '' : 's'}`; const andList = (L) => L.map((x) => `'${x}'`).reduce((s, x, i, a) => (i === 0 ? x : i === a.length - 1 ? (a.length > 2 ? `${s}, and ${x}` : `${s} and ${x}`) : `${s}, ${x}`), '');
export class VM {
  constructor(host) { this.host = host; this.th = null; this.threads = []; this.tail = null; this.nf = null; this.n = 1000; this.deadline = Infinity; this.dbg = null; this.nest = 0; this.maxdepth = 1000; this.seed = 1; this.builtins = null; this.modules = new PyDict(); this.path = new PyList([]); this.steps = 0; this.warned = new Set(); }
  // ---------- attributes ----------
  attr(o, n) { // the value, undefined, or TAIL when a function has to run
    if (o instanceof PyClass) return this.cattr(o, n); if (o instanceof PySuper) { const m = typeOf(o.o) === o.o?.cls && o.o instanceof PyClass && sub(o.o, o.c) ? o.o.mro : typeOf(o.o).mro; for (let i = m.indexOf(o.c) + 1; i < m.length; i++) { const e = m[i].d.m.get(n); if (e) return this.bind(e[1], o.o, typeOf(o.o)); } return undefined; }
    const c = typeOf(o); const t = lookup(c, n); if (t !== undefined && t !== null && t instanceof PyProp) { if (t.g === null) raise('AttributeError', `property '${n}' of '${c.name}' object has no getter`); this.tail = [t.g, [o]]; return TAIL; }
    const obj = o !== null && typeof o === 'object'; if (obj && t instanceof PyObj && userDef(t.cls, '__set__') && userDef(t.cls, '__get__')) { this.tail = [lookup(t.cls, '__get__'), [t, o, c]]; return TAIL; }
    if (obj && o.d instanceof PyDict) { const e = o.d.m.get(n); if (e !== undefined) return e[1]; } if (t !== undefined) return this.bind(t, o, c); if (o instanceof PyMethod && o.f instanceof PyFunc && o.f.d instanceof PyDict) { const e = o.f.d.m.get(n); if (e !== undefined) return e[1]; } const s = this.special(o, n, c); if (s !== undefined) return s; if (!c.native) { const g = userDef(c, '__getattr__'); if (g) { this.tail = [g, [o, n]]; return TAIL; } } return undefined;
  }
  bind(t, o, c) { if (t instanceof PyFunc) return new PyMethod(o, t); if (t instanceof PyBuiltin) return t.stat || !t.owner ? t : new PyMethod(o, t); if (t instanceof PyStatic) return t.f; if (t instanceof PyClassM) return new PyMethod(c, t.f); if (t instanceof PyProp && t.g) { this.tail = [t.g, [o]]; return TAIL; } if (t instanceof PyObj) { const g = userDef(t.cls, '__get__'); if (g) { this.tail = [g, [t, o, c]]; return TAIL; } } return t; }
  special(o, n, c) {
    if (n === '__class__') return c; for (const k of c.mro) if (k.gs && Object.hasOwn(k.gs, n)) return k.gs[n](o); if (n === '__dict__') { if (o instanceof PyModule) return o.d; if (o !== null && typeof o === 'object' && (!c.native || o.d)) return (o.d ??= new PyDict()); return undefined; } if (n === '__doc__') return lookup(c, '__doc__') ?? null; if (n === '__module__' && !(o instanceof PyFunc)) return c.mod; return undefined;
  }
  cattr(o, n) {
    const mt = o.cls !== T.type ? lookup(o.cls, n) : undefined; if (mt instanceof PyProp) { this.tail = [mt.g, [o]]; return TAIL; } const v = lookup(o, n); if (v !== undefined) { if (v instanceof PyStatic) return v.f; if (v instanceof PyClassM) return new PyMethod(o, v.f); if (v instanceof PyBuiltin && v.cm) return new PyMethod(o, v); if (v instanceof PyObj && userDef(v.cls, '__get__')) { this.tail = [lookup(v.cls, '__get__'), [v, null, o]]; return TAIL; } return v; }
    switch (n) { case '__name__': return o.name; case '__qualname__': return o.qual; case '__module__': return o.mod; case '__mro__': return new PyTuple([...o.mro]); case '__bases__': return new PyTuple([...o.bases]); case '__base__': return o.bases[0] ?? null; case '__dict__': return o.d; case '__doc__': return null; case '__class__': return o.cls; case '__annotations__': { let a = o.d.get(n); if (!a) { if (o.native) return undefined; a = new PyDict(); o.d.set(n, a); } return a; } case 'mro': return bi('mro', 0, 0, () => new PyList([...o.mro])); case '__subclasses__': return bi('__subclasses__', 0, 0, () => new PyList([...(o.subs ?? [])])); case '__abstractmethods__': return o.abs ? PySet.from(o.abs, true) : undefined; }
    if (mt !== undefined) return this.bind(mt, o, o.cls); const tv = lookup(T.type, n); if (tv !== undefined) return this.bind(tv, o, o.cls); const g = o.cls !== T.type && userDef(o.cls, '__getattr__'); if (g) { this.tail = [g, [o, n]]; return TAIL; } return undefined;
  }
  noattr(o, n) { const m = o instanceof PyModule ? `module '${o.name}' has no attribute '${n}'` : o instanceof PyClass ? `type object '${o.name}' has no attribute '${n}'` : `'${o instanceof PySuper ? 'super' : tname(o)}' object has no attribute '${n}'`; const e = mkexc('AttributeError', o instanceof PyModule && o.loading && o.d.get('__file__') ? `partially initialized module '${o.name}' has no attribute '${n}' (most likely due to a circular import)` : m); e.an = n; e.ao = o; throw new PyErr(e); }
  getattr(o, n, dflt) { const v = this.attr(o, n); if (v === TAIL) { const [f, a] = this.tail; if (dflt === undefined) return this.callSync(f, a); try { return this.callSync(f, a); } catch (e) { if (e instanceof PyErr && sub(e.exc.cls, T.AttributeError)) return dflt; throw e; } } if (v === undefined) { if (dflt !== undefined) return dflt; this.noattr(o, n); } return v; }
  setattr(o, n, v) { // null, or TAIL
    if (o instanceof PyClass) { if (o.native) raise('TypeError', `cannot set '${n}' attribute of immutable type '${o.name}'`); const ms = o.cls !== T.type && userDef(o.cls, '__setattr__'); if (ms) { this.tail = [ms, [o, n, v]]; return TAIL; } if (n === '__name__') o.name = v; else if (n === '__qualname__') o.qual = v; else if (n === '__module__') o.mod = v; o.d.set(n, v); R.ver++; return null; }
    const c = typeOf(o); if (!c.native) { const u = userDef(c, '__setattr__'); if (u) { this.tail = [u, [o, n, v]]; return TAIL; } } return this.setraw(o, n, v, c);
  }
  setraw(o, n, v, c = typeOf(o)) {
    const t = lookup(c, n); if (t instanceof PyProp) { if (t.s === null) raise('AttributeError', `property '${n}' of '${c.name}' object has no setter`); this.tail = [t.s, [o, v]]; return TAIL; } if (t instanceof PyObj && userDef(t.cls, '__set__')) { this.tail = [lookup(t.cls, '__set__'), [t, o, v]]; return TAIL; }
    if (n === '__class__' && o instanceof PyObj) { o.cls = v; return null; } for (const k of c.mro) if (k.ss && Object.hasOwn(k.ss, n)) { k.ss[n](o, v); return null; } if (o === null || typeof o !== 'object' || ((c.native || c.kit) && !(o instanceof PyModule || o instanceof PyFunc || o instanceof PyExc || o.free))) { if (t !== undefined && !(t instanceof PyObj)) raise('AttributeError', `'${c.name}' object attribute '${n}' is read-only`); this.noattr(o, n); }
    if (c.slots && !c.slots.has(n)) this.noattr(o, n); (o.d ??= new PyDict()).set(n, v); return null;
  }
  delattr(o, n) { if (o instanceof PyClass) { if (!o.d.del(n)) this.noattr(o, n); R.ver++; return null; } const c = typeOf(o); const u = userDef(c, '__delattr__'); if (u) { this.tail = [u, [o, n]]; return TAIL; } const t = lookup(c, n); if (t instanceof PyProp) { if (!t.del) raise('AttributeError', `property '${n}' of '${c.name}' object has no deleter`); this.tail = [t.del, [o]]; return TAIL; } if (o === null || typeof o !== 'object' || !o.d || !o.d.del(n)) this.noattr(o, n); return null; }
  getitem(a, i) { const v = getitem(this, a, i); return v === TAIL ? this.callSync(...this.tail) : v; }
  setitem(a, i, v) { const r = setitem(this, a, i, v); return r === TAIL ? this.callSync(...this.tail) : r; }
  // ---------- calls ----------
  // a value, or undefined after setting this.nf to a new frame that has to run
  enter(f, a, kw) {
    if (f instanceof PyFunc) { const fr = this.frame(f, a, kw); if (f.code.gen) { const g = new PyGen(fr, f.name, f.qual); fr.gen = g; return g; } this.nf = fr; return undefined; }
    if (f instanceof PyBuiltin) return this.native(f, a, kw); if (f instanceof PyMethod) { a.unshift(f.self); return this.enter(f.f, a, kw); } if (f instanceof PyClass) return this.construct(f, a, kw);
    if (f instanceof PyAlias) return this.enter(f.o, a, kw); if (f instanceof PyStatic) return this.enter(f.f, a, kw); const c = f !== null && typeof f === 'object' ? userDef(f.cls, '__call__') : undefined; if (c) return this.enter(c, [f, ...a], kw); if (f?.call) return this.native(f.call, a, kw); raise('TypeError', `'${tname(f)}' object is not callable`);
  }
  native(f, a, kw) {
    const n = a.length; if (kw !== null && kw !== undefined && kw.size && !f.kw) raise('TypeError', `${f.owner && !f.stat ? f.owner.name + '.' : ''}${f.name}() takes no keyword arguments`);
    if (n < f.min || n > f.max) { const o = f.owner && !f.stat ? 1 : 0, g = n - o, lo = f.min - o, hi = f.max - o; const nm = o ? `${f.owner.name}.${f.name}` : f.name; if (o && n === 0) raise('TypeError', `unbound method ${nm}() needs an argument`); if (hi === 0) raise('TypeError', `${nm}() takes no arguments (${g} given)`); if (lo === hi) raise('TypeError', hi === 1 ? `${nm}() takes exactly one argument (${g} given)` : `${f.name} expected ${an(hi)}, got ${g}`); raise('TypeError', g < lo ? `${f.name} expected at least ${an(lo)}, got ${g}` : `${f.name} expected at most ${an(hi)}, got ${g}`); }
    const r = f.f(a, kw, this); if (f.gen) return this.start(r); return r === undefined ? null : r;
  }
  start(g) { // run a built-in generator function until it needs something
    const r = g.next(); if (r.done) return r.value === undefined ? null : r.value; const f = new Frame(null, null); f.g = g; f.req = r.value; this.nf = f; return undefined;
  }
  *callG(f, a, kw) { if (f instanceof PyBuiltin && !f.gen) return this.native(f, a, kw); return yield new Call(f, a, kw); }
  callSync(f, a, kw) { // runs inside JavaScript code: cannot wait and cannot be stopped with Ctrl+C, so it has a time limit
    const th = this.th; const v = this.enter(f, a, kw); if (v !== undefined) return v; const nf = this.nf; const save = th.f; nf.back = save; nf.base = true; nf.mode = 0; nf.depth = (save?.depth ?? 0) + 1; if (nf.depth > this.maxdepth) raise('RecursionError', 'maximum recursion depth exceeded'); th.f = nf; const d = this.deadline; if (!this.nest) this.syncEnd = performance.now() + 4000; this.nest++; try { return this.run(th, true); } finally { this.nest--; th.f = save; this.deadline = d; }
  }
  frame(fn, a, kw) { // bind the arguments
    const c = fn.code; const f = new Frame(c, fn.g); f.fn = fn; const L = (f.L = new Array(c.nvars)); const n = a.length, argc = c.argc;
    if (n === argc && !kw && c.kwonly === 0 && !c.star && !c.kw) { for (let i = 0; i < n; i++) L[i] = a[i]; } else this.bindArgs(fn, c, L, a, kw);
    if (c.cells.length) { const C = (f.C = new Array(c.cells.length)); for (let i = 0; i < c.ncells; i++) C[i] = new PyCell(undefined); for (let i = c.ncells; i < C.length; i++) C[i] = fn.cells[i - c.ncells]; if (c.cellargs) for (const [i, j] of c.cellargs) C[j].v = L[i]; } return f;
  }
  bindArgs(fn, c, L, a, kw) {
    const n = a.length, argc = c.argc, q = fn.qual, V = c.vars; const kwIdx = argc + c.kwonly + (c.star ? 1 : 0); for (let i = 0; i < Math.min(n, argc); i++) L[i] = a[i]; if (c.star) L[argc + c.kwonly] = new PyTuple(a.slice(argc)); let extra = null; if (c.kw) L[kwIdx] = extra = new PyDict(); const ND = fn.defs.length;
    if (kw) for (const [k, v] of kw.items()) { let i = V.indexOf(k); if (i < 0 || i >= argc + c.kwonly || i < c.posonly) { if (extra) { extra.set(k, v); continue; } if (i >= 0 && i < c.posonly) raise('TypeError', `${q}() got some positional-only arguments passed as keyword arguments: '${k}'`); raise('TypeError', `${q}() got an unexpected keyword argument '${k}'`); } if (L[i] !== undefined) raise('TypeError', `${q}() got multiple values for argument '${k}'`); L[i] = v; }
    if (n > argc && !c.star) { const kwg = c.kwonly ? V.slice(argc, argc + c.kwonly).filter((_, i) => L[argc + i] !== undefined).length : 0; raise('TypeError', `${q}() takes ${ND ? `from ${argc - ND} to ${argc}` : argc} positional argument${argc === 1 && !ND ? '' : 's'} but ${kwg ? `${n} positional argument${n === 1 ? '' : 's'} (and ${kwg} keyword-only argument${kwg === 1 ? '' : 's'}) were` : `${n} ${n === 1 ? 'was' : 'were'}`} given`); }
    const miss = []; for (let i = 0; i < argc; i++) if (L[i] === undefined) { const d = i - (argc - ND); if (d >= 0) L[i] = fn.defs[d]; else miss.push(V[i]); } if (miss.length) raise('TypeError', `${q}() missing ${miss.length} required positional argument${miss.length > 1 ? 's' : ''}: ${andList(miss)}`); for (let i = argc; i < argc + c.kwonly; i++) if (L[i] === undefined) { const d = fn.kwd?.get(V[i]); if (d !== undefined) L[i] = d; else miss.push(V[i]); } if (miss.length) raise('TypeError', `${q}() missing ${miss.length} required keyword-only argument${miss.length > 1 ? 's' : ''}: ${andList(miss)}`);
  }
  construct(c, a, kw) {
    if (c.cls !== T.type) { const m = userDef(c.cls, '__call__'); if (m) return this.enter(m, [c, ...a], kw); } return this.build(c, a, kw);
  }
  build(c, a, kw) { // type.__call__
    if (c === T.type) { if (a.length === 1 && !kw?.size) return typeOf(a[0]); if (a.length === 3) return this.start(T.type.make3(this, a, kw)); raise('TypeError', 'type() takes 1 or 3 arguments'); } if ((c.native || c.kit) && c.make) return this.native(c.make, a, kw); if (c.abs?.length) raise('TypeError', `Can't instantiate abstract class ${c.name} without an implementation for abstract method${c.abs.length > 1 ? 's' : ''} ${c.abs.map((x) => `'${x}'`).join(', ')}`);
    const nw = userDef(c, '__new__'); if (nw) return this.start(this.buildG(c, a, kw, nw)); const init = lookup(c, '__init__'); let o;
    if (c.alloc) o = c.alloc(c, a); else { const b = c.mro.find((k) => k.make || k.alloc); if (!b || c.native) raise('TypeError', `cannot create '${c.name}' instances`); return this.start(this.primG(c, b, a, kw, init)); }
    if (init === undefined || init === T.object.d.get('__init__')) { if (a.length || kw?.size) { if (c.mro.some((k) => k === T.BaseException)) { if (kw?.size) raise('TypeError', `${c.name}() takes no keyword arguments`); return o; } raise('TypeError', `${c.name}() takes no arguments`); } return o; }
    if (init instanceof PyFunc) { const fr = this.frame(init, [o, ...a], kw); fr.retv = o; this.nf = fr; return undefined; } const r = this.enter(init, [o, ...a], kw); if (r === undefined) this.nf.retv = o; return r === undefined ? undefined : o;
  }
  *buildG(c, a, kw, nw) { const o = yield* this.callG(nw instanceof PyStatic ? nw.f : nw, [c, ...a], kw); if (isa(o, c)) { const i = lookup(typeOf(o), '__init__'); if (i !== undefined && i !== T.object.d.get('__init__')) yield* this.callG(i, [o, ...a], kw); } return o; }
  *primG(c, b, a, kw, init) { // class X(int), class P(tuple)
    const mine = init instanceof PyFunc; const v = yield* this.callG(b.make, mine && b.kit ? [] : a, mine ? null : kw); const o = this.wrapPrim(c, v); if (mine) yield* this.callG(init, [o, ...a], kw); return o;
  }
  wrapPrim(c, v) { if (v instanceof PyTuple) { const t = new PyTuple(v.a); t.cls = c; t.d = null; return t; } if (v instanceof PySet) { const s = new PySet(v.fz); s.m = v.m; s.cls = c; return s; } if (v instanceof PyObj) { v.cls = c; return v; } const o = new PyObj(c); o.v = v; return o; }
  // ---------- iteration ----------
  iter(o) { return iter(this, o); }
  *next(it) { if (it instanceof PyIter) return it.gen ? yield* it.nx() : it.nx(); if (it instanceof PyGen) return yield new Resume(it, null, null); if (it?.nx) return it.nx(); const n = it !== null && typeof it === 'object' ? lookup(it.cls, '__next__') : undefined; if (!n) raise('TypeError', `'${tname(it)}' object is not an iterator`); try { return yield* this.callG(n, [it]); } catch (e) { if (e instanceof PyErr && sub(e.exc.cls, T.StopIteration)) { this.stopv = e.exc.args[0] ?? null; return DONE; } throw e; } }
  *toArr(o) { const q = fast(o); if (q) return q; const it = this.iter(o); const out = []; let v, n = 0; if (it instanceof PyIter && !it.gen) { while ((v = it.nx()) !== DONE) { out.push(v); if ((++n & 16383) === 0) { yield TICK; if (n > 30000000) raise('MemoryError', ''); } } return out; } while ((v = yield* this.next(it)) !== DONE) { out.push(v); if (++n > 30000000) raise('MemoryError', ''); } return out; }
  arr(o, msg) { const q = fast(o); if (q) return q; let it; try { it = this.iter(o); } catch (e) { if (msg && e instanceof PyErr && sub(e.exc.cls, T.TypeError)) raise('TypeError', msg); throw e; } if (it instanceof PyIter && !it.gen) { const out = []; let v; while ((v = it.nx()) !== DONE) { out.push(v); if (out.length > 30000000) raise('MemoryError', ''); } return out; } return this.callSync(ARR, [it]).a; }
  // ---------- the loop ----------
  deliver(b, mode, v, jt) { // hand a value to the frame that waits for it
    if (b.g !== undefined) { b.inp = v; return; } if (mode === 0) b.S[b.sp++] = v; else if (mode === 2) { if (v === DONE) { b.sp--; b.pc = jt; } else b.S[b.sp++] = v; }
  }
  resume(gen, val, exc) { // makes the frame of a generator the next frame, or gives DONE
    const f = gen.f; if (gen.st === 'run') raise('ValueError', 'generator already executing'); if (gen.st === 'done') { if (exc) throw exc; return DONE; } if (gen.st === 'new') { if (exc) { gen.st = 'done'; throw exc; } if (val !== null) raise('TypeError', "can't send non-None value to a just-started generator"); } else if (!exc) f.S[f.sp++] = val; if (exc) f.exc = exc; gen.st = 'run'; this.nf = f; return undefined;
  }
  handled(f) { for (; f; f = f.back) if (f.H !== null && f.H.length) return f.H[f.H.length - 1]; return null; }
  run(th, sync) {
    let f = th.f; let pc = 0, sp = 0; R.vm = this; this.th = th;
    for (;;) {
      try {
        if (th.pend !== null && !sync) { const e = th.pend; th.pend = null; if (f.g !== undefined && f.req instanceof Wait) f.req = undefined; if (f.g !== undefined) f.exc = e; else { pc = f.pc; sp = f.sp; throw e; } }
        for (;;) { // one turn for each change of frame
          if (f.g !== undefined) { // a built-in function that waits for something
            let q = f.req; f.req = undefined; if (q === undefined) { let r; if (f.exc !== null) { const e = f.exc; f.exc = null; r = f.g.throw(e); } else { const i = f.inp; f.inp = undefined; r = f.g.next(i); } if (r.done) { let v = r.value === undefined ? null : r.value; if (f.retv !== undefined) v = f.retv; const b = f.back, m = f.mode, j = f.jt; if (f.base) { th.f = b; if (sync) return v; th.done = true; th.val = v; return 1; } f = th.f = b; this.deliver(b, m, v, j); continue; } q = r.value; }
            if (q instanceof Call || q instanceof Resume) { let v; try { v = q instanceof Call ? this.enter(q.f, q.a, q.kw) : this.resume(q.gen, q.val, q.exc); } catch (x) { f.exc = this.toErr(x); continue; } if (v !== undefined) { f.inp = v; continue; } } else if (q instanceof Ready) this.nf = q.f; else if (q === TICK) { f.inp = undefined; if (performance.now() > this.deadline) { if (sync) this.late(); else return 0; } continue; } else if (q instanceof Wait) { if (sync) raise('RuntimeError', 'this call cannot wait here in the simulation'); f.req = undefined; th.wait = q; return 0; } else throw new Error('bad request from a built-in function');
            const nf = this.nf; nf.back = f; nf.base = false; nf.mode = 0; nf.depth = f.depth + 1; if (nf.depth > this.maxdepth) raise('RecursionError', 'maximum recursion depth exceeded'); f = th.f = nf; continue;
          }
          const code = f.code, ops = code.ops, S = f.S, L = f.L, K = code.consts, NM = code.names; pc = f.pc; sp = f.sp; let nf; let how = 0, jt = 0;
          if (f.exc !== null) { const e = f.exc; f.exc = null; throw e; }
          inner: for (;;) {
            const a = ops[pc + 1]; let v;
            switch (ops[(pc += 2) - 2]) {
              case 1: S[sp++] = K[a]; continue; // CONST
              case 2: v = L[a]; if (v === undefined) this.unbound(code.vars[a]); S[sp++] = v; continue; // LFAST
              case 3: L[a] = S[--sp]; continue; // SFAST
              case 4: if (L[a] === undefined) this.unbound(code.vars[a]); L[a] = undefined; continue; // DFAST
              case 5: { const n = NM[a]; const e = f.G.m.get(n) ?? this.builtins.m.get(n); if (e === undefined) this.noname(n, f); S[sp++] = e[1]; continue; } // LGLOBAL
              case 6: f.G.set(NM[a], S[--sp]); continue; // SGLOBAL
              case 7: if (!f.G.del(NM[a])) this.noname(NM[a], f); continue; // DGLOBAL
              case 8: { const n = NM[a]; const e = (f.N !== null ? f.N.m.get(n) : undefined) ?? f.G.m.get(n) ?? this.builtins.m.get(n); if (e === undefined) this.noname(n, f); S[sp++] = e[1]; continue; } // LNAME
              case 9: (f.N ?? f.G).set(NM[a], S[--sp]); continue; // SNAME
              case 10: if (!(f.N ?? f.G).del(NM[a])) this.noname(NM[a], f); continue; // DNAME
              case 11: v = f.C[a].v; if (v === undefined) { if (a < code.ncells) this.unbound(code.cells[a]); const e = mkexc('NameError', `cannot access free variable '${code.cells[a]}' where it is not associated with a value in enclosing scope`); throw new PyErr(e); } S[sp++] = v; continue; // LDEREF
              case 12: f.C[a].v = S[--sp]; continue; // SDEREF
              case 13: f.C[a].v = undefined; continue; // DDEREF
              case 14: { const e = f.N?.m.get(code.cells[a]); v = e ? e[1] : f.C[a].v; if (v === undefined) this.noname(code.cells[a], f); S[sp++] = v; continue; } // LCDEREF
              case 15: sp--; continue; // POP
              case 16: S[sp] = S[sp - 1]; sp++; continue; // DUP
              case 17: v = S[sp - 1]; S[sp - 1] = S[sp - 2]; S[sp - 2] = v; continue; // ROT2
              case 18: v = S[sp - 1]; S[sp - 1] = S[sp - 2]; S[sp - 2] = S[sp - 3]; S[sp - 3] = v; continue; // ROT3
              case 19: { const o = S[--sp]; v = this.attr(o, NM[a]); if (v === undefined) this.noattr(o, NM[a]); if (v === TAIL) { v = this.enter(this.tail[0], this.tail[1], null); if (v === undefined) break; } S[sp++] = v; continue; } // LATTR
              case 20: { const o = S[--sp]; const x = S[--sp]; if (this.setattr(o, NM[a], x) === TAIL) { v = this.enter(this.tail[0], this.tail[1], null); if (v === undefined) { how = 1; break; } } continue; } // SATTR
              case 21: if (this.delattr(S[--sp], NM[a]) === TAIL) { v = this.enter(this.tail[0], this.tail[1], null); if (v === undefined) { how = 1; break; } } continue; // DATTR
              case 22: { const o = S[sp - 1]; const n = NM[a]; const c = typeOf(o); if (!(o instanceof PyClass) && !(o instanceof PySuper)) { const t = lookup(c, n); if ((t instanceof PyFunc || (t instanceof PyBuiltin && t.owner && !t.stat)) && !(o !== null && typeof o === 'object' && o.d instanceof PyDict && o.d.m.has(n))) { S[sp - 1] = t; S[sp++] = o; continue; } } v = this.attr(o, n); if (v === undefined) this.noattr(o, n); if (v === TAIL) v = this.callSync(this.tail[0], this.tail[1]); S[sp - 1] = v; S[sp++] = undefined; continue; } // LMETH
              case 23: { const base = sp - a; let args; const self = S[base - 1]; if (self === undefined) { args = new Array(a); for (let i = 0; i < a; i++) args[i] = S[base + i]; } else { args = new Array(a + 1); args[0] = self; for (let i = 0; i < a; i++) args[i + 1] = S[base + i]; } sp = base - 2; v = this.enter(S[sp], args, null); if (v === undefined) break; S[sp++] = v; continue; } // CALLM
              case 24: { const args = new Array(a); sp -= a; for (let i = 0; i < a; i++) args[i] = S[sp + i]; v = this.enter(S[--sp], args, null); if (v === undefined) break; S[sp++] = v; continue; } // CALL
              case 25: { const names = S[--sp]; const kw = new PyDict(); const k = names.length; sp -= a; const args = S.slice(sp, sp + a - k); for (let i = 0; i < k; i++) kw.set(names[i], S[sp + a - k + i]); v = this.enter(S[--sp], args, kw); if (v === undefined) break; S[sp++] = v; continue; } // CALLKW
              case 26: { const kw = a ? S[--sp] : null; const args = S[--sp].a; v = this.enter(S[--sp], args, kw); if (v === undefined) break; S[sp++] = v; continue; } // CALLEX
              case 27: { const i = S[--sp]; const o = S[sp - 1]; if (typeof i === 'number' && o instanceof PyList && i >= 0 && i < o.a.length) { S[sp - 1] = o.a[i]; continue; } sp--; v = getitem(this, o, i); if (v === TAIL) { v = this.enter(this.tail[0], this.tail[1], null); if (v === undefined) break; } S[sp++] = v; continue; } // SUB
              case 28: { const i = S[--sp], o = S[--sp], x = S[--sp]; if (setitem(this, o, i, x) === TAIL) { v = this.enter(this.tail[0], this.tail[1], null); if (v === undefined) { how = 1; break; } } continue; } // SSUB
              case 29: { const i = S[--sp], o = S[--sp]; if (delitem(this, o, i) === TAIL) { v = this.enter(this.tail[0], this.tail[1], null); if (v === undefined) { how = 1; break; } } continue; } // DSUB
              case 30: { const c = S[--sp], b = S[--sp]; S[sp - 1] = new PySlice(S[sp - 1], b, c); continue; } // SLICE
              case 31: case 32: { const y = S[--sp], x = S[--sp]; if (typeof x === 'number' && typeof y === 'number') { if (a === 0) { S[sp++] = iadd(x, y); continue; } if (a === 1) { S[sp++] = isub(x, y); continue; } if (a === 2) { S[sp++] = imul(x, y); continue; } } else if (a === 0 && typeof x === 'string' && typeof y === 'string' && x.length + y.length < 5e8) { S[sp++] = x + y; continue; } else if (x instanceof PyFloat && y instanceof PyFloat && a < 3) { S[sp++] = new PyFloat(a === 0 ? x.v + y.v : a === 1 ? x.v - y.v : x.v * y.v); continue; } v = this.start(binG(this, a, x, y, ops[pc - 2] === 32)); if (v === undefined) break; S[sp++] = v; continue; } // BIN, IBIN
              case 33: { const x = S[--sp]; v = unary(a, x); if (v === undefined) { const u = userDef(typeOf(x), ['__neg__', '__pos__', '__invert__'][a]); if (!u) raise('TypeError', `bad operand type for unary ${'-+~'[a]}: '${tname(x)}'`); v = this.enter(u, [x], null); if (v === undefined) break; } S[sp++] = v; continue; } // UN
              case 34: { const y = S[--sp], x = S[--sp]; if (typeof x === 'number' && typeof y === 'number') { switch (a) { case 0: S[sp++] = x === y; continue; case 1: S[sp++] = x !== y; continue; case 2: S[sp++] = x < y; continue; case 3: S[sp++] = x <= y; continue; case 4: S[sp++] = x > y; continue; case 5: S[sp++] = x >= y; continue; } } switch (a) { case 0: v = eq(x, y); break; case 1: { const u = x !== null && typeof x === 'object' ? userDef(x.cls, '__ne__') : undefined; v = u ? this.callSync(u, [x, y]) : !eq(x, y); break; } case 6: case 7: { const c = contains(this, y, x); if (c === undefined) { v = this.start(this.inG(y, x, a === 7)); if (v === undefined) break; } else v = (a === 6) === c; break; } case 8: v = x === y || same(x, y); break; case 9: v = !(x === y || same(x, y)); break; default: v = cmp(CMPS[a], x, y); } if (v === undefined) break; S[sp++] = v; continue; } // CMP
              case 35: if (a < pc && --this.n < 0) { this.n = 1000; if (performance.now() > this.deadline) { if (sync) this.late(); else { f.pc = a; f.sp = sp; return 0; } } } pc = a; continue; // JMP
              case 36: v = S[--sp]; if (v === false || (v !== true && !truth(v))) pc = a; continue; // JF
              case 37: v = S[--sp]; if (v === true || (v !== false && truth(v))) pc = a; continue; // JT
              case 38: v = S[sp - 1]; if (v === false || (v !== true && !truth(v))) pc = a; else sp--; continue; // JFK
              case 39: v = S[sp - 1]; if (v === true || (v !== false && truth(v))) pc = a; else sp--; continue; // JTK
              case 40: S[sp - 1] = iter(this, S[sp - 1]); continue; // GETITER
              case 41: { const it = S[sp - 1]; if (it instanceof PyIter && !it.gen) { v = it.nx(); if (v === DONE) { sp--; pc = a; } else S[sp++] = v; continue; } how = 2; jt = a; if (it instanceof PyGen) v = this.resume(it, null, null); else v = this.start(this.next(it)); if (v === undefined) break; how = 0; if (v === DONE) { sp--; pc = a; } else S[sp++] = v; continue; } // FORITER
              case 42: sp -= a; S[sp] = new PyTuple(S.slice(sp, sp + a)); sp++; continue; // BTUPLE
              case 43: sp -= a; S[sp] = new PyList(S.slice(sp, sp + a)); sp++; continue; // BLIST
              case 44: { sp -= a; const s = new PySet(); for (let i = 0; i < a; i++) s.add(S[sp + i]); S[sp++] = s; continue; } // BSET
              case 83: { sp -= a; const s = new PySet(); s.lit = true; for (let i = 0; i < a; i++) s.add(S[sp + i]); S[sp++] = s; continue; } // BSETC
              case 45: { sp -= a * 2; const d = new PyDict(); for (let i = 0; i < a; i++) d.set(S[sp + i * 2], S[sp + i * 2 + 1]); S[sp++] = d; continue; } // BDICT
              case 46: v = S[--sp]; S[sp - a].a.push(v); continue; // LAPPEND
              case 47: v = S[--sp]; S[sp - a].add(v); continue; // SADD
              case 48: { v = S[--sp]; const k = S[--sp]; S[sp - a].set(k, v); continue; } // MADD
              case 49: { const o = S[--sp]; const q = fast(o); if (q) { const t = S[sp - 1].a; for (let i = 0; i < q.length; i++) t.push(q[i]); continue; } v = this.start(this.extG(S[sp - 1], o, a)); if (v === undefined) { how = 1; break; } continue; } // LEXTEND
              case 50: { const o = S[--sp]; for (const x of this.arr(o)) S[sp - 1].add(x); continue; } // SUPDATE
              case 51: { const o = S[--sp]; if (!(o instanceof PyDict)) raise('TypeError', `'${tname(o)}' object is not a mapping`); for (const [k, x] of o.items()) S[sp - 1].set(k, x); continue; } // DUPDATE
              case 52: { const o = S[--sp]; if (!(o instanceof PyDict)) raise('TypeError', `argument after ** must be a mapping, not ${tname(o)}`); for (const [k, x] of o.items()) { if (typeof k !== 'string') raise('TypeError', 'keywords must be strings'); if (S[sp - 1].has(k)) raise('TypeError', `got multiple values for keyword argument '${k}'`); S[sp - 1].set(k, x); } continue; } // DMERGE
              case 53: S[sp - 1] = new PyTuple(S[sp - 1].a); continue; // L2T
              case 54: { const o = S[--sp]; const q = o instanceof PyList || o instanceof PyTuple ? o.a : this.unpack(o, a); if (q.length !== a) raise('ValueError', q.length > a ? `too many values to unpack (expected ${a})` : `not enough values to unpack (expected ${a}, got ${q.length})`); for (let i = a - 1; i >= 0; i--) S[sp++] = q[i]; continue; } // UNPACK
              case 55: { const o = S[--sp]; const q = this.unpack(o, -1); const b = a & 255, e = a >> 8; if (q.length < b + e) raise('ValueError', `not enough values to unpack (expected at least ${b + e}, got ${q.length})`); for (let i = 0; i < e; i++) S[sp++] = q[q.length - 1 - i]; S[sp++] = new PyList(q.slice(b, q.length - e)); for (let i = b - 1; i >= 0; i--) S[sp++] = q[i]; continue; } // UNPACKEX
              case 56: { const spec = a & 4 ? S[--sp] : ''; let x = S[--sp]; const c = a & 3; if (c === 1) x = str(x); else if (c === 2) x = repr(x); else if (c === 3) x = ascii(x); S[sp++] = typeof x === 'string' && spec === '' ? x : format(x, spec); continue; } // FMT
              case 57: { sp -= a; let s = ''; for (let i = 0; i < a; i++) s += S[sp + i]; S[sp++] = s; continue; } // BSTR
              case 58: { const c = S[--sp]; const cl = new Array(a); for (let i = a - 1; i >= 0; i--) cl[i] = f.C[S[--sp]]; if (c.kind === 'class') { S[sp++] = new PyFunc(c, f.G, [], null, null, cl); continue; } const ann = S[--sp], kd = S[--sp], df = S[--sp]; const fn = new PyFunc(c, f.G, df.a, kd.size ? kd : null, ann, cl); S[sp++] = fn; continue; } // MKFUNC
              case 59: { const kw = S[--sp], bases = S[--sp], body = S[--sp]; v = this.start(this.classG(body, K[a], bases.a, kw, f)); if (v === undefined) break; S[sp++] = v; continue; } // MKCLASS
              case 60: { v = S[--sp]; if (this.dbg !== null && !sync && this.dbg.ret && !f.told && this.dbg.ret(f, v, th)) { f.told = true; S[sp++] = v; f.pc = pc - 2; f.sp = sp; return 0; } const g = f.gen; if (g !== null) { g.st = 'done'; g.ret = v; v = DONE; } if (f.retv !== undefined) { if (v !== null) raise('TypeError', `__init__() should return None, not '${tname(v)}'`); v = f.retv; } const b = f.back; if (f.base) { th.f = b; if (sync) return v; th.done = true; th.val = v; return 1; } const m = f.mode, j = f.jt; f.back = null; f = th.f = b; if (m === 3) { b.S[b.sp - 1] = g.ret; b.pc += 2; } else this.deliver(b, m, v, j); break inner; } // RET
              case 61: { v = S[--sp]; f.pc = pc; f.sp = sp; for (;;) { f.gen.st = 'susp'; const b = f.back, m = f.mode, j = f.jt; f.back = null; f = th.f = b; if (m === 3) continue; this.deliver(b, m, v, j); break; } break inner; } // YIELD
              case 62: { const x = S[--sp], it = S[sp - 1]; if (it instanceof PyGen) { pc -= 2; v = this.resume(it, x, null); if (v === DONE) { S[sp - 1] = it.ret; pc += 2; continue; } how = 3; break; } v = it instanceof PyIter && !it.gen ? it.nx() : this.callSync(NEXT1, [it]); if (v === DONE) { S[sp - 1] = this.stopv ?? null; continue; } pc -= 2; S[sp++] = v; f.pc = pc; f.sp = sp - 1; for (;;) { f.gen.st = 'susp'; const b = f.back, m = f.mode, j = f.jt; f.back = null; f = th.f = b; if (m === 3) continue; this.deliver(b, m, v, j); break; } break inner; } // YFROM
              case 63: (f.B ??= []).push({ t: a, sp, h: f.H === null ? 0 : f.H.length }); continue; // SETUP
              case 82: (f.B ??= []).push({ t: a, sp: sp - 1, h: f.H === null ? 0 : f.H.length }); continue; // SETUPW
              case 64: f.B.pop(); continue; // POPBLK
              case 65: (f.H ??= []).push(S[sp - 1]); continue; // PUSHEXC
              case 66: f.H.pop(); continue; // POPEXC
              case 67: { const t = S[--sp], e = S[sp - 1]; v = false; for (const x of t instanceof PyTuple ? t.a : [t]) { if (!(x instanceof PyClass) || !sub(x, T.BaseException)) raise('TypeError', 'catching classes that do not inherit from BaseException is not allowed'); if (sub(e.cls, x)) { v = true; break; } } S[sp++] = v; continue; } // EXCMATCH
              case 68: { const e = new PyErr(S[--sp]); e.seen = true; e.re = true; throw e; } // RERAISE
              case 69: { const c = a === 2 ? S[--sp] : undefined; if (a === 0) { const h = this.handled(f); if (!h) raise('RuntimeError', 'No active exception to reraise'); const e = new PyErr(h); e.seen = true; e.re = true; throw e; } let x = S[--sp]; if (x instanceof PyClass && sub(x, T.BaseException)) x = this.callSync(x, []); if (!(x instanceof PyExc)) raise('TypeError', 'exceptions must derive from BaseException'); if (c !== undefined) { let y = c; if (y instanceof PyClass && sub(y, T.BaseException)) y = this.callSync(y, []); if (y !== null && !(y instanceof PyExc)) raise('TypeError', 'exception causes must derive from BaseException'); x.cause = y; x.sup = true; } throw new PyErr(x); } // RAISE
              case 70: { const o = S[--sp]; const c = typeOf(o); const en = lookup(c, '__enter__'), ex = lookup(c, '__exit__'); if (!en || !ex) raise('TypeError', `'${c.name}' object does not support the context manager protocol${en ? ' (missed __exit__ method)' : ''}`); S[sp++] = new PyMethod(o, ex); S[sp++] = new PyMethod(o, en); continue; } // WENTER
              case 71: v = this.enter(S[--sp], [null, null, null], null); if (v === undefined) break; S[sp++] = v; continue; // WEXIT
              case 72: { const e = S[sp - 1]; v = this.enter(S[sp - 2], [e.cls, e, new PyTB(e.tb ?? [])], null); if (v === undefined) break; S[sp++] = v; continue; } // WEXITX
              case 73: { const [n, lv, from] = K[a]; v = this.start(this.importG(n, lv, from, f.G)); if (v === undefined) break; S[sp++] = v; continue; } // IMPORT
              case 74: { const m = S[sp - 1]; let n = NM[a]; if (n[0] === '*') { v = this.modules.get(n.slice(1)); S[sp++] = v; continue; } v = this.attr(m, n); if (v === TAIL) v = this.callSync(...this.tail); if (v === undefined) { v = this.modules.get(`${m.name}.${n}`); if (v === undefined) this.noimport(m, n); } S[sp++] = v; continue; } // IMPFROM
              case 75: { const m = S[--sp]; const all = m.d.get('__all__'); for (const [k, x] of m.d.items()) if (all ? eq(true, contains(this, all, k)) : k[0] !== '_') (f.N ?? f.G).set(k, x); continue; } // IMPSTAR
              case 76: f.line = a; if (this.dbg !== null && !sync) { const r = this.dbg(f, a, th); if (r) { f.pc = pc; f.sp = sp; return 0; } } if (--this.n < 0) { this.n = 1000; if (performance.now() > this.deadline) { if (sync) this.late(); else { f.pc = pc; f.sp = sp; return 0; } } } continue; // LINE
              case 77: { const vals = S[--sp].a, subj = S[--sp]; const m = K[a]; const cap = new Array(m.n); v = this.match(m.p, subj, vals, cap); if (v) for (let i = 0; i < m.n; i++) S[sp++] = cap[i]; S[sp++] = v; continue; } // MATCH
              case 78: { v = S[--sp]; const N = f.N ?? f.G; let d = N.get('__annotations__'); if (!d) N.set('__annotations__', (d = new PyDict())); d.set(NM[a], v); continue; } // SANN
              case 79: v = S[--sp]; if (v !== null) { this.builtins.set('_', v); this.show(repr(v) + '\n'); } continue; // SHOW
              case 80: S[sp] = S[sp - 2]; S[sp + 1] = S[sp - 1]; sp += 2; continue; // DUP2
              case 81: S[sp++] = T.AssertionError; continue; // LASSERT
              default: throw new Error('operation ' + ops[pc - 2]);
            }
            // a new frame has to run first
            nf = this.nf; f.pc = pc; f.sp = sp; nf.back = f; nf.base = false; nf.mode = how; nf.jt = jt; nf.depth = f.depth + 1; if (nf.depth > this.maxdepth) { if (nf.gen) nf.gen.st = 'done'; raise('RecursionError', 'maximum recursion depth exceeded'); } f = th.f = nf; break;
          }
        }
      } catch (x) {
        let e = this.toErr(x); if (!e.seen) { e.seen = true; const h = this.handled(f); if (h && h !== e.exc) { let c = h, loop = false; for (let i = 0; c && i < 50; c = c.ctx, i++) if (c.ctx === e.exc) { c.ctx = null; loop = true; } void loop; e.exc.ctx = h; } }
        for (;;) { // look for a handler
          if (f.g !== undefined) { if (e.into === f) { f.exc = e; e.into = null; break; } }
          else {
            if (e.re) e.re = false; else { let pos = code_pos(f, pc); if (f.code.comp) { e.cpos ??= pos; } else { if (e.cpos) { pos = e.cpos; e.cpos = null; } (e.exc.tb ??= []).unshift({ code: f.code, pos, G: f.G, f, L: f.L }); if (e.exc.tb.length > 3000) e.exc.tb.length = 3000; } }
            if (f.B !== null && f.B.length) { const b = f.B.pop(); if (f.H !== null) f.H.length = b.h; f.sp = b.sp; f.S[f.sp++] = e.exc; f.pc = b.t; f.exc = null; break; }
            if (f.gen !== null) { f.gen.st = 'done'; if (sub(e.exc.cls, T.StopIteration)) { const r = mkexc('RuntimeError', 'generator raised StopIteration'); r.cause = r.ctx = e.exc; r.sup = true; r.tb = [e.exc.tb[0]]; e = new PyErr(r); e.seen = true; } }
          }
          const b = f.back; if (f.base) { th.f = b; if (sync) throw e; th.done = true; th.err = e; return 1; } f.back = null; const m3 = f.mode === 3; void m3; f = th.f = b; if (f.g !== undefined) e.into = f; else { pc = f.pc + (m3 ? 2 : 0); sp = f.sp; }
        }
      }
    }
  }
  late() { if (performance.now() > this.syncEnd) raise('RuntimeError', 'this took too long, so the simulation stopped it'); }
  toErr(x) { if (x instanceof PyErr) return x; if (x instanceof RangeError) return new PyErr(/call stack/.test(x.message) ? mkexc('RecursionError', 'maximum recursion depth exceeded') : mkexc('MemoryError')); if (this.host.strict) throw x; console.error(x); return new PyErr(mkexc('SystemError', `the simulation has a problem here: ${x.message}`)); }
  unbound(n) { const e = mkexc('UnboundLocalError', `cannot access local variable '${n}' where it is not associated with a value`); throw new PyErr(e); }
  noname(n, f) { const e = mkexc('NameError', `name '${n}' is not defined`); e.nn = n; e.nf = f; throw new PyErr(e); }
  noimport(m, n) { const f = m.d.get('__file__'); const e = mkexc('ImportError', m.loading && f ? `cannot import name '${n}' from partially initialized module '${m.name}' (most likely due to a circular import) (${f})` : `cannot import name '${n}' from '${m.name}' (${f ?? 'unknown location'})`); e.im = m; e.in = n; e.d = new PyDict(); throw new PyErr(e); }
  unpack(o, n) { const q = fast(o); if (q) return q; if (n < 0) return this.arr(o, `cannot unpack non-iterable ${tname(o)} object`); let it; try { it = this.iter(o); } catch (e) { if (e instanceof PyErr && sub(e.exc.cls, T.TypeError)) raise('TypeError', `cannot unpack non-iterable ${tname(o)} object`); throw e; } const out = []; for (let i = 0; i <= n; i++) { const v = it instanceof PyIter && !it.gen ? it.nx() : this.callSync(NEXT1, [it]); if (v === DONE) break; out.push(v); } return out; }
  *inG(c, x, not) { const it = this.iter(c); let v; while ((v = yield* this.next(it)) !== DONE) if (eq(v, x)) return !not; return not; }
  *extG(l, o, star) { let q; try { q = yield* this.toArr(o); } catch (e) { if (star && e instanceof PyErr && sub(e.exc.cls, T.TypeError) && /not iterable/.test(e.exc.args[0])) raise('TypeError', `Value after * must be an iterable, not ${tname(o)}`); throw e; } for (const x of q) l.a.push(x); return null; }
  match(p, v, V, C) {
    switch (p.k) {
      case '_': return true; case '=': return p.is ? v === V[p.i] : eq(v, V[p.i]); case 'c': C[p.i] = v; return true; case 'as': if (!this.match(p.p, v, V, C)) return false; C[p.i] = v; return true; case '|': return p.v.some((x) => this.match(x, v, V, C));
      case '[': { if (!(v instanceof PyList || v instanceof PyTuple || v instanceof PyRange)) return false; const a = v instanceof PyRange ? fast(v) : v.a; const s = p.v.findIndex((x) => x.k === '*'); if (s < 0) return a.length === p.v.length && p.v.every((x, i) => this.match(x, a[i], V, C)); const e = p.v.length - s - 1; if (a.length < s + e) return false; for (let i = 0; i < s; i++) if (!this.match(p.v[i], a[i], V, C)) return false; for (let i = 0; i < e; i++) if (!this.match(p.v[s + 1 + i], a[a.length - e + i], V, C)) return false; if (p.v[s].i >= 0) C[p.v[s].i] = new PyList(a.slice(s, a.length - e)); return true; }
      case '{': { if (!(v instanceof PyDict)) return false; for (let i = 0; i < p.keys.length; i++) { const x = v.get(V[p.keys[i]]); if (x === undefined || !this.match(p.v[i], x, V, C)) return false; } if (p.rest >= 0) { const d = v.copy(); for (const k of p.keys) d.del(V[k]); C[p.rest] = d; } return true; }
      case 'C': { const c = V[p.i]; if (!(c instanceof PyClass)) raise('TypeError', 'called match pattern must be a class'); if (!isa(v, c)) return false; let pos = p.pos; if (pos.length && [T.int, T.str, T.float, T.bool, T.bytes, T.list, T.dict, T.tuple, T.set, T.frozenset, T.bytearray].includes(c)) { if (pos.length > 1) raise('TypeError', `${c.name}() accepts 1 positional sub-pattern (${pos.length} given)`); if (!this.match(pos[0], v, V, C)) return false; pos = []; } const ma = pos.length ? lookup(c, '__match_args__')?.a ?? [] : []; if (pos.length > ma.length) raise('TypeError', `${c.name}() accepts ${ma.length} positional sub-pattern${ma.length === 1 ? '' : 's'} (${pos.length} given)`); for (const [n, x] of [...pos.map((x, i) => [ma[i], x]), ...p.kws]) { const y = this.getattr(v, n, DONE); if (y === DONE || !this.match(x, y, V, C)) return false; } return true; }
    }
  }
  *classG(body, name, bases, kw, f) {
    bases = [...bases]; for (let i = 0; i < bases.length; i++) { if (bases[i] instanceof PyAlias) bases[i] = bases[i].o; if (bases[i]?.asBase) bases[i] = bases[i].asBase; } bases = bases.filter((b) => b !== T.Generic || bases.length === 1); if (!bases.length) bases.push(T.object); let meta = kw.get('metaclass'); kw.del('metaclass'); for (const b of bases) { if (!(b instanceof PyClass)) { const mc = typeOf(b); raise('TypeError', mc === T.module ? 'module() takes at most 2 arguments (3 given)' : mc === T.int ? 'int() takes at most 2 arguments (3 given)' : `${mc.name}() argument 2 must be str, not tuple`); } if (b.final) raise('TypeError', `type '${b.name}' is not an acceptable base type`); if (!meta || (b.cls !== meta && sub(b.cls, meta))) meta = b.cls; }
    const ns = new PyDict(); const fr = this.frame(body, [], null); fr.N = ns; const cell = body.code.cells.indexOf('__class__'); yield new Ready(fr); const prep = [name, new PyTuple(bases), ns]; let c; const nw = userDef(meta, '__new__'); if (nw) c = yield* this.callG(nw instanceof PyStatic ? nw.f : nw, [meta, ...prep], kw); else c = this.mkclass(meta, name, bases, ns); const mi = userDef(meta, '__init__'); if (mi) yield* this.callG(mi, [c, ...prep], kw); if (cell >= 0 && body.code.ncells > cell) fr.C[cell].v = c; void f; if (c instanceof PyClass) yield* this.finish(c, kw, !!nw); return c;
  }
  *finish(c, kw) { for (const [k, v] of c.d.items()) if (v instanceof PyObj) { const s = userDef(v.cls, '__set_name__'); if (s) yield* this.callG(s, [v, c, k]); } for (const b of c.mro.slice(1)) if (b.d.has('__init_subclass__') && !b.native) { const i = b.d.get('__init_subclass__'); yield* this.callG(i.f ?? i, [c], kw); return; } if (kw?.size) raise('TypeError', `${c.name}.__init_subclass__() takes no keyword arguments`); }
  mkclass(meta, name, bases, ns) {
    const c = new PyClass(name, bases, { meta }); for (const [k, v] of ns.items()) c.d.set(k, v); c.qual = ns.get('__qualname__') ?? name; c.d.del('__qualname__'); c.mod = ns.get('__module__') ?? 'builtins'; const sb = bases.filter((b) => b !== T.object && b.native && ![T.Generic].includes(b)); { const nb = c.mro.find((k) => (k.native || k.kit) && k !== T.object && k !== T.Generic && (k.make || k.alloc)); c.alloc = nb ? nb.alloc : T.object.alloc; if (!c.alloc && !nb?.make) c.alloc = T.object.alloc; } if (sb.length > 1 && sb.some((b) => b.alloc !== sb[0].alloc || (!b.alloc && b.mro.find((k) => k.make) !== sb[0].mro.find((k) => k.make)))) raise('TypeError', 'multiple bases have instance lay-out conflict');
    for (const n of ['__new__']) { const v = c.d.get(n); if (v instanceof PyFunc) c.d.set(n, new PyStatic(v)); } for (const n of ['__init_subclass__', '__class_getitem__']) { const v = c.d.get(n); if (v instanceof PyFunc) c.d.set(n, new PyClassM(v)); } if (c.d.has('__eq__') && !c.d.has('__hash__')) c.d.set('__hash__', null);
    const sl = c.d.get('__slots__'); if (sl !== undefined && bases.every((b) => b.native || b.slots)) { c.slots = new Set([...(typeof sl === 'string' ? [sl] : this.arr(sl)), ...bases.flatMap((b) => [...(b.slots ?? [])])]); if (c.slots.has('__dict__')) c.slots = null; } const abs = []; for (const k of c.mro) for (const [n, v] of k.d.items()) { const cur = lookup(c, n); if (cur === v && (v?.d?.get?.('__isabstractmethod__') || (v instanceof PyProp && v.g?.d?.get('__isabstractmethod__')) || (v?.f?.d?.get?.('__isabstractmethod__')))) if (!abs.includes(n)) abs.push(n); } if (abs.length && c.mro.some((k) => k.isabc)) c.abs = abs.sort(); if (ns.get('__isabc__')) c.isabc = true; for (const b of bases) if (!b.native) (b.subs ??= []).push(c); return c;
  }
  show(s) { this.host.out(s); }
  // ---------- threads and waiting ----------
  thread(f, a, kw, o = {}) { const th = { f: null, wait: null, pend: null, done: false, val: null, err: null, daemon: false, ...o }; const old = this.th; this.th = th; try { const v = this.enter(f, a, kw); if (v !== undefined) { th.done = true; th.val = v; } else { const nf = this.nf; nf.back = null; nf.base = true; nf.mode = 0; nf.depth = 0; th.f = nf; } } catch (e) { th.done = true; th.err = this.toErr(e); th.err.exc.tb ??= []; } finally { this.th = old; } this.threads.push(th); return th; }
  // runs `main` to its end. The other threads take turns with it
  async drive(main) {
    const H = this.host; let last = performance.now(); R.vm = this;
    const wake = (th) => { const w = th.wait; if (!w) return true; let v; if (w.promise) { if (!w.started) { w.started = true; w.promise.then((x) => { w.ok = true; w.v = x; }, (e) => { w.bad = e; w.ok = true; }).finally(() => H.poke?.()); } if (!w.ok) return false; if (w.bad) { th.wait = null; if (w.bad instanceof PyErr) th.f.exc = w.bad; else if (H.isInterrupt?.(w.bad)) th.f.exc = new PyErr(mkexc('KeyboardInterrupt')); else throw w.bad; return true; } v = w.v; } else if (w.ready && (v = w.ready())) { /* go on */ } else if (w.until !== undefined && H.now() >= w.until) v = w.val ?? null; else if (th.pend) v = null; else return false; th.wait = null; if (th.f.g !== undefined && !th.f.exc) th.f.inp = v; return true; };
    for (;;) {
      let ran = false; for (const th of this.threads) { if (th.done) continue; if (!wake(th)) continue; ran = true; this.deadline = performance.now() + (this.threads.length > 1 ? 5 : 16); R.vm = this; this.run(th, false); this.deadline = Infinity; if (th.done && th.err && th !== main) this.onThreadErr?.(th); if (main.done) break; if (this.stopNow) throw this.stopNow; }
      if (main.done) break; if (this.threads.length > 1) this.threads = this.threads.filter((t) => !t.done || t === main);
      if (!ran) { let t = Infinity; const ps = []; for (const th of this.threads) if (th.wait) { if (th.wait.until !== undefined) t = Math.min(t, th.wait.until); if (th.wait.promise) ps.push(th.wait.promise); } if (t === Infinity && !ps.length) { const e = new PyErr(mkexc('RuntimeError', 'deadlock: every thread waits for another one')); main.wait = null; if (main.f.g !== undefined) main.f.exc = e; else main.pend = e; continue; } try { await H.idle(t, ps); } catch (e) { this.interrupt(main, e); } last = performance.now(); }
      else if (performance.now() - last > 12) { try { await H.tick(); } catch (e) { this.interrupt(main, e); } last = performance.now(); }
    } return main;
  }
  interrupt(main, e) { if (!this.host.isInterrupt?.(e)) throw e; main.wait = null; if (main.f) { const x = new PyErr(mkexc('KeyboardInterrupt')); if (main.f.g !== undefined) main.f.exc = x; else main.pend = x; } }
}
export class Ready { constructor(f) { this.f = f; } }
const same = (x, y) => (typeof x === 'object' && typeof y === 'object' && x !== null && y !== null ? (x instanceof PyTuple && y instanceof PyTuple && !x.a.length && !y.a.length) : false);
const code_pos = (f, pc) => f.code.pos[(pc >> 1) - 1] ?? [f.line || f.code.first, 0, f.line, 0];
export const ARR = new PyBuiltin('arr', function* ([it], kw, vm) { const out = []; let v; while ((v = yield* vm.next(it)) !== DONE) { out.push(v); if (out.length > 30000000) raise('MemoryError', ''); } return new PyList(out); }, { max: 1 });
export const NEXT1 = new PyBuiltin('next1', function* ([it], kw, vm) { return yield* vm.next(it); }, { max: 1 });
export const fixConsts = (c) => { if (c.fixed) return c; c.fixed = true; c.consts = c.consts.map((x) => (x === undefined ? Ellipsis : x !== null && typeof x === 'object' && !Array.isArray(x) ? (x.fl !== undefined ? new PyFloat(x.fl) : x.by !== undefined ? new PyBytes(unlatin(x.by)) : x instanceof Code ? fixConsts(x) : x) : x)); return c; };
export { Frame, BINOPS, strRepr };
