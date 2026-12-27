// The file system of a container: a copy of the image, plus mounts, plus "read-only".
import { VFS, FSErr, normalize, dirname, byteLen } from '../../core/vfs.js';
FSErr.text.EROFS = 'Read-only file system'; FSErr.text.ENOTSUP = 'Operation not supported';
export const cloneTree = (n) => { const o = { ...n }; if (n.t === 'd') { o.c = new Map(); for (const [k, v] of n.c) o.c.set(k, cloneTree(v)); } return o; };
export const sizeOf = (n) => (n.t === 'f' ? n.fake ?? byteLen(n) : n.t === 'l' ? n.target.length : 0);
export function treeSize(n) { let s = 0; const go = (x) => { if (x.t === 'd') for (const y of x.c.values()) go(y); else s += sizeOf(x); }; go(n); return s; }
export function diffTree(a, b, skip = []) { // what changed from a to b: [{ kind: 'A' | 'C' | 'D', path, size, node }]
  const out = []; const go = (x, y, p) => { for (const [k, v] of y.c) { const q = p + '/' + k; if (skip.includes(q)) continue; const o = x?.c?.get(k); if (!o) { const all = (n, r) => { out.push({ kind: 'A', path: r, size: sizeOf(n), node: n }); if (n.t === 'd') for (const [kk, vv] of n.c) if (!skip.includes(r + '/' + kk)) all(vv, r + '/' + kk); }; all(v, q); continue; } const diff = o.t !== v.t || o.mode !== v.mode || o.u !== v.u || o.g !== v.g || (v.t === 'f' && (o.data !== v.data || o.fake !== v.fake)) || (v.t === 'l' && o.target !== v.target); if (v.t === 'd' && o.t === 'd') { const at = out.length; go(o, v, q); if (diff || out.length > at) out.splice(at, 0, { kind: 'C', path: q, size: 0, node: v }); } else if (diff) out.push({ kind: 'C', path: q, size: sizeOf(v), node: v }); } if (x?.c) for (const k of x.c.keys()) if (!y.c.has(k) && !skip.includes(p + '/' + k)) out.push({ kind: 'D', path: p + '/' + k, size: 0 }); }; go(a, b, ''); return out;
}
export class BoxFS extends VFS {
  constructor(root, o) { super(o); if (root) this.root = cloneTree(root); this.mnt = []; this.readonly = false; }
  mount(at, node, { ro = false, ...x } = {}) { at = normalize(at); const old = this.root; void old; const parent = dirname(at); const q = this.quiet; this.quiet = true; if (!this.exists(parent)) this.put(parent, { type: 'd' }); this.quiet = q; const real = this.real(parent); const P = this.get(real); const name = at.slice(at.lastIndexOf('/') + 1); if (at !== '/') P.c.set(name, node); const m = { at: (real === '/' ? '' : real) + '/' + name, ro, node, ...x }; this.mnt = this.mnt.filter((y) => y.at !== m.at); this.mnt.push(m); return m; }
  can(n, need, who) { if (who && who.name !== 'root' && this.box?.eng && !(n.u in this.box.users)) { const own = this.box.eng.hostUser(who.uid); if (own === n.u) who = { ...who, name: own, groups: [own, ...(who.groups ?? [])] }; } return super.can(n, need, who); } // in a mounted folder of the host, the numbers count, not the names
  under(path) { let p; try { p = this.real(path, { follow: true }); } catch { try { p = normalize(path.slice(path.lastIndexOf('/') + 1), this.real(dirname(path))); } catch { p = path; } } let b = null; for (const m of this.mnt) if ((p === m.at || p.startsWith(m.at + '/')) && (!b || m.at.length > b.at.length)) b = m; return b; }
  guard(path) { const m = this.under(path); if (m ? m.ro : this.readonly && !/^\/(proc|dev|sys)(\/|$)/.test(path)) throw new FSErr('EROFS', path); return m; }
  owner(path, who, m) { if (m?.map && who) { const n = this.tryGet(path, { follow: false }); if (n) { n.u = m.map(who.uid, who.name); n.g = m.map(who.gid, who.group); } } }
  write(path, data, who, o) { const m = this.guard(path); const had = this.exists(path); const n = super.write(path, data, who, o); if (!had) this.owner(path, who, m); return n; }
  mkdir(path, who, o) { const m = this.exists(path) ? null : this.guard(path); const r = super.mkdir(path, who, o); if (r.length) this.owner(path, who, m); return r; }
  remove(path, who, o) { this.guard(path); if (this.mnt.some((m) => m.at === normalize(path))) throw new FSErr('EBUSY', path); return super.remove(path, who, o); }
  rmdir(path, who) { this.guard(path); return super.rmdir(path, who); }
  copy(a, b, who, k) { this.guard(b); return super.copy(a, b, who, k); }
  move(a, b, who) { this.guard(a); this.guard(b); return super.move(a, b, who); }
  link(t, p, who, o) { this.guard(p); return super.link(t, p, who, o); }
  chmod(p, m, who) { this.guard(p); return super.chmod(p, m, who); }
  chown(p, u, g, who) { this.guard(p); if (this.nochown) throw new FSErr('EPERM', p); return super.chown(p, u, g, who); }
}
FSErr.text.EBUSY = 'Resource busy';
export const plainFS = (now) => new VFS({ now });
