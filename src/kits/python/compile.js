// Syntax tree to bytecode. Two numbers per instruction: operation and argument. The numbers of the operations are used in vm.js.
import { PySyntax } from './lex.js';
export const O = { CONST: 1, LFAST: 2, SFAST: 3, DFAST: 4, LGLOBAL: 5, SGLOBAL: 6, DGLOBAL: 7, LNAME: 8, SNAME: 9, DNAME: 10, LDEREF: 11, SDEREF: 12, DDEREF: 13, LCDEREF: 14, POP: 15, DUP: 16, ROT2: 17, ROT3: 18, LATTR: 19, SATTR: 20, DATTR: 21, LMETH: 22, CALLM: 23, CALL: 24, CALLKW: 25, CALLEX: 26, SUB: 27, SSUB: 28, DSUB: 29, SLICE: 30, BIN: 31, IBIN: 32, UN: 33, CMP: 34, JMP: 35, JF: 36, JT: 37, JFK: 38, JTK: 39, GETITER: 40, FORITER: 41, BTUPLE: 42, BLIST: 43, BSET: 44, BDICT: 45, LAPPEND: 46, SADD: 47, MADD: 48, LEXTEND: 49, SUPDATE: 50, DUPDATE: 51, DMERGE: 52, L2T: 53, UNPACK: 54, UNPACKEX: 55, FMT: 56, BSTR: 57, MKFUNC: 58, MKCLASS: 59, RET: 60, YIELD: 61, YFROM: 62, SETUP: 63, POPBLK: 64, PUSHEXC: 65, POPEXC: 66, EXCMATCH: 67, RERAISE: 68, RAISE: 69, WENTER: 70, WEXIT: 71, WEXITX: 72, IMPORT: 73, IMPFROM: 74, IMPSTAR: 75, LINE: 76, MATCH: 77, SANN: 78, SHOW: 79, DUP2: 80, LASSERT: 81, SETUPW: 82, BSETC: 83 };
export const BINOPS = ['+', '-', '*', '/', '//', '%', '**', '<<', '>>', '&', '|', '^', '@']; export const CMPS = ['==', '!=', '<', '<=', '>', '>=', 'in', 'not in', 'is', 'is not'];

export class Code { constructor(o) { Object.assign(this, o); } }

