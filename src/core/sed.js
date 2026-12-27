// sed, as GNU sed behaves: all commands, all kinds of addresses, hold space, labels.
import { parseRe, Re, ReError } from './regex.js'; 
export class SedError extends Error { constructor(m, code = 1) { super(m); this.code = code; } }
export function parseSed(src, ext) {
  let i = 0; const bad = (m) => { throw new SedError(`sed: -e expression #1, char ${i}: ${m}`); }; const ws = () => { while (/[ \t]/.test(src[i] ?? '')) i++; }; const labels = {}, C = [], st = [];
  const until = (d, cls) => { let s = '', b = false; for (;;) { if (i >= src.length) return null; const c = src[i]; if (c === '\\') { const n = src[i + 1]; if (n === d && !b) { s += d === '|' || d === '+' || d === '?' ? (cls === 'E' ? '\\' + d : d) : /[.*[\]^$(){}/\\]/.test(d) && d !== '/' ? '\\' + d : d; i += 2; continue; } if (n === '\n') { s += '\n'; i += 2; continue; } s += c + (n ?? ''); i += 2; continue; } if (cls) { if (b) { if (c === ']') b = false; } else if (c === '[') { b = true; if (src[i + 1] === '^') { s += c; i++; s += src[i]; i++; if (src[i] === ']') { s += ']'; i++; } continue; } if (src[i + 1] === ']') { s += '[]'; i += 2; continue; } } } if (c === d && !b) { i++; return s; } if (c === '\n' && cls) return null; s += c; i++; } };
  let last = null; const mkre = (s, fl) => { if (s === '') return { get re() { return last ?? bad('no previous regular expression'); }, empty: true }; let r; try { const m = /[mM]/.test(fl); r = new Re(parseRe(s, { flavour: ext ? 'ere' : 'bre', tool: 'sed', dotnl: !m }), { i: /[iI]/.test(fl), m, flags: 'g' }); } catch (e) { if (!(e instanceof ReError)) throw e; bad(e.message); } last = r; return { re: r }; };
  const addr = () => { const c = src[i]; if (/\d/.test(c ?? '')) { const n = +/^\d+/.exec(src.slice(i))[0]; i += String(n).length; while (/\d/.test(src[i] ?? '')) i++; if (src[i] === '~') { i++; const s = +(/^\d*/.exec(src.slice(i))[0] || 0); i += String(s).length; return { f: n, s }; } return { n }; } if (c === '$') { i++; return { last: true }; } if (c === '/' || c === '\\') { let d = '/'; i++; if (c === '\\') d = src[i++]; const s = until(d, ext ? 'E' : true); if (s === null) bad('unterminated address regex'); let fl = ''; while (/[IM]/.test(src[i] ?? '')) fl += src[i++]; return { re: mkre(s, fl) }; } return null; };
  const text = () => { ws(); if (src[i] === '\\') { i++; if (i >= src.length) return null; const k = i; ws(); if (src[i] === '\n') i++; else i = k; } else if (i >= src.length) bad('expected \\ after `a\', `c\' or `i\''); let s = ''; while (i < src.length) { if (src[i] === '\\') { i++; const hx = /^x[0-9a-fA-F]{1,2}/.exec(src.slice(i, i + 3)); if (hx) { s += String.fromCharCode(parseInt(hx[0].slice(1), 16)); i += hx[0].length; continue; } if (i < src.length) s += { t: '\t', n: '\n', f: '\f', v: '\v', a: '\x07' }[src[i]] ?? src[i]; i++; continue; } if (src[i] === '\n') break; s += src[i++]; } return s; }; const word = () => { ws(); let s = ''; while (i < src.length && !/[\s;}]/.test(src[i])) s += src[i++]; return s; }; const fname = () => { ws(); let s = ''; while (i < src.length && src[i] !== '\n') s += src[i++]; if (!s) bad('missing filename in r/R/w/W commands'); return s; };
  for (;;) { while (/[\s;]/.test(src[i] ?? '')) i++; if (i >= src.length) break; if (src[i] === '#') { while (i < src.length && src[i] !== '\n') i++; continue; } const c = { a: addr() }; if (c.a) { ws(); if (src[i] === ',') { i++; ws(); if (src[i] === '+' || src[i] === '~') { const k = src[i++]; const n = +(/^\d+/.exec(src.slice(i))?.[0] ?? bad('expected number')); i += String(n).length; c.b = k === '+' ? { plus: n } : { mult: n }; } else { c.b = addr(); if (!c.b) { i++; bad('unexpected `,\''); } } } ws(); } if (c.a?.n === 0 && !(c.b?.re)) { i++; bad('invalid usage of line address 0'); } while (src[i] === '!') { c.not = true; i++; ws(); } const k = src[i++]; if (k === undefined) bad('missing command'); c.k = k;
    switch (k) { case '{': st.push(c); C.push(c); continue; case '}': { if (c.a) bad('} doesn\'t want any addresses'); const o = st.pop(); if (!o) bad('unexpected `}\''); o.end = C.length; continue; } case ':': { if (c.a) bad(': doesn\'t want any addresses'); ws(); let s = ''; while (i < src.length && !/[\s;]/.test(src[i])) s += src[i++]; if (!s) bad('":" lacks a label'); labels[s] = C.length; continue; } case 's': { const d = src[i++]; if (!d || d === '\n' || d === '\\') bad('unterminated `s\' command'); const p = until(d, ext ? 'E' : true); if (p === null) bad('unterminated `s\' command'); const r = until(d, false); if (r === null) bad('unterminated `s\' command'); let f = ''; while (/[gpiImMe\d]/.test(src[i] ?? '')) { if (/\d/.test(src[i])) { const n = /^\d+/.exec(src.slice(i))[0]; i += n.length; if (/\d/.test(f)) bad('multiple number options to `s\' command'); if (!+n) bad('number option to `s\' command may not be zero'); f += n; continue; } const k = src[i++]; if (/[gp]/.test(k) && f.includes(k)) bad(`multiple \`${k}' options to \`s' command`); f += k; } if (src[i] === 'w') { i++; c.w = fname(); } if (src[i] && !/[\s;}#]/.test(src[i])) { i++; bad('unknown option to `s\''); } c.re = mkre(p, f); const g = c.re.empty ? 9 : c.re.re.p.groups; const m = /\\(\d)/g; for (const x of r.replace(/\\\\/g, '').matchAll(m)) if (+x[1] > g) bad(`invalid reference \\${x[1]} on \`s' command's RHS`); c.to = r; c.g = f.includes('g'); c.p = f.includes('p'); c.nth = +(/\d+/.exec(f)?.[0] ?? 1); break; }
      case 'y': { const d = src[i++]; const a = until(d, false), b = until(d, false); if (a === null || b === null) bad('unterminated `y\' command'); const u = (t) => [...t.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\\\/g, '\\')]; const A = u(a), B = u(b); if (A.length !== B.length) bad('strings for `y\' command are different lengths'); c.map = Object.fromEntries(A.map((x, j) => [x, B[j]])); break; } case 'a': case 'i': case 'c': if (i >= src.length) bad('expected \\ after `a\', `c\' or `i\''); c.t = text(); break; case 'b': case 't': case 'T': c.to = word(); break; case 'r': case 'R': case 'w': case 'W': c.f = fname(); break; case 'q': case 'Q': ws(); c.code = +(/^\d*/.exec(src.slice(i))[0] || 0); while (/\d/.test(src[i] ?? '')) i++; break; case 'l': case 'L': ws(); while (/\d/.test(src[i] ?? '')) i++; break; case '=': case 'd': case 'D': case 'g': case 'G': case 'h': case 'H': case 'n': case 'N': case 'p': case 'P': case 'x': case 'z': case 'F': break; default: bad(`unknown command: \`${k}'`); }
    ws(); if (src[i] && !/[;\n}#]/.test(src[i])) { i++; bad('extra characters after command'); } C.push(c); }
  if (st.length) { i = 0; bad('unmatched `{\''); } for (const c of C) if ('btT'.includes(c.k) && c.to) { if (!(c.to in labels)) throw new SedError(`sed: can't find label for jump to \`${c.to}'`, 4); c.j = labels[c.to]; } else if ('btT'.includes(c.k)) c.j = C.length; return C;
}
const repl = (t, m) => { let o = '', up = '', one = ''; const put = (x) => { if (!x) return; if (up === 'U') x = x.toUpperCase(); else if (up === 'L') x = x.toLowerCase(); if (one) { x = (one === 'u' ? x[0].toUpperCase() : x[0].toLowerCase()) + x.slice(1); one = ''; } o += x; }; for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '&') put(m[0]); else if (c === '\\') { const n = t[++i]; if (/\d/.test(n)) put(m[+n]); else if (n === 'n') o += '\n'; else if (n === 't') o += '\t'; else if (n === 'U' || n === 'L') up = n; else if (n === 'E') { up = ''; } else if (n === 'u' || n === 'l') one = n; else put(n ?? '\\'); } else put(c); } return o; };
const LIMIT = 6e6;
export function runSed(C, files, { quiet, sep = '\n', read, write, stdoutName = '-' }) { // files: [{name, text}] ; returns { out, code }
  const out = []; let size = 0, missing = false, code = 0, steps = 0; const too = (w) => { throw new SedError(`sed: the lab stopped this program: ${w}`, 4); }; const t0 = Date.now();
  const raw = (t) => { if (missing) { out.push(sep); missing = false; } out.push(t); if ((size += t.length) > LIMIT) too('too much output'); }; const put = (t, nl = true) => { raw(nl ? t + sep : t); missing = !nl; };
  const L = []; for (const f of files) { const a = f.text.split(sep); const nonl = a.at(-1) !== ''; if (!nonl) a.pop(); a.forEach((t, i) => L.push({ t, f: f.name, nl: !(nonl && i === a.length - 1) })); }
  let ps = '', pn = true, hs = '', hn = true, n = 0, k = 0, app = []; const on = new Map(), files2 = {}, rl = {}, used = new Set(); const more = () => k < L.length; const take = () => { const l = L[k++]; n++; pn = l.nl; return l.t; }; const flush = () => { for (const a of app) raw(a); app = []; }; const auto = () => { if (!quiet) put(ps, pn); };
  const hit = (a) => { if (a.n !== undefined) return a.n === n; if (a.last) return !more(); if (a.f !== undefined) return a.s ? n >= a.f && (n - a.f) % a.s === 0 : n === a.f; const re = a.re.re; re.lastIndex = 0; return re.test(ps); }; const wr = (f, t) => { if (f === '/dev/stdout') raw(t); else (files2[f] ??= []).push(t); };
  const begin = (c) => { const b = c.b; if (b.plus !== undefined) { if (b.plus) on.set(c, { to: n + b.plus }); } else if (b.mult !== undefined) { const t = b.mult ? Math.ceil(n / b.mult) * b.mult : n; if (t > n) on.set(c, { to: t }); } else if (b.n !== undefined) { if (b.n > n) on.set(c, b); } else if (!(b.last && !more())) on.set(c, b); return true; };
  const sel = (c) => { if (!c.a) return true; if (!c.b) return hit(c.a); const s = on.get(c); if (s) { if (s.n !== undefined && n > s.n) { on.delete(c); return hit(c.a) ? begin(c) : false; } if (s.n !== undefined ? n >= s.n : s.to !== undefined ? n >= s.to : hit(s)) on.delete(c); return true; } if (c.a.n === 0 && !used.has(c)) { used.add(c); if (!hit(c.b)) on.set(c, c.b); return true; } return hit(c.a) ? begin(c) : false; };
  const subst = (c) => { const re = c.re.re; let o = '', a = 0, j = 0, did = false, from = 0, prev = -1; for (let m; from <= ps.length;) { re.lastIndex = from; m = re.exec(ps); if (!m) break; const e = m.index + m[0].length; if (!m[0].length && m.index === prev) { from = m.index + 1; continue; } j++; if (c.g ? j >= c.nth : j === c.nth) { did = true; o += ps.slice(a, m.index) + repl(c.to, m); a = e; if (o.length > 2e6) too('a line is too long'); if (!c.g) break; } prev = e; from = m[0].length ? e : e + 1; } if (did) ps = o + ps.slice(a); return did; };
  const end = () => { for (const [f, X] of Object.entries(files2)) write?.(f, X.join('')); return { out: out.join(''), code }; }; let keep = false;
  main: while (keep || more()) {
    if (!keep) ps = take(); keep = false; let t = false;
    for (let pc = 0; pc < C.length; pc++) {
      if (++steps > 3e6 || ((steps & 4095) === 0 && Date.now() - t0 > 5000)) too('it ran too long, or in a circle'); const c = C[pc]; if (sel(c) === !!c.not) { if (c.k === '{') pc = c.end - 1; continue; }
      switch (c.k) {
        case '{': break; case 'd': flush(); continue main; case 'D': { const i = ps.indexOf('\n'); flush(); if (i < 0) continue main; ps = ps.slice(i + 1); keep = true; continue main; }
        case 'p': put(ps, pn); break; case 'P': put(ps.split('\n')[0]); break; case '=': raw(n + '\n'); break;
        case 's': if (subst(c)) { t = true; if (c.p) put(ps, pn); if (c.w) wr(c.w, ps + '\n'); } break;
        case 'y': ps = [...ps].map((x) => c.map[x] ?? x).join(''); break; case 'a': if (c.t !== null) app.push(c.t + '\n'); break; case 'i': if (c.t !== null) raw(c.t + '\n'); break; case 'c': if ((!c.b || !on.has(c) || c.not) && c.t !== null) raw(c.t + '\n'); flush(); continue main;
        case 'n': if (!more()) { auto(); flush(); return end(); } auto(); flush(); ps = take(); break; case 'N': if (!more()) { auto(); flush(); return end(); } flush(); ps += '\n' + take(); if (ps.length > 2e6) too('a line is too long'); break;
        case 'g': ps = hs; pn = hn; break; case 'G': ps += '\n' + hs; pn = hn; break; case 'h': hs = ps; hn = pn; break; case 'H': hs += '\n' + ps; hn = pn; if (hs.length > 4e6) too('the hold space is too big'); break; case 'x': [ps, hs, pn, hn] = [hs, ps, hn, pn]; break; case 'z': ps = ''; break; case 'F': raw((L[k - 1]?.f ?? stdoutName) + '\n'); break;
        case 'l': { const e = [...ps].map((x) => ({ '\\': '\\\\', '\t': '\\t', '\n': '\\n', '\r': '\\r', '\f': '\\f', '\v': '\\v', '\b': '\\b', '\x07': '\\a' }[x] ?? (x < ' ' ? '\\' + x.charCodeAt(0).toString(8).padStart(3, '0') : x > '~' ? [...new TextEncoder().encode(x)].map((b) => '\\' + b.toString(8)).join('') : x))); let s = '', w = 0; for (const x of e) { if (w + x.length > 69) { s += '\\\n'; w = 0; } s += x; w += x.length; } raw(s + '$\n'); break; }
        case 'b': pc = c.j - 1; break; case 't': if (t) { t = false; pc = c.j - 1; } break; case 'T': if (!t) pc = c.j - 1; t = false; break;
        case 'r': { const x = read?.(c.f); if (x) app.push(x); break; } case 'R': { const x = (rl[c.f] ??= (read?.(c.f) ?? '').match(/[^\n]*\n|[^\n]+$/g) ?? []); if (x.length) app.push(x.shift()); break; } case 'w': wr(c.f, ps + '\n'); break; case 'W': wr(c.f, ps.split('\n')[0] + '\n'); break;
        case 'q': auto(); flush(); code = c.code; return end(); case 'Q': code = c.code; return end();
      }
    }
    auto(); flush();
  }
  return end();
}

