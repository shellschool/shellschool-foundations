// Bytes, text and encodings. No DOM here: everything in this file also runs in Node.
import { noteBin } from '../../core/vfs.js';
export const enc = new TextEncoder(), dec = new TextDecoder(), strict = new TextDecoder('utf-8', { fatal: true });
export const u8 = (x) => (x instanceof Uint8Array ? x : typeof x === 'string' ? enc.encode(x) : Uint8Array.from(x));
export const utf = (s) => enc.encode(s), text = (b) => dec.decode(b);
export const isText = (b) => { try { return !/[\x00-\x08\x0e-\x1f\x7f]/.test(strict.decode(b)); } catch { return false; } };
export const HEX = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));
export const hex = (b) => { let s = ''; for (const x of b) s += HEX[x]; return s; };
export const unhex = (s) => { s = String(s).replace(/0x/gi, '').replace(/[\s:,-]/g, ''); if (/[^0-9a-f]/i.test(s)) throw new RangeError('That is not hex: only 0 to 9 and a to f are allowed'); if (s.length % 2) throw new RangeError('Hex needs two digits for every byte, and here one is missing'); const b = new Uint8Array(s.length / 2); for (let i = 0; i < b.length; i++) b[i] = parseInt(s.substr(i * 2, 2), 16); return b; };
export const cat = (...a) => { let n = 0; for (const x of a) n += x.length; const b = new Uint8Array(n); n = 0; for (const x of a) { b.set(x, n); n += x.length; } return b; };
export const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
export const xor = (a, b) => a.map((x, i) => x ^ b[i % b.length]);
export const rand = (n) => { const b = new Uint8Array(n); for (let i = 0; i < n; i += 65536) globalThis.crypto.getRandomValues(b.subarray(i, i + 65536)); return b; };
export const latin = (b) => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return s; }; // bytes -> one character per byte
export const unlatin = (s) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
export const b64 = (b) => btoa(latin(b));
export const unb64 = (s) => { s = s.replace(/\s/g, ''); if (/[^A-Za-z0-9+/=]/.test(s)) throw new RangeError('That is not Base64: it uses A to Z, a to z, 0 to 9, + and /'); try { return unlatin(atob(s)); } catch { throw new RangeError('That is not complete Base64: the length is wrong'); } };
export const b64url = (b) => b64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); export const unb64url = (s) => unb64(s.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, ''));
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const b32 = (b) => { let s = '', v = 0, n = 0; for (const x of b) { v = (v << 8) | x; n += 8; while (n >= 5) { n -= 5; s += B32[(v >> n) & 31]; } v &= 255; } if (n) s += B32[(v << (5 - n)) & 31]; while (s.length % 8) s += '='; return s; };
export const unb32 = (s) => { s = s.toUpperCase().replace(/[\s=]/g, ''); const o = []; let v = 0, n = 0; for (const c of s) { const i = B32.indexOf(c); if (i < 0) throw new RangeError('That is not Base32: it uses A to Z and 2 to 7'); v = (v << 5) | i; n += 5; if (n >= 8) { n -= 8; o.push((v >> n) & 255); } v &= 1023; } return Uint8Array.from(o); };
export const big = (b) => (b.length ? BigInt('0x' + hex(b)) : 0n);
export const unbig = (n, len) => { let s = n.toString(16); if (s.length % 2) s = '0' + s; const b = unhex(s); if (len === undefined || b.length === len) return b; if (b.length > len) return b.slice(b.length - len); return cat(new Uint8Array(len - b.length), b); };
export const bigLE = (b) => big(b.slice().reverse()), unbigLE = (n, len) => unbig(n, len).reverse();
export const wrap = (s, n = 64) => s.replace(new RegExp(`.{1,${n}}`, 'g'), '$&\n');
export const colons = (b) => [...b].map((x) => HEX[x]).join(':');
// Seeded bytes, for the keys and examples of a lab: the same seed gives the same bytes. Never for a real secret.
export function seeded(seed, sha) { let n = 0, pool = []; return (k) => { while (pool.length < k) pool.push(...sha(utf(`${seed}/${n++}`))); return Uint8Array.from(pool.splice(0, k)); }; }
// ---------- text and bytes in the terminal ----------
// The shell passes strings. A tool that prints bytes calls raw(bytes), which remembers the string. The next tool asks bytesOf(string) and gets the bytes back.
const RAW = new Set(); const keep = (s) => { if (/^[\x00-\x7f]*$/.test(s)) return s; noteBin(s); RAW.delete(s); RAW.add(s); if (RAW.size > 400) RAW.delete(RAW.values().next().value); return s; };
export const raw = (b) => keep(typeof b === 'string' ? b : latin(b)); export const isRaw = (s) => RAW.has(s);
export const bytesOf = (s) => { s ??= ''; if (/^[\x00-\x7f]*$/.test(s)) return unlatin(s); if (RAW.has(s)) return unlatin(s); if (/[^\x00-\xff]/.test(s)) return enc.encode(s); return /[\x00-\x08\x0e-\x1f\x7f-\x9f]/.test(s) ? unlatin(s) : enc.encode(s); };
export const strOf = (b) => { if (isText(b)) return strict.decode(b); return raw(b); }; // what a tool prints: text if it is text, bytes otherwise
