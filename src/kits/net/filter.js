// Packet filter with memory (stateful). Rules are read from top to bottom, and the first one that fits decides.
// rule: { action: allow | deny | reject, from, to, proto: any | tcp | udp | icmp, port: 80 or "8000-8100", in, out, name }
import { cidr, within, PR, read } from './bytes.js'; import { l4 } from './host.js';
const PN = { icmp: PR.ICMP, tcp: PR.TCP, udp: PR.UDP };
const fits = (a, t) => { if (!t || t === 'any') return true; return [t].flat().some((x) => { const c = cidr(x); return c && within(a, c.ip, c.len); }); };
const pfits = (p, t) => { if (!t || t === 'any') return true; return String(t).split(',').some((x) => { const [a, b] = x.trim().split('-').map(Number); return p >= a && p <= (b ?? a); }); };
export class Filter {
  constructor(rules, policy) { this.rules = rules.map((r) => ({ proto: 'any', from: 'any', to: 'any', port: 'any', ...r, hits: 0 })); this.policy = policy; this.seen = new Map(); this.log = []; this.dropped = 0; }
  key(p, back) { const q = l4(p); if (!q) return null; return back ? [p.proto, p.dst, q.dport, p.src, q.sport].join() : [p.proto, p.src, q.sport, p.dst, q.dport].join(); }
  check(p, din, dout, now, learn) {
    const k = this.key(p), b = this.key(p, true); const life = (p.proto === PR.TCP ? 432000 : 30) * 1e6; for (const x of [k, b]) { const e = x && this.seen.get(x); if (e && now - e < life) { this.seen.set(x, now); return { ok: true }; } } if (p.proto === PR.ICMP && [3, 11, 12].includes(p.body[0])) { const i = p.body.subarray(8); const ip = i.length >= 28 ? { proto: i[9], src: ((i[12] << 24) | (i[13] << 16) | (i[14] << 8) | i[15]) >>> 0, dst: ((i[16] << 24) | (i[17] << 16) | (i[18] << 8) | i[19]) >>> 0, body: i.subarray((i[0] & 15) * 4), off: 0 } : null; if (ip && (this.seen.has(this.key(ip)) || this.seen.has(this.key(ip, true)))) return { ok: true }; }
    if (learn) { if (k) this.seen.set(k, now); return { ok: true }; } const q = l4(p); const n = this.rules.findIndex((r) => !r.off && (r.proto === 'any' || PN[r.proto] === p.proto) && fits(p.src, r.from) && fits(p.dst, r.to) && (r.port === 'any' || !r.port || (q && p.proto !== PR.ICMP && pfits(q.dport, r.port))) && (!r.in || r.in === din) && (!r.out || r.out === dout)); const rule = this.rules[n]; const act = rule?.action ?? this.policy; if (rule) rule.hits++; const ok = act === 'allow'; if (ok && k) this.seen.set(k, now); if (!ok) this.dropped++; const fl = p.proto === PR.TCP ? read.tcp(p.body)?.flags : 0; this.log.push({ t: now, ok, n: n + 1, action: act, src: p.src, dst: p.dst, proto: p.proto, sport: q?.sport, dport: q?.dport, in: din, out: dout, flags: fl }); if (this.log.length > 500) this.log.shift(); return { ok, rule, n: n + 1, new: true };
  }
}
