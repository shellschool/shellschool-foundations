// Netfilter: what the Linux kernel does with a packet. Hooks, base chains with priorities, verdicts, connection tracking with real states and timeouts, and NAT that works on the tracked connection.
// iptables (ipt.js), nft (nft.js), ufw and firewalld only fill the tables. Here the packets of the simulated network are decided.
//   attach(host)         gives a Linux host of the net kit a netfilter: host.nf
//   nf.tables            [{ fam: ip | ip6 | inet, name, chains: Map, sets: Map, owner }]   chain: { name, type, hook, prio, policy, rules }   rule: { run(k), pk, by }
//   rule.run(k)          undefined: does not fit, or goes on. Otherwise a verdict { v: accept | drop | reject | jump | goto | return | queue | dnat | snat | masquerade | redirect, ... }
// k is one packet on its way: { fam, p, src, dst, proto, sport, dport, flags, type, code, iif, oif, ct, info, mark, hook }
import { strftime } from '../../core/tz.js'; import { read, make, ip, ips, isV6, sum, u16, u32, g16, PR, FL } from '../net/bytes.js';
export const now = (h) => h.net.sim.now / 1e6; const inv = (t) => ({ src: t.dst, dst: t.src, sport: t.dport, dport: t.sport }); const key = (pr, t) => `${pr}|${t.src}|${t.sport}|${t.dst}|${t.dport}`;
export const addr = (a) => (typeof a === 'number' ? ips(a) : a);
export const PRIO = { raw: -300, mangle: -150, dstnat: -100, filter: 0, security: 50, srcnat: 100 }; const CT = -200;
// nf_conntrack timeouts in seconds, as in the kernel
export const TIMEOUT = { tcp_syn_sent: 120, tcp_syn_recv: 60, tcp_established: 432000, tcp_fin_wait: 120, tcp_close_wait: 60, tcp_last_ack: 30, tcp_time_wait: 120, tcp_close: 10, udp: 30, udp_stream: 120, icmp: 30, icmpv6: 30, generic: 600 };
const TCP = { // state after a segment. [sender][state][kind]. '-': invalid, '=': stays
  0: { NONE: { syn: 'SYN_SENT', synack: '-', fin: '-', ack: 'ESTABLISHED', rst: '-' }, SYN_SENT: { syn: 'SYN_SENT', synack: '=', fin: '-', ack: '-', rst: 'CLOSE' }, SYN_RECV: { syn: '=', synack: '=', fin: 'FIN_WAIT', ack: 'ESTABLISHED', rst: 'CLOSE' }, ESTABLISHED: { syn: '=', synack: '=', fin: 'FIN_WAIT', ack: '=', rst: 'CLOSE' }, FIN_WAIT: { syn: '=', synack: '=', fin: 'LAST_ACK', ack: 'CLOSE_WAIT', rst: 'CLOSE' }, CLOSE_WAIT: { syn: '=', synack: '=', fin: 'LAST_ACK', ack: '=', rst: 'CLOSE' }, LAST_ACK: { syn: '=', synack: '=', fin: '=', ack: 'TIME_WAIT', rst: 'CLOSE' }, TIME_WAIT: { syn: 'new', synack: '=', fin: '=', ack: '=', rst: 'CLOSE' }, CLOSE: { syn: 'new', synack: '=', fin: '=', ack: '=', rst: 'CLOSE' } },
  1: { NONE: {}, SYN_SENT: { syn: '=', synack: 'SYN_RECV', fin: '-', ack: '-', rst: 'CLOSE' }, SYN_RECV: { syn: '=', synack: '=', fin: 'FIN_WAIT', ack: '=', rst: 'CLOSE' }, ESTABLISHED: { syn: '=', synack: '=', fin: 'FIN_WAIT', ack: '=', rst: 'CLOSE' }, FIN_WAIT: { syn: '=', synack: '=', fin: 'LAST_ACK', ack: 'CLOSE_WAIT', rst: 'CLOSE' }, CLOSE_WAIT: { syn: '=', synack: '=', fin: 'LAST_ACK', ack: '=', rst: 'CLOSE' }, LAST_ACK: { syn: '=', synack: '=', fin: '=', ack: 'TIME_WAIT', rst: 'CLOSE' }, TIME_WAIT: { syn: '=', synack: '=', fin: '=', ack: '=', rst: 'CLOSE' }, CLOSE: { syn: '=', synack: '=', fin: '=', ack: '=', rst: 'CLOSE' } },
};
const kindOf = (f) => (f & FL.RST ? 'rst' : f & FL.SYN ? (f & FL.ACK ? 'synack' : 'syn') : f & FL.FIN ? 'fin' : f & FL.ACK ? 'ack' : null);

