// Kit "identity": sign-in, second proofs, passkeys, single sign-on and access rules. Use it with "kits: [web, cookies, identity]".
//
// Sites for "web: { sites: [...] }" (each file in sites/ describes its options at the top):
//   idp        id.harbourline.lab, Harbour ID, the sign-in service: passwords, limits, codes, push, SMS, passkeys, reset, OAuth 2 and OpenID Connect, SAML. Settings in /srv/harbour-id/settings.py
//   post       mail.harbourline.lab, a mailbox for its messages       lookalike  id-harbourline.example, a page that looks like Harbour ID       leaks  leaks.example, a list of leaked passwords (range questions)
//   cargo      a service provider with SAML     roster  a client with OpenID Connect     ships  an API with scopes     tidewatch  a partner with OAuth     kelp  a mail provider that checks no address
//   papers     an archive whose rules stand in a Cedar file, /srv/papers/policies.cedar
//   locker     papers of the staff. Its access checks stand in a real Python program, see sites/locker.js. Conditions: locker(own, others, ...) the tests of the running program are right (all names: TESTS), lockeruser(mary, role == staff) its data, in the file and in the running program     lockerLike(/re/) a line of /var/log/locker/access.log
//
// desktop.identity:   phone: {owner: mary, number, clock: 200 (seconds wrong), sms: [{from, text, ago}], codes: [{issuer, account, secret}]}     vault: {master, items: [...]} (see vault.js)
//                     selinux: true (see selinux.js)     cedar: true (the command cedar, see cedar.js)     desk: {...} (people, see people-desk)
// Windows: phone = Phone, vault = Strongroom (password manager, also shows the passkeys of this computer), saml = SAML Tracer
// Commands: hidctl (administration of Harbour ID), oathtool, xmllint, openssl (from the kit crypto), cedar, getenforce, sestatus, chcon, restorecon, matchpathcon, semanage, ls -Z, ps -Z, id -Z
//
// Conditions:
//   idset(NAME == value)     a setting that Harbour ID uses now (after a restart)       setting(site, NAME == value) from the kit cookies works too
//   proof(mary, pwd+otp)     an open session of this person with exactly these proofs   in(mary, address)   a session of this person from this address      nosession(mary)
//   user(mary, field == value)   account data: pass, off, totp (true, false), keys, codes, push, sms, role, email       consent(mary, tidewatch, scope text)   noconsent(mary, client)
//   vault(name, field == value)  an entry: pass, url, user, bits, kind (words of the check, or "fine")       vaultfine()  no entry is leaked, reused or weak
//   vaultsame(entry, mary)   the entry holds the password that Harbour ID has now
//   codes(issuer)            the phone makes codes for this issuer            count(file, /re/, n)  ends in Like: countLike(file n /re/)  at least n lines of a file fit
//   mayread(user, path)  maynot(user, path)  member(user, group)  notmember(user, group)     accounts and files of this Linux computer
//   logLike(/re/)            the log of Harbour ID has a line                 sinceLogLike(task, /re/)  a line that was written after this task was done
import { SITES } from '../web/sites/index.js'; import { CSS } from '../web/sites/look.js'; import { h } from '../../ui/dom.js'; import { openssl } from '../crypto/openssl.js'; import { py } from '../cookies/settings.js';
import idp from './sites/idp.js'; import { post, lookalike, leaks } from './sites/post.js'; import { cargo, roster, kelp, ships, tidewatch } from './sites/apps.js'; import { papers } from './sites/papers.js'; import { locker } from './sites/locker.js'; import { Phone } from './phone.js'; import { Keys, hook } from './webauthn.js'; import { Vault, bits } from './vault.js'; import { oathtool } from './totp.js'; import { hidctl } from './hidctl.js'; import { xmllint } from './xml.js'; import * as SE from './selinux.js'; import * as CE from './cedar.js';
import phone from './apps/phone.js'; import vault from './apps/vault.js'; import saml from './apps/saml.js'; import { css } from './css.js'; import { man } from './manual.js';
const styled = (f) => (o, net) => { const d = f(o, net); d.files = { '/style.css': { body: CSS, cache: 'public, max-age=3600' }, ...d.files }; return d; }; Object.assign(SITES, Object.fromEntries(Object.entries({ idp, post, lookalike, leaks, cargo, roster, kelp, ships, tidewatch, papers, locker }).map(([k, f]) => [k, styled(f)])));
export const apps = { phone, vault, saml }; export const commands = { oathtool, xmllint, openssl, hidctl, ...SE.commands, ...CE.commands }; export { css, man };
export function setup(m, d) {
  const o = d.identity ?? {}; m.phone = new Phone(m, o.phone ?? {}); m.keys = new Keys(m); m.vault = new Vault(m, o.vault ?? {}); for (const x of o.phone?.codes ?? []) m.phone.add(x); if (m.web) m.web.ui.credentials = hook(m, h); if (o.selinux) SE.setup(m, o.selinux); if (o.cedar) CE.setup(m, o.cedar);
  const old = m.started; m.started = (x) => { old?.(x); m.state = x.state; m.desk = x.desk; m.state.set('vault.items', m.vault.items.length); };
}
const EX = /^\s*([\w-]+)\s*(==|!=|<=|>=|<|>|~)\s*(.*?)\s*$/; const cmp = (v, op, w) => { w = w.replace(/^"|"$/g, ''); switch (op) { case '==': return String(v) === w; case '!=': return String(v) !== w; case '~': return String(v).includes(w); case '<=': return +v <= +w; case '>=': return +v >= +w; case '<': return +v < +w; default: return +v > +w; } };
const cut = (t, n = 2) => { const o = []; while (o.length < n - 1) { const i = t.indexOf(','); if (i < 0) break; o.push(t.slice(0, i).trim()); t = t.slice(i + 1); } return [...o, t.trim()]; }; const re = (t) => { t = t.trim(); const i = t.lastIndexOf('/'); return new RegExp(t.slice(1, i), t.slice(i + 1)); }; const LOG = '/var/log/harbour-id/auth.log'; const S = (m) => [...(m.idp?.sessions.values() ?? [])]; const U = (m, n) => { m.idp?.tick?.(); return m.idp?.db.users[n]; };
const reads = (m, t) => { const [u, p] = cut(t); if (!m.users[u] || !m.vfs.exists(p)) return null; try { m.vfs.read(p, { name: u, ...m.users[u] }); return true; } catch { return false; } };
const LK = (m) => m.web?.sites.find((x) => x.name === 'locker')?.db;
export const atoms = {
  idset: (m, t) => { const x = EX.exec(t), s = m.idp; if (!x || !s?.set || (s.up && !s.up())) return false; const v = s.set[x[1]]; return cmp(typeof v === 'string' ? v : py(v ?? null), x[2], x[3]); },
  proof: (m, t) => { const [u, p] = cut(t); return S(m).some((s) => s.user === u && s.stage === 'full' && s.amr.join('+') === p); }, in: (m, t) => { const [u, ip] = cut(t); return S(m).some((s) => s.user === u && s.stage === 'full' && s.ip === ip); }, nosession: (m, t) => { const [u, ip] = cut(t); return !!m.idp && !S(m).some((s) => s.user === u && (!ip || s.ip === ip)); },
  user: (m, t) => { const [n, e] = cut(t), x = EX.exec(e), u = U(m, n); if (!u || !x) return false; const v = x[1] === 'totp' ? !!u.totp?.on : x[1] === 'keys' ? u.keys.length : x[1] === 'codes' ? u.codes?.length ?? 0 : ['off', 'push', 'sms', 'must'].includes(x[1]) ? !!u[x[1]] : u[x[1]]; return cmp(v, x[2], x[3]); },
  consent: (m, t) => { const [u, c, s] = cut(t, 3); const x = m.idp?.db.consents[`${u} ${c}`]; return !!x && (!s || x.L.join(' ') === s); }, noconsent: (m, t) => { const [u, c] = cut(t); return !!m.idp && !m.idp.db.consents[`${u} ${c}`]; },
  vault: (m, t) => { const [n, e] = cut(t), x = EX.exec(e), i = m.vault.items.find((y) => y.name === n); if (!i || !x) return false; const v = x[1] === 'bits' ? bits(i.pass) : x[1] === 'kind' ? m.vault.audit().filter((y) => y.id === i.id).map((y) => y.kind).join(' ') || 'fine' : i[x[1]]; return cmp(v, x[2], x[3]); }, vaultsame: (m, t) => { const [n, u] = cut(t); return m.vault.items.some((x) => x.name === n && x.pass === U(m, u)?.pass); }, vaultfine: (m) => m.vault.items.length > 0 && !m.vault.audit().length,
  codes: (m, t) => m.phone.otp.some((x) => x.issuer === t.trim()), logLike: (m, t) => re(t).test(m.vfs.tryGet(LOG)?.data ?? ''), sinceLogLike: (m, t, st) => { const i = t.indexOf(','), at = st?.done?.[t.slice(0, i).trim()]; if (!at) return false; const r = re(t.slice(i + 1)); const L = m.idp?.db.events ?? []; return L.some((e) => (e.real ?? 0) >= at && r.test(Object.entries(e).filter(([k]) => !['t', 'real'].includes(k)).map(([k, v]) => `${k}=${v}`).join(' '))); },
  /* mayread(user, path), maynot(user, path): the permissions of a file on this computer */ mayread: (m, t) => reads(m, t) === true, maynot: (m, t) => reads(m, t) === false, member: (m, t) => { const [u, g] = cut(t); return !!m.users[u]?.groups?.includes(g); }, notmember: (m, t) => { const [u, g] = cut(t); return !!m.users[u] && !m.users[u].groups.includes(g); },
  locker: (m, t) => { const d = LK(m); return !!d?.ready && t.split(',').every((k) => d.results[k.trim()] === true); }, lockeruser: (m, t) => { const [n, e] = cut(t), x = EX.exec(e); try { const live = LK(m)?.G?.get('people')?.get?.(n)?.get?.(x[1]); return [JSON.parse(m.vfs.tryGet('/srv/locker/data.json').data).people[n][x[1]], ...(live === undefined ? [] : [live])].every((v) => cmp(v, x[2], x[3])); } catch { return false; } },
  lockerLike: (m, t) => re(t).test(m.vfs.tryGet('/var/log/locker/access.log')?.data ?? ''),
  ...SE.atoms, ...CE.atoms,
};
