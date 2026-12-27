// Bytes for the simulated Git. A "byte string" is a normal string in which every character is one byte (0 to 255).
// SHA-1 and zlib are done here, because Git needs them at once and the browser only offers them with a delay.
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
export const isAscii = (s) => !/[^\x00-\x7f]/.test(s);
export function toB(s) { if (isAscii(s)) return s; const u = enc.encode(s); let o = ''; for (let i = 0; i < u.length; i += 8192) o += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return o; }
export const u8 = (b) => { const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
export const fromU8 = (a) => { let o = ''; for (let i = 0; i < a.length; i += 8192) o += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return o; };
export function text(b) { if (isAscii(b)) return b; try { return dec.decode(u8(b)); } catch { return b; } } // bytes as text. What is not UTF-8 stays as it is
export function isText(b) { if (isAscii(b)) return true; try { dec.decode(u8(b)); return true; } catch { return false; } }
export const isBin = (b) => b.slice(0, 8000).includes('\0'); // the same rule as Git
export const nodeBytes = (n) => { const d = n.dyn ? n.dyn() : n.data; return n.bin ? d : toB(d); };
export const hex2b = (h) => { let o = ''; for (let i = 0; i < h.length; i += 2) o += String.fromCharCode(parseInt(h.slice(i, i + 2), 16)); return o; };
export const b2hex = (b) => { let o = ''; for (let i = 0; i < b.length; i++) o += (b.charCodeAt(i) < 16 ? '0' : '') + b.charCodeAt(i).toString(16); return o; };
export const be32 = (n) => String.fromCharCode((n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255);
export const rd32 = (b, i) => ((b.charCodeAt(i) << 24) | (b.charCodeAt(i + 1) << 16) | (b.charCodeAt(i + 2) << 8) | b.charCodeAt(i + 3)) >>> 0;
export const b64 = (b) => btoa(b);

const W = new Int32Array(80);
export function sha1(b) { // hex digest of a byte string
  const n = b.length, len = ((n + 8) >> 6) * 64 + 64; const m = new Uint8Array(len); for (let i = 0; i < n; i++) m[i] = b.charCodeAt(i); m[n] = 0x80; const bits = n * 8; m[len - 5] = Math.floor(n / 536870912) & 255; m[len - 4] = bits >>> 24; m[len - 3] = bits >>> 16; m[len - 2] = bits >>> 8; m[len - 1] = bits;
  let a = 0x67452301, c = 0xefcdab89 | 0, d = 0x98badcfe | 0, e = 0x10325476, f = 0xc3d2e1f0 | 0;
  for (let o = 0; o < len; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = (m[o + i * 4] << 24) | (m[o + i * 4 + 1] << 16) | (m[o + i * 4 + 2] << 8) | m[o + i * 4 + 3];
    for (let i = 16; i < 80; i++) { const x = W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16]; W[i] = (x << 1) | (x >>> 31); }
    let A = a, B = c, C = d, D = e, E = f;
    for (let i = 0; i < 80; i++) { const t = (((A << 5) | (A >>> 27)) + E + W[i] + (i < 20 ? ((B & C) | (~B & D)) + 0x5a827999 : i < 40 ? (B ^ C ^ D) + 0x6ed9eba1 : i < 60 ? ((B & C) | (B & D) | (C & D)) + 0x8f1bbcdc : (B ^ C ^ D) + 0xca62c1d6)) | 0; E = D; D = C; C = (B << 30) | (B >>> 2); B = A; A = t; }
    a = (a + A) | 0; c = (c + B) | 0; d = (d + C) | 0; e = (e + D) | 0; f = (f + E) | 0;
  }
  return [a, c, d, e, f].map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
export function hmacSha1(key, msg) { if (key.length > 64) key = hex2b(sha1(key)); const k = key.padEnd(64, '\0'); const x = (v) => [...k].map((c) => String.fromCharCode(c.charCodeAt(0) ^ v)).join(''); return hex2b(sha1(x(0x5c) + hex2b(sha1(x(0x36) + msg)))); }

// ---------- zlib: deflate with the fixed code table, and a complete inflate ----------
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const adler = (b) => { let x = 1, y = 0; for (let i = 0; i < b.length; i++) { x = (x + b.charCodeAt(i)) % 65521; y = (y + x) % 65521; } return ((y << 16) | x) >>> 0; };
export function deflate(b) {
  const out = []; let acc = 0, nb = 0; const put = (v, n) => { acc |= v << nb; nb += n; while (nb >= 8) { out.push(acc & 255); acc >>>= 8; nb -= 8; } }; const rev = (v, n) => { let r = 0; while (n--) { r = (r << 1) | (v & 1); v >>= 1; } return r; };
  const sym = (s) => (s < 144 ? put(rev(48 + s, 8), 8) : s < 256 ? put(rev(400 + s - 144, 9), 9) : s < 280 ? put(rev(s - 256, 7), 7) : put(rev(192 + s - 280, 8), 8)); put(1, 1); put(1, 2); const H = new Map(); let i = 0;
  while (i < b.length) { let best = 0, dist = 0; if (i + 2 < b.length) { const k = b.slice(i, i + 3), L = H.get(k); if (L) for (let q = L.length - 1, t = 0; q >= 0 && t < 24; q--, t++) { const p = L[q]; if (i - p > 32768) break; let n = 3; while (n < 258 && i + n < b.length && b.charCodeAt(p + n) === b.charCodeAt(i + n)) n++; if (n > best) { best = n; dist = i - p; } } }
    const n = best || 1; if (best) { let l = 28; while (LB[l] > best) l--; sym(257 + l); if (LX[l]) put(best - LB[l], LX[l]); let d = 29; while (DB[d] > dist) d--; put(rev(d, 5), 5); if (DX[d]) put(dist - DB[d], DX[d]); } else sym(b.charCodeAt(i));
    for (let j = 0; j < n; j++, i++) if (i + 2 < b.length) { const k = b.slice(i, i + 3); const L = H.get(k); if (L) L.push(i); else H.set(k, [i]); } }
  sym(256); if (nb) put(0, 8 - nb); return '\x78\x01' + fromU8(Uint8Array.from(out)) + be32(adler(b));
}
function table(lens) { const cnt = new Array(16).fill(0); for (const l of lens) cnt[l]++; cnt[0] = 0; const off = [0, 0]; for (let i = 1; i < 15; i++) off[i + 1] = off[i] + cnt[i]; const syms = []; lens.forEach((l, s) => { if (l) syms[off[l]++] = s; }); return { cnt, syms }; }
let FL, FD;
export function inflate(b, at = 0) { // returns {data, end}. Throws when the bytes are damaged
  if ((b.charCodeAt(at) & 15) !== 8 || ((b.charCodeAt(at) << 8) | b.charCodeAt(at + 1)) % 31) throw new Error('incorrect header check'); let p = at + 2, acc = 0, nb = 0; const out = [];
  const bits = (n) => { while (nb < n) { if (p >= b.length) throw new Error('unexpected end of file'); acc |= b.charCodeAt(p++) << nb; nb += 8; } const v = acc & ((1 << n) - 1); acc >>>= n; nb -= n; return v; };
  const code = (t) => { let c = 0, f = 0, x = 0; for (let l = 1; l < 16; l++) { c |= bits(1); const n = t.cnt[l]; if (c - n < f) return t.syms[x + c - f]; x += n; f = (f + n) << 1; c <<= 1; } throw new Error('invalid code'); };
  for (let last = 0; !last;) { last = bits(1); const ty = bits(2); if (ty === 3) throw new Error('invalid block type');
    if (ty === 0) { acc = nb = 0; const n = b.charCodeAt(p) | (b.charCodeAt(p + 1) << 8); if ((n ^ (b.charCodeAt(p + 2) | (b.charCodeAt(p + 3) << 8))) !== 65535) throw new Error('invalid stored block lengths'); p += 4; if (p + n > b.length) throw new Error('unexpected end of file'); for (let i = 0; i < n; i++) out.push(b.charCodeAt(p++)); continue; }
    let L, D; if (ty === 1) { FL ??= table([...Array(288).keys()].map((i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))); FD ??= table(new Array(30).fill(5)); L = FL; D = FD; } else { const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4; const cl = new Array(19).fill(0); for (let i = 0; i < nc; i++) cl[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3); const T = table(cl), ls = []; while (ls.length < nl + nd) { const s = code(T); if (s < 16) ls.push(s); else { const v = s === 16 ? ls.at(-1) : 0; for (let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); r--;) ls.push(v); } } L = table(ls.slice(0, nl)); D = table(ls.slice(nl)); }
    for (;;) { const s = code(L); if (s < 256) out.push(s); else if (s === 256) break; else { const n = LB[s - 257] + bits(LX[s - 257]); const d = code(D); const back = DB[d] + bits(DX[d]); if (back > out.length) throw new Error('invalid distance too far back'); for (let i = 0; i < n; i++) out.push(out[out.length - back]); } } }
  const data = fromU8(Uint8Array.from(out)); if (rd32(b, p) !== adler(data)) throw new Error('incorrect data check'); return { data, end: p + 4 };
}
let K2; export function sha256(b) { // bytes in, bytes out
  if (!K2) { K2 = []; for (let n = 2; K2.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) K2.push(n); } K2 = { k: K2.map((p) => (Math.cbrt(p) % 1) * 4294967296 | 0), h: K2.slice(0, 8).map((p) => (Math.sqrt(p) % 1) * 4294967296 | 0) }; }
  const n = b.length; b += '\x80' + '\0'.repeat((119 - (n % 64)) % 64) + be32(Math.floor(n / 536870912)) + be32(n << 3); const H = [...K2.h], w = new Int32Array(64); const r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let p = 0; p < b.length; p += 64) { for (let i = 0; i < 64; i++) w[i] = i < 16 ? rd32(b, p + i * 4) : (w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
    let [A, B, C, D, E, F, G, I] = H; for (let i = 0; i < 64; i++) { const t = (I + (r(E, 6) ^ r(E, 11) ^ r(E, 25)) + ((E & F) ^ (~E & G)) + K2.k[i] + w[i]) | 0; const u = ((r(A, 2) ^ r(A, 13) ^ r(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0; I = G; G = F; F = E; E = (D + t) | 0; D = C; C = B; B = A; A = (t + u) | 0; } [A, B, C, D, E, F, G, I].forEach((x, i) => { H[i] = (H[i] + x) | 0; }); }
  return H.map(be32).join('');
}
export const sshPrint = (blob) => { try { return 'SHA256:' + b64(sha256(atob(blob.padEnd(Math.ceil(blob.length / 4) * 4, '=')))).replace(/=+$/, ''); } catch { return 'SHA256:?'; } }; // the fingerprint of a public key
