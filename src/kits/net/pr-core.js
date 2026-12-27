// The common ground of the protocol servers and clients of module 11 (files pr-*.js): FTP, SSH, Telnet, SMTP, POP3, IMAP, SMB, NFS, SNMP, LDAP, RDP, VNC, NTP, syslog.
// In lab.yaml a server gets a list of programs:   files01: { type: server, ip: 10.20.4.30/24, run: [vsftpd, smbd, snmpd], linux: { files: [...] } }
// For each of them, pr-units.js adds the unit for systemctl, the usual configuration file, the port and the log. The programs read their real configuration files when they start, or when systemctl reloads them.
// "run" may also be written as an object, for settings that have no place in a file: run: { slapd: { tree: [...] }, vncd: { name: "pier display" } }
// Devices without a file system (printers, switches) take the same programs directly: services: { 161/udp: { run: snmpd, conf: "rocommunity public" } }
import { utf, text, cat, ips } from './bytes.js'; import { tlsServer, tlsClient } from './quic.js'; import { until } from './pace.js'; import { dial, resolve, nameErr, down } from './commands.js'; import { show } from './host.js';
import { RUN } from './services.js'; export { RUN }; // name of the program -> (host, port, settings, listener options, "tcp" | "udp")
export const CONF = {}; // name of the program -> { parse(read, host) }: what a configuration means
export const dev = (h) => h.net.cfg?.devices?.[h.name] ?? {}; // what lab.yaml says about this device
export const hooks = { box: null }; // machines.js puts the function that builds a Linux computer here
export const boxOf = (h) => h.machine?.() ?? (h.net.probe ? null : hooks.box?.(h)) ?? null; // the Linux computer behind a host: files, users, processes. Built when somebody needs it
export const fileOf = (h, p) => boxOf(h)?.vfs.tryGet(p)?.data ?? null;
// the settings with which a program is running. They were read when it started
export function setting(h, prog, v = {}) { const m = boxOf(h), Y = m?.sys, read = (p) => m?.vfs.tryGet(p)?.data ?? null; if (Y?.pr?.[prog]) return Y.pr[prog]; const k = CONF[prog].parse(v.conf != null ? () => v.conf : read, h, v); if (Y) (Y.pr ??= {})[prog] = k; else (h.pr ??= {})[prog] = k; return k; }
export const uidOf = (m, u) => m?.users?.[u]?.uid ?? 65534; export const whoIs = (m, u) => ({ name: u, groups: [], ...m.users[u] });
export const goodLogin = (h, user, pass, v = {}) => { const m = boxOf(h); const U = m?.users?.[user]; if (v.users && Object.hasOwn(v.users, user)) return String(v.users[user]) === pass; return !!U && !U.locked && U.password != null && U.password === pass && pass !== ''; };
export const nowOf = (h) => (!h.net.quiet && h.machine ? h.machine().now() : h.net.epoch + h.net.sim.now / 1000 + (h.skew ?? 0)); // the clock of this computer. In recordings, the clock of the recording
const D3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], M3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; const p2 = (n) => String(n).padStart(2, '0');
export const stampLs = (t, now) => { const d = new Date(t); return `${M3[d.getUTCMonth()]} ${p2(d.getUTCDate())} ${now - t > 182 * 864e5 || t > now + 6e4 ? ' ' + d.getUTCFullYear() : `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`}`; };
export const stampC = (t) => { const d = new Date(t); return `${D3[d.getUTCDay()]} ${M3[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)} ${d.toISOString().slice(11, 19)} ${d.getUTCFullYear()}`; };
export const stampMail = (t) => { const d = new Date(t); return `${D3[d.getUTCDay()]}, ${d.getUTCDate()} ${M3[d.getUTCMonth()]} ${d.getUTCFullYear()} ${d.toISOString().slice(11, 19)} +0000 (UTC)`; };
export const stampSys = (t) => { const d = new Date(t); return `${M3[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2)} ${d.toISOString().slice(11, 19)}`; };
export const log = (h, id, msg, o = {}) => { const m = h.machine?.(); if (m?.sys?.admin) m.sys.log(id, msg, { t: nowOf(h), pri: 6, ...o }); }; // syslog and the journal
export const append = (h, path, line, o = {}) => { const V = boxOf(h)?.vfs; if (!V) return; const n = V.tryGet(path); if (n) { n.data += line; n.m = nowOf(h); if (n.data.length > 4e5) n.data = n.data.slice(-3e5); } else V.put(path, { data: line, owner: 'root', group: 'adm', mode: 0o640, mtime: nowOf(h), ...o }); };
export const id = (h, n = 6, set = '0123456789ABCDEF') => Array.from({ length: n }, () => set[Math.floor(h.net.sim.rnd() * set.length)]).join('');
// text line by line, however the segments were cut
export function lines(c, fn, max = 65536) { let b = ''; const f = (d) => { b += text(d); let i; while ((i = b.indexOf('\n')) >= 0) { const l = b.slice(0, i).replace(/\r$/, ''); b = b.slice(i + 1); if (fn(l) === false) return; } if (b.length > max) c.end(); }; f.rest = () => b; return f; }
// ---------- certificates and TLS ----------
// A server has one certificate for all its programs: cert: { cn, san, issuer, from, to } at the device. Without it, one from the CA of the company
export const CA = 'Harbourline Root CA'; export function certOf(h) { const c = (h.net && dev(h).cert) ?? {}; const cn = c.cn ?? (h.net && dev(h).fqdn) ?? `${h.name}.${h.search ?? 'harbourline.lab'}`; const self = c.self || c.issuer === 'self'; return { cn, san: c.san ?? [cn], issuer: self ? cn : c.issuer ?? CA, org: c.org, self: !!self, from: Date.parse(c.from ?? '2026-03-02T00:00:00Z'), to: Date.parse(c.to ?? '2027-03-02T00:00:00Z'), bits: c.bits ?? 2048 }; }
export function certProblem(k, name, now) { if (k.self) return [18, 'self-signed certificate']; if (now > k.to) return [10, 'certificate has expired']; if (now < k.from) return [9, 'certificate is not yet valid']; if (k.issuer !== CA && !/Public CA/.test(k.issuer)) return [20, 'unable to get local issuer certificate']; if (name && !/^[\d.]+$/.test(name) && !k.san.some((s) => s === name || s.split('.')[0] === name || (s.startsWith('*.') && name.split('.').slice(1).join('.') === s.slice(2)))) return [62, 'hostname mismatch']; return null; }
export const wrapTls = (h, c, serve) => { const v0 = c.cb.close; tlsServer(h, c, (v) => { v.end0 = v.end; serve(v); }); c.cb.close = () => { v0?.(); }; }; // STARTTLS: from here on the same connection is encrypted
// ---------- the client side: a conversation in plain text or TLS ----------
export class Chan {
  constructor(c, h) { Object.assign(this, { c, h, buf: '', raw: new Uint8Array(0), end: false, err: null, tls: null }); }
  static async open(c, h, host, port, o = {}) { const R = await resolve(c, host); if (R.err) return { fail: 'name', text: nameErr(R.err), e: R.err }; return Chan.to(c, h, R.a, port, { name: host, ...o }); }
  static async to(c, h, a, port, o = {}) { const k = new Chan(c, h); k.name = o.name ?? show(a); k.a = a; k.port = port; const D = await dial(c, h, a, port, { data: (d) => (k.t ? k.t.got(d) : k.take(d)), close: () => { k.end = true; k.onend?.(); }, error: () => { k.end = true; k.onend?.(); }, sport: o.sport }, o.us ?? 1.2e7); if (D.st !== 'open') return { fail: D.st, text: down(D.st) }; k.cn = D.cn; if (o.tls) { const e = await k.starttls(); if (e) return { fail: 'tls', text: e, chan: k }; } return k; }
  take(d) { this.got = this.h.net.sim.now; if (this.bin) this.raw = cat(this.raw, d); else { this.buf += text(d); if (d[0] === 255) this.first = d.slice(); } this.ondata?.(d); }
  async starttls() { let ok = false, bad = null; this.t = tlsClient(this.h, this.cn, this.name, { ready: () => { ok = true; }, data: (d) => this.take(d), fail: (e) => { bad = e; } }); await wait(this.c, this.h, () => ok || bad || this.end, 8e6); if (!ok) return bad ?? 'unexpected eof while reading'; this.tls = true; const n = this.h.net.hosts().find((x) => x.mine?.(this.a)) ?? null; this.peer = n; this.cert = n ? certOf(n) : certOf({ name: this.name }); return null; }
  write(d) { return this.tls ? this.t.write(d) : this.cn.write(d); } send(l) { return this.write(l + '\r\n'); }
  async until(fn, us = 1.2e7) { let r = null; await wait(this.c, this.h, () => { r = fn(this.bin ? this.raw : this.buf); return !!r || this.end; }, us); return r; }
  async line(re, us) { const m = await this.until((b) => re.exec(b), us); if (!m) return null; this.buf = this.buf.slice(m.index + m[0].length); return m; }
  reply(us) { return this.line(/^(\d{3})(?: [^\n]*|-[\s\S]*?\n\1 [^\n]*)\n/, us).then((m) => m && { code: +m[1], text: m[0].replace(/\r/g, '') }); } // FTP and SMTP: 220 ..., or several lines 250-... that end with "250 "
  async ask(l, us) { this.send(l); return this.reply(us); }
  close() { if (this.cn && this.cn.state !== 'CLOSED') this.cn.end(); }
}
// waits in simulated time. Without a clock (recordings, tests) it gives servers that work in steps their turns
export async function wait(c, net, done, us = 1.2e7) { net = net.net ?? net; if (net.pace) return until(c, net, done, us); const N = us < 1e6 ? 6 : 60; for (let i = 0; i < N; i++) { if (done()) return true; net.sim.run(net.sim.now + us / N, 3e5, done); if (net.quiet && i % 6 !== 5) for (let j = 0; j < 60; j++) await null; else await new Promise((r) => setTimeout(r, 0)); } return done(); } // a browser waits at least 4 ms for each timer, so a recording uses few of them
// a conversation between the keyboard and a connection. The end of the text that has no line break yet becomes the prompt: "login: ", "ftp> "
//   k: Chan. o: { secret(prompt), send(line), quit(line) }
export async function converse(c, h, k, o = {}) {
  let tail = '', last = null, got = ''; const heard = () => { if (last === null) return; const l = last; last = null; c.sh.note('line', l, 0, got); }; const flush = () => { if (!k.buf) return false; let t = o.map ? o.map(k.buf) : k.buf.replace(/\r\n/g, '\n').replace(/\r/g, ''); k.buf = ''; t = tail + t; got += t; const i = t.lastIndexOf('\n') + 1; if (i) c.out(t.slice(0, i)); tail = t.slice(i); return true; };
  if (c.stdin != null) { for (const l of c.stdin.replace(/\n$/, '').split('\n')) { await settle(c, h, k); flush(); if (k.end) break; if (o.quit?.(l)) break; await o.send(l); } await settle(c, h, k); flush(); if (tail) c.out(tail + '\n'); return; }
  for (;;) {
    await settle(c, h, k); flush(); heard(); if (k.end) { if (tail) c.out(tail + '\n'); return; } if (!c.tty) { await wait(c, h, () => k.end || k.buf, 4e5); flush(); if (tail) c.out(tail + '\n'); return; }
    let l, err = null; const p = tail, T = c.term; const P = T.ask(p, { secret: !!o.secret?.(p) }), mine = T.asking; P.then((x) => { l = x; }, (e) => { err = e; });
    try { while (l === undefined && !err && !k.end && !k.buf) await wait(c, h, () => l !== undefined || err || k.end || k.buf, 5e6); } finally { if (l === undefined && !err && T.asking && T.asking === mine) { T.asking = null; if (T.line) T.line.hidden = true; if (p) c.out(p); } }
    if (err) throw err; if (l === undefined) { if (p) { tail = ''; } continue; } tail = ''; if (o.quit?.(l)) return; o.send(l); c.sh.note('said', l); if (!o.secret?.(p) && l.trim()) { last = l.trim(); got = ''; }
  }
}
export async function settle(c, h, k, quiet = 9e4, max = 6e6) { const t0 = h.net.sim.now; k.got = Math.max(k.got ?? 0, t0); await wait(c, h, () => k.end || h.net.sim.now - k.got > quiet, max); }
// a program with its own prompt ("ftp> "). fn(line) returns false to end it. Lines count for typed() in lab.yaml
export async function repl(c, prompt, fn, hist = []) { const from = c.stdin != null ? c.stdin.replace(/\n$/, '').split('\n') : null; const out = c.out; let said = ''; c.out = (t) => { said += t; out(t); }; const err0 = c.err; c.err = (t) => { said += t; err0(t); }; try { for (;;) { const p = typeof prompt === 'function' ? prompt() : prompt; let l; if (from) { if (!from.length) return 0; l = from.shift(); } else { l = await c.term.ask(p, { hist, eof: true }); if (l === null) { c.out('\n'); return 0; } } if (!l.trim()) continue; hist.push(l); said = ''; const r = await fn(l.trim()); if (!from) c.sh.note('line', l.trim(), r === 1 ? 1 : 0, said); if (r === false) return 0; } } finally { c.out = out; c.err = err0; } }
export const words = (l) => (l.match(/"[^"]*"|\S+/g) ?? []).map((w) => w.replace(/^"|"$/g, '')); export { show, ips, utf, text, cat, resolve, nameErr, down, dial };
export const human = (n) => (n >= 1048576 ? (n / 1048576).toFixed(2) + ' MiB' : n >= 1024 ? (n / 1024).toFixed(2) + ' KiB' : n + ' B');
export const bytesOf = (n) => (n.bin ? Uint8Array.from(n.data, (x) => x.charCodeAt(0) & 255) : utf(n.data)); export const isText = (b) => { for (let i = 0; i < Math.min(b.length, 4000); i++) if (b[i] < 9 || (b[i] > 13 && b[i] < 32)) return false; return true; };
export const putBytes = (V, p, b, who) => { const t = isText(b); V.write(p, t ? text(b) : Array.from(b, (x) => String.fromCharCode(x)).join(''), who, t ? {} : { bin: true }); };
