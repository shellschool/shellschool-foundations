// A bash-like interpreter: lexer, parser, expansion, pipelines, redirection, control flow and jobs.
import { FSErr, normalize, basename } from './vfs.js';

export class Incomplete extends Error {}
export class SyntaxErr extends Error {}
export class Interrupt extends Error {}
class ExitSig { constructor(code) { this.code = code; } }
class LoopSig { constructor(kind) { this.kind = kind; } }

const OPS = ['&&', '||', '&>>', '&>', '2>&1', '1>&2', '>&2', '2>>', '2>', '1>>', '1>', '<<<', '<<', '>>', '>|', ';;', '|', '&', ';', '(', ')', '<', '>', '\n'];
const isName = (s) => /^[A-Za-z_]\w*$/.test(s);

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
    const m = /^\$([A-Za-z_]\w*|[0-9@*#?$!-])/.exec(src.slice(i, i + 80));
    if (m) { items.push({ v: m[1], q }); i += m[0].length; } else { items.push({ c: '$', q: 1 }); i++; }
  };
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (c === '\\' && src[i + 1] === '\n') { i += 2; continue; }
    if (c === '#') { while (i < n && src[i] !== '\n') i++; continue; }
    const op = OPS.find((o) => src.startsWith(o, i));
    if (op) {
      i += op.length;
      if (op === '\n' && heredocs.length) {
        for (const h of heredocs.splice(0)) {
          let body = ''; let closed = false;
          while (i < n) {
            let e = src.indexOf('\n', i); if (e < 0) e = n;
            const line = src.slice(i, e); i = Math.min(n, e + 1);
            if (line === h.tag) { closed = true; break; }
            body += line + '\n';
          }
          if (!closed) throw new Incomplete();
          h.tok.body = body;
        }
      }
      const tok = { t: 'op', v: op }; toks.push(tok);
      if (op === '<<') {
        while (src[i] === ' ') i++;
        const m = /^(['"]?)([A-Za-z_]\w*)\1/.exec(src.slice(i));
        if (!m) throw new SyntaxErr("syntax error near unexpected token `newline'");
        i += m[0].length; tok.quoted = !!m[1]; heredocs.push({ tag: m[2], tok });
      }
      continue;
    }
    const items = []; const start = i;
    while (i < n) {
      const ch = src[i];
      if (/[\s;|&()<>]/.test(ch)) break;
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
    toks.push({ t: 'word', items, raw: src.slice(start, i) });
  }
  if (heredocs.length) throw new Incomplete();
  return toks;
}

// ---------- parser ----------
const REDIR = new Set(['<', '>', '>>', '>|', '2>', '2>>', '1>', '1>>', '&>', '&>>', '2>&1', '1>&2', '>&2', '<<<', '<<']);
const CLOSERS = new Set(['then', 'do', 'done', 'fi', 'else', 'elif', '}', 'esac']);

export function parse(src) {
  const T = lex(src); let p = 0;
  const peek = () => T[p];
  const isOp = (v) => peek()?.t === 'op' && peek().v === v;
  const kw = () => (peek()?.t === 'word' ? peek().raw : null);
  const bad = (t) => new SyntaxErr(`syntax error near unexpected token \`${!t || t.v === '\n' ? 'newline' : t.v ?? t.raw}'`);
  const need = (word) => { if (!peek()) throw new Incomplete(); if (kw() !== word) throw bad(peek()); p++; };
  const nl = () => { while (isOp('\n') || isOp(';')) p++; };
  const nlOnly = () => { while (isOp('\n')) p++; };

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
  function command() {
    const k = kw(); let node;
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
      p += 3; nlOnly(); if (!peek()) throw new Incomplete(); return { k: 'func', name: k, body: command() };
    }
    node = { k: 'simple', assigns: [], words: [], redirs: [], line: '' };
    redirs(node.redirs);
    while (peek()?.t === 'word') {
      const w = T[p];
      const m = !node.words.length && /^([A-Za-z_]\w*)(\+?)=/.exec(w.raw);
      if (m) { node.assigns.push({ name: m[1], add: !!m[2], items: w.items.slice(m[0].length) }); p++; }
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
      let j = i + 1; while (j < pat.length && (pat[j].c !== ']' || j === i + 1)) j++;
      if (j >= pat.length) r += '\\[';
      else { let s = pat.slice(i + 1, j).map((x) => x.c).join(''); if (/^[!^]/.test(s)) s = '^' + s.slice(1); r += '[' + posix(s).replace(/\\/g, '\\\\') + ']'; i = j; }
    } else r += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(whole ? `^${r}$` : r, 's');
}
export const globStr = (s) => globRe([...s].map((c) => ({ c, q: 0 })));
export const posix = (s) => s.replace(/\[:(\w+):\]/g, (_, n) => ({ digit: '0-9', alpha: 'A-Za-z', alnum: 'A-Za-z0-9', upper: 'A-Z', lower: 'a-z', space: '\\s', punct: '!-\\/:-@\\[-`{-~', xdigit: '0-9A-Fa-f', blank: ' \\t' }[n] ?? ''));

export function arith(src, get, set) {
  const T = src.match(/\d+|[A-Za-z_]\w*|\+\+|--|\*\*|<=|>=|==|!=|&&|\|\||[+\-*/%]=|[-+*/%()<>=!?:]|\$\w+/g) || []; let i = 0;
  const val = (x) => { x = x.replace(/^\$/, ''); const v = get(x); return v === '' || v == null ? 0 : Math.trunc(Number(v)) || 0; };
  const L = [['||'], ['&&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%'], ['**']];
  const op = { '||': (a, b) => +(a || b ? 1 : 0), '&&': (a, b) => (a && b ? 1 : 0), '==': (a, b) => +(a === b), '!=': (a, b) => +(a !== b), '<': (a, b) => +(a < b), '>': (a, b) => +(a > b), '<=': (a, b) => +(a <= b), '>=': (a, b) => +(a >= b), '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => { if (!b) throw new SyntaxErr('division by 0'); return Math.trunc(a / b); }, '%': (a, b) => { if (!b) throw new SyntaxErr('division by 0'); return a % b; }, '**': (a, b) => a ** b };
  const un = () => {
    const t = T[i++];
    if (t === undefined) throw new SyntaxErr('syntax error: operand expected');
    if (t === '(') { const v = tern(); i++; return v; }
    if (t === '-') return -un(); if (t === '+') return un(); if (t === '!') return +!un();
    if (t === '++' || t === '--') { const nm = T[i++]; const v = val(nm) + (t === '++' ? 1 : -1); set(nm, v); return v; }
    if (/^\d/.test(t)) return /^0\d/.test(t) ? parseInt(t, 8) : +t;
    if (T[i] === '++' || T[i] === '--') { const v = val(t); set(t, v + (T[i] === '++' ? 1 : -1)); i++; return v; }
    if (T[i] === '=') { i++; const v = tern(); set(t, v); return v; }
    if (/^[+\-*/%]=$/.test(T[i] || '')) { const o = T[i++][0]; const v = op[o](val(t), tern()); set(t, v); return v; }
    return val(t);
  };
  const lvl = (l) => { if (l === L.length) return un(); let a = lvl(l + 1); while (L[l].includes(T[i])) { const o = T[i++]; a = op[o](a, lvl(l + 1)); } return a; };
  const tern = () => { const c = lvl(0); if (T[i] === '?') { i++; const a = tern(); i++; const b = tern(); return c ? a : b; } return c; };
  return T.length ? tern() : 0;
}

// ---------- interpreter ----------
export class Shell {
  constructor({ vfs, users, user, host, procs, cmds, now, net = {}, note = () => {}, missing = [] }) {
    Object.assign(this, { vfs, users, host, procs, cmds, now, net, note });
    this.missing = new Set(missing);
    this.frames = []; this.funcs = {}; this.aliases = {}; this.history = []; this.jobs = []; this.code = 0; this.pos = []; this.jobSeq = 0; this.dirs = [];
    this.vars = {}; this.exported = new Set();
    this.login(user);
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
    switch (name) {
      case '?': return String(this.code); case '#': return String(this.pos.length); case '$': return '2114'; case '!': return String(this.lastBg);
      case '@': case '*': return this.pos.join(' '); case '-': return 'himBHs'; case 'RANDOM': return String(Math.floor(Math.random() * 32768));
      case 'SECONDS': return String(Math.floor((this.now() - (this.born ??= this.now())) / 1000)); case 'PWD': return this.cwd; case 'UID': case 'EUID': return String(this.user.uid);
    }
    return this.vars[name] ?? '';
  }
  set(name, v) { this.vars[name] = String(v); if (name === 'PATH') this.note('path-changed', this.vars.PATH); }

  async param(body) { // inside ${...}
    let m;
    if ((m = /^#([\w@*]+)$/.exec(body))) return m[1] === '@' || m[1] === '*' ? String(this.pos.length) : String([...this.get(m[1])].length);
    if ((m = /^([\w@*#?]+)$/.exec(body))) return this.get(m[1]);
    if ((m = /^(\w+)(:?[-=+?])([\s\S]*)$/.exec(body))) {
      const v = this.get(m[1]), empty = m[2][0] === ':' ? v === '' : this.vars[m[1]] === undefined && !/^\d/.test(m[1]); const alt = async () => (await this.expandStr(m[3]));
      const o = m[2].at(-1);
      if (o === '-') return empty ? alt() : v;
      if (o === '=') { if (empty) { const a = await alt(); this.set(m[1], a); return a; } return v; }
      if (o === '+') return empty ? '' : alt();
      if (empty) throw new SyntaxErr(`${m[1]}: ${m[3] || 'parameter null or not set'}`); return v;
    }
    if ((m = /^(\w+)(##?|%%?)([\s\S]+)$/.exec(body))) {
      const v = this.get(m[1]), pat = await this.expandStr(m[3]), long = m[2].length === 2, re = globStr(pat); const idx = [...Array(v.length + 1).keys()];
      if (m[2][0] === '#') { const c = (long ? idx.reverse() : idx).find((k) => re.test(v.slice(0, k))); return c == null ? v : v.slice(c); }
      const c = (long ? idx : idx.reverse()).find((k) => re.test(v.slice(k))); return c == null ? v : v.slice(0, c);
    }
    if ((m = /^(\w+)(\/\/?)([^/]+)(?:\/([\s\S]*))?$/.exec(body))) { const re = globRe([...(await this.expandStr(m[3]))].map((c) => ({ c, q: 0 })), false); return this.get(m[1]).replace(new RegExp(re.source, m[2] === '//' ? 'g' : ''), (await this.expandStr(m[4] ?? '')).replace(/\$/g, '$$$$')); }
    if ((m = /^(\w+):(-?\d+|\s-\d+)(?::(-?\d+))?$/.exec(body))) { const v = this.get(m[1]); let s = +m[2]; if (s < 0) s = Math.max(0, v.length + s); return m[3] == null ? v.slice(s) : +m[3] < 0 ? v.slice(s, +m[3]) : v.slice(s, s + +m[3]); }
    if ((m = /^(\w+)(\^\^?|,,?)$/.exec(body))) { const v = this.get(m[1]); const f = (s) => (m[2][0] === '^' ? s.toUpperCase() : s.toLowerCase()); return m[2].length === 2 ? f(v) : f(v.slice(0, 1)) + v.slice(1); }
    throw new SyntaxErr(`\${${body}}: bad substitution`);
  }
  async capture(src) {
    let out = ''; const saved = { cwd: this.cwd, vars: { ...this.vars } };
    await this.exec(parse(src), { in: null, out: (s) => (out += s), err: this.errTop ?? (() => {}), tty: false, sub: true });
    this.cwd = saved.cwd; this.vars = saved.vars;
    return out.replace(/\n+$/, '');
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
      const out = []; let cur = [], has = false;
      const push = () => { if (has || cur.length) out.push(cur); cur = []; has = false; };
      for (const it of set) {
        if (it.e) { has = true; continue; }
        if (it.c !== undefined) { cur.push(it); continue; }
        if (it.v === '@' && it.q && split) { this.pos.forEach((a, k) => { if (k) push(); has = true; for (const c of a) cur.push({ c, q: 1 }); }); continue; }
        let v;
        if (it.v !== undefined) v = it.br ? await this.param(it.v) : this.get(it.v);
        else if (it.cs !== undefined) v = await this.capture(it.cs);
        else v = String(arith(await this.expandStr(it.ar), (x) => this.get(x), (k, x) => this.set(k, x)));
        if (it.q || !split) { if (it.q) has = true; for (const c of v) cur.push({ c, q: it.q ? 1 : 0 }); continue; }
        const lead = /^\s/.test(v), trail = /\s$/.test(v), ws = v.split(/\s+/).filter(Boolean);
        if (lead && cur.length) push();
        ws.forEach((w, k) => { if (k) push(); for (const c of w) cur.push({ c, q: 0 }); });
        if (trail && ws.length) push();
      }
      push(); fields.push(...out);
    }
    if (pattern) return fields[0] ?? [];
    if (!split) return [fields.map((f) => f.map((x) => x.c).join('')).join(' ')];
    const res = [];
    for (const f of fields) {
      if (f.some((x) => !x.q && '*?['.includes(x.c))) { const g = this.glob(f); if (g.length) { res.push(...g); continue; } }
      res.push(f.map((x) => x.c).join(''));
    }
    return res;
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
        for (const [n, node] of ents) if (re.test(n) && (s[0].c === '.' || !n.startsWith('.'))) { if (last || node.t !== 'f') next.push(pre + n); }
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
    const io = { in: null, out: (s) => this.term.write(s), err: (s) => this.term.write(s), tty: true, job };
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
          this.code = code; skip = op === '&&' || op === '||' ? op : null; if (code !== 0 && !skip && this.flags?.e && io.sub && !io.cond && !n.neg) throw new ExitSig(code);
        }
        return code;
      }
      case 'pipe': {
        let input = io.in, code = 0;
        this.note('pipeline', node.cmds.length);
        const frames = this.frames.length, keep = node.cmds.length > 1 ? { vars: { ...this.vars }, cwd: this.cwd } : null; // each stage is a subshell
        for (let i = 0; i < node.cmds.length; i++) {
          const last = i === node.cmds.length - 1; let buf = '';
          code = await this.exec(node.cmds[i], last ? { ...io, in: input } : { ...io, in: input, out: (s) => { buf += s; if (buf.length > 4e6) throw new Interrupt(); }, tty: false, piped: true });
          input = buf;
          if (keep) { this.vars = { ...keep.vars }; if (this.frames.length === frames) this.cwd = keep.cwd; }
        }
        return node.neg ? +!code : code;
      }
      case 'group': return this.withRedirs(node, io, async (o) => {
        if (!node.sub) return this.exec(node.body, o);
        const s = { cwd: this.cwd, vars: { ...this.vars } };
        try { return await this.exec(node.body, { ...o, sub: true }); } catch (e) { if (e instanceof ExitSig) return e.code; throw e; } finally { this.cwd = s.cwd; this.vars = s.vars; }
      });
      case 'func': this.funcs[node.name] = node.body; return 0;
      case 'if': return this.withRedirs(node, io, async (o) => {
        for (const [c, b] of node.br) if ((await this.exec(c, { ...o, cond: true })) === 0) return this.exec(b, o);
        return node.els ? this.exec(node.els, o) : 0;
      });
      case 'for': return this.withRedirs(node, io, async (o) => {
        const vals = node.words ? (await Promise.all(node.words.map((w) => this.expandItems(w.items)))).flat() : [...this.pos]; let code = 0;
        this.note('loop');
        for (const v of vals) { this.set(node.v, v); try { code = await this.exec(node.body, o); } catch (e) { if (e instanceof LoopSig) { if (e.kind === 'break') break; continue; } throw e; } }
        return code;
      });
      case 'while': return this.withRedirs(node, io, async (o) => {
        let code = 0, spins = 0; const src = o.in != null ? { ...o, feed: { s: o.in } } : o; const csrc = { ...src, cond: true }; this.note('loop');
        while (((await this.exec(node.cond, csrc)) === 0) !== node.until) {
          if (++spins % 200 === 0) await io.job?.wait(0); if (spins > 200000) throw new Interrupt();
          try { code = await this.exec(node.body, src); } catch (e) { if (e instanceof LoopSig) { if (e.kind === 'break') break; continue; } throw e; }
        }
        return code;
      });
      case 'case': {
        const v = (await this.expandItems(node.w.items, { split: false }))[0];
        for (const [pats, body] of node.arms) for (const p of pats) if (globRe(await this.expandItems(p.items, { split: false, pattern: true })).test(v)) return this.exec(body, io);
        return 0;
      }
      case 'simple': return this.simple(node, io);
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
      return (s) => this.vfs.write(path, s, this.who, { append: true });
    };
    try {
      for (const r of node.redirs) {
        if (r.op === '<') { const [name] = await this.expandItems(r.w.items); if (!name) { io.err(`bash: ${r.w.raw}: ambiguous redirect\n`); return 1; } const p = this.abs(name); o.in = p === '/dev/null' ? '' : this.vfs.read(p, this.who); this.note('redirect', '<'); this.note('read', p); }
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
    for (const w of ws) words.push(...await this.expandItems(w.items));
    const assigns = []; for (const a of node.assigns) assigns.push([a, (await this.expandItems(a.items, { split: false }))[0]]);
    if (this.flags?.x) { const q = (w) => (w === '' || /[\s'"$*?;|&<>()#~]/.test(w) ? `'${w.replace(/'/g, "'\\''")}'` : w); io.err(`\x1b[2m+ ${[...assigns.map(([a, v]) => `${a.name}=${q(v ?? '')}`), ...words.map(q)].join(' ')}\x1b[0m\n`); }
    if (!words.length) { for (const [a, v] of assigns) this.set(a.name, a.add ? this.get(a.name) + v : v); if (assigns.length) this.note('assign', assigns[0][0].name); return this.withRedirs(node, io, async () => 0); }
    const saved = assigns.length ? { ...this.vars } : null; for (const [a, v] of assigns) this.set(a.name, v);
    try { return await this.withRedirs(node, io, (o) => this.invoke(words, o)); }
    finally { if (saved) this.vars = saved; }
  }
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
    const [name, ...args] = words; const c = this.context(name, args, io);
    const hit = this.find(name);
    this.note('invoke', name, args);
    let code;
    try {
      if (!hit) {
        const near = suggest(name, Object.keys(this.cmds)); this.note('not-found', name);
        if (this.missing.has(name) || PACKAGED[name]) io.err(`Command '${name}' not found, but can be installed with:\nsudo apt install ${PACKAGED[name] ?? name}\n`);
        else if (near) io.err(`Command '${name}' not found, did you mean:\n  command '${near}' from deb ${PKG_OF[near] ?? 'coreutils'}\nTry: sudo apt install <deb name>\n`);
        else io.err(`${name}: command not found\n`);
        return 127;
      }
      if (hit.kind === 'func') { const s = this.pos; this.pos = args; try { code = await this.exec(this.funcs[name], io); } catch (e) { if (e instanceof LoopSig && e.kind === 'return') code = e.code; else throw e; } finally { this.pos = s; } }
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
    const s = { flags: this.flags, pos: this.pos, sn: this.scriptName, vars: { ...this.vars }, cwd: this.cwd, funcs: { ...this.funcs }, aliases: this.aliases };
    this.pos = args; this.scriptName = name; this.aliases = {}; this.flags = { ...flags };
    for (const k of Object.keys(this.vars)) if (!this.exported.has(k)) delete this.vars[k];
    this.note('script', path ?? name);
    try { return await this.exec(parse(text), { ...io, sub: true }); }
    catch (e) {
      if (e instanceof ExitSig) return e.code;
      if (e instanceof SyntaxErr || e instanceof Incomplete) { io.err(`${name}: ${e.message || 'syntax error: unexpected end of file'}\n`); return 2; }
      throw e;
    } finally { this.flags = s.flags; this.pos = s.pos; this.scriptName = s.sn; this.vars = s.vars; this.cwd = s.cwd; this.funcs = s.funcs; this.aliases = s.aliases; }
  }
  checkSyntax(text, name, io) { try { parse(text); return 0; } catch (e) { io.err(`${name}: ${e.message || 'syntax error: unexpected end of file'}\n`); return 2; } }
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
      loop: (kind, code) => { const e = new LoopSig(kind); e.code = code; throw e; },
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

export const BUILTINS = new Set(['cd', 'echo', 'pwd', 'export', 'unset', 'alias', 'unalias', 'history', 'type', 'exit', 'logout', 'jobs', 'fg', 'bg', 'set', 'env_', 'read', 'test', '[', 'true', 'false', 'printf', 'source', '.', 'umask', 'wait', 'kill', 'break', 'continue', 'return', 'shift', 'help', 'local', 'pushd', 'popd', 'dirs', 'command', 'eval', ':']);
export const PACKAGED = { htop: 'htop', nmap: 'nmap', python: 'python3', jq: 'jq', cowsay: 'cowsay', sl: 'sl', ncdu: 'ncdu', tmux: 'tmux' };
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
