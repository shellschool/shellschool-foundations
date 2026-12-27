// Passkeys, as in WebAuthn: the authenticator of the learner (Keys), the pages and the checks of the server. Keys, signatures and bytes are real (ES256, authenticator data, CBOR), so a wrong origin or an old challenge fails for the real reason.
import { ecGen, CURVES, point, unpoint } from '../crypto/ec.js'; import { sign, check } from '../crypto/sign.js'; import { sha256 } from '../crypto/hash.js'; import { b64url, unb64url, cat, utf, text, rand, same } from '../crypto/bytes.js';
const P = CURVES['P-256']; const REG = 'webauthn.create', GET = 'webauthn.get'; const err = (name, message) => Object.assign(new Error(message), { name }); const NO = 'The operation either timed out or was not allowed. See: https://www.w3.org/TR/webauthn-2/#sctn-privacy-considerations-client.';
const asText = (x) => (typeof x === 'string' ? x : x ? b64url(new Uint8Array(x.buffer ?? x)) : ''); const u32 = (n) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255]; const hostOf = (o) => new URL(o).hostname;
const okRp = (rp, origin) => { const h = hostOf(origin); return rp === h || (h.endsWith('.' + rp) && rp.includes('.')); };
export class Keys {
  constructor(m) { this.m = m; this.list = []; this.last = null; }
  // o: the options, as JSON. ask(kind, rp, user, list) -> false, or { where } or { id }
  async create(o, origin, ask = async () => ({ where: 'this computer' })) {
    if (!/^https:/.test(origin)) throw err('NotAllowedError', 'Passkeys work only on pages with https.'); const rp = o.rp?.id ?? hostOf(origin); if (!okRp(rp, origin)) throw err('SecurityError', 'The relying party ID is not a registrable domain suffix of, nor equal to the current domain.'); if (!(o.pubKeyCredParams ?? []).some((x) => x.alg === -7)) throw err('NotSupportedError', 'None of the algorithms is known to this device.');
    const a = await ask('create', rp, o.user?.name, []); if (!a) { this.note('refused', rp); throw err('NotAllowedError', NO); } if ((o.excludeCredentials ?? []).some((x) => this.list.some((k) => k.id === asText(x.id) && k.where === a.where))) throw err('InvalidStateError', 'The user attempted to register an authenticator that contains one of the credentials already registered with the relying party.');
    const raw = rand(16), k = { id: b64url(raw), rp, user: o.user?.name ?? '', handle: asText(o.user?.id), key: ecGen(P), count: 0, where: a.where, t: this.m.now() }; this.list.push(k); const pt = point(P, k.key.Q), cose = cat([0xa5, 1, 2, 3, 0x26, 0x20, 1, 0x21, 0x58, 32], pt.slice(1, 33), [0x22, 0x58, 32], pt.slice(33)); const data = cat(sha256(utf(rp)), [0x45], u32(0), new Uint8Array(16), [0, raw.length], raw, cose); const client = this.client(REG, o.challenge, origin); const att = cat([0xa3, 0x63], utf('fmt'), [0x64], utf('none'), [0x67], utf('attStmt'), [0xa0, 0x68], utf('authData'), [0x58, data.length], data); this.note('made', rp);
    return (this.last = { id: k.id, rawId: k.id, type: 'public-key', authenticatorAttachment: k.where === 'security key' ? 'cross-platform' : 'platform', response: { clientDataJSON: b64url(client), attestationObject: b64url(att) } });
  }
  async get(o, origin, ask = async (_, __, ___, L) => ({ id: L[0]?.id })) {
    if (!/^https:/.test(origin)) throw err('NotAllowedError', 'Passkeys work only on pages with https.'); const rp = o.rpId ?? hostOf(origin); if (!okRp(rp, origin)) { this.note('security', rp); throw err('SecurityError', 'The relying party ID is not a registrable domain suffix of, nor equal to the current domain.'); } const A = (o.allowCredentials ?? []).map((x) => asText(x.id)); const L = this.list.filter((k) => k.rp === rp && (!A.length || A.includes(k.id))); if (!L.length) this.note('none', rp);
    const a = await ask('get', rp, null, L), k = a && L.find((x) => x.id === a.id); if (!k) { if (L.length) this.note('refused', rp); throw err('NotAllowedError', NO); } k.count++; k.last = this.m.now(); const data = cat(sha256(utf(rp)), [o.userVerification === 'discouraged' ? 1 : 5], u32(k.where === 'security key' ? k.count : 0)), client = this.client(GET, o.challenge, origin); this.note('used', rp);
    return (this.last = { id: k.id, rawId: k.id, type: 'public-key', authenticatorAttachment: k.where === 'security key' ? 'cross-platform' : 'platform', response: { clientDataJSON: b64url(client), authenticatorData: b64url(data), signature: b64url(sign(k.key, 'sha256', cat(data, sha256(client)))), userHandle: k.handle } });
  }
  client(type, challenge, origin) { return utf(JSON.stringify({ type, challenge: asText(challenge), origin, crossOrigin: false })); }
  drop(id) { this.list = this.list.filter((k) => k.id !== id); this.note('deleted', id); }
  note(what, rp) { this.m.state?.set?.('passkey.' + what, rp); this.m.state?.inc?.('passkeys.' + what); }
}
// The hook of Tidebrowser for navigator.credentials: a dialog of the browser, not of the page
export const hook = (m, h) => async (q, origin, dialog) => { const ask = (kind, rp, user, L) => new Promise((ok) => { if (kind === 'create') return dialog('Create a passkey', h('div', {}, h('p', {}, 'For ', h('b', {}, rp), ', as ', h('b', {}, user), '.'), h('p.dim', {}, 'Tidebrowser asks for your fingerprint. It stays on this device. Where shall the passkey live?')), [{ label: 'Cancel', run: () => ok(false) }, { label: 'On a security key', run: () => ok({ where: 'security key' }) }, { label: 'On this computer', run: () => ok({ where: 'this computer' }) }]); if (!L.length) return dialog('No passkey for this site', h('div', {}, h('p', {}, 'This device has no passkey for ', h('b', {}, rp), '.'), h('p.dim', {}, 'A passkey answers only to the site that it was made for.')), [{ label: 'Close', run: () => ok(false) }]); return dialog('Sign in with a passkey', h('div', {}, h('p', {}, 'To ', h('b', {}, rp), ' with your fingerprint.')), [{ label: 'Cancel', run: () => ok(false) }, ...L.map((k) => ({ label: `${k.user}, ${k.where}`, run: () => ok({ id: k.id }) }))]); }); try { return { v: await m.keys[q.kind === 'create' ? 'create' : 'get'](q.options ?? {}, origin, ask) }; } catch (e) { return { error: [e.name, e.message] }; } };
// ---- the pages ----
const S0 = `<script>
const say = (t) => { document.getElementById('say').textContent = t; };
const post = (path, data) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data ?? {}) });`;
export const PAGE_GET = `${S0}
document.getElementById('pk').addEventListener('click', async () => {
  try {
    const options = await (await post('/passkey/options')).json();
    const key = await navigator.credentials.get({ publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options) });
    const answer = await post('/passkey/login', key), j = await answer.json();
    if (answer.ok) location.href = j.go; else say(j.error);
  } catch (e) { say(e.name + ': ' + e.message); }
});
</script>`;
export const PAGE_CREATE = `${S0}
document.getElementById('mk')?.addEventListener('click', async () => {
  try {
    const options = await (await post('/passkey/new')).json();
    const key = await navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(options) });
    const answer = await post('/passkey/save', key), j = await answer.json();
    if (answer.ok) location.href = '/security'; else say(j.error);
  } catch (e) { say(e.name + ': ' + e.message); }
});
</script>`;
// ---- the server ----
export function routes({ db, net, note, tell, enter, dest, user, S }) {
  const chal = new Map(), O = 'https://id.harbourline.lab'; const fresh = (kind, who) => { const c = b64url(rand(32)); chal.set(c, { kind, who, t: net.now() }); return c; }; const rp = () => S().PASSKEY_RP_ID ?? 'id.harbourline.lab'; const uv = () => S().PASSKEY_USER_VERIFICATION ?? 'required';
  // the checks of the standard, one after the other. Gives a text when something is wrong
  const verify = (j, type) => { let c; try { c = JSON.parse(text(unb64url(j.response.clientDataJSON))); } catch { return ['clientDataJSON cannot be read']; } if (c.type !== type) return [`the type is ${c.type}, expected ${type}`]; const h = chal.get(c.challenge); if (!h) return ['the challenge is unknown, or was used before']; chal.delete(c.challenge); if (net.now() - h.t > 3e5) return ['the challenge is too old']; if (c.origin !== O) return [`the origin is ${c.origin}, expected ${O}`]; return [null, h]; };
  const refuse = (q, r, who, why) => { note('WARN', 'passkey-refused', q, { user: who ?? '-', why }); r.status(401).json({ error: `Refused: ${why}.` }); };
  return [
    ['POST /passkey/new', (q, r) => { if (!q.me) return r.status(401).json({ error: 'sign in first' }); r.set('Cache-Control', 'no-store').json({ challenge: fresh(REG, q.me.id), rp: { id: rp(), name: 'Harbour ID' }, user: { id: b64url(utf(q.me.sub ?? q.me.id)), name: q.me.id, displayName: q.me.name }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], timeout: 300000, excludeCredentials: q.me.keys.map((k) => ({ type: 'public-key', id: k.id })), authenticatorSelection: { residentKey: 'required', userVerification: uv() }, attestation: 'none' }); }],
    ['POST /passkey/save', (q, r) => { if (!q.me) return r.status(401).json({ error: 'sign in first' }); const j = q.json(); if (!j?.response?.attestationObject) return r.status(400).json({ error: 'attestationObject is missing' }); const [bad, h] = verify(j, REG); if (bad || h.who !== q.me.id) return refuse(q, r, q.me.id, bad ?? 'the challenge belongs to somebody else'); let a; try { const b = unb64url(j.response.attestationObject), i = text(b.map((x) => (x < 128 ? x : 63))).indexOf('authData') + 8; a = b.slice(i + 2, i + 2 + b[i + 1]); } catch { a = new Uint8Array(); } if (a.length < 120 || !same(a.slice(0, 32), sha256(utf(rp())))) return refuse(q, r, q.me.id, `the passkey is not for ${rp()}`); const n = a[54], cose = a.slice(55 + n); const u = db.users[q.me.id], sec = j.authenticatorAttachment === 'cross-platform'; const same0 = u.keys.filter((k) => k.label.startsWith(sec ? 'Security key' : 'This computer')).length; u.keys.push({ id: j.id, pub: cat([4], cose.slice(10, 42), cose.slice(45, 77)), count: 0, t: net.now(), label: (sec ? 'Security key' : 'This computer') + (same0 ? ' ' + (same0 + 1) : '') }); note('INFO', 'method-added', q, { user: q.me.id, method: 'passkey' }); tell(u, 'A passkey was added.'); r.json({ saved: true }); }],
    ['POST /passkey/options', (q, r) => { const s = q.session; r.set('Cache-Control', 'no-store').json({ challenge: fresh(GET, s?.stage === 'pwd' ? s.user : null), rpId: rp(), allowCredentials: s?.stage === 'pwd' ? db.users[s.user].keys.map((k) => ({ type: 'public-key', id: k.id })) : [], userVerification: uv(), timeout: 300000 }); }],
    ['POST /passkey/login', (q, r) => { const j = q.json(); r.set('Cache-Control', 'no-store'); if (!j?.response?.signature) return r.status(400).json({ error: 'signature is missing' }); if (![S().MFA_METHODS].flat().includes('passkey')) return refuse(q, r, null, 'passkeys are switched off'); const [bad, h] = verify(j, GET); const who = Object.keys(db.users).find((u) => db.users[u].keys.some((k) => k.id === j.id)); if (bad) return refuse(q, r, who, bad); if (!who || db.users[who].off) return refuse(q, r, who, 'this passkey is not known here'); if (h.who && h.who !== who) return refuse(q, r, who, 'this passkey belongs to somebody else'); const k = db.users[who].keys.find((x) => x.id === j.id); let d, g; try { d = unb64url(j.response.authenticatorData); g = unb64url(j.response.signature); } catch { return refuse(q, r, who, 'the answer cannot be read'); } if (!same(d.slice(0, 32), sha256(utf(rp())))) return refuse(q, r, who, `the passkey is not for ${rp()}`); if (!(d[32] & 1) || (uv() === 'required' && !(d[32] & 4))) return refuse(q, r, who, 'nobody touched the device'); if (!check({ type: 'ec', curve: P, Q: unpoint(P, k.pub) }, 'sha256', cat(d, sha256(unb64url(j.response.clientDataJSON))), g)) return refuse(q, r, who, 'the signature is wrong'); const n = d[33] * 2 ** 24 + (d[34] << 16) + (d[35] << 8) + d[36]; if ((n || k.count) && n <= k.count) return refuse(q, r, who, 'the counter went back, so there may be a copy of this key'); k.count = n; k.last = net.now(); const next = dest(q); enter(q, r, who, [...(h.who ? ['pwd'] : []), 'hwk'], 'full'); r.json({ go: next }); }],
  ];
}
