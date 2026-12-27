// HTTP messages: a parser and a serialiser for HTTP/1.1 (RFC 9110 and RFC 9112), and the small languages inside the headers.
// Bodies and raw messages are "byte strings": every character is one byte (0 to 255). toB() turns text into bytes (UTF-8), fromB() turns them back.
// Nothing here touches the page, so all of it also runs in node.
const te = new TextEncoder(), td = new TextDecoder('utf-8');
export const chr = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return s; };
export const u8 = (b) => Uint8Array.from(b, (c) => c.charCodeAt(0) & 255);
export const toB = (s) => (/^[\x00-\x7f]*$/.test(s) ? s : chr(te.encode(s)));
export const fromB = (b, charset = 'utf-8') => { if (/^[\x00-\x7f]*$/.test(b)) return b; if (/^(utf-?8)?$/i.test(charset ?? '')) return td.decode(u8(b)); try { return new TextDecoder(charset).decode(u8(b)); } catch { return td.decode(u8(b)); } };
export const b64 = (b) => btoa(b);
export const unb64 = (s) => { try { return atob(String(s).replace(/-/g, '+').replace(/_/g, '/')); } catch { return null; } };
export const hash = (s) => { let a = 0x811c9dc5, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = (Math.imul(b, 33) + c) | 0; } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); };
async function pipe(b, S) { return chr(new Uint8Array(await new Response(new Blob([u8(b)]).stream().pipeThrough(S)).arrayBuffer())); }
export const gzip = (b) => pipe(b, new CompressionStream('gzip'));
export const gunzip = async (b) => { try { return await pipe(b, new DecompressionStream('gzip')); } catch { return null; } };

