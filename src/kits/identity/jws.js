// JSON Web Signatures with RSA (RS256), as an OpenID provider uses them, and the key list that belongs to them (JWKS).
import { HASHES } from '../crypto/hash.js'; import { signDigest, verifyDigest } from '../crypto/rsa.js'; import { b64url, unb64url, unbig, utf } from '../crypto/bytes.js'; import { read, mac } from '../cookies/jwt.js';
import { oidcKey, kelpKey } from './keys.js';
const KEYS = { 'hid-2026-1': oidcKey, 'kelp-7': kelpKey }; const J = (o) => b64url(utf(JSON.stringify(o)));
export const signRS = (payload, kid = 'hid-2026-1', typ = 'JWT') => { const a = `${J({ alg: 'RS256', typ, kid })}.${J(payload)}`; return `${a}.${b64url(signDigest(KEYS[kid](), 'sha256', HASHES.sha256.fn(utf(a))))}`; };
export const jwks = (kid) => { const k = KEYS[kid](); return { keys: [{ kty: 'RSA', use: 'sig', alg: 'RS256', kid, n: b64url(unbig(k.n)), e: 'AQAB' }] }; };
// The checks of a careful client. want: { iss, aud, nonce, now (ms), sig, checkAud, checkIss, checkExp, checkNonce, algs }
export function checkRS(token, kid, w) {
  const t = read(token), no = (why) => ({ ok: false, why, claims: t.payload }); if (t.error) return no('malformed token'); const c = t.payload; if (w.sig !== false) { if (t.header.alg !== 'RS256') return no(`algorithm ${t.header.alg} is not allowed`); if (t.header.kid !== kid) return no(`no key with the kid ${t.header.kid}`); let s; try { s = unb64url(t.sig); } catch { return no('signature verification failed'); } if (!verifyDigest(KEYS[kid](), 'sha256', HASHES.sha256.fn(utf(`${t.parts[0]}.${t.parts[1]}`)), s)) return no('signature verification failed'); }
  if (w.iss && c.iss !== w.iss) return no(`wrong issuer: ${c.iss}`); if (w.aud && ![c.aud].flat().includes(w.aud)) return no(`wrong audience: ${[c.aud].flat().join(', ')}`); if (typeof c.exp !== 'number' || w.now / 1000 >= c.exp + 60) return no('token has expired'); if (w.nonce !== undefined && c.nonce !== w.nonce) return no('wrong nonce'); return { ok: true, claims: c };
} void mac;
