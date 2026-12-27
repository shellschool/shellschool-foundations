// JSON Web Tokens (RFC 7519) and their signature (RFC 7515), synchronous. HS256, HS384, HS512 and "none". Other methods are read, but not checked.
import { hmac } from '../python/lib/hashes.js'; import { toB, fromB, u8 } from '../web/http.js';
const MAC = { HS256: 'sha256', HS384: 'sha384', HS512: 'sha512' }; const str = (b) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return s; };
export const enc = (bytes) => btoa(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const dec = (t) => { if (!/^[\w-]*$/.test(t)) return null; try { return atob(t.replace(/-/g, '+').replace(/_/g, '/')); } catch { return null; } };
export const mac = (alg, key, text) => enc(str(hmac(MAC[alg], u8(toB(key)), u8(toB(text)))));
export const hashed = (t, n = 12) => [...hmac('sha256', u8('log'), u8(toB(String(t))))].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, n); // for logs: never the id itself
export const knows = (alg) => alg in MAC || alg === 'none';
export function sign(header, payload, key = '') { const a = `${enc(toB(JSON.stringify(header)))}.${enc(toB(JSON.stringify(payload)))}`; return `${a}.${header.alg === 'none' ? '' : mac(header.alg, key, a)}`; }
// text -> { parts, header, payload, sig, error }. error: which part cannot be read
export function read(token) {
  const parts = String(token).trim().split('.'); const o = { parts, header: null, payload: null, sig: parts[2] ?? '', error: null }; if (parts.length !== 3) { o.error = `A signed token has three parts with two dots. This has ${parts.length}`; }
  for (const [i, k] of [[0, 'header'], [1, 'payload']]) { const b = parts[i] === undefined ? null : dec(parts[i]); let j = null; try { j = b === null ? null : JSON.parse(fromB(b)); } catch { j = null; } if (j && typeof j === 'object' && !Array.isArray(j)) o[k] = j; else o.error ??= `The ${k} is not JSON in base64url`; } return o;
}
// The checks of a careful service. o: { key, algs, now (ms), needExp, aud, iss, leeway (s), verify }. Gives { ok, claims } or { ok: false, why }
export function check(token, { key, algs = ['HS256'], now = Date.now(), needExp = true, aud = null, iss = null, leeway = 0, verify = true } = {}) {
  const t = read(token), no = (why) => ({ ok: false, why, token: t }); if (t.error) return no('malformed token'); const alg = t.header.alg;
  if (verify) { if (typeof alg !== 'string' || !algs.includes(alg)) return no(`algorithm ${alg} is not allowed`); if (!knows(alg)) return no(`algorithm ${alg} is not supported here`); if (alg !== 'none' && mac(alg, key, `${t.parts[0]}.${t.parts[1]}`) !== t.sig) return no('signature verification failed'); if (alg === 'none' && t.sig) return no('signature verification failed'); }
  const c = t.payload, s = now / 1000; if (c.exp === undefined ? needExp : typeof c.exp !== 'number') return no('claim exp is missing'); if (c.exp !== undefined && s >= c.exp + leeway) return no('token has expired'); if (typeof c.nbf === 'number' && s < c.nbf - leeway) return no('token is not yet valid');
  if (aud !== null && ![c.aud].flat().includes(aud)) return no(c.aud === undefined ? 'claim aud is missing' : 'wrong audience'); if (iss !== null && c.iss !== iss) return no('wrong issuer'); return { ok: true, claims: c, token: t };
}
