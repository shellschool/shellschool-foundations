// What a client remembers: the cookie jar (RFC 6265bis), the HTTP cache (RFC 9111) and HSTS (RFC 6797). No page needed, so it runs in node too.
import { Fields, cacheControl, parseDate, siteOf, parseURL, httpDate } from './http.js';

// ---------- cookies ----------
const SUFFIX = new Set(['lab', 'example', 'com', 'org', 'net', 'test', 'co.uk', 'localhost']);
export function parseSetCookie(line) { // the text of one Set-Cookie header, without any judgement
  const [nv, ...at] = String(line).split(';'); const i = nv.indexOf('='); if (i < 0 && !nv.trim()) return null; const c = { name: i < 0 ? '' : nv.slice(0, i).trim(), value: (i < 0 ? nv : nv.slice(i + 1)).trim(), attrs: {} };
  for (const a of at) { const k = a.indexOf('='); const n = (k < 0 ? a : a.slice(0, k)).trim().toLowerCase(); if (n) c.attrs[n] = k < 0 ? true : a.slice(k + 1).trim(); } return c;
}
export const domainMatch = (host, dom) => host === dom || (host.endsWith('.' + dom) && !/^[\d.]+$/.test(host));
export const pathMatch = (p, cp) => p === cp || (p.startsWith(cp) && (cp.endsWith('/') || p[cp.length] === '/'));
export class CookieJar {
  constructor(now = () => Date.now()) { this.now = now; this.list = []; this.n = 0; this.onchange = null; }
  // Stores one Set-Cookie line. Returns { ok, cookie } or { ok: false, why } with the reason that a browser would show.
  set(line, url, { http = true, sameSite = true, part = null, block = false } = {}) { // part: the site in the address bar, for Partitioned. block: third-party cookies are switched off, and this is one
    const u = typeof url === 'string' ? parseURL(url) : url; const c = parseSetCookie(line); if (!c || !u) return { ok: false, why: 'it is empty' }; const A = c.attrs, host = u.hostname, secure = u.protocol === 'https:' || host === 'localhost'; const no = (why) => ({ ok: false, why, name: c.name });
    if (c.name.length + c.value.length > 4096) return no('it is larger than 4096 bytes'); if (/[\x00-\x08\x0a-\x1f\x7f]/.test(c.name + c.value)) return no('it contains a control character');
    let domain = host, hostOnly = true; if (typeof A.domain === 'string' && A.domain) { const d = A.domain.replace(/^\./, '').toLowerCase(); if (SUFFIX.has(d) && d !== host) return no(`Domain=${d} is a public ending, not a domain that one company owns`); if (!domainMatch(host, d)) return no(`Domain=${d} does not belong to ${host}`); domain = d; hostOnly = d === host && /^[\d.]+$/.test(host); }
    const dp = u.pathname.slice(0, u.pathname.lastIndexOf('/')) || '/'; const path = typeof A.path === 'string' && A.path[0] === '/' ? A.path : dp; let expires = null; if (A['max-age'] !== undefined && /^-?\d+$/.test(A['max-age'])) expires = +A['max-age'] <= 0 ? 0 : this.now() + +A['max-age'] * 1000; else if (A.expires) expires = parseDate(A.expires); if (expires !== null) expires = Math.min(expires, this.now() + 400 * 864e5);
    const ss = { strict: 'Strict', none: 'None', lax: 'Lax' }[String(A.samesite ?? '').toLowerCase()] ?? null; const ck = { name: c.name, value: c.value, domain, hostOnly, path, expires, part: A.partitioned ? part ?? siteOf(host) : null, secure: !!A.secure, httpOnly: !!A.httponly, sameSite: ss, created: this.now(), n: this.n++ };
    if (ck.secure && !secure) return no('it has Secure, but the page came over http'); if (ss === 'None' && !ck.secure) return no('SameSite=None needs Secure as well'); if (ck.part && !ck.secure) return no('Partitioned needs Secure as well'); if (!http && ck.httpOnly) return no('a script cannot set an HttpOnly cookie'); if (/^__secure-/i.test(ck.name) && !ck.secure) return no('the prefix __Secure- needs Secure and https'); if (/^__host-/i.test(ck.name) && !(ck.secure && A.domain === undefined && ck.path === '/')) return no('the prefix __Host- needs Secure, Path=/ and no Domain'); if (!sameSite && ss !== 'None') return no(`it came with a cross-site request, and SameSite is ${ss ?? 'Lax by default'}`);
    if (block && !ck.part) return no('this browser blocks third-party cookies'); const same = (x) => x.name === ck.name && x.domain === ck.domain && x.path === ck.path && x.hostOnly === ck.hostOnly && (x.part ?? null) === ck.part; const old = this.list.find(same); if (old?.httpOnly && !http) return no('a script cannot change an HttpOnly cookie'); if (!ck.secure && !secure && this.list.some((x) => x.secure && x.name === ck.name && (domainMatch(x.domain, ck.domain) || domainMatch(ck.domain, x.domain)))) return no('http may not overwrite a Secure cookie');
    if (old) { ck.created = old.created; ck.n = old.n; } this.list = this.list.filter((x) => x !== old); if (expires !== null && expires <= this.now()) { this.onchange?.(ck, 'removed'); return { ok: true, removed: true, cookie: ck }; } this.list.push(ck); this.onchange?.(ck, 'set'); return { ok: true, cookie: ck };
  }
  sweep() { this.list = this.list.filter((c) => c.expires === null || c.expires > this.now()); }
  // The cookies for one request. crossSite: another site started it. top: the address in the address bar changes. method matters for Lax.
  match(url, o = {}) {
    this.sweep(); const u = typeof url === 'string' ? parseURL(url) : url; if (!u) return [];
    return this.list.filter((c) => this.held(c, u, o) === null).sort((a, b) => b.path.length - a.path.length || a.n - b.n);
  }
  // Why a cookie is not sent with a request: null when it is sent. ''  when it belongs to another host
  held(c, u, { crossSite = false, top = false, method = 'GET', script = false, part = null, block = false } = {}) {
    if (!(c.hostOnly ? u.hostname === c.domain : domainMatch(u.hostname, c.domain))) return ''; if (!pathMatch(u.pathname, c.path)) return `its Path is ${c.path}`; if (c.secure && !(u.protocol === 'https:' || u.hostname === 'localhost')) return 'it has Secure, and this is http'; if (script && c.httpOnly) return 'it is HttpOnly';
    if (c.part && c.part !== (part ?? siteOf(u.hostname))) return `it is Partitioned, and belongs to pages of ${c.part}`; if (block && !c.part) return 'this browser blocks third-party cookies'; const ss = c.sameSite ?? 'Lax';
    if (crossSite && ss !== 'None') { const why = c.sameSite ? `SameSite=${ss}` : 'it has no SameSite, which counts as Lax'; if (ss === 'Strict') return `${why}, and another site started this request`; if (!top) return `${why}, and this request came from another site without a change of the address bar`; if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) return `${why}, and another site sent this ${method}`; } return null;
  }
  header(url, o) { const L = this.match(url, o); return L.length ? L.map((c) => (c.name ? `${c.name}=${c.value}` : c.value)).join('; ') : null; }
  clear(host) { this.list = host ? this.list.filter((c) => !domainMatch(host, c.domain)) : []; this.onchange?.(null, 'cleared'); }
  file() { return '# Netscape HTTP Cookie File\n# https://curl.se/docs/http-cookies.html\n# This file was generated by libcurl! Edit at your own risk.\n\n' + this.list.map((c) => `${c.httpOnly ? '#HttpOnly_' : ''}${c.hostOnly ? '' : '.'}${c.domain}\t${c.hostOnly ? 'FALSE' : 'TRUE'}\t${c.path}\t${c.secure ? 'TRUE' : 'FALSE'}\t${c.expires ? Math.floor(c.expires / 1000) : 0}\t${c.name}\t${c.value}\n`).join(''); }
  load(text) { for (const l of String(text).split('\n')) { const h = l.startsWith('#HttpOnly_'); if (!l.trim() || (l[0] === '#' && !h)) continue; const f = (h ? l.slice(10) : l).split('\t'); if (f.length < 7) { const m = /^Set-Cookie:\s*(.*)$/i.exec(l); if (m) this.set(m[1], 'http://localhost/'); continue; } this.list.push({ name: f[5], value: f[6].trim(), domain: f[0].replace(/^\./, ''), hostOnly: f[1] !== 'TRUE', path: f[2], secure: f[3] === 'TRUE', expires: +f[4] ? +f[4] * 1000 : null, httpOnly: h, sameSite: null, created: this.now(), n: this.n++ }); } }
}

