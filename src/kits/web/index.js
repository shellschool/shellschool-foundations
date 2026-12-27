// Kit "web": the simulated web. Browser, DevTools, an intercepting proxy, an HTTP workbench, curl, and servers that receive and answer real HTTP messages.
//
// In lab.yaml:
//   desktop:
//     machine: linux
//     kits: [web]
//     apps: [tide, bench, sluice, lens, race, terminal, files, guide]     tide = Tidebrowser with DevTools, bench = HTTP Workbench, sluice = intercepting proxy, lens = URL Lens, race = Protocol Race
//     web:
//       sites: [shop, api, {use: shop, https: redirect, log: /var/log/web/shop.log}, {host: x.harbourline.lab, ip: 10.20.4.90, tls: true, routes: [{path: /, body: "<h1>Hi</h1>", headers: {X-Test: a}}]}]
//             names from sites/index.js, the same with options, or small sites written here
//       options: {...}      given to every site
//       trust: [Harbourline Internal CA]   more certificate authorities that everybody trusts
//       ca: {/home/learner/our-ca.crt: harbour}   puts the certificate of an authority of tls.js into a file, for update-ca-certificates and curl --cacert
//       ptr: {198.51.100.7: crawl-7.search.example}   names for "host IP" and "dig -x IP"
//       preload: [name]     names on the HSTS preload list
//       start: address that Tidebrowser opens first    links: [[title, address]] of the start page
//       cached: [{url, age: 172800, replace: {'new text': old text}}]   the browser was there before (age in seconds) and still has the page of that day in its cache
//       bench: {host, port, tls, raw, autoLength}      lens: address      proxy: true (Tidebrowser uses Sluice from the start)
//
// Files (everything without "apps/" also runs in node):
//   http.js      messages: parseRequest, parseResponse, Fields, chunked, forms, uploads, dates, ranges, negotiation
//   server.js    Site: routes, templates (html, raw), sessions, conditional requests, ranges, gzip. gateway(): load balancer, reverse proxy, CDN
//   net.js       WebNet = machine.web: names, addresses, ports, TLS, exchange(). machine.web.log holds every request
//   store.js     CookieJar, HttpCache, Hsts       tls.js  certificates       csp.js  Content Security Policy, frames
//   agent.js     Agent = machine.web.agent: the browser without a window: redirects, cookies, cache, CORS, referrer
//   page.js, frame.js, rewrite.js    how a page is made safe, and how its scripts run
//   sluice-core.js, race.js, commands.js (curl, wget, nc, openssl), explain.js (what every header means)
//
// Conditions for lab.yaml:
//   sentLike(/re/)      a request was made: "via METHOD url status", for example sentLike(/^curl POST .*\/orders 201/). via: browser, curl, wget, nc, openssl, workbench, repeater, browser+sluice, curl+sluice
//   overLike(/re/)      the same with the version in place of the method: "browser h3 https://... 200". Versions: h1, h2, h3
//   rawLike(/re/)       the raw request, then "=>", then the raw answer (first 4000 bytes) fits
//   handLike(/re/)      the same, but only for requests that did not come from the browser window
//   sinceLike(task, /re/)   like sentLike, but only requests that were made after this task of the lab was done
//   store(site, path == value)   the data of a server, for example store(shop, orders.length == 1). Operators: == != >= <= > < ~ (contains)
//   stored(address)     the browser cache has a copy of an address that contains this text
//   jar(name)  jar(name, value)  the browser has this cookie       hsts(host)       usescert(host)  the learner accepted a bad certificate       trusts(name)  this computer trusts the authority
//   notes set by the windows: tide.url, tide.status, tide.error, tide.cert, tide.alert, tide.lock, tide.saved, tide.source, tide.devtools, dev.request, dev.tab, dev.panel, dev.storage, dev.header, dev.line, dev.nocache,
//   console.log, console.ran, csp.blocked, cors.blocked, clock.skip, bench.status, bench.sent, bench.compared, bench.part, sluice.forward, sluice.drop, sluice.edited, repeater.status, repeater.sent, lens.*, race.*
//
// More about the design, and how modules 15, 16, 17 and 22 should use it: NOTES.md
import { WebNet, adoptOld } from './net.js'; import { CAS, makeCert, pem } from './tls.js'; import { commands } from './commands.js'; import { Agent } from './agent.js'; import tide from './apps/tide.js'; import bench from './apps/bench.js'; import sluice from './apps/sluice.js'; import lens from './apps/lens.js'; import race from './apps/race.js'; import css from './css.js'; import man from './manual.js'; import { shown, parseURL, Fields, fromB, toB, httpDate, siteOf } from './http.js';
export const apps = { tide, bench, sluice, lens, race }; export { commands, css, man };
export function setup(m, d) {
  const conf = d.web ?? {}; const net = new WebNet(m, conf); m.web = net; m.net.web = net; net.agent = new Agent(net); net.agent.proxy = !!conf.proxy; net.storage = { local: {} }; net.ui.hasSluice = (d.apps ?? []).includes('sluice'); adoptOld(net); for (const R of new Set(Object.values(m.net.remote ?? {}))) { if (!R.net) R.net = {}; R.net.web = Object.assign(Object.create(net), { me: R.net.ip ?? net.names[R.host] ?? net.me }); }
  const old = m.started; m.started = (x) => { old?.(x); const S = x.state; net.on(() => S.poke()); }; if (m.vfs) { if (!m.vfs.exists('/usr/local/share/ca-certificates')) m.vfs.put('/usr/local/share/ca-certificates', { type: 'd', owner: 'root', mode: 0o755 }); for (const [path, k] of Object.entries(conf.ca ?? {})) m.vfs.put(path, { data: pem(makeCert({ cn: CAS[k].cn, o: CAS[k].o, c: CAS[k].c, by: 'self', from: new Date(CAS[k].from).toISOString(), to: new Date(CAS[k].to).toISOString(), key: CAS[k].key }, net.now())), owner: m.user ?? 'learner', mtime: net.now() - 5 * 864e5 }); } for (const [ip, n] of Object.entries(conf.ptr ?? {})) if (m.net?.dns) m.net.dns[n] ??= ip; net.ready = remember(net, conf.cached ?? []); conf.ready?.(net); for (const s of net.sites) s.def.ready?.(net, s, m);
}
// "cached": the browser visited these addresses some time ago, and still has the pages of that day
async function remember(net, L) { for (const { url, age = 86400, replace = {} } of L) { const u = parseURL(url), t = net.now(); const h = new Fields([['Host', u.host], ['User-Agent', net.agent.ua], ['Accept-Language', net.agent.lang], ['Accept-Encoding', 'gzip, deflate, br']]); const x = await net.send({ url: u, headers: [...h].filter(([k]) => k !== 'Accept-Encoding'), via: 'before', internal: true }); const r = x.replies[0]; if (!r) continue; let body = fromB(r.body); for (const [a, b] of Object.entries(replace)) body = body.split(a).join(b); const H = r.headers.copy(); H.set('date', httpDate(t - age * 1000)); net.agent.cache.put({ method: 'GET', url: u.href, headers: h }, { status: r.status, reason: r.reason, headers: H, body: toB(body), extra: { proto: 'h2', ip: x.ip, tls: x.tls, cert: x.cert } }, { key: `${siteOf(u.hostname)}|${u.href}`, sent: t - age * 1000 }); } }
const re = (t) => { const i = t.lastIndexOf('/'); return new RegExp(t.slice(1, i), t.slice(i + 1)); };
const get = (o, path) => path.split('.').reduce((x, k) => (x == null ? undefined : Array.isArray(x) && !/^(\d+|length)$/.test(k) ? x.find((y) => String(y.id) === k || String(y.name) === k) : x[k]), o);
export const atoms = {
  sentLike: (m, t) => { const r = re(t); return !!m.web?.log.some((e) => r.test(`${e.via} ${e.method} ${e.url} ${e.status}`)); },
  overLike: (m, t) => { const r = re(t); return !!m.web?.log.some((e) => r.test(`${e.via} ${{ h2: 'h2', h3: 'h3' }[e.proto] ?? 'h1'} ${e.url} ${e.status}`)); },
  rawLike: (m, t) => { const r = re(t); return !!m.web?.log.some((e) => r.test(shown(e.sent) + '\n=>\n' + shown(e.got.slice(0, 4000)))); },
  handLike: (m, t) => { const r = re(t); return !!m.web?.log.some((e) => !/^browser/.test(e.via) && r.test(shown(e.sent) + '\n=>\n' + shown(e.got.slice(0, 4000)))); },
  sinceLike: (m, t, st) => { const i = t.indexOf(','); const from = st?.done?.[t.slice(0, i).trim()]; if (!from) return false; const r = re(t.slice(i + 1).trim()); return !!m.web?.log.some((e) => e.real >= from && r.test(`${e.via} ${e.method} ${e.url} ${e.status}`)); },
  store: (m, t) => { const x = /^\s*([\w.-]+)\s*,\s*([\w.-]+)\s*(?:(==|!=|>=|<=|>|<|~)\s*(.*))?$/.exec(t); const s = x && m.web?.site(x[1]); if (!s) return false; const v = get(s.db, x[2]); if (!x[3]) return !!v; const w = x[4].trim().replace(/^"|"$/g, ''); switch (x[3]) { case '==': return String(v) === w; case '!=': return String(v) !== w; case '~': return String(typeof v === 'object' ? JSON.stringify(v) : v).includes(w); case '>=': return +v >= +w; case '<=': return +v <= +w; case '>': return +v > +w; default: return +v < +w; } },
  stored: (m, t) => !!m.web?.agent.cache.all().some((e) => e.url.includes(t.trim())),
  jar: (m, t) => { const [n, v] = t.split(/,\s*/); return !!m.web?.agent.jar.list.some((c) => c.name === n && (v === undefined || c.value === v)); },
  trusts: (m, t) => !!m.web?.trust.has(t.trim()),
  hsts: (m, t) => !!m.web?.agent.hsts.has(t.trim()), usescert: (m, t) => !!m.web?.agent.okCert.has(t.trim()),
};
