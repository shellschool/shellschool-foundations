// Capture files: classic pcap (micro- and nanoseconds, both byte orders) and pcapng (several interfaces, comments, names of programs, TLS secrets).
//   readFile(bytes) -> { type: 'pcap' | 'pcapng', link, snap, ifs: [{ link, name, snap }], app, os, hw, comment, secrets, cut, L: [{ t (microseconds since 1970), bytes, len (on the wire), link, iface, comment }] } or null
//   writePcap(L, { link, snap }), writeNg(L, { link, iface, app, os, hw, comment, secrets })
import { cat, utf, text } from '../net/bytes.js';
export const LINKS = { 1: ['ether', 'Ethernet'], 101: ['rawip', 'Raw IP'], 105: ['ieee-802-11', 'IEEE 802.11 Wireless LAN'], 113: ['linux-sll', 'Linux cooked-mode capture v1'], 127: ['ieee-802-11-radiotap', 'IEEE 802.11 plus radiotap radio header'] };
export const DLT = { 1: 'EN10MB (Ethernet)', 105: 'IEEE802_11 (802.11)', 113: 'LINUX_SLL (Linux cooked v1)', 127: 'IEEE802_11_RADIO (802.11 plus radiotap header)' };
export const toStr = (s) => { let o = ''; for (let i = 0; i < s.length; i += 4096) o += String.fromCharCode(...s.subarray(i, i + 4096)); return o; };
export const toBytes = (s) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
const le16 = (n) => [n & 255, (n >> 8) & 255], le32 = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]; const pad4 = (b) => (b.length % 4 ? cat(b, new Uint8Array(4 - (b.length % 4))) : b);

export function readFile(b) {
  if (!b || b.length < 24) return null; const V = new DataView(b.buffer, b.byteOffset, b.byteLength); const m = V.getUint32(0, false);
  if (m === 0x0a0d0d0a) return readNg(b, V); const le = m === 0xd4c3b2a1 || m === 0x4d3cb2a1, be = m === 0xa1b2c3d4 || m === 0xa1b23c4d; if (!le && !be) return null; const ns = m === 0x4d3cb2a1 || m === 0xa1b23c4d; const g = (o) => V.getUint32(o, le); const link = g(20) & 0xffff, snap = g(16); const R = { type: 'pcap', ns, link, snap, ifs: [{ link, snap }], L: [], cut: false }; let o = 24;
  while (o + 16 <= b.length) { const n = g(o + 8), len = g(o + 12); if (n > 262144 || o + 16 + n > b.length) { R.cut = `truncated dump file; tried to read ${n} captured bytes, only got ${b.length - o - 16}`; return R; } R.L.push({ t: g(o) * 1e6 + (ns ? Math.round(g(o + 4) / 1000) : g(o + 4)), bytes: b.slice(o + 16, o + 16 + n), len, link, iface: 0 }); o += 16 + n; } if (o < b.length) R.cut = `truncated dump file; tried to read 16 header bytes, only got ${b.length - o}`; return R;
}
function readNg(b, V) {
  const R = { type: 'pcapng', link: 1, snap: 262144, ifs: [], L: [], cut: false }; let o = 0, le = true; const opts = (at, end) => { const O = []; while (at + 4 <= end) { const k = V.getUint16(at, le), n = V.getUint16(at + 2, le); if (!k) break; O.push([k, b.subarray(at + 4, at + 4 + n)]); at += 4 + n + ((4 - (n % 4)) % 4); } return O; };
  while (o + 12 <= b.length) {
    const ty0 = V.getUint32(o, le); if (ty0 === 0x0a0d0d0a) le = V.getUint32(o + 8, true) === 0x1a2b3c4d; const ty = V.getUint32(o, le), n = V.getUint32(o + 4, le); if (n < 12 || n % 4 || o + n > b.length) { R.cut = `truncated pcapng dump file; tried to read ${n} bytes, only got ${b.length - o}`; break; } const e = o + n - 4;
    if (ty === 0x0a0d0d0a) for (const [k, v] of opts(o + 24, e)) { if (k === 1) R.comment = text(v); if (k === 2) R.hw = text(v); if (k === 3) R.os = text(v); if (k === 4) R.app = text(v); }
    else if (ty === 1) { const i = { link: V.getUint16(o + 8, le), snap: V.getUint32(o + 12, le), res: 6 }; for (const [k, v] of opts(o + 16, e)) { if (k === 2) i.name = text(v); if (k === 9) i.res = v[0]; if (k === 11) i.filter = text(v.subarray(1)); } R.ifs.push(i); if (R.ifs.length === 1) { R.link = i.link; R.snap = i.snap; } }
    else if (ty === 6) { const i = V.getUint32(o + 8, le), F = R.ifs[i] ?? { link: 1, res: 6 }; const c = V.getUint32(o + 20, le), len = V.getUint32(o + 24, le); if (o + 28 + c > e) { R.cut = true; break; } const tk = V.getUint32(o + 12, le) * 4294967296 + V.getUint32(o + 16, le); const P = { t: F.res === 6 ? tk : Math.round(tk / 10 ** (F.res - 6)), bytes: b.slice(o + 28, o + 28 + c), len, link: F.link, iface: i }; for (const [k, v] of opts(o + 28 + c + ((4 - (c % 4)) % 4), e)) if (k === 1) P.comment = text(v); R.L.push(P); }
    else if (ty === 10 && V.getUint32(o + 8, le) === 0x544c534b) R.secrets = (R.secrets ?? '') + text(b.subarray(o + 16, o + 16 + V.getUint32(o + 12, le)));
    o += n;
  } if (o < b.length) R.cut = true; return R.ifs.length || R.app ? R : null;
}
export const writePcap = (L, { link = 1, snap = 262144 } = {}) => cat(le32(0xa1b2c3d4), le16(2), le16(4), le32(0), le32(0), le32(snap), le32(link), ...L.flatMap((p) => { const s = Math.floor(p.t / 1e6), u = Math.floor(p.t - s * 1e6); return [le32(s), le32(u), le32(p.bytes.length), le32(p.len ?? p.bytes.length), p.bytes]; }));
export function writeNg(L, { link = 1, snap = 262144, iface = 'eth0', app = 'Packet Viewer', os = 'Linux 6.8.0', hw, comment, secrets } = {}) {
  const opt = (k, v) => { const x = typeof v === 'string' ? utf(v) : Uint8Array.from(v); return pad4(cat(le16(k), le16(x.length), x)); }; const block = (ty, ...body) => { const c = pad4(cat(...body)); const n = le32(c.length + 12); return cat(le32(ty), n, c, n); }; const end = [0, 0, 0, 0];
  const out = [block(0x0a0d0d0a, le32(0x1a2b3c4d), le16(1), le16(0), le32(0xffffffff), le32(0xffffffff), comment ? opt(1, comment) : [], hw ? opt(2, hw) : [], opt(3, os), opt(4, app), end)]; const ids = [...new Set(L.map((p) => p.link ?? link))]; if (!ids.length) ids.push(link); for (const l of ids) out.push(block(1, le16(l), le16(0), le32(snap), opt(2, iface), opt(9, [6]), end)); if (secrets) out.push(block(10, le32(0x544c534b), le32(utf(secrets).length), utf(secrets)));
  for (const p of L) out.push(block(6, le32(ids.indexOf(p.link ?? link)), le32(Math.floor(p.t / 4294967296)), le32(p.t % 4294967296), le32(p.bytes.length), le32(p.len ?? p.bytes.length), pad4(p.bytes), ...(p.comment ? [opt(1, p.comment), end] : []))); return cat(...out);
}
