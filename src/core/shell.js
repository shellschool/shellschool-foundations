// A bash-like interpreter: lexer, parser, expansion, pipelines, redirection, control flow and jobs.
import { FSErr, normalize, basename, isBin, stdinBytes } from './vfs.js';

export class Incomplete extends Error {}
export class SyntaxErr extends Error {}
export class Interrupt extends Error {}
class ExitSig { constructor(code) { this.code = code; } }
class LoopSig { constructor(kind) { this.kind = kind; } }
// An indexed or associative array. Values are never changed in place, so a copy of the variables (a subshell) keeps its own.
export class Arr {
  constructor(assoc = false, m = new Map()) { this.assoc = assoc; this.m = m; }
  static of(vals) { return new Arr(false, new Map(vals.map((v, i) => [String(i), String(v)]))); }
  keys() { const k = [...this.m.keys()]; return this.assoc ? k : k.sort((a, b) => a - b); }
  vals() { return this.keys().map((k) => this.m.get(k)); }
  get(k) { return this.m.get(String(k)); }
  with(k, v) { const m = new Map(this.m); m.set(String(k), String(v)); return new Arr(this.assoc, m); }
  without(k) { const m = new Map(this.m); m.delete(String(k)); return new Arr(this.assoc, m); }
  next() { return this.m.size ? Math.max(...[...this.m.keys()].map(Number)) + 1 : 0; }
  toString() { return this.m.get('0') ?? (this.assoc ? '' : ''); }
}

