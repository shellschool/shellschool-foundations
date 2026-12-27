// Writes .pcap files for a lab: a copy of the network runs through a script before the lab begins, and somebody records it. The bytes are as real as in a live capture.
//   captures: [{ path: /srv/captures/night.pcap, on: sw1, at: "2026-11-17T23:41:00Z", off: [pc1], run: ["[pc2] curl http://web01/", "wait 5", "on gull7", "[gull7] ping -c 2 10.20.4.20"] }]
// on: "r1:eth0" (one card), "sw1:8" (one port) or "sw1" (everything that comes into this switch, like a mirror port). off: devices that are switched off at the beginning. devices: other settings for some of them.
// run: "[device] command" with the Linux network commands, "wait SECONDS", "udp DEVICE ADDRESS PORT text" (one datagram), "on DEVICE", "off DEVICE", "spoof DEVICE A B" (ARP lies), "honest DEVICE". filter: a capture filter, as in tcpdump. Also: seed, owner, mode.
import { Net } from './net.js'; import { pn } from './sim.js'; import { toPcap, ip } from './bytes.js'; import { commands, filterOf, parts } from './commands.js';
const bin = (s) => { let o = ''; for (let i = 0; i < s.length; i += 4096) o += String.fromCharCode(...s.subarray(i, i + 4096)); return o; };
const words = (t) => [...t.matchAll(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)].map((m) => m[0].replace(/"([^"]*)"|'([^']*)'/g, (_, a, b) => a ?? b));
export async function record(cfg, r) {
  const dev = {}; for (const [k, v] of Object.entries(cfg.devices ?? {})) dev[k] = { ...v, ...(r.devices?.[k] ?? {}), ...((r.off ?? []).includes(k) ? { power: false } : {}) }; for (const [k, v] of Object.entries(r.devices ?? {})) dev[k] ??= v;
  const net = new Net({ devices: dev, cables: r.cables ?? cfg.cables, far: cfg.far, v6: cfg.v6, seed: r.seed ?? 11, epoch: Date.parse(r.at ?? '2026-11-18T08:00:00Z') }, { quiet: true }); net.keep = 40000; const go = (s) => net.sim.run(net.sim.now + s * 1e6, 3e5); go(0.5);
  const sh = (node) => ({ net: { node }, note() {}, env: {}, host: node.name }); const none = () => null;
  for (const line of r.run ?? []) {
    const m = /^\[([\w-]+)\] (.+)$/.exec(line); if (!m) { const [w, a, b, c] = line.split(/\s+/); if (w === 'wait') go(+a); else if (w === 'on' || w === 'off') { net.power(a, w === 'on'); go(0.2); } else if (w === 'udp') { const n = net.node(a), t = line.split(/\s+/).slice(4).join(' '); const u = (n.capUdp ??= {})[c] ??= n.udpOpen(0, () => {}, { name: 'app' }); u.send(ip(b), +c, t + '\n'); go(0.02); } else if (w === 'spoof') net.node(a)?.startSpoof(b, c); else if (w === 'honest') net.node(a)?.stopSpoof(); else throw new Error(`captures: "${line}"`); continue; }
    const node = net.node(m[1]), [name, ...args] = words(m[2].replace(/^sudo /, '')); if (!node || !commands[name]) throw new Error(`captures: "${line}"`);
    try { await commands[name]({ name, args, sh: sh(node), who: { name: 'root' }, out() {}, err() {}, wait: async () => {}, tty: false, stdin: null, term: { cols: 80, ask: async () => '', write() {} }, vfs: { exists: () => false, tryGet: none, read: none, write() {}, resolve: (x) => x } }); } catch (e) { if (!/Usage|Exit/.test(e.constructor.name)) throw e; } go(0.05);
  }
  const [n, p] = String(r.on).split(':'); let L = net.frames(n, p ? (net.node(n)?.ifs.has(p) ? p : pn(p)) : undefined); if (!p) L = L.filter((f) => f.dir === 'in'); if (r.filter) { const f = filterOf(r.filter.split(/\s+/)); L = L.filter((x) => f(parts(x.bytes))); } return bin(toPcap(L, net.epoch));
}
export function captures(net, m, cfg) { net.ready = (async () => { for (const r of cfg.captures ?? []) { const data = await record(cfg, r); m.vfs.put(r.path, { data, bin: true, owner: r.owner ?? 'root', mode: r.mode ?? 0o644, mtime: m.now() - 36e5 }); } })(); net.ready.catch((e) => console.error(e)); }
