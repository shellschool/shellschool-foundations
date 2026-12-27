// Page scripts run for real, inside a frame without network. Two things must be changed in their text first:
//   location   cannot be replaced from outside, so every use of it becomes __loc, our own object
//   loops      get a guard, so that an endless loop stops with an error instead of freezing the lab
// A small tokenizer, so that strings, comments, regular expressions and property names stay as they are. Runs in node.
const KEY = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'instanceof', 'else', 'do', 'yield', 'await']);
export function tokens(src) {
  const T = []; let i = 0; const n = src.length; let prev = null; const push = (k, a, b) => { const t = { k, a, b, v: src.slice(a, b) }; T.push(t); if (k !== 'ws') prev = t; }; const stack = [];
  const template = (s) => { let j = s; while (j < n) { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '`') return [j + 1, false]; if (src[j] === '$' && src[j + 1] === '{') return [j + 2, true]; j++; } return [n, false]; };
  while (i < n) {
    const c = src[i]; if (/\s/.test(c)) { let j = i + 1; while (j < n && /\s/.test(src[j])) j++; push('ws', i, j); i = j; continue; }
    if (c === '/' && src[i + 1] === '/') { let j = src.indexOf('\n', i); if (j < 0) j = n; push('ws', i, j); i = j; continue; } if (c === '/' && src[i + 1] === '*') { let j = src.indexOf('*/', i + 2); j = j < 0 ? n : j + 2; push('ws', i, j); i = j; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1; push('str', i, Math.min(n, j + 1)); i = Math.min(n, j + 1); continue; }
    if (c === '`') { const [j, open] = template(i + 1); push('str', i, j); if (open) { stack.push('t'); prev = { k: 'op', v: '{' }; } i = j; continue; }
    if (/[A-Za-z_$\u0080-\uffff]/.test(c)) { let j = i + 1; while (j < n && /[\w$\u0080-\uffff]/.test(src[j])) j++; push('id', i, j); i = j; continue; } if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1] ?? ''))) { let j = i + 1; while (j < n && /[\w.]/.test(src[j])) j++; push('num', i, j); i = j; continue; }
    if (c === '/' && (!prev || (prev.k === 'op' && !/^[)\]}]$/.test(prev.v)) || (prev.k === 'id' && KEY.has(prev.v)))) { let j = i + 1, cl = false; while (j < n && src[j] !== '\n') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') cl = true; else if (src[j] === ']') cl = false; else if (src[j] === '/' && !cl) break; j++; } if (src[j] === '/') { j++; while (j < n && /[a-z]/i.test(src[j])) j++; push('re', i, j); i = j; continue; } }
    if (c === '{') stack.push('{'); if (c === '}' && stack.pop() === 't') { const [j, open] = template(i + 1); push('str', i, j); if (open) { stack.push('t'); prev = { k: 'op', v: '{' }; } i = j; continue; } if (src.startsWith('?.', i) && !/\d/.test(src[i + 2] ?? '')) { push('op', i, i + 2); i += 2; continue; } if (src.startsWith('...', i)) { push('op', i, i + 3); i += 3; continue; } push('op', i, i + 1); i++;
  } return T;
}
export function rewrite(src, { guard = true } = {}) {
  const T = tokens(String(src)); const real = T.filter((t) => t.k !== 'ws'); const OBJ = new Set(['window', 'document', 'self', 'globalThis', 'top', 'parent', 'frames']);
  real.forEach((t, i) => { const p = real[i - 1], x = real[i + 1]; if (t.k === 'id' && t.v === 'location') { const dot = p && (p.v === '.' || p.v === '?.'); if (dot ? OBJ.has(real[i - 2]?.v) && !['.', '?.'].includes(real[i - 3]?.v) : !(x?.v === ':' && p && (p.v === '{' || p.v === ',')) && !(p && ['let', 'const', 'var', 'function'].includes(p.v))) t.out = '__loc'; }
    if (!guard || t.k !== 'id' || (p && (p.v === '.' || p.v === '?.')) || x?.v === ':') return; if (t.v === 'do' && x?.v === '{') { x.out = '{__g();'; return; } if ((t.v === 'while' || t.v === 'for') && (x?.v === '(' || (t.v === 'for' && x?.v === 'await'))) { let j = i + (x.v === 'await' ? 2 : 1), d = 0; for (; j < real.length; j++) { if (real[j].v === '(' && real[j].k === 'op') d++; else if (real[j].v === ')' && real[j].k === 'op' && --d === 0) break; } const b = real[j + 1]; if (b?.v === '{' && b.k === 'op') b.out = '{__g();'; else if (t.v === 'while' && real[j] && j > i + 1) { real[i + 1].out = '(__g(),('; real[j].out = '))'; } } });
  return T.map((t) => t.out ?? t.v).join('');
}
