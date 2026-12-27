// A small YAML reader and writer for the simulators (compose files, Kubernetes manifests, cloud plans).
// It understands what people write in such files: maps, lists, quotes, | and > blocks, [flow] and {flow} style, comments, anchors, <<, several documents.
//   parseAll(text) -> [doc, ...]   parse(text) -> the first one   both throw YamlErr with .line and a message like the real tools
//   dump(value) -> text            lineOf(text, ['services', 'web', 'ports']) -> line number of that key
export class YamlErr extends Error { constructor(line, msg) { super(`line ${line}: ${msg}`); this.line = line; this.why = msg; } }
const KEY = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s#&*!|>'"%@`{[\]},?-][^#]*?|[?-](?=\S)[^#]*?|<<)\s*:(?=\s|$)/;
const ESC = { n: '\n', t: '\t', r: '\r', 0: '\0', '"': '"', '\\': '\\', '/': '/', ' ': ' ', e: '\x1b', a: '\x07', b: '\b' };
export function scalar(s) {
  if (s === '' || s === '~' || /^(null|Null|NULL)$/.test(s)) return null; if (/^(true|True|TRUE)$/.test(s)) return true; if (/^(false|False|FALSE)$/.test(s)) return false;
  if (/^[-+]?\d+$/.test(s) && !/^[-+]?0\d/.test(s)) { const n = Number(s); return Number.isSafeInteger(n) ? n : s; } if (/^0o[0-7]+$/.test(s)) return parseInt(s.slice(2), 8); if (/^0x[\da-fA-F]+$/.test(s)) return parseInt(s, 16);
  if (/^[-+]?(\.\d+|\d+(\.\d*)?)([eE][-+]?\d+)?$/.test(s) && !/^[-+]?0\d/.test(s)) return Number(s); return s;
}
function strip(t) { // cut a comment, but not inside quotes
  let q = null; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '\\' && q === '"') i++; else if (c === q) q = null; } else if ((c === '"' || c === "'") && (i === 0 || /[\s[{,:-]/.test(t[i - 1]))) q = c; else if (c === '#' && (i === 0 || /\s/.test(t[i - 1]))) return t.slice(0, i); } return t;
}
class Reader {
  constructor(raw, from) { this.raw = raw; this.from = from; this.i = 0; this.anchors = {}; this.L = []; raw.forEach((r, k) => { const m = /^( *)(\t?)/.exec(r); const text = strip(r.slice(m[1].length)).trimEnd(); if (!text.trim()) return; this.L.push({ n: k, ind: m[1].length, text: m[2] ? '\t' + text.trimStart() : text }); }); }
  err(n, msg) { throw new YamlErr(this.from + n + 1, msg); }
  get at() { return this.L[this.i]; }
  doc() { if (!this.L.length) return null; const v = this.node(0); if (this.at) this.err(this.at.n, KEY.test(this.at.text) || typeof v === 'object' ? 'did not find expected key' : 'could not find expected document start'); return v; }
  node(min) {
    const l = this.at; if (!l || l.ind < min) return null; if (l.text[0] === '\t') this.err(l.n, 'found character that cannot start any token'); if (/^-(\s|$)/.test(l.text)) return this.seq(l.ind); if (KEY.test(l.text)) return this.map(l.ind);
    this.i++; return this.value(l.text, l, l.ind - 1);
  }
  seq(ind) {
    const out = []; for (let l; (l = this.at) && l.ind === ind && /^-(\s|$)/.test(l.text);) { const rest = l.text.slice(1); const sp = rest.length - rest.trimStart().length; const t = rest.trimStart(); if (!t) { this.i++; out.push(this.at && this.at.ind > ind ? this.node(ind + 1) : null); continue; }
      if (/^-(\s|$)/.test(t) || KEY.test(t)) { this.L[this.i] = { n: l.n, ind: ind + 1 + sp, text: t }; out.push(this.node(ind + 1)); } else { this.i++; out.push(this.value(t, l, ind)); } }
    if (this.at && this.at.ind > ind) this.err(this.at.n, "did not find expected '-' indicator"); return out;
  }
  map(ind) {
    const out = {}, where = {}; for (let l; (l = this.at) && l.ind === ind;) { if (l.text[0] === '\t') this.err(l.n, 'found character that cannot start any token'); if (/^-(\s|$)/.test(l.text)) this.err(l.n, 'did not find expected key'); const m = KEY.exec(l.text); if (!m) this.err(l.n, "could not find expected ':'"); let k = m[1]; if (/^["']/.test(k)) k = this.flow(k, l.n); k = String(k); if (Object.hasOwn(where, k)) this.err(l.n, `mapping key "${k}" already defined at line ${this.from + where[k] + 1}`); where[k] = l.n; const t = l.text.slice(m[0].length).trim(); this.i++;
      let v; if (!t) v = this.below(ind); else v = this.value(t, l, ind);
      if (k === '<<' && v && typeof v === 'object') { for (const o of [].concat(v)) for (const [a, b] of Object.entries(o)) if (!Object.hasOwn(out, a)) out[a] = b; } else Object.defineProperty(out, k, { value: v, enumerable: true, writable: true, configurable: true }); }
    if (this.at && this.at.ind > ind) this.err(this.at.n, 'did not find expected key'); return out;
  }
  below(ind) { const x = this.at; if (!x || x.ind < ind) return null; if (x.ind === ind) return /^-(\s|$)/.test(x.text) ? this.seq(ind) : null; return this.node(ind + 1); }
  value(t, l, ind) {
    let m; if ((m = /^&([\w-]+)\s*(.*)$/s.exec(t))) { const v = m[2] ? this.value(m[2], l, ind) : this.below(ind); this.anchors[m[1]] = v; return v; } if ((m = /^\*([\w-]+)$/.exec(t))) { if (!Object.hasOwn(this.anchors, m[1])) this.err(l.n, `unknown anchor '${m[1]}' referenced`); return structuredClone(this.anchors[m[1]]); }
    if ((m = /^!!(\w+)\s+(.*)$/s.exec(t))) { const v = this.value(m[2], l, ind); return m[1] === 'str' ? String(v ?? '') : v; }
    if ((m = /^([|>])([+-]?)(\d?)([+-]?)$/.exec(t))) return this.block(m[1], m[2] || m[4], +m[3], l, ind); if (/^[@`%]/.test(t)) this.err(l.n, 'found character that cannot start any token');
    if (/^["'[{]/.test(t)) { let s = t; while (!this.closed(s)) { const x = this.at; if (!x) this.err(l.n, /^["']/.test(t) ? 'found unexpected end of stream' : `did not find expected ',' or '${t[0] === '[' ? ']' : '}'}'`); s += (/^["']/.test(t) ? ' ' : '\n') + x.text.trim(); this.i++; } return this.flow(s, l.n); }
    if (/:(\s|$)/.test(t)) this.err(l.n, 'mapping values are not allowed in this context'); let s = t; while (this.at && this.at.ind > ind) { const x = this.at; if (KEY.test(x.text) || /:\s/.test(x.text)) this.err(x.n, 'mapping values are not allowed in this context'); s += ' ' + x.text.trim(); this.i++; } return scalar(s);
  }
  block(kind, chomp, give, l, ind) { // | keeps line ends, > folds them
    const R = []; let k = l.n + 1, w = give ? Math.max(0, ind) + give : 0; for (; k < this.raw.length; k++) { const r = this.raw[k]; if (!r.trim()) { R.push(r.slice(w)); continue; } const d = r.length - r.trimStart().length; if (d <= ind) break; if (!w) w = d; if (d < w) break; R.push(r.slice(w)); } while (this.at && this.at.n < k) this.i++;
    let tail = 0; while (R.length && !R.at(-1).trim()) { R.pop(); tail++; } let s = kind === '|' ? R.join('\n') : R.reduce((a, x, i) => (i === 0 ? x : x === '' ? a + '\n' : /^\s/.test(x) || /^\s/.test(R[i - 1]) || R[i - 1] === '' ? a + (R[i - 1] === '' && !/^\s/.test(x) ? '' : '\n') + x : a + ' ' + x), ''); if (chomp !== '-' && R.length) s += '\n'; if (chomp === '+') s += '\n'.repeat(tail); return s;
  }
  closed(s) { let q = null, d = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\' && q === '"') i++; else if (c === q) { if (q === "'" && s[i + 1] === "'") i++; else q = null; } } else if ((c === '"' || c === "'") && (i === 0 || /[\s[{,:]/.test(s[i - 1]))) q = c; else if (c === '[' || c === '{') d++; else if (c === ']' || c === '}') d--; } return !q && d <= 0; }
  flow(s, n) {
    let i = 0; const E = (m) => this.err(n, m); const ws = () => { while (/\s/.test(s[i] ?? '')) i++; };
    const val = (inside) => { ws(); const c = s[i]; if (c === '"' || c === "'") return str(c); if (c === '[') { i++; const a = []; for (;;) { ws(); if (i >= s.length) E("did not find expected ',' or ']'"); if (s[i] === ']') { i++; return a; } const v = val(true); ws(); if (s[i] === ':' && /\s/.test(s[i + 1] ?? ' ')) { i++; a.push({ [v]: val(true) }); ws(); } else a.push(v); if (s[i] === ',') i++; else if (s[i] !== ']') E("did not find expected ',' or ']'"); } }
      if (c === '{') { i++; const o = {}; for (;;) { ws(); if (i >= s.length) E("did not find expected ',' or '}'"); if (s[i] === '}') { i++; return o; } const k = val(true); ws(); let v = null; if (s[i] === ':') { i++; ws(); v = /[,}]/.test(s[i] ?? '') ? null : val(true); ws(); } Object.defineProperty(o, String(k), { value: v, enumerable: true, writable: true, configurable: true }); if (s[i] === ',') i++; else if (s[i] !== '}') E("did not find expected ',' or '}'"); } }
      const st = i; while (i < s.length && !(inside && (/[,[\]{}]/.test(s[i]) || (s[i] === ':' && /[\s,}\]]/.test(s[i + 1] ?? ' '))))) i++; const t = s.slice(st, i).trim(); if (!t && inside) E('did not find expected node content'); if (t[0] === '*') return structuredClone(this.anchors[t.slice(1)] ?? E(`unknown anchor '${t.slice(1)}' referenced`)); return scalar(t); };
    const str = (q) => { i++; let o = ''; for (;;) { if (i >= s.length) E('found unexpected end of stream'); const c = s[i++]; if (q === '"' && c === '\\') { const x = s[i++]; if (x === 'x' || x === 'u') { const w = x === 'x' ? 2 : 4; o += String.fromCharCode(parseInt(s.slice(i, i + w), 16) || 0); i += w; } else if (ESC[x] !== undefined) o += ESC[x]; else E('found unknown escape character'); } else if (c === q) { if (q === "'" && s[i] === "'") { o += "'"; i++; } else return o; } else o += c; } };
    const v = val(false); ws(); if (i < s.length) E(/^["']/.test(s) ? 'did not find expected key' : "did not find expected <document start>"); return v;
  }
}
export function parseAll(text) { const L = String(text).replace(/\r/g, '').replace(/^\ufeff/, '').split('\n'); const out = []; let a = 0; const cut = (b) => { const part = L.slice(a, b); if (part.some((x) => strip(x).trim())) out.push(new Reader(part, a).doc()); a = b + 1; }; L.forEach((x, k) => { if (/^(---|\.\.\.)(\s|$)/.test(x)) { cut(k); if (/^---\s+\S/.test(x) && !/^---\s+#/.test(x)) { L[k] = x.slice(4); a = k; } } }); cut(L.length); return out; }
export const parse = (t) => parseAll(t)[0] ?? null;
const plain = (s) => s !== '' && typeof scalar(s) === 'string' && !/^[\s\-?:,[\]{}#&*!|>'"%@`]|: |:$| #|\s$|\n|^(yes|no|on|off|y|n)$/i.test(s);
const q = (v) => (v === null || v === undefined ? 'null' : typeof v !== 'string' ? String(v) : plain(v) ? v : JSON.stringify(v));
export function dump(v, ind = 0) { // block style, the way kubectl and compose print it
  const p = '  '.repeat(ind); const nest = (x) => x && typeof x === 'object' && Object.keys(x).length; const empty = (x) => (Array.isArray(x) ? '[]' : '{}');
  if (Array.isArray(v)) return v.map((x) => (nest(x) ? `${p}- ${dump(x, ind + 1).slice(p.length + 2)}` : `${p}- ${x && typeof x === 'object' ? empty(x) : q(x)}\n`)).join('');
  if (v && typeof v === 'object') return Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => (nest(x) ? `${p}${q(k)}:\n${dump(x, Array.isArray(x) ? ind : ind + 1)}` : typeof x === 'string' && /\n/.test(x) && !/^\s/.test(x) ? `${p}${q(k)}: |${x.endsWith('\n') ? '' : '-'}\n${x.replace(/\n$/, '').split('\n').map((l) => (l ? p + '  ' + l : '')).join('\n')}\n` : `${p}${q(k)}: ${x && typeof x === 'object' ? empty(x) : q(x)}\n`)).join(''); return p + q(v) + '\n';
}
export function lineOf(text, path) { const L = text.split('\n'); let at = -1, ind = -1; for (const k of path) { const e = String(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const re = new RegExp(`^( *)(?:- )?["']?${e}["']?\\s*:`); let f = -1; for (let i = at + 1; i < L.length; i++) { const m = re.exec(L[i]); if (m && m[1].length > ind) { f = i; ind = m[1].length; break; } } if (f < 0) break; at = f; } return at + 1 || 1; }
