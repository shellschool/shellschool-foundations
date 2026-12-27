// The simulated network: time, cables, interfaces, and the devices that only pass frames on (hub, switch, access point).
// Time is in microseconds. Nothing happens by itself: run(), step() or the clock in pace.js moves time forward.
import { read, make, BCAST, isGroup, ET, PR, ips, mac as macOf, isV6 } from './bytes.js';

export class Sim {
  constructor(seed = 7) { this.now = 0; this.h = []; this.n = 0; this.live = 0; let a = seed >>> 0; this.rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  at(t, fn, bg = false) { const e = { t: Math.max(t, this.now), n: this.n++, fn, bg }; const h = this.h; let i = h.length; h.push(e); if (!bg) this.live++; while (i) { const p = (i - 1) >> 1; if (less(h[p], e)) break; h[i] = h[p]; i = p; } h[i] = e; return e; } // bg: a background job such as ageing. It does not count as "something is going on"
  after(us, fn, bg) { return this.at(this.now + us, fn, bg); }
  cancel(e) { if (e && !e.dead) { e.dead = true; if (!e.bg) this.live--; } }
  peek() { while (this.h[0]?.dead) this.pop(); return this.h[0]?.t; }
  pop() { const h = this.h, top = h[0], x = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && less(h[c + 1], h[c])) c++; if (less(x, h[c])) break; h[i] = h[c]; i = c; } h[i] = x; } return top; }
  step() { if (this.peek() === undefined) return false; const e = this.pop(); this.now = e.t; e.dead = true; if (!e.bg) this.live--; e.fn(); return true; }
  run(until = Infinity, budget = 2e5, stop) { let n = 0; for (;;) { if (stop?.()) return n; const t = this.peek(); if (t === undefined || t > until) { if (until !== Infinity) this.now = Math.max(this.now, until); return n; } if (n >= budget) return n; if (until === Infinity && !this.live) return n; this.step(); n++; } }
}
const less = (a, b) => a.t < b.t || (a.t === b.t && a.n < b.n);

