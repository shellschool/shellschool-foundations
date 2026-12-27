// Things that happen in the simulated network without the learner: too many connection attempts, and visitors who never go. For the lab about overload. They exist only inside this simulation,
// are started by lab.yaml and by nothing else, and there is no command for them.
//   net: { floods: [{ node: isp, to: 203.0.113.2, port: 80, rate: 25, from: 192.0.2.0/24, after: check-id, until: check-id }]      rate first segments in a second, from addresses that never answer
//          holds: [{ host: 198.51.100.66, to: 203.0.113.2, port: 80, n: 70, every: 0.1, after, until }] }                           one far computer opens many connections and says nothing
import { make, PR, ip, cidr } from './bytes.js';
const on = new WeakMap(); const find = (net, a) => net.hosts().flatMap((h) => [h, ...(h.far?.values() ?? [])]).find((h) => h.name === a || h.mine?.(ip(a)));
export function overload(net, id) {
  let S = on.get(net); if (!S) on.set(net, (S = new Map())); const { sim } = net;
  for (const f of net.cfg.floods ?? []) { if (f.until === id) S.delete(f); if ((f.after ?? null) !== id || S.has(f)) continue; S.set(f, true); const n = net.node(f.node), c = cidr(f.from), to = ip(f.to); const go = () => { if (!S.has(f)) return; const src = (c.ip + 1 + Math.floor(sim.rnd() * (2 ** (32 - c.len) - 2))) >>> 0; n.send({ src, dst: to, proto: PR.TCP, ttl: 57 }, make.tcp({ src, dst: to, sport: 1025 + Math.floor(sim.rnd() * 64000), dport: f.port, seq: Math.floor(sim.rnd() * 4294967296), flags: 2, win: 5840, opts: [2, 4, 5, 0xb4] }), { quiet: true }); sim.after(1e6 / (f.rate ?? 20), go, true); }; go(); }
  for (const f of net.cfg.holds ?? []) { if (f.until === id) S.delete(f); if ((f.after ?? null) !== id || S.has(f)) continue; const h = find(net, f.host); if (!h) continue; S.set(f, true); const open = new Set(); const one = () => { if (!S.has(f)) return; const k = h.tcp.connect(ip(f.to), f.port, { open() {}, close: () => open.delete(k), error: () => open.delete(k) }, {}); if (k) open.add(k); }; const go = () => { if (!S.has(f)) return; if (open.size < f.n) one(); sim.after((f.every ?? 0.1) * 1e6, go, true); }; go(); }
}
