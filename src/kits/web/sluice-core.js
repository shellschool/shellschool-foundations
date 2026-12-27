// The logic of Sluice, the intercepting proxy: a queue of messages that wait for a decision, and a history. The window is in apps/sluice.js.
import { parseRequest, parseResponse, wire, gunzip, responseText } from './http.js'; import { makeCert } from './tls.js';
export const SLUICE_PORT = 8118;
// A proxy unpacks compressed answers, so that people can read and change them. The header goes, and the length is counted again.
export async function unpack(r, version = '1.1') { if (!r?.body || !/^gzip$/i.test(r.headers?.get('content-encoding') ?? '')) return r; const b = await gunzip(r.body); if (b === null) return r; r.headers.del('content-encoding').set('Content-Length', b.length); r.headers.del('transfer-encoding'); Object.assign(r, { body: b, wire: b, raw: responseText({ status: r.status, reason: r.reason, version, headers: r.headers, wire: b }) }); return r; }
export class Sluice {
  constructor(net) { this.net = net; this.on = false; this.responses = false; this.queue = []; this.history = []; this.subs = new Set(); this.n = 0; this.rules = []; this.certs = {}; }
  sub(f) { this.subs.add(f); return () => this.subs.delete(f); } tell(t, x) { for (const f of [...this.subs]) f(t, x); }
  toggle(on = !this.on) { this.on = on; if (!on) for (const i of [...this.queue]) this.decide(i, 'forward'); this.tell('mode'); }
  wait(item) { return new Promise((res) => { item.done = res; this.queue.push(item); this.tell('queue', item); }); }
  decide(item, action, text) { const i = this.queue.indexOf(item); if (i < 0) return; this.queue.splice(i, 1); let raw = item.raw; if (action === 'forward' && text !== undefined && text !== item.text) { raw = wire(text); item.edited = raw !== item.raw; } item.done({ action, raw }); this.tell('queue'); }
  // The same options and the same answer as net.exchange()
  async pass(o) {
    const h = { id: ++this.n, t: this.net.now(), host: o.host, port: o.port, tls: !!o.tls, sent: o.raw, via: o.via }; const name = (raw) => { const q = parseRequest(raw); h.method = q.method ?? '?'; h.url = `${o.tls ? 'https' : 'http'}://${q.headers?.get('host') ?? o.host}${q.target ?? ''}`; return q; }; name(o.raw); this.history.push(h); if (this.history.length > 400) this.history.shift(); let raw = o.raw;
    if (this.on) { const it = { kind: 'request', h, raw, host: o.host, port: o.port, tls: !!o.tls }; const d = await this.wait(it); if (d.action === 'drop') { h.dropped = true; this.tell('history'); return { host: o.host, port: o.port, replies: [], raw: '', proto: 'http/1.1', error: { code: 'dropped', text: 'Sluice dropped this request' } }; } raw = d.raw; if (raw !== o.raw) { h.edited = o.raw; h.sent = raw; name(raw); } }
    const x = await this.net.exchange({ ...o, raw, alpn: ['http/1.1'], h3: false, insecure: true, via: `${o.via}+sluice` }); const r = await unpack(x.replies[0]); h.got = r?.raw ?? ''; h.status = r?.status ?? 0; h.error = x.error?.text; h.delay = r?.delay;
    if (r && this.on && this.responses) { const d = await this.wait({ kind: 'response', h, raw: r.raw, host: o.host, port: o.port, tls: !!o.tls }); if (d.action === 'drop') { h.dropped = true; this.tell('history'); return { ...x, replies: [], error: { code: 'dropped', text: 'Sluice dropped this answer' } }; } if (d.raw !== r.raw) { h.editedGot = r.raw; h.got = d.raw; const p = parseResponse(d.raw, { method: h.method }); if (p.ok) Object.assign(r, { raw: d.raw, status: p.status, reason: p.reason, headers: p.headers, body: p.body, wire: p.wire }); h.status = r.status; } }
    if (x.tls) { x.realCert = x.cert; x.cert = this.certs[o.host] ??= makeCert({ cn: o.sni ?? o.host, by: 'sluice', days: 30, age: 1, key: 'RSA 2048' }, this.net.now()); x.problem = null; } x.sluiced = true; this.tell('history'); return x;
  }
}
