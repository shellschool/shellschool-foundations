// Core file, text and session commands. Behaviour and messages follow GNU coreutils.
import { FSErr, basename, dirname, modeStr, octal, toBytes, normalize } from './vfs.js';
import { Usage, opts, complete, BUILTINS, Arr, arith, ifsSplit, DECL } from './shell.js';
import { MAN } from './man.js';

export const PERF = {};
export const C = { r: '\x1b[0m', b: '\x1b[1m', dir: '\x1b[1;34m', exe: '\x1b[1;32m', link: '\x1b[1;36m', arc: '\x1b[1;31m', img: '\x1b[1;35m', red: '\x1b[1;31m', grn: '\x1b[32m', cyn: '\x1b[36m', mag: '\x1b[35m', yel: '\x1b[33m', dim: '\x1b[2m', bad: '\x1b[40;31;1m', stk: '\x1b[30;42m', suid: '\x1b[37;41m' };
export const cmds = Object.create(null);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const p2 = (n) => String(n).padStart(2, '0');
export const lines = (t) => { if (t === '') return []; const a = t.split('\n'); if (a.at(-1) === '') a.pop(); return a; };
export const human = (n) => { if (n < 1024) return String(n); const u = 'KMGTP'; let i = -1; do { n /= 1024; i++; } while (n >= 1024 && i < 4); return (n < 10 ? (Math.ceil(n * 10) / 10).toFixed(1) : String(Math.ceil(n))) + u[i]; };
const uniqErr = (c, op, path, e) => { c.err(`${c.name}: ${op} '${path}': ${e.message}\n`); };
export { strftime } from './tz.js'; import { strftime, parseDate } from './tz.js'; // dates and time zones
export const lsTime = (m, now) => (now - m > 15778476e3 || m > now + 864e5 ? strftime('%b %e  %Y', m) : strftime('%b %e %H:%M', m));

// ---------- where am I, who am I ----------
cmds.pwd = (c) => { c.out(c.sh.cwd + '\n'); };
cmds.cd = (c) => {
  const a = c.args.filter((x) => x !== '-P' && x !== '-L'); if (a.length > 1) { c.err('bash: cd: too many arguments\n'); return 1; }
  let to = a[0] ?? c.sh.vars.HOME; const back = to === '-';
  if (back) { to = c.sh.vars.OLDPWD; if (!to) { c.err('bash: cd: OLDPWD not set\n'); return 1; } }
  const p = c.abs(to || '.');
  try { const n = c.vfs.get(p, { who: c.who }); if (n.t !== 'd') throw new FSErr('ENOTDIR'); if (!c.vfs.can(n, 'x', c.who)) throw new FSErr('EACCES'); }
  catch (e) { c.err(`bash: cd: ${to}: ${e.message}\n`); c.sh.note('denied', p); return 1; }
  c.sh.vars.OLDPWD = c.sh.cwd; c.sh.cwd = p; c.sh.vars.PWD = p; if (back) c.out(p + '\n');
  c.sh.note('cwd', p, a[0] ?? '~');
};
cmds.pushd = (c) => { const from = c.sh.cwd; const r = cmds.cd(c); if (r) return r; c.sh.dirs.unshift(from); cmds.dirs(c); };
cmds.popd = (c) => { const d = c.sh.dirs.shift(); if (!d) { c.err('bash: popd: directory stack empty\n'); return 1; } c.sh.vars.OLDPWD = c.sh.cwd; c.sh.cwd = d; c.sh.note('cwd', d); cmds.dirs(c); };
cmds.dirs = (c) => { c.out([c.sh.cwd, ...c.sh.dirs].map((d) => (d.startsWith(c.who.home) ? '~' + d.slice(c.who.home.length) : d)).join(' ') + '\n'); };
cmds.whoami = (c) => { c.out(c.who.name + '\n'); };
cmds.hostname = (c) => { c.out((c.args[0] === '-I' ? (c.sh.net.ip ?? '10.20.4.17') + ' ' : c.sh.host + (c.args[0] === '-f' ? '.' + (c.sh.net.domain ?? 'harbourline.lab') : '')) + '\n'); };
cmds.id = (c) => {
  const [o, r] = opts(c, 'unGg'); const u = r[0] ?? c.who.name; const x = c.sh.users[u]; if (!x) { c.err(`id: '${r[0]}': no such user\n`); return 1; }
  const gid = (g) => c.sh.users._groups?.[g] ?? x.gid;
  if (o.u) c.out((o.n ? u : x.uid) + '\n'); else if (o.G) c.out(x.groups.map((g) => (o.n ? g : gid(g))).join(' ') + '\n'); else if (o.g) c.out((o.n ? x.group : x.gid) + '\n');
  else c.out(`uid=${x.uid}(${u}) gid=${x.gid}(${x.group}) groups=${x.groups.map((g) => `${gid(g)}(${g})`).join(',')}\n`);
};
cmds.groups = (c) => { const u = c.args[0]; const x = c.sh.users[u ?? c.who.name]; if (!x || u === '_groups') { c.err(`groups: '${u}': no such user\n`); return 1; } c.out((u ? u + ' : ' : '') + x.groups.join(' ') + '\n'); };
cmds.uname = (c) => { const [o] = opts(c, 'asnrmovpi'); const v = { s: 'Linux', n: c.sh.host, r: '6.8.0-49-generic', v: '#49-Ubuntu SMP PREEMPT_DYNAMIC', m: 'x86_64', o: 'GNU/Linux' }; c.out((o.a ? Object.values(v) : (Object.keys(o).length ? Object.keys(v).filter((k) => o[k]) : ['s']).map((k) => v[k])).join(' ') + '\n'); };
cmds.date = (c) => {
  const args = c.args.map((a) => (/^--iso-8601/.test(a) ? '-I' + (a.split('=')[1] ?? '') : /^--rfc-email$/.test(a) ? '-R' : a)); const I = args.find((a) => /^-I/.test(a)); const [o, r] = opts({ ...c, args: args.filter((a) => a !== I) }, 'uRd:f:r:s:', { utc: 'u', universal: 'u', 'date:': 'd', 'file:': 'f', 'reference:': 'r', 'set:': 's', 'rfc-3339:': '3339' }); const tz = o.u ? 'UTC' : c.sh.vars?.TZ, now = c.sh.now();
  const L = []; let code = 0; const add = (d) => { const t = parseDate(d, now, tz); if (Number.isNaN(t)) { c.err(`date: invalid date '${d}'\n`); code = 1; } else L.push(t); };
  if (o.s !== undefined) { const t = parseDate(o.s, now, tz); if (Number.isNaN(t)) { c.err(`date: invalid date '${o.s}'\n`); return 1; } c.err('date: cannot set date: Operation not permitted\n'); L.push(t); code = 1; } else if (o.f !== undefined) { const s = c.input([o.f]); if (s.bad) return 1; s[0].text.replace(/\n$/, '').split('\n').forEach(add); } else if (o.r !== undefined) { const n = c.vfs.tryGet(c.abs(o.r), { who: c.who }); if (!n) { c.err(`date: ${o.r}: No such file or directory\n`); return 1; } L.push(n.m); } else if (o.d !== undefined) add(o.d); else L.push(now);
  const x = r.find((a) => a[0] !== '+'); if (x) { c.err(r.length > 1 ? `date: extra operand '${x}'\nTry 'date --help' for more information.\n` : `date: invalid date '${x}'\n`); return 1; }
  const iso = { '': '%F', date: '%F', hours: '%FT%H%:z', minutes: '%FT%H:%M%:z', seconds: '%FT%T%:z', ns: '%FT%T,%N%:z' }, r33 = { date: '%F', seconds: '%F %T%:z', ns: '%F %T.%N%:z' }; const f = r[0] ? r[0].slice(1) : I ? iso[I.slice(2)] : o['3339'] ? r33[o['3339']] : o.R ? '%a, %d %b %Y %T %z' : '%a %b %e %r %Z %Y'.replace('%r', '%H:%M:%S'); if (f === undefined) { c.err(`date: invalid argument '${I?.slice(2) ?? o['3339']}' for '${I ? '--iso-8601' : '--rfc-3339'}'\n`); return 1; }
  for (const t of L) c.out(strftime(f, t, tz) + '\n'); return code;
};
cmds.cal = (c) => { const now = new Date(c.sh.now()); let y = now.getUTCFullYear(), m = now.getUTCMonth(), all = false; const a = c.args.filter((x) => x !== '-1'); const N = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const mon = (x) => { const k = /^\d+$/.test(x) ? +x - 1 : N.findIndex((n) => x.length > 2 && n.startsWith(x.toLowerCase())); if (k < 0 || k > 11) throw new Usage(`cal: ${x} is neither a month number (1..12) nor a name`, 1); return k; };
  if (a.length > 2) throw new Usage('cal: bad usage\nTry \'cal --help\' for more information.', 1); if (a.length === 2) { m = mon(a[0]); y = +a[1]; } else if (a[0] === '-y') all = true; else if (a.length) { if (/^\d{3,4}$/.test(a[0])) { y = +a[0]; all = true; } else m = mon(a[0]); } if (!(y >= 1 && y <= 9999)) throw new Usage('cal: year is not in the range 1..9999', 1);
  const one = (mm) => { const f = new Date(Date.UTC(y, mm, 1)).getUTCDay(), n = new Date(Date.UTC(y, mm + 1, 0)).getUTCDate(); const T = `${N[mm][0].toUpperCase()}${N[mm].slice(1)} ${y}`; if (y === 1752 && mm === 8) return ' '.repeat(3) + T + '\nSu Mo Tu We Th Fr Sa\n       1  2 14 15 16\n17 18 19 20 21 22 23\n24 25 26 27 28 29 30\n'; let s = ' '.repeat(Math.floor((20 - T.length) / 2)) + T + '\nSu Mo Tu We Th Fr Sa\n' + '   '.repeat(f); for (let i = 1; i <= n; i++) s += (i === now.getUTCDate() && mm === now.getUTCMonth() && y === now.getUTCFullYear() && c.tty ? `\x1b[7m${String(i).padStart(2)}\x1b[0m` : String(i).padStart(2)) + ((i + f) % 7 === 0 || i === n ? '\n' : ' '); return s; };
  c.out(all ? N.map((_, i) => one(i)).join('\n') : one(m)); };
cmds.uptime = (c) => { c.out(` ${strftime('%T', c.sh.now())} up 41 days,  6:12,  2 users,  load average: 0.18, 0.22, 0.19\n`); };
cmds.clear = (c) => { c.term.clear(); };
cmds.reset = cmds.clear;
cmds.tty = (c) => { c.out('/dev/pts/0\n'); };