// ---------- names: which variable lives where ----------
class Scope {
  constructor(kind, parent, name) { Object.assign(this, { kind, parent, name, defs: new Set(), uses: new Set(), globals: new Set(), nonlocals: new Map(), cells: new Set(), frees: new Set(), params: [], kids: new Map(), gen: false }); }
  get fn() { return this.kind === 'function' || this.kind === 'comp'; }
}
class Names {
  constructor(mod) { this.warn = []; this.map = new Map(); this.top = new Scope('module', null, '<module>'); this.s = this.top; this.stmts(mod.body ?? []); this.resolve(this.top); }
  bad(m, n) { throw new PySyntax(m, n.l, n.c, n.el, n.ec); }
  sub(node, kind, name, f) { const s = new Scope(kind, this.s, name); this.map.set(node, s); this.s.kids.set(node, s); const o = this.s; this.s = s; f(s); this.s = o; return s; }
  def(id, n) { const s = this.s; if (s.kind === 'comp' && n?.walrus) { let t = s; while (t.kind === 'comp') t = t.parent; if (t.kind === 'class') this.bad('assignment expression within a comprehension cannot be used in a class body', n); t.defs.add(id); s.uses.add(id); for (let q = s; q !== t; q = q.parent) q.nonlocals.set(id, 'walrus'); return; } if (!s.globals.has(id) && !s.nonlocals.has(id)) s.defs.add(id); }
  stmts(L) { for (const n of L) this.stmt(n); }
  stmt(n) {
    switch (n.k) {
      case 'Expr': return this.e(n.v); case 'Assign': this.e(n.v); for (const t of n.targets) this.t(t); return; case 'Aug': this.e(n.target); this.e(n.v); return this.t(n.target);
      case 'Ann': if (!(this.s.fn && n.target.k === 'Name')) this.e(n.ann); if (n.v) this.e(n.v); if (n.target.k === 'Name') this.def(n.target.id, n); else this.t(n.target); return;
      case 'Return': if (!this.s.fn) this.bad("'return' outside function", n); if (n.v) this.e(n.v); return; case 'Raise': if (n.v) this.e(n.v); if (n.cause) this.e(n.cause); return;
      case 'Global': case 'Nonlocal': { const S = this.s; const w = n.k === 'Global' ? 'global' : 'nonlocal'; for (const id of n.names) { if (S.params.includes(id)) this.bad(`name '${id}' is parameter and ${w}`, n); if (S.uses.has(id) && !S.defs.has(id)) this.bad(`name '${id}' is used prior to ${w} declaration`, n); if (S.defs.has(id)) this.bad(`name '${id}' is assigned to before ${w} declaration`, n); if (n.k === 'Global') { S.globals.add(id); this.top.defs.add(id); } else { if (S.kind === 'module') this.bad('nonlocal declaration not allowed at module level', n); let p = S.parent; while (p && !(p.fn && (p.defs.has(id) || p.nonlocals.has(id)) && !p.globals.has(id))) p = p.parent; if (!p) (this.late ??= []).push([S, id, n]); S.nonlocals.set(id, n); } } return; }
      case 'Del': return this.t(n.v, true); case 'Assert': this.e((n.dbg = { ...n.test, k: 'Name', id: '__debug__' })); this.e(n.test); if (n.msg) this.e(n.msg); return;
      case 'Import': for (const a of n.names) this.def(a.as ?? a.path.split('.')[0], n); return; case 'From': if (n.names[0].name === '*') { if (this.s.kind !== 'module') this.bad('import * only allowed at module level', n); return; } if (n.mod === '__future__') { for (const a of n.names) if (!['annotations', 'print_function', 'division', 'absolute_import', 'unicode_literals', 'generators', 'nested_scopes', 'with_statement', 'generator_stop'].includes(a.name)) this.bad(a.name === 'braces' ? 'not a chance' : `future feature ${a.name} is not defined`, n); } for (const a of n.names) this.def(a.as ?? a.name, n); return;
      case 'If': case 'While': this.e(n.test); this.stmts(n.body); this.stmts(n.els); return; case 'For': this.e(n.it); this.t(n.target); this.stmts(n.body); this.stmts(n.els); return;
      case 'Try': this.stmts(n.body); for (const h of n.hs) { if (h.type) this.e(h.type); if (h.name) this.def(h.name, h); this.stmts(h.body); } this.stmts(n.els); this.stmts(n.fin); return;
      case 'With': for (const i of n.items) { this.e(i.e); if (i.as) this.t(i.as); } this.stmts(n.body); return;
      case 'Match': this.e(n.subj); for (const c of n.cases) { this.pat(c.pat); if (c.guard) this.e(c.guard); this.stmts(c.body); } return;
      case 'Def': this.def(n.name, n); for (const d of n.decs) this.e(d); this.args(n.args); for (const a of Object.values(n.args.ann)) this.e(a); if (n.ret) this.e(n.ret); for (const t of n.tps ?? []) this.top.defs.add(t); this.sub(n, 'function', n.name, (s) => { this.params(n.args, s); this.stmts(n.body); }); return;
      case 'Class': this.def(n.name, n); for (const d of n.decs) this.e(d); for (const b of n.bases) this.e(b); for (const k of n.kws) this.e(k.v); this.sub(n, 'class', n.name, () => this.stmts(n.body)); return;
    }
  }
  args(a) { for (const d of a.defs) this.e(d); for (const d of a.kwdefs) if (d) this.e(d); }
  params(a, s) { s.params = [...a.args, ...a.kwonly, ...(a.star ? [a.star] : []), ...(a.kw ? [a.kw] : [])]; for (const p of s.params) s.defs.add(p); }
  pat(p) { switch (p.k) { case 'PVal': return this.e(p.e); case 'PCap': return this.def(p.name, p); case 'PStar': if (p.name !== '_') this.def(p.name, p); return; case 'PAs': this.pat(p.p); return this.def(p.name, p); case 'POr': case 'PSeq': return p.v.forEach((x) => this.pat(x)); case 'PCls': this.e(p.cls); p.pos.forEach((x) => this.pat(x)); return p.kws.forEach((x) => this.pat(x[1])); case 'PMap': p.keys.forEach((x) => this.e(x)); p.v.forEach((x) => this.pat(x)); if (p.rest) this.def(p.rest, p); } }
  t(n) { switch (n.k) { case 'Name': return this.def(n.id, n); case 'Tuple': case 'List': { if (n.v.filter((x) => x.k === 'Star').length > 1) this.bad('multiple starred expressions in assignment', n); return n.v.forEach((x) => this.t(x)); } case 'Star': return this.t(n.v); case 'Attr': return this.e(n.v); case 'Sub': this.e(n.v); return this.e(n.i); } }
  e(n) {
    if (!n) return; switch (n.k) {
      case 'Name': { this.s.uses.add(n.id); if (n.id === 'super' && this.s.fn) this.s.uses.add('__class__'); return; } case 'Num': case 'Str': case 'Bytes': case 'Const': return; case 'FStr': for (const p of n.v) this.fpart(p); return;
      case 'Bin': this.e(n.a); return this.e(n.b); case 'Un': case 'Star': case 'Attr': return this.e(n.v); case 'Bool': case 'List': case 'Tuple': case 'Set': return n.v.forEach((x) => this.e(x)); case 'Cmp': this.e(n.a); return n.v.forEach((x) => this.e(x)); case 'Dict': n.keys.forEach((x) => this.e(x)); return n.v.forEach((x) => this.e(x)); case 'IfExp': this.e(n.test); this.e(n.yes); return this.e(n.no);
      case 'Sub': this.e(n.v); return this.e(n.i); case 'Slice': this.e(n.lo); this.e(n.hi); return this.e(n.st); case 'Call': this.e(n.f); n.args.forEach((x) => this.e(x)); return n.kws.forEach((x) => this.e(x.v)); case 'Walrus': this.e(n.v); return this.def(n.id, { ...n, walrus: true });
      case 'Yield': case 'YieldFrom': if (this.s.kind === 'comp') this.bad(`'yield' inside ${this.s.name === '<genexpr>' ? 'generator expression' : 'list comprehension'}`, n); if (!this.s.fn) this.bad(`'yield' outside function`, n); this.s.gen = true; return this.e(n.v);
      case 'Lambda': this.args(n.args); this.sub(n, 'function', '<lambda>', (s) => { this.params(n.args, s); this.e(n.body); }); return;
      case 'ListComp': case 'SetComp': case 'DictComp': case 'GenExp': { this.e(n.gens[0].it); this.sub(n, 'comp', { ListComp: '<listcomp>', SetComp: '<setcomp>', DictComp: '<dictcomp>', GenExp: '<genexpr>' }[n.k], (s) => { s.params = ['.0']; s.defs.add('.0'); n.gens.forEach((g, i) => { if (i) this.e(g.it); this.t(g.target); g.ifs.forEach((x) => this.e(x)); }); this.e(n.item); if (n.val) this.e(n.val); }); return; }
    }
  }
  fpart(p) { if (typeof p === 'string') return; this.e(p.v); p.spec?.forEach((x) => this.fpart(x)); }
  resolve(s) { // cells and free variables
    for (const [S, id, n] of this.late ?? []) { let p = S.parent; while (p && !(p.fn && p.defs.has(id))) p = p.parent; if (!p) this.bad(`no binding for nonlocal '${id}' found`, n); } this.late = null;
    const need = new Set([...s.uses, ...s.nonlocals.keys()]); for (const k of s.kids.values()) { this.resolve(k); for (const f of k.frees) need.add(f); }
    for (const id of need) { const own = s.defs.has(id) && !s.nonlocals.has(id); const kidWants = [...s.kids.values()].some((k) => k.frees.has(id)); if (s.fn && own) { if (kidWants) s.cells.add(id); continue; } if (s.kind === 'class' && id === '__class__') { if (kidWants) s.cells.add(id); continue; } if (s.globals.has(id)) { if (!kidWants) continue; } if (s.kind === 'module') continue; if (this.outer(s.parent, id) && !s.globals.has(id)) s.frees.add(id); }
  }
  outer(p, id) { for (; p; p = p.parent) { if (p.kind === 'class' && id === '__class__') return true; if (p.fn && p.defs.has(id) && !p.nonlocals.has(id)) return true; if (p.fn && p.globals.has(id)) return false; } return false; }
}