const OPS = ['&&', '||', '&>>', '&>', '2>&1', '1>&2', '>&2', '2>>', '2>', '1>>', '1>', '<<<', '<<-', '<<', '>>', '>|', ';;', '|', '&', ';', '(', ')', '<', '>', '\n'];
const isName = (s) => /^[A-Za-z_]\w*$/.test(s);
// words after which a new command starts, so "((" means arithmetic and "[[" a test
const STARTS = new Set(['do', 'then', 'else', 'elif', '{', '!', 'if', 'while', 'until', 'time']);
const REDIR_OPS = new Set(['<', '>', '>>', '>|', '2>', '2>>', '1>', '1>>', '&>', '&>>', '<<<']);
const ansiC = (s) => s.replace(/\\(n|t|r|a|b|e|E|v|f|\\|'|"|\?|0?[0-7]{1,3}|x[0-9a-fA-F]{1,2}|u[0-9a-fA-F]{1,4})/g, (_, k) => ({ n: '\n', t: '\t', r: '\r', a: '\x07', b: '\b', e: '\x1b', E: '\x1b', v: '\v', f: '\f', '\\': '\\', "'": "'", '"': '"', '?': '?' }[k] ?? (k[0] === 'x' ? String.fromCharCode(parseInt(k.slice(1), 16)) : k[0] === 'u' ? String.fromCharCode(parseInt(k.slice(1), 16)) : String.fromCharCode(parseInt(k, 8)))));

// ---------- lexer ----------
export function lex(src) {
  const toks = []; let i = 0; const n = src.length; const heredocs = [];
  const readSub = (open, close) => { // i is just after the opening; returns raw inside
    let depth = 1, s = '', q = null;
    while (i < n) {
      const c = src[i];
      if (q) { if (c === '\\' && q === '"') { s += c + (src[i + 1] ?? ''); i += 2; continue; } if (c === q) q = null; }
      else if (c === '"' || c === "'") q = c;
      else if (c === open) depth++;
      else if (c === close && --depth === 0) { i++; return s; }
      s += c; i++;
    }
    throw new Incomplete();
  };
  const dollar = (q, items) => {
    if (src.startsWith('$((', i)) {
      i += 3; const body = readSub('(', ')'); if (src[i] === ')') i++;
      items.push({ ar: body, q }); return;
    }
    if (src[i + 1] === '(') { i += 2; items.push({ cs: readSub('(', ')'), q }); return; }
    if (src[i + 1] === '{') { i += 2; items.push({ v: readSub('{', '}'), q, br: true }); return; }
    if (src[i + 1] === "'" && !q) { // $'...' with C escapes
      let j = i + 2, s = ''; while (j < n && src[j] !== "'") { if (src[j] === '\\' && j + 1 < n) { s += src[j] + src[j + 1]; j += 2; } else s += src[j++]; }
      if (j >= n) throw new Incomplete(); items.push({ e: 1 }); for (const x of ansiC(s)) items.push({ c: x, q: 1 }); i = j + 1; return;
    }
    const m = /^\$([A-Za-z_]\w*|[0-9@*#?$!-])/.exec(src.slice(i, i + 80));
    if (m) { items.push({ v: m[1], q }); i += m[0].length; } else { items.push({ c: '$', q: 1 }); i++; }
  };
  const atCmd = (forOk) => { const L = toks.at(-1); if (!L) return true; if (L.t === 'op') return !REDIR_OPS.has(L.v) && L.v !== '<<' && L.v !== '<<-'; if (L.t !== 'word') return false; return STARTS.has(L.raw) || (forOk && L.raw === 'for'); };
  const skipQ = (j) => { const q = src[j]; j++; while (j < n && src[j] !== q) { if (q === '"' && src[j] === '\\') j++; j++; } return j; };
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (c === '\\' && src[i + 1] === '\n') { i += 2; continue; }
    if (c === '#') { while (i < n && src[i] !== '\n') i++; continue; }
    if (src.startsWith('((', i) && atCmd(true)) { // (( arithmetic ))
      let j = i + 2, d = 0, end = -1;
      while (j < n) { const x = src[j]; if (x === "'" || x === '"') { j = skipQ(j) + 1; continue; } if (x === '(') d++; else if (x === ')') { if (d === 0) { if (src[j + 1] === ')') end = j; break; } d--; } j++; }
      if (end >= 0) { toks.push({ t: 'arith', v: src.slice(i + 2, end), at: i, raw: src.slice(i, end + 2) }); i = end + 2; continue; }
      if (j >= n) throw new Incomplete();
    }
    if (src.startsWith('[[', i) && /\s/.test(src[i + 2] ?? '') && atCmd(false)) { // [[ conditional ]]
      let j = i + 2, end = -1;
      while (j < n) { const x = src[j]; if (x === "'" || x === '"') { j = skipQ(j) + 1; continue; } if (x === '\\') { j += 2; continue; } if (src.startsWith(']]', j) && /\s/.test(src[j - 1]) && (j + 2 >= n || /[\s;&|)]/.test(src[j + 2]))) { end = j; break; } j++; }
      if (end < 0) throw new Incomplete();
      toks.push({ t: 'cond', v: src.slice(i + 2, end), at: i, raw: src.slice(i, end + 2) }); i = end + 2; continue;
    }
    if ((src.startsWith('<(', i) || src.startsWith('>(', i)) && (i === 0 || /\s/.test(src[i - 1]))) { // process substitution
      const start = i; i += 2; const body = readSub('(', ')'); toks.push({ t: 'word', items: [{ ps: body, dir: src[start] }], raw: src.slice(start, i), at: start }); continue;
    }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (op) {
      i += op.length;
      if (op === '\n' && heredocs.length) {
        for (const h of heredocs.splice(0)) {
          let body = ''; let closed = false;
          while (i < n) {
            let e = src.indexOf('\n', i); if (e < 0) e = n;
            let line = src.slice(i, e); i = Math.min(n, e + 1); if (h.strip) line = line.replace(/^\t+/, '');
            if (line === h.tag) { closed = true; break; }
            body += line + '\n';
          }
          if (!closed) throw new Incomplete();
          h.tok.body = body;
        }
      }
      const tok = { t: 'op', v: op === '<<-' ? '<<' : op, at: i - op.length }; toks.push(tok);
      if (op === '<<' || op === '<<-') {
        while (src[i] === ' ') i++;
        const m = /^(['"]?)([A-Za-z_]\w*)\1/.exec(src.slice(i));
        if (!m) throw new SyntaxErr("syntax error near unexpected token `newline'");
        i += m[0].length; tok.quoted = !!m[1]; heredocs.push({ tag: m[2], tok, strip: op === '<<-' });
      }
      continue;
    }
    const items = []; const start = i;
    while (i < n) {
      const ch = src[i];
      if (/[ \t\n;|&()<>]/.test(ch)) break;
      if (ch === '\\') { if (i + 1 >= n) throw new Incomplete(); items.push({ c: src[i + 1], q: 1 }); i += 2; continue; }
      if (ch === "'") {
        const e = src.indexOf("'", i + 1); if (e < 0) throw new Incomplete();
        items.push({ e: 1 }); for (const x of src.slice(i + 1, e)) items.push({ c: x, q: 1 }); i = e + 1; continue;
      }
      if (ch === '"') {
        i++; items.push({ e: 1 });
        while (true) {
          if (i >= n) throw new Incomplete();
          const x = src[i];
          if (x === '"') { i++; break; }
          if (x === '\\' && '"\\$`\n'.includes(src[i + 1])) { if (src[i + 1] !== '\n') items.push({ c: src[i + 1], q: 1 }); i += 2; continue; }
          if (x === '$') { dollar(1, items); continue; }
          if (x === '`') { i++; const e = src.indexOf('`', i); if (e < 0) throw new Incomplete(); items.push({ cs: src.slice(i, e), q: 1 }); i = e + 1; continue; }
          items.push({ c: x, q: 1 }); i++;
        }
        continue;
      }
      if (ch === '$') { dollar(0, items); continue; }
      if (ch === '`') { i++; const e = src.indexOf('`', i); if (e < 0) throw new Incomplete(); items.push({ cs: src.slice(i, e), q: 0 }); i = e + 1; continue; }
      items.push({ c: ch, q: 0 }); i++;
    }
    toks.push({ t: 'word', items, raw: src.slice(start, i), at: start });
  }
  if (heredocs.length) throw new Incomplete();
  return toks;
}

// ---------- parser ----------
const REDIR = new Set(['<', '>', '>>', '>|', '2>', '2>>', '1>', '1>>', '&>', '&>>', '2>&1', '1>&2', '>&2', '<<<', '<<']);
const CLOSERS = new Set(['then', 'do', 'done', 'fi', 'else', 'elif', '}', 'esac']);

// "name=", "name+=", "name[sub]=" at the start of a word, found in its items so that quotes and $ in the subscript work
function assignAt(w) {
  const m = /^([A-Za-z_]\w*)(\[|\+?=)/.exec(w.raw); if (!m) return null; const it = w.items; let i = m[1].length;
  for (let k = 0; k < i; k++) if (it[k]?.c === undefined || it[k].q) return null;
  let sub = null;
  if (it[i]?.c === '[' && !it[i].q) { let d = 0, j = i; for (; j < it.length; j++) { const x = it[j]; if (x.c === '[' && !x.q) d++; else if (x.c === ']' && !x.q && --d === 0) break; } if (j >= it.length) return null; sub = it.slice(i + 1, j); i = j + 1; }
  let add = false; if (it[i]?.c === '+' && !it[i].q) { add = true; i++; }
  if (it[i]?.c !== '=' || it[i].q) return null;
  return { name: m[1], sub, add, items: it.slice(i + 1) };
}
export function parse(src) {
  const T = lex(src); let p = 0;
  const peek = () => T[p];
  const isOp = (v) => peek()?.t === 'op' && peek().v === v;
  const kw = () => (peek()?.t === 'word' ? peek().raw : null);
  const bad = (t) => { const e = new SyntaxErr(`syntax error near unexpected token \`${!t || t.v === '\n' ? 'newline' : t.v ?? t.raw}'`); e.ln = lineAt(t?.at ?? src.length); return e; };
  const NL = []; for (let k = src.indexOf('\n'); k >= 0; k = src.indexOf('\n', k + 1)) NL.push(k);
  const lineAt = (at) => { let lo = 0, hi = NL.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (NL[mid] < at) lo = mid + 1; else hi = mid; } return lo + 1; };
  const need = (word) => { if (!peek()) throw new Incomplete(); if (kw() !== word) throw bad(peek()); p++; };
  const nl = () => { while (isOp('\n') || isOp(';')) p++; };
  const nlOnly = () => { while (isOp('\n')) p++; };
  const srcOf = (at) => { const L = T[p - 1]; return L ? src.slice(at, L.at + (L.raw ?? L.v).length) : ''; };
  const ARR = /^([A-Za-z_]\w*)(\[[^\]]*\])?(\+?)=$/;
  const arrLit = () => { p++; const els = []; for (;;) { while (isOp('\n')) p++; if (!peek()) throw new Incomplete(); if (isOp(')')) { p++; return els; } if (peek().t !== 'word') throw bad(peek()); els.push(T[p++]); } };

  function list(stop) {
    const items = []; nl();
    while (p < T.length) {
      if (kw() && stop?.has(kw())) break;
      if (isOp(')')) { if (stop?.has(')')) break; throw bad(peek()); }
      if (isOp(';;')) { if (stop?.has(';;')) break; throw bad(peek()); }
      const node = pipeline(); let op = ';';
      if (peek()?.t === 'op' && ['&&', '||', ';', '&', '\n'].includes(peek().v)) {
        op = peek().v; p++;
        if (op === '&&' || op === '||') { nlOnly(); if (p >= T.length) throw new Incomplete(); }
      } else if (peek() && !(kw() && stop?.has(kw())) && !(stop && isOp(')')) && !isOp(';;')) throw bad(peek());
      items.push({ node, op: op === '\n' ? ';' : op });
      nl();
    }
    if (stop && p >= T.length) throw new Incomplete();
    return { k: 'list', items };
  }
  function pipeline() {
    let neg = false; if (kw() === '!') { neg = true; p++; }
    const cmds = [command()];
    while (isOp('|')) { p++; nlOnly(); if (p >= T.length) throw new Incomplete(); cmds.push(command()); }
    return cmds.length === 1 && !neg ? cmds[0] : { k: 'pipe', cmds, neg };
  }
  function redirs(into) {
    while (peek()?.t === 'op' && REDIR.has(peek().v)) {
      const o = T[p++];
      if (o.v === '2>&1' || o.v === '1>&2' || o.v === '>&2') { into.push({ op: o.v === '2>&1' ? '2>&1' : '1>&2' }); continue; }
      if (o.v === '<<') { into.push({ op: '<<', body: o.body, quoted: o.quoted }); continue; }
      if (peek()?.t !== 'word') throw bad(peek());
      into.push({ op: o.v, w: T[p++] });
    }
  }
  function command() { const ln = lineAt(peek()?.at ?? 0); const n = command0(); if (n && typeof n === 'object') n.ln ??= ln; return n; }
  function command0() {
    const k = kw(); let node;
    if (peek()?.t === 'arith') { node = { k: 'arith', expr: T[p++].v, redirs: [] }; redirs(node.redirs); return node; }
    if (peek()?.t === 'cond') { node = { k: 'cond', src: T[p++].v, redirs: [] }; redirs(node.redirs); return node; }
    if (k === 'for' && T[p + 1]?.t === 'arith') { // C-style for
      p++; const parts = T[p++].v.split(';'); if (parts.length !== 3) throw new SyntaxErr('syntax error: arithmetic expression required');
      nl(); let body; if (kw() === '{') { p++; body = list(new Set(['}'])); p++; } else { need('do'); body = list(new Set(['done'])); p++; }
      node = { k: 'cfor', init: parts[0], cond: parts[1], step: parts[2], body, redirs: [] }; redirs(node.redirs); return node;
    }
    if (k === 'function' && T[p + 1]?.t === 'word') { // function name { ... }
      p++; const name = T[p++].raw; if (isOp('(') && T[p + 1]?.v === ')') p += 2; nlOnly(); if (!peek()) throw new Incomplete(); const at = peek().at; const body = command(); return { k: 'func', name, body, src: srcOf(at) };
    }
    if (k === 'select') {
      p++; if (!peek()) throw new Incomplete(); const v = T[p++].raw; if (!isName(v)) throw new SyntaxErr(`\`${v}': not a valid identifier`);
      nlOnly(); let words = null; if (kw() === 'in') { p++; words = []; while (peek()?.t === 'word') words.push(T[p++]); }
      nl(); need('do'); const body = list(new Set(['done'])); p++; node = { k: 'select', v, words, body, redirs: [] }; redirs(node.redirs); return node;
    }
    if (isOp('(')) { p++; const body = list(new Set([')'])); p++; node = { k: 'group', body, sub: true, redirs: [] }; redirs(node.redirs); return node; }
    if (k === '{') { p++; const body = list(new Set(['}'])); p++; node = { k: 'group', body, redirs: [] }; redirs(node.redirs); return node; }
    if (k === 'for') {
      p++; if (!peek()) throw new Incomplete(); const v = T[p++].raw; if (!isName(v)) throw new SyntaxErr(`\`${v}': not a valid identifier`);
      nlOnly(); let words = null;
      if (kw() === 'in') { p++; words = []; while (peek()?.t === 'word') words.push(T[p++]); }
      nl(); need('do'); const body = list(new Set(['done'])); p++;
      node = { k: 'for', v, words, body, redirs: [] }; redirs(node.redirs); return node;
    }
    if (k === 'while' || k === 'until') {
      p++; const cond = list(new Set(['do'])); p++; const body = list(new Set(['done'])); p++;
      node = { k: 'while', until: k === 'until', cond, body, redirs: [] }; redirs(node.redirs); return node;
    }
    if (k === 'if') {
      p++; const br = []; let els = null;
      const c0 = list(new Set(['then'])); p++; br.push([c0, list(new Set(['elif', 'else', 'fi']))]);
      while (kw() === 'elif') { p++; const c = list(new Set(['then'])); p++; br.push([c, list(new Set(['elif', 'else', 'fi']))]); }
      if (kw() === 'else') { p++; els = list(new Set(['fi'])); }
      need('fi'); node = { k: 'if', br, els, redirs: [] }; redirs(node.redirs); return node;
    }
    if (k === 'case') {
      p++; const w = T[p++]; if (!w) throw new Incomplete(); nlOnly(); need('in'); nl(); const arms = [];
      while (kw() !== 'esac') {
        if (!peek()) throw new Incomplete();
        if (isOp('(')) p++;
        const pats = [T[p++]]; while (isOp('|')) { p++; pats.push(T[p++]); }
        if (!isOp(')')) throw bad(peek()); p++;
        const body = list(new Set([';;', 'esac'])); if (isOp(';;')) p++; nl(); arms.push([pats, body]);
      }
      p++; return { k: 'case', w, arms, redirs: [] };
    }
    if (k && CLOSERS.has(k)) throw bad(peek());
    if (peek()?.t === 'word' && T[p + 1]?.v === '(' && T[p + 2]?.v === ')' && isName(k)) {
      const at = T[p].at; p += 3; nlOnly(); if (!peek()) throw new Incomplete(); const body = command(); return { k: 'func', name: k, body, src: srcOf(at) };
    }
    node = { k: 'simple', assigns: [], words: [], redirs: [], line: '' };
    redirs(node.redirs);
    while (peek()?.t === 'word') {
      const w = T[p]; let a;
      if ((a = ARR.exec(w.raw)) && T[p + 1]?.t === 'op' && T[p + 1].v === '(' && !a[2]) { // name=( ... )
        p++; const els = arrLit(); const it = { name: a[1], add: !!a[3], arr: els };
        if (!node.words.length) node.assigns.push(it); else node.words.push({ t: 'word', raw: w.raw + '(...)', items: [], arrDecl: it });
        redirs(node.redirs); continue;
      }
      const m = !node.words.length && assignAt(w);
      if (m) { node.assigns.push(m); p++; }
      else { node.words.push(w); p++; }
      redirs(node.redirs);
    }
    if (!node.words.length && !node.assigns.length && !node.redirs.length) { if (!peek()) throw new Incomplete(); throw bad(peek()); }
    return node;
  }
  const out = list(null);
  if (p < T.length) throw bad(peek());
  return out;
}

// ---------- expansion helpers ----------
function braces(items) {
  let open = -1;
  for (let i = 0; i < items.length; i++) {
    if (items[i].c !== '{' || items[i].q) continue;
    let d = 0, commas = [], close = -1;
    for (let j = i; j < items.length; j++) {
      const it = items[j]; if (it.q || !it.c) continue;
      if (it.c === '{') d++;
      else if (it.c === '}') { if (--d === 0) { close = j; break; } }
      else if (it.c === ',' && d === 1) commas.push(j);
    }
    if (close < 0) continue;
    const pre = items.slice(0, i), post = items.slice(close + 1); let parts = null;
    if (commas.length) { const cut = [i, ...commas, close]; parts = cut.slice(0, -1).map((a, x) => items.slice(a + 1, cut[x + 1])); }
    else {
      const s = items.slice(i + 1, close).map((x) => x.c ?? '\0').join('');
      let m = /^(-?\d+)\.\.(-?\d+)(?:\.\.(\d+))?$/.exec(s);
      if (m) {
        const a = +m[1], b = +m[2], st = +(m[3] || 1) || 1, w = /^-?0\d/.test(m[1]) || /^-?0\d/.test(m[2]) ? Math.max(m[1].length, m[2].length) : 0; parts = [];
        for (let x = a; a <= b ? x <= b : x >= b; x += a <= b ? st : -st) { parts.push([...String(x).padStart(w, '0')].map((c) => ({ c, q: 0 }))); if (parts.length > 5000) break; }
      } else if ((m = /^([A-Za-z])\.\.([A-Za-z])$/.exec(s))) {
        const a = m[1].charCodeAt(0), b = m[2].charCodeAt(0); parts = [];
        for (let x = a; a <= b ? x <= b : x >= b; x += a <= b ? 1 : -1) parts.push([{ c: String.fromCharCode(x), q: 0 }]);
      }
    }
    if (!parts) { open = i; continue; }
    return parts.flatMap((q) => braces([...pre, ...q, ...post]));
  }
  return [items];
}
export function globRe(pat, whole = true) { // pat: array of {c,q}
  let r = '';
  for (let i = 0; i < pat.length; i++) {
    const { c, q } = pat[i];
    if (q) r += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    else if (c === '*') r += '.*';
    else if (c === '?') r += '.';
    else if (c === '[') {
      let j = i + 1; if (pat[j]?.c === '!' || pat[j]?.c === '^') j++; if (pat[j]?.c === ']') j++;
      while (j < pat.length && pat[j].c !== ']') { if (pat[j].c === '[' && pat[j + 1]?.c === ':') { const e = pat.findIndex((x, k) => k > j + 1 && x.c === ':' && pat[k + 1]?.c === ']'); if (e > 0) { j = e + 2; continue; } } j++; }
      if (j >= pat.length) r += '\\[';
      else { let s = pat.slice(i + 1, j).map((x) => x.c).join(''); if (/^[!^]/.test(s)) s = '^' + s.slice(1); r += '[' + posix(s.replace(/\\/g, '\\\\').replace(/\^(?!$)/g, (x, k) => (k ? '\\^' : '^'))) + ']'; i = j; }
    } else r += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(whole ? `^${r}$` : r, 's');
}
export const globStr = (s) => globRe([...s].map((c) => ({ c, q: 0 })));
export const posix = (s) => s.replace(/\[:(\w+):\]/g, (_, n) => ({ digit: '0-9', alpha: 'A-Za-z', alnum: 'A-Za-z0-9', upper: 'A-Z', lower: 'a-z', space: '\\s', punct: '!-\\/:-@\\[-`{-~', xdigit: '0-9A-Fa-f', blank: ' \\t' }[n] ?? ''));

const aerr = (m) => { const e = new SyntaxErr(m); e.arith = true; return e; };
export function arith(src, get, set) {
  const T = []; let k = 0; // tokens: numbers, names (with [subscript]), operators
  const OPZ = ['<<=', '>>=', '**', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '+', '-', '*', '/', '%', '(', ')', '<', '>', '=', '!', '~', '?', ':', '&', '|', '^', ','];
  while (k < src.length) {
    const ch = src[k]; if (/\s/.test(ch)) { k++; continue; } let m;
    if ((m = /^(0[xX][0-9a-fA-F]+|\d+#[0-9a-zA-Z@_]+|\d+)/.exec(src.slice(k)))) { T.push(m[1]); k += m[1].length; continue; }
    if ((m = /^\$?[A-Za-z_]\w*/.exec(src.slice(k)))) { let t = m[0]; k += t.length; if (src[k] === '[') { let d = 0, j = k; for (; j < src.length; j++) { if (src[j] === '[') d++; else if (src[j] === ']' && --d === 0) break; } t += src.slice(k, j + 1); k = j + 1; } T.push(t); continue; }
    const o = OPZ.find((x) => src.startsWith(x, k)); if (!o) throw aerr(`${src.trim()}: syntax error: invalid arithmetic operator (error token is "${src.slice(k).trim()}")`); T.push(o); k += o.length;
  }
  let i = 0;
  const num = (t) => { if (/^0[xX]/.test(t)) return parseInt(t, 16); const b = /^(\d+)#(.+)$/.exec(t); if (b) return parseInt(b[2], +b[1]); if (/^0\d/.test(t)) { if (/[89]/.test(t)) throw aerr(`${t}: value too great for base (error token is "${t}")`); return parseInt(t, 8); } return +t; };
  const val = (x) => { x = x.replace(/^\$/, ''); const v = get(x); if (v === '' || v == null) return 0; if (/^\s*-?(0[xX][0-9a-fA-F]+|\d+#[0-9a-zA-Z@_]+|\d+)\s*$/.test(v)) { const t = v.trim(), neg = t[0] === '-'; const r = num(neg ? t.slice(1) : t); return neg ? -r : r; } if (/^[A-Za-z_]\w*$/.test(v.trim()) && v.trim() !== x) return val(v.trim()); return Math.trunc(Number(v)) || 0; };
  const L = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['<<', '>>'], ['+', '-'], ['*', '/', '%']];
  const op = { '||': (a, b) => +(a || b ? 1 : 0), '&&': (a, b) => (a && b ? 1 : 0), '|': (a, b) => a | b, '^': (a, b) => a ^ b, '&': (a, b) => a & b, '==': (a, b) => +(a === b), '!=': (a, b) => +(a !== b), '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b), '<<': (a, b) => a << b, '>>': (a, b) => a >> b, '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => { if (!b) throw aerr('division by 0 (error token is "' + b + '")'); return Math.trunc(a / b); }, '%': (a, b) => { if (!b) throw aerr('division by 0 (error token is "' + b + '")'); return a % b; }, '**': (a, b) => { if (b < 0) throw aerr('exponent less than 0'); return a ** b; } };
  const isVar = (t) => t && /^\$?[A-Za-z_]/.test(t);
  const pow = () => { const a = un(); if (T[i] === '**') { i++; return op['**'](a, pow()); } return a; };
  const un = () => {
    const t = T[i++];
    if (t === undefined) throw aerr('syntax error: operand expected (error token is "' + src.trim() + '")');
    if (t === '(') { const v = comma(); if (T[i] !== ')') throw aerr('missing `)\' (error token is "' + src.trim() + '")'); i++; return v; }
    if (t === '-') return -un(); if (t === '+') return un(); if (t === '!') return +!un(); if (t === '~') return ~un();
    if (t === '++' || t === '--') { const nm = T[i++]; if (!isVar(nm)) throw aerr('syntax error: operand expected'); const v = val(nm) + (t === '++' ? 1 : -1); set(nm.replace(/^\$/, ''), v); return v; }
    if (/^\d/.test(t)) return num(t);
    if (!isVar(t)) throw aerr(`syntax error: operand expected (error token is "${t}")`);
    const nm = t.replace(/^\$/, '');
    if (T[i] === '++' || T[i] === '--') { const v = val(nm); set(nm, v + (T[i] === '++' ? 1 : -1)); i++; return v; }
    if (T[i] === '=') { i++; const v = assign(); set(nm, v); return v; }
    if (/^([+\-*/%&|^]|<<|>>)=$/.test(T[i] || '')) { const o = T[i++].slice(0, -1); const v = op[o](val(nm), assign()); set(nm, v); return v; }
    return val(nm);
  };
  const lvl = (l) => { if (l === L.length) return pow(); let a = lvl(l + 1); while (L[l].includes(T[i])) { const o = T[i++]; const b = lvl(l + 1); a = op[o](a, b); } return a; };
  const tern = () => { const c = lvl(0); if (T[i] === '?') { i++; const a = assign(); if (T[i] !== ':') throw aerr('`:\' expected for conditional expression'); i++; const b = assign(); return c ? a : b; } return c; };
  const assign = () => tern();
  const comma = () => { let v = assign(); while (T[i] === ',') { i++; v = assign(); } return v; };
  if (!T.length) return 0;
  const r = comma(); if (i < T.length) throw aerr(`${src.trim()}: syntax error in expression (error token is "${T.slice(i).join(' ')}")`);
  return r;
}

// word splitting with IFS: whitespace in IFS joins up, other characters each end a field
export function ifsSplit(v, ifs) {
  if (ifs === '') return { lead: false, trail: false, ws: v === '' ? [] : [v] };
  const W = [...ifs].filter((c) => ' \t\n'.includes(c)).join(''), D = [...ifs].filter((c) => !' \t\n'.includes(c)).join(''); const e = (x) => x.replace(/[\]\\^-]/g, '\\$&');
  const lead = !!W && new RegExp(`^[${e(W)}]`).test(v), trail = !!W && new RegExp(`[${e(W)}]$`).test(v);
  if (!D) return { lead, trail, ws: W ? v.split(new RegExp(`[${e(W)}]+`)).filter(Boolean) : [v] };
  let t = W ? v.replace(new RegExp(`^[${e(W)}]+|[${e(W)}]+$`, 'g'), '') : v; if (t === '') return { lead, trail, ws: [] };
  const ws = t.split(new RegExp(W ? `[${e(W)}]*[${e(D)}][${e(W)}]*|[${e(W)}]+` : `[${e(D)}]`)); if (ws.at(-1) === '' && new RegExp(`[${e(D)}]$`).test(t)) ws.pop();
  return { lead, trail, ws, keep: true };
}

// ---------- interpreter ----------
const shift = (n, d) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach((x) => shift(x, d)); return; } if (n.t) return; if (typeof n.ln === 'number') n.ln += d; for (const k in n) if (k !== 'ln' && n[k] && typeof n[k] === 'object') shift(n[k], d); }; // moves the line numbers of a parsed piece
export class Shell {
  constructor({ vfs, users, user, host, procs, cmds, now, net = {}, note = () => {}, missing = [] }) {
    Object.assign(this, { vfs, users, host, procs, cmds, now, net, note });
    this.missing = new Set(missing);
    this.frames = []; this.funcs = {}; this.aliases = {}; this.history = []; this.jobs = []; this.code = 0; this.pos = []; this.jobSeq = 0; this.dirs = [];
    this.vars = {}; this.exported = new Set(); this.attr = {}; this.scopes = []; this.traps = {}; this.stash = new Map(); this.shopt = {};
    this.login(user); this.vars.OPTIND = '1';
    this.term = null; this.job = null; this.lastBg = '';
  }
  get who() { return this.user; }
  login(name) {
    const u = this.users[name]; this.user = { name, ...u };
    Object.assign(this.vars, { USER: name, LOGNAME: name, HOME: u.home, SHELL: '/bin/bash', PWD: u.home, OLDPWD: this.vars.OLDPWD, LANG: 'en_US.UTF-8', TERM: 'xterm-256color', PATH: name === 'root' ? '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin' : '/usr/local/bin:/usr/bin:/bin', EDITOR: 'nano', HOSTNAME: this.host });
    ['USER', 'LOGNAME', 'HOME', 'SHELL', 'PWD', 'LANG', 'TERM', 'PATH', 'EDITOR'].forEach((k) => this.exported.add(k));
    this.cwd = u.home;
  }
  pushFrame(kind, change) {
    this.frames.push({ kind, user: this.user, cwd: this.cwd, vars: { ...this.vars }, host: this.host, vfs: this.vfs, procs: this.procs, exported: new Set(this.exported) });
    change();
  }
  popFrame() { const f = this.frames.pop(); if (!f) return null; if (f.net) this.net = f.net; if (f.users) this.users = f.users; if (f.sudoUntil !== undefined) this.sudoUntil = f.sudoUntil; f.undo?.forEach((x) => x()); Object.assign(this, { user: f.user, cwd: f.cwd, vars: f.vars, host: f.host, vfs: f.vfs, procs: f.procs, exported: f.exported }); return f; }
  prompt() {
    const home = this.user.home; const d = this.cwd === home ? '~' : this.cwd.startsWith(home + '/') ? '~' + this.cwd.slice(home.length) : this.cwd;
    return { pre: this.vars.VIRTUAL_ENV_PROMPT ?? '', user: this.user.name, host: this.host, dir: d, sym: this.user.name === 'root' ? '#' : '$' };
  }
  abs(path) { return normalize(path, this.cwd); }
  get(name) {
    if (/^\d+$/.test(name)) return name === '0' ? (this.scriptName ?? 'bash') : this.pos[name - 1] ?? '';
    let m; if ((m = /^([A-Za-z_]\w*)\[([\s\S]*)\]$/.exec(name))) return this.elem(m[1], m[2]) ?? '';
    switch (name) {
      case '?': return String(this.code); case '#': return String(this.pos.length); case '$': return '2114'; case '!': return String(this.lastBg);
      case '@': case '*': return this.pos.join(name === '*' ? this.ifs()[0] ?? '' : ' '); case '-': return 'himBHs'; case 'RANDOM': return String(Math.floor(Math.random() * 32768));
      case 'SECONDS': return String(Math.floor((this.now() - (this.born ??= this.now())) / 1000)); case 'PWD': return this.cwd; case 'UID': case 'EUID': return String(this.user.uid);
      case 'IFS': return this.ifs(); case 'BASH_VERSION': return '5.2.21(1)-release'; case 'BASHPID': return '2114'; case 'PPID': return '2098'; case 'LINENO': return String(this.lineNo ?? 1);
    }
    const v = this.vars[name]; return v instanceof Arr ? v.toString() : v ?? '';
  }
  isSet(name) { if (/^\d+$/.test(name)) return +name <= this.pos.length; const m = /^([A-Za-z_]\w*)\[([\s\S]*)\]$/.exec(name); if (m) return this.elem(m[1], m[2]) !== undefined; return this.vars[name] !== undefined || ['?', '#', '$', '!', '@', '*', '-', 'RANDOM', 'SECONDS', 'PWD', 'UID', 'EUID', 'BASH_VERSION', 'LINENO'].includes(name); }
  ifs() { return this.vars.IFS === undefined ? ' \t\n' : String(this.vars.IFS); }
  arr(name) { const v = this.vars[name]; return v instanceof Arr ? v : v === undefined ? null : Arr.of([v]); }
  key(name, sub) { // the key of an element: arithmetic for indexed arrays, text for associative ones
    const v = this.vars[name]; if (v instanceof Arr && v.assoc) return sub; if (this.attr[name]?.includes('A')) return sub;
    let k = /^\s*-?\d+\s*$/.test(sub) ? +sub : arith(sub, (x) => this.get(x), (x, y) => this.set(x, y)); if (k < 0) { const a = this.arr(name); k += a ? a.next() : 0; if (k < 0) throw new SyntaxErr(`${name}[${sub}]: bad array subscript`); } return String(k);
  }
  elem(name, sub) { const a = this.arr(name); if (!a) return undefined; if (sub === '@' || sub === '*') return a.vals().join(' '); return a.get(this.key(name, sub)); }
  set(name, v) {
    let m; if ((m = /^([A-Za-z_]\w*)\[([\s\S]*)\]$/.exec(name))) return this.setElem(m[1], this.key(m[1], m[2]), v);
    const at = this.attr[name] ?? '';
    if (at.includes('r') && !this.forcing) throw new SyntaxErr(`${name}: readonly variable`);
    if (at.includes('i')) v = arith(String(v), (x) => this.get(x), (x, y) => this.set(x, y)); v = String(v); if (at.includes('l')) v = v.toLowerCase(); if (at.includes('u')) v = v.toUpperCase();
    if (this.vars[name] instanceof Arr) { this.vars[name] = this.vars[name].with(this.vars[name].assoc ? '0' : 0, v); return; }
    this.vars[name] = v; if (name === 'PATH') this.note('path-changed', this.vars.PATH);
  }
  setElem(name, key, v) {
    const at = this.attr[name] ?? ''; if (at.includes('r')) throw new SyntaxErr(`${name}: readonly variable`);
    if (at.includes('i')) v = arith(String(v), (x) => this.get(x), (x, y) => this.set(x, y)); v = String(v); if (at.includes('l')) v = v.toLowerCase(); if (at.includes('u')) v = v.toUpperCase();
    let a = this.vars[name]; if (!(a instanceof Arr)) a = new Arr(at.includes('A'), a === undefined ? new Map() : new Map([['0', a]]));
    this.vars[name] = a.with(key, v); this.note('assign', name);
  }
  setArr(name, vals, add) { // vals: [value] or [[key, value]]
    const at = this.attr[name] ?? ''; if (at.includes('r')) throw new SyntaxErr(`${name}: readonly variable`);
    let a = this.vars[name]; const assoc = at.includes('A') || (a instanceof Arr && a.assoc);
    if (!add || !(a instanceof Arr)) a = new Arr(assoc, add && a !== undefined && !(a instanceof Arr) ? new Map([['0', a]]) : new Map());
    let n = a.assoc ? 0 : a.next();
    for (const x of vals) { if (Array.isArray(x)) { const k = a.assoc ? x[0] : this.key(name, x[0]); a = a.with(k, at.includes('i') ? arith(x[1], (q) => this.get(q), () => {}) : x[1]); if (!a.assoc) n = +k + 1; } else { if (a.assoc) throw new SyntaxErr(`${name}: ${x}: must use subscript when assigning associative array`); a = a.with(n++, x); } }
    this.vars[name] = a; this.note('assign', name);
  }

  async param(body) { // inside ${...}
    let m;
    if ((m = /^#([\w@*#?$!-]+)$/.exec(body))) { const r = this.need(m[1]); return m[1] === '@' || m[1] === '*' ? String(this.pos.length) : String([...r].length); }
    if ((m = /^#([A-Za-z_]\w*)\[([\s\S]*)\]$/.exec(body))) { const a = this.arr(m[1]); if (m[2] === '@' || m[2] === '*') return String(a ? a.m.size : 0); return String([...(this.elem(m[1], await this.expandStr(m[2])) ?? '')].length); }
    if ((m = /^!([A-Za-z_]\w*)\[([@*])\]$/.exec(body))) return (this.arr(m[1])?.keys() ?? []).join(' ');
    if ((m = /^!([A-Za-z_]\w*)$/.exec(body))) { const t = this.get(m[1]); if (!t) return ''; return /^[A-Za-z_]\w*(\[.*\])?$|^\d+$/.test(t) ? this.param(t) : (() => { throw new SyntaxErr(`${t}: invalid variable name`); })(); }
    if ((m = /^!([A-Za-z_]\w*)([*@])$/.exec(body))) return Object.keys(this.vars).filter((k) => k.startsWith(m[1])).sort().join(' ');
    m = /^([A-Za-z_]\w*|\d+|[@*#?$!-])/.exec(body);
    if (!m) throw new SyntaxErr(`\${${body}}: bad substitution`);
    const name = m[1]; let sub0, k = name.length; if (body[k] === '[' && /^[A-Za-z_]/.test(name)) { let d = 0, j = k; for (; j < body.length; j++) { const ch = body[j]; if (ch === '$' && body[j + 1] === '{') { let e = 0; for (; j < body.length; j++) { if (body[j] === '{') e++; else if (body[j] === '}' && --e === 0) break; } continue; } if (ch === '[') d++; else if (ch === ']' && --d === 0) break; } if (j >= body.length) throw new SyntaxErr(`\${${body}}: bad substitution`); sub0 = body.slice(k + 1, j); k = j + 1; } const rest = body.slice(k);
    if (sub0 === '@' || sub0 === '*' || ((name === '@' || name === '*') && sub0 === undefined)) return (await this.plist(name, sub0, rest)).join(sub0 === '*' || name === '*' ? this.ifs()[0] ?? '' : ' ');
    const sub = sub0 === undefined ? undefined : await this.expandStr(sub0);
    const full = sub === undefined ? name : `${name}[${sub}]`;
    const has = sub === undefined ? this.isSet(name) : this.elem(name, sub) !== undefined;
    if (!rest) return this.need(full);
    const v = sub === undefined ? this.get(name) : this.elem(name, sub) ?? '';
    return this.op(full, v, rest, has);
  }
  async patRe(text, whole = true) { // a pattern inside ${...}: quoted parts are literal, spaces belong to it
    let t = '', q = null; for (let k = 0; k < text.length; k++) { const c = text[k]; if (q) { if (c === '\\' && q === '"') { t += c + (text[++k] ?? ''); continue; } if (c === q) q = null; t += c; continue; } if (c === '\\') { t += c + (text[++k] ?? ''); continue; } if (c === '"' || c === "'") q = c; t += /\s/.test(c) ? '\\' + c : c; }
    const w = lex(t).find((x) => x.t === 'word'); return globRe(w ? await this.expandItems(w.items, { split: false, pattern: true }) : [], whole);
  }
  need(name) { const v = this.get(name); if (this.flags?.u && !this.isSet(name) && !/^[@*]$/.test(name)) throw new SyntaxErr(`${name}: unbound variable`); return v; }
  async plist(name, sub, rest) { // the values of ${a[@]...} or ${@...}, one per field
    let vals = name === '@' || name === '*' ? [...this.pos] : this.arr(name)?.vals() ?? [];
    let m;
    if ((m = /^:(-?\d+|\s-\d+|[^:]+?)(?::([\s\S]+))?$/.exec(rest)) && !/^[-=+?]/.test(rest.slice(1))) { // slice of the list
      const ev = async (x) => arith(await this.expandStr(x), (q) => this.get(q), (q, y) => this.set(q, y)); let s = await ev(m[1]); const all = name === '@' || name === '*' ? [this.scriptName ?? 'bash', ...vals] : vals;
      if (s < 0) s = Math.max(0, all.length + s); const len = m[2] == null ? undefined : await ev(m[2]); return len == null ? all.slice(s) : len < 0 ? all.slice(s, len) : all.slice(s, s + len);
    }
    if (!rest) return vals;
    if (/^:?[-=+?]/.test(rest)) { const empty = !vals.length; const o = rest.replace(/^:/, '')[0], w = await this.expandStr(rest.replace(/^:?./, '')); if (o === '-') return empty ? [w] : vals; if (o === '+') return empty ? [] : [w]; if (o === '?' && empty) throw new SyntaxErr(`${name}: ${w || 'parameter null or not set'}`); return vals; }
    const out = []; for (const v of vals) out.push(await this.op(name, v, rest, true)); return out;
  }
  async op(name, v, rest, has) { // the operators of ${name...}
    let m;
    if ((m = /^(:?)([-=+?])([\s\S]*)$/.exec(rest))) {
      const empty = m[1] ? v === '' : !has; const alt = async () => (await this.expandStr(m[3]));
      if (m[2] === '-') return empty ? alt() : v;
      if (m[2] === '=') { if (empty) { const a = await alt(); this.set(name, a); return a; } return v; }
      if (m[2] === '+') return empty ? '' : alt();
      if (empty) { const e = new SyntaxErr(`${name}: ${m[3] ? await alt() : 'parameter null or not set'}`); e.one = true; throw e; } return v;
    }
    if ((m = /^(##?|%%?)([\s\S]+)$/.exec(rest))) {
      const long = m[1].length === 2, re = await this.patRe(m[2]); const idx = [...Array(v.length + 1).keys()];
      if (m[1][0] === '#') { const c = (long ? idx.reverse() : idx).find((k) => re.test(v.slice(0, k))); return c == null ? v : v.slice(c); }
      const c = (long ? idx : idx.reverse()).find((k) => re.test(v.slice(k))); return c == null ? v : v.slice(0, c);
    }
    if ((m = /^\/([\/#%]?)((?:\\.|[^/])*)(?:\/([\s\S]*))?$/.exec(rest))) {
      if (!m[2]) return v; const rep = (await this.expandStr(m[3] ?? '')).replace(/\$/g, '$$$$');
      const src = (await this.patRe(m[2].replace(/\\\//g, '/'), false)).source; const re = new RegExp(m[1] === '#' ? '^(?:' + src + ')' : m[1] === '%' ? '(?:' + src + ')$' : src, m[1] === '/' ? 'gs' : 's');
      return v.replace(re, rep);
    }
    if ((m = /^:(-?\d+|\s+-\d+|[^:]+)(?::([\s\S]+))?$/.exec(rest))) { const ev = async (x) => (/^\s*-?\d+\s*$/.test(x) ? +x : arith(await this.expandStr(x), (q) => this.get(q), (q, y) => this.set(q, y))); const ch = [...v]; let s = await ev(m[1]); if (s < 0) s = Math.max(0, ch.length + s); if (m[2] == null) return ch.slice(s).join(''); const l = await ev(m[2]); return (l < 0 ? ch.slice(s, l) : ch.slice(s, s + l)).join(''); }
    if ((m = /^(\^\^?|,,?|~~?)$/.exec(rest))) { const f = (s) => (m[1][0] === '^' ? s.toUpperCase() : m[1][0] === ',' ? s.toLowerCase() : [...s].map((c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())).join('')); return m[1].length === 2 ? f(v) : f(v.slice(0, 1)) + v.slice(1); }
    if ((m = /^@([QULuaEAKk])$/.exec(rest))) { const o = m[1]; if (o === 'Q') return /[\x00-\x1f\x7f]/.test(v) ? `$'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/[\x00-\x1f\x7f]/g, (c) => ({ '\t': '\\t', '\n': '\\n', '\r': '\\r', '\x1b': '\\E' }[c] ?? '\\' + c.charCodeAt(0).toString(8).padStart(3, '0')))}'` : `'${v.replace(/'/g, "'\\''")}'`; if (o === 'U') return v.toUpperCase(); if (o === 'L') return v.toLowerCase(); if (o === 'u') return v.slice(0, 1).toUpperCase() + v.slice(1); if (o === 'E') return ansiC(v); if (o === 'a') return this.attr[name.replace(/\[.*$/, '')] ?? ''; return v; }
    throw new SyntaxErr(`\${${name}${rest}}: bad substitution`);
  }
  async capture(src) {
    let out = ''; const saved = { cwd: this.cwd, vars: { ...this.vars } };
    const T = parse(src), ln = this.lineNo; if (ln > 1) shift(T, ln - 1);
    const fl = this.flags; if (fl?.e) this.flags = { ...fl, e: false }; // like bash, set -e does not count inside $(...)
    try { this.csCode = await this.exec(T, { in: null, out: (s) => (out += s), err: this.errTop ?? (() => {}), tty: false, sub: true }); } catch (e) { if (!(e instanceof ExitSig)) throw e; this.csCode = e.code; } finally { this.flags = fl; }
    this.cwd = saved.cwd; this.vars = saved.vars; if (ln) this.lineNo = ln;
    return out.replace(/\n+$/, '');
  }
  tildes(items, eq) { // in an assignment, ~ also stands for the home folder after a colon (and after the = of "export X=~/y")
    const free = (x, c) => x?.c === c && !x.q; const out = [], at = eq ? items.findIndex((x) => free(x, '=')) : -1; items.forEach((x, i) => { const b = items[i - 1], n = items[i + 1]; if (free(x, '~') && i >= at && (i ? free(b, ':') || (eq && i === at + 1) : free(n, ':')) && (!n || free(n, '/') || free(n, ':')) && this.vars.HOME) out.push(...[...this.vars.HOME].map((c) => ({ c, q: 1 }))); else out.push(x); }); return out;
  }
  async expandStr(s) { return (await this.expandItems(lex('"' + s.replace(/"/g, '\\"') + '"')[0]?.items ?? [], { split: false })).join(' '); }
  async expandItems(items, { split = true, pattern = false } = {}) {
    const sets = split ? braces(items) : [items]; const fields = [];
    for (let set of sets) {
      if (set[0]?.c === '~' && !set[0].q) {
        let j = 1; while (j < set.length && set[j].c && set[j].c !== '/' && !set[j].q) j++;
        const name = set.slice(1, j).map((x) => x.c).join('');
        const home = name ? this.users[name]?.home : this.vars.HOME;
        if (home) set = [...[...home].map((c) => ({ c, q: 1 })), ...set.slice(j)];
      }
      const out = []; let cur = [], has = false, nolist = false;
      const push = () => { if ((has && !(nolist && !cur.length)) || cur.length) out.push(cur); cur = []; has = false; nolist = false; };
      for (const it of set) {
        if (it.e) { has = true; continue; }
        if (it.c !== undefined) { cur.push(it); continue; }
        const L = it.q && split && it.v !== undefined ? (it.v === '@' && !it.br ? [...this.pos] : it.br ? await this.listOf(it.v) : null) : null;
        if (L) { if (!L.length) { nolist = true; continue; } L.forEach((a, k) => { if (k) push(); has = true; for (const c of a) cur.push({ c, q: 1 }); }); continue; }
        let v;
        if (it.v !== undefined) v = it.br ? await this.param(it.v) : this.need(it.v);
        else if (it.cs !== undefined) v = await this.capture(it.cs);
        else if (it.ps !== undefined) v = await this.procSub(it.ps, it.dir);
        else v = String(arith(await this.expandStr(it.ar), (x) => this.get(x), (k, x) => this.set(k, x)));
        if (it.q || !split || it.ps !== undefined) { if (it.q) has = true; for (const c of v) cur.push({ c, q: it.q ? 1 : 0 }); continue; }
        const { lead, trail, ws, keep } = ifsSplit(v, this.ifs());
        if (lead && cur.length) push();
        ws.forEach((w, k) => { if (k) push(); if (keep) has = true; for (const c of w) cur.push({ c, q: 0 }); });
        if (trail && ws.length) push();
      }
      push(); fields.push(...out);
    }
    if (pattern) return fields[0] ?? [];
    if (!split) return [fields.map((f) => f.map((x) => x.c).join('')).join(' ')];
    const res = [];
    for (const f of fields) {
      if (f.some((x) => !x.q && '*?['.includes(x.c)) && !this.flags?.f) { const g = this.glob(f); if (g.length) { res.push(...g); continue; } if (this.shopt?.nullglob) continue; if (this.shopt?.failglob) throw new SyntaxErr(`no match: ${f.map((x) => x.c).join('')}`); }
      res.push(f.map((x) => x.c).join(''));
    }
    return res;
  }
  async listOf(body) { let m; if ((m = /^([A-Za-z_]\w*)\[@\]([\s\S]*)$/.exec(body))) return this.plist(m[1], '@', m[2]); if ((m = /^@([\s\S]*)$/.exec(body))) return this.plist('@', undefined, m[1]); if ((m = /^!([A-Za-z_]\w*)\[@\]$/.exec(body))) return this.arr(m[1])?.keys() ?? []; return null; }
  async procSub(body, dir) { // <(cmd) becomes a file that holds the output of cmd
    this.psn = ((this.psn ?? 62) + 1) % 100 || 63; const path = `/dev/fd/${this.psn}`; const data = dir === '<' ? await this.capture(body) + '\n' : '';
    this.vfs.put(path, { data: data === '\n' ? '' : data, mode: 0o600, owner: this.user.name }); return path;
  }
  glob(f) {
    const segs = [[]]; for (const x of f) { if (x.c === '/') segs.push([]); else segs.at(-1).push(x); }
    const absolute = segs.length > 1 && !segs[0].length; let paths = [absolute ? '/' : ''];
    segs.forEach((s, i) => {
      if (!s.length) { if (i && i === segs.length - 1) paths = paths.map((p) => p + '/'); return; }
      const wild = s.some((x) => !x.q && '*?['.includes(x.c)), last = i === segs.length - 1; const next = [];
      for (const b of paths) {
        const pre = b === '' ? '' : b.endsWith('/') ? b : b + '/';
        if (!wild) { const p = pre + s.map((x) => x.c).join(''); if (this.vfs.tryGet(this.abs(p), { who: this.who, follow: false })) next.push(p); continue; }
        const re = globRe(s); let ents = []; try { ents = this.vfs.list(this.abs(b || '.'), this.who); } catch { /* unreadable: no match */ }
        for (const [n, node] of ents) if (re.test(n) && (s[0].c === '.' || !n.startsWith('.') || (this.shopt?.dotglob && n !== '.' && n !== '..'))) { if (last || node.t !== 'f') next.push(pre + n); }
      }
      paths = next;
    });
    return paths;
  }

  // ---- running ----
  async run(src) { // one interactive line; returns a job outcome
    const ast = parse(src);
    if (!ast.items.length) return this.code;
    const job = this.newJob(src.trim());
    const io = { in: null, out: (s) => this.term.write(isBin(s) ? new TextDecoder().decode(stdinBytes(s)).replace(/\0/g, '') : s), err: (s) => this.term.write(s), tty: true, job };
    this.errTop = io.err;
    job.start(async () => { try { return await this.exec(ast, io); } catch (e) { return this.trap(e, io); } });
    return this.foreground(job);
  }
  trap(e, io) {
    if (e instanceof Interrupt) return 130;
    if (e instanceof ExitSig) { if (io.tty && !io.sub) { this.term?.exitShell?.(e.code); } return e.code; }
    if (e instanceof LoopSig) return 0;
    if (e instanceof SyntaxErr) { io.err(`bash: ${e.message}\n`); return 1; }
    if (e instanceof Incomplete) { io.err('bash: syntax error: unexpected end of file\n'); return 2; }
    throw e;
  }
  newJob(cmd) {
    const sh = this; const j = { cmd, state: 'running', waiters: new Set(), aborted: false, id: 0 };
    j.start = (fn) => { j.done = fn().then((c) => { j.state = 'done'; j.code = c; if (j.proc) sh.procs.drop(j.proc.pid); return { type: 'done', code: c }; }); };
    j.stopP = () => new Promise((r) => { j.onStop = () => r({ type: 'stopped' }); });
    j.interrupt = () => { j.aborted = true; j.state = 'running'; for (const w of [...j.waiters]) w.reject(new Interrupt()); j.resume?.(); };
    j.stop = () => { if (j.state !== 'running' || !j.waiters.size) return false; j.state = 'stopped'; if (j.proc) j.proc.stat = 'T'; j.gate = new Promise((r) => { j.resume = r; }); j.onStop?.(); return true; };
    j.cont = () => { if (j.state === 'stopped') { j.state = 'running'; if (j.proc) j.proc.stat = 'S'; j.resume?.(); j.gate = null; } };
    j.wait = async (ms) => { // interruptible sleep that also honours Ctrl+Z
      if (j.aborted) throw new Interrupt();
      await new Promise((resolve, reject) => {
        const w = { reject: (e) => { clearTimeout(t); j.waiters.delete(w); reject(e); } };
        const t = setTimeout(() => { j.waiters.delete(w); resolve(); }, ms); j.waiters.add(w);
      });
      while (j.state === 'stopped') { await j.gate; if (j.aborted) throw new Interrupt(); }
    };
    return j;
  }
  async foreground(job) {
    this.job = job; const r = await Promise.race([job.done, job.stopP()]); this.job = null;
    if (r.type === 'stopped') { if (!job.id) this.track(job); this.term.write(`\n[${job.id}]+  Stopped                 ${job.cmd}\n`); this.note('job-stopped'); this.code = 148; return 148; }
    this.jobs = this.jobs.filter((j) => j !== job); this.code = r.code; return r.code;
  }
  track(job) { job.id = Math.max(0, ...this.jobs.map((j) => j.id)) + 1; this.jobs.push(job); }
  reap() { // finished background jobs announce themselves before the next prompt
    let s = ''; for (const j of this.jobs.filter((x) => x.state === 'done')) s += `[${j.id}]+  ${j.killed ? 'Terminated' : j.code ? `Exit ${j.code}` : 'Done'}`.padEnd(28) + `${j.cmd}\n`;
    this.jobs = this.jobs.filter((x) => x.state !== 'done'); return s;
  }

  async exec(node, io) {
    if (io.job?.aborted) throw new Interrupt();
    switch (node.k) {
      case 'list': {
        let skip = null, code = this.code;
        for (const { node: n, op } of node.items) {
          if (skip === '&&' ? code !== 0 : skip === '||' ? code === 0 : false) { if (op !== '&&' && op !== '||') skip = null; else skip = op; continue; }
          if (op === '&') { this.background(n, io); code = 0; } else code = await this.exec(n, io);
          this.code = code; skip = op === '&&' || op === '||' ? op : null;
          if (code !== 0 && !skip && !io.cond && !n.neg && this.traps.ERR && !this.inTrap && n.k !== 'list') await this.runTrap('ERR', io);
          if (code !== 0 && !skip && this.flags?.e && io.sub && !io.cond && !n.neg) throw new ExitSig(code);
        }
        return code;
      }
      case 'pipe': {
        let input = io.in, code = 0; const codes = [];
        this.note('pipeline', node.cmds.length);
        const frames = this.frames.length, keep = node.cmds.length > 1 ? { vars: { ...this.vars }, cwd: this.cwd } : null; // each stage is a subshell
        for (let i = 0; i < node.cmds.length; i++) {
          const last = i === node.cmds.length - 1; let buf = '';
          code = await this.exec(node.cmds[i], last ? { ...io, in: input } : { ...io, in: input, out: (s) => { buf += s; if (buf.length > 4e6) throw new Interrupt(); }, tty: false, piped: true });
          input = buf; codes.push(code);
          if (keep) { this.vars = { ...keep.vars }; if (this.frames.length === frames) this.cwd = keep.cwd; }
        }
        this.vars.PIPESTATUS = Arr.of(codes); if (this.flags?.pipefail) code = [...codes].reverse().find((x) => x !== 0) ?? 0;
        return node.neg ? +!code : code;
      }
      case 'group': return this.withRedirs(node, io, async (o) => {
        if (!node.sub) return this.exec(node.body, o);
        const s = { cwd: this.cwd, vars: { ...this.vars } };
        try { return await this.exec(node.body, { ...o, sub: true }); } catch (e) { if (e instanceof ExitSig) return e.code; if (e instanceof LoopSig && e.kind === 'return') return e.code ?? 0; throw e; } finally { this.cwd = s.cwd; this.vars = s.vars; }
      });
      case 'func': this.funcs[node.name] = node.body; (this.funcSrc ??= {})[node.name] = node.src ?? node.name + ' ()'; (this.funcFile ??= {})[node.name] = this.vars.BASH_SOURCE instanceof Arr ? this.vars.BASH_SOURCE.vals()[0] : ''; return 0;
      case 'if': return this.withRedirs(node, io, async (o) => {
        for (const [c, b] of node.br) if ((await this.exec(c, { ...o, cond: true })) === 0) return this.exec(b, o);
        return node.els ? this.exec(node.els, o) : 0;
      });
      case 'for': return this.withRedirs(node, io, async (o) => {
        const vals = node.words ? (await Promise.all(node.words.map((w) => this.expandItems(w.items)))).flat() : [...this.pos]; let code = 0;
        this.note('loop');
        for (const v of vals) { this.set(node.v, v); try { code = await this.exec(node.body, o); } catch (e) { if (e instanceof LoopSig && e.kind !== 'return') { if (e.n > 1) { e.n--; throw e; } if (e.kind === 'break') break; continue; } throw e; } }
        return code;
      });
      case 'while': return this.withRedirs(node, io, async (o) => {
        let code = 0, spins = 0; const src = o.in != null ? { ...o, feed: { s: o.in } } : o; const csrc = { ...src, cond: true }; this.note('loop');
        while (((await this.exec(node.cond, csrc)) === 0) !== node.until) {
          if (++spins % 200 === 0) await io.job?.wait(0); if (spins > 200000) throw new Interrupt();
          try { code = await this.exec(node.body, src); } catch (e) { if (e instanceof LoopSig && e.kind !== 'return') { if (e.n > 1) { e.n--; throw e; } if (e.kind === 'break') break; continue; } throw e; }
        }
        return code;
      });
      case 'case': {
        const v = (await this.expandItems(node.w.items, { split: false }))[0];
        for (const [pats, body] of node.arms) for (const p of pats) { const re = globRe(await this.expandItems(p.items, { split: false, pattern: true })); if ((this.shopt?.nocasematch ? new RegExp(re.source, 'is') : re).test(v)) return this.exec(body, io); }
        return 0;
      }
      case 'simple': if (node.ln && io.sub && !this.inTrap) this.lineNo = node.ln; return this.simple(node, io);
      case 'arith': return this.withRedirs(node, io, async () => { this.note('arith', node.expr); if (this.flags?.x) io.err(`\x1b[2m+ (( ${node.expr.trim()} ))\x1b[0m\n`); return arith(await this.expandStr(node.expr), (x) => this.get(x), (k, x) => this.set(k, x)) ? 0 : 1; });
      case 'cond': return this.withRedirs(node, io, async (o) => { this.note('cond', node.src); if (this.flags?.x) io.err(`\x1b[2m+ [[ ${node.src.trim()} ]]\x1b[0m\n`); return (await this.cond(node.src, o)) ? 0 : 1; });
      case 'cfor': return this.withRedirs(node, io, async (o) => {
        const ev = async (x) => arith(await this.expandStr(x), (q) => this.get(q), (k, q) => this.set(k, q)); let code = 0, spins = 0; this.note('loop');
        if (node.init.trim()) await ev(node.init);
        while (!node.cond.trim() || (await ev(node.cond))) {
          if (++spins % 200 === 0) await io.job?.wait(0); if (spins > 200000) throw new Interrupt();
          try { code = await this.exec(node.body, o); } catch (e) { if (e instanceof LoopSig && e.kind !== 'return') { if (e.n > 1) { e.n--; throw e; } if (e.kind === 'break') break; } else throw e; }
          if (node.step.trim()) await ev(node.step);
        }
        return code;
      });
      case 'select': return this.withRedirs(node, io, async (o) => {
        const vals = node.words ? (await Promise.all(node.words.map((w) => this.expandItems(w.items)))).flat() : [...this.pos]; let code = 0; const feed = o.in != null ? { s: o.in } : null; this.note('loop');
        const menu = () => { const w = String(vals.length).length; o.err(vals.map((v, k) => `${String(k + 1).padStart(w)}) ${v}\n`).join('')); };
        menu();
        for (let spins = 0, blank = 0; spins < 1000; spins++) {
          let line; if (feed) { if (!feed.s) { o.err('\n'); break; } const k = feed.s.indexOf('\n'); line = k < 0 ? feed.s : feed.s.slice(0, k); feed.s = k < 0 ? '' : feed.s.slice(k + 1); o.err(this.vars.PS3 ?? '#? '); } else { line = await this.term.ask(this.vars.PS3 ?? '#? '); if (line == null) break; }
          if (line.trim() === '') { if (++blank > 20) break; menu(); continue; } blank = 0;
          this.set('REPLY', line); this.set(node.v, /^\d+$/.test(line.trim()) && +line >= 1 && +line <= vals.length ? vals[+line - 1] : '');
          try { code = await this.exec(node.body, o); } catch (e) { if (e instanceof LoopSig && e.kind !== 'return') { if (e.n > 1) { e.n--; throw e; } if (e.kind === 'break') break; continue; } throw e; }
        }
        return code;
      });
    }
  }
  background(n, io) {
    const job = this.newJob(render(n)); const o = { ...io, in: '', job, tty: false, bg: true };
    this.track(job); const nm = n.words?.[0]?.raw ?? 'bash';
    job.proc = this.procs?.spawn({ cmd: job.cmd, name: nm, user: this.user.name, tty: 'pts/0', stat: 'S', onKill: () => { job.killed = true; job.interrupt(); } });
    this.lastBg = job.proc?.pid ?? 0; io.err(`[${job.id}] ${this.lastBg}\n`); this.note('job-bg');
    job.start(async () => { try { return await this.exec(n, o); } catch (e) { return this.trap(e, o); } });
  }
  async withRedirs(node, io, fn) {
    if (!node.redirs?.length) return fn(io);
    const o = { ...io }; const files = {};
    const open = async (w, append) => {
      const [name, ...more] = await this.expandItems(w.items); if (more.length || name === undefined) throw new SyntaxErr(`${w.raw}: ambiguous redirect`);
      const path = this.abs(name);
      if (path === '/dev/null') return () => {};
      if (path === '/dev/stderr') return io.err; if (path === '/dev/stdout' || path === '/dev/tty') return io.out;
      if (!files[path]) { this.vfs.write(path, append ? '' : '', this.who, { append }); files[path] = true; }
      this.note('redirect', append ? '>>' : '>'); this.note('wrote', path);
      const who = this.who; return (s) => this.vfs.write(path, s, who, { append: true }); // opened by the shell, so "sudo -u x cmd > file" writes as the person who typed it
    };
    try {
      for (const r of node.redirs) {
        if (r.op === '<') { const [name] = await this.expandItems(r.w.items); if (!name) { io.err(`bash: ${r.w.raw}: ambiguous redirect\n`); return 1; } const p = this.abs(name); o.in = p === '/dev/null' ? '' : this.vfs.read(p, this.who); o.inPath = p; this.note('redirect', '<'); this.note('read', p); }
        else if (r.op === '<<<') o.in = (await this.expandItems(r.w.items, { split: false }))[0] + '\n';
        else if (r.op === '<<') { o.in = r.quoted ? r.body : (await this.expandStr(r.body.replace(/\\/g, '\\\\'))); this.note('redirect', '<<'); }
        else if (r.op === '2>&1') { o.err = o.out; this.note('redirect', '2>&1'); }
        else if (r.op === '1>&2') { o.out = o.err; o.tty = false; }
        else {
          const f = await open(r.w, r.op.includes('>>'));
          if (r.op.startsWith('2')) { o.err = f; this.note('redirect', '2>'); }
          else if (r.op.startsWith('&')) { o.out = o.err = f; o.tty = false; } else { o.out = f; o.tty = false; }
        }
      }
    } catch (e) {
      if (e instanceof FSErr) { io.err(`bash: ${e.path ? this.pretty(e.path) + ': ' : ''}${e.message}\n`); return 1; }
      throw e;
    }
    return fn(o);
  }
  pretty(p) { return p.startsWith(this.cwd + '/') ? p.slice(this.cwd.length + 1) : p; }

  async simple(node, io) {
    let words = [];
    let ws = node.words;
    if (ws.length && !io.noalias) { // aliases expand on the first word only
      const seen = new Set();
      while (ws.length && this.aliases[ws[0].raw] !== undefined && !seen.has(ws[0].raw)) { const a = ws[0].raw; seen.add(a); const t = lex(this.aliases[a]); if (t.some((x) => x.t === 'op')) { const tail = ws.slice(1).map((w) => w.raw).join(' '); this.note('alias-used', a); return this.exec(parse(this.aliases[a] + ' ' + tail), { ...io, noalias: true }); } ws = [...t, ...ws.slice(1)]; if (a !== 'ls' && a !== 'grep') this.note('alias-used', a); }
    }
    for (const w of ws) { if (w.arrDecl) { if (!DECL.has(words[0])) throw new SyntaxErr("syntax error near unexpected token `('"); words.push(await this.stashArr(w.arrDecl)); continue; } if (words.length && DECL.has(words[0]) && /^[A-Za-z_]\w*(\[[^\]]*\])?\+?=/.test(w.raw)) { words.push(...await this.expandItems(this.tildes(w.items, true), { split: false })); continue; } words.push(...await this.expandItems(/^[A-Za-z_]\w*(\[[^\]]*\])?\+?=.*~/s.test(w.raw) ? this.tildes(w.items, true) : w.items)); /* bash: also in "make DIR=~/x" */ }
    const assigns = [], now = !words.length, before = []; if (now) this.csCode = 0; for (const a of node.assigns) { if (!now) before.push([a.name, this.vars[a.name], this.exported.has(a.name)]); const v = a.arr ? await this.arrVals(a.arr) : (await this.expandItems(this.tildes(a.items), { split: false }))[0]; assigns.push([a, v]); await this.assign(a, v); }
    if (this.flags?.x) { const q = (w) => (w === '' || /[\s'"$*?;|&<>()#~]/.test(w) ? `'${w.replace(/'/g, "'\\''")}'` : w); io.err(`\x1b[2m+ ${[...assigns.map(([a, v]) => `${a.name}${a.add ? '+' : ''}=${Array.isArray(v) ? '(' + v.map((x) => (Array.isArray(x) ? `[${x[0]}]=${q(x[1])}` : q(x))).join(' ') + ')' : q(v ?? '')}`), ...words.map((w) => (w.startsWith('\0ARR') ? this.stash.get(w).name + '=(...)' : q(w)))].join(' ')}\x1b[0m\n`); }
    if (!words.length) { if (assigns.length) this.note('assign', assigns[0][0].name); const cs = this.csCode ?? 0; return this.withRedirs(node, io, async () => cs); } // x=$(command) has the exit code of the command
    const saved = before; for (const [a] of assigns) this.exported.add(a.name);
    if (!this.inTrap) this.vars.BASH_COMMAND = words.join(' ');
    try { return await this.withRedirs(node, io, (o) => this.invoke(words, o)); }
    finally { for (const [k, v, ex] of saved) { if (v === undefined) delete this.vars[k]; else this.vars[k] = v; if (!ex) this.exported.delete(k); } }
  }
  async assign(a, v) {
    if (a.arr) return this.setArr(a.name, v, a.add);
    if (a.sub) { const k = this.key(a.name, (await this.expandItems(a.sub, { split: false }))[0]); const old = this.arr(a.name)?.get(k) ?? ''; return this.setElem(a.name, k, a.add ? ((this.attr[a.name] ?? '').includes('i') ? String(arith(`(${old || 0})+(${v || 0})`, (x) => this.get(x), () => {})) : old + v) : v); }
    if (a.add) { const at = this.attr[a.name] ?? ''; return this.set(a.name, at.includes('i') ? String(arith(`(${this.get(a.name) || 0})+(${v || 0})`, (x) => this.get(x), () => {})) : this.get(a.name) + v); }
    return this.set(a.name, v);
  }
  async arrVals(els) { // the words of name=( ... ): plain values, or [key]=value pairs
    const out = [];
    for (const el of els) {
      const it = el.items;
      if (it[0]?.c === '[' && !it[0].q) { let d = 0, j = 0; for (; j < it.length; j++) { if (it[j].c === '[' && !it[j].q) d++; else if (it[j].c === ']' && !it[j].q && --d === 0) break; } if (it[j + 1]?.c === '=' && !it[j + 1].q) { out.push([(await this.expandItems(it.slice(1, j), { split: false }))[0], (await this.expandItems(it.slice(j + 2), { split: false }))[0]]); continue; } }
      out.push(...await this.expandItems(it));
    }
    return out;
  }
  async stashArr(d) { const k = '\0ARR' + (this.stashN = (this.stashN ?? 0) + 1); this.stash.set(k, { name: d.name, add: d.add, vals: await this.arrVals(d.arr) }); if (this.stash.size > 50) this.stash.delete(this.stash.keys().next().value); return k; }
  find(name) { // command lookup: returns {kind, path}
    if (name.includes('/')) return { kind: 'path', path: this.abs(name) };
    if (this.funcs[name]) return { kind: 'func' };
    if (BUILTINS.has(name)) return { kind: 'builtin' };
    for (const d of this.vars.PATH?.split(':') ?? []) {
      const p = normalize(d || '.', this.cwd) + '/' + name; const n = this.vfs.tryGet(p);
      if (n && n.t === 'f' && this.vfs.can(n, 'x', this.who)) return { kind: 'path', path: p };
    }
    return null;
  }
  async invoke(words, io) {
    const [name, ...args] = words; if (io.sub && this.scriptName && !io.wrapped) { const e0 = io.err; io = { ...io, wrapped: true, err: (t) => e0(String(t).replace(/^bash: (?!line \d)/gm, () => `${this.scriptName}: line ${this.lineNo ?? 1}: `)) }; } const c = this.context(name, args, io);
    const hit = this.find(name);
    this.note('invoke', name, args);
    let code;
    try {
      if (!hit) {
        const near = suggest(name, Object.keys(this.cmds)); this.note('not-found', name);
        if (this.missing.has(name) || PACKAGED[name]) io.err(`Command '${name}' not found, but can be installed with:\nsudo apt install ${PACKAGED[name] ?? name}\n`);
        else if (near && near !== name) io.err(`Command '${name}' not found, did you mean:\n  command '${near}' from deb ${PKG_OF[near] ?? 'coreutils'}\nTry: sudo apt install <deb name>\n`);
        else io.err(`${io.sub && this.scriptName ? `${this.scriptName}: line ${this.lineNo ?? 1}: ` : ''}${name}: command not found\n`);
        return 127;
      }
      if (hit.kind === 'func') {
        if (this.scopes.length >= 200) { io.err(`bash: ${name}: maximum function nesting level exceeded (200)\n`); return 1; }
        const s = this.pos, fn = this.vars.FUNCNAME, bs = this.vars.BASH_SOURCE; this.pos = args; this.vars.BASH_SOURCE = Arr.of([this.funcFile?.[name] ?? '', ...(bs instanceof Arr ? bs.vals() : [])]); this.scopes.push(new Map()); this.vars.FUNCNAME = Arr.of([name, ...(fn instanceof Arr ? fn.vals() : this.scriptName && io.sub ? ['main'] : [])]); this.note('function-called', name);
        try { code = await this.exec(this.funcs[name], io); } catch (e) { if (e instanceof LoopSig && e.kind === 'return') code = e.code; else throw e; }
        finally { this.pos = s; const sc = this.scopes.pop(); for (const [k, v] of sc) { if (k.startsWith('\0a:')) { if (v === undefined) delete this.attr[k.slice(3)]; else this.attr[k.slice(3)] = v; } else if (v === undefined) delete this.vars[k]; else this.vars[k] = v; } if (fn === undefined) delete this.vars.FUNCNAME; else this.vars.FUNCNAME = fn; if (bs === undefined) delete this.vars.BASH_SOURCE; else this.vars.BASH_SOURCE = bs; }
      }
      else if (hit.kind === 'builtin') code = await this.cmds[name](c);
      else {
        const n = this.vfs.tryGet(hit.path, { who: this.who });
        if (!n) { this.vfs.get(hit.path, { who: this.who }); }
        if (n.t === 'd') { io.err(`bash: ${name}: Is a directory\n`); return 126; }
        if (!this.vfs.can(n, 'x', this.who)) { io.err(`bash: ${name}: Permission denied\n`); this.note('exec-denied', hit.path); return 126; }
        const bn = basename(this.vfs.real(hit.path));
        if (n.bin) { if (!this.cmds[bn]) { io.err(`bash: ${name}: cannot execute binary file: Exec format error\n`); return 126; } code = await this.cmds[bn](c); }
        else code = await this.script(n.data, name, args, io, hit.path);
      }
    } catch (e) {
      if (e instanceof FSErr) { io.err(`${hit?.kind === 'path' && name.includes('/') ? 'bash' : name}: ${hit?.kind === 'path' && name.includes('/') ? name + ': ' : e.path ? this.pretty(e.path) + ': ' : ''}${e.message}\n`); code = hit?.kind === 'path' && name.includes('/') ? 127 : 1; }
      else if (e instanceof Usage) { io.err(e.message + '\n'); code = e.code; }
      else if (!this.strict && [TypeError, RangeError, SyntaxError].some((K) => e instanceof K)) { console.debug(name, args, e); io.err(`${name}: invalid argument\n`); code = 2; } // never let odd input break the terminal
      else throw e;
    }
    this.note('ran', name, args, code ?? 0, io);
    return code ?? 0;
  }
  async script(text, name, args, io, path, flags = {}) {
    const sb = /^#!\s*(\S+)(?:\s+(\S+))?/.exec(text); const by = basename(sb?.[1] === '/usr/bin/env' ? sb[2] ?? '' : sb?.[1] ?? 'bash'); if (!['bash', 'sh', 'dash'].includes(by) && !flags.forced) { if (this.cmds[by]?.runsScripts) return this.invoke([by, name.includes('/') ? name : path, ...args], io); io.err(`${name}: this lab can run bash scripts, but not ${by} scripts\n`); return 126; }
    const s = { flags: this.flags, pos: this.pos, sn: this.scriptName, vars: { ...this.vars }, cwd: this.cwd, funcs: { ...this.funcs }, aliases: this.aliases, traps: this.traps, scopes: this.scopes, attr: this.attr, shopt: this.shopt, opt: this.optState };
    this.pos = args; this.scriptName = name; this.aliases = {}; this.flags = { ...flags }; this.traps = {}; this.scopes = []; this.attr = {}; this.shopt = {}; this.optState = null;
    for (const k of Object.keys(this.vars)) if (!this.exported.has(k)) delete this.vars[k];
    this.vars.OPTIND = '1'; this.vars.BASH_SOURCE = Arr.of([name]); this.lineNo = 1; this.note('script', path ?? name);
    let code = 0; const sio = { ...io, sub: true }; const eT = this.errTop; this.errTop = io.err;
    try {
      try { code = await this.runText(text, sio, name); }
      catch (e) {
        if (e instanceof ExitSig) code = e.code;
        else if (e instanceof SyntaxErr || e instanceof Incomplete) { const ln = e.ln ?? (e instanceof Incomplete ? text.split('\n').length + (text.endsWith('\n') ? 0 : 1) : this.lineNo ?? 1); io.err(`${name}: line ${ln}: ${e.message || 'syntax error: unexpected end of file'}\n${e.extra ? e.extra + '\n' : ''}`); code = /unbound variable|readonly variable/.test(e.message) || e.one || e.arith ? 1 : 2; }
        else if (e instanceof Interrupt && (this.traps.INT !== undefined || this.traps.EXIT)) { if (io.job) io.job.aborted = false; if (this.traps.INT) { try { await this.runTrap('INT', sio); } catch (x) { if (x instanceof ExitSig) code = x.code; else throw x; } } code = code || 130; }
        else if (e instanceof LoopSig && e.kind === 'return') code = e.code ?? 0;
        else { if (this.traps.EXIT && !(e instanceof Interrupt)) await this.runTrap('EXIT', sio).catch(() => {}); throw e; }
      }
      if (this.traps.EXIT) { this.code = code; try { await this.runTrap('EXIT', sio); } catch (e) { if (e instanceof ExitSig) code = e.code; else if (!(e instanceof Interrupt)) throw e; } }
      return code;
    } finally { this.errTop = eT; this.flags = s.flags; this.pos = s.pos; this.scriptName = s.sn; this.vars = s.vars; this.cwd = s.cwd; this.funcs = s.funcs; this.aliases = s.aliases; this.traps = s.traps; this.scopes = s.scopes; this.attr = s.attr; this.shopt = s.shopt; this.optState = s.opt; }
  }
  async runText(text, io, name) { // like bash: read one complete command, run it, then read the next
    const lines = text.split('\n'); let start = 0, code = 0;
    while (start < lines.length) {
      let ast = null, end = start;
      for (; end < lines.length; end++) { try { ast = parse(lines.slice(start, end + 1).join('\n')); break; } catch (e) { if (e instanceof Incomplete) continue; if (e instanceof SyntaxErr) { e.ln = (e.ln ?? 1) + start; if (/near unexpected token/.test(e.message)) e.extra = `${name}: line ${e.ln}: \`${lines[e.ln - 1] ?? ''}'`; } throw e; } }
      if (!ast) { const e = new Incomplete(); e.ln = lines.length + (text.endsWith('\n') ? 0 : 1); throw e; }
      shift(ast, start); if (ast.items.length) { try { code = await this.exec(ast, io); } catch (e) { if (!(e instanceof SyntaxErr && e.arith)) throw e; io.err(`${name}: line ${this.lineNo ?? 1}: ${e.message}\n`); code = 1; this.code = 1; } } start = end + 1;
    }
    return code;
  }
  async runTrap(sig, io) {
    const src = this.traps[sig]; if (!src || this.inTrap) return; this.inTrap = true; const code = this.code; this.note('trap-ran', sig);
    try { await this.exec(parse(src), { ...io, cond: false }); } catch (e) { if (!(e instanceof LoopSig)) throw e; } finally { this.inTrap = false; this.code = code; }
  }
  async cond(src, io) { // [[ ... ]]
    const T = lex(src); let i = 0;
    const isOp = (v) => T[i]?.t === 'op' && T[i].v === v; const raw = (t) => (t?.t === 'word' ? t.raw : t?.v);
    const val = async (t) => { if (t.t !== 'word') throw new SyntaxErr(`syntax error in conditional expression: unexpected token \`${t.v}'`); return (await this.expandItems(t.items, { split: false }))[0] ?? ''; };
    const pat = async (t) => globRe(await this.expandItems(t.items, { split: false, pattern: true }));
    const num = (x) => arith(x, (q) => this.get(q), (q, y) => this.set(q, y));
    const filetest = (a) => { try { return this.cmds.test({ ...this.context('[[', a, io), name: '[[' }) === 0; } catch (e) { if (e instanceof Usage) throw new SyntaxErr(e.message.replace(/^bash: \[\[: /, '')); throw e; } };
    const BIN = new Set(['==', '=', '!=', '=~', '<', '>', '-eq', '-ne', '-lt', '-le', '-gt', '-ge', '-nt', '-ot', '-ef']);
    const regex = async () => { // the right side of =~ runs to the next && or || outside brackets
      const start = i; let d = 0; while (i < T.length) { const t = T[i]; if (t.t === 'op') { if (t.v === '&&' || t.v === '||') break; if (t.v === '(') d++; if (t.v === ')') { if (!d) break; d--; } } i++; }
      if (i === start) throw new SyntaxErr("unexpected argument `]]' to conditional binary operator");
      const last = T[i - 1], txt = src.slice(T[start].at, last.at + (last.raw ?? last.v).length); let r = '';
      for (let k = 0; k < txt.length; k++) {
        const c = txt[k];
        if (c === "'") { const e = txt.indexOf("'", k + 1); r += txt.slice(k + 1, e < 0 ? undefined : e).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'); k = e < 0 ? txt.length : e; }
        else if (c === '"') { let e = k + 1; while (e < txt.length && txt[e] !== '"') { if (txt[e] === '\\') e++; e++; } r += (await this.expandStr(txt.slice(k + 1, e))).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'); k = e; }
        else if (c === '\\') { r += '\\' + (txt[k + 1] ?? ''); k++; }
        else if (c === '$' && /[A-Za-z_{(]/.test(txt[k + 1] ?? '')) { const t = lex(txt.slice(k))[0]; const it = []; let used = 0; for (const x of t.items) { if (x.c !== undefined && !x.q && used) break; it.push(x); used++; if (x.c === undefined) break; } const v = (await this.expandItems(it.filter((x) => x.c === undefined), { split: false }))[0] ?? ''; r += v; const m = /^\$(\{[^}]*\}|\([^)]*\)|[A-Za-z_]\w*)/.exec(txt.slice(k)); k += (m?.[0].length ?? 1) - 1; }
        else r += c;
      }
      return r.replace(/\[\[:(\w+):\]\]/g, (_, n) => '[' + posix(`[:${n}:]`) + ']').replace(/\[([^\]]*\[:\w+:\][^\]]*)\]/g, (_, b) => '[' + posix(b) + ']');
    };
    const prim = async () => {
      if (isOp('(')) { i++; const v = await or(); if (!isOp(')')) throw new SyntaxErr("syntax error in conditional expression: unexpected token `]]'"); i++; return v; }
      const a = T[i]; if (!a) throw new SyntaxErr("unexpected argument `]]' to conditional unary operator");
      const nx = T[i + 1];
      if (a.t === 'word' && /^-[a-zA-Z]$/.test(a.raw) && nx?.t === 'word' && !BIN.has(raw(T[i + 2]) ?? '')) {
        i += 2; const v = await val(nx);
        if (a.raw === '-v') return this.isSet(v); if (a.raw === '-z') return v === ''; if (a.raw === '-n') return v !== '';
        if (a.raw === '-o') return !!(this.flags?.[{ errexit: 'e', nounset: 'u', xtrace: 'x', pipefail: 'pipefail', noclobber: 'C' }[v] ?? v]);
        return filetest([a.raw, v]);
      }
      i++; const o = T[i]; if (!o || (o.t === 'op' && ['&&', '||', ')'].includes(o.v))) return (await val(a)) !== '';
      const ov = raw(o); if (!BIN.has(ov)) throw new SyntaxErr(`syntax error in conditional expression: unexpected token \`${ov}'`); i++;
      const L = await val(a);
      if (ov === '=~') { let re; const rs = await regex(); try { re = new RegExp(rs, this.shopt.nocasematch ? 'i' : ''); } catch { this.vars.BASH_REMATCH = new Arr(); return false; } const m = re.exec(L); this.vars.BASH_REMATCH = m ? Arr.of([...m].map((x) => x ?? '')) : new Arr(); this.note('regex', rs, !!m); return !!m; }
      const R = T[i++]; if (!R || R.t !== 'word') throw new SyntaxErr("unexpected argument `]]' to conditional binary operator");
      if (ov === '==' || ov === '=' || ov === '!=') { const p = await pat(R); const hit = (this.shopt.nocasematch ? new RegExp(p.source, 'is') : p).test(L); return ov === '!=' ? !hit : hit; }
      const Rv = await val(R);
      if (ov === '<') return L < Rv; if (ov === '>') return L > Rv;
      if (ov === '-nt' || ov === '-ot' || ov === '-ef') return filetest([L, ov, Rv]);
      const x = num(L), y = num(Rv); return { '-eq': x === y, '-ne': x !== y, '-lt': x < y, '-le': x <= y, '-gt': x > y, '-ge': x >= y }[ov];
    };
    const not = async () => { if (T[i]?.t === 'word' && T[i].raw === '!') { i++; return !(await not()); } return prim(); };
    const and = async () => { let v = await not(); while (isOp('&&')) { i++; const r = await not(); v = v && r; } return v; };
    const or = async () => { let v = await and(); while (isOp('||')) { i++; const r = await and(); v = v || r; } return v; };
    if (!T.length) throw new SyntaxErr("syntax error near `]]'");
    const r = await or(); if (i < T.length) throw new SyntaxErr(`syntax error in conditional expression: unexpected token \`${raw(T[i])}'`); return r;
  }
  checkSyntax(text, name, io) { try { parse(text); return 0; } catch (e) { if (!(e instanceof SyntaxErr || e instanceof Incomplete)) throw e; const L = text.split('\n'); const ln = e instanceof Incomplete ? L.length + (text.endsWith('\n') ? 0 : 1) : e.ln ?? 1; io.err(`${name}: line ${ln}: ${e.message || 'syntax error: unexpected end of file'}\n${/near unexpected token/.test(e.message) ? `${name}: line ${ln}: \`${L[ln - 1] ?? ''}'\n` : ''}`); return 2; } }
  context(name, args, io) {
    const sh = this;
    return {
      name, args, sh, io, vfs: this.vfs, who: this.who, out: io.out, err: io.err, tty: io.tty, term: this.term,
      stdin: io.in, abs: (p) => sh.abs(p),
      wait: (ms) => (io.job ? io.job.wait(ms) : new Promise((r) => setTimeout(r, ms))),
      input(files, { dash = true } = {}) { // read operands like coreutils: files, or stdin
        if (!files.length) { return [{ name: '-', text: io.in ?? '' }]; }
        const res = []; let bad = 0;
        for (const f of files) {
          if (f === '-' && dash) { res.push({ name: '-', text: io.in ?? '' }); continue; }
          try { const p = sh.abs(f); res.push({ name: f, text: sh.vfs.read(p, sh.who), path: p }); sh.note('read', p); }
          catch (e) { if (!(e instanceof FSErr)) throw e; io.err(`${name}: ${name === 'head' || name === 'tail' ? `cannot open '${f}' for reading` : f}: ${e.message}\n`); sh.note('denied', sh.abs(f)); bad = 1; }
        }
        res.bad = bad; return res;
      },
      exit: (code) => { throw new ExitSig(code); },
      loop: (kind, code, n = 1) => { if (!(n >= 1)) { io.err(`bash: ${kind}: ${n}: loop count out of range\n`); return 1; } const e = new LoopSig(kind); e.code = code; e.n = n; throw e; },
      sub: (src) => sh.exec(parse(src), io),
    };
  }
}

export class Usage extends Error { constructor(m, code = 1) { super(m); this.code = code; } }
// getopt-style parsing: spec "alR" for flags, "n:" for values; long: {all:'a', 'max-depth:':'d'}
export function opts(c, spec, long = {}, { code = 1, stopAtFirst = false } = {}) {
  const o = {}, rest = []; const a = c.args; const vals = new Set([...spec.matchAll(/(\w):/g)].map((m) => m[1])); const known = new Set(spec.replace(/:/g, ''));
  const tryHelp = `\nTry '${c.name} --help' for more information.`;
  for (let i = 0; i < a.length; i++) {
    const s = a[i];
    if (s === '--') { rest.push(...a.slice(i + 1)); break; }
    if (s.startsWith('--')) {
      const [k, ...v] = s.slice(2).split('='); const hit = Object.keys(long).find((x) => x.replace(':', '') === k);
      if (!hit) throw new Usage(`${c.name}: unrecognized option '${s}'${tryHelp}`, code);
      const key = long[hit]; if (hit.endsWith(':')) { const val = v.length ? v.join('=') : a[++i]; if (val === undefined) throw new Usage(`${c.name}: option '--${k}' requires an argument${tryHelp}`, code); o[key] = val; } else o[key] = v.length ? v.join('=') : true;
      continue;
    }
    if (s.length > 1 && s[0] === '-') {
      for (let j = 1; j < s.length; j++) {
        const f = s[j]; if (!known.has(f)) throw new Usage(`${c.name}: invalid option -- '${f}'${tryHelp}`, code);
        if (vals.has(f)) { const v = s.slice(j + 1) || a[++i]; if (v === undefined) throw new Usage(`${c.name}: option requires an argument -- '${f}'${tryHelp}`, code); o[f] = v; break; }
        o[f] = true;
      }
      continue;
    }
    if (stopAtFirst) { rest.push(...a.slice(i)); break; }
    rest.push(s);
  }
  return [o, rest];
}

export const DECL = new Set(['declare', 'typeset', 'local', 'readonly', 'export']);
export const BUILTINS = new Set(['declare', 'typeset', 'readonly', 'getopts', 'trap', 'let', 'mapfile', 'readarray', 'shopt', 'caller', 'exec', 'builtin', 'hash', 'disown', 'times', 'cd', 'echo', 'pwd', 'export', 'unset', 'alias', 'unalias', 'history', 'type', 'exit', 'logout', 'jobs', 'fg', 'bg', 'set', 'env_', 'read', 'test', '[', 'true', 'false', 'printf', 'source', '.', 'umask', 'wait', 'kill', 'break', 'continue', 'return', 'shift', 'help', 'local', 'pushd', 'popd', 'dirs', 'command', 'eval', ':']);
export const PACKAGED = { shellcheck: 'shellcheck', htop: 'htop', nmap: 'nmap', python: 'python3', jq: 'jq', cowsay: 'cowsay', sl: 'sl', ncdu: 'ncdu', tmux: 'tmux' };
export const PKG_OF = { grep: 'grep', find: 'findutils', ps: 'procps', top: 'procps', less: 'less', nano: 'nano', vim: 'vim', tar: 'tar', curl: 'curl', wget: 'wget', ssh: 'openssh-client', man: 'man-db', sed: 'sed', awk: 'gawk' };
function suggest(name, list) {
  let best = null, bd = 3; for (const c of list) { if (c.length < 2 || c === 'env_') continue; const d = dist(name, c); if (d < bd && d < Math.max(2, name.length - 0)) { bd = d; best = c; } }
  return name.length > 1 && bd <= (name.length <= 3 ? 1 : 2) ? best : null;
}
function dist(a, b) { // Damerau-Levenshtein, so "sl" is one step from "ls"
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
function render(n) { // best-effort text of a command, for job listings
  if (n.k === 'simple') return [...n.assigns.map((a) => a.name + '=' + a.items.map((x) => x.c ?? '').join('')), ...n.words.map((w) => w.raw), ...n.redirs.map((r) => r.op + (r.w ? ' ' + r.w.raw : ''))].join(' ');
  if (n.k === 'pipe') return n.cmds.map(render).join(' | ');
  if (n.k === 'list') return n.items.map((x) => render(x.node)).join('; ');
  if (n.k === 'for') return `for ${n.v} in …; do …; done`;
  return n.k;
}

// ---------- tab completion ----------
export function complete(sh, line) {
  const m = /(?:^|[\s|;&(<>])((?:\\.|[^\s|;&(<>])*)$/.exec(line); const word = m ? m[1] : ''; const before = line.slice(0, line.length - word.length);
  const first = /(^|[|;&(]|\bsudo)\s*$/.test(before);
  if (word.startsWith('$')) { const p = word.slice(1); return { word, items: [...new Set([...Object.keys(sh.vars), 'RANDOM', 'UID'])].filter((v) => v.startsWith(p)).sort().map((v) => ({ v: '$' + v, label: '$' + v })) }; }
  if (first && !word.includes('/') && !word.startsWith('~')) {
    const names = new Set([...Object.keys(sh.aliases), ...Object.keys(sh.funcs), ...[...BUILTINS].filter((b) => /^[a-z]+$/.test(b))]);
    for (const d of sh.vars.PATH.split(':')) { try { for (const [n] of sh.vfs.list(d, sh.who)) names.add(n); } catch { /* not a directory */ } }
    return { word, items: [...names].filter((n) => n.startsWith(word) && !sh.missing.has(n)).sort().map((n) => ({ v: n + ' ', label: n })) };
  }
  const raw = word.replace(/\\(.)/g, '$1'); const cut = raw.lastIndexOf('/') + 1; const dir = raw.slice(0, cut), base = raw.slice(cut);
  let list = []; const d = dir.startsWith('~/') ? sh.vars.HOME + dir.slice(1) : dir || '.';
  try { list = sh.vfs.list(sh.abs(d), sh.who); } catch { return { word, items: [] }; }
  const onlyDirs = /\b(cd|rmdir|pushd)\s+$/.test(before);
  return { word, items: list.filter(([n, x]) => n.startsWith(base) && (base.startsWith('.') || !n.startsWith('.')) && (!onlyDirs || (x.t === 'l' ? sh.vfs.tryGet(sh.abs(d + '/' + n))?.t : x.t) === 'd')).map(([n, x]) => { const isDir = (x.t === 'l' ? sh.vfs.tryGet(sh.abs(d + '/' + n))?.t : x.t) === 'd'; return { v: dir + n.replace(/([ '"()&;$*?[\]])/g, '\\$1') + (isDir ? '/' : ' '), label: n + (isDir ? '/' : '') }; }) };
}
