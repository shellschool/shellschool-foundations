// Sessions on the server. With a folder, every session is a small JSON file, as many frameworks can do it. A deleted file is an ended session.
import { hashed } from './jwt.js'; import { strftime } from '../../core/commands.js';
export const iso = (t) => new Date(t).toISOString().slice(0, 19) + 'Z';
const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => x.toString(16).padStart(2, '0')).join('');
export class Store {
  constructor({ vfs, dir, now, start = 1041 }) { Object.assign(this, { vfs, dir, now, count: start, mem: new Map() }); if (dir && !vfs.exists(dir)) vfs.put(dir, { type: 'd', owner: 'www-data', group: 'adm', mode: 0o750, mtime: now() - 9e8 }); }
  id(how = 'random', bytes = 16) { return how === 'counter' ? String(++this.count) : how === 'time' ? iso(this.now()).replace(/\D/g, '') : hex(Math.max(1, Math.min(64, bytes || 16))); }
  path(id) { return `${this.dir}/${id}`; }
  get(id) { if (typeof id !== 'string' || !/^[\w.-]{1,128}$/.test(id) || /^\.+$/.test(id)) return null; if (!this.dir) return this.mem.get(id) ?? null; const f = this.vfs.tryGet(this.path(id)); if (f?.t !== 'f') return null; try { const s = JSON.parse(f.data); return s && typeof s === 'object' ? Object.assign(s, { id }) : null; } catch { return null; } }
  save(s) { if (!this.dir) { this.mem.set(s.id, s); return s; } const { id, ...d } = s; const data = JSON.stringify(d, null, 2) + '\n', f = this.vfs.tryGet(this.path(id)); if (f?.t === 'f') { f.data = data; f.m = this.now(); } else this.vfs.put(this.path(id), { data, owner: 'www-data', group: 'www-data', mode: 0o600, mtime: this.now() }); return s; }
  delete(id) { if (!this.dir) return this.mem.delete(id); if (!this.get(id)) return false; this.vfs.remove(this.path(id), null); return true; }
  all() { if (!this.dir) return [...this.mem.values()]; return [...(this.vfs.tryGet(this.dir)?.c?.keys() ?? [])].map((k) => this.get(k)).filter(Boolean); }
  get size() { return this.all().length; }
}
// One line of the application log: 2026-11-18 09:14:06 INFO event=login user=mary ip=10.20.4.31 session=3f9a0c21d4be
export const logLine = (t, level, o) => `${strftime('%Y-%m-%d %H:%M:%S', t)} ${level} ${Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${k}=${/[\s"]/.test(v) || v === '' ? JSON.stringify(String(v)) : v}`).join(' ')}\n`;
export const logger = (net, file, owner = 'www-data') => (level, o) => { const V = net.m.vfs; if (!file || !V) return; const l = logLine(net.now(), level, o); if (V.exists(file)) V.write(file, l, null, { append: true }); else V.put(file, { data: l, owner, group: 'adm', mode: 0o640, mtime: net.now() }); };
export const mark = (id) => hashed(id);
// The attributes of a Set-Cookie line from the SESSION_COOKIE_... settings, in the way of Django
export function attrs(S, pre = 'SESSION_COOKIE_') { const g = (k) => S[pre + k]; const A = [`Path=${g('PATH') || '/'}`]; if (g('DOMAIN')) A.push(`Domain=${g('DOMAIN')}`); if (typeof g('AGE') === 'number') A.push(`Max-Age=${g('AGE')}`); if (g('SECURE')) A.push('Secure'); if (g('HTTPONLY')) A.push('HttpOnly'); if (g('SAMESITE')) A.push(`SameSite=${g('SAMESITE')}`); if (g('PARTITIONED')) A.push('Partitioned'); return A.join('; '); }