// ---------- one packet ----------
export function view(p, fam) {
  const b = p.body, proto = fam === 'ip6' ? p.next : p.proto; const k = { fam, p, src: p.src, dst: p.dst, proto, len: p.len ?? 40 + b.length, ttl: p.ttl ?? p.hops, mark: 0, info: null, ct: null, dir: 0 };
  if ((proto === PR.TCP || proto === PR.UDP) && b.length >= 4) { k.sport = g16(b, 0); k.dport = g16(b, 2); if (proto === PR.TCP) k.flags = b[13] ?? 0; } else if ((proto === PR.ICMP || proto === PR.ICMP6) && b.length >= 4) { k.type = b[0]; k.code = b[1]; if (b.length >= 8) k.id = g16(b, 4); } return k;
}
const tuple = (k) => { if (k.proto === PR.TCP || k.proto === PR.UDP) return { src: k.src, dst: k.dst, sport: k.sport, dport: k.dport }; const echo = k.fam === 'ip6' ? [128, 129] : [8, 0]; if ((k.proto === PR.ICMP || k.proto === PR.ICMP6) && echo.includes(k.type)) return { src: k.src, dst: k.dst, sport: k.id, dport: k.id }; if (k.proto === PR.ICMP || k.proto === PR.ICMP6) return null; return { src: k.src, dst: k.dst, sport: 0, dport: 0 }; };
// new addresses and ports in the bytes of an IPv4 packet, with right checksums
function change(k, c) {
  const p = k.p, b = p.body.slice(); const src = c.src ?? p.src, dst = c.dst ?? p.dst;
  if (p.proto === PR.TCP || p.proto === PR.UDP) { if (c.sport != null) b.set(u16(c.sport), 0); if (c.dport != null) b.set(u16(c.dport), 2); const o = p.proto === PR.TCP ? 16 : 6; b.set([0, 0], o); let s = 0; for (const x of [src, dst]) s += (x >>> 16) + (x & 0xffff); s += p.proto + b.length; b.set(u16(sum(b, 0, b.length, s) || (p.proto === PR.UDP ? 0xffff : 0)), o); }
  else if (p.proto === PR.ICMP) { if (c.id != null) b.set(u16(c.id), 4); if (c.inner) { const at = 8, hl = (b[8] & 15) * 4, T = c.inner; if (T.src != null) b.set(u32(T.src), at + 12); if (T.dst != null) b.set(u32(T.dst), at + 16); b.set([0, 0], at + 10); b.set(u16(sum(b, at, at + hl)), at + 10); if (b.length >= at + hl + 4) { if (T.sport != null) b.set(u16(T.sport), at + hl); if (T.dport != null) b.set(u16(T.dport), at + hl + 2); if (T.id != null && b.length >= at + hl + 6) b.set(u16(T.id), at + hl + 4); } } b.set([0, 0], 2); b.set(u16(sum(b)), 2); }
  const raw = make.ip4({ src, dst, proto: p.proto, ttl: p.ttl, id: p.id, df: p.df, tos: p.tos }, b); const q = read.ip4(raw); Object.assign(k, { p: q, src, dst }); if (k.sport != null) { k.sport = g16(q.body, 0); k.dport = g16(q.body, 2); } if (k.proto === PR.ICMP) k.id = g16(q.body, 4);
}
const innerOf = (k) => { const b = k.p.body.subarray(8); if (k.fam === 'ip6') { const q = read.ip6(b); if (!q || q.body.length < 4) return null; return { proto: q.next, src: q.src, dst: q.dst, ...(q.next === PR.ICMP6 ? { sport: g16(q.body, 4), dport: g16(q.body, 4) } : { sport: g16(q.body, 0), dport: g16(q.body, 2) }) }; } if (b.length < 28 || b[0] >> 4 !== 4) return null; const hl = (b[0] & 15) * 4, pr = b[9]; const o = { proto: pr, src: (((b[12] << 24) | (b[13] << 16) | (b[14] << 8) | b[15]) >>> 0), dst: (((b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19]) >>> 0) }; return pr === PR.ICMP ? { ...o, sport: g16(b, hl + 4), dport: g16(b, hl + 4) } : { ...o, sport: g16(b, hl), dport: g16(b, hl + 2) }; };
const ERR4 = [3, 4, 5, 11, 12], ERR6 = [1, 2, 3, 4];