// ---------- ls and friends ----------
export function nameColor(n, name, vfs, path) {
  if (n.t === 'd') return (n.mode & 0o1000) && (n.mode & 2) ? C.stk : C.dir;
  if (n.t === 'l') return vfs && !vfs.exists(path) ? C.bad : C.link;
  if (n.mode & 0o4000) return C.suid;
  if (n.mode & 0o111) return C.exe;
  if (/\.(tar|gz|tgz|zip|bz2|xz|deb|7z)$/.test(name)) return C.arc;
  if (/\.(png|jpe?g|gif|svg|webp)$/.test(name)) return C.img;
  return '';
}
export function columns(items, width) { // items: {s, w}
  if (!items.length) return '';
  const n = items.length;
  for (let cols = Math.min(n, 12); cols > 1; cols--) {
    const rows = Math.ceil(n / cols), ws = [];
    for (let k = 0; k < cols; k++) { const col = items.slice(k * rows, (k + 1) * rows); if (!col.length) break; ws.push(Math.max(...col.map((x) => x.w))); }
    if (ws.reduce((a, b) => a + b, 0) + 2 * (ws.length - 1) <= width && ws.length > 1) {
      let s = ''; for (let r = 0; r < rows; r++) { let l = ''; for (let k = 0; k < ws.length; k++) { const it = items[k * rows + r]; if (it) l += it.s + ((k + 1) * rows + r < n ? ' '.repeat(ws[k] - it.w + 2) : ''); } s += l + '\n'; }
      return s;
    }
  }
  return items.map((i) => i.s + '\n').join('');
}
cmds.ls = (c) => {
  const [o, r] = opts(c, 'laA1htSrRdiFsnpcoGgU', { all: 'a', 'almost-all': 'A', 'human-readable': 'h', reverse: 'r', recursive: 'R', directory: 'd', inode: 'i', classify: 'F', color: 'color', 'color:': 'color', 'time-style:': 'ts' }, { code: 2 });
  const col = o.color ? o.color !== 'never' && (o.color !== 'auto' || c.tty) && (o.color !== true || true) : c.tty; let code = 0;
  const now = c.sh.now(); if (o.n || o.o || o.g) o.l = true;
  const fmt = (name, n, path) => { const k = col ? nameColor(n, name, c.vfs, path) : ''; const q = c.tty && /[\s'"()&;$*?]/.test(name) ? (name.includes("'") ? `"${name}"` : `'${name}'`) : name; const suf = o.F ? (n.t === 'd' ? '/' : n.t === 'l' ? '@' : n.mode & 0o111 ? '*' : '') : o.p && n.t === 'd' ? '/' : ''; return { s: (o.i ? n.ino + ' ' : '') + (k ? k + q + C.r : q) + suf, w: (o.i ? String(n.ino).length + 1 : 0) + q.length + suf.length }; };
  const show = (ents) => {
    const cmp = o.t ? (a, b) => b[1].m - a[1].m : o.S ? (a, b) => c.vfs.size(b[1]) - c.vfs.size(a[1]) : () => 0; ents = [...ents].sort(cmp); if (o.r) ents.reverse();
    if (!o.l) { const it = ents.map(([n, x, p]) => fmt(n, x, p)); c.out(c.tty && !o['1'] ? columns(it, c.term?.cols ?? 80) : it.map((i) => i.s + '\n').join('')); return; }
    const rows = ents.map(([n, x, p]) => { const sz = c.vfs.size(x); return [(o.i ? x.ino + ' ' : '') + modeStr(x) + (x.acl ? '+' : ''), String(x.t === 'd' ? 2 + [...x.c.values()].filter((v) => v.t === 'd').length : x.links ?? 1), o.g ? null : o.n ? String(c.sh.users[x.u]?.uid ?? 0) : x.u, o.o ? null : o.n ? String(c.sh.users._groups?.[x.g] ?? 0) : x.g, o.h ? human(sz) : String(sz), lsTime(x.m, now), (o.i ? fmt(n, x, p).s.replace(/^\d+ /, '') : fmt(n, x, p).s) + (x.t === 'l' ? ' -> ' + (col && c.vfs.exists(p) ? nameColor(c.vfs.get(p), basename(x.target)) + x.target + C.r : x.target) : '')]; });
    const w = [0, 1, 2, 3, 4].map((i) => Math.max(0, ...rows.map((q) => q[i]?.length ?? 0)));
    c.out(rows.map((q) => [q[0], q[1].padStart(w[1]), q[2]?.padEnd(w[2]), q[3]?.padEnd(w[3]), q[4].padStart(w[4]), q[5], q[6]].filter((x) => x != null).join(' ') + '\n').join(''));
  };
  const total = (ents) => { const b = ents.reduce((s, [, x]) => s + (x.t === 'l' ? 0 : Math.ceil(c.vfs.size(x) / 4096) * 4), 0); return o.h ? human(b * 1024) : b; };
  const listDir = (path) => { let e = c.vfs.list(path, c.who).map(([n, x]) => [n, x, normalize(n, path)]); if (!o.a && !o.A) e = e.filter(([n]) => !n.startsWith('.')); if (o.a) { const self = c.vfs.get(path), up = c.vfs.get(dirname(path)); e = [['.', self, path], ['..', up, dirname(path)], ...e]; } return e; };
  const files = [], dirs = [];
  for (const a of r.length ? r : ['.']) {
    const p = c.abs(a); try { const n = c.vfs.get(p, { who: c.who, follow: !o.l && !o.d }); const dirLink = n.t === 'l' && a.endsWith('/'); (n.t === 'd' || dirLink) && !o.d ? dirs.push([a, p]) : files.push([a, n, p]); }
    catch (e) { c.err(`ls: cannot access '${a}': ${e.message}\n`); code = 2; }
  }
  if (files.length) show(files);
  const many = dirs.length > 1 || files.length || r.length > 1 || o.R; let first = !files.length;
  const visit = (label, p) => {
    if (!first) c.out('\n'); first = false; if (many) c.out(label + ':\n');
    let e; try { e = listDir(p); } catch (x) { c.err(`ls: cannot open directory '${label}': ${x.message}\n`); c.sh.note('denied', p); code = 2; return; }
    if (o.l) c.out(`total ${total(e)}\n`); show(e); c.sh.note('listed', p);
    if (o.R) for (const [n, x, q] of e) if (x.t === 'd' && n !== '.' && n !== '..') visit(label.replace(/\/$/, '') + '/' + n, q);
  };
  for (const [a, p] of dirs) visit(a, p);
  return code;
};
cmds.dir = cmds.ls;
cmds.tree = (c) => {
  const [o, r] = opts(c, 'adL:fph', {}); let nd = 0, nf = 0; const max = o.L ? +o.L : 99;
  for (const a of r.length ? r : ['.']) {
    const root = c.abs(a); if (!c.vfs.exists(root)) { c.out(`${a}  [error opening dir]\n`); continue; } c.out((c.tty ? C.dir + a + C.r : a) + '\n');
    const go = (p, pre, d) => { if (d > max) return; let e; try { e = c.vfs.list(p, c.who); } catch { return; } e = e.filter(([n, x]) => (o.a || !n.startsWith('.')) && (!o.d || x.t === 'd')); e.forEach(([n, x], i) => { const last = i === e.length - 1; const k = c.tty ? nameColor(x, n, c.vfs, normalize(n, p)) : ''; c.out(`${pre}${last ? '└── ' : '├── '}${o.p ? `[${modeStr(x)}]  ` : ''}${k}${n}${k ? C.r : ''}${x.t === 'l' ? ' -> ' + x.target : ''}\n`); if (x.t === 'd') { nd++; go(normalize(n, p), pre + (last ? '    ' : '│   '), d + 1); } else nf++; }); };
    go(root, '', 1);
  }
  c.out(`\n${nd} director${nd === 1 ? 'y' : 'ies'}${o.d ? '' : `, ${nf} file${nf === 1 ? '' : 's'}`}\n`);
};
cmds.stat = (c) => {
  const [o, r] = opts(c, 'c:L', { 'format:': 'c' }); if (!r.length) throw new Usage("stat: missing operand\nTry 'stat --help' for more information."); let code = 0;
  for (const a of r) { let n; try { n = c.vfs.get(c.abs(a), { who: c.who, follow: !!o.L }); } catch (e) { c.err(`stat: cannot statx '${a}': ${e.message}\n`); code = 1; continue; }
    const s = c.vfs.size(n), kind = { d: 'directory', f: s ? 'regular file' : 'regular empty file', l: 'symbolic link' }[n.t], uid = c.sh.users[n.u]?.uid ?? 0, gid = c.sh.users._groups?.[n.g] ?? 0; const T = strftime('%F %T.000000000 +0000', n.m);
    if (o.c) { c.out(o.c.replace(/%(.)/g, (_, k) => ({ a: octal(n), A: modeStr(n), U: n.u, G: n.g, u: uid, g: gid, s, n: a, F: kind, y: T, Y: Math.floor(n.m / 1000), i: n.ino, h: n.links ?? 2 }[k] ?? '%' + k)) + '\n'); continue; }
    c.out(`  File: ${a}${n.t === 'l' ? ' -> ' + n.target : ''}\n  Size: ${String(s).padEnd(10)}\tBlocks: ${String(Math.ceil(s / 4096) * 8).padEnd(10)} IO Block: 4096   ${kind}\nDevice: 252,1\tInode: ${n.ino}      Links: ${n.links ?? 2}\nAccess: (${n.mode.toString(8).padStart(4, '0')}/${modeStr(n)})  Uid: (${String(uid).padStart(5)}/${n.u.padStart(8)})   Gid: (${String(gid).padStart(5)}/${n.g.padStart(8)})\nAccess: ${T}\nModify: ${T}\nChange: ${T}\n Birth: ${T}\n`); }
  return code;
};
const SIG = [[/^7z\xbc\xaf\x27\x1c/, '7-zip archive data, version 0.4'], [/^X5O!P%@AP\[4\\PZX54/, 'EICAR virus test files'], [/^\x7fELF/, 'ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, stripped'], [/^MZ/, 'PE32+ executable (GUI) x86-64, for MS Windows, 6 sections'], [/^\x89PNG/, 'PNG image data, 1280 x 720, 8-bit/color RGBA, non-interlaced'], [/^\xff\xd8\xff/, 'JPEG image data, JFIF standard 1.01, aspect ratio, density 72x72, segment length 16, baseline, precision 8, 1600x1200, components 3'], [/^GIF8/, 'GIF image data, version 89a, 480 x 270'], [/^%PDF-(\d\.\d)/, (m) => `PDF document, version ${m[1]}`], [/^PK\x03\x04/, 'Zip archive data, at least v2.0 to extract, compression method=store'], [/^\x1f\x8b/, 'gzip compressed data, from Unix'], [/^SQLite format 3/, 'SQLite 3.x database']];
export function fileType(n) {
  if (n.t === 'd') return n.mode & 0o1000 ? 'sticky, directory' : 'directory'; if (n.t === 'l') return `symbolic link to ${n.target}`; const d = n.dyn ? n.dyn() : n.data; if (!d.length) return 'empty';
  for (const [re, t] of SIG) { const m = re.exec(d); if (m) return typeof t === 'function' ? t(m) : t; }
  if (d.slice(257, 262) === 'ustar') return 'POSIX tar archive (GNU)';
  if (/^#!\s*\/(usr\/)?bin\/(env )?(ba)?sh/.test(d)) return 'Bourne-Again shell script, ASCII text executable'; if (/^#!.*python/.test(d)) return 'Python script, ASCII text executable'; if (/^<\?php/.test(d)) return 'PHP script, ASCII text'; if (/^\s*<!doctype html|^\s*<html/i.test(d)) return 'HTML document, ASCII text'; if (/^\s*[[{]/.test(d) && /[\]}]\s*$/.test(d) && !/^\s*\{.*\}\s*\n\s*\{/.test(d)) return 'JSON text data'; if (/^-----BEGIN OPENSSH PRIVATE KEY/.test(d)) return 'OpenSSH private key';
  return textType(n, d).join('');
}
function textType(n, d) { // [kind, line endings], or ['data']
  let enc = 'ASCII', u16 = false; if (n.bin) { const m = /^\xff\xfe|^\xfe\xff/.exec(d); if (m) { const le = d[0] === '\xff'; enc = `Unicode text, UTF-16, ${le ? 'little' : 'big'}-endian`; u16 = true; let t = ''; for (let i = 2; i + 1 < d.length; i += 2) t += String.fromCharCode(le ? d.charCodeAt(i) + 256 * d.charCodeAt(i + 1) : 256 * d.charCodeAt(i) + d.charCodeAt(i + 1)); d = t; } else if (/[\x00-\x06\x0e-\x1a\x1c-\x1f\x7f]/.test(d)) return ['data']; else enc = /[\x80-\x84\x86-\x9f]/.test(d) ? 'Non-ISO extended-ASCII' : 'ISO-8859'; } else if (d[0] === '\ufeff') { enc = 'Unicode text, UTF-8 (with BOM)'; d = d.slice(1); } else if (/[^\x00-\x7f]/.test(d)) enc = 'Unicode text, UTF-8'; else if (/[\x00-\x06\x0e-\x1a\x1c-\x1f\x7f]/.test(d)) return ['data'];
  const L = d.split('\n'); const last = L.at(-1); const full = L.slice(0, -1); const crlf = full.filter((l) => l.endsWith('\r')).length, lf = full.length - crlf; const js = full.length > 1 && full.slice(0, 5).every((l) => /^\s*\{.*\}\s*$/.test(l)); if (js) return ['New Line Delimited JSON text data']; const cn = (l) => (l.replace(/"([^"]|"")*"/g, '').match(/,/g) ?? []).length; const csv = !u16 && full.length > 1 && cn(full[0]) > 0 && full.slice(0, 10).every((l) => cn(l) === cn(full[0])); const long = Math.max(...L.map((l) => l.length)); const x = []; if (long > 300) x.push(`with very long lines (${long})`);
  if (!full.length) x.push(last ? 'with no line terminators' : ''); else if (crlf && lf) x.push('with CRLF, LF line terminators'); else if (crlf) x.push('with CRLF line terminators'); if (/\x1b/.test(d)) x.push('with escape sequences'); return [csv ? `CSV ${enc} text` : enc + ' text', x.filter(Boolean).map((y) => ', ' + y).join('')];
}
const charset = (n) => { const d = n.dyn ? n.dyn() : n.data ?? ''; if (!d.length) return 'binary'; if (n.bin) return /^\xff\xfe/.test(d) ? 'utf-16le' : /^\xfe\xff/.test(d) ? 'utf-16be' : /[\x00-\x06\x0e-\x1a\x1c-\x1f\x7f]/.test(d) ? 'binary' : /[\x80-\x84\x86-\x9f]/.test(d) ? 'unknown-8bit' : 'iso-8859-1'; return /[^\x00-\x7f]/.test(d) ? 'utf-8' : 'us-ascii'; };
const mime = (t) => (/directory/.test(t) ? 'inode/directory' : /^symbolic/.test(t) ? 'inode/symlink' : t === 'empty' ? 'inode/x-empty' : /^New Line Del/.test(t) ? 'application/x-ndjson' : /^JSON/.test(t) ? 'application/json' : /^CSV/.test(t) ? 'text/csv' : /^HTML/.test(t) ? 'text/html' : /shell script/.test(t) ? 'text/x-shellscript' : /^Python/.test(t) ? 'text/x-script.python' : /^gzip/.test(t) ? 'application/gzip' : /^Zip/.test(t) ? 'application/zip' : /^PNG/.test(t) ? 'image/png' : /^JPEG/.test(t) ? 'image/jpeg' : /^GIF/.test(t) ? 'image/gif' : /^PDF/.test(t) ? 'application/pdf' : /^SQLite/.test(t) ? 'application/vnd.sqlite3' : /^ELF/.test(t) ? 'application/x-pie-executable' : /^POSIX tar/.test(t) ? 'application/x-tar' : / text/.test(t) ? 'text/plain' : 'application/octet-stream');
cmds.file = (c) => { const [o, r] = opts(c, 'biL', { brief: 'b', mime: 'i', 'mime-type': 'mt', 'mime-encoding': 'me', dereference: 'L' }); if (!r.length) throw new Usage('Usage: file [-b] [file ...]'); const w = Math.max(...r.map((x) => x.length)); for (const a of r) { let t; try { const n = c.vfs.get(c.abs(a), { who: c.who, follow: !!o.L }); t = n.t === 'f' && !c.vfs.can(n, 'r', c.who) ? 'regular file, no read permission' : fileType(n); if (o.mt || o.me || o.i) { const m = mime(t), s = n.t === 'f' && /^(text|application\/(json|x-ndjson))/.test(m) ? charset(n) : 'binary'; t = o.mt ? m : o.me ? s : `${m}; charset=${s}`; } c.sh.note('filetype', c.abs(a)); } catch { t = `cannot open \`${a}' (No such file or directory)`; } c.out((o.b ? '' : `${a}:`.padEnd(w + 2)) + t + '\n'); } };

// ---------- create, copy, move, delete ----------
const need = (c, r, n = 1) => { if (r.length < n) throw new Usage(`${c.name}: missing ${r.length ? `destination file operand after '${r[0]}'` : c.name === 'mkdir' || c.name === 'rm' || c.name === 'rmdir' || n === 1 ? 'operand' : 'file operand'}\nTry '${c.name} --help' for more information.`); };
const relDate = (s, now) => { const m = /^(\d+)\s+(minute|hour|day|week|month|year)s?\s+ago$/.exec(String(s).trim()); return m ? now - m[1] * { minute: 6e4, hour: 36e5, day: 864e5, week: 6048e5, month: 2592e6, year: 31536e6 }[m[2]] : /^yesterday$/.test(s) ? now - 864e5 : NaN; };
cmds.touch = (c) => { const [o, r] = opts(c, 'acmd:t:r:', { 'date:': 'd' }); if (!r.length) throw new Usage("touch: missing file operand\nTry 'touch --help' for more information."); let code = 0; for (const a of r) { const p = c.abs(a); try { const n = c.vfs.tryGet(p, { who: c.who }); if (n) { if (!c.vfs.can(n, 'w', c.who)) throw new FSErr('EACCES'); n.m = o.d ? relDate(o.d, c.sh.now()) || Date.parse(o.d + ' UTC') || c.sh.now() : c.sh.now(); c.vfs.changed('meta', p); } else if (!o.c) c.vfs.write(p, '', c.who); } catch (e) { c.err(`touch: cannot touch '${a}': ${e.message}\n`); code = 1; } } return code; };
cmds.mkdir = (c) => { const [o, r] = opts(c, 'pvm:', { parents: 'p', verbose: 'v', 'mode:': 'm' }); need(c, r); let code = 0; for (const a of r) try { for (const m of c.vfs.mkdir(c.abs(a), c.who, { parents: o.p, mode: o.m ? parseInt(o.m, 8) : undefined })) if (o.v) c.out(`mkdir: created directory '${c.sh.pretty(m)}'\n`); } catch (e) { uniqErr(c, 'cannot create directory', a, e); c.err('', code = 1); } return code; };
cmds.rmdir = (c) => { const [o, r] = opts(c, 'pv', { verbose: 'v' }); need(c, r); let code = 0; for (const a of r) try { c.vfs.rmdir(c.abs(a), c.who); if (o.v) c.out(`rmdir: removing directory, '${a}'\n`); } catch (e) { c.err(`rmdir: failed to remove '${a}': ${e.message}\n`); code = 1; } return code; };
cmds.rm = async (c) => {
  const [o, r] = opts(c, 'rRfivdI', { recursive: 'r', force: 'f', verbose: 'v', interactive: 'i', 'no-preserve-root': 'npr' }); if (!r.length) { if (o.f) return 0; need(c, r); } const rec = o.r || o.R; let code = 0;
  for (const a of r) {
    const p = c.abs(a);
    if (p === '/' || (a === '/*')) { c.sh.note('rmroot', !!o.npr); if (o.npr && c.who.name === 'root') { await c.term?.meltdown?.(); return 0; } c.err("rm: it is dangerous to operate recursively on '/'\nrm: use --no-preserve-root to override this failsafe\n"); return 1; }
    if (/(^|\/)\.\.?$/.test(a)) { c.err(`rm: refusing to remove '.' or '..' directory: skipping '${a}'\n`); code = 1; continue; }
    try {
      const n = c.vfs.get(p, { who: c.who, follow: false }); if (n.t === 'd' && !rec) { if (o.d && !n.c.size) c.vfs.rmdir(p, c.who); else throw new FSErr('EISDIR'); }
      if (o.i || (!o.f && n.t === 'f' && !c.vfs.can(n, 'w', c.who) && c.term)) { const q = o.i ? `rm: remove ${n.t === 'd' ? 'directory' : c.vfs.size(n) ? 'regular file' : 'regular empty file'} '${a}'? ` : `rm: remove write-protected regular file '${a}'? `; if (!/^y/i.test(await c.term.ask(q))) continue; }
      if (o.v) for (const x of [...c.vfs.descend(p, c.who)].reverse()) c.out(`removed ${x.node.t === 'd' ? 'directory ' : ''}'${a + x.path.slice(p.length)}'\n`);
      if (c.vfs.tryGet(p, { follow: false })) c.vfs.remove(p, c.who, { recursive: rec });
    } catch (e) { if (!(e instanceof FSErr)) throw e; if (o.f && e.code === 'ENOENT') continue; uniqErr(c, 'cannot remove', a, e); code = 1; }
  }
  return code;
};
cmds.unlink = (c) => { need(c, c.args); c.vfs.remove(c.abs(c.args[0]), c.who); };
function transfer(c, fn, verb) {
  const mv = c.name === 'mv'; const [o, r0] = opts(c, mv ? 'finvuTt:' : 'rRapfinvudTt:', { recursive: 'r', archive: 'a', force: 'f', interactive: 'i', 'no-clobber': 'n', verbose: 'v', preserve: 'p', update: 'u', 'no-dereference': 'd', 'no-target-directory': 'T', 'target-directory:': 't' });
  const r = o.t ? [...r0, o.t] : r0; need(c, r, 2); const to = r.at(-1), src = r.slice(0, -1), tp = c.abs(to); const tn = o.T ? null : c.vfs.tryGet(tp, { who: c.who }); const deep = !mv && (o.r || o.R || o.a); let code = 0; const no = (t) => { c.err(`${c.name}: ${t}\n`); code = 1; };
  if (src.length > 1 && tn?.t !== 'd') { c.err(`${c.name}: target '${to}'${tn ? ' is not a directory' : ': No such file or directory'}\n`); return 1; }
  const sub = (a, k) => a.replace(/\/$/, '') + '/' + k, dot = (a) => /(^|\/)\.\/?$/.test(a), said = (a, label) => { if (o.v) c.out(mv ? `renamed '${a}' -> '${label}'\n` : `'${a}' -> '${label}'\n`); };
  const tell = (n, a, label) => { said(a, label); if (o.v && !mv && n.t === 'd') for (const [k, x] of n.c) tell(x, sub(a, k), sub(label, k)); };
  const one = async (n, p, dest, a, label) => { // like GNU cp, a folder that is there already keeps its other files
    const ex = c.vfs.tryGet(dest, { who: c.who }), into = !mv && n.t === 'd' && ex?.t === 'd'; if (ex && ex === n) return no(`'${a}' and '${label}' are the same file`);
    if (ex && n.t === 'd' && ex.t !== 'd') return no(`cannot overwrite non-directory '${label}' with directory '${a}'`); if (ex?.t === 'd' && n.t !== 'd') return no(`cannot overwrite directory '${label}' with non-directory`);
    if (into) { if (!c.vfs.can(n, 'r', c.who)) return no(`cannot access '${a}': Permission denied`); for (const [k, x] of [...n.c]) await safe(x, sub(p, k), sub(dest, k), sub(a, k), sub(label, k)); return; }
    if (ex && (o.n || (o.u && ex.m >= n.m))) return; if (ex && o.i && !/^y/i.test(await c.term.ask(`${c.name}: overwrite '${label}'? `))) return;
    if (!mv) c.sh.note('read', p); fn(p, dest, o, n.t !== 'l'); tell(n, a, label); };
  const safe = async (n, p, dest, a, label) => { try { await one(n, p, dest, a, label); } catch (e) { if (!(e instanceof FSErr)) throw e; const src404 = !c.vfs.tryGet(p, { who: c.who, follow: false }); no(e.code === 'EACCES' && !src404 && !mv && !c.vfs.can(c.vfs.get(p, { follow: false }), 'r', c.who) ? `cannot open '${a}' for reading: Permission denied` : src404 ? `cannot stat '${a}': ${e.message}` : mv ? `cannot move '${a}' to '${label}': ${e.message}` : `cannot create regular file '${label}': ${e.message}`); } };
  return (async () => {
    for (const a of src) {
      const p = c.abs(a); let dest = tp, label = to; let n;
      try { n = c.vfs.get(p, { who: c.who, follow: !mv && (!(deep || o.d) || a.endsWith('/') || dot(a)) }); } catch (e) { if (!(e instanceof FSErr)) throw e; no(`cannot stat '${a}': ${e.message}`); continue; }
      if (tn?.t === 'd') { const same = !mv && n.t === 'd' && dot(a); /* cp -r dir/. target: what is in the folder, not the folder */ dest = same ? tp : normalize(basename(p), tp); label = sub(to, dot(a) ? '.' : basename(p)); } else if (to.endsWith('/') && n.t !== 'd') { no(mv ? `cannot move '${a}' to '${label}': Not a directory` : `cannot create regular file '${label}': Not a directory`); continue; }
      if (n.t === 'd' && !mv && !deep) { no(`-r not specified; omitting directory '${a}'`); continue; }
      if (mv && dot(a)) { no(`cannot move '${a}' to '${label}': Device or resource busy`); continue; }
      if (p === dest) { no(`'${a}' and '${label}' are the same file`); continue; }
      if (n.t === 'd' && (dest + '/').startsWith(p + '/')) { no(`cannot ${mv ? 'move' : 'copy'} ${mv ? `'${a}' to a subdirectory of itself, '${label}'` : `a directory, '${a}', into itself, '${label}'`}`); continue; }
      await safe(n, p, dest, a, label);
    }
    return code;
  })();
}
cmds.cp = (c) => transfer(c, (a, b, o, follow) => c.vfs.copy(a, b, c.who, !!(o.p || o.a), follow));
cmds.mv = (c) => transfer(c, (a, b) => c.vfs.move(a, b, c.who));
cmds.ln = (c) => { const [o, r] = opts(c, 'sfv', { symbolic: 's', force: 'f' }); need(c, r); const t = r[0]; let l = r[1] ?? basename(t); if (c.vfs.tryGet(c.abs(l), { who: c.who })?.t === 'd') l = l.replace(/\/$/, '') + '/' + basename(t); try { if (o.f && c.vfs.tryGet(c.abs(l), { follow: false })) c.vfs.remove(c.abs(l), c.who); c.vfs.link(o.s ? t : c.abs(t), c.abs(l), c.who, { hard: !o.s }); if (o.v) c.out(`'${l}' ${o.s ? '->' : '=>'} '${t}'\n`); } catch (e) { c.err(e.code === 'EPERM' ? `ln: ${t}: hard link not allowed for directory\n` : `ln: failed to ${e.code === 'ENOENT' ? 'access' : 'create ' + (o.s ? 'symbolic' : 'hard') + ' link'} '${e.code === 'ENOENT' ? t : l}': ${e.message}\n`); return 1; } };
cmds.readlink = (c) => { const [o, r] = opts(c, 'fn'); const p = c.abs(r[0] ?? ''); const n = c.vfs.tryGet(p, { follow: false }); if (o.f) { c.out(c.vfs.real(p) + '\n'); return 0; } if (n?.t !== 'l') return 1; c.out(n.target + '\n'); };
cmds.realpath = (c) => { need(c, c.args); let code = 0; for (const a of c.args) try { c.out(c.vfs.real(c.abs(a), { who: c.who }) + '\n'); } catch (e) { c.err(`realpath: ${a}: ${e.message}\n`); code = 1; } return code; };
cmds.basename = (c) => { need(c, c.args); let b = basename(c.args[0].replace(/\/+$/, '') || '/'); const s = c.args[1]; if (s && b.endsWith(s) && b !== s) b = b.slice(0, -s.length); c.out(b + '\n'); };
cmds.dirname = (c) => { need(c, c.args); const p = c.args[0].replace(/\/+$/, ''); c.out((p.includes('/') ? dirname(p) : '.') + '\n'); };
cmds.mktemp = (c) => { const [o, r] = opts(c, 'dqtup:', { directory: 'd', quiet: 'q', tmpdir: 'p', 'dry-run': 'u' }); const rnd = (n) => Array.from({ length: n }, () => 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 56)]).join(''); let t = r[0] ?? 'tmp.XXXXXXXXXX'; const m = /(X{3,})(\.[^/X]*)?$/.exec(t); if (!m) { c.err(`mktemp: too few X's in template '${t}'\n`); return 1; } t = t.slice(0, m.index) + rnd(m[1].length) + (m[2] ?? ''); const dir = r[0] === undefined || o.t || o.p !== undefined ? (o.p || c.sh.get('TMPDIR') || '/tmp') : ''; const p = c.abs(dir ? dir.replace(/\/$/, '') + '/' + t : t); if (o.u) { c.out(p + '\n'); return 0; } try { o.d ? c.vfs.mkdir(p, c.who, { mode: 0o700 }) : c.vfs.write(p, '', c.who, { mode: 0o600 }); } catch (e) { if (!o.q) c.err(`mktemp: failed to create ${o.d ? 'directory' : 'file'} via template '${r[0] ?? t}': ${e.message}\n`); return 1; } c.out(p + '\n'); };
cmds.shred = (c) => { const [o, r] = opts(c, 'uvzn:'); need(c, r); for (const a of r) { const p = c.abs(a), n = c.vfs.get(p, { who: c.who }); if (o.v) for (let i = 1; i <= +(o.n ?? 3); i++) c.err(`shred: ${a}: pass ${i}/${o.n ?? 3} (random)...\n`); c.vfs.write(p, Array.from({ length: c.vfs.size(n) }, () => String.fromCharCode(Math.random() * 256)).join(''), c.who, { bin: true }); if (o.u) c.vfs.remove(p, c.who); } };

// ---------- permissions ----------
export function applyMode(spec, n, umask) {
  if (/^[0-7]{1,4}$/.test(spec)) return parseInt(spec, 8); let m = n.mode;
  for (const part of spec.split(',')) {
    const x = /^([ugoa]*)((?:[+\-=](?:[rwxXst]*|[ugo]))+)$/.exec(part); if (!x) return null; const who = x[1] || 'a'; const mask = x[1] ? 0o777 : 0o777 & ~umask;
    for (const [, op, perms] of x[2].matchAll(/([+\-=])([rwxXst]*|[ugo])/g)) {
      let bits = 0; if (/^[ugo]$/.test(perms)) { const v = (m >> { u: 6, g: 3, o: 0 }[perms]) & 7; bits = v | (v << 3) | (v << 6); } else { if (perms.includes('r')) bits |= 0o444; if (perms.includes('w')) bits |= 0o222; if (perms.includes('x') || (perms.includes('X') && (n.t === 'd' || m & 0o111))) bits |= 0o111; }
      let sel = 0; if (/[ua]/.test(who)) sel |= 0o700; if (/[ga]/.test(who)) sel |= 0o070; if (/[oa]/.test(who)) sel |= 0o007; let sp = 0; if (perms.includes('s')) { if (/[ua]/.test(who)) sp |= 0o4000; if (/[ga]/.test(who)) sp |= 0o2000; } if (perms.includes('t')) sp |= 0o1000;
      const b = (bits & sel & mask) | sp; if (op === '+') m |= b; else if (op === '-') m &= ~b; else m = (m & ~sel) | b;
    }
  }
  return m;
}
const recur = (c, a, o, fn) => { const p = c.abs(a); if (!o.R) return fn(p, c.vfs.get(p, { who: c.who })); for (const x of c.vfs.descend(p, c.who)) if (x.node.t !== 'l') fn(x.path, x.node); };
cmds.chmod = (c) => { // "chmod -x file" is a mode, not an option
  const flags = c.args.filter((a) => /^-[Rvcf]+$/.test(a) || a.startsWith('--')).join(''); const r = c.args.filter((a) => !(/^-[Rvcf]+$/.test(a) || a.startsWith('--'))); const o = { R: /R|recursive/.test(flags), v: /v/.test(flags.replace('recursive', '')) };
  if (r.length < 2) throw new Usage(`chmod: missing operand${r.length ? ` after '${r[0]}'` : ''}\nTry 'chmod --help' for more information.`); let code = 0;
  for (const a of r.slice(1)) try { recur(c, a, o, (p, n) => { const m = applyMode(r[0], n, c.vfs.umask); if (m == null) throw new Usage(`chmod: invalid mode: '${r[0]}'\nTry 'chmod --help' for more information.`); const was = n.mode; c.vfs.chmod(p, m, c.who); if (o.v) c.out(`mode of '${c.sh.pretty(p)}' ${was === m ? 'retained as' : 'changed from ' + was.toString(8).padStart(4, '0') + ' (' + modeStr({ ...n, mode: was }).slice(1) + ') to'} ${m.toString(8).padStart(4, '0')} (${modeStr(n).slice(1)})\n`); }); } catch (e) { if (!(e instanceof FSErr)) throw e; c.err(e.code === 'EPERM' ? `chmod: changing permissions of '${a}': ${e.message}\n` : `chmod: cannot access '${a}': ${e.message}\n`); code = 1; }
  return code;
};
cmds.chown = (c) => { const [o, r] = opts(c, 'Rv', { recursive: 'R' }); if (r.length < 2) throw new Usage(`${c.name}: missing operand${r.length ? ` after '${r[0]}'` : ''}\nTry '${c.name} --help' for more information.`); let [u, g] = c.name === 'chgrp' ? ['', r[0]] : r[0].split(/[:.]/); const G = c.sh.users._groups ?? {}; if (u && !c.sh.users[u]) { c.err(`chown: invalid user: '${r[0]}'\n`); return 1; } if (g && !(g in G)) { c.err(`${c.name}: invalid group: '${r[0]}'\n`); return 1; } if (g === '' && u) g = c.sh.users[u].group; let code = 0; for (const a of r.slice(1)) try { recur(c, a, o, (p) => c.vfs.chown(p, u, g, c.who)); } catch (e) { if (!(e instanceof FSErr)) throw e; c.err(e.code === 'EPERM' ? `${c.name}: changing ${u ? 'ownership' : 'group'} of '${a}': ${e.message}\n` : `${c.name}: cannot access '${a}': ${e.message}\n`); code = 1; } return code; };
cmds.chgrp = cmds.chown;
cmds.umask = (c) => { const a = c.args[0]; if (!a) { c.out(c.vfs.umask.toString(8).padStart(4, '0') + '\n'); return 0; } if (a === '-S') { const s = 0o777 & ~c.vfs.umask; c.out(['u', 'g', 'o'].map((k, i) => `${k}=${['r', 'w', 'x'].filter((_, j) => (s >> ((2 - i) * 3)) & (4 >> j)).join('')}`).join(',') + '\n'); return 0; } if (!/^[0-7]{1,4}$/.test(a)) { c.err(`bash: umask: ${a}: octal number out of range\n`); return 1; } c.vfs.umask = parseInt(a, 8); };

// ---------- shell builtins ----------
const esc = (s) => s.replace(/\\(n|t|r|a|b|e|\\|0?[0-7]{1,3}|x[0-9a-fA-F]{1,2})/g, (_, k) => ({ n: '\n', t: '\t', r: '\r', a: '', b: '\b', e: '\x1b', '\\': '\\' }[k] ?? String.fromCharCode(k[0] === 'x' ? parseInt(k.slice(1), 16) : parseInt(k, 8))));
cmds.echo = (c) => { let a = [...c.args], nl = true, e = false; while (/^-[neE]+$/.test(a[0] ?? '')) { const f = a.shift(); if (f.includes('n')) nl = false; if (f.includes('e')) e = true; } const s = a.join(' '); c.out((e ? esc(s) : s) + (nl ? '\n' : '')); };
export function printf(fmt, args) {
  let out = '', i = 0; const f = esc(fmt); const once = () => { out += f.replace(/%([-+ 0#]*)(\*|\d+)?(?:\.(\d+))?([sdiufxXocbeq%])/g, (_, fl, w, pr, t) => { if (t === '%') return '%'; if (w === '*') w = args[i++]; const a = args[i++] ?? ''; let s; if (t === 's' || t === 'b' || t === 'q') { s = t === 'b' ? esc(a) : t === 'q' ? (a === '' ? "''" : /[\x00-\x1f\x7f]/.test(a) ? `$'${a.replace(/[\\']/g, '\\$&').replace(/[\x00-\x1f\x7f]/g, (x) => ({ '\t': '\\t', '\n': '\\n', '\r': '\\r', '\x1b': '\\E' }[x] ?? '\\' + x.charCodeAt(0).toString(8).padStart(3, '0')))}'` : a.replace(/[^\w@%+=:,./-]/g, '\\$&')) : a; if (pr) s = s.slice(0, +pr); } else if (t === 'c') s = a[0] ?? ''; else { const v = a.startsWith("'") || a.startsWith('"') ? a.charCodeAt(1) : Number(a) || 0; s = t === 'f' ? v.toFixed(+(pr ?? 6)) : t === 'e' ? v.toExponential(+(pr ?? 6)) : t === 'x' ? Math.trunc(v).toString(16) : t === 'X' ? Math.trunc(v).toString(16).toUpperCase() : t === 'o' ? Math.trunc(v).toString(8) : String(Math.trunc(v)); if (fl.includes('+') && v >= 0) s = '+' + s; } w = +(w || 0); return fl.includes('-') ? s.padEnd(w) : fl.includes('0') && t !== 's' ? (s[0] === '-' ? '-' + s.slice(1).padStart(w - 1, '0') : s.padStart(w, '0')) : s.padStart(w); }); };
  do once(); while (i < args.length && i > 0 && /%[^%]/.test(f)); return out;
}
cmds.printf = (c) => { let a = [...c.args], v = null; if (a[0] === '-v') { v = a[1]; a = a.slice(2); if (!v || !/^[A-Za-z_]\w*(\[.*\])?$/.test(v)) { c.err(`bash: printf: \`${v ?? ''}': not a valid identifier\n`); return 1; } } if (a[0] === '--') a.shift(); if (!a.length) { c.err('printf: usage: printf [-v var] format [arguments]\n'); return 2; } const s = printf(a[0], a.slice(1)); if (v) c.sh.set(v, s); else c.out(s); };
cmds.true = () => 0; cmds[':'] = () => 0; cmds.false = () => 1;
cmds.export = (c) => { if (c.args[0] === '-n') { for (const k of c.args.slice(1)) c.sh.exported.delete(k.split('=')[0]); return 0; } if (c.args[0] === '-f') { for (const k of c.args.slice(1)) { if (!c.sh.funcs[k]) { c.err(`bash: export: ${k}: not a function\n`); return 1; } c.sh.note('exported-func', k); } return 0; } if (!c.args.length || c.args[0] === '-p') { c.out([...c.sh.exported].sort().map((k) => `declare -x ${k}="${c.sh.vars[k] ?? ''}"\n`).join('')); return; } for (const a of c.args) { const i = a.indexOf('='), add = i > 0 && a[i - 1] === '+'; const k = i < 0 ? a : a.slice(0, add ? i - 1 : i); if (!/^[A-Za-z_]\w*$/.test(k)) { c.err(`bash: export: \`${a}': not a valid identifier\n`); return 1; } if (i >= 0) c.sh.set(k, (add ? c.sh.vars[k] ?? '' : '') + a.slice(i + 1)); c.sh.exported.add(k); c.sh.note('exported', k); } };
// declare, typeset, local and readonly share one parser. Attributes: a A i r x l u.
const dq = (v) => `"${String(v).replace(/(["\\$`])/g, '\\$1')}"`;
export function declLine(sh, k) { const v = sh.vars[k], at = sh.attr[k] ?? ''; let f = (v instanceof Arr ? (v.assoc ? 'A' : 'a') : '') + [...'ilurx'].filter((x) => at.includes(x) || (x === 'x' && sh.exported.has(k))).join(''); f = f || '-'; if (v === undefined) return `declare -${f} ${k}`; if (v instanceof Arr) return `declare -${f} ${k}=(${v.keys().map((x) => `[${x}]=${dq(v.get(x))}`).join(' ')}${v.assoc && v.m.size ? ' ' : ''})`; return `declare -${f} ${k}=${dq(v)}`; }
function declare(c, mode) {
  const sh = c.sh; const on = new Set(), off = new Set(); const ops = []; let print = false, fn = 0, glob = mode === 'g';
  for (const a of c.args) { if (/^[-+][aAirxlupfFgn]+$/.test(a) && !ops.length) { for (const x of a.slice(1)) { if (x === 'p') print = true; else if (x === 'f') fn = 1; else if (x === 'F') fn = 2; else if (x === 'g') glob = true; else (a[0] === '-' ? on : off).add(x); } } else if (/^-/.test(a) && !ops.length) { c.err(`bash: ${c.name}: ${a}: invalid option\n${c.name}: usage: ${c.name} [-aAfFgiIlnrtux] [name[=value] ...]\n`); return 2; } else ops.push(a); }
  if (mode === 'r') on.add('r'); if (mode === 'x') on.add('x');
  if (fn) { const names = ops.length ? ops : Object.keys(sh.funcs).sort(); let code = 0; for (const n of names) { if (!sh.funcs[n]) { code = 1; continue; } c.out(fn === 2 ? (ops.length ? `${n}\n` : `declare -f ${n}\n`) : `${sh.funcSrc?.[n] ?? n + ' ()'}\n`); } return code; }
  if (!ops.length && (print || !on.size)) { const keys = Object.keys(sh.vars).filter((k) => !on.size || [...on].every((x) => (x === 'a' ? sh.vars[k] instanceof Arr && !sh.vars[k].assoc : x === 'A' ? sh.vars[k] instanceof Arr && sh.vars[k].assoc : x === 'x' ? sh.exported.has(k) : (sh.attr[k] ?? '').includes(x)))).sort(); c.out(keys.map((k) => (print || on.size ? declLine(sh, k) : `${k}=${sh.vars[k] instanceof Arr ? '(' + sh.vars[k].vals().map(dq).join(' ') + ')' : /[\s$"'|&;()<>]/.test(sh.vars[k]) ? `'${sh.vars[k]}'` : sh.vars[k]}`) + '\n').join('')); return 0; }
  const local = mode === 'l' || (sh.scopes.length && !glob && mode !== 'x' && mode !== 'r');
  if (mode === 'l' && !sh.scopes.length) { c.err('bash: local: can only be used in a function\n'); return 1; }
  let code = 0;
  for (const raw of ops) {
    const st = raw.startsWith('\0ARR') ? sh.stash.get(raw) : null; const i = raw.indexOf('='); const name = st ? st.name : i > 0 ? raw.slice(0, i) : raw;
    const base = name.replace(/\[.*$/, '');
    if (!/^[A-Za-z_]\w*$/.test(base)) { c.err(`bash: ${c.name}: \`${raw}': not a valid identifier\n`); code = 1; continue; }
    if (print) { if (sh.vars[base] === undefined && !sh.attr[base]) { c.err(`bash: ${c.name}: ${base}: not found\n`); code = 1; } else c.out(declLine(sh, base) + '\n'); continue; }
    if ((sh.attr[base] ?? '').includes('r') && (st || i > 0)) { c.err(`bash: ${base}: readonly variable\n`); code = 1; continue; }
    if (local) { const sc = sh.scopes.at(-1); if (!sc.has(base)) { sc.set(base, sh.vars[base]); sc.set('\0a:' + base, sh.attr[base]); } if (!st && i < 0 && !on.has('a') && !on.has('A')) delete sh.vars[base]; }
    let at = sh.attr[base] ?? ''; for (const x of on) if ('ilur'.includes(x) || x === 'A') at = (at.includes(x) ? at : at + x); for (const x of off) at = at.replace(x, ''); if (on.has('l')) at = at.replace('u', ''); if (on.has('u')) at = at.replace('l', '');
    const ro = at.includes('r'); sh.attr[base] = at.replace('r', ''); if (!sh.attr[base]) delete sh.attr[base];
    if (on.has('A') && !(sh.vars[base] instanceof Arr && sh.vars[base].assoc)) { if (sh.vars[base] instanceof Arr && sh.vars[base].m.size) { c.err(`bash: ${c.name}: ${base}: cannot convert indexed to associative array\n`); code = 1; continue; } sh.vars[base] = new Arr(true); }
    if (on.has('a') && !(sh.vars[base] instanceof Arr)) sh.vars[base] = sh.vars[base] === undefined ? new Arr() : Arr.of([sh.vars[base]]);
    try { if (st) sh.setArr(base, st.vals, st.add); else if (i > 0) { const v = raw.slice(i + 1); if (name.endsWith('+')) { const n = name.slice(0, -1); sh.set(n, (sh.attr[n] ?? '').includes('i') ? String(arith(`(${sh.get(n) || 0})+(${v || 0})`, (x) => sh.get(x), () => {})) : sh.get(n) + v); } else sh.set(name, v); } else if (on.has('i') && sh.vars[base] !== undefined && !(sh.vars[base] instanceof Arr)) sh.set(base, sh.vars[base]); } catch (e) { c.err(`bash: ${e.message}\n`); code = 1; continue; }
    if (ro) sh.attr[base] = (sh.attr[base] ?? '') + 'r';
    if (on.has('x')) { sh.exported.add(base); sh.note('exported', base); } if (off.has('x')) sh.exported.delete(base);
    sh.note('declared', base, [...on].join(''));
  }
  return code;
}
cmds.declare = (c) => declare(c); cmds.typeset = (c) => declare(c); cmds.local = (c) => declare(c, 'l'); cmds.readonly = (c) => declare(c, 'r');
cmds.unset = (c) => { const [o, r] = opts(c, 'vfn'); let code = 0; for (const a of r) { const m = /^([A-Za-z_]\w*)\[(.*)\]$/.exec(a); const b = m ? m[1] : a; if (!/^[A-Za-z_]\w*$/.test(b)) { c.err(`bash: unset: \`${a}': not a valid identifier\n`); code = 1; continue; } if ((c.sh.attr[b] ?? '').includes('r') && !o.f) { c.err(`bash: unset: ${b}: cannot unset: readonly variable\n`); code = 1; continue; } if (m) { const v = c.sh.vars[b]; if (v instanceof Arr) { if (m[2] === '@' || m[2] === '*') delete c.sh.vars[b]; else c.sh.vars[b] = v.without(c.sh.key(b, m[2])); } continue; } if (!o.f && (c.sh.vars[b] !== undefined || o.v)) { delete c.sh.vars[b]; delete c.sh.attr[b]; c.sh.exported.delete(b); c.sh.note('unset', b); } else if (!o.v) delete c.sh.funcs[b]; } return code; };
const SETO = { errexit: 'e', nounset: 'u', xtrace: 'x', pipefail: 'pipefail', noclobber: 'C', verbose: 'v', noglob: 'f', noexec: 'n', allexport: 'a', monitor: 'm', emacs: 'emacs', vi: 'vi', hashall: 'h', braceexpand: 'B', history: 'H' };
cmds.set = (c) => {
  const F = (c.sh.flags ??= {});
  if (!c.args.length) { c.out(Object.entries(c.sh.vars).sort().map(([k, v]) => `${k}=${v instanceof Arr ? '(' + v.keys().map((x) => `[${x}]=${dq(v.get(x))}`).join(' ') + ')' : /[\s$"']/.test(v) ? `'${v}'` : v}\n`).join('')); return; }
  if (c.args[0] === '--') { c.sh.pos = c.args.slice(1); return; }
  for (let i = 0; i < c.args.length; i++) {
    const a = c.args[i]; if (!/^[-+]/.test(a) || a === '-' ) { c.sh.pos = c.args.slice(a === '-' ? i + 1 : i); break; }
    if (a === '--') { c.sh.pos = c.args.slice(i + 1); break; }
    for (const x of a.slice(1)) {
      if (x === 'o') { const nm = c.args[i + 1]; if (nm === undefined || /^[-+]/.test(nm)) { const on = (k) => !!F[SETO[k]] || (k === 'braceexpand' || k === 'hashall' || k === 'history' || k === 'emacs' || k === 'monitor'); c.out(Object.keys(SETO).sort().map((k) => (a[0] === '-' ? `${k.padEnd(15)}\t${on(k) ? 'on' : 'off'}` : `set ${on(k) ? '-' : '+'}o ${k}`) + '\n').join('')); continue; } i++; if (!SETO[nm]) { c.err(`bash: set: ${nm}: invalid option name\n`); return 2; } F[SETO[nm]] = a[0] === '-'; c.sh.note('set-option', nm, a[0] === '-'); continue; }
      if (!'euxvnfaCmhBH'.includes(x)) { c.err(`bash: set: ${a[0]}${x}: invalid option\nset: usage: set [-abefhkmnptuvxBCEHPT] [-o option-name] [--] [-] [arg ...]\n`); return 2; }
      F[x] = a[0] === '-'; c.sh.note('set-option', x, a[0] === '-');
    }
  }
};
cmds.getopts = (c) => {
  const [spec, name, ...given] = c.args; if (!spec || !name) { c.err('getopts: usage: getopts optstring name [arg ...]\n'); return 2; }
  const sh = c.sh, args = given.length ? given : sh.pos, silent = spec.startsWith(':'), sp = spec.replace(/^:/, '');
  let ind = +(sh.get('OPTIND') || 1); const st = (sh.optState && sh.optState.ind === ind) ? sh.optState : (sh.optState = { ind, ch: 1 });
  const done = () => { sh.set(name, '?'); delete sh.vars.OPTARG; sh.optState = null; return 1; };
  const a = args[ind - 1]; if (a === undefined || a === '-' || !a.startsWith('-')) return done(); if (a === '--') { sh.set('OPTIND', ind + 1); return done(); }
  const ch = a[st.ch]; const adv = () => { st.ch++; if (st.ch >= a.length) { st.ind = ++ind; st.ch = 1; } sh.set('OPTIND', ind); };
  const k = sp.indexOf(ch); sh.note('getopts', ch);
  if (k < 0 || ch === ':') { adv(); if (silent) { sh.set(name, '?'); sh.set('OPTARG', ch); } else { c.err(`${sh.scriptName ?? 'bash'}: illegal option -- ${ch}\n`); sh.set(name, '?'); delete sh.vars.OPTARG; } return 0; }
  if (sp[k + 1] === ':') { let v; if (st.ch + 1 < a.length) { v = a.slice(st.ch + 1); st.ind = ++ind; st.ch = 1; } else { v = args[ind]; st.ind = ind += 2; st.ch = 1; } sh.set('OPTIND', ind);
    if (v === undefined) { if (silent) { sh.set(name, ':'); sh.set('OPTARG', ch); } else { c.err(`${sh.scriptName ?? 'bash'}: option requires an argument -- ${ch}\n`); sh.set(name, '?'); delete sh.vars.OPTARG; } return 0; }
    sh.set(name, ch); sh.set('OPTARG', v); return 0; }
  adv(); sh.set(name, ch); delete sh.vars.OPTARG; return 0;
};
const SIGS = { 0: 'EXIT', 1: 'HUP', 2: 'INT', 3: 'QUIT', 6: 'ABRT', 9: 'KILL', 10: 'USR1', 12: 'USR2', 13: 'PIPE', 14: 'ALRM', 15: 'TERM', 17: 'CHLD', 18: 'CONT', 19: 'STOP', 20: 'TSTP' };
cmds.trap = (c) => {
  const a = [...c.args], T = c.sh.traps; const sig = (x) => { const u = String(x).toUpperCase().replace(/^SIG/, ''); if (/^\d+$/.test(u)) return SIGS[u]; return ['EXIT', 'ERR', 'DEBUG', 'RETURN', ...Object.values(SIGS)].includes(u) ? u : null; };
  if (!a.length || a[0] === '-p') { const only = a.slice(1).map(sig); c.out(Object.entries(T).filter(([k]) => !only.length || only.includes(k)).map(([k, v]) => `trap -- '${v.replace(/'/g, "'\\''")}' ${k === 'EXIT' || k === 'ERR' || k === 'DEBUG' || k === 'RETURN' ? k : 'SIG' + k}\n`).join('')); return 0; }
  if (a[0] === '-l') { c.out(Object.entries(SIGS).filter(([k]) => +k).map(([k, v]) => ` ${k}) SIG${v}`).join('\t').replace(/((?:[^\t]*\t){4}[^\t]*)\t/g, '$1\n') + '\n'); return 0; }
  let act = a.shift(); if (/^\d+$/.test(act) && !a.length) { a.push(act); act = '-'; } if (!a.length) { c.err('trap: usage: trap [-lp] [[arg] signal_spec ...]\n'); return 2; }
  let code = 0; for (const x of a) { const s = sig(x); if (!s) { c.err(`bash: trap: ${x}: invalid signal specification\n`); code = 1; continue; } if (s === 'KILL' || s === 'STOP') continue; if (act === '-') delete T[s]; else T[s] = act; c.sh.note('trap-set', s, act); }
  return code;
};
cmds.let = (c) => { if (!c.args.length) { c.err('bash: let: expression expected\n'); return 1; } let v = 0; for (const e of c.args) v = arith(e, (x) => c.sh.get(x), (k, x) => c.sh.set(k, x)); c.sh.note('arith', c.args.join(' ')); return v ? 0 : 1; };
cmds.mapfile = (c) => { const [o, r] = opts(c, 'td:n:s:O:'); const name = r[0] ?? 'MAPFILE'; let L = (c.stdin ?? '').split(o.d === undefined ? '\n' : o.d || '\0'); if (L.at(-1) === '') L.pop(); else if (!o.t && L.length) { /* last line had no newline */ } const dl = o.d === undefined ? '\n' : o.d || '\0'; L = L.map((x, k, A) => (o.t ? x : x + (k < A.length - 1 || (c.stdin ?? '').endsWith(dl) ? dl : ''))); if (o.s) L = L.slice(+o.s); if (o.n && +o.n) L = L.slice(0, +o.n); try { c.sh.setArr(name, o.O ? L.map((x, k) => [String(+o.O + k), x]) : L, !!o.O); } catch (e) { c.err(`bash: ${c.name}: ${e.message}\n`); return 1; } c.sh.note('mapfile', name, L.length); };
cmds.readarray = cmds.mapfile;
const SHOPT = ['autocd', 'cdspell', 'checkwinsize', 'cmdhist', 'dotglob', 'expand_aliases', 'extglob', 'failglob', 'globstar', 'histappend', 'lastpipe', 'nocaseglob', 'nocasematch', 'nullglob', 'progcomp', 'sourcepath'];
const SHOPT_ON = new Set(['checkwinsize', 'cmdhist', 'expand_aliases', 'histappend', 'progcomp', 'sourcepath', 'extglob']);
cmds.shopt = (c) => { const [o, r] = opts(c, 'supqo'); const S = c.sh.shopt; const on = (k) => (S[k] ?? SHOPT_ON.has(k)); if (o.s || o.u) { for (const k of r) { if (!SHOPT.includes(k)) { c.err(`bash: shopt: ${k}: invalid shell option name\n`); return 1; } S[k] = !!o.s; c.sh.note('shopt', k, !!o.s); } if (!r.length) c.out(SHOPT.filter((k) => on(k) === !!o.s).map((k) => `${k.padEnd(15)}\t${o.s ? 'on' : 'off'}\n`).join('')); return 0; } const list = r.length ? r : SHOPT; let code = 0; for (const k of list) { if (!SHOPT.includes(k)) { c.err(`bash: shopt: ${k}: invalid shell option name\n`); code = 1; continue; } if (!on(k)) code = r.length ? 1 : code; if (!o.q) c.out(o.p ? `shopt ${on(k) ? '-s' : '-u'} ${k}\n` : `${k.padEnd(15)}\t${on(k) ? 'on' : 'off'}\n`); } return code; };
cmds.caller = (c) => { const f = c.sh.vars.FUNCNAME; const v = f instanceof Arr ? f.vals() : []; if (v.length < 2) return 1; c.out(`1 ${v[1]}\n`); return 0; };
cmds.exec = async (c) => { if (!c.args.length) return 0; const code = await c.sh.invoke(c.args, c.io); c.exit(code); };
cmds.builtin = (c) => { const [n, ...a] = c.args; if (!n) return 0; if (!BUILTINS.has(n)) { c.err(`bash: builtin: ${n}: not a shell builtin\n`); return 1; } return cmds[n]({ ...c, name: n, args: a }); };
cmds.hash = (c) => { if (c.args[0] === '-r') return 0; c.out('hash: hash table empty\n'); return 0; };
cmds.disown = (c) => { const j = c.sh.jobs.at(-1); if (!j) { c.err('bash: disown: current: no such job\n'); return 1; } c.sh.jobs = c.sh.jobs.filter((x) => x !== j); return 0; };
cmds.times = (c) => { c.out('0m0.041s 0m0.018s\n0m0.312s 0m0.107s\n'); };
cmds.bash = async (c) => { const f = { forced: true }; const a = [...c.args]; let run = null; while (a.length && /^-[a-z]/.test(a[0])) { const o = a.shift().slice(1); for (const x of o) { if (x === 'c') run = a.shift() ?? ''; else if ('xeuvn'.includes(x)) f[x] = true; else if (!'il'.includes(x)) { c.err(`bash: -${x}: invalid option\n`); return 2; } } } if (a[0] === '--version') { c.out('GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)\n'); return 0; }
  if (run !== null) return c.sh.script(run, a[0] ?? 'bash', a.slice(1), c.io, 'bash -c', f); if (a.length) { const p = c.abs(a[0]); let n; try { n = c.vfs.get(p, { who: c.who }); } catch (e) { c.err(`bash: ${a[0]}: ${e.message}\n`); return 127; } if (n.t === 'd') { c.err(`bash: ${a[0]}: Is a directory\n`); return 126; } const t = c.vfs.read(p, c.who); c.sh.note('read', p); if (n.bin) { c.err(`${a[0]}: ${a[0]}: cannot execute binary file\n`); return 126; } if (f.n) return c.sh.checkSyntax(t, a[0], c.io); return c.sh.script(t, a[0], a.slice(1), c.io, p, f); }
  if (c.io.in != null && !c.tty) return c.sh.script(c.io.in, 'bash', [], c.io, 'bash', f); if (c.io.in) return c.sh.script(c.io.in, 'bash', [], c.io, 'bash', f); const cwd = c.sh.cwd, ex = Object.fromEntries([...c.sh.exported].map((k) => [k, c.sh.vars[k]])), u = c.sh.user.name; c.sh.pushFrame('bash', () => { c.sh.login(u); c.sh.cwd = cwd; Object.assign(c.sh.vars, ex); for (const k of Object.keys(ex)) c.sh.exported.add(k); c.sh.vars.PWD = cwd; }); return 0; }; cmds.sh = cmds.dash = cmds.bash;
cmds.env = async (c) => { const a = [...c.args]; const save = { ...c.sh.vars }; while (/^\w+=/.test(a[0] ?? '')) { const s = a.shift(); c.sh.set(s.split('=')[0], s.slice(s.indexOf('=') + 1)); c.sh.exported.add(s.split('=')[0]); } if (a.length) { const r = await c.sh.invoke(a, c.io); c.sh.vars = save; return r; } c.out([...c.sh.exported].map((k) => `${k}=${c.sh.get(k)}\n`).join('')); c.sh.vars = save; };
cmds.printenv = (c) => { if (!c.args.length) return cmds.env(c); let code = 0; for (const k of c.args) if (c.sh.exported.has(k)) c.out(c.sh.get(k) + '\n'); else code = 1; return code; };
cmds.alias = (c) => { const A = c.sh.aliases; if (!c.args.length) { c.out(Object.entries(A).sort().map(([k, v]) => `alias ${k}='${v}'\n`).join('')); return; } let code = 0; for (const a of c.args) { const i = a.indexOf('='); if (i > 0) { A[a.slice(0, i)] = a.slice(i + 1); c.sh.note('alias-set', a.slice(0, i)); } else if (A[a] !== undefined) c.out(`alias ${a}='${A[a]}'\n`); else { c.err(`bash: alias: ${a}: not found\n`); code = 1; } } return code; };
cmds.unalias = (c) => { if (c.args[0] === '-a') { c.sh.aliases = {}; return; } for (const a of c.args) { if (c.sh.aliases[a] === undefined) { c.err(`bash: unalias: ${a}: not found\n`); return 1; } delete c.sh.aliases[a]; } };
cmds.history = (c) => { if (c.args[0] === '-c') { c.sh.history.length = 0; return; } const n = +c.args[0] || 1e9; const h = c.sh.history; c.out(h.map((x, i) => `${String(i + 1).padStart(5)}  ${x}\n`).slice(-n).join('')); };
const KEYWORDS = new Set(['if', 'then', 'else', 'elif', 'fi', 'case', 'esac', 'for', 'select', 'while', 'until', 'do', 'done', 'in', 'function', 'time', '{', '}', '!', '[[', ']]', 'coproc']);
cmds.type = (c) => { const [o, r] = opts(c, 'atf'); let code = 0; for (const a of r) { if (KEYWORDS.has(a)) { c.out(o.t ? 'keyword\n' : `${a} is a shell keyword\n`); continue; } if (c.sh.funcs[a] && !o.t) { c.out(`${a} is a function\n${c.sh.funcSrc?.[a] ?? a + ' ()'}\n`); continue; } const al = c.sh.aliases[a], h = c.sh.find(a); if (al !== undefined) c.out(o.t ? 'alias\n' : `${a} is aliased to \`${al}'\n`); else if (!h || (h.kind === 'path' && !c.vfs.exists(h.path))) { c.err(`bash: type: ${a}: not found\n`); code = 1; } else c.out(o.t ? { builtin: 'builtin', func: 'function', path: 'file' }[h.kind] + '\n' : h.kind === 'builtin' ? `${a} is a shell builtin\n` : h.kind === 'func' ? `${a} is a function\n` : `${a} is ${h.path}\n`); } return code; };
cmds.command = async (c) => { const [o, r] = opts(c, 'vV', {}, { stopAtFirst: true }); if (o.v || o.V) { const h = c.sh.find(r[0]); if (!h) return 1; c.out((h.path ?? r[0]) + '\n'); return 0; } return c.sh.invoke(r, c.io); };
cmds.which = (c) => { const [, r] = opts(c, 'a'); let code = 0; for (const a of r) { const p = c.sh.vars.PATH.split(':').map((d) => d + '/' + a).find((x) => { const n = c.vfs.tryGet(x); return n?.t === 'f' && c.vfs.can(n, 'x', c.who); }); if (p) c.out(p + '\n'); else code = 1; } return code; };
cmds.whereis = (c) => { for (const a of c.args) c.out(`${a}:${['/usr/bin/', '/usr/sbin/', '/usr/local/bin/', '/etc/'].map((d) => d + a).filter((x) => c.vfs.exists(x)).map((x) => ' ' + x).join('')}${MAN[a] ? ` /usr/share/man/man1/${a}.1.gz` : ''}\n`); };
cmds.exit = (c) => { const a = c.args[0]; if (a !== undefined && !/^-?\d+$/.test(a)) { c.err(`bash: exit: ${a}: numeric argument required\n`); return c.exit(2); } return c.exit(((+(a ?? c.sh.code) || 0) % 256 + 256) % 256); };
cmds.logout = cmds.exit;
cmds.return = (c) => { if (!c.sh.scopes.length && !c.sh.sourcing) { c.err("bash: return: can only `return' from a function or sourced script\n"); return 1; } return c.loop('return', ((+(c.args[0] ?? c.sh.code) || 0) % 256 + 256) % 256); }; cmds.break = (c) => c.loop('break', 0, +(c.args[0] ?? 1)); cmds.continue = (c) => c.loop('continue', 0, +(c.args[0] ?? 1));
cmds.shift = (c) => { const a = c.args[0] ?? '1'; if (!/^\d+$/.test(a)) { c.err(/^-\d+$/.test(a) ? `bash: shift: ${a}: shift count out of range\n` : `bash: shift: ${a}: numeric argument required\n`); return 1; } const n = +a; if (n > c.sh.pos.length) return 1; c.sh.pos = c.sh.pos.slice(n); };
cmds.eval = (c) => c.sub(c.args.join(' '));
cmds.source = async (c) => { if (!c.args[0]) { c.err('bash: source: filename argument required\n'); return 2; } const p = c.abs(c.args[0]); const t = c.vfs.read(p, c.who); c.sh.note('sourced', p); const sh = c.sh, bs = sh.vars.BASH_SOURCE, pos = sh.pos; sh.vars.BASH_SOURCE = Arr.of([c.args[0], ...(bs instanceof Arr ? bs.vals() : [])]); if (c.args.length > 1) sh.pos = c.args.slice(1); sh.sourcing = (sh.sourcing ?? 0) + 1; try { return await c.sub(t); } catch (e) { if (e?.constructor?.name === 'LoopSig' && e.kind === 'return') return e.code ?? 0; throw e; } finally { sh.sourcing--; if (bs === undefined) delete sh.vars.BASH_SOURCE; else sh.vars.BASH_SOURCE = bs; if (c.args.length > 1) sh.pos = pos; } }; cmds['.'] = cmds.source;
cmds.read = async (c) => {
  const [o, r] = opts(c, 'rsep:n:N:t:a:d:u:i:'); const d = o.d === undefined ? '\n' : o.d === '' ? '\0' : o.d[0]; let l, eof = false;
  const take = (src) => { if (o.n || o.N) { const k = Math.min(+(o.n ?? o.N), src.length); const cut = o.N ? k : Math.min(k, src.indexOf(d) < 0 ? k : src.indexOf(d)); return [src.slice(0, cut), src.slice(cut + (src[cut] === d && !o.N ? 1 : 0)), false]; } const i = src.indexOf(d); return i < 0 ? [src, '', true] : [src.slice(0, i), src.slice(i + 1), false]; };
  if (c.io.feed) { if (!c.io.feed.s) return 1; [l, c.io.feed.s, eof] = take(c.io.feed.s); }
  else if (c.stdin != null) { if (!c.stdin) return 1; [l, , eof] = take(c.stdin); }
  else { if (o.t !== undefined && +o.t === 0) return 0; l = await c.term.ask(o.p ?? '', { secret: !!o.s }); if (l == null) return 1; if (o.n) l = l.slice(0, +o.n); }
  if (!o.r) l = l.replace(/\\(.)/g, '$1').replace(/\\$/, '');
  const ifs = c.sh.ifs(); const W = [...ifs].filter((x) => ' \t\n'.includes(x)).join(''); const trim = (x) => (W ? x.replace(new RegExp(`^[${W}]+|[${W}]+$`, 'g'), '') : x);
  if (o.a !== undefined) { c.sh.setArr(o.a, ifsSplit(l, ifs).ws); c.sh.note('read', 'array'); return eof && l === '' ? 1 : 0; }
  const names = r.length ? r : ['REPLY'];
  if (names.length === 1 && !r.length) { c.sh.set('REPLY', l); return eof && l === '' ? 1 : 0; }
  let rest = trim(l); const D = [...ifs].filter((x) => !' \t\n'.includes(x)); const sep = new RegExp(W && D.length ? `[${W.replace(/[\]\\^-]/g, '\\$&')}]*[${D.join('').replace(/[\]\\^-]/g, '\\$&')}][${W.replace(/[\]\\^-]/g, '\\$&')}]*|[${W.replace(/[\]\\^-]/g, '\\$&')}]+` : D.length ? `[${D.join('').replace(/[\]\\^-]/g, '\\$&')}]` : `[${(W || ' ').replace(/[\]\\^-]/g, '\\$&')}]+`);
  for (let i = 0; i < names.length; i++) { if (i === names.length - 1) { let v = rest; if (D.length && new RegExp(`[${D.join('').replace(/[\]\\^-]/g, '\\$&')}]$`).test(v) && !v.slice(0, -1).match(sep)) v = v.slice(0, -1); c.sh.set(names[i], v); break; } const m = sep.exec(rest); if (!m) { c.sh.set(names[i], rest); rest = ''; continue; } c.sh.set(names[i], rest.slice(0, m.index)); rest = rest.slice(m.index + m[0].length); }
  return eof && l === '' ? 1 : eof ? 1 : 0;
};
export function test(a, c) {
  const n = (x) => { if (!/^\s*-?\d+\s*$/.test(x)) throw new Usage(`bash: ${c.name}: ${x}: integer expression expected`, 2); return +x; };
  const or = a.indexOf('-o'); if (or > 0) return test(a.slice(0, or), c) || test(a.slice(or + 1), c); const an = a.indexOf('-a'); if (an > 0) return test(a.slice(0, an), c) && test(a.slice(an + 1), c);
  if (a[0] === '!') return !test(a.slice(1), c); if (!a.length) return false; if (a.length === 1) return a[0] !== '';
  if (a.length === 2) { const [f, x] = a; if (f === '-z') return x === ''; if (f === '-n') return x !== ''; const p = c.abs(x), nd = c.vfs.tryGet(p, { who: c.who }), ln = c.vfs.tryGet(p, { follow: false }); const m = { e: () => !!nd, f: () => nd?.t === 'f', d: () => nd?.t === 'd', L: () => ln?.t === 'l', h: () => ln?.t === 'l', r: () => nd && c.vfs.can(nd, 'r', c.who), w: () => nd && c.vfs.can(nd, 'w', c.who), x: () => nd && c.vfs.can(nd, 'x', c.who), s: () => nd && c.vfs.size(nd) > 0, u: () => nd && !!(nd.mode & 0o4000), g: () => nd && !!(nd.mode & 0o2000), k: () => nd && !!(nd.mode & 0o1000), O: () => nd && nd.u === c.who.name, G: () => nd && nd.g === (c.who.group ?? c.who.name), p: () => false, S: () => false, b: () => false, c: () => !!nd && /^\/dev\/(null|tty|zero|random|urandom)$/.test(p), t: () => false, N: () => !!nd }[f[1]]; if (f.length === 2 && m) return !!m(); throw new Usage(`bash: ${c.name}: ${f}: unary operator expected`, 2); }
  if (a.length === 3) { const [x, o, y] = a; const m = { '=': () => x === y, '==': () => x === y, '!=': () => x !== y, '-eq': () => n(x) === n(y), '-ne': () => n(x) !== n(y), '-lt': () => n(x) < n(y), '-le': () => n(x) <= n(y), '-gt': () => n(x) > n(y), '-ge': () => n(x) >= n(y), '<': () => x < y, '>': () => x > y, '-nt': () => { const A = c.vfs.tryGet(c.abs(x)), B = c.vfs.tryGet(c.abs(y)); return !!A && (!B || A.m > B.m); }, '-ot': () => { const A = c.vfs.tryGet(c.abs(x)), B = c.vfs.tryGet(c.abs(y)); return !!B && (!A || A.m < B.m); }, '-ef': () => { const A = c.vfs.tryGet(c.abs(x)), B = c.vfs.tryGet(c.abs(y)); return !!A && A === B; } }[o]; if (m) return m(); throw new Usage(`bash: ${c.name}: ${o}: binary operator expected`, 2); }
  throw new Usage(`bash: ${c.name}: too many arguments`, 2);
}
cmds.test = (c) => +!test(c.args, c);
cmds['['] = (c) => { if (c.args.at(-1) !== ']') { c.err("bash: [: missing `]'\n"); return 2; } return +!test(c.args.slice(0, -1), c); };
cmds.help = (c) => { if (c.args[0]) return cmds.man(c); const b = [...BUILTINS].filter((x) => /^[a-z]/.test(x) && !x.includes('_')).sort(); c.out(`Shell School bash, a simulated shell. These commands are built in:\n\n${columns(b.map((s) => ({ s: '  ' + s, w: s.length + 2 })), c.term?.cols ?? 80)}\nTry 'man ls' for a manual page, 'type cd' to see what a command is,\nor open the Command Guide app for every command with examples.\n`); };
cmds.sleep = async (c) => { if (!c.args.length) throw new Usage("sleep: missing operand\nTry 'sleep --help' for more information."); const m = /^(\d*\.?\d+)([smhd]?)$/.exec(c.args[0]); if (!m) throw new Usage(`sleep: invalid time interval '${c.args[0]}'\nTry 'sleep --help' for more information.`); await c.wait(+m[1] * ({ m: 60, h: 3600, d: 86400 }[m[2]] ?? 1) * 1000); };
cmds.seq = (c) => { const [o, r] = opts({ ...c, args: c.args.map((x) => (/^-\d/.test(x) ? '\0' + x : x)) }, 's:w', {}); const v = r.map((x) => Number(x.replace('\0', ''))); if (!v.length || v.some(Number.isNaN)) throw new Usage(v.length ? `seq: invalid floating point argument: '${r[v.findIndex(Number.isNaN)]}'` : 'seq: missing operand'); const dp = Math.max(0, ...r.slice(0, -1).map((x) => (x.split('.')[1] ?? '').length)); const [a, s, b] = v.length === 1 ? [1, 1, v[0]] : v.length === 2 ? [v[0], 1, v[1]] : v; const out = []; for (let x = a; s > 0 ? x <= b + 1e-9 : x >= b - 1e-9; x += s) { out.push(x.toFixed(dp)); if (out.length > 1e5 || !s) break; } const w = o.w ? Math.max(...out.map((x) => x.length)) : 0; if (out.length) c.out(out.map((x) => x.padStart(w, '0')).join(o.s ?? '\n') + '\n'); };
cmds.yes = async (c) => { const s = (c.args.join(' ') || 'y') + '\n'; if (!c.tty) { c.out(s.repeat(2000)); return; } for (;;) { c.out(s.repeat(4)); await c.wait(30); } };

// ---------- manual ----------
export function manPage(name) {
  const m = MAN[name]; if (!m) return null; const wrap = (t, ind, w = 74) => { const out = []; let l = ''; for (const x of t.split(' ')) { if ((l + ' ' + x).length > w - ind) { out.push(l); l = x; } else l = l ? l + ' ' + x : x; } out.push(l); return out.map((q) => ' '.repeat(ind) + q).join('\n'); };
  const T = name.toUpperCase() + `(${m.sec ?? 1})`; const H = (s) => `${C.b}${s}${C.r}\n`;
  let s = `${T}${'User Commands'.padStart(Math.floor((78 + 13) / 2) - T.length)}${T.padStart(78 - Math.floor((78 + 13) / 2))}\n\n${H('NAME')}       ${name} - ${m.sum}\n\n${H('SYNOPSIS')}${m.syn.split('\n').map((x) => '       ' + x).join('\n')}\n\n${H('DESCRIPTION')}${wrap(m.desc ?? m.sum[0].toUpperCase() + m.sum.slice(1) + '.', 7)}\n`;
  if (m.opts?.length) s += `\n${H('OPTIONS')}` + m.opts.map(([f, d]) => `       ${C.b}${f}${C.r}\n${wrap(d, 14)}\n`).join('\n');
  if (m.ex?.length) s += `\n${H('EXAMPLES')}` + m.ex.map(([x, d]) => `       ${C.grn}${x}${C.r}\n${wrap(d, 14)}\n`).join('\n');
  if (m.see) s += `\n${H('SEE ALSO')}       ${m.see}\n`; return s + `\nShell School${T.padStart(66)}\n`;
}
cmds.man = async (c) => { const [o, r] = opts(c, 'kf'); if (o.f && r.length) return cmds.whatis({ ...c, args: r }); if (!r.length) { c.out('What manual page do you want?\nFor example, try \'man man\'.\n'); return 1; } if (o.k) { const q = r[0].toLowerCase(); const hit = Object.entries(MAN).filter(([k, m]) => k.includes(q) || m.sum.toLowerCase().includes(q)); if (!hit.length) { c.out(`${r[0]}: nothing appropriate.\n`); return 16; } c.out(hit.map(([k, m]) => `${k} (${m.sec ?? 1})`.padEnd(21) + `- ${m.sum}\n`).join('')); return 0; } const name = /^\d$/.test(r[0]) ? r[1] : r[0]; const p = manPage(name); if (!p) { c.err(`No manual entry for ${name}\n`); return 16; } c.sh.note('man', name); if (c.tty) await c.term.pager(p, { title: `Manual page ${name}(${MAN[name].sec ?? 1})`, man: true }); else c.out(p.replace(/\x1b\[[\d;]*m/g, '')); };
cmds.apropos = (c) => cmds.man({ ...c, args: ['-k', ...c.args] });
cmds.whatis = (c) => { let code = 0; for (const a of c.args) if (MAN[a]) c.out(`${a} (${MAN[a].sec ?? 1})`.padEnd(21) + `- ${MAN[a].sum}\n`); else { c.err(`${a}: nothing appropriate.\n`); code = 16; } return code; };

// Every external command answers --help from its manual entry.
export function withHelp() {
  for (const k of Object.keys(cmds)) {
    const fn = cmds[k]; if (['echo', 'printf', '[', 'test', 'cowsay'].includes(k)) continue;
    cmds[k] = (c) => { if (c.args.includes('--help') && MAN[k] && k !== 'sed' && c.args.indexOf('--help') === c.args.length - 1 && (k !== 'sudo' && k !== 'xargs' || c.args.length === 1)) { const m = MAN[k]; c.out(`Usage: ${m.syn.replace(/\n/g, '\n  or:  ')}\n${m.sum[0].toUpperCase() + m.sum.slice(1)}.\n\n` + (m.opts ?? []).map(([f, d]) => (f.length > 21 ? `  ${f}\n${' '.repeat(26)}` : `  ${f}`.padEnd(26)) + d + '\n').join('')); c.sh.note('help', k); return 0; } if (c.args[0] === '--version' && !fn.ownVersion && !['sed', 'awk', 'gawk', 'jq'].includes(k)) { c.out(`${k} (Shell School simulation) 1.0\n`); return 0; } return fn(c); };
  }
}
export { complete };
