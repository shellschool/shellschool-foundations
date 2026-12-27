// shellcheck: a small linter for bash scripts with the checks that matter most, in the layout of the real one.
import { cmds, C } from './commands.js';
import { parse, SyntaxErr, Incomplete, opts, Usage } from './shell.js';
import { MAN } from './man.js';

const LEVEL = { error: 3, warning: 2, info: 1, style: 0 };
const WIKI = 'https://www.shellcheck.net/wiki/';
const ENV = new Set(['HOME', 'USER', 'PATH', 'PWD', 'SHELL', 'HOSTNAME', 'LANG', 'TERM', 'EDITOR', 'RANDOM', 'SECONDS', 'UID', 'EUID', 'IFS', 'OPTARG', 'OPTIND', 'REPLY', 'BASH_REMATCH', 'BASH_SOURCE', 'BASH_VERSION', 'FUNCNAME', 'LINENO', 'PIPESTATUS', 'PPID', 'OLDPWD', 'LOGNAME', 'TMPDIR', 'PS1', 'PS3', 'MAPFILE', 'HISTFILE']);

// Marks every character of a line: q = inside quotes ("), s = inside single quotes, c = comment
function shape(line) {
  const k = []; let q = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q === "'") { k.push('s'); if (c === "'") q = null; continue; }
    if (q === '"') { if (c === '\\') { k.push('q', 'q'); i++; continue; } k.push('q'); if (c === '"') q = null; continue; }
    if (c === '\\') { k.push('e', 'e'); i++; continue; }
    if (c === "'" || c === '"') { q = c; k.push(c === "'" ? 's' : 'q'); continue; }
    if (c === '#' && (i === 0 || /\s/.test(line[i - 1]))) { while (k.length < line.length) k.push('c'); break; }
    k.push(' ');
  }
  return k;
}

