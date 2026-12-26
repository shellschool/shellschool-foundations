// Web servers of the simulation. A site is a plain object:
//   { name, hosts: ['shop.harbourline.lab'], ip, listen: [{ port: 80 }, { port: 443, tls: true }], tls: true | { cn, san, by, days, age, from, to }, server: 'nginx/1.24.0 (Ubuntu)',
//     alpn: ['h2', 'http/1.1'], h3, versions: ['1.2', '1.3'], rtt (ms), log: '/var/log/nginx/shop.access.log', maxBody, headers: [[name, value]] (on every answer),
//     db: {...} (free data, conditions can look into it), files: { '/app.css': { type, body, cache, age (days) } }, before(q, r), after(q, r), errorPage(status, q), routes: [['GET /products/:id', (q, r) => ...], ...] }
// The framework answers HEAD, OPTIONS, 404, 405, 501, conditional requests, ranges and gzip by itself, as a good server does.
import { Fields, reason, METHODS, toB, fromB, parseForm, parseMultipart, parseAuth, mime, params, negotiate, parseRange, etagMatch, httpDate, parseDate, hash, gzip, chunk, typeOf, isText, parseURL, cacheControl, responseText } from './http.js';
import { strftime } from '../../core/commands.js'; import { HttpCache } from './store.js';
const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(String(s ?? '')); // the dangerous one: text goes into the page as it is
const put = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(put).join('') : v === false || v == null ? '' : escH(v));
export const html = (S, ...V) => new Raw(S.reduce((a, s, i) => a + put(V[i - 1]) + s)); // html`<b>${name}</b>` escapes every value
export const page = (status, s, extra) => `<html>\r\n<head><title>${status} ${reason(status)}</title></head>\r\n<body>\r\n<h1>${status} ${reason(status)}</h1>\r\n${extra ? `<p>${escH(extra)}</p>\r\n` : ''}<hr><small>${escH(s?.server ?? 'server')}</small>\r\n</body>\r\n</html>\r\n`;

