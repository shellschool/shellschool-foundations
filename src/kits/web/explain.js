// What every header means, in one or two sentences, and a function that cuts a raw message into parts with an explanation for each. Used by the Workbench, Sluice and the DevTools.
import { STATUS, CLASS, fromB, mime } from './http.js';
const D = `
Accept|q|The types that the client can use, best first. "q" is a rank from 0 to 1.
Accept-Encoding|q|The kinds of compression that the client understands, such as gzip.
Accept-Language|q|The languages that the person prefers.
Accept-Ranges|a|The server can also send only a part of this file.
Access-Control-Allow-Credentials|a|CORS: the other site may read the answer even though cookies were sent.
Access-Control-Allow-Headers|a|CORS: these extra headers are allowed.
Access-Control-Allow-Methods|a|CORS: these methods are allowed.
Access-Control-Allow-Origin|a|CORS: scripts of this origin may read the answer. * means everybody.
Access-Control-Expose-Headers|a|CORS: scripts may also read these headers.
Access-Control-Max-Age|a|CORS: how many seconds the browser may remember the preflight answer.
Access-Control-Request-Headers|q|CORS preflight: the script wants to send these headers.
Access-Control-Request-Method|q|CORS preflight: the script wants to use this method.
Age|a|A cache on the way has kept this answer for so many seconds.
Allow|a|The methods that work at this address. It belongs to status 405 and to OPTIONS.
Alt-Svc|a|The same service is also available in another way, for example over HTTP/3.
Authorization|q|Proof of who you are. Basic holds a name and password, Bearer holds a token. Keep it secret.
Cache-Control|b|Rules for every cache: who may keep the answer, and for how long.
Clear-Site-Data|a|The browser should delete what it has stored for this site.
Connection|b|What happens to the connection afterwards: keep-alive or close. Only in HTTP/1.
Content-Disposition|b|"attachment" means: save it as a file, and this is the name.
Content-Encoding|b|The body was compressed like this. The browser unpacks it first.
Content-Language|b|The language of the text.
Content-Length|b|The size of the body in bytes. The other side reads exactly so many.
Content-Location|a|The address of exactly this version of the document.
Content-Range|a|Which part of the file this is, and how large the whole file is.
Content-Security-Policy|a|Where the page may load scripts, pictures and other things from. It limits the damage of injected code.
Content-Security-Policy-Report-Only|a|A policy that only reports, and does not block. Good for testing.
Content-Type|b|What the body is, and how its letters are stored (charset).
Cookie|q|The cookies that the browser keeps for this site.
Cross-Origin-Opener-Policy|a|Separates this page from pages of other origins that opened it.
Cross-Origin-Resource-Policy|a|Which sites may load this file.
Date|a|When the server made this answer.
ETag|a|A name for exactly this version. If the content changes, the name changes.
Expect|q|100-continue: the client waits for a "go ahead" before it sends a large body.
Expires|a|The old way to say how long an answer stays fresh. Cache-Control: max-age wins.
Forwarded|q|The standard way for a proxy to say who asked it, and how.
From|q|An e-mail address of the person behind a robot.
Host|q|The name of the site. One server can hold many sites, so it is the only header that HTTP/1.1 requires.
Idempotency-Key|q|If the same key arrives twice, the server does the work only once.
If-Match|q|Do it only if the document is still this version. Protects the work of others.
If-Modified-Since|q|Send it only if it changed after this time. Otherwise 304.
If-None-Match|q|Send it only if the version is another one. Otherwise 304.
If-Range|q|Send the missing part, but only if the file has not changed.
Keep-Alive|b|How long the connection stays open.
Last-Modified|a|When the document changed for the last time.
Link|a|Links that belong to the document, for example the next page of a list.
Location|a|Where to go now, or where the new thing is.
Max-Forwards|q|How many proxies may pass this on. Used with TRACE.
Origin|q|The site whose page started this request. A script cannot fake it.
Permissions-Policy|a|Which functions the page may use: camera, microphone, location.
Pragma|b|A very old word for Cache-Control: no-cache.
Proxy-Authorization|q|Name and password for the proxy, not for the site.
Purpose|q|The browser fetches this early, before anybody clicked.
Range|q|Only this part of the file, counted in bytes from 0.
RateLimit-Limit|a|How many requests are allowed in a time window.
RateLimit-Remaining|a|How many requests are left.
Referer|q|The page that you came from. The spelling mistake is part of the standard since 1996.
Referrer-Policy|a|How much of the address other sites may see in Referer.
Retry-After|a|Come back after so many seconds, or at this time.
Sec-Fetch-Dest|q|What the browser wants to do with it: a page, a picture, a script.
Sec-Fetch-Mode|q|How it was started: by a link (navigate), by a script (cors), by a tag (no-cors).
Sec-Fetch-Site|q|Was it started by the same site, or by another one?
Sec-Fetch-User|q|A person clicked.
Server|a|The program on the server. The version is a gift for attackers, so many hide it.
Server-Timing|a|How long the parts of the work took on the server.
Set-Cookie|a|Please keep this, and send it back with every request.
Strict-Transport-Security|a|HSTS: use only https for this name, for so many seconds.
TE|q|Which transfer encodings the client accepts.
Trailer|b|These headers come after the body.
Transfer-Encoding|b|chunked: the body comes in pieces, because the length was not known at the start.
Upgrade|b|The client would like to switch to another protocol.
Upgrade-Insecure-Requests|q|The browser prefers https.
User-Agent|q|The program that asks. Everybody can write anything here.
Vary|a|The answer depends on these request headers, so a cache must keep them apart.
Via|b|The proxies on the way.
WWW-Authenticate|a|How to sign in here. It belongs to status 401.
X-Cache|a|Did it come from a cache? HIT means yes, MISS means no.
X-Content-Type-Options|a|nosniff: believe the Content-Type, and do not guess.
X-Forwarded-For|q|Added by a proxy: the address of the visitor. A visitor can write it as well, so trust only your own proxy.
X-Forwarded-Host|q|Added by a proxy: the name that the visitor asked for.
X-Forwarded-Proto|q|Added by a proxy: did the visitor use http or https?
X-Frame-Options|a|May other pages show this one in a frame? DENY or SAMEORIGIN.
X-Powered-By|a|The language or framework. Useful for attackers, for nobody else.
X-Request-Id|b|A number for this request, so that you find it again in every log.
X-Served-By|a|Which of several servers answered.
X-Total-Count|a|How many results there are in all.`;
export const HDR = Object.fromEntries(D.trim().split('\n').map((l) => { const [n, w, t] = l.split('|'); return [n.toLowerCase(), { n, w, t }]; }));
export const headerHelp = (n) => HDR[n.toLowerCase()]?.t ?? (/^x-/i.test(n) ? 'An own header of this application. The X- shows that it is not a standard.' : 'Not a standard header. The application uses it for itself.');
const METHOD = { GET: 'Give me this. It must not change anything.', HEAD: 'Only the headers, please, without the body.', POST: 'Here is something. Work with it, or make something new.', PUT: 'Store this at exactly this address, and replace what is there.', PATCH: 'Change a part of it.', DELETE: 'Remove it.', OPTIONS: 'What may I do here?', TRACE: 'Send my request back to me. Usually switched off.', CONNECT: 'Proxy, please open a tunnel to this server.' };
// parts: [{ t: text, h: help, k: kind }]. Lines keep their \n. What cannot be read is marked with k 'odd'.
export function annotate(raw, kind = 'response') {
  const out = []; const add = (t, h, k) => t !== '' && out.push({ t, h, k }); const m = /\r?\n\r?\n/.exec(raw); const headText = m ? raw.slice(0, m.index) : raw, body = m ? raw.slice(m.index + m[0].length) : ''; const L = headText.split(/\r?\n/); const s = L[0];
  if (kind === 'response') { const x = /^(HTTP\/[\d.]+) (\d{3})(?: (.*))?$/.exec(s); if (x) { add(x[1], 'The version of HTTP that the server uses.', 'ver'); add(' '); add(x[2], `${STATUS[x[2]]?.[1] ?? 'An unusual code.'} (${x[2][0]}xx: ${CLASS[x[2][0]] ?? '?'})`, 'code' + x[2][0]); if (x[3]) { add(' '); add(x[3], 'The same as the number, for people. Programs ignore it, and HTTP/2 leaves it out.', 'reason'); } } else add(s, 'This is not a status line. It should look like: HTTP/1.1 200 OK', 'odd'); }
  else { const x = /^(\S+)( +)(\S+)( +)(HTTP\/\S+)$/.exec(s); if (x) { add(x[1], `The method. ${METHOD[x[1]] ?? 'This is not a method from the standard.'}`, 'method'); add(x[2]); const [p, q] = x[3].split(/\?(.*)/s); add(p, 'The path: what you want from this server. The name of the server is not here, it is in Host.', 'path'); if (q !== undefined) add('?' + q, 'The query: extra values, written as name=value and joined with &.', 'query'); add(x[4]); add(x[5], 'The version of HTTP that the client speaks.', 'ver'); } else add(s, 'The request line needs three parts: method, path, version. For example: GET / HTTP/1.1', 'odd'); }
  for (const l of L.slice(1)) { out.push({ t: '\n' }); const c = l.indexOf(':'); if (c < 1) { add(l, 'A header needs a name, a colon and a value.', 'odd'); continue; } const n = l.slice(0, c); add(n, headerHelp(n), 'name'); add(':' + (/^:[ \t]*/.exec(l.slice(c))[0].slice(1))); const v = l.slice(c + 1).trim(); add(fromB(v), valueHelp(n, v) ?? headerHelp(n), 'value'); }
  if (m) { out.push({ t: '\n' }); out.push({ t: '\u21b5\n', h: 'The empty line. It ends the headers. Without it, the other side goes on waiting.', k: 'gap' }); } const ct = /^content-type:\s*(.*)$/im.exec(headText)?.[1]; if (body) add(/[\x00-\x08]/.test(body) ? `(${body.length} bytes that are not text)` : fromB(body, mime(ct).charset ?? 'utf-8').replace(/\r\n/g, '\n'), `The body, ${body.length} bytes${ct ? ' of type ' + ct : ''}.`, 'body'); return out;
}
const secs = (n) => (n >= 172800 ? `${+(n / 86400).toFixed(1)} days` : n >= 7200 ? `${+(n / 3600).toFixed(1)} hours` : n >= 120 ? `${+(n / 60).toFixed(1)} minutes` : `${n} seconds`);
export function valueHelp(n, v) {
  const k = n.toLowerCase(); if (k === 'cache-control' || k === 'pragma') { const T = { 'no-store': 'nobody may keep a copy', 'no-cache': 'a copy may be kept, but ask before every use', private: 'only the browser may keep it, no shared cache', public: 'every cache may keep it', 'must-revalidate': 'never use it when it is too old', immutable: 'it will never change, so do not even ask on reload', 'proxy-revalidate': 'shared caches must ask when it is too old', 'no-transform': 'proxies must not change it', 'only-if-cached': 'only from the cache' }; const L = v.split(',').map((x) => x.trim()).map((x) => { const m = /^([\w-]+)=(\d+)$/.exec(x); return m ? { 'max-age': `fresh for ${secs(+m[2])}`, 's-maxage': `shared caches: fresh for ${secs(+m[2])}`, 'stale-while-revalidate': `for ${secs(+m[2])} more, use the old one and fetch a new one meanwhile` }[m[1]] : T[x]; }).filter(Boolean); return L.length ? 'It means: ' + L.join('; ') + '.' : null; }
  if (k === 'strict-transport-security') { const m = /max-age=(\d+)/.exec(v); return m ? (+m[1] ? `Only https for ${secs(+m[1])}${/includesub/i.test(v) ? ', for all names below as well' : ''}.` : 'Forget the rule.') : null; } if (k === 'authorization') { if (/^basic /i.test(v)) return 'Basic: name and password in Base64. That is no encryption, everybody can read it back.'; if (/^bearer /i.test(v)) return 'Bearer: whoever holds this token gets in. Treat it like a key.'; }
  if (k === 'set-cookie') { const L = []; if (/httponly/i.test(v)) L.push('scripts cannot read it'); if (/;\s*secure/i.test(v)) L.push('only over https'); const s = /samesite=(\w+)/i.exec(v); if (s) L.push(`SameSite ${s[1]}`); if (/max-age=0|expires=.*1970/i.test(v)) L.push('this deletes the cookie'); return L.length ? `A cookie: ${L.join(', ')}.` : 'A cookie without any protection: no HttpOnly, no Secure, no SameSite.'; }
  if (k === 'content-type') { const m = mime(v); return `The body is ${m.type || 'unknown'}${m.charset ? `, the letters are stored as ${m.charset}` : ''}${m.boundary ? ', and the parts are separated by the boundary' : ''}.`; } if (k === 'content-length') return `The body has ${v} bytes.`; return null;
}
