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
//
// ---------- For later modules ----------
// (15 cookies, sessions and tokens; 16 HTML, JavaScript and DevTools; 17 web architecture; 21 authentication; 22 OWASP Top 10)
// You do not have to change this kit. Make a small kit of your own that adds sites, and name both in lab.yaml: "kits: [web, bank]".
//
// 1. A SITE is a function (options, net) that returns a definition. All its keys are described at the top of server.js. Register it when your kit is loaded:
//      import { SITES } from '../web/sites/index.js'; import { html, raw } from '../web/server.js'; import { doc, head, CSS } from '../web/sites/look.js';
//      SITES.bank = (o) => ({ name: 'bank', title: 'Harbour Bank', hosts: ['bank.harbourline.lab'], ip: '10.20.4.70', tls: true, cookie: 'bank_sid', log: o.log,
//        db: { users: { mary: { pass: 'x', role: 'customer' } }, notes: [] },                  free data. In lab.yaml: store(bank, notes.length >= 1), store(bank, users.mary.role == admin)
//        files: { '/style.css': { body: CSS, cache: 'public, max-age=3600' } }, routes: [ ... ] });
//      lab.yaml:  web: { sites: [bank, {use: bank, broken: true}] }                              the second form passes options to the function
//    A site that needs no program can stand in lab.yaml itself: {host: a.harbourline.lab, ip: 10.20.4.71, tls: true, routes: [{path: /, method: GET, status: 200, headers: {X-A: 1}, body: "<h1>Hi</h1>"}]}
//
// 2. A PAGE is made with the template html`...`, which encodes every value. raw(text) does not, so raw() is how you build a page with XSS on purpose (see "oldSearch" in sites/shop.js).
//      ['GET /hello/:name', (q, r) => r.html(doc({ title: 'Hello', header: head('Bank', [['Start', '/']]), head: html`<link rel="stylesheet" href="/style.css">`, body: html`<h1>Hello ${q.params.name}</h1>` }))]
//    Scripts and style sheets of a page really run, in a locked frame without any way out (frame.js). fetch, forms, cookies, localStorage, history, events and alert work. The panels Elements, Console and Storage show and change them.
//
// 3. A HANDLER gets q (the request) and r (the answer). Paths may hold :name and *, methods may be joined: 'GET|POST /x', 'ANY /x'.
//      q: method, path, params, query.get('a'), h('header'), cookies.name, form(), json(), parts(), auth (Basic or Bearer), session, ip, site.db, ctx.now, ctx.tls
//      r: status(201), set(name, value), add(name, value), html(), text(), json(), redirect('/x', 303), cookie(name, value, 'Path=/; HttpOnly'), error(403, text), delay(ms), chunked(), hang()
//      ['POST /notes', (q, r) => { const f = q.form() ?? {}; if (!f.text) return r.error(422, 'A text is needed'); q.site.db.notes.push(f.text); r.redirect('/notes', 303); }]
//    before(q, r) and after(q, r) of a site run for every request. HEAD, OPTIONS, 304, ranges, 404, 405 and 501 are done for you. errorPage(code, q, text) gives your own error page.
//
// 4. USERS AND SESSIONS: r.start({ user }) makes a session and sends its cookie (name: "cookie" of the site, attributes: second argument). Later q.session.user is there. End it with q.site.sessions.delete(q.session.id).
//      ['POST /login', (q, r) => { const f = q.form() ?? {}, u = q.site.db.users[f.user]; if (!u || u.pass !== f.password) return r.error(401, 'No'); r.start({ user: f.user }, 'Path=/; HttpOnly; Secure; SameSite=Lax'); r.redirect('/', 303); }]
//      ['GET /admin', (q, r) => (q.session?.user === 'paige' ? r.html('...') : r.error(q.session ? 403 : 401))]
//    The cookie jar of the browser follows RFC 6265bis: Domain, Path, Secure, HttpOnly, SameSite, prefixes, expiry. DevTools, Storage shows why a cookie was refused, and lets the learner change and delete cookies. Tokens: see "who" and "need" in api(), sites/echo.js.
//    jar(bank_sid) and jar(role, admin) are true for the cookies of the browser. A cookie that was changed by hand sets the note dev.cookie == name.
//
// 5. THE PROXY (Sluice) needs no preparation: put sluice into "apps". "proxy: true" connects the browser from the start. Example of a task: change a hidden field:
//      condition: "rawLike(/ \\/book [\\s\\S]*\\bprice=1(&|$)[\\s\\S]*=>\\nHTTP\\/\\S+ 200/m)"      any way counts, proxy, repeater or curl. Only through the proxy: "sluice.edited ~ /\\/book/"
//    Rows of the history, the repeater, "hold answers too" and "copy as curl" work with every site.
//
// 6. SERVERS IN A ROW: gateway({ name, hosts, ip, tls, cache: true, pool: [{ host, port }], ... }) from server.js is a load balancer, a reverse proxy or a CDN. It adds X-Forwarded-For, Via and X-Request-Id, answers 502 and 504, and keeps copies. Example: "edge" in sites/index.js.
//      SITES.front = () => gateway({ name: 'front', hosts: ['www2.harbourline.lab'], ip: '10.20.4.80', tls: true, id: 'lb01', showBackend: true, pool: [{ host: 'app1.harbourline.lab', port: 80 }, { host: 'app2.harbourline.lab', port: 80 }] });
//    Empty its cache with the method PURGE. "down: true" switches a site off, so that you can show what the others do.
//    REAL nginx SETTINGS: {use: shop, nginx: "server { ... }"} with "world: {admin: true, host: web01, ip: <address of the site>}". The learner edits /etc/nginx/sites-available/shop. What is understood stands at the top of nginx.js.
//
// 7. CONDITIONS: prefer the result, not the way. store() for the data of the server, sentLike() and rawLike() for requests, sinceLike(task, /re/) for "try again after the repair", and "after: task" of the platform.
//      A repair with proof:   - {id: fix, condition: "has(/etc/nginx/sites-available/shop, /server_tokens\\s+off/)"}      - {id: proof, condition: "sinceLike(fix, /\\/orders\\/7007 403/)"}
//    In a regular expression, rawLike sees "request, empty line, body", then a line "=>", then the answer. HTTP/2 answers have small letters in the names of the headers, so write /.../i.
//
// 8. OTHER USEFUL OPTIONS: ptr, ca, cached, trust, preload (above). net.agent.fetch({ url, method, body, headers, dest: 'document' }) is the browser without a window, for tests in node: see WITHOUT in tests/by-hand/14-http.mjs.
//    The helpers go, dev, row, inPage, menu, reload, line and bench in that file drive the windows in the browser test. Import them.
//    Not simulated: WebSockets, HTTP/2 frames on the wire (only as a table), service workers, iframes with srcdoc, more than one learner. A page cannot load anything from outside the lab.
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
