// A small in-memory file system with Unix ownership, modes, links and errors.
// Everything a learner sees in the terminal, file manager and editors comes from here.

export class FSErr extends Error {
  constructor(code, path) { super(FSErr.text[code] || code); this.code = code; this.path = path; }
}
FSErr.text = {
  ENOENT: 'No such file or directory', EACCES: 'Permission denied', ENOTDIR: 'Not a directory',
  EISDIR: 'Is a directory', EEXIST: 'File exists', ENOTEMPTY: 'Directory not empty',
  EPERM: 'Operation not permitted', ELOOP: 'Too many levels of symbolic links',
};

const enc = new TextEncoder();
// Bytes travel through pipes as texts in which every character is one byte. The newest of them are remembered, so that a pipe or a file knows them again.
const recent = []; export const noteBin = (s) => { if (s.length < 5e6 && /[\x80-\xff]/.test(s) && recent.at(-1) !== s) { recent.push(s); if (recent.length > 8) recent.shift(); } return s; };
export const noteText = (s) => { if (recent.length && /[\x80-\xff]/.test(s)) for (let i = recent.length - 1; i >= 0; i--) if (recent[i].includes(s) || s.includes(recent[i])) recent.splice(i, 1); return s; }; // the same characters, but now they are a text
export const isBin = (s) => /[\x80-\xff]/.test(s) && !/[^\x00-\xff]/.test(s) && (/[\x00\x80-\x9f]/.test(s) || recent.some((b) => b.includes(s)));
export const byteLen = (n) => (n.bin ? n.data.length : enc.encode(n.data).length);
export const stdinBytes = (s) => (isBin(s) ? Uint8Array.from(s, (c) => c.charCodeAt(0)) : enc.encode(s));
export const toBytes = (n) => (n.bin ? Uint8Array.from(n.data, (c) => c.charCodeAt(0) & 255) : enc.encode(n.data));

export function normalize(path, cwd = '/') {
  const full = path.startsWith('/') ? path : cwd + '/' + path;
  const out = [];
  for (const p of full.split('/')) {
    if (!p || p === '.') continue;
    if (p === '..') out.pop(); else out.push(p);
  }
  return '/' + out.join('/');
}
export const dirname = (p) => { const i = p.lastIndexOf('/'); return i <= 0 ? '/' : p.slice(0, i); };
export const basename = (p) => p.slice(p.lastIndexOf('/') + 1) || '/';

export class VFS {
  constructor({ now = () => Date.now() } = {}) {
    this.now = now;
    this.ino = 131072;
    this.umask = 0o022;
    this.listeners = new Set();
    this.root = this.node('d', { mode: 0o755 });
    this.quiet = false;
  }
  node(t, o = {}) {
    const n = { t, ino: this.ino++, mode: o.mode ?? (t === 'd' ? 0o755 : 0o644), u: o.u ?? 'root', g: o.g ?? o.u ?? 'root', m: o.m ?? this.now() };
    if (t === 'd') n.c = new Map();
    if (t === 'f') { n.data = o.data ?? ''; n.bin = !!o.bin; n.links = 1; }
    if (t === 'l') { n.target = o.target; n.mode = 0o777; }
    return n;
  }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  changed(type, path) { if (!this.quiet) for (const fn of [...this.listeners]) fn(type, path); }

  // ---- lookups ----
  can(n, need, who) {
    if (!who || who.name === 'root') return need !== 'x' || n.t === 'd' || (n.mode & 0o111) !== 0;
    const bit = { r: 4, w: 2, x: 1 }[need];
    if (n.acl && n.u !== who.name) { if (n.acl.u[who.name] !== undefined) return (n.acl.u[who.name] & bit) !== 0; const g = Object.keys(n.acl.g).filter((x) => who.groups.includes(x)); if (g.some((x) => n.acl.g[x] & bit)) return true; }
    const cls = n.u === who.name ? 6 : who.groups.includes(n.g) ? 3 : 0;
    return ((n.mode >> cls) & bit) !== 0;
  }
  walk(path, { follow = true, who = null, depth = 0 } = {}) {
    if (depth > 20) throw new FSErr('ELOOP', path);
    const parts = path.split('/').filter(Boolean);
    let cur = this.root, at = '';
    for (let i = 0; i < parts.length; i++) {
      if (cur.t !== 'd') throw new FSErr('ENOTDIR', path);
      if (!this.can(cur, 'x', who)) throw new FSErr('EACCES', path);
      const next = cur.c.get(parts[i]);
      if (!next) throw new FSErr('ENOENT', path);
      if (next.t === 'l' && (follow || i < parts.length - 1)) {
        const target = normalize(next.target, at || '/');
        const rest = parts.slice(i + 1).join('/');
        return this.walk(rest ? target + '/' + rest : target, { follow, who, depth: depth + 1 });
      }
      cur = next; at += '/' + parts[i];
    }
    return { node: cur, path: at || '/' };
  }
  get(path, o) { return this.walk(path, o).node; }
  real(path, o) { return this.walk(path, o).path; }
  tryGet(path, o) { try { return this.get(path, o); } catch { return null; } }
  exists(path) { return !!this.tryGet(path); }

