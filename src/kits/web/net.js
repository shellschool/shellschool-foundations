// The simulated web: names, addresses, listeners and the way of one request to a server and back. Every client (browser, curl, workbench, proxy, nc) uses exchange().
import { parseRequest, responseText, Fields, parseURL, portOf, toB, reason } from './http.js';
import { makeCert, judge, shake } from './tls.js'; import { Site, page } from './server.js'; import { Sluice } from './sluice-core.js'; import { SITES } from './sites/index.js';
export const ME = '10.20.4.31';
const H2DROP = /^(connection|keep-alive|transfer-encoding|upgrade|proxy-connection)$/i;
export class WebNet {
  constructor(m, conf = {}) {
    this.m = m; this.conf = conf; this.log = []; this.sites = []; this.names = {}; this.ports = new Map(); this.trust = new Set(['Lighthouse Root CA X1', ...(conf.trust ?? [])]); this.subs = new Set(); this.seq = 0; this.now = () => m.now(); this.ui = {}; this.me = m.net?.ip ?? ME; this.sluice = new Sluice(this);
    for (const s of conf.sites ?? ['shop']) { const [n, o] = typeof s === 'string' ? [s, {}] : s.use ? [s.use, s] : [null, s]; if (n && !SITES[n]) throw new Error(`web: there is no site called ${n}`); for (const d of [n ? SITES[n]({ ...conf.options, ...o }, this) : fromYaml(s)].flat()) this.add(d); }
  }
  on(f) { this.subs.add(f); return () => this.subs.delete(f); }
  add(def) { // a site definition (see server.js) becomes reachable: name, address, ports, certificate
    const s = def instanceof Site ? def : new Site(def, this); this.sites.push(s); for (const h of s.hosts) this.names[h] = s.ip; if (s.tls && !s.cert) s.cert = makeCert({ cn: s.hosts[0], san: s.hosts.filter((h) => /\./.test(h)), ...(s.tls === true ? {} : s.tls) }, this.now());
    for (const p of s.listen) { const k = `${s.ip}:${p.port}`; const L = this.ports.get(k) ?? { ip: s.ip, port: p.port, tls: !!p.tls, sites: [] }; L.sites.push(s); this.ports.set(k, L); } const N = this.m.net; if (N?.dns && !s.hidden) { for (const h of s.hosts) N.dns[h] = s.ip; if (!N.up.includes(s.ip)) N.up.push(s.ip); } return s;
  }
  site(name) { return this.sites.find((s) => s.name === name || s.hosts.includes(name)) ?? null; }
  resolve(host) { host = host.toLowerCase(); if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return host; if (host === 'localhost') return '127.0.0.1'; const f = this.m.vfs?.tryGet('/etc/hosts')?.data ?? ''; for (const l of f.split('\n')) { const [ip, ...n] = l.replace(/#.*/, '').trim().split(/\s+/); if (n.includes(host)) return ip; } return this.names[host] ?? this.m.net?.dns?.[host] ?? null; }
  find(ip, port) { const L = this.ports.get(`${ip}:${port}`); return L && !L.sites.every((s) => s.down) ? L : null; }
  rtt(ip) { const s = this.sites.find((x) => x.ip === ip); return s?.rtt ?? 12; }
  // One connection. The text "raw" may hold several requests, one after the other.
  // { host, port, tls, raw, via, sni, alpn: ['h2', 'http/1.1'], h3, offer: ['1.2', '1.3'], insecure, trust, ip, from, internal, proto }
  // gives { error: { code, text }, ip, port, tls, cert, problem, proto, replies: [{ req, res... , raw, delay }], raw, closed, waiting }
  async exchange(o) {
    const out = { host: o.host, port: o.port, replies: [], raw: '', proto: o.proto ?? 'http/1.1' }; const ip = o.ip ?? this.resolve(o.host); if (!ip) return { ...out, error: { code: 'dns', text: `Could not resolve host: ${o.host}` } }; out.ip = ip; const L = this.find(ip, o.port);
    if (!L) { const known = this.ports.has(`${ip}:${o.port}`) || this.sites.some((s) => s.ip === ip) || this.m.net?.up?.includes(ip) || ip === '127.0.0.1' || ip === this.me; return { ...out, error: known ? { code: 'refused', text: `Failed to connect to ${o.host} port ${o.port}` } : { code: 'timeout', text: `Connection timed out` } }; } out.listener = L;
    const byName = (n) => L.sites.find((s) => s.hosts.includes((n ?? '').toLowerCase().replace(/:\d+$/, ''))); out.rtt = L.sites[0].rtt;
    if (o.tls) { if (!L.tls) return { ...out, error: { code: 'tls', text: 'wrong version number' } }; const s = byName(o.sni ?? o.host) ?? L.sites[0]; const T = shake({ offer: o.offer, versions: s.versions, alpn: o.alpn ?? ['http/1.1'], serves: s.alpn }); if (T.error) return { ...out, error: { code: 'version', text: 'no protocol in common' }, site: s }; out.tls = T; out.cert = s.cert; out.problem = judge(s.cert, o.sni ?? o.host, this.now(), o.trust ?? this.trust); out.proto = o.h3 && s.h3 ? 'h3' : T.alpn ?? 'http/1.1'; if (out.problem && !o.insecure) return { ...out, error: { code: 'cert', text: out.problem.text } }; }
    let rest = o.raw ?? ''; if (rest === '' && o.raw !== undefined) return out; if (o.raw === undefined) return out;
    if (L.tls && !o.tls) { const s = L.sites[0]; const r = page(400, s, 'The plain HTTP request was sent to HTTPS port'); const raw = responseText({ status: 400, headers: [['Server', s.server], ['Content-Type', 'text/html'], ['Content-Length', r.length], ['Connection', 'close']], body: r }); out.replies.push({ raw, status: 400, bad: 'plain text on the TLS port' }); return { ...out, raw, closed: true }; }
    for (let n = 0; n < 50 && rest !== ''; n++) {
      const q = parseRequest(rest); if (q.incomplete) { const s = byName(q.headers?.get('host')) ?? L.sites[0]; out.waiting = q.why; const raw = s.plain(408, { close: true }); out.late = raw; break; } const host = q.ok ? q.headers.get('host') ?? '' : /\nhost:[ \t]*([^\r\n]*)/i.exec(rest)?.[1] ?? ''; const abs = q.ok && /^https?:/i.test(q.target) ? parseURL(q.target) : null; const s = byName(abs ? abs.host : host) ?? L.sites[0];
      const ctx = { net: this, ip: o.from ?? this.me, tls: out.tls, cert: out.cert, now: this.now(), proto: out.proto, port: o.port, via: o.via, listener: L, serverIp: ip }; const used = rest; let r;
      if (q.error) r = { raw: s.plain(q.error.status, { close: true, why: q.error.why }), status: q.error.status, close: true, delay: 1, bad: q.error.why }; else r = await s.respond(q, ctx); if (r.hang) { out.waiting = 'the server took the request, but it does not answer'; out.hang = true; this.note(o, q, s, { status: 0, raw: '' }, used, out); break; }
      if ((out.proto === 'h2' || out.proto === 'h3') && r.raw && !q.error) { const v = out.proto[1]; const H = new Fields(r.headers.list.filter(([k]) => !H2DROP.test(k)).map(([k, x]) => [k.toLowerCase(), x])); r.headers = H; r.raw = responseText({ status: r.status, version: v, headers: H, wire: r.body }); r.wire = r.body; }
      rest = q.ok ? q.rest : ''; const one = q.ok ? used.slice(0, used.length - rest.length) : used; r.req = q.ok ? q : null; r.sent = one; r.site = s; out.replies.push(r); out.raw += r.raw; this.note(o, q, s, r, one, out); if (r.close) { out.closed = true; break; }
    } return out;
  }
  note(o, q, s, r, sent, c) { if (o.internal && !o.logInternal) return; const host = q.headers?.get('host') ?? o.host; const url = `${o.tls ? 'https' : 'http'}://${host}${/^https?:/i.test(q.target ?? '') ? '' : q.target ?? ''}`; const e = { id: ++this.seq, t: this.now(), via: o.via ?? '?', method: q.method ?? '?', url, status: r.status, sent, got: r.raw, proto: c.proto, site: s.name }; this.log.push(e); if (this.log.length > 800) this.log.shift(); for (const f of [...this.subs]) f(e); }
  // Convenience for clients: builds the text of one request for a URL and sends it.
  async send({ method = 'GET', url, headers = [], body = '', ...o }) { const u = typeof url === 'string' ? parseURL(url) : url; const h = new Fields(headers); if (!h.has('host')) h.list.unshift(['Host', u.host]); if (body !== '' && !h.has('content-length')) h.add('Content-Length', body.length); return this.exchange({ host: u.hostname, port: portOf(u), tls: u.protocol === 'https:', raw: `${method} ${u.pathname}${u.search} HTTP/1.1\r\n${h.text()}\r\n${body}`, ...o }); }
  skip(ms) { this.m.skip?.(ms); for (const f of [...this.subs]) f(null); }
}
// A small site written in lab.yaml: { host, ip, tls, routes: [{ path, method, status, type, headers, body }] }
function fromYaml(s) { return { name: s.name ?? s.host, hosts: [s.host].flat(), ip: s.ip, listen: s.listen, tls: s.tls, rtt: s.rtt, server: s.server, log: s.log, routes: (s.routes ?? []).map((r) => [`${r.method ?? 'GET'} ${r.path}`, (q, a) => { a.status(r.status ?? 200); if (r.delay) a.delay(r.delay); for (const [k, v] of Object.entries(r.headers ?? {})) for (const x of [v].flat()) a.add(k, x); a.send(toB(r.body ?? ''), r.type ?? 'text/html; charset=utf-8'); }]) }; }
// Pages that other parts of the platform have put into machine.net.http stay reachable.
export function adoptOld(net) { const by = {}; for (const [k, v] of Object.entries(net.m.net?.http ?? {})) { const u = parseURL(k); if (!u || net.names[u.hostname]) continue; (by[u.host] ??= { name: u.host, hosts: [u.hostname], ip: net.m.net.dns?.[u.hostname] ?? '10.20.4.25', listen: [{ port: portOf(u), tls: u.protocol === 'https:' }], tls: u.protocol === 'https:', routes: [], hidden: true }).routes.push([`GET ${u.pathname}`, (q, r) => { r.status(v.status ?? 200); for (const [a, b] of Object.entries(v.headers ?? {})) r.set(a, b); r.send(toB(v.body ?? ''), v.type ?? 'text/html; charset=utf-8'); }]); } for (const d of Object.values(by)) net.add(d); }
export { reason };
