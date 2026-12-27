// Kit "cookies": sites, a command and a window for cookies, sessions and tokens. Use it together with the kit "web": "kits: [web, cookies]".
//
// Sites for "web: { sites: [...] }" (each file in sites/ describes its options at the top):
//   ferry     visits, language, a price in a cookie, a sealed cookie          bakery   sends any Set-Cookie line that the learner writes
//   bridge    the staff portal: sign-in, sessions as files, CSRF, devices. With "world: {admin: true, host: bridge01, ip: 10.20.4.60}" its settings stand in /srv/bridge/settings.py, and the unit is bridge.service
//   times, kitchen, tides, adwave, chat    three sites, the advertising company that sees all of them, and a chat window in a frame
//   gifts, boat    pages of strangers: a picture from the portal, and forged requests (CSRF) against it
//   notes     a web app with localStorage, sessionStorage and a token, service notes, /srv/notes/settings.py      widgets   a weather window that collects too much
//   fleet     an API with JSON Web Tokens and refresh tokens, service fleet, /srv/fleet/settings.py      canteen   a second service with the same secret
//   board, pics, rates, office, partner, nosy     pages of several origins, and an API with CORS, service rates, /srv/rates/settings.py
// Every site with settings takes { settings: {NAME: value}, show: [NAMES in the file] }.
//
// Commands: jwt decode | encode (like jwt-cli), labclock +20m (moves the clock of the lab). Window: tokens = Token Lens.
//
// Conditions:
//   cook(name)  cook(name, field == value)   a cookie of the browser. Fields: value domain path life (seconds from its birth, or "session") secure httpOnly sameSite hostOnly part. Operators == != ~ <= >=
//   refusedLike(/re/)      the browser refused a cookie: "Set-Cookie line => reason"         heldLike(/re/)   it did not send one: "METHOD url name => reason"
//   gotcookie(address, name)   a request to an address that begins so carried this cookie    nocookie(...)    one came without it
//   sincegot(task, address, name)  sincenot(task, address, name)      the same, but only requests after this task was done
//   corsLike(/re/)   the browser hid an answer from a script: "origin METHOD url => reason"
//   regexok(rates)   the patterns for origins let our own hosts in, and nobody else
//   rtused(200)   a refresh token was used again, after it had worked once, and got this status      fleetghost(200)   an access token was used after the sign-out of its family
//   strongset(site, NAME, 256)   the value in use is long enough for so many bits, in hex or in Base64
//   ghost(401)   somebody asked for /me with a session after its sign-out, and got this status      stays(86400)   one session still worked for /me after so many seconds
//   sinceRawLike(task, /re/)   like rawLike of the kit web, but only after this task
//   local(origin, key)   the local storage of this origin has the key
//   setting(site, NAME == value)   what the running service uses (after a restart)           sess(site, field == n)   sessions on the server: all, weak (numbers), or the name of a user
import { SITES } from '../web/sites/index.js'; import { CSS } from '../web/sites/look.js'; import { shown } from '../web/http.js'; import { py } from './settings.js'; import { read } from './jwt.js'; import { mark } from './store.js'; import { jwt, labclock, python3, man } from './commands.js'; import tokens from './apps/tokens.js'; import css from './css.js';
import ferry from './sites/ferry.js'; import bakery from './sites/bakery.js'; import bridge from './sites/bridge.js'; import { gifts, boat } from './sites/strangers.js'; import { notes, widgets } from './sites/notes.js'; import { fleet, canteen } from './sites/fleet.js'; import { board, pics, rates, office, partner, nosy } from './sites/origins.js'; import { times, kitchen, tides, adwave, chat } from './sites/tracking.js';
const styled = (f) => (o, net) => { const d = f(o, net); for (const x of [d].flat()) x.files = { '/style.css': { body: CSS, cache: 'public, max-age=3600' }, ...x.files }; return d; };
Object.assign(SITES, Object.fromEntries(Object.entries({ ferry, bakery, bridge, gifts, boat, times, kitchen, tides, adwave, chat, notes, widgets, fleet, canteen, board, pics, rates, office, partner, nosy }).map(([k, f]) => [k, styled(f)])));
export const apps = { tokens }, commands = { jwt, labclock, python3 }; export { css, man };
export function setup() {}
const re = (t) => { const i = t.lastIndexOf('/'); return new RegExp(t.slice(1, i), t.slice(i + 1)); }; const cmp = (v, op, w) => { switch (op) { case '==': return String(v) === w; case '!=': return String(v) !== w; case '~': return String(v).includes(w); case '<=': return +v <= +w; case '>=': return +v >= +w; case '<': return +v < +w; default: return +v > +w; } };
const EX = /^\s*(\w+)\s*(==|!=|<=|>=|<|>|~)\s*(.*?)\s*$/; const has = (e, name) => new RegExp(`\\ncookie:[^\\n]*[ ;]${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}=`, 'i').test(shown(e.sent)); const hit = (m, p, f) => !!m.web?.log.some((e) => e.url.startsWith(p) && !(e.via ?? '').startsWith('before') && f(e));
const three = (t) => t.split(/,\s*/).map((x) => x.trim()); const from = (st, k) => st?.done?.[k] ?? Infinity;
const sidOf = (e, n) => new RegExp(`\\ncookie:[^\\n]*[ ;]${n}=([^;\\n]*)`, 'i').exec(shown(e.sent))?.[1];
export const atoms = {
  ghost: (m, t) => { const n = m.web?.site('bridge')?.cookie, out = new Set(); for (const e of m.web?.log ?? []) { const id = sidOf(e, n); if (!id) continue; if (e.method === 'POST' && /\/logout$/.test(e.url)) out.add(id); else if (/\/me$/.test(e.url) && out.has(id) && e.status === +t) return true; } return false; },
  stays: (m, t) => { const n = m.web?.site('bridge')?.cookie, first = {}; for (const e of m.web?.log ?? []) { const id = sidOf(e, n); if (id && /\/me$/.test(e.url) && e.status === 200) { first[id] ??= e.t; if (e.t - first[id] >= +t * 1000) return true; } } return false; },
  cook: (m, t) => { const i = t.indexOf(','); const n = (i < 0 ? t : t.slice(0, i)).trim(), x = i < 0 ? null : EX.exec(t.slice(i + 1)); m.web?.agent.jar.sweep(); return !!m.web?.agent.jar.list.some((c) => { if (c.name !== n) return false; if (!x) return true; const v = x[1] === 'life' ? (c.expires === null ? 'session' : Math.round((c.expires - c.created) / 1000)) : x[1] === 'sameSite' ? c.sameSite ?? 'none given' : c[x[1]]; return cmp(v, x[2], x[3]); }); },
  local: (m, t) => { const [o, k] = three(t); return m.web?.storage.local[o]?.[k] !== undefined; },
  refusedLike: (m, t) => { const r = re(t); return !!m.web?.agent.log.some((x) => x.setCookies?.some((c) => !c.ok && r.test(`${c.line} => ${c.why}`))); }, heldLike: (m, t) => { const r = re(t); return !!m.web?.agent.log.some((x) => x.held?.some((c) => r.test(`${x.method} ${x.url} ${c.name} => ${c.why}`))); },
  gotcookie: (m, t) => { const [p, n] = three(t); return hit(m, p, (e) => has(e, n)); }, nocookie: (m, t) => { const [p, n] = three(t); return hit(m, p, (e) => !has(e, n)); },
  sincegot: (m, t, st) => { const [k, p, n] = three(t); return hit(m, p, (e) => e.real >= from(st, k) && has(e, n)); }, sincenot: (m, t, st) => { const [k, p, n] = three(t); return hit(m, p, (e) => e.real >= from(st, k) && !has(e, n)); },
  sinceRawLike: (m, t, st) => { const i = t.indexOf(','); const r = re(t.slice(i + 1).trim()), a = from(st, t.slice(0, i).trim()); return !!m.web?.log.some((e) => e.real >= a && r.test(shown(e.sent) + '\n=>\n' + shown(e.got.slice(0, 4000)))); },
  setting: (m, t) => { const i = t.indexOf(','); const s = m.web?.site(t.slice(0, i).trim()), x = EX.exec(t.slice(i + 1)); if (!s?.set || !x || (s.up && !s.up())) return false; const v = s.set[x[1]]; return cmp(typeof v === 'string' ? v : py(v ?? null), x[2], x[3].replace(/^"|"$/g, '')); },
  corsLike: (m, t) => { const r = re(t); return !!m.web?.agent.log.some((x) => x.cors && r.test(`${x.reqHeaders?.get('origin')} ${x.method} ${x.url} => ${x.cors}`)); },
  regexok: (m, t) => { const s = m.web?.site(t.trim()); const L = [s?.set?.CORS_ALLOWED_ORIGIN_REGEXES ?? []].flat(); if (!L.length || (s.up && !s.up())) return false; const ok = (o) => L.some((x) => { try { return new RegExp(`^(?:${x})`).test(o); } catch { return false; } }); return ok('https://wiki.harbourline.lab') && !['https://harbourline.lab.nosy.example', 'https://evilharbourline.lab', 'https://wiki.harbourline.lab.nosy.example', 'https://wikixharbourline.lab', 'https://wiki.harbourlinexlab', 'http://wiki.harbourline.lab', 'https://nosy.example'].some(ok); },
  rtused: (m, t) => { const n = {}; for (const e of m.web?.log ?? []) { if (e.method !== 'POST' || !/\/token\/refresh$/.test(e.url)) continue; const r = /rt_[0-9a-f]+/.exec(e.sent)?.[0]; if (!r) continue; if (e.status === +t && (n[r] ?? 0) >= 1) return true; if (e.status === 200) n[r] = (n[r] ?? 0) + 1; } return false; },
  fleetghost: (m, t) => { const s = m.web?.site('fleet'), out = new Set(); if (!s) return false; for (const e of m.web.log) { const r = /rt_[0-9a-f]+/.exec(e.sent)?.[0]; if (/\/logout$/.test(e.url) && e.method === 'POST' && r) { const x = s.db.refresh[mark(r)]; if (x) out.add(x.fam); continue; } const b = /\nauthorization: ?bearer (\S+)/i.exec(shown(e.sent))?.[1]; if (b && e.method === 'GET' && e.status === +t && out.has(String(read(b).payload?.jti ?? '').split('-')[0])) return true; } return false; },
  strongset: (m, t) => { const [s, k, n] = three(t); const x = m.web?.site(s); if (!x?.set || (x.up && !x.up())) return false; const v = String(x.set[k] ?? '').replace(/=+$/, ''); return new Set(v).size >= 10 && v.length * (/^[0-9a-f]+$/i.test(v) ? 4 : 6) >= +n; },
  sess: (m, t) => { const i = t.indexOf(','); const s = m.web?.site(t.slice(0, i).trim()), x = EX.exec(t.slice(i + 1)); if (!s?.store || !x) return false; const A = s.store.all(); return cmp(x[1] === 'all' ? A.length : x[1] === 'weak' ? A.filter((y) => y.id.length < 16).length : A.filter((y) => y.user === x[1]).length, x[2], x[3]); },
};