// ---------- code ----------
export function compile(tree, file, { repl = false, lines } = {}) { const N = new Names(tree.k === 'Expression' ? { body: [{ k: 'Expr', v: tree.body }] } : tree); const u = new Unit(N, N.top, '<module>', '<module>', file, null); u.src = lines; if (tree.k === 'Expression') { u.at(tree.body); u.e(tree.body); u.op(O.RET); return u.done(); } u.repl = repl; for (const s of tree.body) if (s.k === 'From' && s.mod === '__future__' && s.names.some((a) => a.name === 'annotations')) u.fut = true; u.doc(tree.body); u.body(tree.body); u.op(O.CONST, u.k(null)); u.op(O.RET); const c = u.done(); c.warn = [...(tree.warn ?? []), ...N.warn]; return c; }
class Unit {
  constructor(N, s, name, qual, file, up) { Object.assign(this, { N, s, name, qual, file, up, ops: [], pos: [], consts: [], names: [], ni: new Map(), ki: new Map(), blk: [], cur: [1, 0, 1, 0], src: up?.src, fut: up?.fut }); this.vars = [...s.params]; if (s.fn) for (const d of s.defs) if (!this.vars.includes(d)) this.vars.push(d); this.cells = [...s.cells, ...s.frees]; this.first = 1; this.breaks = new Set(); }
  bad(m, n) { throw new PySyntax(m, n.l, n.c, n.el, n.ec); }
  at(n) { this.cur = [n.l, n.c, n.el, n.ec]; }
  op(o, a = 0) { this.ops.push(o, a); this.pos.push(this.cur); return this.ops.length - 2; }
  jump(o) { return this.op(o, -1); }
  land(...j) { for (const x of j) this.ops[x + 1] = this.ops.length; }
  get here() { return this.ops.length; }
  k(v) { let i = this.ki.get(v); if (i === undefined) { i = this.consts.length; this.consts.push(v); this.ki.set(v, i); } return i; }
  n(s) { let i = this.ni.get(s); if (i === undefined) { i = this.names.length; this.names.push(s); this.ni.set(s, i); } return i; }
  done() { const s = this.s; return new Code({ name: this.name, qual: this.qual, file: this.file, first: this.first, ops: this.ops, pos: this.pos, consts: this.consts, names: this.names, vars: this.vars, nvars: this.vars.length, cells: this.cells, ncells: s.cells.size, argc: 0, posonly: 0, kwonly: 0, star: false, kw: false, gen: s.gen, comp: s.kind === 'comp' && this.name !== '<genexpr>', kind: s.kind, cellargs: null, docs: this.docs ?? null, lines: this.breaks, src: this.src }); }
  doc(body) { const d = body[0]; if (d?.k === 'Expr' && d.v.k === 'Str') { this.docs = d.v.v; if (this.s.kind !== 'function') { this.op(O.CONST, this.k(this.docs)); this.store('__doc__'); } } }
  // ---- variables ----
  load(id) { const s = this.s; if (s.fn) { if (s.cells.has(id) || s.frees.has(id)) return this.op(O.LDEREF, this.cells.indexOf(id)); if (s.defs.has(id) && !s.globals.has(id) && !s.nonlocals.has(id)) return this.op(O.LFAST, this.vars.indexOf(id)); return this.op(O.LGLOBAL, this.n(id)); } if (s.kind === 'class') { if (s.frees.has(id) && !s.globals.has(id)) return this.op(O.LCDEREF, this.cells.indexOf(id)); return this.op(s.globals.has(id) ? O.LGLOBAL : O.LNAME, this.n(id)); } return this.op(O.LNAME, this.n(id)); }
  store(id) { const s = this.s; if (s.fn) { if (s.globals.has(id)) return this.op(O.SGLOBAL, this.n(id)); if (s.cells.has(id) || s.frees.has(id)) return this.op(O.SDEREF, this.cells.indexOf(id)); if (s.nonlocals.get(id) === 'walrus' || !this.vars.includes(id)) return this.op(O.SGLOBAL, this.n(id)); return this.op(O.SFAST, this.vars.indexOf(id)); } if (s.globals.has(id)) return this.op(O.SGLOBAL, this.n(id)); if (s.kind === 'class' && s.nonlocals.has(id)) return this.op(O.SDEREF, this.cells.indexOf(id)); return this.op(O.SNAME, this.n(id)); }
  del(id) { const s = this.s; if (s.fn && !s.globals.has(id)) { if (s.cells.has(id) || s.frees.has(id)) return this.op(O.DDEREF, this.cells.indexOf(id)); return this.op(O.DFAST, this.vars.indexOf(id)); } return this.op(s.globals.has(id) ? O.DGLOBAL : O.DNAME, this.n(id)); }
  // ---- statements ----
  body(L) { for (const n of L) this.stmt(n); }
  line(n) { this.at(n); this.breaks.add(n.l); this.op(O.LINE, n.l); }
  stmt(n) {
    if (n.k !== 'Def' && n.k !== 'Class') this.line(n); else { const d = n.dl ? n.decs[0] : n; this.at(n); this.breaks.add(d.l); this.op(O.LINE, d.l); }
    switch (n.k) {
      case 'Expr': if (n.v.k === 'Str' || (n.v.k === 'Const' && !this.repl)) { if (!this.repl) return; } this.e(n.v); this.at(n.v); this.op(this.repl && this.s.kind === 'module' ? O.SHOW : O.POP); return;
      case 'Assign': this.e(n.v); n.targets.forEach((t, i) => { if (i < n.targets.length - 1) this.op(O.DUP); this.t(t); }); return;
      case 'Aug': return this.aug(n); case 'Ann': if (n.v) { this.e(n.v); this.t(n.target); } if (n.target.k === 'Name' && !n.target.par && !this.s.fn) { if (this.fut) this.op(O.CONST, this.k('')); else this.e(n.ann); this.op(O.SANN, this.n(n.target.id)); } return;
      case 'Pass': case 'Global': case 'Nonlocal': return;
      case 'Return': { if (this.s.kind !== 'function') this.bad("'return' outside function", n); const simple = !n.v || n.v.k === 'Const' || n.v.k === 'Num' || n.v.k === 'Str'; if (!simple) this.e(n.v); this.unwind(0, !simple); if (simple) { if (n.v) this.e(n.v); else this.op(O.CONST, this.k(null)); } this.at(n); this.op(O.RET); return; }
      case 'Raise': if (n.v) { this.e(n.v); if (n.cause) this.e(n.cause); } this.at(n); this.op(O.RAISE, n.v ? (n.cause ? 2 : 1) : 0); return;
      case 'Del': return this.dels(n.v);
      case 'Assert': { if (n.test.k === 'Tuple' && n.test.v.length) this.N.warn.push({ l: n.l, m: 'assertion is always true, perhaps remove parentheses?' }); const off = this.cond(n.dbg, false); const t = this.cond(n.test, true); this.op(O.LASSERT); if (n.msg) { this.e(n.msg); this.at(n); this.op(O.CALL, 1); } this.at(n.test); this.op(O.RAISE, 1); this.land(...t, ...off); return; }
      case 'Import': for (const a of n.names) { this.at(n); this.op(O.IMPORT, this.k([a.path, 0, null])); if (a.as) { const p = a.path.split('.').slice(1); void p; this.op(O.IMPFROM, this.n('*' + a.path)); this.op(O.ROT2); this.op(O.POP); this.store(a.as); } else this.store(a.path.split('.')[0]); } return;
      case 'From': if (n.mod === '__future__') { for (const a of n.names) { if (a.name === 'braces') this.bad('not a chance', n); if (!['annotations', 'division', 'print_function', 'absolute_import', 'unicode_literals', 'generators', 'nested_scopes', 'with_statement', 'generator_stop', 'barry_as_FLUFL'].includes(a.name)) this.bad(`future feature ${a.name} is not defined`, n); this.op(O.CONST, this.k(null)); this.store(a.as ?? a.name); } return; } this.op(O.IMPORT, this.k([n.mod, n.level, n.names.map((a) => a.name)])); if (n.names[0].name === '*') { this.op(O.IMPSTAR); return; } for (const a of n.names) { this.op(O.IMPFROM, this.n(a.name)); this.store(a.as ?? a.name); } this.op(O.POP); return;
      case 'If': { const f = this.cond(n.test, false); this.body(n.body); if (n.els.length) { const j = this.jump(O.JMP); this.land(...f); this.body(n.els); this.land(j); } else this.land(...f); return; }
      case 'While': { const top = this.here - 2; const b = { t: 'loop', brk: [], cont: top }; const forever = (n.test.k === 'Const' && n.test.v === true) || (n.test.k === 'Num' && n.test.v); const f = forever ? [] : this.cond(n.test, false); this.blk.push(b); this.body(n.body); this.blk.pop(); this.op(O.JMP, top); this.land(...f); this.body(n.els); this.land(...b.brk); return; }
      case 'For': { this.e(n.it); this.op(O.GETITER); const first = this.jump(O.JMP); const top = this.here; this.line(n); this.land(first); this.at(n.it); const j = this.jump(O.FORITER); this.at(n.target); this.t(n.target); const b = { t: 'for', brk: [], cont: top }; this.blk.push(b); this.body(n.body); this.blk.pop(); this.op(O.JMP, top); this.land(j); this.body(n.els); this.land(...b.brk); return; }
      case 'Break': case 'Continue': { let i = this.blk.length - 1; while (i >= 0 && this.blk[i].t !== 'loop' && this.blk[i].t !== 'for') i--; if (i < 0) this.bad(n.k === 'Break' ? "'break' outside loop" : "'continue' not properly in loop", n); const b = this.blk[i]; this.unwind(i + 1, false); if (n.k === 'Break') { if (b.t === 'for') this.op(O.POP); b.brk.push(this.jump(O.JMP)); } else this.op(O.JMP, b.cont); return; }
      case 'Try': return n.fin.length ? this.tryFin(n) : this.tryExc(n); case 'With': return this.with(n, 0); case 'Match': return this.match(n);
      case 'Def': { for (const d of n.decs) this.e(d); this.fun(n, n.args, n.name, (u) => { u.doc(n.body); u.body(n.body); u.op(O.CONST, u.k(null)); u.op(O.RET); }, n.ret); for (const d of [...n.decs].reverse()) { this.at(d); this.op(O.CALL, 1); } this.at(n); this.store(n.name); return; }
      case 'Class': { for (const d of n.decs) this.e(d); const s = this.N.map.get(n); const u = new Unit(this.N, s, n.name, this.q(n.name), this.file, this); u.first = n.l; u.at(n); u.op(O.LNAME, u.n('__name__')); u.op(O.SNAME, u.n('__module__')); u.op(O.CONST, u.k(u.qual)); u.op(O.SNAME, u.n('__qualname__')); u.doc(n.body); u.body(n.body); if (s.cells.has('__class__')) u.op(O.CONST, u.k('cell')); else u.op(O.CONST, u.k(null)); u.op(O.RET); this.closure(u.done()); this.seq(n.bases, O.BLIST, true); this.op(O.BDICT, 0); for (const k of n.kws) if (k.name) { this.op(O.CONST, this.k(k.name)); this.e(k.v); this.op(O.MADD, 1); } else { this.e(k.v); this.op(O.DMERGE); } this.at(n); this.op(O.MKCLASS, this.k(n.name)); for (const d of [...n.decs].reverse()) { this.at(d); this.op(O.CALL, 1); } this.at(n); this.store(n.name); return; }
    }
    throw new Error('statement ' + n.k);
  }
  q(name) { return this.s.kind === 'module' || this.s.globals.has(name) ? name : this.s.kind === 'class' ? `${this.qual}.${name}` : `${this.qual}.<locals>.${name}`; }
  closure(code) { for (const id of code.cells.slice(code.ncells)) { const i = this.cells.indexOf(id); this.op(O.CONST, this.k(i)); } this.op(O.CONST, this.k(code)); this.op(O.MKFUNC, code.cells.length - code.ncells); }
  fun(n, a, name, gen, ret) { // pushes a function. The defaults come first: list of defaults, dict of keyword defaults, dict of annotations
    const s = this.N.map.get(n); const u = new Unit(this.N, s, name, this.q(name), this.file, this); u.first = n.dl ?? n.l; u.at(n); gen(u); const c = u.done(); c.argc = a.args.length; c.posonly = a.pos.length; c.kwonly = a.kwonly.length; c.star = !!a.star; c.kw = !!a.kw; const ca = s.params.map((p, i) => [i, u.cells.indexOf(p)]).filter(([, j]) => j >= 0 && j < c.ncells); c.cellargs = ca.length ? ca : null;
    for (const d of a.defs) this.e(d); this.op(O.BTUPLE, a.defs.length); const kd = a.kwonly.map((p, i) => [p, a.kwdefs[i]]).filter((x) => x[1]); for (const [p, d] of kd) { this.op(O.CONST, this.k(p)); this.e(d); } this.op(O.BDICT, kd.length); const an = this.fut ? [] : Object.entries(a.ann ?? {}); for (const [p, d] of an) { this.op(O.CONST, this.k(p)); this.e(d); } if (ret && !this.fut) { this.op(O.CONST, this.k('return')); this.e(ret); } this.op(O.BDICT, an.length + (ret && !this.fut ? 1 : 0)); this.at(n); this.closure(c);
  }
  // leave blocks early: break, continue, return. keep: a return value lies on top of the stack
  unwind(down, keep) {
    const saved = this.blk; for (let i = saved.length - 1; i >= down; i--) { const b = saved[i]; this.blk = saved.slice(0, i); if (b.t === 'try') this.op(O.POPBLK); else if (b.t === 'fin') { this.op(O.POPBLK); this.body(b.body); } else if (b.t === 'with') { this.op(O.POPBLK); if (keep) this.op(O.ROT2); this.at(b.at); this.op(O.WEXIT); this.op(O.POP); } else if (b.t === 'exc') { if (b.name) { this.op(O.POPBLK); } this.op(O.POPEXC); if (keep) this.op(O.ROT2); this.op(O.POP); if (b.name) { this.op(O.CONST, this.k(null)); this.store(b.name); this.del(b.name); } } else if (b.t === 'for' ) { if (keep) this.op(O.ROT2); this.op(O.POP); } } this.blk = saved;
  }
  tryExc(n) {
    const h = this.jump(O.SETUP); this.blk.push({ t: 'try' }); this.body(n.body); this.blk.pop(); this.op(O.POPBLK); this.body(n.els); const ends = [this.jump(O.JMP)]; this.land(h); this.op(O.PUSHEXC); // stack: exception
    for (const c of n.hs) {
      let no = null; if (c.type) { this.line(c); this.e(c.type); this.at(c.type); this.op(O.EXCMATCH); no = this.jump(O.JF); } else this.line(c);
      if (c.name) { this.op(O.DUP); this.store(c.name); const cl = this.jump(O.SETUP); this.blk.push({ t: 'exc', name: c.name }); this.body(c.body); this.blk.pop(); this.op(O.POPBLK); this.op(O.POPEXC); this.op(O.POP); this.op(O.CONST, this.k(null)); this.store(c.name); this.del(c.name); ends.push(this.jump(O.JMP)); this.land(cl); this.op(O.CONST, this.k(null)); this.store(c.name); this.del(c.name); this.op(O.RERAISE, 1); }
      else { this.blk.push({ t: 'exc' }); this.body(c.body); this.blk.pop(); this.op(O.POPEXC); this.op(O.POP); ends.push(this.jump(O.JMP)); }
      if (no !== null) this.land(no);
    } this.op(O.RERAISE, 0); this.land(...ends);
  }
  tryFin(n) { const h = this.jump(O.SETUP); this.blk.push({ t: 'fin', body: n.fin }); if (n.hs.length) this.tryExc({ ...n, fin: [] }); else this.body(n.body); this.blk.pop(); this.op(O.POPBLK); this.body(n.fin); const j = this.jump(O.JMP); this.land(h); this.op(O.PUSHEXC); this.blk.push({ t: 'exc' }); this.body(n.fin); this.blk.pop(); this.op(O.RERAISE, 0); this.land(j); }
  with(n, i) {
    const it = n.items[i]; this.e(it.e); this.at(it.e); this.op(O.WENTER); this.op(O.CALL, 0); const h = this.jump(O.SETUPW); if (it.as) this.t(it.as); else this.op(O.POP); this.blk.push({ t: 'with', at: it.e }); if (i < n.items.length - 1) this.with(n, i + 1); else this.body(n.body); this.blk.pop(); this.op(O.POPBLK); this.at(it.e); this.op(O.WEXIT); this.op(O.POP); const j = this.jump(O.JMP); this.land(h); this.op(O.PUSHEXC); this.op(O.WEXITX); const ok = this.jump(O.JT); this.op(O.RERAISE, 0); this.land(ok); this.op(O.POPEXC); this.op(O.POP); this.op(O.POP); this.land(j);
  }
  aug(n) {
    const t = n.target, o = BINOPS.indexOf(n.op); if (t.k === 'Name') { this.at(t); this.load(t.id); this.e(n.v); this.at(n); this.op(O.IBIN, o); this.store(t.id); return; }
    if (t.k === 'Attr') { this.e(t.v); this.op(O.DUP); this.at(t); this.op(O.LATTR, this.n(t.a)); this.e(n.v); this.at(n); this.op(O.IBIN, o); this.op(O.ROT2); this.at(t); this.op(O.SATTR, this.n(t.a)); return; }
    this.e(t.v); this.e(t.i); this.op(O.DUP2); this.at(t); this.op(O.SUB); this.e(n.v); this.at(n); this.op(O.IBIN, o); this.op(O.ROT3); this.at(t); this.op(O.SSUB);
  }
  dels(n) { switch (n.k) { case 'Name': this.at(n); this.del(n.id); return; case 'Attr': this.e(n.v); this.at(n); this.op(O.DATTR, this.n(n.a)); return; case 'Sub': this.e(n.v); this.e(n.i); this.at(n); this.op(O.DSUB); return; default: n.v.forEach((x) => this.dels(x)); } }
  t(n) { // store the value on top of the stack
    switch (n.k) { case 'Name': this.at(n); this.store(n.id); return; case 'Attr': this.e(n.v); this.at(n); this.op(O.SATTR, this.n(n.a)); return; case 'Sub': this.e(n.v); this.e(n.i); this.at(n); this.op(O.SSUB); return;
      case 'Tuple': case 'List': { const s = n.v.findIndex((x) => x.k === 'Star'); this.at(n); if (s < 0) this.op(O.UNPACK, n.v.length); else this.op(O.UNPACKEX, s + (n.v.length - s - 1) * 256); for (const x of n.v) this.t(x.k === 'Star' ? x.v : x); return; } case 'Star': this.bad('starred assignment target must be in a list or tuple', n); } throw new Error('target ' + n.k);
  }
  match(n) { this.e(n.subj); const ends = []; for (const c of n.cases) { this.line(c); const vals = [], caps = []; const p = this.pat(c.pat, vals, caps); const dup = caps.find((x, i) => caps.indexOf(x) !== i); if (dup) this.bad(`multiple assignments to name '${dup}' in pattern`, c.pat); this.op(O.DUP); for (const v of vals) this.e(v); this.op(O.BTUPLE, vals.length); this.at(c.pat); this.op(O.MATCH, this.k({ p, n: caps.length })); const f = [this.jump(O.JF)]; for (const x of [...caps].reverse()) this.store(x); if (c.guard) f.push(...this.cond(c.guard, false)); this.op(O.POP); this.body(c.body); ends.push(this.jump(O.JMP)); this.land(...f); } this.op(O.POP); this.land(...ends); }
  pat(p, V, C) { const val = (e) => { V.push(e); return V.length - 1; }; const cap = (x) => { C.push(x); return C.length - 1; };
    switch (p.k) { case 'PAny': return { k: '_' }; case 'PVal': return { k: '=', i: val(p.e), is: p.e.k === 'Const' }; case 'PCap': return { k: 'c', i: cap(p.name) }; case 'PStar': return { k: '*', i: p.name === '_' ? -1 : cap(p.name) }; case 'PAs': { const x = this.pat(p.p, V, C); return { k: 'as', p: x, i: cap(p.name) }; }
      case 'POr': { const base = C.length; let names = null; const v = p.v.map((x) => { const c = []; const q = this.pat(x, V, c); const off = (y) => { if (y.i !== undefined && ['c', '*', 'as'].includes(y.k) && y.i >= 0) { y.i = base + (names ?? c).indexOf(c[y.i]); } for (const z of [y.p, ...(y.v ?? []), ...(y.pos ?? []), ...(y.kws?.map((w) => w[1]) ?? [])]) if (z) off(z); }; if (names && [...names].sort().join() !== [...c].sort().join()) this.bad('alternative patterns bind different names', p); off(q); names ??= c; return q; }); C.push(...names); return { k: '|', v }; }
      case 'PSeq': return { k: '[', v: p.v.map((x) => this.pat(x, V, C)) }; case 'PMap': return { k: '{', keys: p.keys.map(val), v: p.v.map((x) => this.pat(x, V, C)), rest: p.rest ? cap(p.rest) : -1 }; case 'PCls': return { k: 'C', i: val(p.cls), pos: p.pos.map((x) => this.pat(x, V, C)), kws: p.kws.map(([a, x]) => [a, this.pat(x, V, C)]) }; } }
  // jumps when the condition is `when`. Returns the jumps to land
  cond(n, when) {
    if (n.k === 'Un' && n.op === 'not') return this.cond(n.v, !when);
    if (n.k === 'Bool') { const all = n.op === 'and'; if (all !== when) return n.v.flatMap((x) => this.cond(x, when)); const skip = n.v.slice(0, -1).flatMap((x) => this.cond(x, !when)); const j = this.cond(n.v.at(-1), when); this.land(...skip); return j; }
    this.e(n); this.at(n); return [this.jump(when ? O.JT : O.JF)];
  }
  // ---- expressions ----
  seq(L, build, n) { // list of values that may contain *x
    if (!L.some((x) => x.k === 'Star')) { L.forEach((x) => this.e(x)); if (n) this.at(n); this.op(build, L.length); return; } const set = build === O.BSET || build === O.BSETC; this.op(set ? O.BSET : O.BLIST, 0); for (const x of L) if (x.k === 'Star') { this.e(x.v); this.at(x); this.op(set ? O.SUPDATE : O.LEXTEND); } else { this.e(x); this.op(set ? O.SADD : O.LAPPEND, 1); } if (n) this.at(n); if (build === O.BTUPLE) this.op(O.L2T);
  }
  e(n) {
    switch (n.k) {
      case 'Num': this.at(n); this.op(O.CONST, this.k(n.fl !== undefined ? { fl: n.fl } : n.v)); return; case 'Str': this.at(n); this.op(O.CONST, this.k(n.v)); return; case 'Bytes': this.at(n); this.op(O.CONST, this.k({ by: n.v })); return; case 'Const': this.at(n); this.op(O.CONST, this.k(n.v)); return;
      case 'Name': this.at(n); this.load(n.id); return; case 'FStr': for (const p of n.v) this.fpart(p, n); if (n.v.length !== 1 || typeof n.v[0] === 'string') { this.at(n); this.op(O.BSTR, n.v.length); } return;
      case 'Bin': if (n.a.k === 'Num' && n.b.k === 'Num' && n.a.fl === undefined && n.b.fl === undefined && typeof n.a.v === 'number' && typeof n.b.v === 'number' && '+-*'.includes(n.op)) { const v = n.op === '+' ? n.a.v + n.b.v : n.op === '-' ? n.a.v - n.b.v : n.a.v * n.b.v; if (Number.isSafeInteger(v) && !Object.is(v, -0)) { this.at(n); this.op(O.CONST, this.k(v)); return; } } this.e(n.a); this.e(n.b); this.at(n); this.op(O.BIN, BINOPS.indexOf(n.op)); return;
      case 'Un': if (n.op === '-' && n.v.k === 'Num' && n.v.fl === undefined && n.v.v !== 0) { this.at(n); this.op(O.CONST, this.k(-n.v.v)); return; } this.e(n.v); this.at(n); this.op(O.UN, { '-': 0, '+': 1, '~': 2, not: 3 }[n.op]); return;
      case 'Bool': { const j = []; n.v.forEach((x, i) => { this.e(x); if (i < n.v.length - 1) { this.at(x); j.push(this.jump(n.op === 'and' ? O.JFK : O.JTK)); } }); this.land(...j); return; }
      case 'Cmp': { const lit = (x) => ({ Num: x.fl !== undefined ? 'float' : 'int', Str: 'str', Bytes: 'bytes', Tuple: 'tuple' }[x.k]); n.ops.forEach((o, i) => { if (!o.startsWith('is')) return; const t = [i ? n.v[i - 1] : n.a, n.v[i]].map((x) => (x.k === 'Tuple' && x.v.some((y) => !lit(y) && y.k !== 'Const') ? null : lit(x))).find(Boolean); if (t) this.N.warn.push({ l: n.l, m: `"${o}" with '${t}' literal. Did you mean "${o === 'is' ? '==' : '!='}"?` }); }); this.e(n.a); if (n.ops.length === 1) { this.e(n.v[0]); this.at(n); this.op(O.CMP, CMPS.indexOf(n.ops[0])); return; } const j = []; n.ops.forEach((o, i) => { this.e(n.v[i]); const last = i === n.ops.length - 1; if (!last) { this.op(O.DUP); this.op(O.ROT3); } this.at(n); this.op(O.CMP, CMPS.indexOf(o)); if (!last) j.push(this.jump(O.JFK)); }); const e = this.jump(O.JMP); this.land(...j); this.op(O.ROT2); this.op(O.POP); this.land(e); return; }
      case 'IfExp': { const f = this.cond(n.test, false); this.e(n.yes); const j = this.jump(O.JMP); this.land(...f); this.e(n.no); this.land(j); return; }
      case 'Attr': this.e(n.v); this.at(n); this.op(O.LATTR, this.n(n.a)); return; case 'Sub': this.e(n.v); this.e(n.i); this.at(n); this.op(O.SUB); return;
      case 'Slice': for (const x of [n.lo, n.hi, n.st]) if (x) this.e(x); else this.op(O.CONST, this.k(null)); this.op(O.SLICE); return;
      case 'Tuple': this.seq(n.v, O.BTUPLE, n); return; case 'List': this.seq(n.v, O.BLIST, n); return; case 'Set': this.seq(n.v, n.v.length > 2 && n.v.every((x) => ['Num', 'Str', 'Const', 'Bytes'].includes(x.k)) ? O.BSETC : O.BSET, n); return;
      case 'Dict': { const star = n.keys.includes(null); if (!star) { n.keys.forEach((k, i) => { this.e(k); this.e(n.v[i]); }); this.at(n); this.op(O.BDICT, n.keys.length); return; } this.op(O.BDICT, 0); n.keys.forEach((k, i) => { if (k) { this.e(k); this.e(n.v[i]); this.op(O.MADD, 1); } else { this.e(n.v[i]); this.at(n.v[i]); this.op(O.DUPDATE); } }); return; }
      case 'Call': return this.call(n); case 'Star': this.bad("can't use starred expression here", n); break;
      case 'Walrus': this.e(n.v); this.op(O.DUP); { const s = this.s; if (s.kind === 'comp' && (s.frees.has(n.id) || s.cells.has(n.id))) this.op(O.SDEREF, this.cells.indexOf(n.id)); else this.store(n.id); } return;
      case 'Yield': if (n.v) this.e(n.v); else this.op(O.CONST, this.k(null)); this.at(n); this.op(O.YIELD); return; case 'YieldFrom': this.e(n.v); this.at(n); this.op(O.GETITER, 1); this.op(O.CONST, this.k(null)); this.op(O.YFROM); return;
      case 'Lambda': return this.fun(n, n.args, '<lambda>', (u) => { u.at(n.body); u.op(O.LINE, n.body.l); u.e(n.body); u.op(O.RET); });
      case 'ListComp': case 'SetComp': case 'DictComp': case 'GenExp': return this.comp(n);
    } throw new Error('expression ' + n.k);
  }
  fpart(p, n) { if (typeof p === 'string') { this.at(n); this.op(O.CONST, this.k(p)); return; } if (p.eq) { this.op(O.CONST, this.k(p.eq)); } this.e(p.v); let conv = { s: 1, r: 2, a: 3 }[p.conv] ?? 0; if (p.eq && !conv && !p.spec) conv = 2; if (p.spec) { for (const x of p.spec) this.fpart(x, n); this.op(O.BSTR, p.spec.length); } this.at(p.v.l ? { l: p.l, c: p.c, el: p.el, ec: p.ec } : n); this.op(O.FMT, conv + (p.spec ? 4 : 0)); if (p.eq) this.op(O.BSTR, 2); }
  call(n) {
    const f = n.f; { const k = f.k === 'Const' ? { null: 'NoneType', true: 'bool', false: 'bool' }[String(f.v)] : { Num: 'int', Str: 'str', FStr: 'str', Tuple: 'tuple', List: 'list', Dict: 'dict', Set: 'set', ListComp: 'list', DictComp: 'dict', SetComp: 'set', Bytes: 'bytes' }[f.k]; if (k) this.N.warn.push({ l: n.l, m: `'${f.fl !== undefined ? 'float' : k}' object is not callable; perhaps you missed a comma?` }); } const plain = !n.args.some((x) => x.k === 'Star') && !n.kws.some((k) => !k.name); const meth = f.k === 'Attr' && plain && !n.kws.length && n.args.length < 200; const pos = meth || f.k === 'Attr' ? (f.al !== n.l ? { l: f.al, c: f.ac, el: n.el, ec: n.ec } : n) : n;
    if (meth) { this.e(f.v); this.at(f.al !== f.l ? { l: f.al, c: f.ac, el: f.el, ec: f.ec } : f); this.op(O.LMETH, this.n(f.a)); n.args.forEach((x) => this.e(x)); this.at(pos); this.op(O.CALLM, n.args.length); return; }
    this.e(f); if (plain) { n.args.forEach((x) => this.e(x)); if (!n.kws.length) { this.at(pos); this.op(O.CALL, n.args.length); return; } n.kws.forEach((k) => this.e(k.v)); this.at(pos); this.op(O.CONST, this.k(n.kws.map((k) => k.name))); this.op(O.CALLKW, n.args.length + n.kws.length); return; }
    if (n.args.length === 1 && n.args[0].k === 'Star') { this.op(O.BLIST, 0); this.e(n.args[0].v); this.at(n); this.op(O.LEXTEND, 1); } else { this.op(O.BLIST, 0); for (const x of n.args) if (x.k === 'Star') { this.e(x.v); this.at(n); this.op(O.LEXTEND, 1); } else { this.e(x); this.op(O.LAPPEND, 1); } } if (n.kws.length) { this.op(O.BDICT, 0); for (const k of n.kws) if (k.name) { this.op(O.BDICT, 0); this.op(O.CONST, this.k(k.name)); this.e(k.v); this.op(O.MADD, 1); this.at(n); this.op(O.DMERGE); } else { this.e(k.v); this.at(n); this.op(O.DMERGE); } } this.at(pos); this.op(O.CALLEX, n.kws.length ? 1 : 0);
  }
  comp(n) {
    const s = this.N.map.get(n); const name = s.name; const u = new Unit(this.N, s, name, this.q(name), this.file, this); u.first = n.l; u.at(n); const g = name === '<genexpr>'; if (g) s.gen = true; const add = { ListComp: O.LAPPEND, SetComp: O.SADD, DictComp: O.MADD }[n.k]; if (!g) u.op({ ListComp: O.BLIST, SetComp: O.BSET, DictComp: O.BDICT }[n.k], 0);
    const loop = (i) => { if (i === n.gens.length) { u.e(n.item); if (n.val) u.e(n.val); u.at(n.item); if (g) { u.op(O.YIELD); u.op(O.POP); } else u.op(add, n.gens.length + 1); return; } const G = n.gens[i]; if (i) { u.e(G.it); u.op(O.GETITER); } else u.op(O.LFAST, 0); const top = u.here; u.at(G.it); const j = u.jump(O.FORITER); u.at(G.target); u.t(G.target); const f = G.ifs.flatMap((x) => u.cond(x, false)); loop(i + 1); for (const x of f) u.ops[x + 1] = u.here; u.op(O.JMP, top); u.land(j); }; loop(0); if (g) u.op(O.CONST, u.k(null)); u.op(O.RET);
    const c = u.done(); c.argc = 1; const ca = [0].map((i) => [i, u.cells.indexOf('.0')]).filter((x) => x[1] >= 0); c.cellargs = ca.length ? ca : null; this.at(n); this.op(O.BTUPLE, 0); this.op(O.BDICT, 0); this.op(O.BDICT, 0); this.closure(c); this.e(n.gens[0].it); this.at(n.gens[0].it); this.op(O.GETITER); this.at(n); this.op(O.CALL, 1);
  }
}