export class Request {
  constructor(q, ctx, site) { Object.assign(this, { method: q.method, target: q.target, version: q.version, headers: q.headers, body: q.body, ctx, site, ip: ctx.ip, trailers: q.trailers }); const abs = /^https?:/i.test(q.target); this.host = (abs ? parseURL(q.target).host : q.headers.get('host') ?? site.hosts[0]).toLowerCase(); this.scheme = ctx.tls ? 'https' : 'http'; const u = parseURL(abs ? q.target : `${this.scheme}://${this.host || site.hosts[0]}${q.target === '*' ? '/' : q.target}`); this.url = u ?? parseURL(`${this.scheme}://${site.hosts[0]}/`); this.rawPath = abs ? this.url.pathname : q.target.split('?')[0]; this.query = this.url.searchParams; try { this.path = decodeURIComponent(this.url.pathname); } catch { this.path = null; } this.params = {}; this.auth = parseAuth(q.headers.get('authorization')); }
  h(n) { return this.headers.get(n); }
  get type() { return mime(this.h('content-type')).type; }
  get text() { return fromB(this.body, mime(this.h('content-type')).charset ?? 'utf-8'); }
  get cookies() { return (this._c ??= Object.fromEntries((this.headers.all('cookie').join('; ')).split(/;\s*/).filter(Boolean).map((x) => { const i = x.indexOf('='); return i < 0 ? ['', x] : [x.slice(0, i), x.slice(i + 1)]; }).reverse())); }
  form() { if (this.type === 'multipart/form-data') { const P = this.parts(); return P ? Object.fromEntries(P.map((p) => [p.name, p.filename !== undefined ? p : fromB(p.body)])) : null; } return Object.fromEntries(parseForm(this.body)); }
  parts() { return parseMultipart(this.body, mime(this.h('content-type')).boundary); }
  json() { try { return JSON.parse(fromB(this.body)); } catch { return undefined; } }
  get session() { return this.site.sessions.get(this.cookies[this.site.cookie]) ?? null; }
}
export class Reply {
  constructor(site, q) { this.site = site; this.q = q; this.code = 200; this.headers = new Fields(); this.body = ''; this.wait = 2 + (parseInt(hash(q.target ?? '').slice(0, 4), 16) % 9); this.sent = false; }
  status(n) { this.code = n; return this; } set(k, v) { this.headers.set(k, v); return this; } add(k, v) { this.headers.add(k, v); return this; } del(k) { this.headers.del(k); return this; } delay(ms) { this.wait = ms; return this; }
  send(b, type) { this.body = b; if (type) this.set('Content-Type', type); this.sent = true; return this; }
  html(x) { return this.send(toB(String(x)), this.headers.get('content-type') ?? 'text/html; charset=utf-8'); } text(x) { return this.send(toB(String(x)), 'text/plain; charset=utf-8'); } json(x, type = 'application/json') { return this.send(toB(JSON.stringify(x, null, 2) + '\n'), type); }
  none() { this.sent = true; this.code = this.code === 200 ? 204 : this.code; return this; }
  redirect(to, code = 302) { this.status(code).set('Location', to); return this.html(`<p>${code} ${reason(code)}. The page is at <a href="${escH(to)}">${escH(to)}</a>.</p>\n`); }
  file(f) { this.set('Last-Modified', httpDate(f.mtime)); if (f.etag !== false) this.set('ETag', f.etag ?? `"${hash(f.body).slice(0, 10)}"`); if (f.cache) this.set('Cache-Control', f.cache); for (const [k, v] of f.headers ?? []) this.set(k, v); this.set('Accept-Ranges', 'bytes'); return this.send(f.body, f.type); }
  error(code, text) { this.status(code); return this.send(toB(this.site.def.errorPage ? String(this.site.def.errorPage(code, this.q, text)) : page(code, this.site, text)), 'text/html; charset=utf-8'); }
  cookie(name, value, attrs = 'Path=/; HttpOnly; SameSite=Lax') { return this.add('Set-Cookie', `${name}=${value}${attrs ? '; ' + attrs : ''}`); }
  start(data, attrs) { const id = hash(`${this.q.ctx.now}|${this.site.sessions.size}|${this.site.name}`) + hash(`${this.site.sessions.size}#${this.q.ctx.now}`).slice(0, 8); this.site.sessions.set(id, { id, created: this.q.ctx.now, ...data }); this.cookie(this.site.cookie, id, attrs); return id; }
  chunked(size = 256) { this.pieces = size; return this; } close() { this.shut = true; return this; } hang() { this.dead = true; this.sent = true; return this; }
}
const compile = (p) => { const names = []; const re = p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\/:(\w+)/g, (_, n) => { names.push(n); return '/([^/]+)'; }).replace(/\*/g, () => { names.push('rest'); return '(.*)'; }); return { re: new RegExp(`^${re}$`), names }; };
export class Site {
  constructor(def, net) {
    this.def = def; this.net = net; this.name = def.name ?? def.hosts[0]; this.hosts = def.hosts; this.ip = def.ip ?? '10.20.4.20'; this.tls = def.tls ?? false; this.listen = def.listen ?? (this.tls ? [{ port: 80 }, { port: 443, tls: true }] : [{ port: 80 }]); this.server = def.server ?? 'nginx/1.24.0 (Ubuntu)'; this.rtt = def.rtt ?? 14; this.alpn = def.alpn ?? ['h2', 'http/1.1']; this.versions = def.versions ?? ['1.2', '1.3']; this.h3 = !!def.h3; this.db = def.db ?? {}; this.sessions = new Map(); this.cookie = def.cookie ?? 'sid'; this.hidden = def.hidden; this.down = !!def.down; this.log = def.log; this.maxBody = def.maxBody ?? 1048576; this.cert = null; this.cache = def.cache ? new HttpCache({ now: net?.now, shared: true }) : null; this.load();
  }
  load() { this.routes = (this.def.routes ?? []).map(([k, f]) => { const [m, p] = k.split(' '); return { m: m.split('|'), p, ...compile(p), f }; }); this.files = {}; for (const [k, v] of Object.entries(this.def.files ?? {})) this.put(k, v); }
  put(path, v) { const o = typeof v === 'string' ? { body: v } : v; const now = this.net?.now() ?? Date.UTC(2026, 10, 18); this.files[path] = { ...o, type: o.type ?? typeOf(path), body: o.bytes ?? toB(o.body ?? ''), mtime: o.mtime ?? Math.floor((now - (o.age ?? 30) * 864e5) / 1000) * 1000 }; return this.files[path]; }
  match(path) { const hit = []; if (path === null) return hit; for (const r of this.routes) { const m = r.re.exec(path); if (m) hit.push([r, Object.fromEntries(r.names.map((n, i) => [n, m[i + 1]]))]); } if (this.files[path]) hit.push([{ m: ['GET'], f: (q, r) => r.file(this.files[path]) }, {}]); return hit; }
  allowed(path) { const M = new Set(this.match(path).flatMap(([r]) => r.m)); if (M.has('GET')) M.add('HEAD'); M.add('OPTIONS'); return METHODS.filter((x) => M.has(x)); }
  plain(code, { close, why } = {}) { const b = toB(page(code, this, why)); return responseText({ status: code, headers: [['Server', this.server], ['Date', httpDate(this.net.now())], ['Content-Type', 'text/html'], ['Content-Length', b.length], ['Connection', close ? 'close' : 'keep-alive']], body: b }); }
  async respond(q0, ctx) {
    const q = new Request(q0, ctx, this), r = new Reply(this, q); const M = q.method;
    try {
      if (q.path === null) r.error(400, 'The address contains a broken % code'); else if (this.nginx?.before(q, r)) { /* nginx answered by itself */ } else if (q0.body.length > this.maxBody && !this.nginx) r.error(413, `The limit is ${this.maxBody} bytes`).close();
      else { await this.def.before?.(q, r); if (!r.sent) { const hit = this.match(q.path); const h = hit.find(([x]) => x.m.includes(M) || (M === 'HEAD' && x.m.includes('GET')) || x.m.includes('ANY')); if (h) { q.params = h[1]; await h[0].f(q, r); if (!r.sent) r.none(); } else if (!METHODS.includes(M)) r.error(501, `This server does not know the method ${M}`); else if (M === 'OPTIONS' && (hit.length || q.target === '*')) r.status(204).set('Allow', (q.target === '*' ? ['GET', 'HEAD', 'POST', 'OPTIONS'] : this.allowed(q.path)).join(', ')).none(); else if (hit.length) r.set('Allow', this.allowed(q.path).join(', ')).error(405, `${M} is not allowed here`); else r.error(404); } }
      if (!q.ng?.own) await this.def.after?.(q, r); this.nginx?.after(q, r);
    } catch (e) { if (this.net?.strict) throw e; console.debug('site', this.name, e); r.headers = new Fields(); r.error(500); r.crash = e; }
    if (r.dead) return { hang: true }; return this.finish(q, r);
  }
  async finish(q, r) { // conditional requests, ranges, compression, length: the last steps of every answer
    const H = r.headers; let { body } = r, code = r.code; const get = q.method === 'GET' || q.method === 'HEAD'; const tag = H.get('etag'), lm = parseDate(H.get('last-modified'));
    if (code === 200 && !r.passed) {
      if (q.h('if-match') !== null && !etagMatch(q.h('if-match'), tag, false)) code = 412; else if (q.h('if-none-match') !== null ? get && etagMatch(q.h('if-none-match'), tag) : get && lm !== null && parseDate(q.h('if-modified-since')) !== null && lm <= parseDate(q.h('if-modified-since'))) code = 304;
      else if (q.method === 'GET' && q.h('range') && H.get('accept-ranges') === 'bytes' && (!q.h('if-range') || q.h('if-range') === tag)) { const R = parseRange(q.h('range'), body.length); if (R === 'bad') { code = 416; H.set('Content-Range', `bytes */${body.length}`); H.del('etag'); body = toB(page(416, this)); H.set('Content-Type', 'text/html'); } else if (R) { code = 206; H.set('Content-Range', `bytes ${R[0]}-${R[1]}/${body.length}`); body = body.slice(R[0], R[1] + 1); } }
      if (code === 412) { body = toB(page(412, this)); H.set('Content-Type', 'text/html'); H.del('etag').del('last-modified'); }
    }
    if ((this.nginx ? r.zip : this.def.gzip !== false && body.length > 256 && isText(H.get('content-type') ?? '')) && code === 200 && !r.passed && !H.has('content-encoding')) { H.add('Vary', 'Accept-Encoding'); if (negotiate(q.h('accept-encoding') ?? 'identity', ['gzip', 'identity']) === 'gzip') { body = await gzip(body); H.set('Content-Encoding', 'gzip'); if (tag && !/^W\//.test(tag)) H.set('ETag', 'W/' + tag); H.del('accept-ranges'); } }
    const none = code === 204 || code === 304 || code < 200; if (none) { body = ''; H.del('content-type'); if (code === 304) for (const k of ['content-length', 'content-encoding', 'accept-ranges']) H.del(k); }
    const close = r.shut || /\bclose\b/i.test(q.h('connection') ?? '') || (q.version === '1.0' && !/keep-alive/i.test(q.h('connection') ?? '')); const out = new Fields(); const hidden = this.def.hide ?? []; if (!hidden.includes('server') && !H.has('server')) out.add('Server', this.server); if (!H.has('date')) out.add('Date', httpDate(this.net.now())); const first = ['content-type']; for (const [k, v] of H) if (first.includes(k.toLowerCase())) out.add(k, v); let wire = body; const ch = r.pieces && !none && q.version !== '1.0'; if (ch) { out.add('Transfer-Encoding', 'chunked'); wire = chunk(body, r.pieces, r.trailers); } else if (!none && !H.has('content-length')) out.add('Content-Length', body.length); out.add('Connection', close ? 'close' : 'keep-alive'); for (const [k, v] of H) if (!first.includes(k.toLowerCase()) && !(ch && k.toLowerCase() === 'content-length')) out.add(k, v);
    for (const [k, v] of this.def.headers ?? []) if (!out.has(k) && !(code >= 400 && this.def.headersOnlyOk)) out.add(k, v); if (this.h3 && q.ctx.tls && !out.has('alt-svc')) out.add('Alt-Svc', 'h3=":443"; ma=86400'); const full = body.length; if (q.method === 'HEAD') { body = ''; wire = ''; }
    const early = r.early ? r.early.map(([c, h]) => responseText({ status: c, headers: h })).join('') : ''; const res = { status: code, reason: reason(code), headers: out, body, wire, raw: early + responseText({ status: code, headers: out, wire }), close, delay: r.wait, size: full, crash: r.crash, early }; this.write(q, res); return res;
  }
  write(q, res) { if (!this.log || q.ctx.quiet) return; const V = this.net.m.vfs; const who = q.auth?.user ?? '-'; const ip = this.def.realIp && q.h('x-forwarded-for') ? q.h('x-forwarded-for').split(',')[0].trim() : q.ip; const line = `${ip} - ${who} [${strftime('%d/%b/%Y:%H:%M:%S %z', this.net.now())}] "${q.method} ${q.target} HTTP/${q.ctx.proto === 'h2' ? '2.0' : q.ctx.proto === 'h3' ? '3.0' : q.version}" ${res.status} ${res.body.length} "${q.h('referer') ?? '-'}" "${q.h('user-agent') ?? '-'}"${this.def.logExtra ? ' ' + this.def.logExtra(q, res) : ''}\n`; if (V.exists(this.log)) V.write(this.log, line, null, { append: true }); else V.put(this.log, { data: line, owner: 'www-data', group: 'adm', mode: 0o640, mtime: this.net.now() }); }
}
// A server in front of other servers: load balancer, reverse proxy, CDN.
//   gateway({ name, hosts, ip, tls, pool: [{ host, port }] or (q) => [{ host, port }], forward: true, cache: true, timeout: 60000, id: 'lb01' })
const HOP = /^(connection|keep-alive|proxy-connection|te|trailer|transfer-encoding|upgrade)$/i;
export function gateway(d) {
  let turn = 0; const go = async (q, r) => {
    const net = q.ctx.net, site = q.site, C = site.cache; const pool = typeof d.pool === 'function' ? d.pool(q) : d.pool; const h = new Fields(q.headers.list.filter(([k]) => !HOP.test(k))); const key = `${q.scheme}://${q.host}${q.target}`; const cr = { method: q.method, url: key, headers: q.headers }; let look = null;
    if (C && !d.ignoreCache) { look = C.look(cr, { key }); if (look.state === 'fresh') { C.stats.hit++; for (const [k, v] of look.entry.headers) r.add(k, v); r.set('Age', C.age(look.entry)).set('X-Cache', 'HIT'); r.status(look.entry.status); r.wait = 1; r.body = look.entry.body; r.sent = true; return; } C.stats.miss++; }
    if (d.forward !== false) { const old = d.trustForwarded ? q.h('x-forwarded-for') : null; h.set('X-Forwarded-For', old ? `${old}, ${q.ip}` : q.ip).set('X-Forwarded-Proto', q.scheme).set('X-Forwarded-Host', q.host); if (d.forwarded) h.set('Forwarded', `for=${q.ip};proto=${q.scheme};host=${q.host}`); } if (d.via !== false) h.add('Via', `1.1 ${d.id ?? d.name}`); if (d.requestId !== false) h.set('X-Request-Id', q.h('x-request-id') ?? hash(`${q.ctx.now}${q.target}${turn}`).slice(0, 12)); if (d.rewriteHost) h.set('Host', d.rewriteHost); h.del('content-length'); if (q.body || /^(POST|PUT|PATCH)$/.test(q.method)) h.add('Content-Length', q.body.length); await d.edit?.(q, h);
    let last = null, res = null; for (let i = 0; i < pool.length && !res; i++) { const b = pool[(turn + i) % pool.length]; const x = await net.exchange({ host: b.host, port: b.port ?? 80, tls: !!b.tls, insecure: true, raw: `${q.method} ${q.target} HTTP/1.1\r\n${h.text()}\r\n${q.body}`, via: d.id ?? d.name, from: site.ip, internal: true, logInternal: d.logInternal }); if (x.error || x.hang || !x.replies.length || (x.replies[0].delay > (d.timeout ?? 60000))) { last = x.error ? 502 : 504; if (last === 502 && !d.noRetry) continue; break; } res = x.replies[0]; res.from = b.host; } if (typeof d.pool !== 'function') turn++;
    if (!res) { if (last === 504) r.delay(d.timeout ?? 60000); r.error(last ?? 502); return; }
    r.passed = true; r.status(res.status); for (const [k, v] of res.headers) if (!HOP.test(k) && k.toLowerCase() !== 'content-length') r.add(k, v); r.wait = res.delay + 3; r.body = res.body; r.sent = true; if (d.via !== false) r.add('Via', `1.1 ${d.id ?? d.name}`); if (d.showBackend) r.set('X-Served-By', res.from); if (C) { r.set('X-Cache', 'MISS'); if (look?.state === 'stale' && res.status === 304) { /* the client asked itself */ } if (d.forceCache?.(q)) { r.del('cache-control'); r.set('Cache-Control', d.forceCache(q)); r.del('set-cookie'); } if (r.code === 200 && q.method === 'GET') C.put(cr, { status: 200, reason: 'OK', headers: r.headers.copy().del('x-cache'), body: r.body }, { key }); }
  };
  return { ...d, cache: d.cache, routes: [...(d.routes ?? []), ['ANY /*', go]], gzip: d.gzip ?? false };
}
export { escH, cacheControl, params, negotiate };
