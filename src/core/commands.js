// Core file, text and session commands. Behaviour and messages follow GNU coreutils.
import { FSErr, basename, dirname, modeStr, octal, toBytes, normalize } from './vfs.js';
import { Usage, opts, complete, BUILTINS } from './shell.js';
import { MAN } from './man.js';

export const PERF = {};
export const C = { r: '\x1b[0m', b: '\x1b[1m', dir: '\x1b[1;34m', exe: '\x1b[1;32m', link: '\x1b[1;36m', arc: '\x1b[1;31m', img: '\x1b[1;35m', red: '\x1b[1;31m', grn: '\x1b[32m', cyn: '\x1b[36m', mag: '\x1b[35m', yel: '\x1b[33m', dim: '\x1b[2m', bad: '\x1b[40;31;1m', stk: '\x1b[30;42m', suid: '\x1b[37;41m' };
export const cmds = Object.create(null);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const p2 = (n) => String(n).padStart(2, '0');
export const lines = (t) => { if (t === '') return []; const a = t.split('\n'); if (a.at(-1) === '') a.pop(); return a; };
export const human = (n) => { if (n < 1024) return String(n); const u = 'KMGTP'; let i = -1; do { n /= 1024; i++; } while (n >= 1024 && i < 4); return (n < 10 ? (Math.ceil(n * 10) / 10).toFixed(1) : String(Math.ceil(n))) + u[i]; };
const uniqErr = (c, op, path, e) => { c.err(`${c.name}: ${op} '${path}': ${e.message}\n`); };
export function strftime(f, ms) {
  const d = new Date(ms); const Y = d.getUTCFullYear(), m = d.getUTCMonth(), D = d.getUTCDate(), H = d.getUTCHours(), M = d.getUTCMinutes(), S = d.getUTCSeconds(), w = d.getUTCDay();
  const yday = Math.floor((Date.UTC(Y, m, D) - Date.UTC(Y, 0, 1)) / 864e5) + 1; const FD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], FM = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const map = { Y, m: p2(m + 1), d: p2(D), e: String(D).padStart(2), H: p2(H), I: p2(H % 12 || 12), M: p2(M), S: p2(S), y: p2(Y % 100), a: DAY[w], A: FD[w], b: MON[m], h: MON[m], B: FM[m], j: String(yday).padStart(3, '0'), p: H < 12 ? 'AM' : 'PM', Z: 'UTC', z: '+0000', u: w || 7, w, s: Math.floor(ms / 1000), n: '\n', t: '\t', '%': '%', N: String(ms % 1000).padStart(3, '0') + '000000' };
  return f.replace(/%F/g, '%Y-%m-%d').replace(/%T/g, '%H:%M:%S').replace(/%R/g, '%H:%M').replace(/%D/g, '%m/%d/%y').replace(/%c/g, '%a %b %e %H:%M:%S %Y').replace(/%x/g, '%m/%d/%Y').replace(/%X/g, '%H:%M:%S').replace(/%(.)/g, (_, k) => map[k] ?? '%' + k);
}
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
cmds.date = (c) => { const [o, r] = opts(c, 'uId:R', { utc: 'u', 'date:': 'd', 'iso-8601': 'I' }); let t = c.sh.now(); if (o.d) { const p = o.d.startsWith('@') ? +o.d.slice(1) * 1000 : Date.parse(/\d:\d/.test(o.d) ? o.d + ' UTC' : o.d); const rel = /^(yesterday|tomorrow|now|today)$/.exec(o.d); if (rel) t += { yesterday: -864e5, tomorrow: 864e5 }[rel[1]] ?? 0; else if (relDate(o.d, t)) t = relDate(o.d, t); else if (Number.isNaN(p)) { c.err(`date: invalid date '${o.d}'\n`); return 1; } else t = p; } c.out(strftime(r[0]?.startsWith('+') ? r[0].slice(1) : o.I ? '%F' : '%a %b %e %H:%M:%S %Z %Y', t) + '\n'); };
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
const SIG = [[/^\x7fELF/, 'ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0, stripped'], [/^MZ/, 'PE32+ executable (GUI) x86-64, for MS Windows, 6 sections'], [/^\x89PNG/, 'PNG image data, 1280 x 720, 8-bit/color RGBA, non-interlaced'], [/^\xff\xd8\xff/, 'JPEG image data, JFIF standard 1.01, aspect ratio, density 72x72, segment length 16, baseline, precision 8, 1600x1200, components 3'], [/^GIF8/, 'GIF image data, version 89a, 480 x 270'], [/^%PDF-(\d\.\d)/, (m) => `PDF document, version ${m[1]}`], [/^PK\x03\x04/, 'Zip archive data, at least v2.0 to extract, compression method=store'], [/^\x1f\x8b/, 'gzip compressed data, from Unix'], [/^SQLite format 3/, 'SQLite 3.x database']];
export function fileType(n) {
  if (n.t === 'd') return n.mode & 0o1000 ? 'sticky, directory' : 'directory'; if (n.t === 'l') return `symbolic link to ${n.target}`; const d = n.dyn ? n.dyn() : n.data; if (!d.length) return 'empty';
  for (const [re, t] of SIG) { const m = re.exec(d); if (m) return typeof t === 'function' ? t(m) : t; }
  if (d.slice(257, 262) === 'ustar') return 'POSIX tar archive (GNU)';
  if (/^#!\s*\/(usr\/)?bin\/(env )?(ba)?sh/.test(d)) return 'Bourne-Again shell script, ASCII text executable'; if (/^#!.*python/.test(d)) return 'Python script, ASCII text executable'; if (/^<\?php/.test(d)) return 'PHP script, ASCII text'; if (/^\s*<!doctype html|^\s*<html/i.test(d)) return 'HTML document, ASCII text'; if (/^\s*[[{]/.test(d) && /[\]}]\s*$/.test(d)) return 'JSON text data'; if (/^-----BEGIN OPENSSH PRIVATE KEY/.test(d)) return 'OpenSSH private key';
  if (n.bin) return 'data'; if (/\.csv$/.test('')) return 'CSV text'; return (/[^\x00-\x7f]/.test(d) ? 'Unicode text, UTF-8 text' : 'ASCII text') + (d.split('\n').some((l) => l.length > 300) ? ', with very long lines' : '');
}
cmds.file = (c) => { const [o, r] = opts(c, 'bi', { brief: 'b' }); if (!r.length) throw new Usage('Usage: file [-b] [file ...]'); const w = Math.max(...r.map((x) => x.length)); for (const a of r) { let t; try { const n = c.vfs.get(c.abs(a), { who: c.who, follow: false }); t = n.t === 'f' && !c.vfs.can(n, 'r', c.who) ? 'regular file, no read permission' : fileType(n); c.sh.note('filetype', c.abs(a)); } catch { t = `cannot open \`${a}' (No such file or directory)`; } c.out((o.b ? '' : `${a}:`.padEnd(w + 2)) + t + '\n'); } };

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
  const mv = c.name === 'mv'; const [o, r0] = opts(c, mv ? 'finvut:' : 'rRapfinvut:', { recursive: 'r', archive: 'a', force: 'f', interactive: 'i', 'no-clobber': 'n', verbose: 'v', preserve: 'p', update: 'u', 'target-directory:': 't' });
  const r = o.t ? [...r0, o.t] : r0; need(c, r, 2); const to = r.at(-1), src = r.slice(0, -1), tp = c.abs(to); const tn = c.vfs.tryGet(tp, { who: c.who }); let code = 0;
  if (src.length > 1 && tn?.t !== 'd') { c.err(`${c.name}: target '${to}'${tn ? ' is not a directory' : ': No such file or directory'}\n`); return 1; }
  return (async () => {
    for (const a of src) {
      const p = c.abs(a); let dest = tp, label = to;
      try {
        const n = c.vfs.get(p, { who: c.who, follow: !mv }); if (tn?.t === 'd') { dest = normalize(basename(p), tp); label = to.replace(/\/$/, '') + '/' + basename(p); } else if (to.endsWith('/')) throw Object.assign(new FSErr('ENOTDIR'), { cr: true });
        if (n.t === 'd' && !mv && !(o.r || o.R || o.a)) { c.err(`cp: -r not specified; omitting directory '${a}'\n`); code = 1; continue; }
        if (p === dest) { c.err(`${c.name}: '${a}' and '${label}' are the same file\n`); code = 1; continue; }
        if (n.t === 'd' && (dest + '/').startsWith(p + '/')) { c.err(`${c.name}: cannot ${mv ? 'move' : 'copy'} ${mv ? `'${a}' to a subdirectory of itself, '${label}'` : `a directory, '${a}', into itself, '${label}'`}\n`); code = 1; continue; }
        const ex = c.vfs.tryGet(dest, { who: c.who }); if (ex) { if (o.n) continue; if (o.i && !/^y/i.test(await c.term.ask(`${c.name}: overwrite '${label}'? `))) continue; if (ex.t === 'd' && n.t !== 'd') { c.err(`${c.name}: cannot overwrite directory '${label}' with non-directory\n`); code = 1; continue; } }
        if (!mv) c.sh.note('read', p);
        fn(p, dest, o); if (o.v) c.out(mv ? `renamed '${a}' -> '${label}'\n` : `'${a}' -> '${label}'\n`);
      } catch (e) { if (!(e instanceof FSErr)) throw e; const src404 = !c.vfs.tryGet(p, { who: c.who, follow: false }); c.err(e.code === 'EACCES' && !src404 && !mv && !c.vfs.can(c.vfs.get(p), 'r', c.who) ? `cp: cannot open '${a}' for reading: Permission denied\n` : src404 ? `${c.name}: cannot stat '${a}': ${e.message}\n` : mv ? `mv: cannot move '${a}' to '${label}': ${e.message}\n` : `cp: cannot create regular file '${label}': ${e.message}\n`); code = 1; }
    }
    return code;
  })();
}
cmds.cp = (c) => transfer(c, (a, b, o) => c.vfs.copy(a, b, c.who, !!(o.p || o.a)));
cmds.mv = (c) => transfer(c, (a, b) => c.vfs.move(a, b, c.who));
cmds.ln = (c) => { const [o, r] = opts(c, 'sfv', { symbolic: 's', force: 'f' }); need(c, r); const t = r[0]; let l = r[1] ?? basename(t); if (c.vfs.tryGet(c.abs(l), { who: c.who })?.t === 'd') l = l.replace(/\/$/, '') + '/' + basename(t); try { if (o.f && c.vfs.tryGet(c.abs(l), { follow: false })) c.vfs.remove(c.abs(l), c.who); c.vfs.link(o.s ? t : c.abs(t), c.abs(l), c.who, { hard: !o.s }); if (o.v) c.out(`'${l}' ${o.s ? '->' : '=>'} '${t}'\n`); } catch (e) { c.err(e.code === 'EPERM' ? `ln: ${t}: hard link not allowed for directory\n` : `ln: failed to ${e.code === 'ENOENT' ? 'access' : 'create ' + (o.s ? 'symbolic' : 'hard') + ' link'} '${e.code === 'ENOENT' ? t : l}': ${e.message}\n`); return 1; } };
cmds.readlink = (c) => { const [o, r] = opts(c, 'fn'); const p = c.abs(r[0] ?? ''); const n = c.vfs.tryGet(p, { follow: false }); if (o.f) { c.out(c.vfs.real(p) + '\n'); return 0; } if (n?.t !== 'l') return 1; c.out(n.target + '\n'); };
cmds.realpath = (c) => { need(c, c.args); let code = 0; for (const a of c.args) try { c.out(c.vfs.real(c.abs(a), { who: c.who }) + '\n'); } catch (e) { c.err(`realpath: ${a}: ${e.message}\n`); code = 1; } return code; };
cmds.basename = (c) => { need(c, c.args); let b = basename(c.args[0].replace(/\/+$/, '') || '/'); const s = c.args[1]; if (s && b.endsWith(s) && b !== s) b = b.slice(0, -s.length); c.out(b + '\n'); };
cmds.dirname = (c) => { need(c, c.args); const p = c.args[0].replace(/\/+$/, ''); c.out((p.includes('/') ? dirname(p) : '.') + '\n'); };
cmds.mktemp = (c) => { const [o] = opts(c, 'd'); const p = '/tmp/tmp.' + Array.from({ length: 10 }, () => 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 56)]).join(''); o.d ? c.vfs.mkdir(p, c.who, { mode: 0o700 }) : c.vfs.write(p, '', c.who, { mode: 0o600 }); c.out(p + '\n'); };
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
  let out = '', i = 0; const f = esc(fmt); const once = () => { out += f.replace(/%([-+ 0#]*)(\*|\d+)?(?:\.(\d+))?([sdiufxXocbeq%])/g, (_, fl, w, pr, t) => { if (t === '%') return '%'; if (w === '*') w = args[i++]; const a = args[i++] ?? ''; let s; if (t === 's' || t === 'b' || t === 'q') { s = t === 'b' ? esc(a) : a; if (pr) s = s.slice(0, +pr); } else if (t === 'c') s = a[0] ?? ''; else { const v = a.startsWith("'") || a.startsWith('"') ? a.charCodeAt(1) : Number(a) || 0; s = t === 'f' ? v.toFixed(+(pr ?? 6)) : t === 'e' ? v.toExponential(+(pr ?? 6)) : t === 'x' ? Math.trunc(v).toString(16) : t === 'X' ? Math.trunc(v).toString(16).toUpperCase() : t === 'o' ? Math.trunc(v).toString(8) : String(Math.trunc(v)); if (fl.includes('+') && v >= 0) s = '+' + s; } w = +(w || 0); return fl.includes('-') ? s.padEnd(w) : fl.includes('0') && t !== 's' ? (s[0] === '-' ? '-' + s.slice(1).padStart(w - 1, '0') : s.padStart(w, '0')) : s.padStart(w); }); };
  do once(); while (i < args.length && i > 0 && /%[^%]/.test(f)); return out;
}
cmds.printf = (c) => { if (!c.args.length) { c.err('printf: usage: printf [-v var] format [arguments]\n'); return 2; } c.out(printf(c.args[0], c.args.slice(1))); };
cmds.true = () => 0; cmds[':'] = () => 0; cmds.false = () => 1;
cmds.export = (c) => { if (!c.args.length || c.args[0] === '-p') { c.out([...c.sh.exported].sort().map((k) => `declare -x ${k}="${c.sh.vars[k] ?? ''}"\n`).join('')); return; } for (const a of c.args) { const i = a.indexOf('='); const k = i < 0 ? a : a.slice(0, i); if (!/^[A-Za-z_]\w*$/.test(k)) { c.err(`bash: export: \`${a}': not a valid identifier\n`); return 1; } if (i >= 0) c.sh.set(k, a.slice(i + 1)); c.sh.exported.add(k); c.sh.note('exported', k); } };
cmds.local = (c) => { for (const a of c.args) { const i = a.indexOf('='); if (i > 0) c.sh.set(a.slice(0, i), a.slice(i + 1)); } };
cmds.unset = (c) => { for (const a of c.args.filter((x) => x !== '-v' && x !== '-f')) { delete c.sh.vars[a]; delete c.sh.funcs[a]; c.sh.exported.delete(a); } };
cmds.set = (c) => { if (!c.args.length) c.out(Object.entries(c.sh.vars).sort().map(([k, v]) => `${k}=${/[\s$"']/.test(v) ? `'${v}'` : v}\n`).join('')); else if (c.args[0] === '--') c.sh.pos = c.args.slice(1); else { const F = (c.sh.flags ??= {}); for (let i = 0; i < c.args.length; i++) { const a = c.args[i]; if (!/^[-+]/.test(a)) { c.sh.pos = c.args.slice(i); break; } if (/^[-+]o$/.test(a)) { i++; continue; } for (const x of a.slice(1)) F[x] = a[0] === '-'; } } };
cmds.bash = async (c) => { const f = { forced: true }; const a = [...c.args]; let run = null; while (a.length && /^-[a-z]/.test(a[0])) { const o = a.shift().slice(1); for (const x of o) { if (x === 'c') run = a.shift() ?? ''; else if ('xeuvn'.includes(x)) f[x] = true; else if (!'il'.includes(x)) { c.err(`bash: -${x}: invalid option\n`); return 2; } } } if (a[0] === '--version') { c.out('GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)\n'); return 0; }
  if (run !== null) return c.sh.script(run, a[0] ?? 'bash', a.slice(1), c.io, 'bash -c', f); if (a.length) { const p = c.abs(a[0]); let n; try { n = c.vfs.get(p, { who: c.who }); } catch (e) { c.err(`bash: ${a[0]}: ${e.message}\n`); return 127; } if (n.t === 'd') { c.err(`bash: ${a[0]}: Is a directory\n`); return 126; } const t = c.vfs.read(p, c.who); c.sh.note('read', p); if (n.bin) { c.err(`${a[0]}: ${a[0]}: cannot execute binary file\n`); return 126; } if (f.n) return c.sh.checkSyntax(t, a[0], c.io); return c.sh.script(t, a[0], a.slice(1), c.io, p, f); }
  if (c.io.in != null && !c.tty) return c.sh.script(c.io.in, 'bash', [], c.io, 'bash', f); if (c.io.in) return c.sh.script(c.io.in, 'bash', [], c.io, 'bash', f); const cwd = c.sh.cwd, ex = Object.fromEntries([...c.sh.exported].map((k) => [k, c.sh.vars[k]])), u = c.sh.user.name; c.sh.pushFrame('bash', () => { c.sh.login(u); c.sh.cwd = cwd; Object.assign(c.sh.vars, ex); for (const k of Object.keys(ex)) c.sh.exported.add(k); c.sh.vars.PWD = cwd; }); return 0; }; cmds.sh = cmds.dash = cmds.bash;
cmds.env = async (c) => { const a = [...c.args]; const save = { ...c.sh.vars }; while (/^\w+=/.test(a[0] ?? '')) { const s = a.shift(); c.sh.set(s.split('=')[0], s.slice(s.indexOf('=') + 1)); c.sh.exported.add(s.split('=')[0]); } if (a.length) { const r = await c.sh.invoke(a, c.io); c.sh.vars = save; return r; } c.out([...c.sh.exported].map((k) => `${k}=${c.sh.get(k)}\n`).join('')); c.sh.vars = save; };
cmds.printenv = (c) => { if (!c.args.length) return cmds.env(c); let code = 0; for (const k of c.args) if (c.sh.exported.has(k)) c.out(c.sh.get(k) + '\n'); else code = 1; return code; };
cmds.alias = (c) => { const A = c.sh.aliases; if (!c.args.length) { c.out(Object.entries(A).sort().map(([k, v]) => `alias ${k}='${v}'\n`).join('')); return; } let code = 0; for (const a of c.args) { const i = a.indexOf('='); if (i > 0) { A[a.slice(0, i)] = a.slice(i + 1); c.sh.note('alias-set', a.slice(0, i)); } else if (A[a] !== undefined) c.out(`alias ${a}='${A[a]}'\n`); else { c.err(`bash: alias: ${a}: not found\n`); code = 1; } } return code; };
cmds.unalias = (c) => { if (c.args[0] === '-a') { c.sh.aliases = {}; return; } for (const a of c.args) { if (c.sh.aliases[a] === undefined) { c.err(`bash: unalias: ${a}: not found\n`); return 1; } delete c.sh.aliases[a]; } };
cmds.history = (c) => { if (c.args[0] === '-c') { c.sh.history.length = 0; return; } const n = +c.args[0] || 1e9; const h = c.sh.history; c.out(h.map((x, i) => `${String(i + 1).padStart(5)}  ${x}\n`).slice(-n).join('')); };
cmds.type = (c) => { const [o, r] = opts(c, 'at'); let code = 0; for (const a of r) { const al = c.sh.aliases[a], h = c.sh.find(a); if (al !== undefined) c.out(o.t ? 'alias\n' : `${a} is aliased to \`${al}'\n`); else if (!h || (h.kind === 'path' && !c.vfs.exists(h.path))) { c.err(`bash: type: ${a}: not found\n`); code = 1; } else c.out(o.t ? { builtin: 'builtin', func: 'function', path: 'file' }[h.kind] + '\n' : h.kind === 'builtin' ? `${a} is a shell builtin\n` : h.kind === 'func' ? `${a} is a function\n` : `${a} is ${h.path}\n`); } return code; };
cmds.command = async (c) => { const [o, r] = opts(c, 'vV', {}, { stopAtFirst: true }); if (o.v || o.V) { const h = c.sh.find(r[0]); if (!h) return 1; c.out((h.path ?? r[0]) + '\n'); return 0; } return c.sh.invoke(r, c.io); };
cmds.which = (c) => { const [, r] = opts(c, 'a'); let code = 0; for (const a of r) { const p = c.sh.vars.PATH.split(':').map((d) => d + '/' + a).find((x) => { const n = c.vfs.tryGet(x); return n?.t === 'f' && c.vfs.can(n, 'x', c.who); }); if (p) c.out(p + '\n'); else code = 1; } return code; };
cmds.whereis = (c) => { for (const a of c.args) c.out(`${a}:${['/usr/bin/', '/usr/sbin/', '/usr/local/bin/', '/etc/'].map((d) => d + a).filter((x) => c.vfs.exists(x)).map((x) => ' ' + x).join('')}${MAN[a] ? ` /usr/share/man/man1/${a}.1.gz` : ''}\n`); };
cmds.exit = (c) => c.exit(+(c.args[0] ?? c.sh.code) || 0);
cmds.logout = cmds.exit;
cmds.return = (c) => c.loop('return', +(c.args[0] ?? c.sh.code)); cmds.break = (c) => c.loop('break'); cmds.continue = (c) => c.loop('continue');
cmds.shift = (c) => { c.sh.pos = c.sh.pos.slice(+(c.args[0] ?? 1)); };
cmds.eval = (c) => c.sub(c.args.join(' '));
cmds.source = async (c) => { if (!c.args[0]) { c.err('bash: source: filename argument required\n'); return 2; } const p = c.abs(c.args[0]); const t = c.vfs.read(p, c.who); c.sh.note('sourced', p); return c.sub(t); }; cmds['.'] = cmds.source;
cmds.read = async (c) => { const [o, r] = opts(c, 'rp:sn:t:'); let l; if (c.io.feed) { if (!c.io.feed.s) return 1; const i = c.io.feed.s.indexOf('\n'); l = i < 0 ? c.io.feed.s : c.io.feed.s.slice(0, i); c.io.feed.s = i < 0 ? '' : c.io.feed.s.slice(i + 1); } else if (c.stdin != null) { if (!c.stdin) return 1; l = c.stdin.split('\n')[0]; } else l = await c.term.ask(o.p ?? '', { secret: !!o.s }); const names = r.length ? r : ['REPLY']; const parts = l.trim().split(/\s+/); names.forEach((n, i) => c.sh.set(n, i === names.length - 1 ? (names.length === 1 ? l.trim() : parts.slice(i).join(' ')) : parts[i] ?? '')); };
export function test(a, c) {
  const n = (x) => { if (!/^\s*-?\d+\s*$/.test(x)) throw new Usage(`bash: ${c.name}: ${x}: integer expression expected`, 2); return +x; };
  const or = a.indexOf('-o'); if (or > 0) return test(a.slice(0, or), c) || test(a.slice(or + 1), c); const an = a.indexOf('-a'); if (an > 0) return test(a.slice(0, an), c) && test(a.slice(an + 1), c);
  if (a[0] === '!') return !test(a.slice(1), c); if (!a.length) return false; if (a.length === 1) return a[0] !== '';
  if (a.length === 2) { const [f, x] = a; if (f === '-z') return x === ''; if (f === '-n') return x !== ''; const p = c.abs(x), nd = c.vfs.tryGet(p, { who: c.who }), ln = c.vfs.tryGet(p, { follow: false }); const m = { e: () => !!nd, f: () => nd?.t === 'f', d: () => nd?.t === 'd', L: () => ln?.t === 'l', h: () => ln?.t === 'l', r: () => nd && c.vfs.can(nd, 'r', c.who), w: () => nd && c.vfs.can(nd, 'w', c.who), x: () => nd && c.vfs.can(nd, 'x', c.who), s: () => nd && c.vfs.size(nd) > 0, u: () => nd && !!(nd.mode & 0o4000) }[f[1]]; if (f.length === 2 && m) return !!m(); throw new Usage(`bash: ${c.name}: ${f}: unary operator expected`, 2); }
  if (a.length === 3) { const [x, o, y] = a; const m = { '=': () => x === y, '==': () => x === y, '!=': () => x !== y, '-eq': () => n(x) === n(y), '-ne': () => n(x) !== n(y), '-lt': () => n(x) < n(y), '-le': () => n(x) <= n(y), '-gt': () => n(x) > n(y), '-ge': () => n(x) >= n(y), '<': () => x < y, '>': () => x > y, '-nt': () => (c.vfs.tryGet(c.abs(x))?.m ?? 0) > (c.vfs.tryGet(c.abs(y))?.m ?? 0) }[o]; if (m) return m(); throw new Usage(`bash: ${c.name}: ${o}: binary operator expected`, 2); }
  throw new Usage(`bash: ${c.name}: too many arguments`, 2);
}
cmds.test = (c) => +!test(c.args, c);
cmds['['] = (c) => { if (c.args.at(-1) !== ']') { c.err("bash: [: missing `]'\n"); return 2; } return +!test(c.args.slice(0, -1), c); };
cmds.help = (c) => { if (c.args[0]) return cmds.man(c); const b = [...BUILTINS].filter((x) => /^[a-z]/.test(x) && !x.includes('_')).sort(); c.out(`Shell School bash, a simulated shell. These commands are built in:\n\n${columns(b.map((s) => ({ s: '  ' + s, w: s.length + 2 })), c.term?.cols ?? 80)}\nTry 'man ls' for a manual page, 'type cd' to see what a command is,\nor open the Command Guide app for every command with examples.\n`); };
cmds.sleep = async (c) => { if (!c.args.length) throw new Usage("sleep: missing operand\nTry 'sleep --help' for more information."); const m = /^(\d*\.?\d+)([smhd]?)$/.exec(c.args[0]); if (!m) throw new Usage(`sleep: invalid time interval '${c.args[0]}'\nTry 'sleep --help' for more information.`); await c.wait(+m[1] * ({ m: 60, h: 3600, d: 86400 }[m[2]] ?? 1) * 1000); };
cmds.seq = (c) => { const [o, r] = opts({ ...c, args: c.args.map((x) => (/^-\d/.test(x) ? '\0' + x : x)) }, 's:w', {}); const v = r.map((x) => Number(x.replace('\0', ''))); if (!v.length || v.some(Number.isNaN)) throw new Usage(v.length ? `seq: invalid floating point argument: '${r[v.findIndex(Number.isNaN)]}'` : 'seq: missing operand'); const [a, s, b] = v.length === 1 ? [1, 1, v[0]] : v.length === 2 ? [v[0], 1, v[1]] : v; const out = []; for (let x = a; s > 0 ? x <= b + 1e-9 : x >= b - 1e-9; x += s) { out.push(String(+x.toFixed(10))); if (out.length > 1e5 || !s) break; } const w = o.w ? Math.max(...out.map((x) => x.length)) : 0; if (out.length) c.out(out.map((x) => x.padStart(w, '0')).join(o.s ?? '\n') + '\n'); };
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
    cmds[k] = (c) => { if (c.args.includes('--help') && MAN[k] && c.args.indexOf('--help') === c.args.length - 1 && (k !== 'sudo' && k !== 'xargs' || c.args.length === 1)) { const m = MAN[k]; c.out(`Usage: ${m.syn.replace(/\n/g, '\n  or:  ')}\n${m.sum[0].toUpperCase() + m.sum.slice(1)}.\n\n` + (m.opts ?? []).map(([f, d]) => (f.length > 21 ? `  ${f}\n${' '.repeat(26)}` : `  ${f}`.padEnd(26)) + d + '\n').join('')); c.sh.note('help', k); return 0; } if (c.args[0] === '--version') { c.out(`${k} (Shell School simulation) 1.0\n`); return 0; } return fn(c); };
  }
}
export { complete };