// ---------- status codes ----------
// code: [reason phrase, what it means, what to do with it]
export const STATUS = {
  100: ['Continue', 'The headers are fine, now send the body.'], 101: ['Switching Protocols', 'The connection changes to another protocol, for example WebSocket.'], 103: ['Early Hints', 'The answer is not ready, but the browser can already load these files.'],
  200: ['OK', 'It worked, and here is the result.'], 201: ['Created', 'Something new was made. The Location header says where it is.'], 202: ['Accepted', 'The job was accepted, but it is not done yet.'], 203: ['Non-Authoritative Information', 'A proxy changed the answer on the way.'], 204: ['No Content', 'It worked, and there is nothing to show.'], 205: ['Reset Content', 'It worked. Please empty the form.'], 206: ['Partial Content', 'Here is only the part that you asked for.'],
  300: ['Multiple Choices', 'There are several versions. Choose one.'], 301: ['Moved Permanently', 'The address has changed for good. Browsers and search engines remember the new one.'], 302: ['Found', 'For now, look over there. Browsers go on with GET.'], 303: ['See Other', 'The result is on another page. Fetch it with GET.'], 304: ['Not Modified', 'Your stored copy is still good, so nothing is sent.'], 307: ['Temporary Redirect', 'For now, look over there, with the same method and body.'], 308: ['Permanent Redirect', 'Moved for good, and the method and body stay the same.'],
  400: ['Bad Request', 'The server cannot understand the request.'], 401: ['Unauthorized', 'The server does not know who you are. Sign in first.'], 402: ['Payment Required', 'Reserved. Some services use it for unpaid bills.'], 403: ['Forbidden', 'The server understood you, and the answer is no. Signing in again does not help.'], 404: ['Not Found', 'There is nothing at this address.'], 405: ['Method Not Allowed', 'The address exists, but not for this method. The Allow header lists the right ones.'], 406: ['Not Acceptable', 'No version fits your Accept headers.'], 407: ['Proxy Authentication Required', 'The proxy wants you to sign in.'], 408: ['Request Timeout', 'The server waited for the rest of the request, and gave up.'], 409: ['Conflict', 'The request does not fit the current state, for example the name is taken.'], 410: ['Gone', 'It was here, and it is gone for good.'], 411: ['Length Required', 'The server wants to know the length of the body first.'], 412: ['Precondition Failed', 'A condition such as If-Match was not true any more.'], 413: ['Content Too Large', 'The body is larger than the server allows.'], 414: ['URI Too Long', 'The address is too long.'], 415: ['Unsupported Media Type', 'The server cannot read this kind of body. Look at Content-Type.'], 416: ['Range Not Satisfiable', 'The part that you asked for lies outside the file.'], 417: ['Expectation Failed', 'The server cannot do what the Expect header asks.'], 418: ["I'm a teapot", 'A joke from 1998 that never went away.'], 421: ['Misdirected Request', 'This server is not responsible for that name.'], 422: ['Unprocessable Content', 'The form is readable, but the values make no sense.'], 425: ['Too Early', 'The request could be a repeated one, so the server waits.'], 426: ['Upgrade Required', 'Please use another protocol.'], 428: ['Precondition Required', 'The server wants an If-Match header, so that nobody overwrites the work of others.'], 429: ['Too Many Requests', 'Slow down. Retry-After says how long.'], 431: ['Request Header Fields Too Large', 'The headers are too large, often because of cookies.'], 451: ['Unavailable For Legal Reasons', 'It was removed because of the law.'],
  500: ['Internal Server Error', 'The program on the server crashed. It is not your fault.'], 501: ['Not Implemented', 'The server does not know this method at all.'], 502: ['Bad Gateway', 'The server in front got a broken answer, or none, from the server behind it.'], 503: ['Service Unavailable', 'Too busy, or closed for maintenance. Try again later.'], 504: ['Gateway Timeout', 'The server behind did not answer in time.'], 505: ['HTTP Version Not Supported', 'The server does not speak this version of HTTP.'], 507: ['Insufficient Storage', 'The server has no space left.'], 511: ['Network Authentication Required', 'The Wi-Fi wants you to sign in first.'],
};
export const reason = (c) => STATUS[c]?.[0] ?? '';
export const CLASS = { 1: 'Information: wait, more is coming', 2: 'Success', 3: 'Redirect: look somewhere else', 4: 'Error in the request: the client should change something', 5: 'Error on the server: the request may be fine' };

