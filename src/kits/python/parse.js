// Python 3.12 parser: tokens to a syntax tree. Every node: { k: kind, l, c, el, ec, ... } (line and column of the start and the end).
import { Lexer, PySyntax } from './lex.js';
const SOFT = new Set(['match', 'case', 'type', '_']);
const BIN = [['|'], ['^'], ['&'], ['<<', '>>'], ['+', '-'], ['*', '/', '//', '%', '@']];
const AUG = new Set(['+=', '-=', '*=', '/=', '//=', '%=', '**=', '&=', '|=', '^=', '<<=', '>>=', '@=']);
const NAMED = { Attr: 'attribute', Sub: 'subscript', Star: 'starred', Name: 'name', List: 'list', Tuple: 'tuple', Lambda: 'lambda', Call: 'function call', Bin: 'expression', Bool: 'expression', Un: 'expression', GenExp: 'generator expression', Yield: 'yield expression', YieldFrom: 'yield expression', ListComp: 'list comprehension', SetComp: 'set comprehension', DictComp: 'dict comprehension', Dict: 'dict literal', Set: 'set display', FStr: 'f-string expression', Num: 'literal', Str: 'literal', Bytes: 'literal', Cmp: 'comparison', IfExp: 'conditional expression', Walrus: 'named expression' };
const nameOf = (n) => (n.k === 'Const' ? { true: 'True', false: 'False', null: 'None' }[String(n.v)] ?? 'ellipsis' : NAMED[n.k] ?? 'expression');
export function parse(src, { mode = 'exec' } = {}) { const L = new Lexer(src.replace(/\r\n?/g, '\n')); L.run(); const P = new Parser(L); const a = mode === 'eval' ? P.evalInput() : P.file(); a.warn = L.warn ?? []; return a; }
class Parser {
  constructor(L) { this.L = L; this.T = L.T; this.p = 0; this.t = this.T[0]; if (this.t?.t === 'err') this.fail(); }
  next() { const t = this.t; this.last = t; this.t = this.T[++this.p]; if (this.t?.t === 'err') { this.pend = true; } return t; }
  fail(msg, a, b, kind) { // a syntax error at the current token, or from node a to node b. As in CPython, a mistake that the tokenizer finds later in the text wins
    if (msg) { a ??= this.t; b ??= a; const E = new PySyntax(msg, a.l, a.c, b.el, b.ec, kind); const o = this.L.open, z = this.T.at(-1); if (this.t.t === 'end') E.more = true; else if (z.t === 'err' && !this.trying) { if (!(z.e.more && this.t.t !== 'err')) throw z.e; throw z.e; } if (o && !this.trying && (this.t.l > o.l || !this.T.slice(this.p + 1).some((x) => !['nl', 'end', 'out'].includes(x.t)))) { const U = new PySyntax(`'${o.v}' was never closed`, o.l, o.c); U.more = E.more; throw U; } throw E; }
    const t = this.t; if (t.t === 'err') { if (this.L.open && !t.e.more && !/paren|unmatched|unterminated/.test(t.e.message) && this.L.open.l < t.l) { /* the tokenizer error wins */ } throw t.e; } const o = this.L.open;
    const err = this.T.at(-1); if (err.t === 'err') throw err.e;
    if (o && (t.l > o.l || t.t === 'nl' || t.t === 'end')) { const E = new PySyntax(`'${o.v}' was never closed`, o.l, o.c); E.more = !this.T.slice(this.p).some((x) => !['nl', 'end', 'out'].includes(x.t)); throw E; }
    if (t.t === 'in') throw new PySyntax('unexpected indent', t.l, this.eol(t.l), t.l, -1, 'IndentationError'); if (t.t === 'out') { const n = this.T[this.p + 1] ?? t; throw new PySyntax('invalid syntax', n.l, n.c, n.el, n.ec); }
    const E = new PySyntax('invalid syntax', t.l, t.c, t.el, Math.max(t.ec, t.c + 1)); if (t.t === 'end') E.more = true; throw E;
  }
  eol(l) { return (this.L.s.split('\n')[l - 1] ?? '').length; }
  is(v) { const t = this.t; return t.v === v && (t.t === 'op' || t.t === 'kw'); }
  soft(v) { return this.t.t === 'name' && this.t.v === v; }
  eat(v) { if (this.is(v)) { this.next(); return true; } return false; }
  need(v) { if (this.is(v)) return this.next(); this.fail(); }
  colon(forced) { if (this.is(':')) return this.next(); if (!forced && this.t.t !== 'nl') this.fail(); if (this.t.t === 'err') this.fail(); if (this.is('=') && this.lastExpr) { /* if x = 3: */ } if (this.L.open && (this.t.l > this.L.open.l || this.t.t === 'nl')) this.fail(); this.fail("expected ':'"); }
  mk(k, a, o) { const z = this.last ?? a; return { k, l: a.l, c: a.c, el: z.el, ec: z.ec, ...o }; }
  // ---- statements ----
  file() { const body = []; while (this.t.t !== 'end') { if (this.t.t === 'nl') { this.next(); continue; } if (this.t.t === 'in') this.fail('unexpected indent', { l: this.t.l, c: this.eol(this.t.l), el: this.t.l, ec: -1 }, undefined, 'IndentationError'); body.push(...this.stmt()); } return { k: 'Module', body, l: 1, c: 0 }; }
  evalInput() { if (this.t.t === 'in') this.next(); const e = this.exprs(); while (this.t.t === 'nl' || this.t.t === 'out') this.next(); if (this.t.t !== 'end') this.fail(); return { k: 'Expression', body: e, l: 1, c: 0 }; }
  block(what, at) { // after the colon
    if (this.t.t !== 'nl') return this.simple(); this.next(); if (this.t.t !== 'in') { const t = this.t; const E = new PySyntax(`expected an indented block after ${what} on line ${at.l}`, t.l, t.c, t.el, Math.max(t.ec, t.c + 1), 'IndentationError'); if (t.t === 'err') this.fail(); if (t.t === 'end' || (t.t === 'out' && this.T[this.p + 1]?.t === 'end')) E.more = true; if (t.t === 'end' || t.t === 'out') { const n = this.T.slice(this.p).find((x) => x.t !== 'out'); E.l = n.l; E.c = n.c; E.el = n.el; E.ec = Math.max(n.ec, n.c + 1); if (n.t === 'end') { const ls = this.L.s.replace(/\n$/, '').split('\n'); E.l = ls.length; E.c = ls.at(-1).length; E.ec = E.c + 1; E.el = E.l; } } throw E; }
    this.next(); const body = []; while (this.t.t !== 'out' && this.t.t !== 'end') { if (this.t.t === 'nl') { this.next(); continue; } if (this.t.t === 'in') this.fail('unexpected indent', { l: this.t.l, c: this.eol(this.t.l), el: this.t.l, ec: -1 }, undefined, 'IndentationError'); body.push(...this.stmt()); } if (this.t.t === 'out') { const z = this.last; this.next(); this.last = z; } return body;
  }
  stmt() {
    const t = this.t; if (t.t === 'kw') switch (t.v) {
      case 'if': return [this.ifs()]; case 'while': { this.next(); const test = this.cond(); this.colon(); const body = this.block("'while' statement", t); const els = this.elses(); return [this.mk('While', t, { test, body, els })]; }
      case 'for': return [this.fors()]; case 'try': return [this.trys()]; case 'with': return [this.withs()]; case 'def': return [this.def([])]; case 'class': return [this.cls([])];
      case 'async': this.fail('async functions are not part of this simulation', t);
    }
    if (this.is('@')) { const decs = []; const first = this.t; while (this.eat('@')) { decs.push(this.named()); if (this.t.t !== 'nl') this.fail(); this.next(); } if (this.is('def')) return [Object.assign(this.def(decs), { dl: first.l })]; if (this.is('class')) return [Object.assign(this.cls(decs), { dl: first.l })]; this.fail(); }
    if (this.soft('match') && this.isMatch()) return [this.match()];
    return this.simple();
  }
  simple() { const out = []; for (;;) { out.push(this.small()); if (this.eat(';')) { if (this.t.t === 'nl') break; continue; } break; } if (this.t.t === 'nl') { this.next(); return out; } if (this.t.t === 'end') return out; this.afterExpr(out.at(-1)); this.fail(); }
  afterExpr(s) { // a better message when a line goes on where it should end
    const e = s?.k === 'Expr' ? s.v : null; if (e?.k === 'Name' && ['print', 'exec'].includes(e.id) && !['=', '.', '[', '('].includes(this.t.v) && ['name', 'num', 'str', 'fstr', 'kw'].includes(this.t.t)) { const a = this.quiet(() => this.exprs()); if (a) this.fail(`Missing parentheses in call to '${e.id}'. Did you mean ${e.id}(...)?`, e, a); }
  }
  quiet(f) { const p = this.p, t = this.t, l = this.last, q = this.trying; this.trying = true; try { return f(); } catch (e) { if (!(e instanceof PySyntax)) throw e; this.p = p; this.t = t; this.last = l; return null; } finally { this.trying = q; } }
  small() {
    const t = this.t; if (t.t === 'kw') switch (t.v) {
      case 'pass': case 'break': case 'continue': this.next(); return this.mk(t.v[0].toUpperCase() + t.v.slice(1), t);
      case 'return': this.next(); return this.mk('Return', t, { v: this.endOf() ? null : this.exprs(true) });
      case 'raise': { this.next(); if (this.endOf()) return this.mk('Raise', t, { v: null, cause: null }); const v = this.expr(); const cause = this.eat('from') ? this.expr() : null; return this.mk('Raise', t, { v, cause }); }
      case 'global': case 'nonlocal': { this.next(); const names = [this.ident()]; while (this.eat(',')) names.push(this.ident()); return this.mk(t.v === 'global' ? 'Global' : 'Nonlocal', t, { names }); }
      case 'del': { this.next(); const v = this.exprs(true); this.target(v, 'delete'); return this.mk('Del', t, { v }); }
      case 'assert': { this.next(); const test = this.expr(); const msg = this.eat(',') ? this.expr() : null; return this.mk('Assert', t, { test, msg }); }
      case 'import': { this.next(); const names = []; do { const a = this.t; const path = this.dotted(); names.push(this.mk('alias', a, { path, as: this.eat('as') ? this.ident() : null })); } while (this.eat(',')); if (this.is('from')) this.fail(`Did you mean to use 'from ... import ...' instead?`, t); return this.mk('Import', t, { names }); }
      case 'from': return this.fromImport();
      case 'else': case 'elif': case 'except': case 'finally': case 'in': case 'is': case 'and': case 'or': case 'as': this.fail();
    }
    if (t.t === 'name' && t.v === 'type' && this.T[this.p + 1]?.t === 'name' && this.T[this.p + 2]?.v === '=') { this.next(); const n = this.next(); this.next(); const v = this.expr(); return this.mk('Assign', t, { targets: [{ ...n, k: 'Name', id: n.v }], v }); }
    const wal = () => { if (this.t.t === 'name' && this.T[this.p + 1]?.v === ':=') { this.next(); this.fail(); } }; wal(); const a = this.exprs(true); const nx = this.t;
    if (nx.t === 'op') {
      if (nx.v === '=') { const parts = [a]; while (this.eat('=')) { wal(); parts.push(this.is('yield') ? this.yieldExpr() : this.exprs(true)); } const v = parts.pop(); for (const x of parts) this.target(x, 'assign', "here. Maybe you meant '==' instead of '='?"); return this.mk('Assign', t, { targets: parts, v }); }
      if (AUG.has(nx.v)) { if (!['Name', 'Attr', 'Sub'].includes(a.k)) this.fail(`'${nameOf(a)}' is an illegal expression for augmented assignment`, a); this.next(); const v = this.is('yield') ? this.yieldExpr() : this.exprs(); return this.mk('Aug', t, { target: a, op: nx.v.slice(0, -1), v }); }
      if (nx.v === ':') { if (a.k === 'Name' || a.k === 'Attr' || a.k === 'Sub') { if (this.T[this.p + 1]?.t === 'nl') this.fail(); this.next(); const ann = this.expr(); const v = this.eat('=') ? (this.is('yield') ? this.yieldExpr() : this.exprs(true)) : null; return this.mk('Ann', t, { target: a, ann, v }); } if (a.k === 'List' || a.k === 'Tuple') { if (this.T[this.p + 1]?.t !== 'nl') this.fail(`only single target (not ${a.k.toLowerCase()}) can be annotated`, a); } }
    }
    return this.mk('Expr', t, { v: a });
  }
  endOf() { return this.t.t === 'nl' || this.t.t === 'end' || this.is(';'); }
  ident() { if (this.t.t === 'name') return this.next().v; if (this.t.t === 'kw' && false) return ''; this.fail(); }
  dotted() { let s = this.ident(); while (this.eat('.')) s += '.' + this.ident(); return s; }
  fromImport() {
    const t = this.next(); let level = 0; while (this.is('.') || this.is('...')) level += this.next().v.length; const mod = level && this.is('import') ? '' : this.dotted(); this.need('import'); if (this.is('*')) { this.next(); return this.mk('From', t, { mod, level, names: [{ name: '*', as: null }] }); }
    const par = this.eat('('); const names = []; if (this.t.t === 'nl') this.fail(); do { if (par && this.is(')')) break; const a = this.t; const name = this.ident(); names.push(this.mk('alias', a, { name, as: this.eat('as') ? this.ident() : null })); } while (this.eat(',') && !(this.t.t === 'nl' && this.fail('trailing comma not allowed without surrounding parentheses'))); if (par) this.need(')'); return this.mk('From', t, { mod, level, names });
  }
  target(n, how, tail = '') { // may this stand on the left of = ?
    switch (n.k) { case 'Name': if (n.id === '__debug__') this.fail('cannot assign to __debug__', n); return; case 'Attr': case 'Sub': return; case 'Tuple': case 'List': for (const x of n.v) this.target(x, how, ''); return; case 'Star': if (how === 'delete') this.fail('cannot delete starred', n); this.target(n.v, how); return;
      default: { const nm = nameOf(n); const plain = ['True', 'False', 'None', 'ellipsis'].includes(nm); this.fail(`cannot ${how === 'delete' ? 'delete' : 'assign to'} ${nm}${plain && nm !== 'ellipsis' ? '' : tail && how !== 'delete' ? ' ' + tail : ''}`, n); } }
  }
  cond() { const e = this.named(); if (this.is('=') ) { const b = this.T[this.p + 1]; void b; if (e.k === 'Name' || ['Num', 'Str', 'Const', 'Call', 'Attr', 'Sub', 'Bin', 'Cmp', 'Bool', 'Un'].includes(e.k)) { this.next(); const r = this.quiet(() => this.bitor()); if (r && !this.is('=') && !this.is(':=')) { const m = e.k === 'Name' ? "invalid syntax. Maybe you meant '==' or ':=' instead of '='?" : e.k === 'Attr' || e.k === 'Sub' ? `cannot assign to ${nameOf(e)} here. Maybe you meant '==' instead of '='?` : ['List', 'Tuple', 'Const'].includes(e.k) ? 'invalid syntax' : `cannot assign to ${nameOf(e)} here. Maybe you meant '==' instead of '='?`; this.fail(m, e, e.k === 'Name' ? r : e); } this.fail(); } } return e; }
  ifs() { const t = this.next(); const test = this.cond(); this.colon(); const body = this.block(`'${t.v}' statement`, t); let els = []; if (this.is('elif')) els = [this.ifs()]; else els = this.elses(); return this.mk('If', t, { test, body, els }); }
  elses() { if (!this.is('else')) return []; const t = this.next(); this.colon(true); return this.block("'else' statement", t); }
  fors() { const t = this.next(); const target = this.targetList(); if (!this.is('in')) { this.target(target, 'assign'); this.fail(); } this.target(target, 'assign'); this.next(); const it = this.exprs(true); this.colon(); const body = this.block("'for' statement", t); const els = this.elses(); return this.mk('For', t, { target, it, body, els }); }
  targetList() { const a = this.t; const one = () => { if (this.is('*')) { const s = this.next(); return this.mk('Star', s, { v: this.bitor() }); } return this.bitor(); }; const x = [one()]; let tup = false; while (this.eat(',')) { tup = true; if (this.is('in') || this.is('=')) break; x.push(one()); } return tup ? this.mk('Tuple', a, { v: x }) : x[0]; }
  trys() {
    const t = this.next(); this.colon(true); const body = this.block("'try' statement", t); const hs = []; let els = [], fin = [];
    while (this.is('except')) { const e = this.next(); let type = null, name = null; const star = this.eat('*'); if (star) this.fail('except* is not part of this simulation', e); if (!this.is(':')) { if (this.t.t === 'nl') this.colon(); type = this.expr(); if (this.is(',')) { const x = this.exprsFrom(type); if (this.is(':') || this.is('as')) this.fail('multiple exception types must be parenthesized', type, x); this.fail(); } if (this.eat('as')) name = this.ident(); } this.colon(); hs.push(this.mk('Handler', e, { type, name, body: this.block("'except' statement", e) })); }
    if (hs.length && this.is('else')) { const e = this.next(); this.colon(true); els = this.block("'else' statement", e); } if (this.is('finally')) { const e = this.next(); this.colon(true); fin = this.block("'finally' statement", e); } if (!hs.length && !fin.length) { const at = this.t.t === 'out' ? this.T.slice(this.p).find((x) => x.t !== 'out') : this.t; this.fail("expected 'except' or 'finally' block", at); } hs.slice(0, -1).forEach((h) => { if (!h.type) this.fail("default 'except:' must be last", h); }); return this.mk('Try', t, { body, hs, els, fin });
  }
  withs() {
    const t = this.next(); const items = []; const item = () => { const a = this.expr(); let as = null; if (this.eat('as')) { as = this.is('(') || this.is('[') ? this.atomExpr() : this.targetOne(); this.target(as, 'assign'); } items.push({ e: a, as }); };
    let done = false; if (this.is('(')) { done = this.quiet(() => { this.next(); do { if (this.is(')')) break; item(); } while (this.eat(',')); this.need(')'); if (!this.is(':')) this.fail(); return true; }); if (!done) items.length = 0; } if (!done) do item(); while (this.eat(',')); this.colon(); return this.mk('With', t, { items, body: this.block("'with' statement", t) });
  }
  targetOne() { return this.atomExpr(); }
  def(decs) {
    const t = this.next(); const nm = this.t; const name = this.ident(); let tps = null; if (this.is('[')) tps = this.typeParams(); if (!this.is('(')) this.fail("expected '('"); this.next(); const args = this.params(')'); this.need(')'); const ret = this.eat('->') ? this.expr() : null; this.colon(true); const body = this.block(`function definition`, t); void nm; return this.mk('Def', t, { name, args, ret, body, decs, tps });
  }
  typeParams() { this.next(); const out = []; while (!this.is(']')) { this.eat('*') || this.eat('**'); out.push(this.ident()); if (this.eat(':')) this.expr(); if (!this.eat(',')) break; } this.need(']'); return out; }
  cls(decs) { const t = this.next(); const name = this.ident(); if (this.is('[')) this.typeParams(); let args = [], kws = []; if (this.eat('(')) { ({ args, kws } = this.callArgs()); this.need(')'); } this.colon(); return this.mk('Class', t, { name, bases: args, kws, body: this.block('class definition', t), decs }); }
  params(end) { // def f(a, /, b=1, *args, c, d=2, **kw)
    const P = { pos: [], args: [], defs: [], star: null, kwonly: [], kwdefs: [], kw: null, ann: {} }; const seen = new Set(); let kwo = false, dflt = false; const ann = end === ')';
    const one = () => { const t = this.t; if (t.t !== 'name') this.fail(); this.next(); if (seen.has(t.v)) this.fail(`duplicate argument '${t.v}' in function definition`, t); seen.add(t.v); if (ann && this.eat(':')) P.ann[t.v] = this.is('*') ? (this.next(), this.expr()) : this.expr(); return t; };
    while (!this.is(end)) {
      if (this.is('/')) { const t = this.next(); if (!P.args.length) this.fail('at least one argument must precede /', t); if (P.pos.length) this.fail('/ may appear only once', t); if (kwo) this.fail('/ must be ahead of *', t); P.pos = [...P.args]; }
      else if (this.is('**')) { this.next(); P.kw = one().v; if (this.is('=')) this.fail('var-keyword argument cannot have default value'); if (this.eat(',') && !this.is(end)) this.fail('arguments cannot follow var-keyword argument'); break; }
      else if (this.is('*')) { const s = this.next(); if (kwo) this.fail('* argument may appear only once', s); kwo = true; if (this.is(',')) { if (this.T[this.p + 1]?.v === end || this.T[this.p + 1]?.v === '**') this.fail('named arguments must follow bare *', s); } else if (this.is(end)) this.fail('named arguments must follow bare *', s); else { P.star = one().v; if (this.is('=')) this.fail('var-positional argument cannot have default value'); } }
      else { const a = one(); let d = null; if (this.eat('=')) { if (this.is(',') || this.is(end)) this.fail('expected default value expression', this.last); d = this.expr(); } if (kwo) { P.kwonly.push(a.v); P.kwdefs.push(d); } else { if (d) dflt = true; else if (dflt) this.fail('parameter without a default follows parameter with a default', a); P.args.push(a.v); if (d) P.defs.push(d); } }
      if (!this.eat(',')) break;
    }
    if (!this.is(end)) this.fail(); return P;
  }
  // ---- match ----
  isMatch() { // "match" is a statement only when the line ends with a colon and an indented "case" follows
    let i = this.p + 1; const n = this.T[i]; if (!n || n.t === 'nl' || (n.t === 'op' && !['(', '[', '{', '-', '*', '~'].includes(n.v)) || (n.t === 'kw' && !['not', 'None', 'True', 'False', 'lambda'].includes(n.v))) return false; for (; this.T[i] && this.T[i].t !== 'nl'; i++) if (this.T[i].t === 'end' || this.T[i].t === 'err') return false; return this.T[i - 1]?.v === ':' && this.T[i + 1]?.t === 'in' ? this.T[i + 2]?.v === 'case' : this.T[i - 1]?.v === ':';
  }
  match() { const t = this.next(); const subj = this.exprs(true); this.colon(); if (this.t.t === 'nl') this.next(); if (this.t.t !== 'in') { const E = new PySyntax(`expected an indented block after 'match' statement on line ${t.l}`, this.t.l, this.t.c, undefined, undefined, 'IndentationError'); E.more = this.t.t === 'end'; throw E; } this.next(); const cases = []; while (this.t.t !== 'out' && this.t.t !== 'end') { if (this.t.t === 'nl') { this.next(); continue; } if (!this.soft('case')) this.fail(); const c = this.next(); const pat = this.patterns(); const guard = this.eat('if') ? this.named() : null; this.colon(); cases.push(this.mk('Case', c, { pat, guard, body: this.block("'case' statement", c) })); } if (this.t.t === 'out') this.next(); return this.mk('Match', t, { subj, cases }); }
  patterns() { const a = this.t; const one = () => (this.is('*') ? (this.next(), { k: 'PStar', name: this.ident() }) : this.pattern()); const x = [one()]; let seq = false; while (this.eat(',')) { seq = true; if (this.is(':') || this.is('if')) break; x.push(one()); } return seq || x[0].k === 'PStar' ? this.mk('PSeq', a, { v: x }) : x[0]; }
  pattern() { const a = this.t; const x = [this.closed()]; while (this.eat('|')) x.push(this.closed()); let p = x.length > 1 ? this.mk('POr', a, { v: x }) : x[0]; if (this.eat('as')) p = this.mk('PAs', a, { p, name: this.ident() }); return p; }
  closed() {
    const t = this.t; if (t.t === 'num' || t.t === 'str' || t.t === 'fstr' || this.is('-') || this.is('None') || this.is('True') || this.is('False')) { const e = this.is('-') ? this.unary() : this.atom(); return this.mk('PVal', t, { e }); }
    if (t.t === 'name') { let e = this.mk('Name', this.next(), { id: t.v }); if (t.v === '_' && !this.is('.')) return this.mk('PAny', t); if (!this.is('.') && !this.is('(')) return this.mk('PCap', t, { name: t.v }); while (this.eat('.')) e = this.mk('Attr', t, { v: e, a: this.ident() }); if (this.eat('(')) { const pos = [], kws = []; while (!this.is(')')) { if (this.t.t === 'name' && this.T[this.p + 1]?.v === '=') { const n = this.ident(); this.next(); kws.push([n, this.pattern()]); } else pos.push(this.pattern()); if (!this.eat(',')) break; } this.need(')'); return this.mk('PCls', t, { cls: e, pos, kws }); } return this.mk('PVal', t, { e }); }
    if (this.is('(') || this.is('[')) { const o = this.next().v, z = o === '(' ? ')' : ']'; const x = []; let comma = false; while (!this.is(z)) { x.push(this.is('*') ? (this.next(), { k: 'PStar', name: this.ident() }) : this.pattern()); if (!this.eat(',')) break; comma = true; } this.need(z); return o === '(' && x.length === 1 && !comma ? x[0] : this.mk('PSeq', t, { v: x }); }
    if (this.is('{')) { this.next(); const keys = [], v = []; let rest = null; while (!this.is('}')) { if (this.eat('**')) rest = this.ident(); else { keys.push(this.is('-') ? this.unary() : this.t.t === 'name' ? this.atomExpr() : this.atom()); this.need(':'); v.push(this.pattern()); } if (!this.eat(',')) break; } this.need('}'); return this.mk('PMap', t, { keys, v, rest }); } this.fail();
  }
  // ---- expressions ----
  exprs(star = false) { const a = this.t; if (this.is('yield')) return this.yieldExpr(); const first = this.starOr(star); return this.is(',') ? this.exprsFrom(first, star) : first; }
  exprsFrom(first, star = true) { const x = [first]; while (this.eat(',')) { if (this.stops()) break; x.push(this.starOr(star)); } return this.mk('Tuple', first, { v: x }); }
  starOr(ok) { if (this.is('*') && ok !== null) { const t = this.next(); return this.mk('Star', t, { v: this.bitor() }); } return this.named(); }
  stops() { const t = this.t; return t.t === 'nl' || t.t === 'end' || (t.t === 'op' && [')', ']', '}', '=', ':', ';'].includes(t.v)) || AUG.has(t.v); }
  yieldExpr() { const t = this.next(); if (this.eat('from')) return this.mk('YieldFrom', t, { v: this.expr() }); return this.mk('Yield', t, { v: this.stops() ? null : this.exprs(true) }); }
  named() { const t = this.t; if (t.t === 'name' && this.T[this.p + 1]?.v === ':=' ) { this.next(); this.next(); const v = this.expr(); return this.mk('Walrus', t, { id: t.v, target: { k: 'Name', id: t.v, l: t.l, c: t.c, el: t.el, ec: t.ec }, v }); } const e = this.expr(); if (this.is(':=')) this.fail(`cannot use assignment expressions with ${nameOf(e)}`, e); return e; }
  expr() {
    const t = this.t; if (this.is('lambda')) { this.next(); const args = this.params(':'); this.need(':'); return this.mk('Lambda', t, { args, body: this.expr() }); }
    const a = this.disj(); if (this.is('if')) { const s = [this.p, this.t, this.last]; this.next(); const test = this.disj(); if (!this.is('else')) { if (this.is(':') || this.compIf) { [this.p, this.t, this.last] = s; return a; } this.fail("expected 'else' after 'if' expression", a, test); } this.next(); const no = this.expr(); return this.mk('IfExp', t, { test, yes: a, no }); }
    if (this.t.lv > 0 && this.t.t !== 'nl' && !this.noComma) this.comma(a); return a;
  }
  comma(a) { // two values next to each other inside brackets
    const t = this.t; if (!(t.t === 'name' || t.t === 'num' || t.t === 'str' || t.t === 'fstr' || (t.t === 'kw' && ['None', 'True', 'False', 'not', 'lambda'].includes(t.v))) || (a.k === 'Name' && (SOFT.has(a.id) || ((t.t === 'str' || t.t === 'fstr'))))) return; if (a.k === 'Name' && ['print', 'exec'].includes(a.id)) return; const save = [this.p, this.t, this.last]; const n = this.noComma; this.noComma = true; const b = this.quiet(() => this.expr()); this.noComma = n; [this.p, this.t, this.last] = save; if (b) this.fail('invalid syntax. Perhaps you forgot a comma?', a, b);
  }
  disj() { const t = this.t; const x = [this.conj()]; while (this.eat('or')) x.push(this.conj()); return x.length > 1 ? this.mk('Bool', t, { op: 'or', v: x }) : x[0]; }
  conj() { const t = this.t; const x = [this.inv()]; while (this.eat('and')) x.push(this.inv()); return x.length > 1 ? this.mk('Bool', t, { op: 'and', v: x }) : x[0]; }
  inv() { const t = this.t; if (this.eat('not')) return this.mk('Un', t, { op: 'not', v: this.inv() }); return this.cmp(); }
  cmp() {
    const t = this.t; const a = this.bitor(); const ops = [], v = []; for (;;) { const o = this.t; let op = null; if (o.t === 'op' && ['==', '!=', '<', '>', '<=', '>='].includes(o.v)) { op = o.v; this.next(); } else if (this.is('in')) { op = 'in'; this.next(); } else if (this.is('is')) { this.next(); op = this.eat('not') ? 'is not' : 'is'; } else if (this.is('not') && this.T[this.p + 1]?.v === 'in') { this.next(); this.next(); op = 'not in'; } else break; ops.push(op); v.push(this.bitor()); }
    return ops.length ? this.mk('Cmp', t, { a, ops, v }) : a;
  }
  bitor(lv = 0) { if (lv === BIN.length) return this.unary(); const t = this.t; let a = this.bitor(lv + 1); while (this.t.t === 'op' && BIN[lv].includes(this.t.v)) { const op = this.next(); const b = this.bitor(lv + 1); a = this.mk('Bin', t, { op: op.v, a, b, ol: op.l, oc: op.c }); } return a; }
  unary() { const t = this.t; if (t.t === 'op' && (t.v === '-' || t.v === '+' || t.v === '~')) { this.next(); const v = this.unary(); return this.mk('Un', t, { op: t.v, v }); } return this.power(); }
  power() { const t = this.t; const a = this.atomExpr(); if (this.is('**')) { const op = this.next(); const b = this.unary(); return this.mk('Bin', t, { op: '**', a, b, ol: op.l, oc: op.c }); } return a; }
  atomExpr() {
    const t = this.t; if (this.is('await')) this.fail("'await' outside async function"); let e = this.atom();
    for (;;) {
      if (this.is('.')) { this.next(); e = this.mk('Attr', t, { v: e, a: this.ident(), al: this.last.l, ac: this.last.c }); }
      else if (this.is('(')) { this.next(); const { args, kws } = this.callArgs(); this.need(')'); e = this.mk('Call', t, { f: e, args, kws }); }
      else if (this.is('[')) { this.next(); if (this.is(']')) this.fail(); const i = this.slices(); this.need(']'); e = this.mk('Sub', t, { v: e, i }); }
      else return e;
    }
  }
  slices() { const a = this.t; const one = () => { const s = this.t; let lo = null, hi = null, st = null; if (this.is('*')) { this.next(); return this.mk('Star', s, { v: this.bitor() }); } if (!this.is(':')) { lo = this.named(); if (!this.is(':')) return lo; } this.next(); if (!this.is(':') && !this.is(',') && !this.is(']')) hi = this.expr(); if (this.eat(':') && !this.is(',') && !this.is(']')) st = this.expr(); return this.mk('Slice', s, { lo, hi, st }); }; const x = [one()]; if (!this.is(',')) return x[0].k === 'Star' ? this.mk('Tuple', a, { v: x }) : x[0]; while (this.eat(',')) { if (this.is(']')) break; x.push(one()); } return this.mk('Tuple', a, { v: x }); }
  callArgs() {
    const args = [], kws = []; const seen = new Set(); let kw = null, dbl = false;
    while (!this.is(')')) {
      const t = this.t; if (this.is('**')) { this.next(); kws.push({ name: null, v: this.expr(), l: t.l, c: t.c }); dbl = true; }
      else if (this.is('*')) { this.next(); const v = this.expr(); if (dbl) this.fail('iterable argument unpacking follows keyword argument unpacking', t, v); args.push(this.mk('Star', t, { v })); }
      else if (t.t === 'name' && this.T[this.p + 1]?.v === '=' ) { this.next(); const eq = this.next(); if (seen.has(t.v)) { const z = this.quiet(() => this.expr()); this.fail(`keyword argument repeated: ${t.v}`, t, z ?? t); } seen.add(t.v); if (this.is(',') || this.is(')')) this.fail('expected argument value expression', t, eq); kws.push({ name: t.v, v: this.expr(), l: t.l, c: t.c }); kw = t; if (this.isFor()) this.fail("invalid syntax. Maybe you meant '==' or ':=' instead of '='?", t, eq); }
      else {
        const e = this.named(); if (this.isFor()) { const g = this.comp('GenExp', e, e, null); if (args.length || kws.length || (this.is(',') && this.T[this.p + 1]?.v !== ')')) this.fail('Generator expression must be parenthesized', e, g); args.push(g); }
        else if (this.is('=')) { const n = e.k === 'Const' ? `cannot assign to ${nameOf(e)}` : 'expression cannot contain assignment, perhaps you meant "=="?'; this.fail(n, e.k === 'Const' ? e : e, e.k === 'Const' ? this.t : this.t); }
        else { if (dbl) this.fail('positional argument follows keyword argument unpacking', e); if (kw) { while (this.eat(',') && !this.is(')')) { this.quiet(() => this.named()) || this.next(); } this.fail('positional argument follows keyword argument', this.is(')') ? this.t : e); } args.push(e); }
      }
      if (!this.eat(',')) break;
    } if (!this.is(')')) this.fail(); return { args, kws };
  }
  isFor() { return this.is('for') || (this.is('async') && this.T[this.p + 1]?.v === 'for'); }
  comp(k, start, item, val = null) { const gens = []; while (this.isFor()) { if (this.is('async')) this.fail('asynchronous comprehension outside of an asynchronous function'); this.next(); const target = this.targetList(); this.target(target, 'assign'); if (!this.is('in')) this.fail(); this.next(); const c = this.compIf; this.compIf = true; const it = this.disjOrTernary(); const ifs = []; while (this.eat('if')) { ifs.push(this.disjNamed()); } this.compIf = c; gens.push({ target, it, ifs }); } return this.mk(k, start, { item, val, gens }); }
  end(n) { n.el = this.last.el; n.ec = this.last.ec; return n; }
  disjOrTernary() { return this.disj(); }
  disjNamed() { const t = this.t; if (t.t === 'name' && this.T[this.p + 1]?.v === ':=') return this.named(); return this.disj(); }
  atom() {
    const t = this.t;
    switch (t.t) {
      case 'name': this.next(); return this.mk('Name', t, { id: t.v });
      case 'num': this.next(); return this.mk('Num', t, t.fl !== undefined ? { fl: t.fl } : { v: t.x });
      case 'str': case 'fstr': return this.strings();
      case 'kw': if (t.v === 'None') { this.next(); return this.mk('Const', t, { v: null }); } if (t.v === 'True' || t.v === 'False') { this.next(); return this.mk('Const', t, { v: t.v === 'True' }); } this.fail(); break;
      case 'op':
        if (t.v === '...') { this.next(); return this.mk('Const', t, { v: undefined }); }
        if (t.v === '(') { this.next(); const nc = this.noComma, ci = this.compIf; this.noComma = this.compIf = false; let r; if (this.eat(')')) r = this.mk('Tuple', t, { v: [] }); else if (this.is('yield')) { const y = this.yieldExpr(); this.need(')'); r = { ...y, par: true }; } else { const e = this.starOr(true); if (this.isFor()) { if (e.k === 'Star') this.fail('iterable unpacking cannot be used in comprehension', e); r = this.comp('GenExp', t, e); this.need(')'); this.end(r); } else if (this.is(',')) { const x = this.exprsFrom(e); this.need(')'); r = this.mk('Tuple', t, { v: x.v }); } else { if (this.is('=') && e.k) { const eq = this.t; void eq; this.asg(e); } this.need(')'); if (e.k === 'Star') this.fail('cannot use starred expression here', e); r = { ...e, par: true }; } } this.noComma = nc; this.compIf = ci; return r; }
        if (t.v === '[') { this.next(); const nc = this.noComma, ci = this.compIf; this.noComma = this.compIf = false; let r; if (this.eat(']')) r = this.mk('List', t, { v: [] }); else { const e = this.starOr(true); if (this.isFor()) { if (e.k === 'Star') this.fail('iterable unpacking cannot be used in comprehension', e); r = this.comp('ListComp', t, e); this.need(']'); this.end(r); } else { const x = [e]; while (this.eat(',')) { if (this.is(']')) break; x.push(this.starOr(true)); } if (this.is('=')) this.asg(x.at(-1)); this.need(']'); r = this.mk('List', t, { v: x }); } } this.noComma = nc; this.compIf = ci; return r; }
        if (t.v === '{') return this.braces();
    }
    this.fail();
  }
  asg(e) { if (e.k === 'Name') { this.next(); const r = this.quiet(() => this.bitor()); if (r) this.fail("invalid syntax. Maybe you meant '==' or ':=' instead of '='?", e, r); } this.fail(`cannot assign to ${nameOf(e)} here. Maybe you meant '==' instead of '='?`, e); }
  braces() {
    const t = this.next(); const nc = this.noComma, ci = this.compIf; this.noComma = this.compIf = false; let r;
    if (this.eat('}')) r = this.mk('Dict', t, { keys: [], v: [] });
    else if (this.is('**') || (() => { const s = [this.p, this.t, this.last]; if (this.is('*')) return false; const e = this.named(); const d = this.is(':'); [this.p, this.t, this.last] = s; void e; return d; })()) {
      const keys = [], v = []; let comp = null; while (!this.is('}')) { if (this.eat('**')) { keys.push(null); v.push(this.bitor()); } else { const k = this.expr(); if (!this.is(':')) { this.fail("':' expected after dictionary key", this.last); } this.next(); if (this.is('}') || this.is(',')) this.fail("expression expected after dictionary key and ':'", this.last); const x = this.expr(); if (this.isFor() && !keys.length) { comp = this.comp('DictComp', t, k, x); break; } keys.push(k); v.push(x); } if (!this.eat(',')) break; } this.need('}'); r = comp ? this.end(comp) : this.mk('Dict', t, { keys, v });
    } else { const e = this.starOr(true); if (this.isFor()) { r = this.comp('SetComp', t, e); this.need('}'); this.end(r); } else { const x = [e]; while (this.eat(',')) { if (this.is('}')) break; x.push(this.starOr(true)); } this.need('}'); r = this.mk('Set', t, { v: x }); } } this.noComma = nc; this.compIf = ci; return r;
  }
  strings() { // adjacent literals are joined
    const t = this.t; const parts = []; let b = null, f = false; while (this.t.t === 'str' || this.t.t === 'fstr') { const x = this.next(); const isB = !!x.b; if (b !== null && b !== isB) this.fail('cannot mix bytes and nonbytes literals', t); b = isB; if (x.t === 'fstr') { f = true; parts.push(...x.parts.map((q) => this.part(q))); } else parts.push(x.x); }
    if (!f) return this.mk(b ? 'Bytes' : 'Str', t, { v: parts.join('') }); const out = []; for (const q of parts) if (typeof q === 'string' && typeof out.at(-1) === 'string') out[out.length - 1] += q; else if (q !== '') out.push(q); return this.mk('FStr', t, { v: out });
  }
  part(q) { if (typeof q === 'string') return q; const s = [this.T, this.p, this.t, this.last, this.noComma, this.compIf, this.inF]; this.T = q.toks; this.p = 0; this.t = q.toks[0]; this.last = null; this.noComma = this.compIf = false; this.inF = true; let e; try { e = this.exprs(true); if (this.t.t !== 'end') { if (this.t.t === 'err') this.fail(); const st = this.p; this.p = 0; this.t = q.toks[0]; const x = this.quiet(() => this.expr()); if (x && this.p === st) { const y = this.quiet(() => this.expr()); if (y) this.fail('invalid syntax. Perhaps you forgot a comma?', x, y); } this.p = st; this.t = q.toks[st]; this.fail(`f-string: expecting ${this.is('=') ? "'!', or ':', or '}'" : "'=', or '!', or ':', or '}'"}`); } } catch (x) { if (x instanceof PySyntax && x.message === 'invalid syntax') { x.message = 'f-string: ' + (q.toks[0] === this.t ? `expecting a valid expression after '{'` : 'invalid syntax'); } throw x; } finally { [this.T, this.p, this.t, this.last, this.noComma, this.compIf, this.inF] = s; } return { k: 'FVal', v: e, conv: q.conv, spec: q.spec ? q.spec.map((x) => this.part(x)) : null, eq: q.eq, l: q.l, c: q.c, el: q.el, ec: q.ec }; }
}