// the command: options, files, -i
const HELP = `Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...

  -n, --quiet, --silent
                 suppress automatic printing of pattern space
  -e script, --expression=script
                 add the script to the commands to be executed
  -f script-file, --file=script-file
                 add the contents of script-file to the commands to be executed
  -i[SUFFIX], --in-place[=SUFFIX]
                 edit files in place (makes backup if SUFFIX supplied)
  -E, -r, --regexp-extended
                 use extended regular expressions in the script
                 (for portability use POSIX -E).
  -s, --separate
                 consider files as separate rather than as a single,
                 continuous long stream.
  -z, --null-data
                 separate lines by NUL characters
      --help     display this help and exit
      --version  output version information and exit

If no -e, --expression, -f, or --file option is given, then the first
non-option argument is taken as the sed script to interpret.  All
remaining arguments are names of input files; if no input files are
specified, then the standard input is read.
`;
export const cmd = (c) => {
  const S = [], r = []; let quiet = false, ext = false, inp = null, zero = false, sf = false; const fail = (m, k = 1) => { c.err(m + '\n'); return k; };
  const script = (v) => { if (v === '-') return (c.stdin ?? '').replace(/\n$/, ''); const n = c.vfs.tryGet(c.abs(v), { who: c.who }); if (!n || n.t === 'd') throw new SedError(`sed: couldn't open file ${v}: ${n ? 'Is a directory' : 'No such file or directory'}`, n ? 1 : 4); return c.vfs.read(c.abs(v), c.who).replace(/^#!.*\n/, '').replace(/\n$/, ''); };
  try {
    for (let i = 0; i < c.args.length; i++) {
      const a = c.args[i]; if (a === '--') { r.push(...c.args.slice(i + 1)); break; } if (a === '--version') { c.out('sed (GNU sed) 4.9\n'); return 0; } if (a === '--help') { c.out(HELP); return 0; }
      const L = /^--(expression|file|in-place|line-length)(?:=([\s\S]*))?$/.exec(a); if (L) { if (L[1] === 'in-place') { inp = L[2] ?? ''; sf = true; } else { const v = L[2] ?? c.args[++i]; if (v === undefined) return fail(`sed: option '--${L[1]}' requires an argument\n${HELP}`.trimEnd()); if (L[1] === 'file') S.push(script(v)); else if (L[1] === 'expression') S.push(v); } continue; }
      if (/^--(quiet|silent)$/.test(a)) quiet = true; else if (a === '--regexp-extended') ext = true; else if (a === '--separate') sf = true; else if (a === '--null-data') zero = true; else if (/^--(posix|debug|sandbox|unbuffered|follow-symlinks)$/.test(a)) continue; else if (a.startsWith('--')) return fail(`sed: unrecognized option '${a}'\n${HELP}`.trimEnd());
      else if (/^-./.test(a)) { for (let j = 1; j < a.length; j++) { const k = a[j]; if (k === 'n') quiet = true; else if (k === 'E' || k === 'r') ext = true; else if (k === 's') sf = true; else if (k === 'z') zero = true; else if (k === 'u') continue; else if (k === 'i') { inp = a.slice(j + 1); break; } else if ('efl'.includes(k)) { const v = a.slice(j + 1) || c.args[++i]; if (v === undefined) return fail(`sed: option requires an argument -- '${k}'\n${HELP}`.trimEnd()); if (k !== 'l') S.push(k === 'f' ? script(v) : v); break; } else return fail(`sed: invalid option -- '${k}'\n${HELP}`.trimEnd()); } } else r.push(a);
    }
    if (!S.length) { const p = r.shift(); if (p === undefined) return fail(HELP.trimEnd()); S.push(p); }
    const P = parseSed(S.join('\n'), ext); const io = { quiet, sep: zero ? '\0' : '\n', read: (f) => { try { return f === '/dev/stdin' ? c.stdin ?? '' : c.vfs.read(c.abs(f), c.who); } catch { return null; } }, write: (f, t) => { if (f === '/dev/stderr') c.err(t); else c.vfs.write(c.abs(f), t, c.who); } };
    if (inp !== null && !r.length) return fail('sed: no input files', 4); let bad = 0, code = 0; const F = r.length ? [] : [{ name: '-', text: c.stdin ?? '' }];
    for (const f of r) { if (f === '-' && inp === null) { F.push({ name: '-', text: c.stdin ?? '' }); continue; } const p = c.abs(f), n = c.vfs.tryGet(p, { who: c.who }); if (!n) { bad = fail(`sed: can't read ${f}: No such file or directory`, 2); continue; } if (n.t === 'd') { bad = inp !== null ? fail(`sed: couldn't edit ${f}: not a regular file`, 4) : fail(`sed: read error on ${f}: Is a directory`, 2); continue; } let text; try { text = c.vfs.read(p, c.who); } catch (e) { bad = fail(`sed: can't read ${f}: ${e.message}`, 2); continue; } c.sh.note?.('read', p); F.push({ name: f, path: p, text }); }
    if (inp !== null) for (const f of F) { const x = runSed(P, [f], io); if (inp) { const base = f.path.slice(f.path.lastIndexOf('/') + 1), dir = f.path.slice(0, f.path.lastIndexOf('/') + 1); const b = inp.includes('*') ? inp.replaceAll('*', base) : base + inp; c.vfs.write(b.includes('/') ? c.abs(b) : dir + b, f.text, c.who); } c.vfs.write(f.path, x.out, c.who); code = x.code; }
    else for (const G of sf ? F.map((x) => [x]) : [F]) { const x = runSed(P, G, io); c.out(x.out); code = x.code; if (code) break; } return code || bad;
  } catch (e) { if (e instanceof SedError) return fail(e.message, e.code); if (e?.code === 'EACCES' || /denied/i.test(e?.message ?? '')) return fail(`sed: couldn't open temporary file: ${e.message}`, 4); throw e; }
};