// rsyslog writes the lines of ufw into a file of their own as well (/etc/rsyslog.d/20-ufw.conf). L: entries of nf.log
export function ufwlog(h, L) { const V = h.machine?.()?.vfs; if (!V?.exists('/var/log')) return; const P = '/var/log/ufw.log', ms = (x) => h.net.epoch + x.t * 1000, t = L.map((x) => `${strftime('%b %e %H:%M:%S', ms(x))} ${h.name} kernel: ${x.msg}\n`).join(''); const n = V.tryGet(P); if (n) { n.data += t; if (n.data.length > 4e5) n.data = n.data.slice(-2e5).replace(/^.*\n/, ''); if (L.length) n.m = ms(L.at(-1)); } else V.put(P, { data: t, owner: 'syslog', group: 'adm', mode: 0o640 }); }
export class Netfilter {
  constructor(h) { this.h = h; this.tables = []; this.flows = new Map(); this.all = new Set(); this.ids = 1; this.expect = []; this.timeout = { ...TIMEOUT }; this.max = 65536; this.loose = 1; this.liberal = 0; this.stat = { found: 0, invalid: 0, insert_failed: 0, drop: 0, search_restart: 0 }; this.subs = new Set(); this.traceSubs = new Set(); this.log = []; this.handles = 0; this.on = true; }
  // base chains of a hook, in the order of their priorities. Chains with the same priority: the older table first
  base(fam, hook) { const C = (this.cache ??= new Map()), q = fam + hook; if (!C.has(q)) { const L = []; for (const t of this.tables) if ((t.fam === fam || t.fam === 'inet') && !t.dormant) for (const c of t.chains.values()) if (c.hook === hook) L.push({ t, c }); C.set(q, L.sort((a, b) => a.c.prio - b.c.prio)); } return C.get(q); }
  dirty() { this.cache = null; this.h.net.changed('config'); }
  get cts() { return [...this.all]; }
  // runs the rules of a chain. Gives accept or drop with the rule that decided, or null when the chain ends without a word
  walk(t, c, k, depth = 0) {
    if (depth > 16) return { v: 'drop', why: 'too many jumps' };
    for (const r of c.rules) {
      const x = r.run(k, t, c); if (k.trace && x !== undefined) this.trace(k, t, c, r, x); if (x === undefined) continue;
      if (x.v === 'jump' || x.v === 'goto') { const d = t.chains.get(x.to); if (!d) continue; const y = this.walk(t, d, k, depth + 1); if (y) return y; if (x.v === 'goto') return null; continue; }
      if (x.v === 'return') return null; return { ...x, rule: r, chain: c, table: t };
    } return null;
  }
  trace(k, t, c, r, x) { for (const f of this.traceSubs) f(k, t, c, r, x); }
  hook(name, k) {
    k.hook = name; let tracked = k.ct || k.info || !['prerouting', 'output'].includes(name);
    for (const { t, c } of this.base(k.fam, name)) {
      if (!tracked && c.prio > CT) { this.track(k); tracked = true; }
      if (c.type === 'nat') { if (!k.ct || k.info === 'untracked' || k.info === 'invalid') continue; const m = name === 'prerouting' || name === 'output' ? 'd' : 's'; if (k.ct.did[m + (name === 'input' ? 'i' : '')] || k.dir || k.related) continue; }
      let r = this.walk(t, c, k); if (!r) { if (c.pk) { c.pk.p++; c.pk.b += k.len; } if (k.trace) this.trace(k, t, c, null, { v: c.policy ?? 'accept' }); if (c.policy === 'drop') return { drop: true, table: t, chain: c, policy: true }; continue; }
      if (r.v === 'queue') { const q = this.queues?.[r.num ?? 0]; if (q ? q(k) === false : !r.bypass) return { drop: true, ...r, queue: true }; continue; }
      if (r.v === 'drop') return { drop: true, ...r }; if (r.v === 'reject') { this.reject(k, r.with); return { drop: true, ...r }; } if (['dnat', 'snat', 'masquerade', 'redirect'].includes(r.v)) this.nat(k, r);
    }
    if (!tracked) this.track(k); if (k.ct) { if (name === 'prerouting' || name === 'output') { k.ct.did.d = true; this.apply(k, 'd'); } else if (name === 'postrouting') { k.ct.did.s = true; this.apply(k, 's'); } else if (name === 'input') { k.ct.did.si = true; this.apply(k, 's'); } if (name === 'input' || name === 'postrouting') this.confirm(k); }
    return null;
  }
  // ---------- connection tracking ----------
  life(x) { return x.end - now(this.h); }
  sweep() { const t = now(this.h); if (t - (this.swept ?? -9) < 1) return; this.swept = t; for (const c of this.all) if (c.end <= t) this.destroy(c); this.expect = this.expect.filter((e) => e.end > t); }
  destroy(c, quiet) { for (const t of [c.o, c.r]) { const k = key(c.proto, t); if (this.flows.get(k) === c) this.flows.delete(k); } this.all.delete(c); c.dead = true; if (!quiet) this.tell('DESTROY', c); }
  tell(w, c) { for (const f of this.subs) f(w, c); if (w !== 'UPDATE' && this.all.size < 400) this.h.net.changed('table'); }
  track(k) {
    if (k.notrack || !this.on) { k.info = 'untracked'; return; } this.sweep(); const t = now(this.h); const icmp = k.proto === PR.ICMP || k.proto === PR.ICMP6;
    if (icmp && (k.fam === 'ip6' ? ERR6 : ERR4).includes(k.type)) { const q = innerOf(k); const c = q && this.flows.get(key(q.proto, q)); if (!c) { k.info = 'invalid'; this.stat.invalid++; return; } k.ct = c; k.related = true; k.info = 'related'; k.dir = key(c.proto, c.o) === key(q.proto, q) ? 1 : 0; return; }
    if (k.proto === PR.ICMP6 && k.type >= 133 && k.type <= 137) { k.info = 'untracked'; return; } // neighbour discovery is not tracked
    const T = tuple(k); if (!T) { k.info = 'invalid'; this.stat.invalid++; return; } let c = this.flows.get(key(k.proto, T)); let dir = c && key(c.proto, c.o) !== key(k.proto, T) ? 1 : 0; const kind = k.proto === PR.TCP ? kindOf(k.flags) : null; if (k.proto === PR.TCP && (!kind || ((k.flags & FL.SYN) && (k.flags & (FL.FIN | FL.RST))) || (k.flags & (FL.FIN | FL.RST)) === (FL.FIN | FL.RST))) { k.info = 'invalid'; this.stat.invalid++; return; }
    if (c && kind === 'syn' && !dir && TCP[0][c.state].syn === 'new') { this.destroy(c); c = null; }
    if (!c) {
      if (icmp && k.type === (k.fam === 'ip6' ? 129 : 0)) { k.info = 'invalid'; this.stat.invalid++; return; } let state = null; if (k.proto === PR.TCP) { state = TCP[0].NONE[kind]; if (state === '-' || (kind === 'ack' && !this.loose)) { k.info = 'invalid'; this.stat.invalid++; return; } }
      const e = this.expect.findIndex((x) => x.proto === k.proto && x.dst === k.dst && x.dport === k.dport && (x.src == null || x.src === k.src)); const E = e >= 0 ? this.expect.splice(e, 1)[0] : null;
      c = { id: 0, proto: k.proto, fam: k.fam, o: T, r: inv(T), state, seen: false, assured: false, mark: E?.master.mark ?? 0, pk: [{ p: 0, b: 0 }, { p: 0, b: 0 }], did: {}, born: t, end: t + this.sec(k.proto, state), master: E?.master ?? null, helper: k.wantHelper ?? null }; if (E?.to) { c.r.src = E.to.ip; c.r.sport = E.to.port; c.did.d = true; } k.ct = c; k.dir = 0; k.info = E ? 'related' : 'new'; if (state === 'ESTABLISHED') c.loose = true; this.count(k); return;
    }
    k.ct = c; k.dir = dir; let up = false;
    if (k.proto === PR.TCP) { const n = TCP[dir][c.state][kind]; if (n === '-' && !this.liberal) { k.info = 'invalid'; k.ct = null; this.stat.invalid++; return; } if (n && !['=', '-', 'new'].includes(n) && n !== c.state) { c.state = n; up = true; } if (!dir && c.state === 'ESTABLISHED' && c.seen && !c.assured) { c.assured = true; up = true; } if (c.loose && dir) c.assured = true; if (c.state !== 'SYN_SENT' || !dir) c.end = t + this.sec(c.proto, c.state); if (kind === 'rst' && !c.seen && dir) { /* refused: the entry goes at once */ c.gone = true; } }
    else if (icmp) c.end = t + this.sec(c.proto); else { const stream = (c.seen || dir) && t - c.born > 2; if (stream && !c.assured && c.seen) { c.assured = true; up = true; } c.end = t + (c.proto === PR.UDP ? this.timeout[stream ? 'udp_stream' : 'udp'] : this.timeout.generic); }
    if (dir && !c.seen) { c.seen = true; up = true; } k.info = c.seen ? 'established' : c.master ? 'related' : 'new'; this.count(k); if (up && c.id) this.tell('UPDATE', c); if (c.gone) { const x = c; this.h.net.sim.after(1, () => { if (!x.dead) this.destroy(x); }, true); }
    if (c.helper === 'ftp') this.ftp(k, c);
  }
  sec(pr, st) { const T = this.timeout; return pr === PR.TCP ? T['tcp_' + String(st).toLowerCase()] ?? 60 : pr === PR.UDP ? T.udp : pr === PR.ICMP ? T.icmp : pr === PR.ICMP6 ? T.icmpv6 : T.generic; }
  count(k) { const x = k.ct.pk[k.dir]; x.p++; x.b += k.len; }
  confirm(k) { const c = k.ct; if (c.id || c.dead || k.related) return; if (this.all.size >= this.max) { this.stat.drop++; this.klog('nf_conntrack: nf_conntrack: table full, dropping packet', 4); k.full = true; return; } c.id = this.ids++; this.all.add(c); if (c.master) this.related = (this.related ?? 0) + 1; this.flows.set(key(c.proto, c.o), c); this.flows.set(key(c.proto, c.r), c); this.tell('NEW', c); }
  // the FTP helper reads PORT, PASV and EPSV, and expects the data connection
  ftp(k, c) { const o = k.proto === PR.TCP ? (k.p.body[12] >> 4) * 4 : 0; const s = new TextDecoder().decode(k.p.body.subarray(o)); let m, e = null; const n = (x) => x.split(',').map(Number); if (k.dir && (m = /^227 .*?(\d+,\d+,\d+,\d+,\d+,\d+)/m.exec(s))) { const v = n(m[1]); e = { dst: ip(v.slice(0, 4).join('.')), dport: v[4] * 256 + v[5], src: c.o.src }; } else if (k.dir && (m = /^229 .*?\(\|\|\|(\d+)\|\)/m.exec(s))) e = { dst: k.src, dport: +m[1], src: c.o.src }; else if (!k.dir && (m = /^PORT (\d+,\d+,\d+,\d+,\d+,\d+)/m.exec(s))) { const v = n(m[1]); e = { dst: ip(v.slice(0, 4).join('.')), dport: v[4] * 256 + v[5], src: c.o.dst }; } else if (!k.dir && (m = /^EPRT \|1\|([\d.]+)\|(\d+)\|/m.exec(s))) e = { dst: ip(m[1]), dport: +m[2], src: c.o.dst }; if (e && e.dst != null) this.expect.push({ ...e, proto: PR.TCP, master: c, end: now(this.h) + 300 }); }
  // ---------- NAT ----------
  free(pr, t, side, lo, hi) { const c = { ...t }; for (let p = lo, n = 0; p <= hi && n < 65000; p++, n++) { c[side] = p; if (!this.flows.has(key(pr, c))) return p; } return null; }
  nat(k, r) {
    const c = k.ct, icmp = k.proto === PR.ICMP; if (r.v === 'dnat' || r.v === 'redirect') { if (c.did.d) return; let to = r.v === 'redirect' ? (k.hook === 'output' ? ip('127.0.0.1') : this.h.ifs.get(k.iif)?.addrs[0]?.ip) : r.ip; if (r.v === 'dnat' && to == null) to = c.r.src; if (r.ip2 != null && r.ip2 > r.ip) to = r.ip + Math.floor(this.h.net.sim.rnd() * (r.ip2 - r.ip + 1)); if (to == null) return; c.r.src = to; if (r.port != null && !icmp) { c.r.sport = r.port; if (r.port2 != null && r.port2 > r.port) c.r.sport = c.o.dport >= r.port && c.o.dport <= r.port2 ? c.o.dport : r.port; } c.did.d = true; c.dnat = c.r.src !== c.o.dst || c.r.sport !== c.o.dport; return; }
    const m = k.hook === 'input' ? 'si' : 's'; if (c.did[m]) return; let to = r.v === 'masquerade' ? this.h.ifs.get(k.oif)?.addrs[0]?.ip : r.ip; if (to == null) return; c.r.dst = to; const lo = r.port ?? null, want = c.o.sport; if (icmp) { if (this.flows.has(key(c.proto, c.r))) { const p = this.free(c.proto, { ...c.r }, 'dport', 1, 65535); c.r.dport = p; c.r.sport = p; } } else if (lo != null) c.r.dport = this.free(c.proto, c.r, 'dport', lo, r.port2 ?? lo) ?? lo; else if (r.random || this.flows.has(key(c.proto, c.r))) { const [a, b] = want < 512 ? [1, 511] : want < 1024 ? [600, 1023] : [1024, 65535]; c.r.dport = this.free(c.proto, c.r, 'dport', a, b) ?? want; } c.did[m] = true; c.snat = c.r.dst !== c.o.src || c.r.dport !== c.o.sport;
  }
  // changes the packet to what the tracked connection says. Destination first (before the routing), source last
  apply(k, m) {
    const c = k.ct; if (!c || !(c.dnat || c.snat) || k.fam !== 'ip') return; const back = k.dir === 1; const icmp = k.proto === PR.ICMP;
    if (k.related) { // an error message about a translated connection. dir: the way the message travels
      const want = back ? inv(c.o) : inv(c.r); // this is how a packet of this direction looks on the other side
      const ic = c.proto === PR.ICMP; if (m === 'd') { const T = want; if (k.dst !== T.dst || !this.same(k, T)) change(k, { dst: T.dst, inner: ic ? { src: T.dst, id: T.dport } : { src: T.dst, sport: T.dport } }); } else { const T = want, was = innerOf(k); if (was && (was.dst !== T.src || (!ic && was.dport !== T.sport))) change(k, { src: k.src === was.dst ? T.src : this.h.mine(k.src) ? k.src : T.src, inner: ic ? { dst: T.src } : { dst: T.src, dport: T.sport } }); } return; }
    const T = back ? inv(c.o) : inv(c.r); if (m === 'd') { if (k.dst !== T.dst || (!icmp && k.dport !== T.dport)) change(k, icmp ? { dst: T.dst, id: T.dport } : { dst: T.dst, dport: T.dport }); else if (icmp && k.id !== T.dport) change(k, { id: T.dport }); } else if (k.src !== T.src || (!icmp && k.sport !== T.sport)) change(k, icmp ? { src: T.src, id: T.sport } : { src: T.src, sport: T.sport });
  }
  same(k, T) { const q = innerOf(k); return !q || (q.src === T.dst && q.sport === T.dport); }
  // ---------- saying no ----------
  reject(k, w) {
    const h = this.h, p = k.p; if (k.fam === 'ip6') { if (w === 'tcp-reset' && k.proto === PR.TCP) return this.rst(k); h.err6(p.raw, 1, { 'icmp6-no-route': 0, 'icmp6-adm-prohibited': 1, 'icmp6-addr-unreachable': 3, 'icmp6-port-unreachable': 4 }[w] ?? 4, h.ifs.get(k.iif) ?? h.first()); return; }
    if (w === 'tcp-reset') { if (k.proto === PR.TCP) this.rst(k); return; } const code = { 'icmp-net-unreachable': 0, 'icmp-host-unreachable': 1, 'icmp-proto-unreachable': 2, 'icmp-port-unreachable': 3, 'icmp-net-prohibited': 9, 'icmp-host-prohibited': 10, 'icmp-admin-prohibited': 13 }[w] ?? 3; if (k.hook === 'output') return h.localErr(p.raw, 3, code); h.icmpErr(p.raw, 3, code, null, h.ifs.get(k.iif));
  }
  rst(k) { const t = read.tcp(k.p.body); if (!t || t.flags & 4) return; const A = t.flags & 16; const seg = make.tcp({ src: k.dst, dst: k.src, sport: t.dport, dport: t.sport, seq: A ? t.ack : 0, ack: A ? 0 : (t.seq + (t.flags & 2 ? 1 : 0) + (t.body?.length ?? 0)) >>> 0, flags: A ? 4 : 20, win: 0 }); if (k.hook === 'output') { this.h.net.sim.after(5, () => this.h.deliver(this.h.ifs.get('lo'), read.ip4(make.ip4({ src: k.dst, dst: k.src, proto: PR.TCP }, seg)), {})); return; } this.h.send({ src: k.dst, dst: k.src, proto: PR.TCP }, seg, { quiet: true, raw: true }); }
  // ---------- the kernel log ----------
  klog(msg, pri = 4) { const s = Math.floor(now(this.h)); this.log.push({ t: now(this.h), msg }); if (this.log.length > 3000) this.log.splice(0, 500); this.h.onlog?.('kernel', msg, { pri, fac: 'kern' }); if (msg.startsWith('[UFW ')) ufwlog(this.h, [this.log.at(-1)]); void s; }
  logLine(prefix, k, o = {}) {
    const h = this.h, i = k.iif && h.ifs.get(k.iif); const p = k.p; let s = `${prefix}IN=${k.iif ?? ''} OUT=${k.oif ?? ''} `; if (i && k.hook !== 'output' && k.hook !== 'postrouting') s += i.name === 'lo' ? 'MAC=00:00:00:00:00:00:00:00:00:00:00:00:08:00 ' : i.medium === 'wg' ? 'MAC= ' : `MAC=${k.eth?.dst ?? i.mac}:${k.eth?.src ?? '00:00:00:00:00:00'}:${k.fam === 'ip6' ? '86:dd' : '08:00'} `;
    const T = (f) => [[32, 'URG'], [16, 'ACK'], [8, 'PSH'], [4, 'RST'], [2, 'SYN'], [1, 'FIN']].filter(([b]) => f & b).map(([, x]) => x + ' ').join('');
    s += k.fam === 'ip6' ? `SRC=${full6(k.src)} DST=${full6(k.dst)} LEN=${k.len} TC=0 HOPLIMIT=${k.ttl} FLOWLBL=0 ` : `SRC=${ips(k.src)} DST=${ips(k.dst)} LEN=${k.len} TOS=0x${(p.tos ?? 0).toString(16).padStart(2, '0').toUpperCase()} PREC=0x00 TTL=${k.ttl} ID=${p.id} ${p.df ? 'DF ' : ''}`; const b = p.body;
    if (k.proto === PR.TCP) { const t = read.tcp(b, k.fam === 'ip6' ? p : undefined); s += `PROTO=TCP SPT=${k.sport} DPT=${k.dport} ${o.seq ? `SEQ=${t?.seq} ACK=${t?.ack} ` : ''}WINDOW=${t?.win ?? 0} RES=0x00 ${T(k.flags)}URGP=0 `; if (o.opts) { const n = (b[12] >> 4) * 4; if (n > 20) s += `OPT (${Array.from(b.subarray(20, n), (x) => x.toString(16).padStart(2, '0').toUpperCase()).join('')}) `; } } else if (k.proto === PR.UDP) s += `PROTO=UDP SPT=${k.sport} DPT=${k.dport} LEN=${g16(b, 4)} `; else if (k.proto === PR.ICMP) s += `PROTO=ICMP TYPE=${k.type} CODE=${k.code} ${[0, 8].includes(k.type) ? `ID=${k.id} SEQ=${g16(b, 6)} ` : ''}`; else if (k.proto === PR.ICMP6) s += `PROTO=ICMPv6 TYPE=${k.type} CODE=${k.code} ${[128, 129].includes(k.type) ? `ID=${k.id} SEQ=${g16(b, 6)} ` : ''}`; else s += `PROTO=${{ 50: 'ESP', 51: 'AH', 47: '47' }[k.proto] ?? k.proto} `; if (k.mark) s += `MARK=0x${k.mark.toString(16)} `; this.klog(s, o.level ?? 4);
  }
}
const full6 = (a) => { const g = a.split('::'); const A = g[0] ? g[0].split(':') : [], B = g[1] ? g[1].split(':') : []; const L = g.length > 1 ? [...A, ...Array(Math.max(0, 8 - A.length - B.length)).fill('0'), ...B] : A; return L.map((x) => x.padStart(4, '0')).join(':'); };