// What a cable can carry, in Mbit/s
export const CABLES = { '5': { name: 'Cat 5', max: 100, len: 100 }, '5e': { name: 'Cat 5e', max: 1000, len: 100 }, '6': { name: 'Cat 6', max: 10000, len: 55, slow: 1000 }, '6a': { name: 'Cat 6A', max: 10000, len: 100 }, fibre: { name: 'Fibre', max: 100000, len: 10000 } };
export class Link {
  constructor(net, a, b, o = {}) { Object.assign(this, { net, a, b, cat: String(o.cat ?? '6'), len: +(o.len ?? 5), fault: o.fault ?? null, loss: +(o.loss ?? 0), wifi: !!o.wifi, rate: o.rate, dbm: o.dbm, wan: o.wan ? +o.wan : 0 }); this.busy = [0, 0]; this.id = net.linkSeq++; a.link = b.link = this; }
  other(i) { return i === this.a ? this.b : this.a; }
  get up() { const { a, b } = this; if (!a.up || !b.up || !a.node.power || !b.node.power || a.errdis || b.errdis) return false; if (this.wifi) return true; if (this.fault === 'cut') return false; const c = CABLES[this.cat] ?? CABLES['6']; return this.len <= (this.cat === 'fibre' ? c.len : 130); }
  get speed() { if (this.wifi) return this.rate ?? 300; const c = CABLES[this.cat] ?? CABLES['6']; let s = Math.min(c.max, this.a.max, this.b.max); if (this.len > c.len && c.slow) s = Math.min(s, c.slow); if (this.fault === 'pair') s = Math.min(s, 100); if (this.a.force) s = Math.min(s, this.a.force); if (this.b.force) s = Math.min(s, this.b.force); return s; } // two of the four pairs are enough for 100 Mbit/s
  get noisy() { return !this.wifi && this.len > (CABLES[this.cat] ?? CABLES['6']).len; }
  get mismatch() { return !this.wifi && this.a.duplex !== this.b.duplex; } get drop() { return this.loss + (this.mismatch ? 0.12 : 0) + (this.fault === 'noisy' ? 0.14 : 0) + (this.noisy ? 0.15 : 0); }
  send(from, bytes, meta) {
    const { net } = this, sim = net.sim, to = this.other(from), dir = from === this.a ? 0 : 1; const wire = make.pad(bytes); from.tx.p++; from.tx.b += wire.length;
    const t0 = Math.max(sim.now, this.busy[dir]); if (net.flights.size > 400 || t0 - sim.now > 2e5) { net.drop(from.node, 'congestion', 'The cable is full. There are more frames than it can carry.', bytes, meta); return; }
    const ser = (wire.length + 20) * 8 / this.speed; let prop = this.len * 0.005 + (this.wan || 0) + (this.wifi ? 500 + sim.rnd() * 1800 : 0); this.busy[dir] = t0 + ser; const lost = !this.quiet && this.drop > 0 && sim.rnd() < this.drop;
    const t1 = this.last ? (this.last[dir] = Math.max(t0 + ser + prop, this.last[dir] + 0.1)) : ((this.last = [0, 0])[dir] = t0 + ser + prop); const f = { no: ++net.no, t: t0, t1, from, to, link: this, bytes, wire, uid: meta.uid, lost }; net.flights.add(f); net.log.push(f); if (net.log.length > net.keep) net.log.splice(0, 500); for (const c of from.taps) c('out', t0, bytes, f); net.emit('tx', f);
    sim.at(f.t1, () => { net.flights.delete(f); if (this.gone || !this.up) { f.lost = true; net.emit('lost', f); return; } if (lost) { to.rx.err++; net.emit('lost', f); net.drop(to.node, 'crc', 'The frame arrived damaged. Its checksum is wrong, so the card throws it away.', bytes, meta, to); return; } to.rx.p++; to.rx.b += wire.length; for (const c of to.taps) c('in', sim.now, wire, f); net.emit('rx', f); to.node.recv(to, wire, meta); });
  }
}
export class Iface {
  constructor(node, name, o = {}) { Object.assign(this, { node, name, mac: macOf(o.mac) ?? node.net.newMac(node, name), up: o.up !== false, link: null, mtu: +(o.mtu ?? 1500), max: +(o.max ?? 1000), force: o.force ? +o.force : 0, duplex: o.duplex ?? 'full', medium: o.medium ?? 'eth', addrs: [], addrs6: [], taps: new Set(), rx: { p: 0, b: 0, err: 0, drop: 0 }, tx: { p: 0, b: 0, err: 0, drop: 0 }, parent: null, vid: 0, mode: o.mode ?? 'access', vlan: +(o.vlan ?? 1), native: +(o.native ?? 1), allowed: o.allowed ?? null, stp: 'forwarding', desc: o.desc ?? '' }); }
  get carrier() { return this.parent ? this.parent.carrier && this.up : this.medium === 'lo' ? true : !!this.link?.up; }
  get peer() { return this.link?.other(this) ?? null; }
  send(bytes, meta) { if (this.parent) return this.parent.send(make.tag(bytes, this.vid), meta); if (!this.link?.up) { this.tx.drop++; this.node.net.drop(this.node, 'nolink', `${this.name} has no working cable, so the frame goes nowhere.`, bytes, meta, this); return false; } this.link.send(this, bytes, meta); return true; }
}
export class Node {
  constructor(net, name, o = {}) { Object.assign(this, { net, name, type: o.type, label: o.label ?? '', x: o.at?.[0] ?? 100, y: o.at?.[1] ?? 100, power: o.power !== false, locked: !!o.locked, info: o.info ?? '', ghost: !!o.ghost, ifs: new Map() }); }
  iface(n) { return this.ifs.get(n) ?? null; }
  add(name, o) { const i = new Iface(this, name, o); this.ifs.set(name, i); return i; }
  free() { for (const i of this.ifs.values()) if (!i.link && i.medium === 'eth' && !i.parent) return i; return null; }
  start() {} recv() {} linkChange() {}
  base() { const o = { type: this.type, at: [Math.round(this.x), Math.round(this.y)] }; for (const k of ['label', 'info', 'locked', 'ghost']) if (this[k]) o[k] = this[k]; if (!this.power) o.power = false; return o; }
}
export class Hub extends Node {
  constructor(net, name, o) { super(net, name, o); for (let i = 1; i <= (o.ports ?? 5); i++) this.add('p' + i, { max: 100 }); }
  recv(i, bytes, meta) { if (++meta.hops > 60) return this.net.loop(this, bytes, meta); this.net.say(this, 'A hub does not read addresses. It repeats the frame on every other port.', meta); for (const p of this.ifs.values()) if (p !== i && p.link?.up) this.net.sim.after(1, () => p.send(bytes, { ...meta })); }
  toJSON() { return { ...this.base(), ports: this.ifs.size }; }
}
export class Switch extends Node {
  constructor(net, name, o) {
    super(net, name, o); const N = o.ports ?? 8; if (N) for (let i = 1; i <= N; i++) this.add('p' + i, { max: o.max ?? 1000 }); this.table = new Map(); this.stp = o.stp !== false; this.vlans = { 1: 'default', ...(o.vlans ?? {}) }; this.age = o.age ?? 300; this.statics = o.statics ?? {}; this.cap = o.cap ?? 8192;
    for (const [p, v] of Object.entries(o.access ?? {})) { const i = this.port(p); if (i) { i.mode = 'access'; i.fixed = true; i.vlan = +v; this.vlans[v] ??= 'VLAN' + v; } }
    for (const t of o.trunk ?? []) { const [p, al, nat] = Array.isArray(t) ? t : [t]; const i = this.port(p); if (i) { i.mode = 'trunk'; i.allowed = al ? al.map(Number) : null; i.native = +(nat ?? 1); } }
    this.dai = o.dai ? { on: true, trust: new Set((o.dai.trust ?? []).map(pn)) } : { on: false, trust: new Set() }; this.snoop = o.snoop ? { on: true, trust: new Set((o.snoop.trust ?? []).map(pn)) } : { on: false, trust: new Set() }; this.bind = new Map((o.bind ?? []).map(([a, m, p, v]) => [a, { mac: macOf(m), port: p ? pn(p) : null, vlan: +(v ?? 1), fixed: true }])); this.guard = new Set((o.raguard ?? []).map(pn)); this.sec = {}; for (const [p, s] of Object.entries(o.portsec ?? {})) this.sec[pn(p)] = { max: s.max ?? 1, macs: new Set((s.macs ?? []).map(macOf)), hits: 0 }; for (const p of [...(o.fixed ?? []), ...Object.keys(o.portsec ?? {})]) { const i = this.port(p); if (i) i.fixed = true; }
    for (const p of o.shut ?? []) { const i = this.port(p); if (i) i.up = false; } for (const [p, d] of Object.entries(o.desc ?? {})) { const i = this.port(p); if (i) i.desc = d; } this.mirror = o.mirror ? { from: o.mirror.from.map(pn), to: pn(o.mirror.to) } : null; for (const [m, p] of Object.entries(this.statics)) this.table.set('1|' + macOf(m), { vlan: 1, mac: macOf(m), port: pn(p), t: 0, static: true });
  }
  port(p) { return this.ifs.get(pn(p)) ?? null; }
  entries() { const now = this.net.sim.now; for (const [k, e] of this.table) if (!e.static && now - e.t > this.age * 1e6) this.table.delete(k); return [...this.table.values()].sort((a, b) => a.vlan - b.vlan || cmpPort(a.port, b.port) || (a.mac < b.mac ? -1 : 1)); }
  flush(port) { for (const [k, e] of this.table) if (!e.static && (!port || e.port === port)) this.table.delete(k); }
  carries(p, vlan) { return p.mode === 'trunk' ? !p.allowed || p.allowed.includes(vlan) : p.vlan === vlan; }
  out(p, bytes, vlan, meta) { const b = p.mode === 'trunk' && vlan !== p.native ? make.tag(bytes, vlan) : bytes; p.send(b, { ...meta }); }
  recv(i, raw, meta) {
    const { net } = this; if (++meta.hops > 60) return net.loop(this, raw, meta); if (i.stp === 'blocking') return net.drop(this, 'stp', `${i.name} is blocked, because a second way through the network would make frames run in circles.`, raw, meta, i, true); const e = read.eth(raw); if (!e) return;
    let vlan, bytes = raw; if (e.vlan) { if (i.mode !== 'trunk' && e.vlan !== i.vlan) return net.drop(this, 'vlan', `A frame with the tag ${e.vlan} arrived on ${i.name}, but this is a normal port of VLAN ${i.vlan}.`, raw, meta, i); vlan = e.vlan; bytes = make.untag(raw); } else vlan = i.mode === 'trunk' ? i.native : i.vlan;
    if (!this.carries(i, vlan)) return net.drop(this, 'vlan', `${i.name} does not carry VLAN ${vlan}.`, raw, meta, i);
    const s = this.sec[i.name]; if (s && !s.macs.has(e.src)) { if (s.macs.size < s.max) s.macs.add(e.src); else { s.hits++; i.errdis = 'port security'; net.changed(); return net.drop(this, 'portsec', `Port security: ${e.src} is not allowed on ${i.name}. The switch turned the port off.`, raw, meta, i); } }
    if (e.type === ET.ARP && this.dai.on && !this.dai.trust.has(i.name)) { const a = read.arp(e.body), b = a && this.bind.get(ips(a.sip)); if (a && a.sip && (!b || b.mac !== a.smac || (b.port && b.port !== i.name))) { this.dai.hits = (this.dai.hits ?? 0) + 1; return net.drop(this, 'dai', `ARP inspection: ${a.smac} says that it has ${ips(a.sip)}. The list of the switch says something else, so the frame is dropped.`, raw, meta, i); } }
    if (e.type === ET.IP6 && this.guard.has(i.name)) { const p = read.ip6(e.body); if (p?.next === PR.ICMP6 && p.body[0] === 134) { this.guardHits = (this.guardHits ?? 0) + 1; return net.drop(this, 'raguard', `RA guard: only a router may send Router Advertisements, and ${i.name} is not a port for a router. The frame is dropped.`, raw, meta, i); } }
    if (this.snoop.on && e.type === ET.IP) { const p = read.ip4(e.body), u = p?.proto === PR.UDP && !p.off ? read.udp(p.body) : null; if (u && u.sport === 67) { const d = read.dhcp(u.body); if (!this.snoop.trust.has(i.name)) return net.drop(this, 'snoop', `DHCP snooping: ${i.name} is not a trusted port, so nobody there may hand out addresses.`, raw, meta, i); if (d?.kind === 'ACK' && d.yi) this.bind.set(ips(d.yi), { mac: d.chaddr, port: this.table.get(vlan + '|' + d.chaddr)?.port ?? null, vlan }); } }
    const k = vlan + '|' + e.src; const old = this.table.get(k); if (!isGroup(e.src) && !old?.static) { if (old) { if (old.port !== i.name) { net.say(this, `${e.src} has moved from ${old.port} to ${i.name}. The table is updated.`, meta); old.moves = (old.moves ?? 0) + 1; } old.port = i.name; old.t = net.sim.now; } else if (this.table.size < this.cap) { this.table.set(k, { vlan, mac: e.src, port: i.name, t: net.sim.now }); net.say(this, `New: ${e.src} is on ${i.name}. I write that into my MAC table.`, meta, 'learn'); net.changed('table'); } }
    if (this.mirror && this.mirror.from.includes(i.name)) { const m = this.port(this.mirror.to); if (m) net.sim.after(4, () => m.send(bytes, { ...meta, mirror: true })); } const hit = !isGroup(e.dst) && this.table.get(vlan + '|' + e.dst); if (hit && !hit.static && net.sim.now - hit.t > this.age * 1e6) this.table.delete(vlan + '|' + e.dst); else if (hit) { if (hit.port === i.name) return net.drop(this, 'same', 'The receiver is on the same port as the sender, so there is nothing to do.', raw, meta, i, true); const p = this.ifs.get(hit.port); if (p && this.carries(p, vlan) && p.stp !== 'blocking') { net.say(this, `${e.dst} is in my table, on ${hit.port}. The frame goes only there.`, meta); net.sim.after(6, () => this.out(p, bytes, vlan, meta)); return; } }
    const L = [...this.ifs.values()].filter((p) => p !== i && p.link?.up && p.stp !== 'blocking' && this.carries(p, vlan) && !(this.mirror?.to === p.name) && !(i.isolate && p.isolate)); net.say(this, e.dst === BCAST ? `This is for everybody (broadcast). It goes out of every other port${Object.keys(this.vlans).length > 1 ? ` of VLAN ${vlan}` : ''}.` : isGroup(e.dst) ? 'This is for a group (multicast). It goes out of every other port.' : `I do not know ${e.dst} yet. The frame goes out of every other port (flooding).`, meta); for (const p of L) net.sim.after(6, () => this.out(p, bytes, vlan, meta));
  }
  linkChange(i) { if (!i.link?.up) this.flush(i.name); }
  swJSON() { const o = { ports: [...this.ifs.values()].filter((i) => /^p\d+$/.test(i.name)).length, vlans: { ...this.vlans } }; const P = [...this.ifs.values()].filter((i) => !i.sta); const acc = P.filter((i) => i.mode === 'access' && i.vlan !== 1), tr = P.filter((i) => i.mode === 'trunk'); if (acc.length) o.access = Object.fromEntries(acc.map((i) => [i.name, i.vlan])); if (tr.length) o.trunk = tr.map((i) => [i.name, i.allowed, i.native]); const sh = P.filter((i) => !i.up); if (sh.length) o.shut = sh.map((i) => i.name); if (!this.stp) o.stp = false; if (this.dai.on) o.dai = { trust: [...this.dai.trust] }; if (this.snoop.on) o.snoop = { trust: [...this.snoop.trust] }; const fx = P.filter((i) => i.fixed && i.mode === 'access' && i.vlan === 1); if (fx.length) o.fixed = fx.map((i) => i.name); if (this.guard.size) o.raguard = [...this.guard]; if (this.bind.size) o.bind = [...this.bind].map(([a, b]) => [a, b.mac, b.port, b.vlan]); if (Object.keys(this.sec).length) o.portsec = Object.fromEntries(Object.entries(this.sec).map(([p, s]) => [p, { max: s.max, macs: [...s.macs] }])); if (this.mirror) o.mirror = this.mirror; const de = P.filter((i) => i.desc); if (de.length) o.desc = Object.fromEntries(de.map((i) => [i.name, i.desc])); if (P.some((i) => i.max !== 1000 && i.max !== 100000)) o.max = P[0].max; return o; }
  toJSON() { return { ...this.base(), ...this.swJSON() }; }
}
export const pn = (p) => (/^\d+$/.test(String(p)) ? 'p' + p : String(p)); export const cmpPort = (a, b) => (+a.replace(/\D/g, '') || 0) - (+b.replace(/\D/g, '') || 0) || (a < b ? -1 : a > b ? 1 : 0);
// An access point is a switch whose other ports are radio stations. Each network (SSID) can be its own VLAN.
export const WSEC = { open: 'Open', wep: 'WEP', wpa: 'WPA (TKIP)', wpa2: 'WPA2', wpa3: 'WPA3', 'wpa2/wpa3': 'WPA2/WPA3', owe: 'OWE' };
export class AP extends Switch {
  constructor(net, name, o) { super(net, name, { ...o, ports: 0 }); const e = this.add('eth0', { max: 1000 }); if (o.vlans || (o.ssids ?? []).some((s) => s.vlan)) { e.mode = 'trunk'; } this.ssids = (o.ssids ?? [{ ssid: 'network', sec: 'wpa2', pass: 'password' }]).map((s) => ({ sec: 'wpa2', chan: o.chan ?? 6, band: (s.chan ?? o.chan ?? 6) > 14 ? 5 : 2.4, width: 20, wps: false, ...s })); this.ssids.forEach((s, i) => { s.bssid = macOf(s.bssid) ?? net.newMac(this, 'radio' + i); }); this.tx = o.tx ?? 20; this.rogue = !!o.rogue; }
  linkChange(i) { super.linkChange(i); }
  toJSON() { const s = this.swJSON(); delete s.ports; return { ...this.base(), ...s, ssids: this.ssids.map((x) => ({ ...x })), tx: this.tx, ...(this.rogue ? { rogue: true } : {}) }; }
}
export const signal = (ap, node, band = 2.4) => { const m = Math.max(1, Math.hypot(ap.x - node.x, ap.y - node.y) / 14); return Math.round(ap.tx - (band === 5 ? 47 : 40) - 30 * Math.log10(m)); }; // 14 points in the picture are one metre
export const wifiRate = (dbm, width = 20) => { const T = [[-55, 8], [-62, 6], [-67, 4.5], [-72, 3], [-78, 1.5], [-85, 0.6]]; const k = T.find(([d]) => dbm >= d)?.[1] ?? 0; return k * 18 * (width / 20); };