export function lint(text) {
  const L = text.split('\n'), out = [], add = (ln, col, code, lvl, msg, fix) => out.push({ ln, col, code, lvl, msg, fix });
  try { parse(text); } catch (e) { if (e instanceof SyntaxErr || e instanceof Incomplete) { const ln = e.ln ?? L.length; add(ln, 1, 1073, 'error', `Couldn't parse this script: ${e.message || 'unexpected end of file'}. Fix to allow more checks.`); return out; } throw e; }
  if (!/^#!/.test(L[0] ?? '')) add(1, 1, 2148, 'error', "Tips depend on target shell and yours is unknown. Add a shebang or a 'shell' directive.");
  const assigned = new Map(), used = new Set(); let off = new Set(), here = null;
  for (let n = 0; n < L.length; n++) { const line = L[n]; if (here) { if (line.replace(/^\t+/, '') === here) here = null; for (const m of line.matchAll(/\$\{?([A-Za-z_]\w*)/g)) used.add(m[1]); continue; } const h = /<<-?\s*['"]?(\w+)['"]?/.exec(line); if (h) here = h[1];
    const k = shape(line); const code = [...line].map((c, i) => (k[i] === 'c' ? ' ' : c)).join('');
    for (const m of code.matchAll(/(?:^|[\s;(&|]|\b(?:local|declare|readonly|export|typeset)\s+(?:-\w+\s+)*)([A-Za-z_]\w*)(?:\[[^\]]*\])?\+?=/g)) if (!assigned.has(m[1])) assigned.set(m[1], { ln: n + 1, col: m.index + m[0].indexOf(m[1]) + 1 });
    for (const m of code.matchAll(/\b(?:for|select)\s+([A-Za-z_]\w*)\s+in\b|\bfor\s*\(\(\s*([A-Za-z_]\w*)/g)) assigned.set(m[1] ?? m[2], { ln: n + 1, col: 1, loop: true });
    for (const m of code.matchAll(/\bread\b([^;|&)]*)/g)) { const T = m[1].match(/"[^"]*"|'[^']*'|\S+/g) ?? []; for (let i = 0; i < T.length; i++) { const t = T[i]; if (t.startsWith('-')) { if (/[a]/.test(t)) { if (T[i + 1]) assigned.set(T[++i], { ln: n + 1, col: 1, loop: true }); } else if (/[pdntuNi]/.test(t)) i++; continue; } if (/^[A-Za-z_]\w*$/.test(t)) assigned.set(t, { ln: n + 1, col: 1, loop: true }); else break; } }
    for (const m of code.matchAll(/\b(?:mapfile|readarray)\s+(?:-\w+\s+(?:\S+\s+)?)*([A-Za-z_]\w*)/g)) assigned.set(m[1], { ln: n + 1, col: 1, loop: true });
    for (const m of code.matchAll(/\bgetopts\s+\S+\s+([A-Za-z_]\w*)/g)) assigned.set(m[1], { ln: n + 1, col: 1, loop: true });
    for (const m of code.matchAll(/\bprintf\s+-v\s+([A-Za-z_]\w*)/g)) assigned.set(m[1], { ln: n + 1, col: 1, loop: true });
    for (const m of line.matchAll(/\$\{?#?!?([A-Za-z_]\w*)|\(\(([^)]*)\)\)|\[\[([^\]]*)\]\]/g)) { if (m[1]) used.add(m[1]); for (const v of (m[2] ?? m[3] ?? '').matchAll(/\b([A-Za-z_]\w*)\b/g)) used.add(v[1]); }
    for (const m of code.matchAll(/\b(?:unset|export|declare -p|local)\s+((?:[A-Za-z_]\w*\s*)+)/g)) for (const v of m[1].trim().split(/\s+/)) used.add(v);
  }
  here = null;
  for (let n = 0; n < L.length; n++) {
    const line = L[n], ln = n + 1; if (here) { if (line.replace(/^\t+/, '') === here) here = null; continue; } const h = /<<-?\s*['"]?(\w+)['"]?/.exec(line); if (h) here = h[1];
    const dis = /#\s*shellcheck\s+disable=([\w,]+)/.exec(line); if (dis && /^\s*#/.test(line)) { off = new Set(dis[1].split(',').map((x) => +x.replace(/^SC/, ''))); continue; }
    const k = shape(line), bare = (i) => k[i] === ' ', code = [...line].map((c, i) => (k[i] === 'c' ? ' ' : c)).join('');
    const A = (col, c, lvl, msg, fix) => { if (!off.has(c)) add(ln, col, c, lvl, msg, fix); };
    const inTest = (i) => { const b = code.lastIndexOf('[[', i), e = code.lastIndexOf(']]', i); const p = code.lastIndexOf('((', i), pe = code.lastIndexOf('))', i); return (b >= 0 && b > e) || (p >= 0 && p > pe); };
    const isAssign = (i) => /(?:^|[\s;(])[A-Za-z_]\w*(?:\[[^\]]*\])?\+?=[^\s]*$/.test(code.slice(0, i)) && !/\s(echo|printf|cd|rm|cp|mv|ls|cat|grep|test|\[)\s/.test(' ' + code.slice(0, i));
    for (const m of code.matchAll(/`[^`]*`/g)) if (bare(m.index)) A(m.index + 1, 2006, 'style', 'Use $(...) notation instead of legacy backticks `...`.', code.slice(0, m.index) + '$(' + m[0].slice(1, -1) + ')' + code.slice(m.index + m[0].length));
    for (const m of code.matchAll(/\bfor\s+\w+\s+in\s+(\$\(\s*ls\b|`\s*ls\b)/g)) A(m.index + m[0].indexOf(m[1]) + 1, 2045, 'error', 'Iterating over ls output is fragile. Use globs.');
    for (const m of code.matchAll(/(^|[;&|]\s*|\bthen\s+|\bdo\s+)cd\s+([^;&|]*)/g)) { const rest = code.slice(m.index + m[0].length); if (/^\s*(\|\||&&)/.test(rest) || /^\s*(if|while|until)\b/.test(code) || /\|\|\s*$|&&\s*$/.test(code.slice(0, m.index + m[1].length))) continue; const at = m.index + m[1].length; A(at + 1, 2164, 'warning', "Use 'cd ... || exit' or 'cd ... || return' in case cd fails.", code.slice(0, at) + `cd ${m[2].trim()} || exit` + rest); }
    for (const m of code.matchAll(/(^|[;&|]\s*)cat\s+([^\s|;&<>$]+)\s*\|\s*(\w+)/g)) A(m.index + m[1].length + 1, 2002, 'style', `Useless cat. Consider 'cmd < file | ..' or 'cmd file | ..' instead.`);
    for (const m of code.matchAll(/(^|[;&|]\s*|\bwhile\s+(?:IFS=\S*\s+)?|\bIFS=\S*\s+)read\b(?![^;|&]*\s-\w*r)/g)) A(m.index + m[1].length + 1, 2162, 'info', 'read without -r will mangle backslashes.');
    for (const m of code.matchAll(/\b(local|export|declare|readonly)\s+(?:-\w+\s+)*([A-Za-z_]\w*)=(["']?)\$\(/g)) A(m.index + m[0].indexOf(m[2]) + 1, 2155, 'warning', 'Declare and assign separately to avoid masking return values.');
    for (const m of code.matchAll(/\[\s+\$\?\s+-(ne|eq|gt)\s+0\s+\]|\[\[\s+\$\?\s+-(ne|eq)\s+0\s+\]\]|\(\(\s*\$\?\s*(!=|==)\s*0\s*\)\)/g)) A(m.index + 1, 2181, 'style', "Check exit code directly with e.g. 'if ! mycmd;', not indirectly with $?.");
    for (const m of code.matchAll(/\brm\s+-\w*\s+("?)\$\{?([A-Za-z_]\w*)\}?\1?\/(\*|["\s]|$)/g)) A(m.index + m[0].indexOf('$') + 1, 2115, 'warning', `Use "\${var:?}" to ensure this never expands to /${m[3] === '*' ? '*' : ''} .`);
    for (const m of code.matchAll(/\$@|\$\{@\}|\$\{[A-Za-z_]\w*\[@\]\}/g)) if (bare(m.index) && !inTest(m.index)) A(m.index + 1, 2068, 'error', 'Double quote array expansions to avoid re-splitting elements.', code.slice(0, m.index) + '"' + m[0] + '"' + code.slice(m.index + m[0].length));
    for (const m of code.matchAll(/\$\((?!\()/g)) { if (!bare(m.index) || inTest(m.index) || isAssign(m.index) || /\bfor\s+\w+\s+in\s+$|\bcase\s+$/.test(code.slice(0, m.index))) continue; let d = 0, e = m.index + 1; for (; e < code.length; e++) { if (code[e] === '(') d++; else if (code[e] === ')' && --d === 0) break; } if (/^\s*(\$\(|`)/.test(code)) continue; A(m.index + 1, 2046, 'warning', 'Quote this to prevent word splitting.'); }
    for (const m of code.matchAll(/\$(\{[A-Za-z_]\w*(?:[^}]*)\}|[A-Za-z_]\w*|[1-9])/g)) { const i = m.index; if (!bare(i) || inTest(i) || isAssign(i)) continue; if (/^\{[A-Za-z_]\w*\[@\]/.test(m[1]) || /^\{#/.test(m[1])) continue; const before = code.slice(0, i); if (/[A-Za-z_]\w*\[[^\]]*$/.test(before) && /^[^\[]*\]/.test(code.slice(i))) continue; if (/\bcase\s+$|\bfor\s+\w+\s+in\s+.*$|\b(export|local|declare|readonly)\s+\S*$|\[\s+[^\]]*-(eq|ne|lt|le|gt|ge)\s+$/.test(before) && !/\bfor\s+\w+\s+in\s+\$\{?\w+\}?\s*;/.test(code)) { if (/\bfor\s+\w+\s+in\s/.test(before)) A(i + 1, 2086, 'info', 'Double quote to prevent globbing and word splitting.', code.slice(0, i) + '"' + m[0] + '"' + code.slice(i + m[0].length)); continue; } if (/(\[\s+[^\]]*\s(-eq|-ne|-lt|-le|-gt|-ge)\s+)$/.test(before) || /\$\(\(\s*[^)]*$/.test(before)) continue; A(i + 1, 2086, 'info', 'Double quote to prevent globbing and word splitting.', code.slice(0, i) + '"' + m[0] + '"' + code.slice(i + m[0].length)); }
  }
  for (const [v, a] of assigned) { if (used.has(v) || a.loop || ENV.has(v) || v.startsWith('_') || /\bexport\b/.test(L[a.ln - 1])) continue; add(a.ln, a.col, 2034, 'warning', `${v} appears unused. Verify use (or export if used externally).`); }
  for (let n = 0; n < L.length; n++) { const line = L[n]; if (/^\s*#/.test(line)) continue; for (const m of line.matchAll(/\$\{?([a-z_][a-z0-9_]*)/g)) if (!assigned.has(m[1]) && !ENV.has(m[1].toUpperCase()) && !out.some((o) => o.code === 2154 && o.v === m[1])) { add(n + 1, m.index + 1, 2154, 'warning', `${m[1]} is referenced but not assigned.`); out.at(-1).v = m[1]; } }
  return out.sort((a, b) => a.ln - b.ln || a.col - b.col);
}

const tint = { error: C.red ?? '\x1b[31m', warning: '\x1b[33m', info: '\x1b[32m', style: '\x1b[32m' };
cmds.shellcheck = (c) => {
  if (c.args.includes('--version') || c.args.includes('-V')) { c.out('ShellCheck - shell script analysis tool\nversion: 0.9.0\nlicense: GNU General Public License, version 3\nwebsite: https://www.shellcheck.net\n'); return 0; }
  const [o, files] = opts(c, 'S:e:f:xas:C:o:W:', { severity: 'S', exclude: 'e', format: 'f', 'external-sources': 'x', shell: 's', color: 'C' }, { code: 3 });
  if (!files.length) { c.err('No files specified.\n\nUsage: shellcheck [OPTIONS...] FILES...\n  -e CODE1,CODE2..  --exclude=CODE1,CODE2..  Exclude types of warnings\n  -f FORMAT         --format=FORMAT          Output format (checkstyle, diff, gcc, json, json1, quiet, tty)\n  -S SEVERITY       --severity=SEVERITY      Minimum severity of errors to consider (error, warning, info, style)\n'); return 3; }
  const min = LEVEL[o.S ?? 'style'] ?? 0, ex = new Set((o.e ?? '').split(',').filter(Boolean).map((x) => +x.replace(/^SC/i, ''))); const fmt = o.f ?? 'tty'; let any = false, code = 0;
  const color = c.tty && o.C !== 'never'; const col = (s, t) => (color ? t + s + '\x1b[0m' : s); const S = [];
  for (const f of files) {
    let text; try { text = c.vfs.read(c.abs(f), c.who); } catch (e) { c.err(`${f}: ${e.message === 'No such file or directory' ? 'does not exist' : e.message}\n`); code = 2; continue; } c.sh.note('read', c.abs(f)); c.sh.note('shellcheck', f);
    const R = lint(text).filter((x) => LEVEL[x.lvl] >= min && !ex.has(x.code)); c.sh.note('shellcheck-found', R.length); if (!R.length) continue; any = true; const L = text.split('\n');
    if (fmt === 'gcc') { for (const r of R) c.out(`${f}:${r.ln}:${r.col}: ${r.lvl === 'style' ? 'note' : r.lvl === 'info' ? 'note' : r.lvl}: ${r.msg} [SC${r.code}]\n`); continue; }
    if (fmt === 'quiet') continue;
    const by = new Map(); for (const r of R) { if (!by.has(r.ln)) by.set(r.ln, []); by.get(r.ln).push(r); }
    for (const [ln, G] of by) { let s = `\n${col(`In ${f} line ${ln}:`, '\x1b[1m')}\n${L[ln - 1]}\n`; for (const r of G) { const pad = ' '.repeat(Math.max(0, r.col - 1)); s += col(`${pad}^-- SC${r.code} (${r.lvl}): ${r.msg}`, tint[r.lvl]) + '\n'; } const fx = G.find((r) => r.fix); if (fx) s += `\nDid you mean:\n${fx.fix}\n`; c.out(s); for (const r of G) S.push(r); }
  }
  if (any && fmt === 'tty') { const U = [...new Map(S.map((r) => [r.code, r])).values()]; c.out(`\nFor more information:\n${U.map((r) => `  ${WIKI}SC${r.code} -- ${r.msg.length > 40 ? r.msg.slice(0, 40) + ' ...' : r.msg}`).join('\n')}\n`); }
  return code || (any ? 1 : 0);
};
cmds.shellcheck.ownVersion = true;
MAN.shellcheck = { sum: 'find bugs and bad habits in shell scripts', syn: 'shellcheck [option]... file...', desc: 'Reads a script without running it and explains the problems it finds: missing quotes, cd without a fallback, unused variables and more. Each finding has a code like SC2086 with a page on the wiki. Exit code 0 means nothing was found.', opts: [['-S SEVERITY', 'only show findings of this level or worse: error, warning, info, style'], ['-e CODE', 'leave out these codes, like -e SC2034'], ['-f gcc', 'one finding per line: file:line:column'], ['# shellcheck disable=SC2086', 'a comment that turns a check off for the next line']], ex: [['shellcheck backup.sh', 'Check one script'], ['shellcheck -S warning *.sh', 'Only warnings and errors, for all scripts here']], cat: 'Shell and scripting' };