// ---------- the place in the host ----------
export function attach(h) {
  if (h.nf) return h.nf; const nf = (h.nf = new Netfilter(h)); const up = { in4: h.in4, in6: h.in6, emit4: h.emit4, send: h.send, local: h.local, out6: h.out6, toJSON: h.toJSON }; const { net } = h;
  const say = (v, k) => { const w = v.queue ? 'The intrusion prevention says no' : v.policy ? `no rule fits, and the policy of ${v.chain.name} is drop` : v.chain ? `a rule in ${v.chain.name} says ${v.v === 'reject' ? 'reject' : 'drop'}` : 'dropped'; (nf.drops ??= []).push({ t: now(h), hook: k.hook, src: addr(k.src), dst: addr(k.dst), proto: k.proto, sport: k.sport, dport: k.dport, iif: k.iif, oif: k.oif, info: k.info, chain: v.chain?.name, rule: v.rule }); if (nf.drops.length > 400) nf.drops.shift(); return `Firewall: ${w}.`; };
  const stop = (v, k, raw, meta, i) => { net.drop(h, 'fw', say(v, k), raw ?? k.p.raw, meta, i); };
  h.in4 = function in4(i, b, eth, meta, raw = b) {
    let p = read.ip4(b); if (!p || !p.ok || (i.dhcp && !i.lease && p.proto === PR.UDP && !p.off && g16(p.body, 2) === 68)) return up.in4.call(this, i, b, eth, meta, raw);
    if (this.spoof && !this.mine(p.dst)) return up.in4.call(this, i, b, eth, meta, raw); if (p.mf || p.off) { const q = this.join(p); if (!q) return; p = read.ip4(make.ip4({ src: q.src, dst: q.dst, proto: q.proto, ttl: q.ttl, id: q.id, tos: q.tos }, q.body)); }
    const k = view(p, 'ip'); k.iif = i.name; k.eth = eth; k.uid = meta.uid; k.meta = meta; let v = nf.hook('prerouting', k); if (v) return stop(v, k, raw, meta, i); const me = this.mine(k.dst) || this.isBcast(k.dst) || k.dst >>> 28 === 14;
    if (me) { if (!this.mine(k.dst) && !k.ct?.id) k.ct && (k.ct.did.si = true); v = nf.hook('input', k); if (v || k.full) return v && stop(v, k, raw, meta, i); if (h.tap) { const q = h.tap(k, i, meta); if (q === false) return; } return up.in4.call(this, i, k.p.raw, eth, meta, raw); }
    if (!this.forward) return up.in4.call(this, i, k.p.raw, eth, meta, raw); if (eth.dst === 'ff:ff:ff:ff:ff:ff') return; fwd.call(this, i, k, meta, raw);
  };
  function fwd(i, k, meta, raw) { // the way through: routing, forward, postrouting
    const p = k.p; if (p.ttl <= 1) { net.drop(this, 'ttl', `The TTL is ${p.ttl}. It would become 0, so I drop the packet and tell the sender (ICMP Time Exceeded).`, raw, meta, i); this.icmpErr(p.raw, 11, 0, null, i); return; } const r = (h.policyRoute?.(k)) ?? this.route(k.dst); if (!r || r.dev === 'Null0') { net.drop(this, 'noroute', `I have no route to ${ips(k.dst)}. I tell the sender: Destination Net Unreachable.`, raw, meta, i); this.icmpErr(p.raw, 3, 0, null, i); return; } const o = this.ifs.get(r.dev); k.oif = o.name; k.ttl = p.ttl - 1;
    const v = nf.hook('forward', k); if (v) return stop(v, k, raw, meta, i); if (p.len > o.mtu && p.df) { net.drop(this, 'mtu', `The packet has ${p.len} bytes, ${o.name} takes only ${o.mtu}, and it must not be cut. I tell the sender.`, raw, meta, i); this.icmpErr(p.raw, 3, 4, [0, 0, ...u16(o.mtu)], i); return; }
    const was = k.src, w2 = nf.hook('postrouting', k); if (w2 || k.full) return w2 && stop(w2, k, raw, meta, i); if (k.src !== was) net.say(this, `NAT: I replace the source address ${ips(was)} with ${ips(k.src)}.`, meta); net.say(this, `${ips(k.dst)}: ${r.via != null ? `next stop ${ips(r.via)}` : 'directly connected'}, out of ${o.name}. TTL ${p.ttl} becomes ${p.ttl - 1}.`, meta);
    const q = k.p; const H = { src: q.src, dst: q.dst, proto: q.proto, ttl: p.ttl - 1, id: q.id, df: q.df, tos: q.tos }; const at = (this.fwdAt = Math.max(net.sim.now + 30 + net.sim.rnd() * 40, (this.fwdAt ?? 0) + 0.5)); net.sim.after(at - net.sim.now, () => { if (!o.up) return; const B = q.body; const st = 20 + B.length > o.mtu ? (o.mtu - 20) & ~7 : B.length || 1; for (let x = 0; x < Math.max(1, B.length); x += st) up.emit4.call(this, o, r.via ?? q.dst, make.ip4({ ...H, off: x, mf: x + st < B.length }, B.subarray(x, x + st)), { uid: meta.uid, fwd: true }); });
  }
  // packets of our own programs
  const mine4 = (pkt, oif, o) => { const p = read.ip4(pkt); if (!p || p.off || p.mf || o.raw) return { k: null }; const k = view(p, 'ip'); k.oif = oif; k.uid = o.uid; const v = nf.hook('output', k); if (v) return { k, v }; return { k }; };
  h.emit4 = function emit4(i, next, pkt, o = {}) {
    if (o.fwd || o.nonf) return up.emit4.call(this, i, next, pkt, o); let { k, v } = mine4(pkt, i.name, o); if (!k) return up.emit4.call(this, i, next, pkt, o); const old = read.ip4(pkt).dst; if (v) { net.drop(this, 'fw', say(v, k), pkt, { uid: o.uid }, null); if (k.proto !== PR.TCP) this.nfErr = 'Operation not permitted'; return; }
    if (k.dst !== old) { if (this.mine(k.dst)) { nf.confirm(k); return up.local.call(this, k.p.raw, o.uid); } const r = this.route(k.dst); if (!r) return; i = this.ifs.get(r.dev); next = r.via ?? k.dst; k.oif = i.name; o = { ...o, l2: undefined }; }
    v = nf.hook('postrouting', k); if (v || k.full) return; return up.emit4.call(this, i, next, k.p.raw, o);
  };
  h.send = function send(P, body, o = {}) { this.nfErr = null; const e = up.send.call(this, P, body, o); const x = this.nfErr; this.nfErr = null; return e ?? x; };
  h.local = function local(b, uid) { if (b[0] >> 4 === 6) { const p6 = read.ip6(b); if (p6) { const k = view(p6, 'ip6'); k.oif = 'lo'; if (nf.hook('output', k) || nf.hook('postrouting', k)) { this.nfErr = 'Operation not permitted'; return; } } return up.local.call(this, b, uid); } const { k, v } = mine4(b, 'lo', { uid }); if (v) { if (k.proto !== PR.TCP) this.nfErr = 'Operation not permitted'; net.drop(this, 'fw', say(v, k), b, { uid }, null); return; } if (k) { if (!this.mine(k.dst)) { const r = this.route(k.dst); if (!r) return; k.oif = r.dev; if (nf.hook('postrouting', k)) return; return up.emit4.call(this, this.ifs.get(r.dev), r.via ?? k.dst, k.p.raw, { uid }); } if (nf.hook('postrouting', k)) return; b = k.p.raw; } up.local.call(this, b, uid); };
  // IPv6: the same hooks, without NAT
  h.in6 = function in6(i, b, eth, meta, raw = b) { const p = read.ip6(b); if (!p) return; const k = view(p, 'ip6'); k.iif = i.name; k.eth = eth; let v = nf.hook('prerouting', k); if (v) return stop(v, k, raw, meta, i); const mc = /^ff/.test(k.dst); if (this.mine(k.dst) || mc) { v = nf.hook('input', k); if (v) return stop(v, k, raw, meta, i); } else this.fw6 = { k, i, raw, meta }; return up.in6.call(this, i, b, eth, meta, raw); };
  h.out6 = function out6(i, H, body, o = {}) { if (o.fwd) { const f = this.fw6; if (f && f.k.src === H.src && f.k.dst === H.dst) { f.k.oif = i.name; let v = nf.hook('forward', f.k); if (!v) v = nf.hook('postrouting', f.k); if (v) return stop(v, f.k, f.raw, f.meta, f.i); } return up.out6.call(this, i, H, body, o); } const p = read.ip6(make.ip6(H, body)); if (p) { const k = view(p, 'ip6'); k.oif = i.name; const v = nf.hook('output', k) ?? nf.hook('postrouting', k); if (v) { net.drop(this, 'fw', say(v, k), p.raw, { uid: o.uid }, null); return; } } return up.out6.call(this, i, H, body, o); };
  return nf;
}
void isV6;
