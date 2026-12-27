// Python 3.12 tokenizer. Tokens: { t: type, v: text, l, c, el, ec, i } with l = line (from 1) and c = column (from 0).
// Types: name, kw, num, str, fstr, op, nl, in (indent), out (dedent), end, err (a SyntaxError that the parser throws when it gets there).
export const KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
export class PySyntax extends Error { // thrown by the lexer, the parser and the compiler. kind: SyntaxError, IndentationError or TabError
  constructor(msg, l, c, el, ec, kind = 'SyntaxError') { super(msg); Object.assign(this, { l, c, el: el ?? l, ec: ec ?? c + 1, kind }); }
}
const OPS = ['**=', '//=', '>>=', '<<=', '...', '!=', '->', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '@=', '==', '<=', '>=', '//', '**', '<<', '>>', ':=', '+', '-', '*', '/', '%', '@', '&', '|', '^', '~', '<', '>', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';', '='];
const IDS = /[\p{L}\p{Nl}_]/u, IDC = /[\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}_]/u;
const CLOSE = { ')': '(', ']': '[', '}': '{' };
export class Lexer {
  constructor(src) { this.s = src; this.p = 0; this.line = 1; this.ls = 0; this.T = []; this.par = []; this.warn = []; }
  err(msg, l, c, el, ec, kind) { return new PySyntax(msg, l ?? this.line, c ?? this.p - this.ls, el, ec, kind); }
  push(t, v, l, c, extra) { const k = { t, v, l, c, el: this.line, ec: this.p - this.ls, lv: this.par.length, ...extra }; this.T.push(k); return k; }
  run() {
    const s = this.s; const ind = [0], alt = [0]; let bol = true;
    try {
      for (;;) {
        if (bol && !this.par.length) { // indentation
          bol = false; let col = 0, a = 0; const st = this.p; for (;; this.p++) { const ch = s[this.p]; if (ch === ' ') { col++; a++; } else if (ch === '\t') { col = (Math.floor(col / 8) + 1) * 8; a++; } else if (ch === '\f') { col = 0; a = 0; } else break; }
          const ch = s[this.p]; if (ch === '#' || ch === '\n' || ch === '\r' || ch === undefined || (ch === '\\' && s[this.p + 1] === '\n')) { if (ch === undefined) { /* end */ } else { if (ch === '#') while (this.p < s.length && s[this.p] !== '\n') this.p++; if (s[this.p] === '\\') { this.p++; } if (s[this.p] === '\r') this.p++; if (s[this.p] === '\n') { this.p++; this.line++; this.ls = this.p; bol = true; } if (this.p < s.length) continue; } }
          else { const top = ind.at(-1); if (col === top) { if (a !== alt.at(-1)) throw this.err('inconsistent use of tabs and spaces in indentation', this.line, this.lineEnd(), this.line, -1, 'TabError'); } else if (col > top) { if (a <= alt.at(-1)) throw this.err('inconsistent use of tabs and spaces in indentation', this.line, this.lineEnd(), this.line, -1, 'TabError'); ind.push(col); alt.push(a); this.push('in', s.slice(st, this.p), this.line, 0); } else { while (ind.length > 1 && col < ind.at(-1)) { ind.pop(); alt.pop(); this.push('out', '', this.line, this.p - this.ls); } if (col !== ind.at(-1)) throw this.err('unindent does not match any outer indentation level', this.line, this.lineEnd(), undefined, undefined, 'IndentationError'); if (a !== alt.at(-1)) throw this.err('inconsistent use of tabs and spaces in indentation', this.line, this.lineEnd(), this.line, -1, 'TabError'); } }
        }
        const ch = s[this.p];
        if (ch === undefined) break;
        if (ch === ' ' || ch === '\t' || ch === '\f' || ch === '\r') { this.p++; continue; }
        if (ch === '#') { while (this.p < s.length && s[this.p] !== '\n') this.p++; continue; }
        if (ch === '\n') { if (!this.par.length) { const last = this.T.at(-1); if (last && !['nl', 'in', 'out'].includes(last.t)) this.push('nl', '\n', this.line, this.p - this.ls); bol = true; } this.p++; this.line++; this.ls = this.p; continue; }
        if (ch === '\\') { let q = this.p + 1; if (s[q] === '\r') q++; if (s[q] === '\n') { this.p = q + 1; this.line++; this.ls = this.p; if (this.p >= s.length) throw this.err('unexpected EOF while parsing', this.line, 0); continue; } if (s[q] === undefined) throw Object.assign(this.err('unexpected EOF while parsing', this.line, this.p - this.ls), { more: true }); throw this.err('unexpected character after line continuation character', this.line, this.p - this.ls + 1); }
        this.token();
      }
      if (this.par.length) this.open = this.par.at(-1);
      const last = this.T.at(-1); if (last && !['nl', 'in', 'out'].includes(last.t)) this.push('nl', '', this.line, this.p - this.ls);
      while (ind.length > 1) { ind.pop(); this.push('out', '', this.line, 0); }
      this.push('end', '', this.line, this.p - this.ls);
    } catch (e) { if (!(e instanceof PySyntax)) throw e; this.T.push({ t: 'err', e, v: '', l: e.l, c: e.c, el: e.el, ec: e.ec, lv: this.par.length }); if (this.par.length) this.open = this.par.at(-1); }
    return this.T;
  }
  lineEnd() { const e = this.s.indexOf('\n', this.p); return (e < 0 ? this.s.length : e) - this.ls; }
  token() { // one token that is not white space
    const s = this.s, st = this.p, l = this.line, c = st - this.ls, ch = s[st]; let m;
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(s[st + 1] ?? ''))) return this.number();
    if ((m = /^([rRbBuUfF]{0,2})("""|'''|"|')/.exec(s.slice(st, st + 5))) && /^(|r|u|b|f|br|rb|fr|rf)$/i.test(m[1])) return this.string(m[1].toLowerCase(), m[2]);
    const cp = String.fromCodePoint(s.codePointAt(st));
    if (IDS.test(cp)) { this.p += cp.length; for (;;) { const k = s.codePointAt(this.p); if (k === undefined) break; const x = String.fromCodePoint(k); if (!IDC.test(x)) break; this.p += x.length; } const v = s.slice(st, this.p); return this.push(KW.has(v) ? 'kw' : 'name', v.normalize('NFKC'), l, c); }
    for (const o of OPS) if (s.startsWith(o, st)) {
      this.p += o.length; if ('([{'.includes(o)) { const k = this.push('op', o, l, c); this.par.push(k); return k; }
      if (CLOSE[o]) { const top = this.par.pop(); if (!top) throw this.err(`unmatched '${o}'`, l, c); if (top.v !== CLOSE[o]) { this.par.push(top); throw this.err(`closing parenthesis '${o}' does not match opening parenthesis '${top.v}'${top.l !== l ? ` on line ${top.l}` : ''}`, l, c); } }
      return this.push('op', o, l, c);
    }
    if (ch === '!' || ch === '?' || ch === '$' || ch === '`') { this.p++; return this.push('bad', ch, l, c); }
    const u = cp.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'); throw this.err(/[\p{Zs}\p{C}]/u.test(cp) ? `invalid non-printable character U+${u}` : `invalid character '${cp}' (U+${u})`, l, c, l, c + 1);
  }
  number() {
    const s = this.s, st = this.p, l = this.line, c = st - this.ls; let m; const bad = (msg, a = this.p) => this.err(msg, l, a - this.ls, l, a - this.ls + 1);
    if ((m = /^0([xXoObB])/.exec(s.slice(st, st + 2)))) { const [name, re] = { x: ['hexadecimal', /[0-9a-fA-F]/], o: ['octal', /[0-7]/], b: ['binary', /[01]/] }[m[1].toLowerCase()]; this.p += 2; let v = ''; while (re.test(s[this.p] ?? '') || (s[this.p] === '_' && re.test(s[this.p + 1] ?? ''))) { if (s[this.p] !== '_') v += s[this.p]; this.p++; } const x = s[this.p] ?? ''; if (/[0-9]/.test(x)) throw bad(`invalid digit '${x}' in ${name} literal`); if (!v || /[\w]/.test(x)) { if (!v || !/^(and|in|is|or|not|if|else|for)\b/.test(s.slice(this.p))) throw bad(`invalid ${name} literal`, this.p - 1); } const b = BigInt(`0${m[1].toLowerCase()}${v}`); return this.push('num', s.slice(st, this.p), l, c, { x: b <= 9007199254740991n ? Number(b) : b }); }
    m = /^(?:(\d(?:_?\d)*)?(\.(?:\d(?:_?\d)*)?)?)([eE][+-]?\d(?:_?\d)*)?/.exec(s.slice(st, st + 5000)); this.p += m[0].length; const t = m[0].replace(/_/g, ''); const nx = s[this.p] ?? '';
    if (nx === 'j' || nx === 'J') { this.p++; throw this.err('complex numbers are not part of this simulation', l, c, l, this.p - this.ls); }
    if (/[\p{L}_0-9]/u.test(nx) && !/^(and|in|is|or|not|if|else|for)\b/.test(s.slice(this.p, this.p + 6))) throw bad('invalid decimal literal', this.p - 1);
    if (m[2] !== undefined || m[3]) return this.push('num', m[0], l, c, { fl: +t });
    if (/^0\d*[1-9]/.test(t)) throw this.err('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers', l, c, l, c + /^0+/.exec(t)[0].length); const n = Number(t); return this.push('num', m[0], l, c, { x: Number.isSafeInteger(n) ? n : BigInt(t) });
  }
  string(pre, q) {
    const s = this.s, l = this.line, c = this.p - this.ls; this.p += pre.length + q.length; const raw = pre.includes('r'), f = pre.includes('f'), b = pre.includes('b');
    if (f) { const parts = this.fbody(q, raw, l, c, false); return this.push('fstr', '', l, c, { parts }); }
    const st = this.p; for (;;) { const ch = s[this.p]; if (ch === undefined || (ch === '\n' && q.length === 1)) throw this.unterminated(q, l, c, ''); if (ch === '\\') { this.p++; if (s[this.p] === '\r' && s[this.p + 1] === '\n') this.p++; if (s[this.p] === '\n') { this.line++; this.ls = this.p + 1; } this.p++; continue; } if (s.startsWith(q, this.p)) break; if (ch === '\n') { this.line++; this.ls = this.p + 1; } this.p++; }
    const body = s.slice(st, this.p); this.p += q.length; if (b && /[^\x00-\x7f]/.test(body)) throw this.err('bytes can only contain ASCII literal characters', l, c, this.line, this.p - this.ls);
    const k = { b }; k.x = raw ? body.replace(/\r\n/g, '\n') : unescape(body, b, (m, off, n) => this.err(m, l, c, this.line, this.p - this.ls), (x) => this.warn.push({ l, m: `invalid escape sequence '\\${x}'` })); return this.push('str', '', l, c, k);
  }
  unterminated(q, l, c, f) { let n = this.line; if (q.length === 3) { n = this.s.split('\n').length - (this.s.endsWith('\n') ? 1 : 0); if (n < l) n = l; const e = this.err(`unterminated triple-quoted ${f}string literal (detected at line ${n})`, l, c); e.more = true; return e; } return this.err(`unterminated ${f}string literal (detected at line ${this.line})`, l, c); }
  // the inside of an f-string, up to the closing quote (or up to } in a format specification). Returns [text | { toks, conv, spec, eq }]
  fbody(q, raw, l, c, spec) {
    const s = this.s, out = []; let t = ''; const flush = () => { if (t) out.push(raw ? t : unescape(t, false, (m) => this.err(m, l, c, this.line, this.p - this.ls), (x) => this.warn.push({ l, m: `invalid escape sequence '\\${x}'` }))); t = ''; };
    for (;;) {
      const ch = s[this.p]; if (ch === undefined || (ch === '\n' && (q.length === 1 || (spec && q.length === 1)))) { if (spec) throw this.err("f-string: expecting '}'", this.line, this.p - this.ls - 1); throw this.unterminated(q, l, c, 'f-'); }
      if (s.startsWith(q, this.p)) { if (spec) throw this.err("f-string: expecting '}'"); this.p += q.length; flush(); return out; }
      if (ch === '\\' && !(raw && s[this.p + 1] !== q[0])) { if (!raw && s[this.p + 1] === 'N' && s[this.p + 2] === '{') { const e = s.indexOf('}', this.p); if (e > 0) { t += s.slice(this.p, e + 1); this.p = e + 1; continue; } } if ('{}'.includes(s[this.p + 1] ?? ' ')) { t += '\\'; this.p++; if (!raw) { t += '\\'; } continue; } t += ch; this.p++; if (s[this.p] === '\n') { this.line++; this.ls = this.p + 1; } t += s[this.p] ?? ''; this.p++; continue; }
      if (ch === '{') { if (s[this.p + 1] === '{' && !spec) { t += '{'; this.p += 2; continue; } flush(); out.push(this.field(q, raw, l, c)); continue; }
      if (ch === '}') { if (spec) { flush(); return out; } if (s[this.p + 1] === '}') { t += '}'; this.p += 2; continue; } throw this.err("f-string: single '}' is not allowed"); }
      if (ch === '\n') { this.line++; this.ls = this.p + 1; } t += ch; this.p++;
    }
  }
  field(q, raw, l, c) {
    const s = this.s; const T = this.T, par = this.par; const l0 = this.line, c0 = this.p - this.ls; this.p++; const st = this.p; this.T = []; this.par = []; let conv = null, spec = null, eq = null; const tl = this.line, tc = this.p - this.ls;
    try {
      for (;;) {
        const ch = s[this.p]; if (ch === undefined || (ch === '\n' && q.length === 1 && !this.par.length)) throw this.err("'{' was never closed", l0, c0);
        if (ch === '\n') { this.p++; this.line++; this.ls = this.p; continue; } if (/\s/.test(ch)) { this.p++; continue; } if (ch === '#') throw this.err("f-string expression part cannot include '#'"); if (ch === '\\') throw this.err('unexpected character after line continuation character', this.line, this.p - this.ls + 1);
        if (!this.par.length) {
          if (s.startsWith(q, this.p) && this.T.length) throw this.err("f-string: expecting '}'"); if (s.startsWith(q, this.p) && q.length === 1 && s.slice(this.p + 1).split('\n')[0].indexOf(q) < 0) throw this.err("f-string: expecting '}'"); if (ch === '}') { if (!this.T.length) throw this.err("f-string: valid expression required before '}'"); break; }
          if (ch === '!' && s[this.p + 1] !== '=') { if (!this.T.length) throw this.err("f-string: valid expression required before '!'"); break; } if (ch === ':') { if (!this.T.length) throw this.err("f-string: valid expression required before ':'"); break; }
          if (ch === '=' && s[this.p + 1] !== '=' && /^=\s*[}!:]/.test(s.slice(this.p, this.p + 40))) { this.p++; while (/\s/.test(s[this.p])) this.p++; eq = s.slice(st, this.p); break; }
        }
        this.token();
      }
      const toks = this.T; toks.push({ t: 'end', v: '', l: this.line, c: this.p - this.ls, el: this.line, ec: this.p - this.ls, fs: s[this.p] });
      if (s[this.p] === '!') { this.p++; const k = /^\w*/.exec(s.slice(this.p, this.p + 9))[0]; if (!k) throw this.err("f-string: missing conversion character"); this.p += k.length; if (!/^[rsa]$/.test(k)) throw this.err(`f-string: invalid conversion character '${k}': expected 's', 'r', or 'a'`, this.line, this.p - this.ls - k.length, this.line, this.p - this.ls); conv = k; while (s[this.p] === ' ') this.p++; }
      if (s[this.p] === ':') { this.p++; spec = this.fbody(q, raw, l, c, true); } if (s[this.p] !== '}') throw this.err("f-string: expecting '}'"); this.p++; return { toks, conv, spec, eq, l: l0, c: c0, el: this.line, ec: this.p - this.ls };
    } finally { this.T = T; this.par = par; void tl; void tc; }
  }
}
const ESC = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', a: '\x07', b: '\b', f: '\f', v: '\v', '\n': '' };
const NAMES = { 'SNAKE': 0x1f40d, 'BULLET': 0x2022, 'CHECK MARK': 0x2713, 'EURO SIGN': 0x20ac, 'NO-BREAK SPACE': 0xa0, 'ZERO WIDTH SPACE': 0x200b, 'EM DASH': 0x2014, 'DEGREE SIGN': 0xb0, 'GREEK SMALL LETTER ALPHA': 0x3b1 };
export function unescape(t, bytes, err, warn) {
  if (!t.includes('\\')) return t.replace(/\r\n/g, '\n'); t = t.replace(/\r\n/g, '\n'); let o = '';
  for (let i = 0; i < t.length; i++) { const ch = t[i]; if (ch !== '\\') { o += ch; continue; } const e = t[++i]; if (ESC[e] !== undefined) { o += ESC[e]; continue; } let m;
    if ((m = /^[0-7]{1,3}/.exec(t.slice(i, i + 3)))) { o += String.fromCharCode(parseInt(m[0], 8) & (bytes ? 255 : 511)); i += m[0].length - 1; continue; }
    if (e === 'x') { m = /^[0-9a-fA-F]{2}/.exec(t.slice(i + 1, i + 3)); if (!m) { const n = /^[0-9a-fA-F]*/.exec(t.slice(i + 1, i + 3))[0].length; throw err(bytes ? `(value error) invalid \\x escape at position ${i - 1}` : `(unicode error) 'unicodeescape' codec can't decode bytes in position ${i - 1}-${i + n}: truncated \\xXX escape`); } o += String.fromCharCode(parseInt(m[0], 16)); i += 2; continue; }
    if (!bytes && (e === 'u' || e === 'U')) { const w = e === 'u' ? 4 : 8; m = new RegExp(`^[0-9a-fA-F]{${w}}`).exec(t.slice(i + 1)); if (!m || parseInt(m[0], 16) > 0x10ffff) { const n = /^[0-9a-fA-F]*/.exec(t.slice(i + 1, i + 1 + w))[0].length; throw err(`(unicode error) 'unicodeescape' codec can't decode bytes in position ${i - 1}-${i + n}: ${m ? 'illegal Unicode character' : `truncated \\${e}${'X'.repeat(w)} escape`}`); } o += String.fromCodePoint(parseInt(m[0], 16)); i += w; continue; }
    if (!bytes && e === 'N') { m = /^\{([^}]*)\}/.exec(t.slice(i + 1)); const k = m && NAMES[m[1].toUpperCase()]; if (!k) throw err(`(unicode error) 'unicodeescape' codec can't decode bytes in position ${i - 1}-${i + (m?.[0].length ?? 0)}: ${m ? 'unknown Unicode character name' : 'malformed \\N character escape'}`); o += String.fromCodePoint(k); i += m[0].length; continue; }
    if (warn && e !== undefined) { warn(e); warn = null; } o += '\\' + (e ?? '');
  } return o;
}