  list(path, who) {
    const n = this.get(path, { who });
    if (n.t !== 'd') throw new FSErr('ENOTDIR', path);
    if (!this.can(n, 'r', who)) throw new FSErr('EACCES', path);
    return [...n.c.entries()].sort((a, b) => collate(a[0], b[0]));
  }
  read(path, who) {
    const n = this.get(path, { who });
    if (n.t === 'd') throw new FSErr('EISDIR', path);
    if (!this.can(n, 'r', who)) throw new FSErr('EACCES', path);
    if (!n.dyn) (n.bin ? noteBin : noteText)(n.data);
    return n.dyn ? n.dyn() : n.data;
  }

  // ---- changes ----
  parentOf(path, who) {
    const { node, path: p } = this.walk(dirname(path), { who });
    if (node.t !== 'd') throw new FSErr('ENOTDIR', path);
    if (!this.can(node, 'w', who) || !this.can(node, 'x', who)) throw new FSErr('EACCES', path);
    return { dir: node, dirPath: p, name: basename(path) };
  }
  sticky(dir, n, who) {
    if ((dir.mode & 0o1000) && who && who.name !== 'root' && n.u !== who.name && dir.u !== who.name) throw new FSErr('EPERM');
  }
  write(path, data, who, { append = false, bin = false, mode, m } = {}) {
    let n = null;
    try { n = this.get(path, { who }); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    if (n) {
      if (n.t === 'd') throw new FSErr('EISDIR', path);
      if (!this.can(n, 'w', who)) throw new FSErr('EACCES', path);
      if (!append) delete n.fake;
      n.data = append ? n.data + data : data; n.bin = append ? n.bin || /\x00/.test(data) || isBin(data) : bin || /\x00/.test(data) || isBin(data); n.m = m ?? this.now(); delete n.dyn;
    } else {
      const { dir, name } = this.parentOf(path, who);
      n = this.node('f', { data, bin: bin || /\x00/.test(data) || isBin(data), mode: mode ?? (0o666 & ~this.umask), u: who?.name ?? 'root', g: (dir.mode & 0o2000) ? dir.g : (who?.group ?? 'root'), m });
      dir.c.set(name, n); dir.m = this.now();
    }
    this.changed('write', path);
    return n;
  }
  mkdir(path, who, { parents = false, mode } = {}) {
    if (path === '/' || this.tryGet(path)) { if (parents && this.tryGet(path)?.t === 'd') return []; throw new FSErr('EEXIST', path); }
    const made = [];
    if (parents && !this.exists(dirname(path))) made.push(...this.mkdir(dirname(path), who, { parents }));
    const { dir, name } = this.parentOf(path, who);
    dir.c.set(name, this.node('d', { mode: (mode ?? (0o777 & ~this.umask)) | (dir.mode & 0o2000), u: who?.name ?? 'root', g: (dir.mode & 0o2000) ? dir.g : (who?.group ?? 'root') }));
    dir.m = this.now();
    this.changed('mkdir', path);
    return [...made, path];
  }
  remove(path, who, { recursive = false } = {}) {
    const n = this.get(path, { who, follow: false });
    if (n.t === 'd' && !recursive) throw new FSErr('EISDIR', path);
    const { dir, name } = this.parentOf(path, who);
    this.sticky(dir, n, who);
    if (n.t === 'd' && n.c.size && !this.can(n, 'w', who)) throw new FSErr('EACCES', path);
    dir.c.delete(name); dir.m = this.now();
    if (n.links) n.links--;
    this.changed('remove', path);
  }
  rmdir(path, who) {
    const n = this.get(path, { who, follow: false });
    if (n.t !== 'd') throw new FSErr('ENOTDIR', path);
    if (n.c.size) throw new FSErr('ENOTEMPTY', path);
    const { dir, name } = this.parentOf(path, who);
    dir.c.delete(name);
    this.changed('remove', path);
  }
  clone(n, who, keep) {
    const o = keep ? { mode: n.mode, u: n.u, g: n.g, m: n.m } : { mode: n.mode & 0o777 & ~this.umask, u: who?.name ?? n.u, g: who?.group ?? n.g };
    if (n.t === 'l') return this.node('l', { ...o, target: n.target });
    if (n.t === 'f') { if (!this.can(n, 'r', who)) throw new FSErr('EACCES'); return this.node('f', { ...o, data: n.dyn ? n.dyn() : n.data, bin: n.bin }); }
    const d = this.node('d', o);
    for (const [k, v] of n.c) d.c.set(k, this.clone(v, who, keep));
    return d;
  }
  copy(from, to, who, keep = false, follow = true) {
    const src = this.get(from, { who, follow });
    const there = src.t === 'd' ? this.tryGet(to, { who }) : null; if (there?.t === 'd' && there !== src) { for (const k of [...src.c.keys()]) this.copy(from.replace(/\/$/, '') + '/' + k, to.replace(/\/$/, '') + '/' + k, who, keep, false); return; } // a folder that is there already keeps its other files
    const copy = this.clone(src, who, keep);
    const ex = this.tryGet(to, { who });
    if (ex && ex.t === 'f' && src.t === 'f') {
      if (!this.can(ex, 'w', who)) throw new FSErr('EACCES', to);
      ex.data = copy.data; ex.bin = copy.bin; ex.m = keep ? src.m : this.now(); if (keep) ex.mode = src.mode;
    } else {
      const { dir, name } = this.parentOf(to, who);
      dir.c.set(name, copy); dir.m = this.now();
    }
    this.changed('write', to);
  }
  move(from, to, who) {
    const n = this.get(from, { who, follow: false });
    const a = this.parentOf(from, who), b = this.parentOf(to, who);
    this.sticky(a.dir, n, who);
    a.dir.c.delete(a.name); b.dir.c.set(b.name, n);
    a.dir.m = b.dir.m = this.now();
    this.changed('move', to);
  }
  link(target, path, who, { hard = false } = {}) {
    if (this.tryGet(path, { follow: false })) throw new FSErr('EEXIST', path);
    const { dir, name } = this.parentOf(path, who);
    if (hard) { const n = this.get(target, { who }); if (n.t === 'd') throw new FSErr('EPERM', target); n.links++; dir.c.set(name, n); }
    else dir.c.set(name, this.node('l', { target, u: who?.name, g: who?.group }));
    this.changed('write', path);
  }
  chmod(path, mode, who) {
    const n = this.get(path, { who });
    if (who && who.name !== 'root' && n.u !== who.name) throw new FSErr('EPERM', path);
    n.mode = mode; this.changed('meta', path);
  }
  chown(path, u, g, who) {
    const n = this.get(path, { who });
    if (who && who.name !== 'root') {
      if ((u && u !== n.u) || n.u !== who.name || (g && !who.groups.includes(g))) throw new FSErr('EPERM', path);
    }
    if (u) n.u = u; if (g) n.g = g;
    this.changed('meta', path);
  }

  // ---- building worlds ----
  put(path, { type = 'f', data = '', bin = false, mode, owner = 'root', group, mtime, target, dyn } = {}) {
    this.quiet = true;
    const parts = path.split('/').filter(Boolean);
    let cur = this.root;
    parts.slice(0, -1).forEach((p) => {
      let nx = cur.c.get(p);
      if (!nx) { nx = this.node('d', { u: cur.u, g: cur.g, mode: 0o755, m: mtime }); cur.c.set(p, nx); }
      cur = nx;
    });
    const name = parts.at(-1);
    const prev = cur.c.get(name);
    const o = { data, bin, mode, u: owner, g: group ?? owner, m: mtime, target };
    if (type === 'd' && prev?.t === 'd') { if (mode != null) prev.mode = mode; prev.u = owner; prev.g = group ?? owner; if (mtime) prev.m = mtime; }
    else { const n = this.node(type, o); if (dyn) n.dyn = dyn; cur.c.set(name, n); }
    this.quiet = false;
    return cur.c.get(name);
  }
  size(n) {
    if (n.t === 'd') return 4096;
    if (n.t === 'l') return n.target.length;
    return n.fake ?? (n.dyn ? n.dyn().length : byteLen(n));
  }
  *descend(path, who, depth = 0, onErr) {
    const n = this.get(path, { who, follow: false });
    yield { path, node: n, depth };
    if (n.t !== 'd') return;
    if (!this.can(n, 'r', who) || !this.can(n, 'x', who)) { onErr?.(path); return; }
    for (const [name] of this.list(path, who)) yield* this.descend(path === '/' ? '/' + name : path + '/' + name, who, depth + 1, onErr);
  }
}

export function collate(a, b) {
  const k = (s) => s.replace(/^\.+/, '').toLowerCase();
  const x = k(a), y = k(b);
  return x < y ? -1 : x > y ? 1 : a < b ? -1 : a > b ? 1 : 0;
}
export function modeStr(n) {
  const m = n.mode, c = (r, w, x, s, on) => (r ? 'r' : '-') + (w ? 'w' : '-') + (s ? (x ? on : on.toUpperCase()) : x ? 'x' : '-');
  return (n.sock ? 's' : { d: 'd', l: 'l', f: '-' }[n.t])
    + c(m & 256, m & 128, m & 64, m & 0o4000, 's') + c(m & 32, m & 16, m & 8, m & 0o2000, 's') + c(m & 4, m & 2, m & 1, m & 0o1000, 't');
}
export const octal = (n) => (n.mode > 0o777 ? n.mode.toString(8).padStart(4, '0') : n.mode.toString(8).padStart(3, '0'));