// ---------- the cache ----------
const UNDERSTOOD = new Set([200, 203, 204, 206, 300, 301, 302, 303, 304, 307, 308, 404, 405, 410, 414, 501]), HEURISTIC = new Set([200, 203, 204, 206, 300, 301, 308, 404, 405, 410, 414, 501]);
export const varyKey = (vary, req) => (vary ? vary.split(',').map((n) => { const k = n.trim().toLowerCase(); return `${k}=${(req.get(k) ?? '').trim()}`; }).sort().join('&') : '');
export function freshness(status, h, shared = false) { // seconds that an answer stays fresh, and why
  const cc = cacheControl(h.get('cache-control')); if (shared && 's-maxage' in cc) return { life: cc['s-maxage'], why: 's-maxage' }; if ('max-age' in cc) return { life: cc['max-age'], why: 'max-age' }; const d = parseDate(h.get('date')); if (h.has('expires')) { const e = parseDate(h.get('expires')); return { life: e === null || d === null ? 0 : Math.max(0, (e - d) / 1000), why: 'Expires' }; }
  const lm = parseDate(h.get('last-modified')); if (lm !== null && d !== null && d > lm && (HEURISTIC.has(status) || cc.public)) return { life: Math.min(((d - lm) / 1000) * 0.1, 7 * 86400), why: 'a guess: 10% of the time since Last-Modified' }; return { life: 0, why: 'nothing says how long' };
}
export class HttpCache {
  constructor({ now = () => Date.now(), shared = false } = {}) { this.now = now; this.shared = shared; this.map = new Map(); this.stats = { hit: 0, revalidated: 0, miss: 0 }; this.onchange = null; }
  why(req, res) { // null: may be stored. Otherwise the reason why not
    const q = cacheControl(req.headers.get('cache-control')), cc = cacheControl(res.headers.get('cache-control')); if (req.method !== 'GET') return `answers to ${req.method} are not stored`; if (!UNDERSTOOD.has(res.status) || res.status === 206 || res.status === 304) return `status ${res.status} is not stored`; if (cc['no-store'] || q['no-store']) return 'no-store'; if (this.shared && cc.private) return 'private: only the browser may keep it'; if (this.shared && req.headers.has('authorization') && !(cc.public || 's-maxage' in cc || cc['must-revalidate'])) return 'the request had an Authorization header'; if (res.headers.get('vary')?.trim() === '*') return 'Vary: * never fits';
    if (!('max-age' in cc || (this.shared && 's-maxage' in cc) || cc.public || cc['no-cache'] || res.headers.has('expires') || res.headers.has('etag') || res.headers.has('last-modified')) && !HEURISTIC.has(res.status)) return 'nothing allows it'; if (freshness(res.status, res.headers, this.shared).life <= 0 && !res.headers.has('etag') && !res.headers.has('last-modified')) return 'it would be stale at once, and there is nothing to check it with'; return null;
  }
  put(req, res, { sent = this.now(), key = req.url } = {}) { // req: { method, url, headers }, res: { status, headers, body }
    if (this.why(req, res)) return null; const vary = res.headers.get('vary'), vk = varyKey(vary, req.headers); const got = this.now(); const age = Math.max(0, +res.headers.get('age') || 0), d = parseDate(res.headers.get('date')) ?? got; const start = Math.max(Math.max(0, (got - d) / 1000), age + (got - sent) / 1000); const h = res.headers.copy(); const e = { key, url: req.url, vary, vk, status: res.status, reason: res.reason, headers: h, body: res.body, stored: got, age0: start, extra: res.extra, req: req.headers.copy(), hits: 0 };
    const L = (this.map.get(key) ?? []).filter((x) => x.vk !== vk || x.vary !== vary); L.push(e); this.map.set(key, L); this.onchange?.(); return e;
  }
  age(e) { return Math.floor(e.age0 + Math.max(0, this.now() - e.stored) / 1000); }
  life(e) { return freshness(e.status, e.headers, this.shared); }
  // What to do with a request: { state: 'miss' | 'fresh' | 'stale' | 'swr', entry, why }
  look(req, { key = req.url } = {}) {
    const q = cacheControl(req.headers.get('cache-control')); if (req.method !== 'GET' && req.method !== 'HEAD') return { state: 'miss', why: 'only GET and HEAD use the cache' }; const L = this.map.get(key) ?? []; const e = L.findLast((x) => varyKey(x.vary, req.headers) === x.vk); if (!e) return { state: 'miss', why: L.length ? 'there is a copy, but for other headers (Vary)' : 'there is no copy' }; const cc = cacheControl(e.headers.get('cache-control')); const age = this.age(e), { life } = this.life(e);
    if (q['no-store']) return { state: 'miss', why: 'the request says no-store' }; if (q['no-cache'] || (!('max-age' in q) && !q['cache-control'] && /no-cache/i.test(req.headers.get('pragma') ?? ''))) return { state: 'stale', entry: e, why: 'the request says no-cache' }; if ('max-age' in q && age > q['max-age'] || q['max-age'] === 0) return { state: 'stale', entry: e, why: 'the request wants a newer copy' }; if (cc['no-cache']) return { state: 'stale', entry: e, why: 'no-cache: ask first, every time' }; if (age < life) return { state: 'fresh', entry: e, why: `${age} of ${Math.floor(life)} seconds old` }; if (!cc['must-revalidate'] && !(this.shared && cc['proxy-revalidate']) && 'stale-while-revalidate' in cc && age < life + cc['stale-while-revalidate']) return { state: 'swr', entry: e, why: 'stale-while-revalidate' }; return { state: 'stale', entry: e, why: `${age} seconds old, but only ${Math.floor(life)} were allowed` };
  }
  conditions(e) { const o = []; if (e.headers.has('etag')) o.push(['If-None-Match', e.headers.get('etag')]); if (e.headers.has('last-modified')) o.push(['If-Modified-Since', e.headers.get('last-modified')]); return o; }
  renew(e, h) { for (const [k, v] of h) if (!/^(content-length|content-encoding|transfer-encoding|content-range|connection)$/i.test(k)) e.headers.set(k, v); e.stored = this.now(); e.age0 = Math.max(0, +h.get('age') || 0); this.onchange?.(); return e; }
  drop(key) { const had = this.map.delete(key); if (had) this.onchange?.(); return had; }
  purge(re) { let n = 0; for (const k of [...this.map.keys()]) if (!re || re.test(k)) { this.map.delete(k); n++; } this.onchange?.(); return n; }
  all() { return [...this.map.values()].flat(); }
}

// ---------- HSTS: always use https for this name ----------
export class Hsts { constructor(now = () => Date.now(), preload = []) { this.now = now; this.map = new Map(); this.preload = new Set(preload); }
  note(host, header) { const m = /max-age\s*=\s*"?(\d+)"?/i.exec(header ?? ''); if (!m || /^[\d.]+$/.test(host)) return false; if (+m[1] === 0) { this.map.delete(host); return true; } this.map.set(host, { until: this.now() + +m[1] * 1000, sub: /includeSubDomains/i.test(header), header }); return true; }
  has(host) { const P = host.split('.'); for (let i = 0; i < P.length - 1; i++) { const n = P.slice(i).join('.'); const e = this.map.get(n); if (e && e.until > this.now() && (!i || e.sub)) return true; if (this.preload.has(n)) return true; } return false; }
}
export { Fields, siteOf, httpDate };