// ---------- header fields ----------
export class Fields { // ordered, names without upper and lower case, a name may appear more than once
  constructor(init = []) { this.list = []; for (const [k, v] of init instanceof Fields ? init.list : Array.isArray(init) ? init : Object.entries(init)) this.add(k, v); }
  add(k, v) { this.list.push([String(k), String(v)]); return this; }
  get(k) { const a = this.all(k); return a.length ? a.join(', ') : null; }
  all(k) { k = k.toLowerCase(); return this.list.filter(([n]) => n.toLowerCase() === k).map(([, v]) => v); }
  has(k) { k = k.toLowerCase(); return this.list.some(([n]) => n.toLowerCase() === k); }
  set(k, v) { const l = k.toLowerCase(), i = this.list.findIndex(([n]) => n.toLowerCase() === l); if (i < 0) return this.add(k, v); this.list[i] = [k, String(v)]; this.list = this.list.filter(([n], j) => j <= i || n.toLowerCase() !== l); return this; }
  del(k) { k = k.toLowerCase(); this.list = this.list.filter(([n]) => n.toLowerCase() !== k); return this; }
  copy() { return new Fields(this); }
  text() { return this.list.map(([k, v]) => `${k}: ${v}\r\n`).join(''); }
  [Symbol.iterator]() { return this.list[Symbol.iterator](); }
}
export const TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const bad = (status, why, tag) => ({ error: { status, why, tag } });
// Reads the start line and the headers. Returns { lines, fields, body: position } or { incomplete } or { error }.
function head(raw, { lenient } = {}) {
  let i = 0; while (raw[i] === '\r' && raw[i + 1] === '\n' || raw[i] === '\n') i += raw[i] === '\n' ? 1 : 2; // an empty line before the request is ignored (RFC 9112, 2.2)
  const m = /\r?\n\r?\n/.exec(raw.slice(i)); if (!m) return { incomplete: true, why: 'the empty line after the headers is missing' };
  const text = raw.slice(i, i + m.index), end = i + m.index + m[0].length; const L = text.split(/\r?\n/); const bare = /(^|[^\r])\n/.test(text) || !m[0].startsWith('\r');
  const f = new Fields(); let start = L[0]; for (const l of L.slice(1)) {
    if (/^[ \t]/.test(l)) return bad(400, 'a header line begins with a space (old line folding is not allowed)', 'fold');
    const c = l.indexOf(':'); if (c < 0) return bad(400, `the line "${l.slice(0, 40)}" has no colon`, 'colon'); const n = l.slice(0, c), v = l.slice(c + 1).replace(/^[ \t]+|[ \t]+$/g, '');
    if (/[ \t]$/.test(n)) return bad(400, `there is a space between "${n.trim()}" and the colon`, 'space'); if (!TOKEN.test(n)) return bad(400, `"${n.slice(0, 40)}" is not a valid header name`, 'name'); if (/[\x00\r]/.test(v) && !lenient) return bad(400, `the value of ${n} has a forbidden character`, 'ctl'); f.add(n, v);
  }
  return { start, fields: f, at: end, bare, headBytes: end - i };
}
export function dechunk(s) { // returns { body, rest, trailers, sizes } or { incomplete } or { error }
  let p = 0, out = ''; const sizes = []; for (;;) { const e = s.indexOf('\n', p); if (e < 0) return { incomplete: true, body: out }; const l = s.slice(p, e).replace(/\r$/, ''); const m = /^([0-9a-fA-F]{1,8})[ \t]*(;.*)?$/.exec(l); if (!m) return bad(400, `"${l.slice(0, 20)}" is not a chunk size`, 'chunk'); const n = parseInt(m[1], 16); p = e + 1; sizes.push(n);
    if (!n) { const t = new Fields(); for (;;) { const x = s.indexOf('\n', p); if (x < 0) return { incomplete: true, body: out }; const q = s.slice(p, x).replace(/\r$/, ''); p = x + 1; if (!q) return { body: out, rest: s.slice(p), trailers: t, sizes }; const c = q.indexOf(':'); if (c > 0) t.add(q.slice(0, c), q.slice(c + 1).trim()); } }
    if (s.length < p + n) return { incomplete: true, body: out + s.slice(p) }; out += s.slice(p, p + n); p += n; const nl = /^\r?\n/.exec(s.slice(p, p + 2)); if (!nl) return s.length <= p + 1 ? { incomplete: true, body: out } : bad(400, 'a chunk is longer than its size says', 'chunk'); p += nl[0].length; }
}
export const chunk = (b, size = 512, trailers) => { let s = ''; for (let i = 0; i < b.length; i += size) { const x = b.slice(i, i + size); s += x.length.toString(16) + '\r\n' + x + '\r\n'; } return s + '0\r\n' + (trailers ? new Fields(trailers).text() : '') + '\r\n'; };
export const METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'CONNECT', 'OPTIONS', 'TRACE', 'PATCH'];
// Reads one request from the bytes of a connection. { ok, method, target, version, headers, body, rest } | { incomplete, why } | { error: { status, why } }
export function parseRequest(raw, { maxHead = 16384, maxLine = 8192 } = {}) {
  raw = String(raw); const first = /^(?:\r?\n)*([^\n]*)/.exec(raw)[1]; if (first.length > maxLine) return bad(414, 'the request line is too long', 'long'); const H = head(raw); if (H.incomplete) return raw.length > maxHead * 2 ? bad(431, 'the headers never end', 'big') : H;
  const L = H.start ?? ''; const m = /^(\S+) (\S+) HTTP\/(\d)\.(\d)$/.exec(L); if (!m) { if (/^\S+ \S+$/.test(L)) return bad(400, 'the version is missing at the end of the request line', 'version'); if (/^\S+ .* .*HTTP\/\d\.\d$/.test(L)) return bad(400, 'the address contains a space. A space must be written as %20', 'target'); if (/HTTP\//.test(L)) return bad(400, 'the version must look like HTTP/1.1', 'version'); return bad(400, `"${L.slice(0, 60)}" is not a request line. It needs a method, an address and a version`, 'line'); }
  const [, method, target, a, b] = m; if (!TOKEN.test(method)) return bad(400, `"${method.slice(0, 30)}" is not a valid method`, 'method'); if (H.error) return H; const version = `${a}.${b}`; if (a !== '1') return bad(505, `this server does not speak HTTP/${version} as text`, 'version');
  if (H.headBytes > maxHead) return bad(431, 'the headers are larger than the server allows', 'big'); if (/[\x00-\x20\x7f"<>\\^`{|}]/.test(target.replace(/[{}|^`\\"<>]/g, ''))) return bad(400, 'the address has a forbidden character', 'target'); if (target[0] !== '/' && target !== '*' && !/^https?:\/\//i.test(target) && method !== 'CONNECT') return bad(400, 'the address must begin with a slash', 'target');
  const f = H.fields; const hosts = f.all('host'); if (version === '1.1' && !hosts.length) return bad(400, 'the Host header is missing. HTTP/1.1 requires it', 'host'); if (hosts.length > 1) return bad(400, 'there are two Host headers', 'host2'); if (hosts[0] && !/^[A-Za-z0-9.\-_[\]:]*$/.test(hosts[0])) return bad(400, 'the Host header is not a valid name', 'host');
  const tr = f.get('transfer-encoding'), cl = f.all('content-length'); let body = '', rest = raw.slice(H.at), trailers = null, sizes;
  if (tr !== null) { if (cl.length) return bad(400, 'both Content-Length and Transfer-Encoding are there. Two servers could read this differently', 'smuggle'); if (!/^chunked$/i.test(tr.trim())) return bad(501, `the transfer encoding ${tr} is unknown`, 'te'); const d = dechunk(rest); if (d.incomplete) return { incomplete: true, why: 'the last chunk (0) is missing', headers: f, method, target, version }; if (d.error) return d; ({ body, rest, trailers, sizes } = d); }
  else if (cl.length) { const v = [...new Set(cl.flatMap((x) => x.split(',')).map((x) => x.trim()))]; if (v.length > 1) return bad(400, 'there are two different lengths', 'cl2'); if (!/^\d{1,12}$/.test(v[0])) return bad(400, `"${v[0].slice(0, 20)}" is not a length`, 'cl'); const n = +v[0]; if (rest.length < n) return { incomplete: true, why: `Content-Length promises ${n} bytes, but only ${rest.length} arrived. The server waits for the rest`, headers: f, method, target, version, got: rest.length, want: n }; body = rest.slice(0, n); rest = rest.slice(n); }
  return { ok: true, method, target, version, headers: f, body, rest, trailers, sizes, bare: H.bare, start: L };
}
// Reads one response. "method" is needed because an answer to HEAD never has a body.
export function parseResponse(raw, { method = 'GET', closed = true } = {}) {
  raw = String(raw); const H = head(raw, { lenient: true }); if (H.incomplete || H.error) return H; const m = /^HTTP\/(\d(?:\.\d)?) (\d{3})(?: (.*))?$/.exec(H.start); if (!m) return bad(502, 'this is not an HTTP answer', 'line'); const status = +m[2], f = H.fields; let body = '', rest = raw.slice(H.at), trailers = null, sizes, how = 'none';
  if (method === 'HEAD' || status < 200 || status === 204 || status === 304) how = 'none'; else if (/chunked/i.test(f.get('transfer-encoding') ?? '')) { const d = dechunk(rest); if (d.incomplete) return { incomplete: true, why: 'the last chunk is missing', status, headers: f }; if (d.error) return d; ({ body, rest, trailers, sizes } = d); how = 'chunked'; } else if (f.has('content-length')) { const n = +f.all('content-length')[0]; if (!(n >= 0)) return bad(502, 'the length is not a number', 'cl'); if (rest.length < n) return { incomplete: true, why: `the answer stopped after ${rest.length} of ${n} bytes`, status, headers: f, body: rest }; body = rest.slice(0, n); rest = rest.slice(n); how = 'length'; } else if (closed) { body = rest; rest = ''; how = 'close'; } else return { incomplete: true, why: 'no length, the connection must close first' };
  return { ok: true, version: m[1], status, reason: m[3] ?? '', headers: f, body, rest, trailers, sizes, how, start: H.start, wire: raw.slice(H.at, raw.length - rest.length) };
}
export const requestText = ({ method = 'GET', target = '/', version = '1.1', headers = [], body = '' }) => `${method} ${target} HTTP/${version}\r\n${new Fields(headers).text()}\r\n${body}`;
export const responseText = ({ status = 200, reason: r, version = '1.1', headers = [], wire, body = '' }) => `HTTP/${version} ${status}${version === '2' || version === '3' ? '' : ' ' + (r ?? reason(status))}\r\n${new Fields(headers).text()}\r\n${wire ?? body}`;

// ---------- the languages inside the headers ----------
const p2 = (n) => String(n).padStart(2, '0'); const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const httpDate = (ms) => { const d = new Date(ms); return `${DAY[d.getUTCDay()]}, ${p2(d.getUTCDate())} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())} GMT`; };
export const parseDate = (s) => { if (!s) return null; const t = Date.parse(/GMT|UTC|[+-]\d{4}/.test(s) ? s : s + ' GMT'); return Number.isNaN(t) ? null : t; };
export const params = (s) => { const o = {}; for (const m of String(s ?? '').matchAll(/([!#$%&'*+.^_`|~0-9A-Za-z-]+)(?:\s*=\s*(?:"((?:[^"\\]|\\.)*)"|([^\s,;]*)))?/g)) o[m[1].toLowerCase()] ??= m[2] !== undefined ? m[2].replace(/\\(.)/g, '$1') : m[3] ?? true; return o; };
export const cacheControl = (s) => { const o = params(s); for (const k of ['max-age', 's-maxage', 'stale-while-revalidate', 'stale-if-error']) if (k in o) { const n = /^\d+$/.test(String(o[k])) ? +o[k] : 0; o[k] = n; } return o; };
export const mime = (s) => { const [t, ...r] = String(s ?? '').split(';'); const o = params(r.join(';')); return { type: t.trim().toLowerCase(), charset: o.charset === undefined ? null : String(o.charset).toLowerCase(), boundary: o.boundary === undefined || o.boundary === true ? null : /boundary="?([^";]+)"?/i.exec(s)?.[1] ?? o.boundary }; };
export const accept = (s) => String(s ?? '').split(',').map((x, i) => { const [v, ...r] = x.trim().split(';'); const q = /^\s*q\s*=\s*([01](?:\.\d{0,3})?)\s*$/i.exec(r.find((y) => /^\s*q\s*=/i.test(y)) ?? ''); return { v: v.trim().toLowerCase(), q: q ? Math.min(1, +q[1]) : 1, i }; }).filter((x) => x.v);
// Chooses the best offer for an Accept, Accept-Language or Accept-Encoding header. Returns null when nothing fits. No header means: everything is fine.
export function negotiate(header, offers, kind = 'type') {
  if (header == null || !String(header).trim()) return offers[0] ?? null; const A = accept(header); let best = null, bq = 0;
  for (const o of offers) { const l = o.toLowerCase(); let hit = null, sp = -1; for (const a of A) { let s = -1; if (a.v === '*' || a.v === '*/*') s = 0; else if (kind === 'type' && a.v.endsWith('/*') && l.startsWith(a.v.slice(0, -1))) s = 1; else if (a.v === l) s = 3; else if (kind === 'lang' && (l.startsWith(a.v + '-') || a.v.startsWith(l + '-'))) s = 2; if (s > sp) { sp = s; hit = a; } } const q = hit ? hit.q : 0; if (q > bq) { best = o; bq = q; } }
  return best;
}
export function parseRange(h, size) { // [from, to] | 'bad' | null (ignore it)
  const m = /^bytes=(\d*)-(\d*)$/.exec(String(h ?? '').trim()); if (!m || (m[1] === '' && m[2] === '')) return null; let a, b; if (m[1] === '') { const n = +m[2]; if (!n || !size) return 'bad'; a = Math.max(0, size - n); b = size - 1; } else { a = +m[1]; b = m[2] === '' ? size - 1 : Math.min(+m[2], size - 1); if (m[2] !== '' && +m[2] < a) return null; } return a >= size ? 'bad' : [a, b];
}
export const etagMatch = (h, tag, weak = true) => { if (h == null || !tag) return false; if (h.trim() === '*') return true; const n = (x) => (weak ? x.replace(/^W\//, '') : x); return (h.match(/(?:W\/)?"[^"]*"/g) ?? []).some((x) => n(x) === n(tag) && (weak || !/^W\//.test(tag))); };
export function parseAuth(h) { const m = /^\s*([!#$%&'*+.^_`|~0-9A-Za-z-]+)(?:\s+(.*))?$/s.exec(h ?? ''); if (!m) return null; const scheme = m[1].toLowerCase(), v = (m[2] ?? '').trim(); if (scheme === 'basic') { const d = unb64(v); if (d === null || !d.includes(':')) return { scheme, bad: true }; const i = d.indexOf(':'); return { scheme, user: fromB(d.slice(0, i)), pass: fromB(d.slice(i + 1)) }; } if (scheme === 'bearer') return { scheme, token: v }; return { scheme, params: params(v), raw: v }; }

// ---------- URLs, forms, uploads ----------
export const pct = (s, keep = /[A-Za-z0-9\-._~]/) => [...toB(s)].map((c) => (keep.test(c) ? c : '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'))).join('');
export const unpct = (s) => fromB(s.replace(/%([0-9a-fA-F]{2})/g, (_, x) => String.fromCharCode(parseInt(x, 16))));
export const formText = (pairs) => pairs.map(([k, v]) => `${pct(k, /[A-Za-z0-9\-._*]/).replace(/%20/g, '+')}=${pct(v, /[A-Za-z0-9\-._*]/).replace(/%20/g, '+')}`).join('&');
export const parseForm = (s) => String(s).split('&').filter(Boolean).map((x) => { const i = x.indexOf('='); const d = (y) => unpct(y.replace(/\+/g, ' ')); return i < 0 ? [d(x), ''] : [d(x.slice(0, i)), d(x.slice(i + 1))]; });
export const multipart = (parts, boundary) => parts.map((p) => `--${boundary}\r\nContent-Disposition: form-data; name="${p.name}"${p.filename !== undefined ? `; filename="${p.filename}"` : ''}\r\n${p.type ? `Content-Type: ${p.type}\r\n` : ''}\r\n${p.body}\r\n`).join('') + `--${boundary}--\r\n`;
export function parseMultipart(body, boundary) { // list of parts, or null when the body is broken
  if (!boundary) return null; const d = '--' + boundary; const out = []; let i = body.indexOf(d); if (i < 0) return null; i += d.length; for (let n = 0; n < 1000; n++) { if (body.startsWith('--', i)) return out; const nl = /^[ \t]*\r?\n/.exec(body.slice(i, i + 200)); if (!nl) return null; i += nl[0].length; const e = body.indexOf('\n' + d, i - 1); if (e < 0) return null; const seg = body.slice(i, body[e - 1] === '\r' ? e - 1 : e); const h = /^((?:[^\r\n]+\r?\n)*)\r?\n/.exec(seg); if (!h) return null; const f = new Fields(); for (const l of h[1].split(/\r?\n/).filter(Boolean)) { const c = l.indexOf(':'); if (c > 0) f.add(l.slice(0, c), l.slice(c + 1).trim()); } const cd = f.get('content-disposition') ?? ''; const name = /;\s*name="([^"]*)"/.exec(cd)?.[1], file = /;\s*filename="([^"]*)"/.exec(cd)?.[1]; out.push({ name: fromB(name ?? ''), filename: file === undefined ? undefined : fromB(file), type: f.get('content-type') ?? undefined, headers: f, body: seg.slice(h[0].length) }); i = e + 1 + d.length; } return null;
}
export const EXT = { html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', txt: 'text/plain; charset=utf-8', csv: 'text/csv; charset=utf-8', md: 'text/markdown; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', gif: 'image/gif', ico: 'image/x-icon', webp: 'image/webp', pdf: 'application/pdf', zip: 'application/zip', gz: 'application/gzip', xml: 'application/xml', woff2: 'font/woff2', sh: 'application/x-sh', bin: 'application/octet-stream' };
export const typeOf = (name) => EXT[(/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? '').toLowerCase()] ?? 'application/octet-stream';
export const isText = (t) => /^(text\/|application\/(json|javascript|xml|x-www-form-urlencoded|x-sh|problem\+json|csp-report|reports\+json))|\+(json|xml)$/.test(mime(t).type);
export const parseURL = (s, base) => { try { return new URL(s, base); } catch { return null; } };
export const portOf = (u) => +(u.port || (u.protocol === 'https:' ? 443 : 80));
export const originOf = (u) => (typeof u === 'string' ? parseURL(u)?.origin : u?.origin) ?? 'null';
// The "site" for cookies and SameSite: the registrable domain. In the lab every ending has one part (.lab, .example, .com).
export const siteOf = (host) => (/^[\d.]+$|^\[/.test(host) ? host : host.split('.').slice(-2).join('.'));

// Text from an editor (lines end with \n) becomes a real message: \r\n in the head, the body as bytes. With "length", Content-Length is corrected.
export function wire(text, { length = true, crlf = true } = {}) { const t = String(text).replace(/\r\n/g, '\n'); const i = t.indexOf('\n\n'); let h = i < 0 ? t : t.slice(0, i), b = i < 0 ? null : toB(t.slice(i + 2)); if (length && b && !/^(content-length|transfer-encoding):/im.test(h) && /^[A-Z]+ \S+ HTTP\/1\.[01](\n|$)/.test(b)) return wire(h + '\n\n', { length, crlf }) + wire(t.slice(i + 2), { length, crlf }); /* a second request, not a body */ if (length && b !== null) { const n = b.length; if (/^content-length:/im.test(h)) h = h.replace(/^(content-length:[ \t]*).*$/im, `$1${n}`); else if (n && !/^transfer-encoding:/im.test(h)) h += `\nContent-Length: ${n}`; } const e = crlf ? '\r\n' : '\n'; return toB(h).split('\n').join(e) + (b === null ? '' : e + e + b); }
export const shown = (rawBytes) => { const m = /\r?\n\r?\n/.exec(rawBytes); if (!m) return fromB(rawBytes).replace(/\r\n/g, '\n'); return fromB(rawBytes.slice(0, m.index)).replace(/\r\n/g, '\n') + '\n\n' + fromB(rawBytes.slice(m.index + m[0].length)); };
