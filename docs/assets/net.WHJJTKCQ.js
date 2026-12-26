import {
  BCAST,
  ET,
  FL,
  PR,
  ZERO,
  bcastOf,
  cat,
  cidr,
  cidr6,
  eui64,
  flags,
  fromPcap,
  g16,
  g32,
  hex,
  ip,
  ip6,
  ips,
  isGroup,
  isV6,
  mac,
  make,
  mask,
  maskLen,
  mcast6mac,
  net6,
  netOf,
  read,
  scope6,
  solicited,
  sum,
  text,
  toPcap,
  u16,
  u32,
  utf,
  within,
  within6
} from "./chunk.XJ7YJE2J.js";
import {
  APPS
} from "./chunk.NLTW3Z5R.js";
import {
  anim,
  calm,
  clamp,
  clear,
  drag,
  h,
  line,
  linuxFor,
  play,
  s,
  small,
  termApp
} from "./chunk.J4QVILYA.js";
import "./chunk.4JNDEQTB.js";
import {
  Interrupt,
  Usage,
  cmds,
  opts
} from "./chunk.2IBW3SJL.js";
import "./chunk.AS3VMXOQ.js";

// src/kits/net/sim.js
var Sim = class {
  constructor(seed = 7) {
    this.now = 0;
    this.h = [];
    this.n = 0;
    this.live = 0;
    let a = seed >>> 0;
    this.rnd = () => {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  at(t, fn, bg = false) {
    const e = { t: Math.max(t, this.now), n: this.n++, fn, bg };
    const h2 = this.h;
    let i = h2.length;
    h2.push(e);
    if (!bg) this.live++;
    while (i) {
      const p = i - 1 >> 1;
      if (less(h2[p], e)) break;
      h2[i] = h2[p];
      i = p;
    }
    h2[i] = e;
    return e;
  }
  // bg: a background job such as ageing. It does not count as "something is going on"
  after(us, fn, bg) {
    return this.at(this.now + us, fn, bg);
  }
  cancel(e) {
    if (e && !e.dead) {
      e.dead = true;
      if (!e.bg) this.live--;
    }
  }
  peek() {
    while (this.h[0]?.dead) this.pop();
    return this.h[0]?.t;
  }
  pop() {
    const h2 = this.h, top = h2[0], x = h2.pop();
    if (h2.length) {
      let i = 0;
      for (; ; ) {
        let c = 2 * i + 1;
        if (c >= h2.length) break;
        if (c + 1 < h2.length && less(h2[c + 1], h2[c])) c++;
        if (less(x, h2[c])) break;
        h2[i] = h2[c];
        i = c;
      }
      h2[i] = x;
    }
    return top;
  }
  step() {
    if (this.peek() === void 0) return false;
    const e = this.pop();
    this.now = e.t;
    e.dead = true;
    if (!e.bg) this.live--;
    e.fn();
    return true;
  }
  run(until2 = Infinity, budget = 2e5, stop) {
    let n = 0;
    for (; ; ) {
      if (stop?.()) return n;
      const t = this.peek();
      if (t === void 0 || t > until2) {
        if (until2 !== Infinity) this.now = Math.max(this.now, until2);
        return n;
      }
      if (n >= budget) return n;
      if (until2 === Infinity && !this.live) return n;
      this.step();
      n++;
    }
  }
};
var less = (a, b) => a.t < b.t || a.t === b.t && a.n < b.n;
var CABLES = { "5": { name: "Cat 5", max: 100, len: 100 }, "5e": { name: "Cat 5e", max: 1e3, len: 100 }, "6": { name: "Cat 6", max: 1e4, len: 55, slow: 1e3 }, "6a": { name: "Cat 6A", max: 1e4, len: 100 }, fibre: { name: "Fibre", max: 1e5, len: 1e4 } };
var Link = class {
  constructor(net, a, b, o = {}) {
    Object.assign(this, { net, a, b, cat: String(o.cat ?? "6"), len: +(o.len ?? 5), fault: o.fault ?? null, loss: +(o.loss ?? 0), wifi: !!o.wifi, rate: o.rate, dbm: o.dbm, wan: o.wan ? +o.wan : 0 });
    this.busy = [0, 0];
    this.id = net.linkSeq++;
    a.link = b.link = this;
  }
  other(i) {
    return i === this.a ? this.b : this.a;
  }
  get up() {
    const { a, b } = this;
    if (!a.up || !b.up || !a.node.power || !b.node.power || a.errdis || b.errdis) return false;
    if (this.wifi) return true;
    if (this.fault === "cut") return false;
    const c = CABLES[this.cat] ?? CABLES["6"];
    return this.len <= (this.cat === "fibre" ? c.len : 130);
  }
  get speed() {
    if (this.wifi) return this.rate ?? 300;
    const c = CABLES[this.cat] ?? CABLES["6"];
    let s2 = Math.min(c.max, this.a.max, this.b.max);
    if (this.len > c.len && c.slow) s2 = Math.min(s2, c.slow);
    if (this.fault === "pair") s2 = Math.min(s2, 100);
    if (this.a.force) s2 = Math.min(s2, this.a.force);
    if (this.b.force) s2 = Math.min(s2, this.b.force);
    return s2;
  }
  // two of the four pairs are enough for 100 Mbit/s
  get noisy() {
    return !this.wifi && this.len > (CABLES[this.cat] ?? CABLES["6"]).len;
  }
  get mismatch() {
    return !this.wifi && this.a.duplex !== this.b.duplex;
  }
  get drop() {
    return this.loss + (this.mismatch ? 0.12 : 0) + (this.fault === "noisy" ? 0.14 : 0) + (this.noisy ? 0.15 : 0);
  }
  send(from, bytes, meta) {
    const { net } = this, sim = net.sim, to = this.other(from), dir = from === this.a ? 0 : 1;
    const wire = make.pad(bytes);
    from.tx.p++;
    from.tx.b += wire.length;
    const t0 = Math.max(sim.now, this.busy[dir]);
    if (net.flights.size > 400 || t0 - sim.now > 2e5) {
      net.drop(from.node, "congestion", "The cable is full. There are more frames than it can carry.", bytes, meta);
      return;
    }
    const ser = (wire.length + 20) * 8 / this.speed;
    let prop = this.len * 5e-3 + (this.wan || 0) + (this.wifi ? 500 + sim.rnd() * 1800 : 0);
    this.busy[dir] = t0 + ser;
    const lost = !this.quiet && this.drop > 0 && sim.rnd() < this.drop;
    const f = { no: ++net.no, t: t0, t1: t0 + ser + prop, from, to, link: this, bytes, wire, uid: meta.uid, lost };
    net.flights.add(f);
    net.log.push(f);
    if (net.log.length > net.keep) net.log.splice(0, 500);
    for (const c of from.taps) c("out", t0, bytes, f);
    net.emit("tx", f);
    sim.at(f.t1, () => {
      net.flights.delete(f);
      if (this.gone || !this.up) {
        f.lost = true;
        net.emit("lost", f);
        return;
      }
      if (lost) {
        to.rx.err++;
        net.emit("lost", f);
        net.drop(to.node, "crc", "The frame arrived damaged. Its checksum is wrong, so the card throws it away.", bytes, meta, to);
        return;
      }
      to.rx.p++;
      to.rx.b += wire.length;
      for (const c of to.taps) c("in", sim.now, wire, f);
      net.emit("rx", f);
      to.node.recv(to, wire, meta);
    });
  }
};
var Iface = class {
  constructor(node, name, o = {}) {
    Object.assign(this, { node, name, mac: mac(o.mac) ?? node.net.newMac(node, name), up: o.up !== false, link: null, mtu: +(o.mtu ?? 1500), max: +(o.max ?? 1e3), force: o.force ? +o.force : 0, duplex: o.duplex ?? "full", medium: o.medium ?? "eth", addrs: [], addrs6: [], taps: /* @__PURE__ */ new Set(), rx: { p: 0, b: 0, err: 0, drop: 0 }, tx: { p: 0, b: 0, err: 0, drop: 0 }, parent: null, vid: 0, mode: o.mode ?? "access", vlan: +(o.vlan ?? 1), native: +(o.native ?? 1), allowed: o.allowed ?? null, stp: "forwarding", desc: o.desc ?? "" });
  }
  get carrier() {
    return this.parent ? this.parent.carrier && this.up : this.medium === "lo" ? true : !!this.link?.up;
  }
  get peer() {
    return this.link?.other(this) ?? null;
  }
  send(bytes, meta) {
    if (this.parent) return this.parent.send(make.tag(bytes, this.vid), meta);
    if (!this.link?.up) {
      this.tx.drop++;
      this.node.net.drop(this.node, "nolink", `${this.name} has no working cable, so the frame goes nowhere.`, bytes, meta, this);
      return false;
    }
    this.link.send(this, bytes, meta);
    return true;
  }
};
var Node = class {
  constructor(net, name, o = {}) {
    Object.assign(this, { net, name, type: o.type, label: o.label ?? "", x: o.at?.[0] ?? 100, y: o.at?.[1] ?? 100, power: o.power !== false, locked: !!o.locked, info: o.info ?? "", ifs: /* @__PURE__ */ new Map() });
  }
  iface(n) {
    return this.ifs.get(n) ?? null;
  }
  add(name, o) {
    const i = new Iface(this, name, o);
    this.ifs.set(name, i);
    return i;
  }
  free() {
    for (const i of this.ifs.values()) if (!i.link && i.medium === "eth" && !i.parent) return i;
    return null;
  }
  start() {
  }
  recv() {
  }
  linkChange() {
  }
  base() {
    const o = { type: this.type, at: [Math.round(this.x), Math.round(this.y)] };
    for (const k of ["label", "info", "locked"]) if (this[k]) o[k] = this[k];
    if (!this.power) o.power = false;
    return o;
  }
};
var Hub = class extends Node {
  constructor(net, name, o) {
    super(net, name, o);
    for (let i = 1; i <= (o.ports ?? 5); i++) this.add("p" + i, { max: 100 });
  }
  recv(i, bytes, meta) {
    if (++meta.hops > 60) return this.net.loop(this, bytes, meta);
    this.net.say(this, "A hub does not read addresses. It repeats the frame on every other port.", meta);
    for (const p of this.ifs.values()) if (p !== i && p.link?.up) this.net.sim.after(1, () => p.send(bytes, { ...meta }));
  }
  toJSON() {
    return { ...this.base(), ports: this.ifs.size };
  }
};
var Switch = class extends Node {
  constructor(net, name, o) {
    super(net, name, o);
    const N3 = o.ports ?? 8;
    if (N3) for (let i = 1; i <= N3; i++) this.add("p" + i, { max: o.max ?? 1e3 });
    this.table = /* @__PURE__ */ new Map();
    this.stp = o.stp !== false;
    this.vlans = { 1: "default", ...o.vlans ?? {} };
    this.age = o.age ?? 300;
    this.statics = o.statics ?? {};
    this.cap = o.cap ?? 8192;
    for (const [p, v] of Object.entries(o.access ?? {})) {
      const i = this.port(p);
      if (i) {
        i.mode = "access";
        i.vlan = +v;
        this.vlans[v] ??= "VLAN" + v;
      }
    }
    for (const t of o.trunk ?? []) {
      const [p, al, nat] = Array.isArray(t) ? t : [t];
      const i = this.port(p);
      if (i) {
        i.mode = "trunk";
        i.allowed = al ? al.map(Number) : null;
        i.native = +(nat ?? 1);
      }
    }
    this.dai = o.dai ? { on: true, trust: new Set((o.dai.trust ?? []).map(pn)) } : { on: false, trust: /* @__PURE__ */ new Set() };
    this.snoop = o.snoop ? { on: true, trust: new Set((o.snoop.trust ?? []).map(pn)) } : { on: false, trust: /* @__PURE__ */ new Set() };
    this.bind = new Map((o.bind ?? []).map(([a, m, p, v]) => [a, { mac: mac(m), port: p ? pn(p) : null, vlan: +(v ?? 1) }]));
    this.sec = {};
    for (const [p, s2] of Object.entries(o.portsec ?? {})) this.sec[pn(p)] = { max: s2.max ?? 1, macs: new Set((s2.macs ?? []).map(mac)), hits: 0 };
    for (const p of o.shut ?? []) {
      const i = this.port(p);
      if (i) i.up = false;
    }
    for (const [p, d] of Object.entries(o.desc ?? {})) {
      const i = this.port(p);
      if (i) i.desc = d;
    }
    this.mirror = o.mirror ? { from: o.mirror.from.map(pn), to: pn(o.mirror.to) } : null;
    for (const [m, p] of Object.entries(this.statics)) this.table.set("1|" + mac(m), { vlan: 1, mac: mac(m), port: pn(p), t: 0, static: true });
  }
  port(p) {
    return this.ifs.get(pn(p)) ?? null;
  }
  entries() {
    const now = this.net.sim.now;
    for (const [k, e] of this.table) if (!e.static && now - e.t > this.age * 1e6) this.table.delete(k);
    return [...this.table.values()].sort((a, b) => a.vlan - b.vlan || cmpPort(a.port, b.port) || (a.mac < b.mac ? -1 : 1));
  }
  flush(port) {
    for (const [k, e] of this.table) if (!e.static && (!port || e.port === port)) this.table.delete(k);
  }
  carries(p, vlan) {
    return p.mode === "trunk" ? !p.allowed || p.allowed.includes(vlan) : p.vlan === vlan;
  }
  out(p, bytes, vlan, meta) {
    const b = p.mode === "trunk" && vlan !== p.native ? make.tag(bytes, vlan) : bytes;
    p.send(b, { ...meta });
  }
  recv(i, raw, meta) {
    const { net } = this;
    if (++meta.hops > 60) return net.loop(this, raw, meta);
    if (i.stp === "blocking") return net.drop(this, "stp", `${i.name} is blocked, because a second way through the network would make frames run in circles.`, raw, meta, i, true);
    const e = read.eth(raw);
    if (!e) return;
    let vlan, bytes = raw;
    if (e.vlan) {
      if (i.mode !== "trunk" && e.vlan !== i.vlan) return net.drop(this, "vlan", `A frame with the tag ${e.vlan} arrived on ${i.name}, but this is a normal port of VLAN ${i.vlan}.`, raw, meta, i);
      vlan = e.vlan;
      bytes = make.untag(raw);
    } else vlan = i.mode === "trunk" ? i.native : i.vlan;
    if (!this.carries(i, vlan)) return net.drop(this, "vlan", `${i.name} does not carry VLAN ${vlan}.`, raw, meta, i);
    const s2 = this.sec[i.name];
    if (s2 && !s2.macs.has(e.src)) {
      if (s2.macs.size < s2.max) s2.macs.add(e.src);
      else {
        s2.hits++;
        i.errdis = "port security";
        net.changed();
        return net.drop(this, "portsec", `Port security: ${e.src} is not allowed on ${i.name}. The switch turned the port off.`, raw, meta, i);
      }
    }
    if (e.type === ET.ARP && this.dai.on && !this.dai.trust.has(i.name)) {
      const a = read.arp(e.body), b = a && this.bind.get(ips(a.sip));
      if (a && a.sip && (!b || b.mac !== a.smac || b.port && b.port !== i.name)) {
        this.dai.hits = (this.dai.hits ?? 0) + 1;
        return net.drop(this, "dai", `ARP inspection: ${a.smac} says that it has ${ips(a.sip)}. The list of the switch says something else, so the frame is dropped.`, raw, meta, i);
      }
    }
    if (this.snoop.on && e.type === ET.IP) {
      const p = read.ip4(e.body), u = p?.proto === PR.UDP && !p.off ? read.udp(p.body) : null;
      if (u && u.sport === 67) {
        const d = read.dhcp(u.body);
        if (!this.snoop.trust.has(i.name)) return net.drop(this, "snoop", `DHCP snooping: ${i.name} is not a trusted port, so nobody there may hand out addresses.`, raw, meta, i);
        if (d?.kind === "ACK" && d.yi) this.bind.set(ips(d.yi), { mac: d.chaddr, port: this.table.get(vlan + "|" + d.chaddr)?.port ?? null, vlan });
      }
    }
    const k = vlan + "|" + e.src;
    const old = this.table.get(k);
    if (!isGroup(e.src) && !old?.static) {
      if (old) {
        if (old.port !== i.name) {
          net.say(this, `${e.src} has moved from ${old.port} to ${i.name}. The table is updated.`, meta);
          old.moves = (old.moves ?? 0) + 1;
        }
        old.port = i.name;
        old.t = net.sim.now;
      } else if (this.table.size < this.cap) {
        this.table.set(k, { vlan, mac: e.src, port: i.name, t: net.sim.now });
        net.say(this, `New: ${e.src} is on ${i.name}. I write that into my MAC table.`, meta, "learn");
        net.changed("table");
      }
    }
    if (this.mirror && this.mirror.from.includes(i.name)) {
      const m = this.port(this.mirror.to);
      if (m) net.sim.after(4, () => m.send(bytes, { ...meta, mirror: true }));
    }
    const hit = !isGroup(e.dst) && this.table.get(vlan + "|" + e.dst);
    if (hit && !hit.static && net.sim.now - hit.t > this.age * 1e6) this.table.delete(vlan + "|" + e.dst);
    else if (hit) {
      if (hit.port === i.name) return net.drop(this, "same", "The receiver is on the same port as the sender, so there is nothing to do.", raw, meta, i, true);
      const p = this.ifs.get(hit.port);
      if (p && this.carries(p, vlan) && p.stp !== "blocking") {
        net.say(this, `${e.dst} is in my table, on ${hit.port}. The frame goes only there.`, meta);
        net.sim.after(6, () => this.out(p, bytes, vlan, meta));
        return;
      }
    }
    const L = [...this.ifs.values()].filter((p) => p !== i && p.link?.up && p.stp !== "blocking" && this.carries(p, vlan) && !(this.mirror?.to === p.name) && !(i.isolate && p.isolate));
    net.say(this, e.dst === BCAST ? `This is for everybody (broadcast). It goes out of every other port${Object.keys(this.vlans).length > 1 ? ` of VLAN ${vlan}` : ""}.` : isGroup(e.dst) ? "This is for a group (multicast). It goes out of every other port." : `I do not know ${e.dst} yet. The frame goes out of every other port (flooding).`, meta);
    for (const p of L) net.sim.after(6, () => this.out(p, bytes, vlan, meta));
  }
  linkChange(i) {
    if (!i.link?.up) this.flush(i.name);
  }
  swJSON() {
    const o = { ports: [...this.ifs.values()].filter((i) => /^p\d+$/.test(i.name)).length, vlans: { ...this.vlans } };
    const P3 = [...this.ifs.values()].filter((i) => !i.sta);
    const acc = P3.filter((i) => i.mode === "access" && i.vlan !== 1), tr = P3.filter((i) => i.mode === "trunk");
    if (acc.length) o.access = Object.fromEntries(acc.map((i) => [i.name, i.vlan]));
    if (tr.length) o.trunk = tr.map((i) => [i.name, i.allowed, i.native]);
    const sh = P3.filter((i) => !i.up);
    if (sh.length) o.shut = sh.map((i) => i.name);
    if (!this.stp) o.stp = false;
    if (this.dai.on) o.dai = { trust: [...this.dai.trust] };
    if (this.snoop.on) o.snoop = { trust: [...this.snoop.trust] };
    if (this.bind.size) o.bind = [...this.bind].map(([a, b]) => [a, b.mac, b.port, b.vlan]);
    if (Object.keys(this.sec).length) o.portsec = Object.fromEntries(Object.entries(this.sec).map(([p, s2]) => [p, { max: s2.max, macs: [...s2.macs] }]));
    if (this.mirror) o.mirror = this.mirror;
    const de = P3.filter((i) => i.desc);
    if (de.length) o.desc = Object.fromEntries(de.map((i) => [i.name, i.desc]));
    if (P3.some((i) => i.max !== 1e3 && i.max !== 1e5)) o.max = P3[0].max;
    return o;
  }
  toJSON() {
    return { ...this.base(), ...this.swJSON() };
  }
};
var pn = (p) => /^\d+$/.test(String(p)) ? "p" + p : String(p);
var cmpPort = (a, b) => (+a.replace(/\D/g, "") || 0) - (+b.replace(/\D/g, "") || 0) || (a < b ? -1 : a > b ? 1 : 0);
var WSEC = { open: "Open", wep: "WEP", wpa: "WPA (TKIP)", wpa2: "WPA2", wpa3: "WPA3", "wpa2/wpa3": "WPA2/WPA3", owe: "OWE" };
var AP = class extends Switch {
  constructor(net, name, o) {
    super(net, name, { ...o, ports: 0 });
    const e = this.add("eth0", { max: 1e3 });
    if (o.vlans || (o.ssids ?? []).some((s2) => s2.vlan)) {
      e.mode = "trunk";
    }
    this.ssids = (o.ssids ?? [{ ssid: "network", sec: "wpa2", pass: "password" }]).map((s2) => ({ sec: "wpa2", chan: o.chan ?? 6, band: (s2.chan ?? o.chan ?? 6) > 14 ? 5 : 2.4, width: 20, wps: false, ...s2 }));
    this.ssids.forEach((s2, i) => {
      s2.bssid = mac(s2.bssid) ?? net.newMac(this, "radio" + i);
    });
    this.tx = o.tx ?? 20;
    this.rogue = !!o.rogue;
  }
  linkChange(i) {
    super.linkChange(i);
  }
  toJSON() {
    const s2 = this.swJSON();
    delete s2.ports;
    return { ...this.base(), ...s2, ssids: this.ssids.map((x) => ({ ...x })), tx: this.tx, ...this.rogue ? { rogue: true } : {} };
  }
};
var signal = (ap, node, band = 2.4) => {
  const m = Math.max(1, Math.hypot(ap.x - node.x, ap.y - node.y) / 14);
  return Math.round(ap.tx - (band === 5 ? 47 : 40) - 30 * Math.log10(m));
};
var wifiRate = (dbm, width = 20) => {
  const T = [[-55, 8], [-62, 6], [-67, 4.5], [-72, 3], [-78, 1.5], [-85, 0.6]];
  const k = T.find(([d]) => dbm >= d)?.[1] ?? 0;
  return k * 18 * (width / 20);
};

// src/kits/net/tcp.js
var { FIN, SYN, RST, PSH, ACK } = FL;
var m32 = (n) => n >>> 0;
var lt = (a, b) => (a - b | 0) < 0;
var le = (a, b) => (a - b | 0) <= 0;
var MSL = 3e7;
var Tcp = class {
  constructor(host) {
    this.h = host;
    this.conns = /* @__PURE__ */ new Map();
    this.ports = /* @__PURE__ */ new Map();
  }
  get sim() {
    return this.h.net.sim;
  }
  listen(port, fn, o = {}) {
    if (this.ports.has(port)) return null;
    const l = { port, fn, addr: o.addr ?? null, name: o.name ?? "", pid: o.pid, backlog: 128, close: () => this.ports.delete(port) };
    this.ports.set(port, l);
    return l;
  }
  connect(ip2, port, cb = {}, o = {}) {
    const { h: h2 } = this;
    const r = h2.mine(ip2) ? null : h2.route(ip2);
    if (!h2.mine(ip2) && !r) {
      cb.error?.("ENETUNREACH", {});
      return null;
    }
    const c = new Conn(this, { lip: o.src ?? (h2.mine(ip2) ? ip2 : h2.srcFor(ip2, r)), lport: o.sport ?? h2.port(), rip: ip2, rport: port, cb, name: o.name, pid: o.pid });
    if (c.lip == null) {
      cb.error?.("ENETUNREACH", {});
      return null;
    }
    this.conns.set(c.key, c);
    c.state = "SYN_SENT";
    h2.net.say(h2, `TCP: I start a connection to port ${port}. First step of the handshake: SYN.`, { uid: c.uid });
    c.xmit(SYN);
    return c;
  }
  recheck() {
    for (const c of [...this.conns.values()]) if (!this.h.mine(c.lip) && c.state !== "TIME_WAIT") c.fail("ENETDOWN");
  }
  input(p, t, meta, raw, i) {
    const k = [p.dst, t.dport, p.src, t.sport].join();
    const c = this.conns.get(k);
    if (c) return c.input(t, meta);
    const l = this.ports.get(t.dport);
    const { h: h2 } = this;
    if (l && (l.addr == null || l.addr === p.dst) && (t.flags & (SYN | ACK | RST)) === SYN) {
      const n = new Conn(this, { lip: p.dst, lport: t.dport, rip: p.src, rport: t.sport, cb: {}, name: l.name, pid: l.pid, listener: l });
      this.conns.set(k, n);
      n.irs = t.seq;
      n.rcv = m32(t.seq + 1);
      n.wnd = t.win;
      if (t.opts.mss) n.mss = Math.min(n.mss, t.opts.mss);
      n.wscale = t.opts.wscale !== void 0;
      n.state = "SYN_RCVD";
      h2.net.say(h2, `TCP: a SYN for port ${t.dport}, and a program is waiting there. I answer with SYN and ACK.`, meta);
      n.uid = meta.uid;
      n.xmit(SYN | ACK);
      return;
    }
    if (t.flags & RST) return;
    if (t.flags & SYN && !l) h2.net.drop(h2, "refused", `No program waits on TCP port ${t.dport}. I answer with RST: connection refused.`, raw, meta, i);
    const a = t.flags & ACK;
    h2.send({ src: p.dst, dst: p.src, proto: PR.TCP, ttl: h2.ttl, df: !isV6(p.src) }, make.tcp({ src: p.dst, dst: p.src, sport: t.dport, dport: t.sport, seq: a ? t.ack : 0, ack: a ? 0 : m32(t.seq + t.body.length + (t.flags & SYN ? 1 : 0) + (t.flags & FIN ? 1 : 0)), flags: a ? RST : RST | ACK, win: 0 }), { quiet: true });
  }
  error(E) {
    const n = E.inner;
    for (const c of this.conns.values()) if (c.lport === n.sport && c.rport === n.dport && c.rip === n.dst) {
      c.soft = E;
      if (c.state === "SYN_SENT" && E.type === 3 && E.code !== 4) c.fail(E.local || E.code === 1 ? "EHOSTUNREACH" : E.code === 0 ? "ENETUNREACH" : E.code === 3 ? "ECONNREFUSED" : "EHOSTUNREACH");
      else if (E.type === 3 && E.code === 4 && E.mtu) {
        c.mss = Math.min(c.mss, E.mtu - 40);
        c.resend(true);
      }
      return;
    }
  }
  list() {
    return [...this.conns.values()];
  }
};
var Conn = class {
  constructor(T, o) {
    Object.assign(this, { T, h: T.h, state: "CLOSED", cb: {}, uid: T.h.net.uid(), ...o });
    const i = this.h.mine(this.lip);
    this.mss = Math.max(88, (i?.mtu ?? 1500) - (isV6(this.lip) ? 60 : 40));
    this.iss = m32(Math.floor(T.sim.rnd() * 4294967296));
    this.una = this.iss;
    this.nxt = this.iss;
    this.rcv = 0;
    this.wnd = 64240;
    this.cwnd = 10;
    this.buf = new Uint8Array(0);
    this.q = [];
    this.ooo = /* @__PURE__ */ new Map();
    this.rto = 1e6;
    this.tries = 0;
    this.finAt = null;
    this.got = 0;
    this.sent = 0;
    this.retr = 0;
    this.born = T.sim.now;
    this.dups = 0;
  }
  get key() {
    return [this.lip, this.lport, this.rip, this.rport].join();
  }
  set(s2) {
    this.state = s2;
    this.h.net.changed("tcp");
  }
  // send one segment. Data and flags that use up sequence numbers are kept until they are acknowledged
  xmit(f, data2 = new Uint8Array(0), { again } = {}) {
    const seq = again ? again.seq : this.nxt;
    const len = data2.length + (f & SYN ? 1 : 0) + (f & FIN ? 1 : 0);
    if (len && !again) {
      this.q.push({ seq, f, data: data2, len, t: this.T.sim.now });
      this.nxt = m32(this.nxt + len);
      this.sent += data2.length;
      if (!this.timer) this.arm();
    }
    this.acked = true;
    const r = this.h.send({ src: this.lip, dst: this.rip, proto: PR.TCP, df: !isV6(this.rip), ttl: this.h.ttl }, make.tcp({ src: this.lip, dst: this.rip, sport: this.lport, dport: this.rport, seq, ack: f & ACK ? this.rcv : 0, flags: f, win: f & SYN ? 64240 : this.wscale ? 502 : 64240, opts: f & SYN ? make.synOpts(this.mss) : [] }, data2), { uid: this.first ? void 0 : this.uid, quiet: !(f & SYN) });
    this.first = true;
    if (r && this.state === "SYN_SENT") this.T.sim.after(1, () => this.fail(r));
  }
  arm() {
    this.T.sim.cancel(this.timer);
    this.timer = this.q.length ? this.T.sim.after(this.rto, () => this.expire()) : null;
  }
  expire() {
    this.timer = null;
    if (!this.q.length || this.state === "CLOSED") return;
    const max = this.state === "SYN_SENT" ? 6 : this.state === "SYN_RCVD" ? 5 : 10;
    if (++this.tries > max) return this.fail("ETIMEDOUT");
    this.rto = Math.min(this.rto * 2, 12e7);
    this.cwnd = 1;
    this.resend();
  }
  resend(all) {
    const s2 = this.q[0];
    if (!s2) return;
    s2.again = true;
    this.retr++;
    this.h.net.say(this.h, `TCP: no acknowledgement for sequence number ${m32(s2.seq - this.iss)}. I send it again.`, {}, "warn");
    if (s2.data.length > this.mss) {
      const rest2 = s2.data.subarray(this.mss);
      const b = { seq: m32(s2.seq + this.mss), f: s2.f, data: rest2, len: s2.len - this.mss, t: s2.t, again: true };
      s2.data = s2.data.subarray(0, this.mss);
      s2.f &= ~FIN;
      s2.len = this.mss;
      this.q.splice(1, 0, b);
    }
    this.xmit(s2.f, s2.data, { again: s2 });
    if (all) for (const x of this.q.slice(1)) this.xmit(x.f, x.data, { again: x });
    this.arm();
  }
  write(d) {
    if (!["ESTABLISHED", "CLOSE_WAIT", "SYN_SENT", "SYN_RCVD"].includes(this.state) || this.finAt) return false;
    this.buf = cat(this.buf, typeof d === "string" ? utf(d) : d);
    this.pump();
    return true;
  }
  end() {
    if (this.finAt || ["CLOSED", "TIME_WAIT", "LAST_ACK"].includes(this.state)) return;
    if (this.state === "SYN_SENT") return this.drop();
    this.finAt = true;
    this.pump();
  }
  pump() {
    if (!["ESTABLISHED", "CLOSE_WAIT", "FIN_WAIT_1"].includes(this.state)) return;
    while (this.buf.length && m32(this.nxt - this.una) < Math.min(this.wnd, this.cwnd * this.mss)) {
      const n = Math.min(this.mss, this.buf.length);
      const d = this.buf.slice(0, n);
      this.buf = this.buf.slice(n);
      this.xmit(ACK | (this.buf.length ? 0 : PSH), d);
    }
    if (this.finAt === true && !this.buf.length) {
      this.finAt = "sent";
      this.set(this.state === "CLOSE_WAIT" ? "LAST_ACK" : "FIN_WAIT_1");
      this.xmit(FIN | ACK);
    }
  }
  drop() {
    this.T.sim.cancel(this.timer);
    this.T.sim.cancel(this.tw);
    this.T.conns.delete(this.key);
    this.state = "CLOSED";
    this.h.net.changed("tcp");
  }
  fail(why) {
    if (this.state === "CLOSED") return;
    const s2 = this.state;
    this.drop();
    this.h.net.say(this.h, `TCP: the connection has failed (${why}).`, {}, "bad");
    this.cb.error?.(why, { state: s2, soft: this.soft });
  }
  abort() {
    if (this.state === "CLOSED") return;
    this.xmit(RST | ACK);
    this.drop();
  }
  input(t, meta) {
    const S = this.state, sim = this.T.sim;
    this.acked = false;
    const { h: h2 } = this;
    if (S === "SYN_SENT") {
      if (t.flags & ACK && t.ack !== this.nxt) return;
      if (t.flags & RST) {
        if (t.flags & ACK) this.fail("ECONNREFUSED");
        return;
      }
      if (t.flags & SYN && t.flags & ACK) {
        this.irs = t.seq;
        this.rcv = m32(t.seq + 1);
        this.una = t.ack;
        this.wnd = t.win;
        if (t.opts.mss) this.mss = Math.min(this.mss, t.opts.mss);
        this.wscale = t.opts.wscale !== void 0;
        this.rtt(this.q[0]);
        this.q = [];
        this.arm();
        this.set("ESTABLISHED");
        h2.net.say(h2, "TCP: SYN and ACK have arrived. I answer with ACK, and the connection is open.", meta, "good");
        this.cb.open?.(this);
        if (!this.acked) this.xmit(ACK);
        this.pump();
      }
      return;
    }
    if (S === "TIME_WAIT") {
      if (t.flags & FIN) this.xmit(ACK);
      return;
    }
    const len = t.body.length + (t.flags & SYN ? 1 : 0) + (t.flags & FIN ? 1 : 0);
    if (t.flags & RST) {
      if (t.seq === this.rcv || lt(this.rcv, t.seq)) {
        this.drop();
        h2.net.say(h2, "TCP: the other side cut the connection with RST.", meta, "bad");
        this.cb.error?.("ECONNRESET", { state: S });
      }
      return;
    }
    if (t.flags & SYN) {
      if (S === "SYN_RCVD") this.resend();
      else this.xmit(ACK);
      return;
    }
    t.win *= this.wscale ? 128 : 1;
    if (t.flags & ACK) {
      if (S === "SYN_RCVD") {
        if (t.ack !== this.nxt) return;
        this.una = t.ack;
        this.rtt(this.q[0]);
        this.q = [];
        this.tries = 0;
        this.arm();
        this.wnd = t.win;
        this.set("ESTABLISHED");
        h2.net.say(h2, "TCP: the last ACK of the handshake has arrived. The connection is open.", meta, "good");
        this.listener?.fn?.(this);
        this.pump();
      } else if (lt(this.una, t.ack) && le(t.ack, this.nxt)) {
        this.una = t.ack;
        this.tries = 0;
        this.dups = 0;
        this.cwnd = Math.min(this.cwnd + 1, 64);
        while (this.q.length && le(m32(this.q[0].seq + this.q[0].len), t.ack)) this.rtt(this.q.shift());
        this.wnd = t.win;
        this.arm();
        if (this.finAt === "sent" && t.ack === this.nxt) {
          if (this.state === "FIN_WAIT_1") this.set("FIN_WAIT_2");
          else if (this.state === "CLOSING") this.wait();
          else if (this.state === "LAST_ACK") {
            this.drop();
            this.cb.closed?.(this);
            return;
          }
        }
        this.pump();
      } else if (t.ack === this.una && this.q.length && !len) {
        if (++this.dups === 3) this.resend();
      }
    }
    if (!len) return;
    if (lt(t.seq, this.rcv) && le(m32(t.seq + len), this.rcv)) {
      this.xmit(ACK);
      return;
    }
    if (t.seq !== this.rcv) {
      if (lt(this.rcv, t.seq) && this.ooo.size < 200) this.ooo.set(t.seq, t);
      this.xmit(ACK);
      return;
    }
    let x = t;
    while (x) {
      if (x.body.length) {
        this.rcv = m32(this.rcv + x.body.length);
        this.got += x.body.length;
        const d = x.body.slice();
        this.cb.data?.(d, this);
        if (this.state === "CLOSED") return;
      }
      if (x.flags & FIN) {
        this.rcv = m32(this.rcv + 1);
        this.gotFin = true;
        break;
      }
      this.ooo.delete(x.seq);
      x = this.ooo.get(this.rcv);
    }
    if (this.gotFin && !this.finDone) {
      this.finDone = true;
      h2.net.say(h2, "TCP: the other side has finished (FIN).", meta);
      if (this.state === "ESTABLISHED") {
        this.set("CLOSE_WAIT");
        this.cb.close?.(this);
        if (!this.cb.hold) this.end();
      } else if (this.state === "FIN_WAIT_1") {
        this.set("CLOSING");
        this.cb.close?.(this);
      } else if (this.state === "FIN_WAIT_2") {
        this.wait();
        this.cb.close?.(this);
      }
    }
    if (!this.acked) this.xmit(ACK);
  }
  wait() {
    this.set("TIME_WAIT");
    this.T.sim.cancel(this.timer);
    this.tw = this.T.sim.after(MSL * 2, () => this.drop(), true);
  }
  rtt(s2) {
    if (!s2 || s2.again) return;
    const r = this.T.sim.now - s2.t;
    if (this.srtt === void 0) {
      this.srtt = r;
      this.var = r / 2;
    } else {
      this.var = 0.75 * this.var + 0.25 * Math.abs(this.srtt - r);
      this.srtt = 0.875 * this.srtt + 0.125 * r;
    }
    this.rto = Math.max(2e5, Math.min(12e7, this.srtt + 4 * this.var));
  }
};

// src/kits/net/services.js
var PID = { http: 934, https: 934, ssh: 802, dns: 612, dhcp: 640 };
var PORT = { http: 80, https: 443, ssh: 22, dns: 53, dhcp: 67, telnet: 23, ftp: 21, smtp: 25, mysql: 3306, postgres: 5432, print: 9100, rdp: 3389, smb: 445, ntp: 123, mqtt: 1883, rtsp: 554 };
var PORTS = PORT;
var PROG = { http: "nginx", https: "nginx", ssh: "sshd", dns: "named", dhcp: "dhcpd", telnet: "telnetd", ftp: "vsftpd", smtp: "master", mysql: "mysqld", postgres: "postgres", print: "printd", smb: "smbd" };
function startServices(h2) {
  h2.pids ??= 900;
  for (const [k, v0] of Object.entries(h2.cfg.services)) startOne(h2, k, v0);
  if (h2.zone && !h2.udp.has(53)) dnsServer(h2);
  if (h2.dhcpd && !h2.udp.has(67)) dhcpServer(h2);
}
function startOne(h2, k, v0) {
  const v = v0 === true || v0 == null ? {} : typeof v0 === "string" ? { body: v0 } : v0;
  if (v0 === false) return;
  const m = /^(\d+)(?:\/(tcp|udp))?$/.exec(k);
  const port = +(v.port ?? m?.[1] ?? PORT[k] ?? 0);
  if (!port) return;
  const pr = m?.[2] ?? v.proto ?? "tcp";
  const o = { name: v.name ?? PROG[k] ?? "app", addr: v.addr ? ip(v.addr) : null, pid: v.pid ?? PID[k] ?? (h2.pids += 13) };
  if (k === "dns") return dnsServer(h2);
  if (k === "dhcp") return dhcpServer(h2);
  if (pr === "udp") {
    h2.udpOpen(port, (d, from, s2) => {
      if (v.echo) s2.send(from.ip, from.port, d);
      else if (v.reply) s2.send(from.ip, from.port, v.reply);
    }, o);
    return;
  }
  h2.tcp.listen(port, (c) => {
    if (k === "http" || v.http || v.body !== void 0 || v.paths) return web(h2, c, v);
    if (k === "ssh") {
      c.write(`SSH-2.0-${v.version ?? "OpenSSH_9.6p1 Ubuntu-3ubuntu13.5"}\r
`);
      c.cb.data = (d) => {
        c.inb = (c.inb ?? "") + text(d);
        if (/\n/.test(c.inb) && !/^SSH-/.test(c.inb)) {
          c.write("Invalid SSH identification string.\r\n");
          c.end();
        }
      };
      return;
    }
    if (v.banner) c.write(v.banner);
    c.cb.data = (d) => {
      if (v.echo) c.write(d);
      else if (v.reply) {
        c.write(v.reply);
        if (v.close) c.end();
      }
    };
    v.open?.(c);
  }, o);
}
function stopService(h2, port, proto = "tcp") {
  if (proto === "udp") h2.udp.get(port)?.close();
  else h2.tcp.ports.get(port)?.close();
}
function web(h2, c, v) {
  let b = "";
  c.cb.data = (d) => {
    b += text(d);
    let e;
    while ((e = b.indexOf("\r\n\r\n")) >= 0) {
      const head = b.slice(0, e);
      const len = +(/content-length: *(\d+)/i.exec(head)?.[1] ?? 0);
      if (b.length < e + 4 + len) return;
      const body = b.slice(e + 4, e + 4 + len);
      b = b.slice(e + 4 + len);
      const [line3, ...H] = head.split("\r\n");
      const [meth, path] = line3.split(" ");
      if (!path) {
        c.write("HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
        c.end();
        return;
      }
      const hd = Object.fromEntries(H.map((x) => {
        const i = x.indexOf(":");
        return [x.slice(0, i).toLowerCase(), x.slice(i + 1).trim()];
      }));
      const p = (v.paths ?? { "/": v.body ?? `<h1>${h2.name}</h1>
` })[path.split("?")[0]];
      let r = p === void 0 ? { status: 404, body: "<h1>404 Not Found</h1>\n" } : typeof p === "string" ? { body: p } : typeof p === "function" ? p({ meth, path, hd, body, from: c.rip }) : p;
      (h2.hits ??= []).push({ t: h2.net.sim.now, ip: c.rip, meth, path, status: r.status ?? 200 });
      const B = utf(r.body ?? "");
      const st = { 200: "OK", 301: "Moved Permanently", 302: "Found", 401: "Unauthorized", 403: "Forbidden", 404: "Not Found", 418: "I'm a teapot", 500: "Internal Server Error" };
      const s2 = r.status ?? 200;
      c.write(`HTTP/1.1 ${s2} ${st[s2] ?? "OK"}\r
Server: ${v.server ?? "nginx/1.24.0"}\r
Date: ${new Date(h2.net.epoch + h2.net.sim.now / 1e3).toUTCString()}\r
Content-Type: ${r.type ?? "text/html"}\r
Content-Length: ${B.length}\r
${Object.entries(r.headers ?? {}).map(([a, x]) => `${a}: ${x}\r
`).join("")}Connection: ${/close/i.test(hd.connection ?? "") ? "close" : "keep-alive"}\r
\r
`);
      if (meth !== "HEAD" && B.length) c.write(B);
      if (/close/i.test(hd.connection ?? "")) c.end();
    }
    if (b.length > 16384) {
      c.write("HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\n\r\n");
      c.end();
    }
  };
}
var records = (zone, name, type) => {
  const z = zone[name] ?? zone[Object.keys(zone).find((k) => k.toLowerCase() === name.toLowerCase()) ?? ""];
  if (z === void 0) return null;
  const o = typeof z === "string" || Array.isArray(z) ? { [isV6([z].flat()[0]) ? "AAAA" : "A"]: z } : z;
  const v = o[type];
  if (v !== void 0) return [v].flat().map((data2) => ({ name, type, data: data2, ttl: o.ttl ?? 300 }));
  if (o.CNAME && type !== "CNAME") return [{ name, type: "CNAME", data: o.CNAME, ttl: o.ttl ?? 300 }, ...records(zone, o.CNAME, type) ?? []];
  return [];
};
function dnsServer(h2) {
  const S = h2.udpOpen(53, (d, from, s2) => {
    const q = read.dns(d);
    if (!q || q.qr || !q.q) return;
    const nm = q.q.name;
    const say = (r) => s2.send(from.ip, from.port, make.dns({ id: q.id, qr: 1, rd: q.rd, ra: 1, q: q.q, ...r }), { src: from.dst });
    (h2.queries ??= []).push({ t: h2.net.sim.now, from: from.ip, ...q.q });
    let R2 = records(h2.zone ?? {}, nm, q.q.type);
    const pm = /^(\d+)\.(\d+)\.(\d+)\.(\d+)\.in-addr\.arpa$/i.exec(nm);
    if (!R2 && pm && q.q.type === "PTR") {
      const a = [pm[4], pm[3], pm[2], pm[1]].join(".");
      const n = Object.entries(h2.zone ?? {}).find(([, v]) => v === a || v?.A === a)?.[0];
      if (n) R2 = [{ name: nm, type: "PTR", data: n, ttl: 300 }];
    }
    if (R2) {
      h2.net.say(h2, `DNS: ${nm}? I know that: ${R2.map((r) => r.data).join(", ") || "no such record"}.`, {});
      return say({ aa: 1, an: R2 });
    }
    const up = h2.cfg.services.dns?.forward ?? h2.forwarder;
    if (up) {
      resolveAt(h2, ip(up), nm, q.q.type, (e, r) => say(e ? { rcode: 2 } : { rcode: r.rcode, an: r.an }));
      return;
    }
    say({ rcode: 3 });
  }, { name: "named", pid: PID.dns });
  return S;
}
function resolveAt(h2, server2, name, type, cb, { tries = 2, timeout = 5e6 } = {}) {
  const id = Math.floor(h2.net.sim.rnd() * 65535);
  let n = 0, t;
  const done = (e, r) => {
    h2.net.sim.cancel(t);
    s2.close();
    cb(e, r);
  };
  const s2 = h2.udpOpen(0, (d, from) => {
    const r = read.dns(d);
    if (r?.qr && r.id === id && from.ip === server2) done(null, r);
  }, { err: () => done("refused") });
  const go = () => {
    if (n++ >= tries) return done("timeout");
    const e = s2.send(server2, 53, make.dns({ id, q: { name, type } }));
    if (e) return done("unreachable");
    t = h2.net.sim.after(timeout, go);
  };
  go();
}
function lookup(h2, name, cb, type = "A") {
  const n = name.toLowerCase().replace(/\.$/, "");
  const lit = ip(n) ?? ip6(n);
  if (lit != null) return cb(null, [lit], { from: "literal" });
  const H = h2.hostsFile?.() ?? h2.names;
  const own = n === "localhost" ? type === "A" ? "127.0.0.1" : "::1" : n === h2.name.toLowerCase() ? h2.first()?.addrs[0] && ips(h2.first().addrs[0].ip) : H[n];
  if (own && isV6(own) === (type === "AAAA")) return cb(null, [ip(own) ?? ip6(own)], { from: "hosts" });
  const S = (h2.dnsList?.() ?? h2.dns).map(ip).filter((x) => x != null);
  if (!S.length) return h2.net.sim.after(1e3, () => cb("again", null));
  const Q = n.includes(".") ? [n, `${n}.${h2.search}`] : [`${n}.${h2.search}`, n];
  const ask = (qi, si) => {
    if (qi >= Q.length) return cb("nxdomain", null);
    resolveAt(h2, S[si], Q[qi], type, (e, r) => {
      if (e) return si + 1 < S.length ? ask(qi, si + 1) : cb("again", null);
      const A = r.an.filter((x) => x.type === type).map((x) => type === "A" ? ip(x.data) : x.data);
      if (r.rcode === 0 && A.length) return cb(null, A, { from: "dns", server: S[si], reply: r });
      if (r.rcode === 3 || !A.length) return ask(qi + 1, si);
      cb("again", null);
    }, { tries: 2, timeout: h2.dnsTimeout ?? 25e5 });
  };
  ask(0, 0);
}
function dhcpServer(h2) {
  const L = [h2.dhcpd ?? h2.cfg.services.dhcp].flat().filter((x) => x?.pool);
  h2.leases = /* @__PURE__ */ new Map();
  h2.udpOpen(67, (d, from) => {
    const m = read.dhcp(d);
    if (!m || m.op !== 1) return;
    const i = h2.ifs.get(from.dev);
    const c = L.find((x) => x.dev ? x.dev === from.dev : i?.addrs.some((a) => netOf(a.ip, a.len) === netOf(ip(x.pool[0]), a.len)));
    if (!c) return;
    const me = i.addrs[0];
    const len = +(c.mask ?? me.len);
    const taken = (a) => [...h2.leases.values()].some((l) => l.ip === a && l.mac !== m.chaddr);
    const old = h2.leases.get(m.chaddr)?.ip;
    let give = ip(c.fixed?.[m.chaddr]) ?? old;
    if (give == null && m.want && m.want >= ip(c.pool[0]) && m.want <= ip(c.pool[1]) && !taken(m.want)) give = m.want;
    if (give == null) {
      for (let a = ip(c.pool[0]); a <= ip(c.pool[1]); a++) if (!taken(a)) {
        give = a;
        break;
      }
    }
    const lease = c.lease ?? 86400;
    const reply = (kind2, yi) => {
      const opts2 = [[53, [kind2]], [54, u32(me.ip)]];
      if (kind2 !== 6) {
        opts2.push([51, u32(lease)], [1, u32(mask(len))]);
        if (c.gw) opts2.push([3, u32(ip(c.gw))]);
        if (c.dns) opts2.push([6, [c.dns].flat().flatMap((x) => u32(ip(x)))]);
        opts2.push([15, [...utf(c.domain ?? "harbourline.lab")]]);
      }
      const body = make.dhcp({ op: 2, xid: m.xid, yi, si: kind2 === 6 ? 0 : me.ip, chaddr: m.chaddr, opts: opts2 });
      const to = kind2 === 6 ? 4294967295 : yi;
      h2.send({ src: me.ip, dst: to, proto: 17 }, make.udp({ src: me.ip, dst: to, sport: 67, dport: 68 }, body), { dev: i.name, l2: kind2 === 6 ? BCAST : m.chaddr, quiet: true });
    };
    if (m.kind === "DISCOVER") {
      if (give == null) {
        h2.net.say(h2, "DHCP: a computer asks for an address, but the pool is empty.", {}, "bad");
        return;
      }
      h2.leases.set(m.chaddr, { ip: give, mac: m.chaddr, host: m.host, t: h2.net.sim.now, state: "offered", len: lease });
      h2.net.say(h2, `DHCP: ${m.chaddr} needs an address. I offer ${ips(give)}.`, {});
      reply(2, give);
    } else if (m.kind === "REQUEST") {
      if (m.server && m.server !== me.ip) {
        h2.leases.delete(m.chaddr);
        return;
      }
      const w = m.want ?? m.ci;
      if (w !== give) {
        reply(6, 0);
        return;
      }
      h2.leases.set(m.chaddr, { ip: give, mac: m.chaddr, host: m.host, t: h2.net.sim.now, state: "active", len: lease });
      h2.net.say(h2, `DHCP: ${ips(give)} now belongs to ${m.chaddr}${m.host ? ` (${m.host})` : ""} for ${lease / 3600} hours.`, {}, "good");
      h2.net.changed("table");
      reply(5, give);
    } else if (m.kind === "RELEASE") {
      h2.leases.delete(m.chaddr);
      h2.net.changed("table");
    }
  }, { name: "dhcpd", pid: PID.dhcp });
}
function dhcpClient(h2, i, done) {
  const { net } = h2;
  if (i.dhcping) return;
  i.dhcping = true;
  const xid = Math.floor(net.sim.rnd() * 4294967295);
  let n = 0, t, over = false;
  h2.udp.get(68)?.close?.();
  const wait = [1, 2, 4];
  const S = h2.udpOpen(68, (d) => {
    const m = read.dhcp(d);
    if (!m || m.op !== 2 || m.xid !== xid || m.chaddr !== i.mac || over) return;
    if (m.kind === "OFFER" && !i.offer) {
      i.offer = m;
      net.say(h2, `DHCP: ${ips(m.server)} offers me ${ips(m.yi)}. I accept.`, {});
      tx("REQUEST", m);
      net.sim.cancel(t);
      t = net.sim.after(4e6, () => {
        i.offer = null;
        go();
      });
    } else if (m.kind === "ACK") {
      finish(m);
    } else if (m.kind === "NAK") {
      i.offer = null;
      go();
    }
  });
  const tx = (kind2, m) => {
    const opts2 = [[53, [kind2 === "DISCOVER" ? 1 : 3]], [12, [...utf(h2.name)]]];
    if (m) opts2.push([50, u32(m.yi)], [54, u32(m.server)]);
    opts2.push([55, [1, 3, 6, 15]]);
    const b = make.dhcp({ op: 1, xid, chaddr: i.mac, opts: opts2 });
    h2.send({ src: 0, dst: 4294967295, proto: 17, ttl: 64 }, make.udp({ src: 0, dst: 4294967295, sport: 68, dport: 67 }, b), { dev: i.name, raw: true, quiet: true });
  };
  const end = () => {
    over = true;
    net.sim.cancel(t);
    S?.close();
    i.dhcping = false;
    i.offer = null;
  };
  const finish = (m) => {
    end();
    const len = m.mask ? maskLen(m.mask) : 24;
    i.addrs = i.addrs.filter((a) => !a.dhcp && !a.auto);
    i.addrs.push({ ip: m.yi, len, dhcp: true });
    i.lease = { ip: m.yi, len, server: m.server, gw: m.router, dns: m.dns, secs: m.lease, t: net.sim.now };
    h2.routes = h2.routes.filter((r) => !(r.dhcp && r.dev === i.name));
    if (m.router != null) h2.routes.push({ net: 0, len: 0, via: m.router, dev: i.name, metric: 100, dhcp: true });
    if (m.dns != null) h2.dns = [ips(m.dns)];
    net.say(h2, `DHCP: my address is ${ips(m.yi)}/${len}${m.router != null ? `, the gateway is ${ips(m.router)}` : ""}.`, {}, "good");
    net.changed("config");
    done?.(true);
  };
  const go = () => {
    if (over) return;
    if (!i.carrier || !i.dhcp) {
      end();
      done?.(false);
      return;
    }
    if (n >= wait.length) {
      end();
      net.say(h2, "DHCP: nobody answered.", {}, "bad");
      if (h2.os !== "linux" && !i.addrs.length) {
        const a = ip("169.254.0.0") + 256 + Math.floor(net.sim.rnd() * 65024);
        i.addrs.push({ ip: a, len: 16, auto: true });
        net.say(h2, `Without an answer I choose an address myself: ${ips(a)}. It works only inside this network.`, {}, "bad");
        net.changed("config");
      }
      done?.(false);
      return;
    }
    if (!n) net.say(h2, "DHCP: I have no address yet. I ask everybody who can give me one (Discover).", {});
    tx("DISCOVER");
    t = net.sim.after(wait[n++] * 1e6, go);
  };
  net.sim.after(2e3 + net.sim.rnd() * 3e3, go);
}
function dhcpRelease(h2, i) {
  const l = i.lease;
  if (!l) return false;
  h2.send({ src: l.ip, dst: l.server, proto: 17 }, make.udp({ src: l.ip, dst: l.server, sport: 68, dport: 67 }, make.dhcp({ op: 1, xid: 1, ci: l.ip, chaddr: i.mac, opts: [[53, [7]], [54, u32(l.server)]] })), { quiet: true });
  i.addrs = i.addrs.filter((a) => !a.dhcp);
  h2.routes = h2.routes.filter((r) => !(r.dhcp && r.dev === i.name));
  i.lease = null;
  h2.net.changed("config");
  return true;
}

// src/kits/net/filter.js
var PN = { icmp: PR.ICMP, tcp: PR.TCP, udp: PR.UDP };
var fits = (a, t) => {
  if (!t || t === "any") return true;
  return [t].flat().some((x) => {
    const c = cidr(x);
    return c && within(a, c.ip, c.len);
  });
};
var pfits = (p, t) => {
  if (!t || t === "any") return true;
  return String(t).split(",").some((x) => {
    const [a, b] = x.trim().split("-").map(Number);
    return p >= a && p <= (b ?? a);
  });
};
var Filter = class {
  constructor(rules, policy) {
    this.rules = rules.map((r) => ({ proto: "any", from: "any", to: "any", port: "any", ...r, hits: 0 }));
    this.policy = policy;
    this.seen = /* @__PURE__ */ new Map();
    this.log = [];
    this.dropped = 0;
  }
  key(p, back) {
    const q = l4(p);
    if (!q) return null;
    return back ? [p.proto, p.dst, q.dport, p.src, q.sport].join() : [p.proto, p.src, q.sport, p.dst, q.dport].join();
  }
  check(p, din, dout, now, learn) {
    const k = this.key(p), b = this.key(p, true);
    const life2 = (p.proto === PR.TCP ? 432e3 : 30) * 1e6;
    for (const x of [k, b]) {
      const e = x && this.seen.get(x);
      if (e && now - e < life2) {
        this.seen.set(x, now);
        return { ok: true };
      }
    }
    if (p.proto === PR.ICMP && [3, 11, 12].includes(p.body[0])) {
      const i = p.body.subarray(8);
      const ip2 = i.length >= 28 ? { proto: i[9], src: (i[12] << 24 | i[13] << 16 | i[14] << 8 | i[15]) >>> 0, dst: (i[16] << 24 | i[17] << 16 | i[18] << 8 | i[19]) >>> 0, body: i.subarray((i[0] & 15) * 4), off: 0 } : null;
      if (ip2 && (this.seen.has(this.key(ip2)) || this.seen.has(this.key(ip2, true)))) return { ok: true };
    }
    if (learn) {
      if (k) this.seen.set(k, now);
      return { ok: true };
    }
    const q = l4(p);
    const n = this.rules.findIndex((r) => !r.off && (r.proto === "any" || PN[r.proto] === p.proto) && fits(p.src, r.from) && fits(p.dst, r.to) && (r.port === "any" || !r.port || q && p.proto !== PR.ICMP && pfits(q.dport, r.port)) && (!r.in || r.in === din) && (!r.out || r.out === dout));
    const rule = this.rules[n];
    const act = rule?.action ?? this.policy;
    if (rule) rule.hits++;
    const ok = act === "allow";
    if (ok && k) this.seen.set(k, now);
    if (!ok) this.dropped++;
    const fl = p.proto === PR.TCP ? read.tcp(p.body)?.flags : 0;
    this.log.push({ t: now, ok, n: n + 1, action: act, src: p.src, dst: p.dst, proto: p.proto, sport: q?.sport, dport: q?.dport, in: din, out: dout, flags: fl });
    if (this.log.length > 500) this.log.shift();
    return { ok, rule, n: n + 1, new: true };
  }
};

// src/kits/net/host.js
var show = (a) => typeof a === "number" ? ips(a) : a;
var LL4 = ip("169.254.0.0");
var TTL = { windows: 128, router: 255, iot: 64, linux: 64 };
var Host = class extends Node {
  constructor(net, name, o = {}) {
    super(net, name, o);
    this.os = o.os ?? "linux";
    this.forward = !!o.forward;
    this.routes = [];
    this.routes6 = [];
    this.arp = /* @__PURE__ */ new Map();
    this.nd = /* @__PURE__ */ new Map();
    this.udp = /* @__PURE__ */ new Map();
    this.echoes = /* @__PURE__ */ new Map();
    this.errs = /* @__PURE__ */ new Set();
    this.frags = /* @__PURE__ */ new Map();
    this.ipid = Math.floor(net.sim.rnd() * 6e4);
    this.eph = 32768 + Math.floor(net.sim.rnd() * 2e4);
    this.dns = [o.dns ?? []].flat();
    this.search = o.search ?? "harbourline.lab";
    this.names = { ...o.hosts ?? {} };
    this.v6 = o.v6 !== false;
    this.ping = o.ping !== false;
    this.cfg = { services: { ...o.services ?? {} } };
    this.arpTime = 30;
    this.ttl = o.ttl ?? TTL[this.os] ?? 64;
    this.user = o.user;
    const lo = this.add("lo", { medium: "lo", mtu: 65536, mac: ZERO });
    lo.addrs.push({ ip: ip("127.0.0.1"), len: 8 });
    lo.addrs6.push({ ip: "::1", len: 128 });
    const ifs = o.ifs ?? { [o.wifi ? "wlan0" : "eth0"]: { ip: o.ip, mac: o.mac, max: o.max, mtu: o.mtu, up: o.up, dhcp: o.dhcp, ip6: o.ip6, force: o.force, duplex: o.duplex } };
    for (const [n, x0] of Object.entries(ifs)) {
      const x = x0 == null || typeof x0 === "string" || Array.isArray(x0) ? { ip: x0 } : x0;
      const m = /^(\w+)\.(\d+)$/.exec(n);
      const i = this.add(n, { ...x, medium: /^wl/.test(n) ? "wifi" : "eth" });
      if (m && this.ifs.get(m[1])) {
        i.parent = this.ifs.get(m[1]);
        i.vid = +(x.vid ?? m[2]);
        if (!x.mac) i.mac = i.parent.mac;
      }
      i.dhcp = !!x.dhcp;
      i.ra = x.ra ?? false;
      i.wifi = /^wl/.test(n) ? { ...x.wifi ?? o.wifi ?? {} } : null;
      for (const a of [x.ip ?? []].flat()) {
        const c = cidr(a);
        if (c) i.addrs.push({ ip: c.ip, len: c.bare ? 24 : c.len });
      }
      for (const a of [x.ip6 ?? []].flat()) {
        const c = cidr6(a);
        if (c) i.addrs6.push({ ip: c.ip, len: c.bare ? 64 : c.len });
      }
    }
    if (this.forward && !o.ifs) {
      this.ifs.delete("eth0");
      for (let k = 0; k < (o.ports ?? 4); k++) this.add("eth" + k, {});
    }
    for (const r of o.routes ?? []) {
      const [d, via, dev, metric] = Array.isArray(r) ? r : String(r).split(/\s+/).filter((x) => x !== "via");
      this.addRoute(d, via, dev, { metric, quiet: true });
    }
    if (o.gw) this.addRoute("default", o.gw, null, { quiet: true });
    if (o.gw6) this.addRoute("::/0", o.gw6, o.gw6dev, { quiet: true });
    for (const [a, m] of Object.entries(o.arp ?? {})) this.arp.set(a, { ip: ip(a), mac: mac(m), state: "PERMANENT", dev: this.first()?.name, t: 0, q: [] });
    this.nat = o.nat ? { out: typeof o.nat === "string" ? o.nat : o.nat.out, fwd: o.nat.fwd ?? [], map: /* @__PURE__ */ new Map(), back: /* @__PURE__ */ new Map(), next: 4e4 } : null;
    this.filter = o.rules || o.type === "firewall" ? new Filter(o.rules ?? [], o.policy ?? (o.type === "firewall" ? "deny" : "allow")) : null;
    this.infilter = o.input ? new Filter(o.input.rules ?? [], o.input.policy ?? "deny") : null;
    this.dhcpd = o.dhcpd ?? null;
    this.zone = o.zone ?? null;
    this.tcp = new Tcp(this);
    this.spoof = null;
  }
  first() {
    for (const i of this.ifs.values()) if (i.name !== "lo") return i;
    return null;
  }
  start() {
    startServices(this);
    for (const i of this.ifs.values()) if (i.name !== "lo" && i.carrier) this.ifUp(i);
  }
  linkChange(i) {
    for (const k of [i, ...[...this.ifs.values()].filter((x) => x.parent === i)]) {
      if (k.carrier) this.ifUp(k);
      else {
        for (const [a, e] of this.arp) if (e.dev === k.name && e.state !== "PERMANENT") this.arp.delete(a);
        k.addrs6 = k.addrs6.filter((a) => !a.auto);
        for (const [a, e] of this.nd) if (e.dev === k.name) this.nd.delete(a);
        this.routes6 = this.routes6.filter((r) => !(r.ra && r.dev === k.name));
        if (k.dhcp) {
          this.routes = this.routes.filter((r) => !(r.dhcp && r.dev === k.name));
          k.addrs = k.addrs.filter((a) => !a.dhcp && !a.auto);
          k.lease = null;
        }
      }
    }
  }
  ifUp(i) {
    if (this.v6 && !i.addrs6.some((a) => scope6(a.ip) === "link") && i.mac !== ZERO) {
      const a = eui64("fe80::", i.mac);
      i.addrs6.push({ ip: a, len: 64, auto: true });
      if (!this.net.quiet) this.net.sim.after(3e5 + this.net.sim.rnd() * 4e5, () => {
        if (i.carrier) this.slaac(i, a);
      }, true);
    }
    if (i.dhcp && !i.lease && !i.dhcping) dhcpClient(this, i);
  }
  slaac(i, a) {
    if (this.forward) {
      if (i.ra) this.sendRA(i);
      return;
    }
    if (!this.net.cfg.v6) return;
    this.out6(i, { src: a, dst: "ff02::2", next: PR.ICMP6, hops: 255 }, make.rs(a, "ff02::2", i.mac), { bg: true });
  }
  sendRA(i, dst = "ff02::1") {
    const src = i.addrs6.find((x) => scope6(x.ip) === "link")?.ip;
    if (!src) return;
    const prefixes = i.addrs6.filter((x) => scope6(x.ip) !== "link").map((x) => ({ ip: net6(x.ip, x.len), len: x.len }));
    this.out6(i, { src, dst, next: PR.ICMP6, hops: 255 }, make.ra(src, dst, { prefixes, lladdr: i.mac }), {});
  }
  // ---------- configuration ----------
  setIp(dev, text2, { keep = false } = {}) {
    const i = this.ifs.get(dev), c = cidr(text2);
    if (!i || !c) return false;
    if (!keep) i.addrs = [];
    i.addrs.push({ ip: c.ip, len: c.bare ? 32 : c.len });
    this.check();
    this.net.changed("config");
    return true;
  }
  delIp(dev, text2) {
    const i = this.ifs.get(dev), c = cidr(text2);
    if (!i || !c) return false;
    const n = i.addrs.length;
    i.addrs = i.addrs.filter((a) => !(a.ip === c.ip && (c.bare || a.len === c.len)));
    this.check();
    this.net.changed("config");
    return i.addrs.length < n;
  }
  check() {
    this.routes = this.routes.filter((r) => !r.via || this.onlink(r.via));
    this.tcp.recheck();
  }
  onlink(a) {
    for (const i of this.ifs.values()) for (const x of i.addrs) if (i.name !== "lo" && within(a, x.ip, x.len)) return i;
    return null;
  }
  addRoute(dst, via, dev, { metric, quiet, ...o } = {}) {
    if (dst === "default" || dst === "any") dst = isV6(via) ? "::/0" : "0.0.0.0/0";
    if (isV6(dst)) {
      const c2 = cidr6(dst);
      if (!c2) return "bad";
      const v2 = via ? ip6(via) : null;
      let d2 = dev;
      if (!d2 && v2) d2 = [...this.ifs.values()].find((i) => i.addrs6.some((x) => within6(v2, x.ip, x.len)))?.name;
      if (!d2) return "unreachable";
      this.routes6.push({ net: net6(c2.ip, c2.len), len: c2.len, via: v2, dev: d2, metric: +(metric ?? 1024), ...o });
      if (!quiet) this.net.changed("config");
      return null;
    }
    const c = cidr(dst);
    if (!c) return "bad";
    const v = via ? ip(via) : null;
    if (via && v == null) return "bad";
    if (c.bare) c.len = 32;
    let d = dev;
    if (v != null) {
      const i = this.onlink(v);
      if (!i) return "unreachable";
      d ??= i.name;
    }
    if (!d || !this.ifs.has(d)) return "nodev";
    const n = netOf(c.ip, c.len);
    if (this.routes.some((r) => r.net === n && r.len === c.len && (r.metric ?? 0) === +(metric ?? 0))) return "exists";
    this.routes.push({ net: n, len: c.len, via: v, dev: d, metric: +(metric ?? 0), ...o });
    if (!quiet) this.net.changed("config");
    return null;
  }
  delRoute(dst, via) {
    const six = isV6(dst) || isV6(via ?? "");
    const c = dst === "default" ? six ? { ip: "::", len: 0 } : { ip: 0, len: 0 } : six ? cidr6(dst) : cidr(dst);
    if (!c) return false;
    const K2 = six ? "routes6" : "routes";
    const n = this[K2].length;
    const net = six ? net6(c.ip, c.len) : netOf(c.ip, c.len);
    const k = this[K2].findIndex((r) => r.net === net && r.len === c.len && (!via || show(r.via) === via));
    if (k >= 0) this[K2].splice(k, 1);
    this.net.changed("config");
    return this[K2].length < n;
  }
  get gateway() {
    const r = this.routes.filter((x) => !x.len).sort((a, b) => a.metric - b.metric)[0];
    return r?.via != null ? ips(r.via) : null;
  }
  setGw(a) {
    this.routes = this.routes.filter((r) => r.len);
    if (a) return this.addRoute("default", a);
    this.net.changed("config");
    return null;
  }
  table() {
    const L = [];
    for (const i of this.ifs.values()) if (i.name !== "lo" && i.up) {
      for (const a of i.addrs) if (a.len < 32) L.push({ net: netOf(a.ip, a.len), len: a.len, via: null, dev: i.name, metric: i.dhcp && a.dhcp ? 100 : 0, src: a.ip, kernel: true });
    }
    return [...L, ...this.routes.filter((r) => this.ifs.get(r.dev)?.up)];
  }
  table6() {
    const L = [];
    for (const i of this.ifs.values()) if (i.name !== "lo" && i.up) {
      const S = /* @__PURE__ */ new Set();
      for (const a of i.addrs6) {
        const n = net6(a.ip, a.len);
        if (S.has(n)) continue;
        S.add(n);
        L.push({ net: n, len: a.len, via: null, dev: i.name, metric: 256, kernel: true });
      }
    }
    return [...L, ...this.routes6];
  }
  route(dst) {
    if (isV6(dst)) return best(this.table6().filter((r) => within6(dst, r.net, r.len)));
    return best(this.table().filter((r) => within(dst, r.net, r.len)));
  }
  // the longest matching prefix wins, then the lowest metric
  mine(a) {
    if (isV6(a)) {
      for (const i of this.ifs.values()) if (i.addrs6.some((x) => x.ip === a)) return i;
      return null;
    }
    for (const i of this.ifs.values()) for (const x of i.addrs) if (x.ip === a || i.name === "lo" && within(a, x.ip, x.len)) return i;
    return null;
  }
  isBcast(a) {
    if (a === 4294967295) return true;
    for (const i of this.ifs.values()) for (const x of i.addrs) if (x.len < 31 && a === bcastOf(x.ip, x.len)) return true;
    return false;
  }
  srcFor(dst, r) {
    const i = this.ifs.get(r.dev);
    if (isV6(dst)) {
      const s2 = scope6(dst);
      const L = i.addrs6;
      return (s2 === "link" || s2 === "multicast" ? L.find((x) => scope6(x.ip) === "link") : L.find((x) => scope6(x.ip) !== "link") ?? [...this.ifs.values()].flatMap((k) => k.addrs6).find((x) => !["link", "host"].includes(scope6(x.ip))) ?? L[0])?.ip;
    }
    if (r.src != null) return r.src;
    const a = i.addrs.find((x) => r.via != null && within(r.via, x.ip, x.len)) ?? i.addrs[0];
    return a?.ip ?? [...this.ifs.values()].flatMap((k) => k.name === "lo" ? [] : k.addrs)[0]?.ip;
  }
  port() {
    this.eph = this.eph >= 60998 ? 32768 : this.eph + 1 + Math.floor(this.net.sim.rnd() * 3);
    return this.eph;
  }
  // ---------- sending ----------
  // P: { src?, dst, proto, ttl?, df?, id?, tos? }, o: { dev, l2, uid, fail(code) }. Returns an error text such as ENETUNREACH, or null
  send(P3, body, o = {}) {
    const { net } = this;
    const uid = o.uid ?? net.uid();
    const bodyOf = typeof body === "function" ? body : () => body;
    if (isV6(P3.dst)) return this.send6(P3, bodyOf, { ...o, uid });
    if (this.mine(P3.dst)) {
      const src2 = P3.src ?? P3.dst;
      const b = make.ip4({ ttl: this.ttl, id: this.nextId(), ...P3, src: src2 }, bodyOf(src2));
      this.local(b, uid);
      return null;
    }
    const bc = P3.dst === 4294967295;
    let r = bc ? { dev: o.dev ?? this.first()?.name, via: null } : o.dev && !this.table().some((x) => x.dev === o.dev && within(P3.dst, x.net, x.len)) ? { dev: o.dev, via: null } : this.route(P3.dst);
    if (!r) {
      net.say(this, `I have no route to ${ips(P3.dst)}. ${this.gateway ? "" : "There is no default gateway."}`, { uid }, "bad");
      return "ENETUNREACH";
    }
    const i = this.ifs.get(r.dev);
    if (!i) return "ENETUNREACH";
    if (!i.up) return "ENETDOWN";
    const src = P3.src ?? this.srcFor(P3.dst, r);
    if (src == null && !o.raw) return "ENETUNREACH";
    const pl = bodyOf(src ?? 0), hops = P3.ttl ?? this.ttl;
    const next = r.via ?? P3.dst;
    const df = P3.df === "want" ? 20 + pl.length <= i.mtu : !!P3.df;
    if (!bc && !o.quiet) net.say(this, r.via != null ? `${ips(P3.dst)} is not in my network. The packet goes to ${r.len ? "the router" : "the default gateway"} ${ips(r.via)}.` : `${ips(P3.dst)} is in my own network, so I send it directly.`, { uid });
    if (20 + pl.length > i.mtu) {
      if (df) return "EMSGSIZE";
      const id = P3.id ?? this.nextId(), step = i.mtu - 20 & ~7;
      net.say(this, `The packet has ${20 + pl.length} bytes, but only ${i.mtu} fit. I cut it into pieces (fragments).`, { uid });
      for (let k = 0; k < pl.length; k += step) this.emit4(i, next, make.ip4({ ...P3, df: false, src, ttl: hops, id, off: k, mf: k + step < pl.length }, pl.subarray(k, k + step)), { ...o, uid });
      return null;
    }
    this.emit4(i, next, make.ip4({ ...P3, df, src: src ?? 0, ttl: hops, id: P3.id ?? this.nextId() }, pl), { ...o, uid });
    return null;
  }
  nextId() {
    this.ipid = this.ipid + 1 & 65535;
    return this.ipid;
  }
  local(b, uid) {
    const lo = this.ifs.get("lo");
    const f = make.eth({ dst: ZERO, src: ZERO, type: b[0] >> 4 === 6 ? ET.IP6 : ET.IP }, b);
    lo.tx.p++;
    lo.rx.p++;
    lo.tx.b += f.length;
    lo.rx.b += f.length;
    const n = { no: ++this.net.no, t: this.net.sim.now, t1: this.net.sim.now, from: lo, to: lo, bytes: f, wire: f, uid, local: true };
    this.net.log.push(n);
    for (const c of lo.taps) c("in", this.net.sim.now, f, n);
    this.net.sim.after(20, () => b[0] >> 4 === 6 ? this.in6(lo, b, { src: ZERO, dst: ZERO }, { uid, hops: 0 }) : this.in4(lo, b, { src: ZERO, dst: ZERO }, { uid, hops: 0 }));
  }
  emit4(i, next, pkt, o) {
    const uid = o.uid;
    const dst = read.ip4(pkt).dst;
    const go = (m) => {
      if (!m) {
        this.net.say(this, `Nobody answered for ${ips(next)}. I cannot deliver the packet: Destination Host Unreachable.`, { uid }, "bad");
        if (o.fail) o.fail("EHOSTUNREACH");
        else if (o.fwd) this.icmpErr(pkt, 3, 1);
        else this.localErr(pkt, 3, 1);
        return;
      }
      i.send(make.eth({ dst: m, src: i.mac, type: ET.IP }, pkt), { uid, hops: 0 });
    };
    if (o.l2) return go(o.l2);
    if (this.isBcast(dst)) return go(BCAST);
    if (dst >>> 28 === 14) return go(["01", "00", "5e", (dst >>> 16 & 127).toString(16).padStart(2, "0"), (dst >>> 8 & 255).toString(16).padStart(2, "0"), (dst & 255).toString(16).padStart(2, "0")].join(":"));
    this.resolve(i, next, go, uid);
  }
  // ---------- ARP ----------
  resolve(i, a, cb, uid) {
    const key = ips(a), { net } = this, now = net.sim.now;
    let e = this.arp.get(key);
    if (e && e.dev !== i.name && e.state !== "PERMANENT") {
      this.arp.delete(key);
      e = null;
    }
    if (e && e.state === "REACHABLE" && now - e.t > this.arpTime * 1e6) e.state = "STALE";
    if (e?.mac && e.state !== "FAILED") {
      if (e.state === "STALE") e.state = "DELAY";
      net.say(this, `${key} is in my ARP cache: ${e.mac}.`, { uid });
      return cb(e.mac);
    }
    if (e?.state === "INCOMPLETE") {
      if (e.q.length < 32) e.q.push(cb);
      return;
    }
    e = { ip: a, dev: i.name, state: "INCOMPLETE", mac: null, t: now, q: [cb], n: 0 };
    this.arp.set(key, e);
    net.say(this, `I need the MAC address of ${key}. It is not in my ARP cache, so I ask everybody.`, { uid }, "arp");
    const src = i.addrs.find((x) => within(a, x.ip, x.len))?.ip ?? i.addrs[0]?.ip ?? 0;
    const ask = () => {
      if (e.state !== "INCOMPLETE") return;
      if (e.n++ >= 3) {
        e.state = "FAILED";
        const q = e.q.splice(0);
        net.changed("table");
        q.forEach((f) => f(null));
        return;
      }
      i.send(make.eth({ dst: BCAST, src: i.mac, type: ET.ARP }, make.arp({ op: 1, smac: i.mac, sip: src, tip: a })), { uid: net.uid(), hops: 0, for: uid });
      e.timer = net.sim.after(1e6, ask);
    };
    ask();
  }
  learn(key, a, m, dev, state) {
    const e = this.arp.get(key);
    if (e?.state === "PERMANENT") return false;
    if (!e) {
      this.arp.set(key, { ip: a, mac: m, state, dev, t: this.net.sim.now, q: [] });
      this.net.changed("table");
      return true;
    }
    const ch = e.mac && e.mac !== m;
    if (ch) {
      e.was = e.mac;
      this.net.say(this, `ARP cache: ${key} was ${e.mac}, and is now ${m}.`, {}, "warn");
    }
    Object.assign(e, { mac: m, state: state === "STALE" && e.state === "REACHABLE" && !ch ? "REACHABLE" : state, dev, t: this.net.sim.now });
    this.net.sim.cancel(e.timer);
    const q = e.q.splice(0);
    if (q.length) this.net.sim.after(20, () => q.forEach((f) => f(m)));
    this.net.changed("table");
    return true;
  }
  inArp(i, raw, eth, meta) {
    const { net } = this;
    const a = read.arp(eth.body);
    if (!a) return;
    const me = i.addrs.some((x) => x.ip === a.tip), key = ips(a.sip);
    if (a.sip && i.addrs.some((x) => x.ip === a.sip) && a.smac !== i.mac) {
      this.conflict = { ip: key, mac: a.smac, t: net.sim.now };
      net.say(this, `${a.smac} uses my address ${key}. Two computers have the same address!`, meta, "bad");
      net.changed("conflict");
    }
    if (a.op === 1) {
      if (this.arp.has(key) && a.sip && a.smac !== i.mac && !me) this.learn(key, a.sip, a.smac, i.name, "STALE");
      if (!me) return net.drop(this, "notme", `The question is about ${ips(a.tip)}. That is not me, so I stay silent.`, raw, meta, i, true);
      if (a.sip) this.learn(key, a.sip, a.smac, i.name, "STALE");
      net.say(this, `That is my address. I answer ${key}: ${ips(a.tip)} is at ${i.mac}.`, meta, "arp");
      net.sim.after(40 + net.sim.rnd() * 60, () => i.send(make.eth({ dst: a.smac, src: i.mac, type: ET.ARP }, make.arp({ op: 2, smac: i.mac, sip: a.tip, tmac: a.smac, tip: a.sip })), { uid: net.uid(), hops: 0 }));
      return;
    }
    const e = this.arp.get(key);
    if (!a.sip) return;
    if (!e) return net.drop(this, "arpignore", `An ARP answer that I never asked for. I do not know ${key}, so I ignore it.`, raw, meta, i, true);
    const asked = e.state === "INCOMPLETE" || e.state === "FAILED";
    if (this.learn(key, a.sip, a.smac, i.name, asked || eth.dst !== BCAST ? "REACHABLE" : "STALE")) net.say(this, `${asked ? "Got the answer" : "An answer without a question. I believe it anyway"}: ${key} is at ${a.smac}. I keep that in my ARP cache.`, meta, asked ? "arp" : "warn");
    else net.say(this, `The entry for ${key} is fixed by hand. I ignore the message.`, meta, "good");
  }
  announce(dev) {
    const i = this.ifs.get(dev);
    for (const a of i?.addrs ?? []) if (i.carrier) i.send(make.eth({ dst: BCAST, src: i.mac, type: ET.ARP }, make.arp({ op: 1, smac: i.mac, sip: a.ip, tip: a.ip })), { uid: this.net.uid(), hops: 0 });
  }
  // A simulated attacker in the middle: tells two neighbours that it is the other one, and passes their packets on. Only for the labs about ARP spoofing.
  startSpoof(a, b, every = 2e6) {
    const A = ip(a), B = ip(b), { net } = this;
    const i = this.onlink(A) ?? this.first();
    if (!i || A == null || B == null) return false;
    this.stopSpoof();
    const S = this.spoof = { a: A, b: B, mac: {}, saw: [] };
    const lie = () => {
      if (this.spoof !== S || !this.power) return;
      for (const [to, as] of [[A, B], [B, A]]) {
        const m = S.mac[to];
        if (m) i.send(make.eth({ dst: m, src: i.mac, type: ET.ARP }, make.arp({ op: 2, smac: i.mac, sip: as, tmac: m, tip: to })), { uid: net.uid(), hops: 0 });
        else this.resolve(i, to, (x) => {
          if (x) S.mac[to] = x;
        }, null);
      }
      S.timer = net.sim.after(S.mac[A] && S.mac[B] ? every : 3e4, lie);
    };
    lie();
    return true;
  }
  stopSpoof() {
    if (this.spoof) this.net.sim.cancel(this.spoof.timer);
    this.spoof = null;
  }
  relay(i, p, meta) {
    const S = this.spoof, m = S.mac[p.dst];
    S.saw.push({ t: this.net.sim.now, src: p.src, dst: p.dst, proto: p.proto, len: p.len, body: p.body.slice(0, 200) });
    if (S.saw.length > 200) S.saw.shift();
    if (!m) return;
    this.net.say(this, `A packet from ${ips(p.src)} for ${ips(p.dst)}. I read it, and send it on, so nobody notices.`, meta, "bad");
    this.net.sim.after(150, () => i.send(make.eth({ dst: m, src: i.mac, type: ET.IP }, p.raw), { uid: meta.uid, hops: 0 }));
  }
  // ---------- receiving ----------
  recv(i0, raw, meta) {
    const { net } = this;
    const e = read.eth(raw);
    if (!e) return;
    let i = i0;
    if (e.vlan) {
      i = [...this.ifs.values()].find((x) => x.parent === i0 && x.vid === e.vlan);
      if (!i?.up) return net.drop(this, "vlan", `A frame for VLAN ${e.vlan}, but ${i0.name} has no interface for it.`, raw, meta, i0, true);
    }
    if (e.dst !== i.mac && !(isGroup6(e.dst) && this.v6) && e.dst !== BCAST && !e.dst.startsWith("01:00:5e")) {
      if (!i0.promisc) return net.drop(this, "notme", `This frame is for ${e.dst}. My card has another address and ignores it.`, raw, meta, i0, true);
      return;
    }
    if (i !== i0) {
      i.rx.p++;
      i.rx.b += raw.length;
    }
    if (e.type === ET.ARP) return this.inArp(i, raw, e, meta);
    if (e.type === ET.IP) return this.in4(i, e.body, e, meta, raw);
    if (e.type === ET.IP6 && this.v6) return this.in6(i, e.body, e, meta, raw);
  }
  in4(i, b, eth, meta, raw = b) {
    const { net } = this;
    const p = read.ip4(b);
    if (!p) return;
    if (!p.ok) return net.drop(this, "ipck", "The checksum of the IP header is wrong. I throw the packet away.", raw, meta, i);
    const me = this.mine(p.dst);
    if (this.nat && i.name === this.nat.out && me) {
      if (p.mf || p.off) {
        const q = this.join(p);
        if (!q) return;
        return this.in4(i, make.ip4(hdr(q), q.body), eth, meta, raw);
      }
      const t = this.unnat(p);
      if (t) {
        net.say(this, `NAT: this answer belongs to ${ips(t.dst)} inside. I change the destination address back.`, meta);
        return this.fwd(i, t.b, meta, raw, true);
      }
    }
    if (me || this.isBcast(p.dst) || p.dst >>> 28 === 14) {
      let q = p;
      if (p.mf || p.off) {
        q = this.join(p);
        if (!q) return;
      }
      if (this.infilter && i.name !== "lo") {
        const v = this.infilter.check(q, i.name, null, net.sim.now);
        if (!v.ok) {
          this.refuse(v, q);
          return net.drop(this, "fw", `My own firewall says no${v.rule?.name ? ` (${v.rule.name})` : ""}.`, raw, meta, i);
        }
      }
      const nb = this.arp.get(ips(p.src));
      if (nb && nb.mac === eth.src && nb.state !== "PERMANENT" && nb.state !== "INCOMPLETE") {
        if (q.proto === PR.TCP || q.proto === PR.ICMP && q.body[0] === 0) {
          nb.state = "REACHABLE";
          nb.t = net.sim.now;
        }
      }
      return this.deliver(i, q, meta, raw);
    }
    if (this.spoof) return this.relay(i, p, meta);
    if (!this.forward) return net.drop(this, "notmine", `The frame has my MAC address, but the packet inside is for ${ips(p.dst)}. I am not a router, so I drop it.`, raw, meta, i);
    if (p.dst === 4294967295 || eth.dst === BCAST) return;
    if ((this.nat || this.filter) && (p.mf || p.off)) {
      const q = this.join(p);
      return q && this.fwd(i, make.ip4(hdr(q), q.body), meta, raw);
    }
    this.fwd(i, p.raw, meta, raw);
  }
  fwd(i, b, meta, raw, back) {
    const { net } = this;
    const p = read.ip4(b), uid = meta.uid;
    if (p.ttl <= 1) {
      net.drop(this, "ttl", `The TTL is ${p.ttl}. It would become 0, so I drop the packet and tell the sender (ICMP Time Exceeded).`, raw, meta, i);
      this.icmpErr(b, 11, 0, null, i);
      return;
    }
    const r = this.route(p.dst);
    if (!r) {
      net.drop(this, "noroute", `I have no route to ${ips(p.dst)}. I tell the sender: Destination Net Unreachable.`, raw, meta, i);
      this.icmpErr(b, 3, 0, null, i);
      return;
    }
    const o = this.ifs.get(r.dev);
    if (this.filter && !back) {
      const v = this.filter.check(p, i.name, o.name, net.sim.now);
      if (!v.ok) {
        this.refuse(v, p, i);
        return net.drop(this, "fw", `Firewall: ${v.rule ? `rule ${v.n}${v.rule.name ? ` (${v.rule.name})` : ""} says ${v.rule.action}` : "no rule allows this, so the default says no"}.`, raw, meta, i);
      }
      if (v.new) net.say(this, `Firewall: ${v.rule ? `rule ${v.n}${v.rule.name ? ` (${v.rule.name})` : ""}` : "the default"} allows this.`, meta);
    } else if (this.filter && back) this.filter.check(p, i.name, o.name, net.sim.now, true);
    if (p.len > o.mtu) {
      if (p.df) {
        net.drop(this, "mtu", `The packet has ${p.len} bytes, ${o.name} takes only ${o.mtu}, and it must not be cut. I tell the sender.`, raw, meta, i);
        this.icmpErr(b, 3, 4, [0, 0, ...u16(o.mtu)], i);
        return;
      }
    }
    let src = p.src, body = p.body;
    if (this.nat && o.name === this.nat.out && !back && i.name !== o.name) {
      const t = this.donat(p, o);
      if (!t) return net.drop(this, "nat", "NAT cannot translate this packet.", raw, meta, i);
      src = t.src;
      body = t.body;
      net.say(this, `NAT: I replace the inside address ${ips(p.src)} with my outside address ${ips(src)}.`, meta);
    }
    net.say(this, `${ips(p.dst)}: best route is ${r.len ? `${ips(r.net)}/${r.len}` : "the default route"}, ${r.via != null ? `next stop ${ips(r.via)}` : "directly connected"}, out of ${o.name}. TTL ${p.ttl} becomes ${p.ttl - 1}.`, meta);
    const h2 = { src, dst: p.dst, proto: p.proto, ttl: p.ttl - 1, id: p.id, df: p.df, mf: p.mf, off: p.off, tos: p.tos };
    net.sim.after(30 + net.sim.rnd() * 40, () => {
      if (!o.up) return;
      if (20 + body.length > o.mtu) {
        const st = o.mtu - 20 & ~7;
        for (let k = 0; k < body.length; k += st) this.emit4(o, r.via ?? p.dst, make.ip4({ ...h2, off: p.off + k, mf: p.mf || k + st < body.length }, body.subarray(k, k + st)), { uid, fwd: true });
        return;
      }
      this.emit4(o, r.via ?? p.dst, make.ip4(h2, body), { uid, fwd: true });
    });
  }
  join(p) {
    const k = [p.src, p.dst, p.proto, p.id].join();
    let f = this.frags.get(k);
    if (!f) {
      this.frags.set(k, f = { parts: [], end: null });
      this.net.sim.after(3e7, () => this.frags.delete(k), true);
    }
    f.parts.push([p.off, p.body]);
    if (!p.mf) f.end = p.off + p.body.length;
    if (f.end == null) return null;
    f.parts.sort((a, b) => a[0] - b[0]);
    let at = 0;
    for (const [o, b] of f.parts) {
      if (o > at) return null;
      at = Math.max(at, o + b.length);
    }
    if (at < f.end) return null;
    const out = new Uint8Array(f.end);
    for (const [o, b] of f.parts) out.set(b.subarray(0, f.end - o), o);
    this.frags.delete(k);
    this.net.say(this, `All pieces have arrived. I put the packet together again: ${f.end} bytes.`, {});
    return { ...p, body: out, off: 0, mf: false, len: 20 + out.length, whole: true };
  }
  deliver(i, p, meta, raw) {
    const { net } = this;
    if (p.proto === PR.ICMP) {
      const c = read.icmp(p.body);
      if (!c) return;
      if (!c.ok) return net.drop(this, "ck", "The ICMP checksum is wrong.", raw, meta, i);
      if (c.type === 8) {
        if (this.isBcast(p.dst)) return;
        if (!this.ping) return net.drop(this, "noping", "An echo request. I am set up not to answer pings.", raw, meta, i);
        net.say(this, "An echo request for me. I send the same data back as an echo reply.", meta);
        const re = make.icmp({ type: 0, id: c.id, seq: c.seq }, c.body);
        net.sim.after(30 + net.sim.rnd() * 90, () => this.send({ src: p.dst, dst: p.src, proto: PR.ICMP }, re, { quiet: true }));
        return;
      }
      if (c.type === 0) {
        this.echoes.get(c.id)?.({ kind: "reply", from: p.src, ttl: p.ttl, seq: c.seq, size: c.body.length + 8, dst: p.dst });
        return;
      }
      if ([3, 5, 11, 12].includes(c.type)) this.gotErr(c, p, meta);
      return;
    }
    if (p.proto === PR.UDP) {
      const u = read.udp(p.body, p);
      if (!u?.ok) return net.drop(this, "ck", "The UDP checksum is wrong.", raw, meta, i);
      const s2 = this.udp.get(u.dport);
      if (!s2 || s2.addr != null && s2.addr !== p.dst) {
        if (this.isBcast(p.dst) || p.dst >>> 28 === 14) return;
        net.drop(this, "noport", `No program waits on UDP port ${u.dport}. I answer with ICMP Port Unreachable.`, raw, meta, i);
        this.icmpErr(p.raw, 3, 3, null, i);
        return;
      }
      s2.fn(u.body, { ip: p.src, port: u.sport, dst: p.dst, ttl: p.ttl, dev: i.name }, s2);
      return;
    }
    if (p.proto === PR.TCP) {
      const t = read.tcp(p.body, p);
      if (!t?.ok) return net.drop(this, "ck", "The TCP checksum is wrong.", raw, meta, i);
      this.tcp.input(p, t, meta, raw, i);
      return;
    }
    this.icmpErr(p.raw, 3, 2, null, i);
  }
  icmpErr(orig, type, code, rest2, i) {
    const p = read.ip4(orig) ?? {};
    if (!p.src || p.src === 0 || this.isBcast(p.src) || (p.off ?? 0) > 0) return;
    if (p.proto === PR.ICMP && ![0, 8, 13, 14].includes(p.body[0])) return;
    if (this.isBcast(p.dst)) return;
    const src = i && this.mine(p.dst) ? p.dst : i?.addrs[0]?.ip;
    this.send({ src, dst: p.src, proto: PR.ICMP, ttl: this.ttl }, make.icmp({ type, code, rest: rest2 ?? [0, 0, 0, 0] }, orig.slice(0, Math.min(orig.length, p.hl + 8 + (type === 3 && code === 4 ? 0 : 0)))), { quiet: true });
  }
  localErr(orig, type, code) {
    const p = read.ip4(orig);
    if (!p) return;
    this.gotErr({ type, code, body: orig, seq: 0 }, { src: p.src, local: true }, {});
  }
  gotErr(c, p, meta) {
    const inner = readInner(c.body);
    if (!inner) return;
    const text2 = errText(c.type, c.code);
    this.net.say(this, `${p.local ? "" : `${ips(p.src)} says: `}${text2}.`, meta, "bad");
    const E = { kind: "error", type: c.type, code: c.code, from: p.src, local: p.local, text: text2, mtu: c.type === 3 && c.code === 4 ? c.seq : void 0, inner };
    if (inner.proto === PR.ICMP) this.echoes.get(inner.id)?.({ ...E, seq: inner.seq });
    else if (inner.proto === PR.UDP) this.udp.get(inner.sport)?.err?.(E);
    else if (inner.proto === PR.TCP) this.tcp.error(E);
  }
  refuse(v, p, i) {
    if (v.rule?.action !== "reject") return;
    if (p.proto === PR.TCP) {
      const t = read.tcp(p.body);
      if (t && !(t.flags & 4)) this.send({ src: p.dst, dst: p.src, proto: PR.TCP }, make.tcp({ src: p.dst, dst: p.src, sport: t.dport, dport: t.sport, seq: 0, ack: t.seq + 1 >>> 0, flags: 20, win: 0 }), { quiet: true, raw: true });
    } else if (p.raw) this.icmpErr(p.raw, 3, 13, null, i);
  }
  // ---------- NAT: many inside addresses share one outside address ----------
  donat(p, o) {
    const pub = o.addrs[0]?.ip;
    if (pub == null) return null;
    if (p.src === pub) return { src: p.src, body: p.body };
    const q = l4(p);
    if (!q) return null;
    const k = [p.proto, p.src, q.sport, p.dst, q.dport].join();
    let m = this.nat.map.get(k);
    if (!m) {
      let port = q.sport;
      while (this.nat.back.has([p.proto, port, p.dst, q.dport].join())) port = this.nat.next++;
      m = { proto: p.proto, ip: p.src, port: q.sport, pub: port, dst: p.dst, dport: q.dport, out: pub, t: 0 };
      this.nat.map.set(k, m);
      this.nat.back.set([p.proto, port, p.dst, q.dport].join(), m);
      this.net.changed("table");
    }
    m.t = this.net.sim.now;
    return { src: pub, body: rewrite(p, { src: pub, dst: p.dst, sport: m.pub }) };
  }
  unnat(p) {
    if (p.proto === PR.ICMP && [3, 11].includes(p.body[0])) {
      const x = readInner(p.body.subarray(8));
      if (!x) return null;
      const m2 = this.nat.back.get([x.proto, x.proto === PR.ICMP ? x.id : x.sport, x.dst, x.proto === PR.ICMP ? x.id : x.dport].join()) ?? (x.proto === PR.ICMP ? [...this.nat.back.values()].find((q2) => q2.proto === 1 && q2.pub === x.id && q2.dst === x.dst) : null);
      if (!m2) return null;
      const inner = p.body.slice(8);
      inner.set(u32(m2.ip), 12);
      inner.set([0, 0], 10);
      inner.set(u16(sum(inner, 0, 20)), 10);
      if (x.proto === PR.ICMP) inner.set(u16(m2.port), 24);
      else inner.set(u16(m2.port), 20);
      return { dst: m2.ip, b: make.ip4({ ...hdr(p), dst: m2.ip }, make.icmp({ type: p.body[0], code: p.body[1], rest: [...p.body.subarray(4, 8)] }, inner)) };
    }
    const q = l4(p);
    if (!q) return null;
    const m = this.nat.back.get([p.proto, q.dport, p.src, q.sport].join());
    if (m) {
      m.t = this.net.sim.now;
      return { dst: m.ip, b: make.ip4({ ...hdr(p), dst: m.ip }, rewrite(p, { src: p.src, dst: m.ip, dport: m.port })) };
    }
    const f = this.nat.fwd.find((x) => (x.proto ?? "tcp") === (p.proto === PR.TCP ? "tcp" : p.proto === PR.UDP ? "udp" : "") && +x.port === q.dport);
    if (!f) return null;
    const to = ip(f.to), tp = +(f.tport ?? f.port);
    this.nat.map.set([p.proto, to, tp, p.src, q.sport].join(), { proto: p.proto, ip: to, port: tp, pub: q.dport, dst: p.src, dport: q.sport, out: p.dst, t: this.net.sim.now, fwd: true });
    this.nat.back.set([p.proto, q.dport, p.src, q.sport].join(), this.nat.map.get([p.proto, to, tp, p.src, q.sport].join()));
    return { dst: to, b: make.ip4({ ...hdr(p), dst: to }, rewrite(p, { src: p.src, dst: to, dport: tp })) };
  }
  // ---------- IPv6 ----------
  send6(P3, bodyOf, o) {
    const { net } = this, uid = o.uid;
    const dst = P3.dst;
    const next = P3.proto === PR.ICMP ? PR.ICMP6 : P3.next ?? P3.proto;
    if (this.mine(dst)) {
      const src2 = P3.src ?? dst;
      this.local(make.ip6({ src: src2, dst, next, hops: 64 }, bodyOf(src2)), uid);
      return null;
    }
    const mc = scope6(dst) === "multicast", ll = scope6(dst) === "link";
    const r = mc || ll ? { dev: o.dev ?? this.first()?.name, via: null } : this.route(dst);
    if (!r || !r.dev) {
      net.say(this, `I have no IPv6 route to ${dst}.`, { uid }, "bad");
      return "ENETUNREACH";
    }
    const i = this.ifs.get(r.dev);
    if (!i?.up) return "ENETDOWN";
    const src = P3.src ?? this.srcFor(dst, r);
    if (!src) return "EADDRNOTAVAIL";
    const body = bodyOf(src);
    if (40 + body.length > i.mtu) return "EMSGSIZE";
    this.out6(i, { src, dst, next, hops: P3.ttl ?? P3.hops ?? 64 }, body, { ...o, via: r.via });
    return null;
  }
  out6(i, h2, body, o) {
    const uid = o.uid ?? this.net.uid();
    const pkt = make.ip6(h2, body);
    const fr = (m) => i.send(make.eth({ dst: m, src: i.mac, type: ET.IP6 }, pkt), { uid, hops: 0 });
    if (scope6(h2.dst) === "multicast") return fr(mcast6mac(h2.dst));
    if (o.l2) return fr(o.l2);
    const n = o.via ?? h2.dst;
    this.resolve6(i, n, (m) => {
      if (m) fr(m);
      else if (o.fail) o.fail("EHOSTUNREACH");
      else if (o.fwd) this.err6(pkt, 1, 3, i);
      else {
        const inner = read.ip6(pkt);
        if (inner) this.got6Err({ type: 1, code: 3 }, { src: h2.src, local: true }, pkt);
      }
    }, uid);
  }
  resolve6(i, a, cb, uid) {
    const { net } = this;
    let e = this.nd.get(a);
    if (e?.state === "REACHABLE" && net.sim.now - e.t > 3e7) e.state = "STALE";
    if (e?.mac && e.state !== "FAILED") return cb(e.mac);
    if (e?.state === "INCOMPLETE") {
      e.q.push(cb);
      return;
    }
    e = { ip: a, dev: i.name, state: "INCOMPLETE", mac: null, t: net.sim.now, q: [cb], n: 0 };
    this.nd.set(a, e);
    net.say(this, `I need the MAC address of ${a}. I ask with a Neighbour Solicitation.`, { uid }, "arp");
    const src = i.addrs6.find((x) => within6(a, x.ip, x.len))?.ip ?? i.addrs6[0]?.ip;
    if (!src) {
      e.state = "FAILED";
      return cb(null);
    }
    const ask = () => {
      if (e.state !== "INCOMPLETE") return;
      if (e.n++ >= 3) {
        e.state = "FAILED";
        e.q.splice(0).forEach((f) => f(null));
        net.changed("table");
        return;
      }
      const dst = solicited(a);
      this.out6(i, { src, dst, next: PR.ICMP6, hops: 255 }, make.ns(src, dst, a, i.mac), {});
      e.timer = net.sim.after(1e6, ask);
    };
    ask();
  }
  learn6(a, m, dev, state) {
    const e = this.nd.get(a) ?? { ip: a, q: [] };
    this.net.sim.cancel(e.timer);
    Object.assign(e, { mac: m, dev, state, t: this.net.sim.now });
    this.nd.set(a, e);
    const q = e.q.splice(0);
    if (q.length) this.net.sim.after(20, () => q.forEach((f) => f(m)));
    this.net.changed("table");
  }
  in6(i, b, eth, meta, raw = b) {
    const { net } = this;
    const p = read.ip6(b);
    if (!p) return;
    const mc = scope6(p.dst) === "multicast";
    const me = this.mine(p.dst) || mc && (p.dst === "ff02::1" || p.dst === "ff02::2" && this.forward || i.addrs6.some((x) => solicited(x.ip) === p.dst));
    if (!me) {
      if (mc) return net.drop(this, "notme", "A multicast for a group that I am not in.", raw, meta, i, true);
      if (this.spoof) return this.relay(i, p, meta);
      if (!this.forward) return net.drop(this, "notmine", `The packet is for ${p.dst}. I am not a router.`, raw, meta, i);
      if (scope6(p.dst) === "link" || scope6(p.src) === "link") return;
      if (p.ttl <= 1) {
        net.drop(this, "ttl", "The hop limit is used up. I tell the sender.", raw, meta, i);
        this.err6(p.raw, 3, 0, i);
        return;
      }
      const r = this.route(p.dst);
      if (!r) {
        net.drop(this, "noroute", `I have no route to ${p.dst}.`, raw, meta, i);
        this.err6(p.raw, 1, 0, i);
        return;
      }
      const o = this.ifs.get(r.dev);
      if (p.len > o.mtu) {
        this.err6(p.raw, 2, 0, i, u32(o.mtu));
        return;
      }
      net.say(this, `${p.dst}: out of ${o.name}. Hop limit ${p.ttl} becomes ${p.ttl - 1}.`, meta);
      net.sim.after(40, () => this.out6(o, { src: p.src, dst: p.dst, next: p.next, hops: p.ttl - 1, flow: p.flow }, p.body, { uid: meta.uid, via: r.via, fwd: true }));
      return;
    }
    if (p.next === PR.ICMP6) {
      const c = read.icmp6(p.body, p);
      if (!c?.ok) return;
      if (c.type === 135) {
        const own = i.addrs6.find((x) => x.ip === c.target);
        if (!own) return;
        if (c.ll) this.learn6(p.src, c.ll, i.name, "STALE");
        net.say(this, `${c.target} is my address. I answer with a Neighbour Advertisement.`, meta, "arp");
        const to = p.src === "::" ? "ff02::1" : p.src;
        net.sim.after(60, () => this.out6(i, { src: c.target, dst: to, next: PR.ICMP6, hops: 255 }, make.na(c.target, to, c.target, i.mac, { router: this.forward }), { l2: c.ll }));
        return;
      }
      if (c.type === 136) {
        if (c.ll && this.nd.has(c.target)) this.learn6(c.target, c.ll, i.name, "REACHABLE");
        return;
      }
      if (c.type === 133) {
        if (this.forward && i.ra) this.sendRA(i);
        return;
      }
      if (c.type === 134) {
        if (!this.forward && scope6(p.src) === "link") {
          if (c.ll) this.learn6(p.src, c.ll, i.name, "STALE");
          for (const x of c.prefixes ?? []) if (x.len === 64) {
            const a = eui64(x.ip, i.mac);
            if (!i.addrs6.some((y) => y.ip === a)) {
              i.addrs6.unshift({ ip: a, len: 64, auto: true, ra: true });
              net.say(this, `The router ${p.src} announces ${x.ip}/64. I build my own address from it: ${a}.`, meta, "good");
              net.changed("config");
            }
          }
          if (c.life && !this.routes6.some((r) => r.ra && r.via === p.src)) this.routes6.push({ net: "::", len: 0, via: p.src, dev: i.name, metric: 1024, ra: true });
        }
        return;
      }
      if (c.type === 128) {
        if (!this.ping || mc) return;
        const re = make.icmp6({ src: p.dst, dst: p.src, type: 129, rest: [...u16(c.id), ...u16(c.seq)] }, c.body);
        net.sim.after(60, () => this.send({ src: p.dst, dst: p.src, proto: PR.ICMP6 }, re, { dev: i.name, quiet: true }));
        return;
      }
      if (c.type === 129) {
        this.echoes.get(c.id)?.({ kind: "reply", from: p.src, ttl: p.ttl, seq: c.seq, size: c.body.length + 8, dst: p.dst });
        return;
      }
      if (c.type < 128) this.got6Err(c, p, c.body);
      return;
    }
    if (p.next === PR.UDP) {
      const u = read.udp(p.body, p);
      if (!u?.ok) return;
      const s2 = this.udp.get(u.dport);
      if (!s2) {
        if (!mc) this.err6(p.raw, 1, 4, i);
        return;
      }
      s2.fn(u.body, { ip: p.src, port: u.sport, dst: p.dst, ttl: p.ttl, dev: i.name }, s2);
      return;
    }
    if (p.next === PR.TCP) {
      const t = read.tcp(p.body, p);
      if (t?.ok) this.tcp.input(p, t, meta, raw, i);
    }
  }
  err6(orig, type, code, i, rest2) {
    const p = read.ip6(orig);
    if (!p || scope6(p.src) === "multicast") return;
    const r = scope6(p.src) === "link" ? { dev: i.name } : this.route(p.src);
    if (!r) return;
    const src = this.srcFor(p.src, r);
    this.send({ src, dst: p.src, proto: PR.ICMP6 }, make.icmp6({ src, dst: p.src, type, code, rest: rest2 ? [...rest2] : [0, 0, 0, 0] }, orig.slice(0, 1200)), { dev: i.name, quiet: true });
  }
  got6Err(c, p, body) {
    const q = read.ip6(body);
    if (!q) return;
    const text2 = { "1,0": "No route to destination", "1,3": "Destination unreachable: Address unreachable", "1,4": "Destination unreachable: Port unreachable", "3,0": "Time exceeded: Hop limit", "2,0": "Packet too big" }[`${c.type},${c.code}`] ?? "Destination unreachable";
    const E = { kind: "error", type: c.type === 3 ? 11 : 3, code: c.type === 3 ? 0 : c.code === 4 ? 3 : c.code === 0 ? 0 : 1, from: p.src, local: p.local, text: text2 };
    if (q.next === PR.ICMP6) this.echoes.get(g16(q.body, 4))?.({ ...E, seq: g16(q.body, 6) });
    else if (q.next === PR.UDP) this.udp.get(g16(q.body, 0))?.err?.(E);
    else if (q.next === PR.TCP) this.tcp.error({ ...E, inner: { proto: 6, sport: g16(q.body, 0), dport: g16(q.body, 2), dst: q.dst } });
  }
  // ---------- for programs ----------
  // One echo request. cb gets { kind: reply | error | timeout | local, from, ttl, seq, rtt (µs) }
  echo({ dst, id, seq = 1, size = 56, ttl, df, timeout = 1e6, dev, src, tos }, cb) {
    const { net } = this;
    const six = isV6(dst);
    const key = id;
    let L = this.echoes.get(key);
    if (!L) {
      const W = /* @__PURE__ */ new Map();
      L = (e) => {
        const w2 = W.get(e.seq);
        if (!w2) return;
        if (!(e.kind === "error" && w2.soft)) W.delete(e.seq);
        net.sim.cancel(w2.timer);
        w2.cb({ ...e, rtt: net.sim.now - w2.t0 });
        if (!W.size && this.echoes.get(key) === L) this.echoes.delete(key);
      };
      L.W = W;
      this.echoes.set(key, L);
    }
    const t0 = net.sim.now;
    const w = { cb: (e) => {
      net.pinged(this, dst, e);
      cb(e);
    }, t0 };
    L.W.set(seq, w);
    const pat = Uint8Array.from({ length: Math.max(0, size) }, (_, k) => (this.os === "windows" ? 97 + k % 23 : k < 16 ? 0 : k) & 255);
    if (size >= 16 && this.os !== "windows") {
      const s2 = net.epoch / 1e3 + t0 / 1e6;
      const sec = Math.floor(s2), us = Math.floor((s2 - sec) * 1e6);
      pat.set([sec & 255, sec >>> 8 & 255, sec >>> 16 & 255, sec >>> 24 & 255, 0, 0, 0, 0, us & 255, us >>> 8 & 255, us >>> 16 & 255, 0, 0, 0, 0, 0]);
    }
    const uid = net.uid();
    w.timer = net.sim.after(timeout, () => {
      L.W.delete(seq);
      if (!L.W.size && this.echoes.get(key) === L) this.echoes.delete(key);
      w.cb({ kind: "timeout", seq, rtt: timeout });
    });
    const err = this.send({ dst, src, proto: PR.ICMP, ttl, df: df ?? (this.os !== "windows" && !six ? "want" : false), tos }, (s2) => six ? make.icmp6({ src: s2, dst, type: 128, rest: [...u16(id), ...u16(seq)] }, pat) : make.icmp({ type: 8, id, seq }, pat), { uid, dev, frag: true });
    if (err) {
      net.sim.cancel(w.timer);
      L.W.delete(seq);
      if (!L.W.size) this.echoes.delete(key);
      w.cb({ kind: "local", err, seq, rtt: 0 });
    }
    return uid;
  }
  udpOpen(port, fn, o = {}) {
    const p = port || this.port();
    if (this.udp.has(p)) return null;
    const s2 = { port: p, fn, addr: o.addr ?? null, err: o.err, name: o.name, pid: o.pid, server: !!port, close: () => {
      if (this.udp.get(p) === s2) this.udp.delete(p);
    }, send: (dst, dport, data2, x = {}) => {
      const b = typeof data2 === "string" ? utf(data2) : data2;
      return this.send({ dst, src: x.src, proto: PR.UDP, ttl: x.ttl, df: x.df ?? true }, (src) => make.udp({ src, dst, sport: p, dport }, b), x);
    } };
    this.udp.set(p, s2);
    return s2;
  }
  toJSON() {
    const o = { ...this.base(), os: this.os };
    const I = {};
    for (const i of this.ifs.values()) {
      if (i.name === "lo") continue;
      const x = { mac: i.mac, ip: i.addrs.filter((a) => !a.dhcp && !a.auto).map((a) => `${ips(a.ip)}/${a.len}`), ip6: i.addrs6.filter((a) => !a.auto).map((a) => `${a.ip}/${a.len}`), max: i.max, mtu: i.mtu };
      if (!i.up) x.up = false;
      if (i.dhcp) x.dhcp = true;
      if (i.ra) x.ra = true;
      if (i.force) x.force = i.force;
      if (i.duplex !== "full") x.duplex = i.duplex;
      if (i.wifi) x.wifi = { ...i.wifi };
      I[i.name] = x;
    }
    o.ifs = I;
    o.routes = this.routes.filter((r) => !r.dhcp).map((r) => [`${ips(r.net)}/${r.len}`, r.via != null ? ips(r.via) : null, r.dev, r.metric]);
    o.routes.push(...this.routes6.filter((r) => !r.ra).map((r) => [`${r.net}/${r.len}`, r.via, r.dev, r.metric]));
    const st = [...this.arp].filter(([, e]) => e.state === "PERMANENT");
    if (st.length) o.arp = Object.fromEntries(st.map(([k, e]) => [k, e.mac]));
    if (this.dns.length) o.dns = this.dns;
    if (Object.keys(this.names).length) o.hosts = this.names;
    if (Object.keys(this.cfg.services).length) o.services = this.cfg.services;
    if (!this.v6) o.v6 = false;
    if (!this.ping) o.ping = false;
    if (this.forward) o.forward = true;
    if (this.nat) o.nat = { out: this.nat.out, fwd: this.nat.fwd };
    if (this.filter) {
      o.rules = this.filter.rules.map(({ hits, ...r }) => r);
      o.policy = this.filter.policy;
    }
    if (this.infilter) o.input = { rules: this.infilter.rules.map(({ hits, ...r }) => r), policy: this.infilter.policy };
    if (this.dhcpd) o.dhcpd = this.dhcpd;
    if (this.zone) o.zone = this.zone;
    if (this.user) o.user = this.user;
    return o;
  }
};
var isGroup6 = (m) => m.startsWith("33:33");
var best = (L) => L.sort((a, b) => b.len - a.len || a.metric - b.metric)[0] ?? null;
var hdr = (p) => ({ src: p.src, dst: p.dst, proto: p.proto, ttl: p.ttl, id: p.id, df: p.df, mf: p.mf, off: p.off, tos: p.tos });
var l4 = (p) => {
  if (p.off) return null;
  const b = p.body;
  if (p.proto === PR.TCP || p.proto === PR.UDP) return b.length < 4 ? null : { sport: g16(b, 0), dport: g16(b, 2) };
  if (p.proto === PR.ICMP && [0, 8].includes(b[0]) && b.length >= 8) return { sport: g16(b, 4), dport: g16(b, 4) };
  return null;
};
function rewrite(p, { src, dst, sport, dport }) {
  const b = p.body.slice();
  if (p.proto === PR.ICMP) {
    if (sport !== void 0 || dport !== void 0) b.set(u16(sport ?? dport), 4);
    b.set([0, 0], 2);
    b.set(u16(sum(b)), 2);
    return b;
  }
  if (sport !== void 0) b.set(u16(sport), 0);
  if (dport !== void 0) b.set(u16(dport), 2);
  const o = p.proto === PR.TCP ? 16 : 6;
  b.set([0, 0], o);
  let s2 = 0;
  for (const x of [src, dst]) s2 += (x >>> 16) + (x & 65535);
  s2 += p.proto + b.length;
  b.set(u16(sum(b, 0, b.length, s2) || (p.proto === PR.UDP ? 65535 : 0)), o);
  return b;
}
function readInner(b) {
  if (b.length < 28 || b[0] >> 4 !== 4) return null;
  const hl = (b[0] & 15) * 4;
  const proto = b[9];
  const o = { proto, src: (b[12] << 24 | b[13] << 16 | b[14] << 8 | b[15]) >>> 0, dst: (b[16] << 24 | b[17] << 16 | b[18] << 8 | b[19]) >>> 0 };
  if (proto === PR.ICMP) return { ...o, id: g16(b, hl + 4), seq: g16(b, hl + 6) };
  return { ...o, sport: g16(b, hl), dport: g16(b, hl + 2) };
}
var errText = (t, c) => t === 11 ? c ? "Fragment reassembly time exceeded" : "Time to live exceeded" : t === 3 ? { 0: "Destination Net Unreachable", 1: "Destination Host Unreachable", 2: "Destination Protocol Unreachable", 3: "Destination Port Unreachable", 4: "Frag needed and DF set", 9: "Destination Net Prohibited", 10: "Destination Host Prohibited", 13: "Packet filtered" }[c] ?? `Destination Unreachable, Bad Code: ${c}` : t === 5 ? "Redirect Host" : `ICMP type ${t} code ${c}`;

// src/kits/net/dissect.js
var OUI = { "52:54:00": "QEMU virtual card", "00:0c:29": "VMware", "00:50:56": "VMware", "08:00:27": "VirtualBox", "00:15:5d": "Microsoft Hyper-V", "b8:27:eb": "Raspberry Pi Foundation", "dc:a6:32": "Raspberry Pi Trading", "e4:5f:01": "Raspberry Pi Trading", "00:1b:21": "Intel", "00:80:77": "Brother", "00:00:5e": "IANA", "02:42:ac": "Docker container" };
var maker = (m) => OUI[m.slice(0, 8)] ?? (parseInt(m.slice(0, 2), 16) & 2 ? "made up by software" : "unknown maker");
var SVC = { 20: "ftp-data", 21: "ftp", 22: "ssh", 23: "telnet", 25: "smtp", 53: "domain", 67: "bootps", 68: "bootpc", 80: "http", 110: "pop3", 123: "ntp", 143: "imap", 161: "snmp", 389: "ldap", 443: "https", 445: "microsoft-ds", 554: "rtsp", 3306: "mysql", 3389: "ms-wbt-server", 5432: "postgresql", 9100: "jetdirect" };
var service = (p) => SVC[p] ?? null;
var PROTO = { 1: "ICMP", 2: "IGMP", 6: "TCP", 17: "UDP", 58: "ICMPv6" };
var sv = (p) => p + (SVC[p] ? ` (${SVC[p]})` : "");
var h4 = (n) => "0x" + n.toString(16).padStart(4, "0");
var icmpName = (t, c) => ({ 0: "Echo reply", 3: errText(3, c), 5: "Redirect", 8: "Echo request", 11: errText(11, c) })[t] ?? `Type ${t}`;
var icmp6Name = (t, c) => ({ 1: "Destination unreachable", 2: "Packet too big", 3: "Time exceeded", 128: "Echo request", 129: "Echo reply", 133: "Router Solicitation", 134: "Router Advertisement", 135: "Neighbour Solicitation", 136: "Neighbour Advertisement" }[t] ?? `Type ${t}`) + (c ? ` (code ${c})` : "");
function dissect(b) {
  const layers2 = [];
  const L = (id, name, osi, off, len, sum2) => {
    const l = { id, name, osi, off, len, sum: sum2, fields: [] };
    layers2.push(l);
    return (k, nm, v, o2, n, why, sub) => {
      l.fields.push({ k, name: nm, v: String(v), off: off + o2, len: n, why, sub });
      return l;
    };
  };
  const e = read.eth(b);
  const R2 = { layers: layers2, proto: "?", src: "", dst: "", info: "" };
  if (!e) {
    L("data", "Bytes", 0, 0, b.length, "Too short for a frame")("raw", "Bytes", hex(b), 0, b.length, "Not even a full Ethernet header.");
    return R2;
  }
  const f = L("eth", "Ethernet", 2, 0, 14, `${e.src} to ${e.dst === BCAST ? "everybody" : e.dst}`);
  R2.src = e.src;
  R2.dst = e.dst;
  f("dst", "Destination MAC", e.dst, 0, 6, e.dst === BCAST ? "All bits are 1. That means everybody in this network (broadcast)." : isGroup(e.dst) ? "A group address (multicast). Cards that belong to the group accept it." : `The network card that should take the frame. It changes at every router. Maker: ${maker(e.dst)}.`);
  f("src", "Source MAC", e.src, 6, 6, `The card that sent the frame on this cable. Switches learn from this field. Maker: ${maker(e.src)}.`);
  if (e.vlan) {
    f("type", "Type", "0x8100 (802.1Q)", 12, 2, "A VLAN tag follows, 4 extra bytes.");
    const t = L("vlan", "VLAN tag (802.1Q)", 2, 14, 4, `VLAN ${e.vlan}`);
    t("prio", "Priority", e.prio, 0, 1, "From 0 to 7. Voice traffic often gets a higher one.");
    t("vid", "VLAN ID", e.vlan, 0, 2, "The virtual network that this frame belongs to. 12 bits, so 1 to 4094.");
    t("type", "Type", tn(e.type), 2, 2, "What comes after the tag.");
  } else f("type", "Type", tn(e.type), 12, 2, "What is inside. 0x0800 is IPv4, 0x0806 is ARP, 0x86dd is IPv6.");
  const o = e.off;
  if (e.type === ET.ARP) arp(b, e, o, L, R2);
  else if (e.type === ET.IP) ip4(b, e, o, L, R2);
  else if (e.type === ET.IP6) ip62(b, e, o, L, R2);
  else {
    R2.proto = tn(e.type);
    R2.info = `${e.body.length} bytes`;
    if (e.body.length) L("data", "Data", 7, o, e.body.length, `${e.body.length} bytes`)("data", "Content", hex(e.body.subarray(0, 32)), 0, e.body.length, "A protocol that this view does not know.");
  }
  const end = Math.max(...layers2.map((l) => l.off + l.len));
  if (b.length > end) L("pad", "Padding", 2, end, b.length - end, `${b.length - end} empty bytes`)("pad", "Filling", "00 ...", 0, b.length - end, "An Ethernet frame has at least 64 bytes, with the 4 bytes of its checksum. Short ones are filled up with zeros.");
  return R2;
}
var tn = (t) => `0x${t.toString(16).padStart(4, "0")}` + ({ 2048: " (IPv4)", 2054: " (ARP)", 34525: " (IPv6)", 33024: " (802.1Q)" }[t] ?? "");
function arp(b, e, o, L, R2) {
  const a = read.arp(e.body);
  if (!a) return;
  const f = L("arp", "ARP", 2, o, 28, a.op === 1 ? `Who has ${ips(a.tip)}?` : `${ips(a.sip)} is at ${a.smac}`);
  R2.proto = "ARP";
  R2.src = ips(a.sip);
  R2.dst = ips(a.tip);
  R2.info = a.op === 1 ? a.sip === a.tip ? `Gratuitous ARP for ${ips(a.sip)}` : `Who has ${ips(a.tip)}? Tell ${ips(a.sip)}` : `${ips(a.sip)} is at ${a.smac}`;
  f("hw", "Hardware type", "1 (Ethernet)", 0, 2, "Which kind of network this is.");
  f("pt", "Protocol type", "0x0800 (IPv4)", 2, 2, "For which kind of address somebody asks.");
  f("len", "Address sizes", "6 and 4", 4, 2, "A MAC address has 6 bytes, an IPv4 address has 4.");
  f("op", "Operation", a.op === 1 ? "1 (request)" : `${a.op} (reply)`, 6, 2, a.op === 1 ? "A question to everybody." : "An answer. ARP has no proof that it is true, and most computers believe it.");
  f("smac", "Sender MAC", a.smac, 8, 6, "The card of the sender. This is what the receiver writes into its ARP cache.");
  f("sip", "Sender IP", ips(a.sip), 14, 4, "The IP address that belongs to the MAC address above, or so the sender says.");
  f("tmac", "Target MAC", a.tmac, 18, 6, a.op === 1 ? "All zeros: this is what the sender wants to know." : "The computer that asked.");
  f("tip", "Target IP", ips(a.tip), 24, 4, a.op === 1 ? "The address that the sender is looking for." : "The IP address of the computer that asked.");
}
function ip4(b, e, o, L, R2, inside) {
  const p = read.ip4(e.body);
  if (!p) {
    if (inside) return;
    const f = L("bad", "IPv4 (damaged)", 3, o, e.body.length, "Cannot be read");
    f("raw", "Bytes", hex(e.body.subarray(0, 20)), 0, Math.min(20, e.body.length), "The header does not make sense.");
    return;
  }
  R2.src = ips(p.src);
  R2.dst = ips(p.dst);
  R2.proto = PROTO[p.proto] ?? "IPv4";
  R2.ttl = p.ttl;
  const x = L(inside ? "inner" : "ip", inside ? "The packet that had the problem" : "IPv4", 3, o, p.hl, `${ips(p.src)} to ${ips(p.dst)}`);
  x("ver", "Version", 4, 0, 1, "IP version 4.");
  x("hl", "Header length", `${p.hl} bytes`, 0, 1, "Written as a number of 4-byte words. 5 words are 20 bytes, the normal size.");
  x("tos", "DSCP and ECN", "0x" + p.tos.toString(16).padStart(2, "0"), 1, 1, "Wishes about priority. Mostly 0.");
  x("len", "Total length", `${p.len} bytes`, 2, 2, "The size of the packet with this header, but without Ethernet.");
  x("id", "Identification", `${p.id} (${h4(p.id)})`, 4, 2, "If a packet is cut into pieces, all pieces have the same number here.");
  x("df", "Flags", [p.df && "Don't fragment", p.mf && "More fragments"].filter(Boolean).join(", ") || "none", 6, 1, "Don't fragment: routers must not cut this packet. More fragments: this is a piece, and more will follow.");
  x("off", "Fragment offset", p.off, 6, 2, p.off || p.mf ? "Where this piece belongs in the whole packet, in bytes." : "0: the packet is not cut.");
  x("ttl", "Time to live (TTL)", p.ttl, 8, 1, "Every router takes away 1. At 0 the packet is thrown away, so nothing can run in circles for ever.");
  x("proto", "Protocol", `${p.proto} (${PROTO[p.proto] ?? "other"})`, 9, 1, "Who gets the content: 1 is ICMP, 6 is TCP, 17 is UDP.");
  x("ck", "Header checksum", `${h4(p.ck)} (${p.ok ? "correct" : "WRONG"})`, 10, 2, "Finds damage in this header. Routers must calculate it again, because the TTL changes.");
  x("src", "Source address", ips(p.src), 12, 4, "The computer that sent the packet. It stays the same on the whole way, unless NAT changes it.");
  x("dst", "Destination address", ips(p.dst), 16, 4, "Where the packet should go. Routers read this field.");
  const q = o + p.hl;
  const B = p.body;
  if (p.off || p.mf && inside) {
    frag(L, q, B, p, R2);
    return;
  }
  if (p.mf) R2.info = `Fragment 1, `;
  if (inside && B.length < 8) return;
  upper(b, p, q, B, L, R2, inside);
  if (p.mf) R2.info = `Fragment (id ${p.id}, bytes 0 to ${B.length - 1}, more to come)`;
}
function frag(L, q, B, p, R2) {
  R2.info = `Fragment (id ${p.id}, bytes ${p.off} to ${p.off + B.length - 1}${p.mf ? ", more to come" : ", the last piece"})`;
  L("data", "Piece of the content", 4, q, B.length, `${B.length} bytes`)("data", "Bytes", hex(B.subarray(0, 24)) + (B.length > 24 ? "..." : ""), 0, B.length, "Only the first piece has the header of the next layer. This is a later one.");
}
function upper(b, p, q, B, L, R2, inside) {
  if (p.proto === PR.ICMP) {
    const c = read.icmp(B);
    if (!c) return;
    const nm = icmpName(c.type, c.code), f = L("icmp", "ICMP", 3, q, 8, nm);
    f("type", "Type", `${c.type} (${{ 0: "echo reply", 3: "destination unreachable", 5: "redirect", 8: "echo request", 11: "time exceeded" }[c.type] ?? "other"})`, 0, 1, "What this message is about. 8 is the question of ping, 0 is the answer.");
    f("code", "Code", c.code, 1, 1, c.type === 3 ? "0 network, 1 host, 3 port, 4 too big, 13 forbidden." : "Details to the type. Often 0.");
    f("ck", "Checksum", `${h4(c.ck)}${inside ? "" : ` (${c.ok ? "correct" : "WRONG"})`}`, 2, 2, "Finds damage in the ICMP message.");
    if ([0, 8].includes(c.type)) {
      f("id", "Identifier", c.id, 4, 2, "Shows which ping program the answer belongs to.");
      f("seq", "Sequence number", c.seq, 6, 2, "Counts up with every ping, so lost ones are noticed.");
      R2.info ||= `${nm}, id ${c.id}, seq ${c.seq}, ttl ${p.ttl}`;
      if (c.body.length && !inside) L("data", "Data", 7, q + 8, c.body.length, `${c.body.length} bytes`)("data", "Content", show2(c.body), 0, c.body.length, "Filling. The other computer has to send exactly the same back.");
    } else {
      f("rest", c.type === 3 && c.code === 4 ? "MTU of the next network" : "Unused", c.type === 3 && c.code === 4 ? c.seq : 0, 4, 4, c.type === 3 && c.code === 4 ? "The largest packet that fits. The sender should make its packets smaller." : "Always 0 here.");
      R2.info ||= nm;
      const S = { ...R2 };
      ip4(b, { body: c.body.length >= 20 ? fit(c.body) : c.body }, q + 8, L, R2, true);
      Object.assign(R2, { src: S.src, dst: S.dst, proto: S.proto, info: S.info, ttl: S.ttl });
    }
    return;
  }
  if (p.proto === PR.UDP) {
    const u = read.udp(B, p) ?? (B.length >= 8 ? { sport: g16(B, 0), dport: g16(B, 2), len: g16(B, 4), ck: g16(B, 6), ok: true, body: new Uint8Array(0) } : null);
    if (!u) return;
    const f = L("udp", "UDP", 4, q, 8, `Port ${u.sport} to ${u.dport}`);
    f("sport", "Source port", sv(u.sport), 0, 2, "The program that sent this. A random high number for a client.");
    f("dport", "Destination port", sv(u.dport), 2, 2, "The program that should get it.");
    f("len", "Length", `${u.len} bytes`, 4, 2, "Header and content together.");
    f("ck", "Checksum", `${h4(u.ck)}${inside ? "" : ` (${u.ok ? "correct" : "WRONG"})`}`, 6, 2, "Covers the content and the IP addresses.");
    R2.sport = u.sport;
    R2.dport = u.dport;
    R2.info ||= `${sv(u.sport)} to ${sv(u.dport)}, ${u.body.length} bytes`;
    if (inside || !u.body.length) return;
    if ([53].includes(u.sport) || u.dport === 53) {
      const d = read.dns(u.body);
      if (d) return dns(d, q + 8, u.body, L, R2);
    }
    if ([67, 68].includes(u.sport) && [67, 68].includes(u.dport)) {
      const d = read.dhcp(u.body);
      if (d) return dhcp(d, q + 8, u.body, L, R2);
    }
    data(L, q + 8, u.body);
    return;
  }
  if (p.proto === PR.TCP) {
    let t = read.tcp(B, p);
    if (!t && inside && B.length >= 8) {
      const f2 = L("tcp", "TCP (first 8 bytes)", 4, q, 8, `Port ${g16(B, 0)} to ${g16(B, 2)}`);
      f2("sport", "Source port", sv(g16(B, 0)), 0, 2, "The program that sent this.");
      f2("dport", "Destination port", sv(g16(B, 2)), 2, 2, "The program that should get it.");
      f2("seq", "Sequence number", g32(B, 4), 4, 4, "The position in the data stream.");
      return;
    }
    if (!t) return;
    const F = flags(t.flags).join(", ") || "none", f = L("tcp", "TCP", 4, q, t.hl, `Port ${t.sport} to ${t.dport}, ${F}`);
    f("sport", "Source port", sv(t.sport), 0, 2, "The program that sent this. A random high number for a client.");
    f("dport", "Destination port", sv(t.dport), 2, 2, "The program that should get it. 80 is a web server, 22 is SSH.");
    f("seq", "Sequence number", t.seq, 4, 4, "The number of the first byte in this segment. It starts at a random number.");
    f("ack", "Acknowledgement number", t.ack, 8, 4, "Everything before this number has arrived. Only valid with the flag ACK.");
    f("hl", "Header length", `${t.hl} bytes`, 12, 1, "20 bytes, or more with options.");
    f("flags", "Flags", F, 13, 1, "SYN starts, ACK confirms, PSH delivers now, FIN ends, RST cuts off.");
    f("win", "Window", t.win, 14, 2, "How much more the sender of this segment is ready to receive.");
    f("ck", "Checksum", `${h4(t.ck)}${inside ? "" : ` (${t.ok ? "correct" : "WRONG"})`}`, 16, 2, "Covers the header, the content and the IP addresses.");
    f("urg", "Urgent pointer", g16(B, 18), 18, 2, "Almost never used.");
    if (t.hl > 20) f("opts", "Options", [t.opts.mss && `MSS ${t.opts.mss}`, t.opts.wscale !== void 0 && `window scale ${t.opts.wscale}`, t.opts.sack && "SACK allowed"].filter(Boolean).join(", "), 20, t.hl - 20, "MSS: the largest piece of data per segment. The others make TCP faster.");
    R2.sport = t.sport;
    R2.dport = t.dport;
    R2.info ||= `${sv(t.sport)} to ${sv(t.dport)} [${F}] seq ${t.seq}${t.flags & 16 ? ` ack ${t.ack}` : ""}${t.body.length ? `, ${t.body.length} bytes` : ""}`;
    if (t.body.length && !inside) data(L, q + t.hl, t.body, [80, 8080].includes(t.sport) || [80, 8080].includes(t.dport) ? "HTTP" : null, R2);
    return;
  }
  if (B.length) data(L, q, B);
}
var show2 = (b) => {
  const s2 = Array.from(b.subarray(0, 200), (x) => x >= 32 && x < 127 ? String.fromCharCode(x) : ".").join("");
  return s2 + (b.length > 200 ? "..." : "");
};
var fit = (b) => {
  const len = g16(b, 2);
  if (len <= b.length) return b;
  const c = b.slice();
  c[2] = b.length >> 8;
  c[3] = b.length & 255;
  return c;
};
function data(L, q, B, name, R2) {
  const s2 = text(B.subarray(0, 600));
  const pr = !/[^\x09\x0a\x0d\x20-\x7e]/.test(s2);
  const f = L("data", name ?? "Data", 7, q, B.length, pr ? s2.split("\r\n")[0].slice(0, 60) : `${B.length} bytes`);
  if (pr && name === "HTTP") {
    R2.proto = "HTTP";
    R2.info = s2.split("\r\n")[0].slice(0, 90);
    let o = 0;
    for (const l of s2.split("\r\n").slice(0, 14)) {
      if (l) f("line", o ? "Line" : "First line", l.slice(0, 160), o, l.length, o ? "A header line, or the content after the empty line." : "What the browser wants, or how the server answers.");
      o += l.length + 2;
    }
  } else f("data", "Content", pr ? s2 : show2(B), 0, B.length, pr ? "Plain text. Everybody on the way can read it." : "Not readable as text.");
}
function dns(d, q, B, L, R2) {
  R2.proto = "DNS";
  R2.info = d.qr ? `Answer: ${d.q?.name} ${d.rcode === 3 ? "does not exist" : d.an.map((a) => `${a.type} ${a.data}`).join(", ") || "no record"}` : `Question: ${d.q?.type} ${d.q?.name}`;
  const f = L("dns", "DNS", 7, q, B.length, R2.info);
  f("id", "Transaction ID", h4(d.id), 0, 2, "The answer has the same number as the question.");
  f("fl", "Flags", `${d.qr ? "answer" : "question"}${d.aa ? ", authoritative" : ""}, code ${d.rcode}`, 2, 2, "Code 0 is fine, 3 means that the name does not exist.");
  if (d.q) f("q", "Question", `${d.q.name} (${d.q.type})`, 12, Math.min(B.length - 12, d.q.name.length + 6), "A is an IPv4 address, AAAA an IPv6 address, MX a mail server.");
  for (const a of d.an) f("an", "Answer", `${a.name}: ${a.data} (${a.type}, keep for ${a.ttl} s)`, 12, B.length - 12, "The record from the server, and how long it may be kept.");
}
function dhcp(d, q, B, L, R2) {
  R2.proto = "DHCP";
  R2.info = `${d.kind[0] + d.kind.slice(1).toLowerCase()}${d.yi ? ` ${ips(d.yi)}` : d.want ? ` ${ips(d.want)}` : ""}`;
  const f = L("dhcp", "DHCP", 7, q, B.length, R2.info);
  f("kind", "Message", d.kind, 240, 3, "Discover, Offer, Request, Acknowledge: four steps to an address.");
  f("xid", "Transaction ID", "0x" + d.xid.toString(16).padStart(8, "0"), 4, 4, "Keeps the conversations of several computers apart.");
  f("yi", "Your address", ips(d.yi), 16, 4, "The address that the server offers.");
  f("ch", "Client MAC", d.chaddr, 28, 6, "The computer that wants an address.");
  if (d.mask) f("mask", "Subnet mask", ips(d.mask), 240, B.length - 240, "How large the network is.");
  if (d.router) f("gw", "Router", ips(d.router), 240, B.length - 240, "The default gateway.");
  if (d.dns) f("dns", "DNS server", ips(d.dns), 240, B.length - 240, "Who translates names.");
  if (d.lease) f("lease", "Lease time", `${d.lease} s`, 240, B.length - 240, "After half of this time the computer asks again.");
  if (d.host) f("host", "Host name", d.host, 240, B.length - 240, "The name that the computer tells the server.");
}
function ip62(b, e, o, L, R2) {
  const p = read.ip6(e.body);
  if (!p) return;
  const sc = { link: "only for this network (link-local)", multicast: "a group", global: "valid on the whole internet", unique: "private, only for the own organisation", host: "the computer itself" };
  R2.src = p.src;
  R2.dst = p.dst;
  R2.proto = PROTO[p.next] ?? "IPv6";
  R2.ttl = p.ttl;
  const x = L("ip6", "IPv6", 3, o, 40, `${p.src} to ${p.dst}`);
  x("ver", "Version", 6, 0, 1, "IP version 6.");
  x("flow", "Flow label", "0x" + p.flow.toString(16).padStart(5, "0"), 1, 3, "Marks packets that belong together.");
  x("len", "Payload length", `${p.len - 40} bytes`, 4, 2, "Everything after this header. The header always has 40 bytes.");
  x("next", "Next header", `${p.next} (${PROTO[p.next] ?? "other"})`, 6, 1, "What comes next. The same numbers as in IPv4, but ICMPv6 is 58.");
  x("ttl", "Hop limit", p.ttl, 7, 1, "The same as the TTL of IPv4. There is no checksum in this header.");
  x("src", "Source address", p.src, 8, 16, `128 bits. This one is ${sc[scope6(p.src)]}.`);
  x("dst", "Destination address", p.dst, 24, 16, `This one is ${sc[scope6(p.dst)]}. IPv6 has no broadcast.`);
  const q = o + 40, B = p.body;
  if (p.next !== PR.ICMP6) return upper(b, p, q, B, L, R2);
  const c = read.icmp6(B, p);
  if (!c) return;
  const nm = icmp6Name(c.type, c.code);
  R2.info = [135, 136].includes(c.type) ? `${nm} ${c.target}${c.type === 136 && c.ll ? ` is at ${c.ll}` : ""}` : [128, 129].includes(c.type) ? `${nm}, id ${c.id}, seq ${c.seq}, hop limit ${p.ttl}` : c.type === 134 ? `${nm} ${(c.prefixes ?? []).map((k) => `${k.ip}/${k.len}`).join(", ")}` : nm;
  const f = L("icmp6", "ICMPv6", 3, q, B.length, nm);
  f("type", "Type", `${c.type} (${icmp6Name(c.type, 0)})`, 0, 1, "IPv6 uses ICMPv6 also for the work of ARP.");
  f("code", "Code", c.code, 1, 1, "Details to the type.");
  f("ck", "Checksum", `${h4(c.ck)} (${c.ok ? "correct" : "WRONG"})`, 2, 2, "Covers the message and both IPv6 addresses.");
  if (c.target) f("target", "Target address", c.target, 8, 16, c.type === 135 ? "Whose MAC address is wanted?" : "The address that this answer is about.");
  if (c.ll) f("ll", "MAC address", c.ll, 24, 8, "The network card that belongs to it.");
  for (const k of c.prefixes ?? []) f("prefix", "Prefix", `${k.ip}/${k.len}`, 16, B.length - 16, "Computers build their own address from this first half.");
  if ([128, 129].includes(c.type)) {
    f("id", "Identifier", c.id, 4, 2, "Shows which ping program the answer belongs to.");
    f("seq", "Sequence number", c.seq, 6, 2, "Counts up with every ping.");
  }
}
function dumpLine(b, { link = false } = {}) {
  const e = read.eth(b);
  if (!e) return "[|ether]";
  const hd = link ? `${e.src} > ${e.dst === BCAST ? "Broadcast" : e.dst}, ethertype ${{ 2048: "IPv4", 2054: "ARP", 34525: "IPv6" }[e.type] && !e.vlan ? `${{ 2048: "IPv4", 2054: "ARP", 34525: "IPv6" }[e.type]} (0x${e.type.toString(16).padStart(4, "0")})` : e.vlan ? "802.1Q (0x8100)" : `Unknown (0x${e.type.toString(16)})`}, length ${b.length}: ${e.vlan ? `vlan ${e.vlan}, p ${e.prio}, ethertype ${{ 2048: "IPv4", 2054: "ARP", 34525: "IPv6" }[e.type] ?? e.type}, ` : ""}` : "";
  if (e.type === ET.ARP) {
    const a = read.arp(e.body);
    if (!a) return hd + "[|arp]";
    return `${hd}${link ? "" : "ARP, "}${a.op === 1 ? `Request who-has ${ips(a.tip)} tell ${ips(a.sip)}` : `Reply ${ips(a.sip)} is-at ${a.smac}`}, length ${e.body.length}`;
  }
  const p = e.type === ET.IP ? read.ip4(e.body) : e.type === ET.IP6 ? read.ip6(e.body) : null;
  if (!p) return `${hd}unknown, length ${b.length}`;
  const A = p.v === 4 ? [ips(p.src), ips(p.dst)] : [p.src, p.dst], pre = link ? "" : p.v === 4 ? "IP " : "IP6 ";
  if (p.off) return `${hd}${pre}${A[0]} > ${A[1]}: ${(PROTO[p.proto] ?? "ip-proto").toLowerCase()}`;
  if (p.proto === PR.ICMP && p.v === 4) {
    const c = read.icmp(p.body);
    if (!c) return `${hd}${pre}${A[0]} > ${A[1]}: [|icmp]`;
    if ([0, 8].includes(c.type)) return `${hd}${pre}${A[0]} > ${A[1]}: ICMP echo ${c.type ? "request" : "reply"}, id ${c.id}, seq ${c.seq}, length ${p.body.length}`;
    const i = read.ip4(fit(c.body.length >= 20 ? c.body : new Uint8Array(20)));
    const d = i ? ips(i.dst) : "?";
    const t = c.type === 11 ? c.code ? "ip reassembly time exceeded" : "time exceeded in-transit" : c.type === 3 ? { 0: `net ${d} unreachable`, 1: `host ${d} unreachable`, 3: `${d} ${(PROTO[i?.proto] ?? "").toLowerCase()} port ${i ? g16(i.body, 2) : ""} unreachable`, 4: `${d} unreachable - need to frag (mtu ${c.seq})`, 13: `host ${d} unreachable - admin prohibited filter` }[c.code] ?? `${d} unreachable` : `type ${c.type}`;
    return `${hd}${pre}${A[0]} > ${A[1]}: ICMP ${t}, length ${p.body.length}`;
  }
  if (p.proto === PR.ICMP6) {
    const c = read.icmp6(p.body, p);
    const t = { 128: `echo request, id ${c.id}, seq ${c.seq}`, 129: `echo reply, id ${c.id}, seq ${c.seq}`, 133: "router solicitation", 134: "router advertisement", 135: `neighbor solicitation, who has ${c.target}`, 136: `neighbor advertisement, tgt is ${c.target}`, 3: "time exceeded in-transit", 1: "destination unreachable" }[c.type] ?? `type ${c.type}`;
    return `${hd}${pre}${A[0]} > ${A[1]}: ICMP6, ${t}, length ${p.body.length}`;
  }
  if (p.proto === PR.UDP) {
    const u = read.udp(p.body, p);
    if (!u) return `${hd}${pre}${A[0]} > ${A[1]}: UDP`;
    const d = u.sport === 53 || u.dport === 53 ? read.dns(u.body) : null;
    const h2 = [67, 68].includes(u.dport) ? read.dhcp(u.body) : null;
    const T = d ? d.qr ? `${d.id}${d.aa ? "*" : ""} ${d.rcode === 3 ? "NXDomain " : ""}${d.an.length}/${d.ns.length}/${d.ar.length} ${d.an.map((x) => `${x.type} ${x.data}`).join(", ")} (${u.body.length})` : `${d.id}+ ${d.q?.type}? ${d.q?.name}. (${u.body.length})` : h2 ? `BOOTP/DHCP, ${h2.op === 1 ? `Request from ${h2.chaddr}` : "Reply"}, length ${u.body.length}` : `UDP, length ${u.body.length}`;
    return `${hd}${pre}${A[0]}.${u.sport} > ${A[1]}.${u.dport}: ${T}`;
  }
  if (p.proto === PR.TCP) {
    const t = read.tcp(p.body, p);
    if (!t) return `${hd}${pre}${A[0]} > ${A[1]}: [|tcp]`;
    const F = [t.flags & 2 && "S", t.flags & 1 && "F", t.flags & 4 && "R", t.flags & 8 && "P", t.flags & 16 && "."].filter(Boolean).join("") || "none";
    return `${hd}${pre}${A[0]}.${t.sport} > ${A[1]}.${t.dport}: Flags [${F}], ${t.body.length ? `seq ${t.seq}:${t.seq + t.body.length >>> 0}, ` : t.flags & 3 ? `seq ${t.seq}, ` : ""}${t.flags & 16 ? `ack ${t.ack}, ` : ""}win ${t.win}, ${t.hl > 20 ? `options [${[t.opts.mss && `mss ${t.opts.mss}`, t.opts.wscale !== void 0 && `nop,wscale ${t.opts.wscale}`, t.opts.sack && "nop,nop,sackOK"].filter(Boolean).join(",")}], ` : ""}length ${t.body.length}${t.body.length && [80, 8080].some((x) => x === t.sport || x === t.dport) ? `: HTTP: ${show2(t.body).split("..")[0].slice(0, 60)}` : ""}`;
  }
  return `${hd}${pre}${A[0]} > ${A[1]}: ip-proto-${p.proto}, length ${p.body.length}`;
}
var hexdump = (b, pre = "	") => {
  let s2 = "";
  for (let i = 0; i < b.length; i += 16) {
    const r = b.subarray(i, i + 16);
    s2 += `${pre}0x${i.toString(16).padStart(4, "0")}:  ${(hex(r).match(/.{1,4}/g) ?? []).join(" ").padEnd(39)}  ${Array.from(r, (x) => x >= 32 && x < 127 ? String.fromCharCode(x) : ".").join("")}
`;
  }
  return s2;
};

// src/kits/net/pace.js
var SPEEDS = { slow: 1300, normal: 340, fast: 120, instant: 0 };
var IDLE = 3e3;
var one = null;
var Pace = class {
  constructor(net, { speed = "normal", dead = () => false } = {}) {
    Object.assign(this, { net, speed, dead, paused: false, stepping: 0, watchers: 0, burst: 0, quietFor: 0, last: performance.now() });
    one?.stop();
    one = this;
    this.timer = setInterval(() => this.tick(), 16);
    this.timer.unref?.();
    net.pace = this;
  }
  stop() {
    clearInterval(this.timer);
    if (one === this) one = null;
  }
  set(o) {
    Object.assign(this, o);
    this.net.emit("pace", this);
  }
  step() {
    this.paused = true;
    this.stepping = 1;
    this.moved = false;
    this.net.emit("pace", this);
  }
  tick() {
    if (this.dead()) return this.stop();
    const now = performance.now();
    let dt = Math.min(120, now - this.last);
    this.last = now;
    const { sim, flights } = this.net;
    if (this.paused && !this.stepping) return;
    let n = 0;
    const hop = SPEEDS[this.speed] ?? 340;
    const watch = this.watchers > 0 && hop > 0;
    if (!flights.size) {
      this.quietFor += dt;
      if (this.quietFor > 260) this.burst = 0;
    } else this.quietFor = 0;
    while (dt > 0 && n < 5e3) {
      const te = sim.peek();
      let rate = IDLE;
      let fly = false;
      if (watch) for (const f of flights) {
        const d = f.t1 - f.t;
        if (!fly || d < rate) rate = d;
        fly = true;
      }
      if (fly) rate = Math.max(rate / (this.stepping ? hop : hop / (this.burst < 14 ? 1 : this.burst < 28 ? 2 : this.burst < 60 ? 4 : 12)), 1e-4);
      else if (this.stepping) {
        if (te === void 0 || !sim.live && this.moved) {
          this.stepping = 0;
          this.net.emit("pace", this);
          return;
        }
        if (this.moved && te - sim.now > 5e4) {
          this.stepping = 0;
          this.net.emit("pace", this);
          return;
        }
        sim.now = te;
        rate = 1e12;
      }
      if (te === void 0) {
        sim.now += dt * rate;
        return;
      }
      const need2 = (te - sim.now) / rate;
      if (need2 > dt) {
        sim.now += dt * rate;
        return;
      }
      dt -= need2;
      const had = flights.size;
      sim.step();
      n++;
      if (flights.size < had) {
        this.burst++;
        if (this.stepping) {
          this.moved = true;
          let k = 0;
          while (sim.peek() !== void 0 && sim.peek() - sim.now < 400 && ![...flights].some((f) => f.t1 <= sim.peek()) && k++ < 400) sim.step();
          this.stepping = 0;
          this.net.emit("pace", this);
          return;
        }
      }
    }
  }
};
async function until(c, net, done, us = Infinity) {
  const end = net.sim.now + us;
  if (done()) return true;
  if (!net.pace) {
    net.sim.run(end, 3e5, done);
    await c.wait(0);
    return done();
  }
  let told = 0;
  for (; ; ) {
    await c.wait(12);
    if (done()) return true;
    if (net.sim.now >= end) return false;
    if (net.pace.paused && !net.pace.stepping) {
      if (++told === 110) c.err("(The network is paused. Press the play button in the Network Lab.)\n");
    }
  }
}

// src/kits/net/subnet.js
var bin = (n) => (n >>> 0).toString(2).padStart(32, "0");
function info(t) {
  const c = typeof t === "string" ? cidr(t) : t;
  if (!c) return null;
  const { ip: a, len } = c;
  const net = netOf(a, len), bc = bcastOf(a, len), size = 2 ** (32 - len);
  const hosts = len === 32 ? 1 : len === 31 ? 2 : size - 2;
  return { ip: a, len, mask: mask(len), wild: ~mask(len) >>> 0, net, bcast: len >= 31 ? null : bc, last: bc, first: len >= 31 ? net : net + 1, end: len >= 31 ? bc : bc - 1, size, hosts, isNet: a === net && len < 32, isBcast: len < 31 && a === bc, text: `${ips(net)}/${len}` };
}
var kind = (a) => SPECIAL.find(([n, l]) => within(a, ip(n), l)) ?? null;
var SPECIAL = [["255.255.255.255", 32, "broadcast", "Limited broadcast: everybody in this network"], ["0.0.0.0", 8, "this", 'This network. 0.0.0.0 means "no address yet" or "all my addresses"'], ["10.0.0.0", 8, "private", "Private: free for use inside"], ["172.16.0.0", 12, "private", "Private: free for use inside"], ["192.168.0.0", 16, "private", "Private: free for use inside"], ["100.64.0.0", 10, "shared", "Shared space of internet providers (carrier-grade NAT)"], ["127.0.0.0", 8, "loopback", "Loopback: the computer itself"], ["169.254.0.0", 16, "linklocal", "Link-local: chosen by the computer itself when DHCP does not answer"], ["192.0.2.0", 24, "documentation", "Documentation: only for examples (TEST-NET-1)"], ["198.51.100.0", 24, "documentation", "Documentation: only for examples (TEST-NET-2)"], ["203.0.113.0", 24, "documentation", "Documentation: only for examples (TEST-NET-3)"], ["198.18.0.0", 15, "benchmark", "For speed tests of network devices"], ["224.0.0.0", 4, "multicast", "Multicast: a group of receivers"], ["240.0.0.0", 4, "reserved", "Reserved, never given out"]];
var cls = (a) => {
  const b = a >>> 24;
  return b < 128 ? "A" : b < 192 ? "B" : b < 224 ? "C" : b < 240 ? "D" : "E";
};
var split = (t, len) => {
  const c = cidr(t);
  if (!c || len < c.len || len > 32 || len - c.len > 16) return [];
  const s2 = 2 ** (32 - len);
  return Array.from({ length: 2 ** (len - c.len) }, (_, i) => ({ net: netOf(c.ip, c.len) + i * s2, len }));
};
var need = (hosts) => {
  for (let l = 30; l >= 0; l--) if (2 ** (32 - l) - 2 >= hosts) return l;
  return null;
};
function rest(from, to) {
  const L = [];
  while (from < to) {
    let l = 32;
    while (l > 0 && from % 2 ** (33 - l) === 0 && from + 2 ** (33 - l) <= to) l--;
    L.push({ net: from, len: l });
    from += 2 ** (32 - l);
  }
  return L;
}

// src/kits/net/commands.js
var core = { ...cmds };
var padr = (s2, n) => String(s2).padEnd(n);
var padl = (s2, n) => String(s2).padStart(n);
var N = (c) => c.sh.net.node;
var root = (c) => c.who.name === "root";
var bin8 = (s2) => {
  let o = "";
  for (let i = 0; i < s2.length; i += 4096) o += String.fromCharCode(...s2.subarray(i, i + 4096));
  return o;
};
var ub = (s2) => Uint8Array.from(s2, (x) => x.charCodeAt(0) & 255);
var table = (rows) => {
  const w = [];
  for (const r of rows) r.forEach((x, i) => {
    w[i] = Math.max(w[i] ?? 0, String(x).length);
  });
  return rows.map((r) => r.map((x, i) => i === r.length - 1 ? x : padr(x, w[i])).join("  ").trimEnd() + "\n").join("");
};
var wrap = (name, f) => (c) => N(c) ? f(c, N(c)) : core[name] ? core[name](c) : (c.err(`${name}: no network here
`), 1);
var jitter = (us) => (us / 1e3).toFixed(us < 1e5 ? 3 : us < 1e6 ? 2 : 0);
async function resolve(c, name, six) {
  const n = N(c);
  const lit = ip(name) ?? ip6(name);
  if (lit != null) return { a: lit, name, lit: true };
  let r = null, e = null, f = null;
  lookup(n, name, (er, L, x) => {
    e = er;
    r = L;
    f = x;
  }, six ? "AAAA" : "A");
  await until(c, n.net, () => e !== null || r !== null, 3e7);
  if (r?.length) return { a: r[0], name, all: r, from: f };
  c.sh.note("dns-failed", name);
  return { err: e ?? "again" };
}
var nameErr = (e) => e === "nxdomain" ? "Name or service not known" : "Temporary failure in name resolution";
var nameOf = (n, a) => {
  const t = show(a);
  if (t === n.gateway) return "_gateway";
  const H = n.hostsFile?.() ?? n.names;
  const x = Object.entries(H).find(([, v]) => v === t);
  if (x) return x[0];
  for (const h2 of n.net.hosts()) for (const [k, v] of Object.entries(h2.zone ?? {})) if (v === t || v?.A === t) return k;
  for (const h2 of n.net.hosts()) if (h2.far) {
    for (const [q, w] of h2.far) if (q === a) return w.name;
  }
  return null;
};
var down = (e) => ({ ENETUNREACH: "Network is unreachable", ENETDOWN: "Network is down", EHOSTUNREACH: "No route to host", ECONNREFUSED: "Connection refused", ETIMEDOUT: "Connection timed out", ECONNRESET: "Connection reset by peer", EADDRNOTAVAIL: "Cannot assign requested address" })[e] ?? e;
var K = {};
var OBJ = (s2) => [["address", /^a(d(d(r(e(s(s)?)?)?)?)?)?$/], ["link", /^l(i(n(k)?)?)?$/], ["route", /^r(o(u(t(e)?)?)?)?$/], ["neigh", /^n(e(i(g(h(b(o(u)?r)?)?)?)?)?)?$/], ["maddress", /^m/], ["rule", /^ru/]].find(([, r]) => r.test(s2 ?? ""))?.[0];
var ACT = (s2, L) => s2 ? L.find((x) => x.startsWith(s2)) : null;
var num = (h2, i) => [...h2.ifs.keys()].indexOf(i.name) + 1;
var FLG = (i) => i.name === "lo" ? "LOOPBACK,UP,LOWER_UP" : `${i.up && !i.carrier ? "NO-CARRIER," : ""}BROADCAST,MULTICAST${i.up ? ",UP" : ""}${i.up && i.carrier ? ",LOWER_UP" : ""}`;
var STATE = (i) => i.name === "lo" ? "UNKNOWN" : i.up && i.carrier ? "UP" : "DOWN";
var linkLine = (h2, i) => `${num(h2, i)}: ${i.name}${i.parent ? "@" + i.parent.name : ""}: <${FLG(i)}> mtu ${i.mtu} qdisc ${i.name === "lo" || i.parent ? "noqueue" : i.up ? "fq_codel" : "noop"} state ${STATE(i)} ${""}group default qlen 1000
    link/${i.name === "lo" ? "loopback" : "ether"} ${i.mac} brd ${i.name === "lo" ? "00:00:00:00:00:00" : "ff:ff:ff:ff:ff:ff"}
`;
var life = (h2, a, i) => a.dhcp && i.lease ? `valid_lft ${Math.max(1, Math.round(i.lease.secs - (h2.net.sim.now - i.lease.t) / 1e6))}sec preferred_lft ${Math.max(1, Math.round(i.lease.secs - (h2.net.sim.now - i.lease.t) / 1e6))}sec` : "valid_lft forever preferred_lft forever";
var SC = { link: "link", host: "host", global: "global", unique: "global" };
var rtLine = (r) => `${r.len === 0 ? "default" : `${show(r.net)}${r.len === (isV6(r.net) ? 128 : 32) ? "" : "/" + r.len}`}${r.via != null ? ` via ${show(r.via)}` : ""} dev ${r.dev}${r.kernel ? " proto kernel" : r.dhcp ? " proto dhcp" : r.ra ? " proto ra" : isV6(r.net) ? "" : r.boot ? "" : " proto static"}${r.via == null && !isV6(r.net) ? " scope link" : ""}${r.src != null ? ` src ${show(r.src)}` : ""}${r.metric ? ` metric ${r.metric}` : ""}${isV6(r.net) ? " pref medium" : ""} 
`;
K.ip = (c, h2) => {
  const o = {}, a = [];
  for (const x of c.args) {
    const m = /^-(\w+)$/.exec(x);
    if (m && !a.length) {
      if (/^br/.test(m[1])) o.br = true;
      else if (/^c/.test(m[1])) o.c = true;
      else if (/^s/.test(m[1])) o.s = true;
      else if (m[1] === "4") o.four = true;
      else if (m[1] === "6") o.six = true;
      else if (/^d/.test(m[1])) o.d = true;
      else if (/^o/.test(m[1])) o.o = true;
      else {
        c.err(`Option "${x}" is unknown, try "ip -help".
`);
        return 255;
      }
    } else a.push(x);
  }
  const net = h2.net, ob = OBJ(a[0]);
  const usage = () => {
    c.err("Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\nwhere  OBJECT := { address | link | neigh | route }\n       OPTIONS := { -4 | -6 | -br[ief] | -s[tatistics] | -c[olor] }\n");
    return 255;
  };
  if (!a.length || a[0] === "help") return usage();
  if (!ob) {
    c.err(`Object "${a[0]}" is unknown, try "ip help".
`);
    return 1;
  }
  const need1 = () => {
    if (root(c)) return false;
    c.err("RTNETLINK answers: Operation not permitted\n");
    return true;
  };
  const after = (k) => {
    const i = a.indexOf(k);
    return i > 0 ? a[i + 1] : void 0;
  };
  const devName = after("dev");
  const bad = (d) => {
    c.err(`Cannot find device "${d}"
`);
    return 1;
  };
  if (ob === "address") {
    const act = ACT(a[1], ["add", "delete", "show", "list", "flush", "replace", "change"]) ?? "show";
    if (["add", "delete", "replace", "change", "flush"].includes(act)) {
      if (act === "flush") {
        if (need1()) return 2;
        const i2 = h2.ifs.get(devName ?? a[2]);
        if (!i2) return bad(devName ?? a[2] ?? "");
        i2.addrs = [];
        h2.check();
        net.changed("config");
        c.sh.note("ip-flush", i2.name);
        return 0;
      }
      const t = a[2] === "dev" ? void 0 : a[2];
      const v62 = isV6(t);
      const p = v62 ? cidr6(t) : cidr(t);
      if (!p) {
        c.err(`Error: any valid prefix is expected rather than "${t ?? ""}".
`);
        return 1;
      }
      if (!devName) {
        c.err('Not enough information: "dev" argument is required.\n');
        return 255;
      }
      const i = h2.ifs.get(devName);
      if (!i) return bad(devName);
      if (need1()) return 2;
      if (act === "delete") {
        if (v62) {
          const k = i.addrs6.length;
          i.addrs6 = i.addrs6.filter((x) => x.ip !== p.ip);
          if (k === i.addrs6.length) {
            c.err("RTNETLINK answers: Cannot assign requested address\n");
            return 2;
          }
          net.changed("config");
        } else if (!h2.delIp(devName, t)) {
          c.err("Error: ipv4: Address not found.\n");
          return 2;
        }
      } else {
        if (v62) {
          if (i.addrs6.some((x) => x.ip === p.ip)) {
            if (act === "add") {
              c.err("RTNETLINK answers: File exists\n");
              return 2;
            }
          } else {
            i.addrs6.unshift({ ip: p.ip, len: p.bare ? 128 : p.len });
            net.changed("config");
          }
        } else {
          if (i.addrs.some((x) => x.ip === p.ip && x.len === (p.bare ? 32 : p.len))) {
            if (act === "add") {
              c.err("Error: ipv4: Address already assigned.\n");
              return 2;
            }
          } else h2.setIp(devName, t, { keep: true });
          if (p.bare) c.sh.note("ip-nomask", t);
        }
      }
      c.sh.note("ip-" + act, `${t} ${devName}`);
      return 0;
    }
    const w = devName ?? (["show", "list"].includes(ACT(a[1], ["show", "list"]) ?? "") ? a.slice(2).find((x) => !["up", "dev", "scope", "global"].includes(x)) : void 0);
    if (w && !h2.ifs.has(w)) {
      c.err(`Device "${w}" does not exist.
`);
      return 1;
    }
    const L = [...h2.ifs.values()].filter((i) => (!w || i.name === w) && !(a.includes("up") && !i.up));
    const v4 = !o.six, v6 = !o.four;
    if (o.br) c.out(L.map((i) => `${padr(i.name + (i.parent ? "@" + i.parent.name : ""), 16)} ${padr(STATE(i), 14)} ${[...v4 ? i.addrs.map((x) => `${ips(x.ip)}/${x.len}`) : [], ...v6 ? i.addrs6.map((x) => `${x.ip}/${x.len}`) : []].join(" ")} `.trimEnd() + " \n").join(""));
    else for (const i of L) {
      let s2 = linkLine(h2, i);
      if (v4) for (const x of i.addrs) s2 += `    inet ${ips(x.ip)}/${x.len}${i.name === "lo" || x.len > 30 ? "" : ` brd ${ips(bcastOf(x.ip, x.len))}`} scope ${i.name === "lo" ? "host" : within(x.ip, ip("169.254.0.0"), 16) ? "link" : "global"} ${x.dhcp ? "dynamic " : ""}${i.name}
       ${life(h2, x, i)}
`;
      if (v6) for (const x of i.addrs6) s2 += `    inet6 ${x.ip}/${x.len} scope ${SC[scope6(x.ip)] ?? "global"} ${x.ra ? "dynamic mngtmpaddr " : ""}
       ${x.ra ? "valid_lft 2591998sec preferred_lft 604798sec" : "valid_lft forever preferred_lft forever"}
`;
      c.out(s2);
    }
    c.sh.note("ip-a");
    return 0;
  }
  if (ob === "link") {
    const act = ACT(a[1], ["set", "show", "list", "add", "delete"]) ?? "show";
    if (act === "set") {
      const d = a[2] === "dev" ? a[3] : a[2];
      const i = h2.ifs.get(d);
      if (!i) return bad(d ?? "");
      if (need1()) return 2;
      if (a.includes("up") || a.includes("down")) {
        i.up = a.includes("up");
        net.topo();
        net.changed("config");
        c.sh.note(i.up ? "link-up" : "link-down", d);
      }
      const mtu = after("mtu");
      if (mtu) {
        if (!(+mtu >= 68 && +mtu <= 9216)) {
          c.err(`Error: mtu ${+mtu < 68 ? "less than device minimum" : "greater than device maximum"}.
`);
          return 2;
        }
        i.mtu = +mtu;
        net.changed("config");
        c.sh.note("mtu", mtu);
      }
      const m = after("address");
      if (m) {
        const x = mac(m);
        if (!x || parseInt(x.slice(0, 2), 16) & 1) {
          c.err(x ? "RTNETLINK answers: Cannot assign requested address\n" : `"${m}" is invalid lladdr.
`);
          return 2;
        }
        i.mac = x;
        i.addrs6 = i.addrs6.filter((y) => !y.auto);
        h2.ifUp(i);
        net.changed("config");
        c.sh.note("mac-changed", x);
      }
      return 0;
    }
    if (act === "add") {
      const p = after("link"), n = after("name") ?? a[2], id = after("id");
      const pi = h2.ifs.get(p);
      if (!pi || !a.includes("vlan") || !(+id > 0 && +id < 4095)) {
        c.err("Usage: ip link add link DEVICE name NAME type vlan id 1..4094\n");
        return 255;
      }
      if (need1()) return 2;
      if (h2.ifs.has(n)) {
        c.err("RTNETLINK answers: File exists\n");
        return 2;
      }
      const i = h2.add(n, { mac: pi.mac, medium: "eth", up: false });
      i.parent = pi;
      i.vid = +id;
      net.changed("config");
      return 0;
    }
    if (act === "delete") {
      const d = devName ?? a[2];
      const i = h2.ifs.get(d);
      if (!i) return bad(d ?? "");
      if (need1()) return 2;
      if (!i.parent) {
        c.err("RTNETLINK answers: Operation not supported\n");
        return 2;
      }
      h2.ifs.delete(d);
      net.changed("config");
      return 0;
    }
    const w = devName ?? a.slice(2).find((x) => !["up", "dev"].includes(x));
    if (w && !h2.ifs.has(w)) {
      c.err(`Device "${w}" does not exist.
`);
      return 1;
    }
    const L = [...h2.ifs.values()].filter((i) => !w || i.name === w);
    if (o.br) c.out(L.map((i) => `${padr(i.name, 16)} ${padr(STATE(i), 14)} ${i.mac} <${FLG(i)}> 
`).join(""));
    else c.out(L.map((i) => linkLine(h2, i) + (o.s ? `    RX:  bytes packets errors dropped  missed   mcast           
    ${padl(i.rx.b, 9)} ${padl(i.rx.p, 7)} ${padl(i.rx.err, 6)} ${padl(i.rx.drop, 7)} ${padl(0, 7)} ${padl(0, 7)} 
    TX:  bytes packets errors dropped carrier collsns           
    ${padl(i.tx.b, 9)} ${padl(i.tx.p, 7)} ${padl(i.tx.err, 6)} ${padl(i.tx.drop, 7)} ${padl(0, 7)} ${padl(0, 7)} 
` : "")).join(""));
    c.sh.note("ip-link");
    return 0;
  }
  if (ob === "route") {
    const act = ACT(a[1], ["show", "list", "add", "append", "replace", "change", "delete", "get", "flush"]) ?? (a[1] ? "?" : "show");
    if (act === "?") {
      c.err(`Command "${a[1]}" is unknown, try "ip route help".
`);
      return 255;
    }
    if (act === "get") {
      const d = ip(a[2]) ?? ip6(a[2]);
      if (d == null) {
        c.err(`Error: any valid prefix is expected rather than "${a[2] ?? ""}".
`);
        return 1;
      }
      if (h2.mine(d)) {
        c.out(`local ${show(d)} dev lo src ${show(d)} uid ${c.who.uid} 
    cache <local> 
`);
        return 0;
      }
      const r = h2.route(d);
      if (!r) {
        c.err("RTNETLINK answers: Network is unreachable\n");
        return 2;
      }
      c.out(`${show(d)}${r.via != null ? ` via ${show(r.via)}` : ""} dev ${r.dev} src ${show(h2.srcFor(d, r))} uid ${c.who.uid} 
    cache 
`);
      c.sh.note("route-get", show(d));
      return 0;
    }
    if (["add", "append", "replace", "change", "delete", "flush"].includes(act)) {
      if (act === "flush") {
        if (need1()) return 2;
        h2.routes = [];
        net.changed("config");
        return 0;
      }
      const d = a[2] === "to" ? a[3] : a[2], via = after("via");
      if (!d) {
        c.err('Command "add" needs a destination, for example default or 10.0.0.0/24.\n');
        return 255;
      }
      if (d !== "default" && !cidr(d) && !cidr6(d)) {
        c.err(`Error: any valid prefix is expected rather than "${d}".
`);
        return 1;
      }
      if (via && ip(via) == null && !ip6(via)) {
        c.err(`Error: any valid address is expected rather than "${via}".
`);
        return 1;
      }
      if (devName && !h2.ifs.has(devName)) return bad(devName);
      if (need1()) return 2;
      if (d !== "default" && !isV6(d)) {
        const p = cidr(d);
        if ((p.ip & ~mask(p.len)) >>> 0 && !p.bare) {
          c.err("Error: Invalid prefix for given prefix length.\n");
          return 2;
        }
      }
      if (act === "delete") {
        if (!h2.delRoute(d, via)) {
          c.err("RTNETLINK answers: No such process\n");
          return 2;
        }
        c.sh.note("route-del", d);
        return 0;
      }
      if (act === "replace" || act === "change") h2.delRoute(d);
      if (!via && !devName) {
        c.err("RTNETLINK answers: No such device\n");
        return 2;
      }
      const e = h2.addRoute(d, via, devName, { metric: after("metric"), boot: true });
      if (e) {
        c.err({ exists: "RTNETLINK answers: File exists\n", unreachable: "Error: Nexthop has invalid gateway.\n" }[e] ?? "RTNETLINK answers: Invalid argument\n");
        c.sh.note("route-bad", via ?? d);
        return 2;
      }
      c.sh.note("route-add", `${d} ${via ?? devName}`);
      return 0;
    }
    const f = a[2] === "default" ? (r) => !r.len : devName ? (r) => r.dev === devName : () => true;
    const L = (o.six ? h2.table6().filter((r) => scope6(r.net) !== "multicast") : h2.table()).filter(f);
    L.sort((x, y) => (x.len === 0 ? -1 : y.len === 0 ? 1 : 0) || (isV6(x.net) ? x.net < y.net ? -1 : 1 : x.net - y.net));
    c.out(L.map((r) => {
      const dn = h2.ifs.get(r.dev);
      return rtLine(r).replace(/ \n$/, `${dn && !dn.carrier ? " linkdown" : ""} 
`);
    }).join(""));
    c.sh.note("ip-r");
    return 0;
  }
  if (ob === "neigh") {
    const act = ACT(a[1], ["show", "list", "add", "replace", "change", "delete", "flush"]) ?? (a[1] ? "?" : "show");
    if (act === "?") {
      c.err(`Command "${a[1]}" is unknown, try "ip neigh help".
`);
      return 255;
    }
    if (["add", "replace", "change", "delete"].includes(act)) {
      const x = ip(a[2]) ?? ip6(a[2]);
      if (x == null) {
        c.err(`Error: any valid address is expected rather than "${a[2] ?? ""}".
`);
        return 1;
      }
      if (!devName) {
        c.err("Device and destination are required arguments.\n");
        return 1;
      }
      if (!h2.ifs.has(devName)) return bad(devName);
      if (need1()) return 2;
      const T = isV6(a[2]) ? h2.nd : h2.arp, key = show(x);
      if (act === "delete") {
        if (!T.delete(key)) {
          c.err("RTNETLINK answers: No such file or directory\n");
          return 2;
        }
      } else {
        const m = mac(after("lladdr"));
        if (!m) {
          c.err(`"${after("lladdr") ?? ""}" is invalid lladdr.
`);
          return 1;
        }
        if (act === "add" && T.get(key)?.mac) {
          c.err("RTNETLINK answers: File exists\n");
          return 2;
        }
        T.set(key, { ip: x, mac: m, dev: devName, state: (after("nud") ?? "permanent").toUpperCase(), t: net.sim.now, q: [] });
      }
      net.changed("config");
      c.sh.note("neigh-" + act, key);
      return 0;
    }
    if (act === "flush") {
      if (!devName && a[2] !== "all") {
        c.err("Flush requires arguments.\n");
        return 1;
      }
      if (need1()) return 2;
      for (const T of [h2.arp, h2.nd]) for (const [k, e] of T) if (e.state !== "PERMANENT" && (!devName || e.dev === devName)) T.delete(k);
      net.changed("table");
      c.sh.note("neigh-flush");
      return 0;
    }
    for (const [T, on] of [[h2.arp, !o.six], [h2.nd, !o.four]]) if (on) {
      for (const [k, e] of T) if (!devName || e.dev === devName) c.out(`${k} dev ${e.dev} ${e.mac ? `lladdr ${e.mac} ` : ""}${T === h2.nd && h2.routes6.some((r) => r.via === k) ? "router " : ""}${nud(h2, e)} 
`);
    }
    c.sh.note("ip-n");
    return 0;
  }
  return 0;
};
var nud = (h2, e) => e.state === "REACHABLE" && h2.net.sim.now - e.t > h2.arpTime * 1e6 ? "STALE" : e.state === "DELAY" ? "STALE" : e.state;
K.arp = (c, h2) => {
  const [o, r] = opts(c, "nas:dvei:D");
  const T = [...h2.arp].filter(([k, e]) => (e.mac || e.state === "INCOMPLETE" || e.state === "FAILED") && (!r[0] || k === r[0] || o.s || o.d));
  if (o.s !== void 0) {
    if (!root(c)) {
      c.err("SIOCSARP: Operation not permitted\n");
      return 255;
    }
    const m = mac(r[0]);
    if (ip(o.s) == null) {
      c.err(`${o.s}: Host name lookup failure
`);
      return 255;
    }
    if (!m) {
      c.err("arp: invalid hardware address\n");
      return 255;
    }
    const i = h2.onlink(ip(o.s));
    if (!i) {
      c.err("SIOCSARP: Network is unreachable\n");
      return 255;
    }
    h2.arp.set(o.s, { ip: ip(o.s), mac: m, dev: i.name, state: "PERMANENT", t: h2.net.sim.now, q: [] });
    h2.net.changed("config");
    c.sh.note("neigh-add", o.s);
    return 0;
  }
  if (o.d) {
    if (!root(c)) {
      c.err("SIOCDARP(dontpub): Operation not permitted\n");
      return 255;
    }
    if (!h2.arp.delete(r[0])) {
      c.err(`No ARP entry for ${r[0] ?? ""}
`);
      return 1;
    }
    h2.net.changed("config");
    return 0;
  }
  c.sh.note("ip-n");
  const nm = (a) => o.n ? a : nameOf(h2, ip(a)) ?? a;
  if (o.a) {
    c.out(T.map(([k, e]) => `${o.n ? "?" : nameOf(h2, e.ip) ?? "?"} (${k}) at ${e.mac ?? "<incomplete>"} ${e.mac ? "[ether] " : ""}${e.state === "PERMANENT" ? "PERM " : ""}on ${e.dev}
`).join(""));
    return 0;
  }
  if (!T.length) {
    if (r[0]) c.out(`${r[0]} (${r[0]}) -- no entry
`);
    return 0;
  }
  c.out(`${padr("Address", 24)} HWtype  HWaddress           Flags Mask            Iface
` + T.map(([k, e]) => `${padr(nm(k), 24)} ${e.mac ? `ether   ${e.mac}   C${e.state === "PERMANENT" ? "M" : " "}` : "        (incomplete)          "}                   ${" ".repeat(e.mac ? 1 : 0)}${e.dev}
`).join(""));
};
var pid = 4100;
var nextId = () => pid = pid + 1 + Math.floor(Math.random() * 7) & 65535;
K.ping = async (c, h2) => {
  const [o, r] = opts(c, "c:i:W:w:s:t:M:I:46nqfDObR:Q:");
  if (!r[0]) throw new Usage("ping: usage error: Destination address required", 1);
  const cnt = o.c !== void 0 ? +o.c : Infinity;
  if (!(cnt > 0)) {
    c.err(`ping: invalid argument: '${o.c}': out of range: 1 <= value <= 9223372036854775807
`);
    return 1;
  }
  const size = o.s !== void 0 ? +o.s : 56;
  if (!(size >= 0 && size <= 65507)) {
    c.err(`ping: invalid argument: '${o.s}': out of range: 0 <= value <= 2147483647
`);
    return 1;
  }
  const ttl = o.t !== void 0 ? +o.t : void 0;
  if (ttl !== void 0 && !(ttl >= 1 && ttl <= 255)) {
    c.err(`ping: invalid argument: '${o.t}': out of range: 0 <= value <= 255
`);
    return 1;
  }
  const iv = o.i !== void 0 ? +o.i : 1;
  if (!(iv >= 0)) {
    c.err("ping: bad timing interval\n");
    return 1;
  }
  if (iv < 2e-3 && !root(c)) {
    c.err("ping: cannot flood, minimal interval for user must be >= 2 ms, use -i 0.002 (or higher)\n");
    return 2;
  }
  const [nm, zone] = r.at(-1).split("%");
  const R2 = await resolve(c, nm, o[6] || isV6(nm));
  if (R2.err) {
    c.err(`ping: ${nm}: ${nameErr(R2.err)}
`);
    return 2;
  }
  const a = R2.a, six = isV6(a), T = show(a), net = h2.net;
  if (six && !h2.v6) {
    c.err("ping: connect: Network is unreachable\n");
    return 2;
  }
  if (six && scope6(a) === "link" && !zone && !o.I) {
    c.err(`ping: Warning: IPv6 link-local address on ICMP datagram socket may require ifname or scope-id => use: address%<ifname|scope-id>
`);
    if ([...h2.ifs.values()].filter((i) => i.name !== "lo").length > 1) {
      c.err("ping: connect: Invalid argument\n");
      return 2;
    }
  }
  const dev = zone ?? o.I;
  if (dev && !h2.ifs.has(dev) && ip(dev) == null) {
    c.err(`ping: ${six ? T + "%" + dev : "unknown iface: " + dev}${six ? ": Name or service not known" : ""}
`);
    return 2;
  }
  if (!h2.mine(a) && !six && !h2.route(a) && !h2.isBcast(a)) {
    c.err("ping: connect: Network is unreachable\n");
    c.sh.note("ping-failed", nm);
    return 2;
  }
  if (h2.isBcast?.(a) && !six) {
    if (!o.b) {
      c.err("ping: Do you want to ping broadcast? Then -b. If not, check your local firewall rules\n");
      return 2;
    }
    c.err("WARNING: pinging broadcast address\n");
  }
  const who = (x, plain) => {
    const t = show(x);
    const n = o.n ? null : R2.lit && !plain ? null : x === a && !R2.lit ? nm : plain ? null : nameOf(h2, x);
    return n ? `${n} (${t})` : t;
  };
  const lo = h2.mine(a);
  void lo;
  c.out(`PING ${nm}${zone ? "%" + zone : ""}${six ? "" : ` (${T})`} ${size}${six ? " data bytes" : `(${size + 28}) bytes of data.`}
`);
  const id = nextId(), t0 = net.sim.now;
  let sent2 = 0, got = 0, errs = 0, seq = 0, open = 0, stop = false;
  const rt = [];
  const one2 = () => {
    sent2++;
    const s2 = ++seq;
    open++;
    let closed = false;
    const fin = () => {
      if (!closed) {
        closed = true;
        open--;
      }
    };
    h2.echo({ dst: a, id, seq: s2, size, ttl, df: o.M === "do" ? true : o.M === "dont" ? false : void 0, dev: dev && h2.ifs.has(dev) ? dev : void 0, timeout: 1e7 }, (e) => {
      fin();
      if (stop) return;
      if (e.kind === "reply") {
        got++;
        rt.push(e.rtt);
        if (!o.q) c.out(`${e.size} bytes from ${who(e.from)}${six ? "" : ""}: icmp_seq=${s2} ttl=${e.ttl}${size >= 16 ? ` time=${jitter(e.rtt)} ms` : ""}
`);
      } else if (e.kind === "error") {
        errs++;
        if (!o.q) c.out(`From ${who(e.from, true)} icmp_seq=${s2} ${e.type === 3 && e.code === 4 ? `Frag needed and DF set (mtu = ${e.mtu})` : e.text}
`);
        c.sh.note("icmp-error", e.text);
      } else if (e.kind === "local") {
        errs++;
        if (e.err === "EMSGSIZE") {
          const i = h2.ifs.get(h2.route(a)?.dev);
          if (!o.q) c.err(`ping: local error: message too long, mtu=${i?.mtu ?? 1500}
`);
          c.sh.note("ping-toobig", size);
        } else if (!o.q) c.err(`ping: sendmsg: ${down(e.err)}
`);
      }
    });
  };
  let ctrl = null;
  const end = o.w ? t0 + +o.w * 1e6 : Infinity;
  try {
    while (sent2 < cnt && net.sim.now < end) {
      one2();
      const next = net.sim.now + iv * 1e6;
      if (sent2 < cnt) await until(c, net, () => net.sim.now >= next, iv * 1e6 + 1);
    }
    const W = o.W !== void 0 ? +o.W * 1e6 : got ? Math.max(2e6, 2 * Math.max(...rt)) : 5e6;
    if (open) await until(c, net, () => !open, Math.min(W, end - net.sim.now));
  } catch (e) {
    if (!(e instanceof Interrupt)) throw e;
    ctrl = e;
  }
  stop = true;
  const loss = sent2 ? (sent2 - got) / sent2 * 100 : 0;
  const el = Math.round((net.sim.now - t0) / 1e3);
  c.out(`
--- ${nm}${zone ? "%" + zone : ""} ping statistics ---
${sent2} packets transmitted, ${got} received${errs ? `, +${errs} errors` : ""}, ${loss % 1 ? loss.toFixed(4).replace(/0+$/, "") : loss}% packet loss, time ${sent2 > 1 ? el : 0}ms
`);
  if (rt.length && size >= 16) {
    const av = rt.reduce((x, y) => x + y, 0) / rt.length;
    const md = Math.sqrt(Math.max(0, rt.reduce((x, y) => x + y * y, 0) / rt.length - av * av));
    c.out(`rtt min/avg/max/mdev = ${[Math.min(...rt), av, Math.max(...rt), md].map((x) => (x / 1e3).toFixed(3)).join("/")} ms
`);
  } else c.out("\n");
  void ctrl;
  if (got) c.sh.note("ping", T);
  else c.sh.note("ping-failed", nm);
  return got ? 0 : 1;
};
var TR = (k) => async (c, h2) => {
  const [o, r] = opts(c, "nIT4m:q:w:p:f:6Ub", { icmp: "I", tcp: "T" });
  if (!r[0]) throw new Usage(`Usage:
  ${k} [ -46nIT ] [ -f first_ttl ] [ -m max_ttl ] [ -p port ] [ -q nqueries ] [ -w wait ] host [ packetlen ]`, 2);
  if (o.T && !root(c)) {
    c.err("You do not have enough privileges to use this traceroute method.\nsocket: Operation not permitted\n");
    return 1;
  }
  const R2 = await resolve(c, r[0], o[6] || isV6(r[0]));
  if (R2.err) {
    c.err(`${r[0]}: ${nameErr(R2.err)}
Cannot handle "host" cmdline arg \`${r[0]}' on position 1 (argc ${c.args.indexOf(r[0]) + 1})
`);
    return 2;
  }
  const a = R2.a, net = h2.net;
  const max = Math.min(255, +(o.m ?? 30)) || 30, q = Math.min(10, +(o.q ?? (k === "tracepath" ? 1 : 3))) || 3;
  const w = Math.min(10, +(o.w ?? 2)) * 1e6 || 2e6;
  if (!h2.mine(a) && !h2.route(a)) {
    c.err(`connect: Network is unreachable
`);
    return 1;
  }
  const nm = (x) => o.n ? show(x) : `${nameOf(h2, x) ?? show(x)} (${show(x)})`;
  let pmtu = h2.ifs.get(h2.route(a)?.dev)?.mtu ?? 65535;
  if (k === "tracepath") c.out(` 1?: [LOCALHOST]                      pmtu ${pmtu}
`);
  else c.out(`traceroute to ${r[0]} (${show(a)}), ${max} hops max, ${isV6(a) ? 80 : 60} byte packets
`);
  let port = +(o.p ?? 33434);
  const id = nextId();
  let seq = 0, done = false, rows = 0, hop = 0;
  if (h2.mine(a)) {
    c.out(` 1  ${nm(a)}  0.021 ms  0.004 ms  0.003 ms
`);
    return 0;
  }
  const probe = (ttl, size) => new Promise((ok) => {
    const t0 = net.sim.now;
    let fin = false, s2 = null;
    const res = (e) => {
      if (fin) return;
      fin = true;
      s2?.close?.();
      net.sim.cancel(tm);
      ok({ ...e, rtt: net.sim.now - t0 });
    };
    const tm = net.sim.after(w, () => res({ kind: "timeout" }));
    if (o.I) h2.echo({ dst: a, id, seq: ++seq, ttl, size: 32, timeout: w }, res);
    else if (o.T) {
      s2 = h2.udpOpen(0, () => {
      });
      const cn = h2.tcp.connect(a, +(o.p ?? 80), { open: (x) => {
        x.abort();
        res({ kind: "reply", from: a });
      }, error: (e) => res(e === "ECONNREFUSED" ? { kind: "reply", from: a } : { kind: "error", type: 3, code: 1, from: a }) });
      void cn;
    } else {
      s2 = h2.udpOpen(0, () => res({ kind: "reply", from: a }), { err: res });
      const e = s2.send(a, port++, new Uint8Array(size), { ttl, df: k === "tracepath" });
      if (e) res({ kind: "local", err: e });
    }
  });
  const T = async (p) => {
    let v = null;
    p.then((x) => {
      v = x;
    });
    await until(c, net, () => v !== null, w + 1e6);
    await Promise.resolve();
    return v ?? { kind: "timeout" };
  };
  try {
    for (let t = +(o.f ?? 1); t <= max && !done; t++) {
      let line3 = `${padl(t, 2)}${k === "tracepath" ? ":" : ""} `, last = null, dead = false;
      for (let i = 0; i < q; i++) {
        let e = await T(probe(t, k === "tracepath" ? pmtu - 28 : 32));
        if (e.kind === "error" && e.code === 4 && e.type === 3 && e.mtu) {
          pmtu = e.mtu;
          if (k === "tracepath") {
            c.out(`${line3} ${padr(nm(e.from), 37)} ${jitter(e.rtt)}ms pmtu ${pmtu}
`);
            c.sh.note("pmtu", pmtu);
          }
          e = await T(probe(t, pmtu - 28));
        }
        if (e.kind === "timeout") {
          line3 += k === "tracepath" ? " no reply" : " *";
          continue;
        }
        if (e.kind === "local") {
          line3 += " " + (e.err === "EMSGSIZE" ? "!F" : "!N");
          done = true;
          continue;
        }
        if (e.from !== last) {
          line3 += k === "tracepath" ? " " + padr(nm(e.from), 37) : ` ${nm(e.from)}`;
          last = e.from;
        }
        line3 += k === "tracepath" ? ` ${jitter(e.rtt)}ms ` : `  ${jitter(e.rtt)} ms`;
        const end = e.kind === "reply" || e.type === 3 && e.code === 3;
        if (end) {
          dead = true;
          if (k === "tracepath") line3 += "reached";
        } else if (e.type === 3) {
          line3 += " " + ({ 0: "!N", 1: "!H", 4: "!F", 13: "!X", 10: "!X" }[e.code] ?? `!${e.code}`);
          done = true;
        }
      }
      c.out(line3.replace(/  \*/g, "  *") + "\n");
      rows++;
      hop = t;
      if (dead) {
        done = true;
        c.sh.note("traced", show(a));
        c.sh.note("hops", hop);
        if (k === "tracepath") c.out(`     Resume: pmtu ${pmtu} hops ${hop} back ${hop}
`);
      }
    }
  } catch (e) {
    if (!(e instanceof Interrupt)) throw e;
    c.out("\n");
    return 130;
  }
  void rows;
  if (k !== "tracepath" || !done) c.sh.note("traceroute", r[0]);
  return 0;
};
K.traceroute = TR("traceroute");
K.tracepath = TR("tracepath");
K.mtr = async (c, h2) => {
  const [o, r] = opts(c, "rwnc:46i:b", { report: "r", "report-wide": "w", "report-cycles:": "c", "no-dns": "n" });
  if (!r[0]) throw new Usage("Usage:\n mtr [options] hostname", 1);
  const R2 = await resolve(c, r[0], isV6(r[0]));
  if (R2.err) {
    c.err(`mtr: Failed to resolve host: ${r[0]}: ${nameErr(R2.err)}
`);
    return 1;
  }
  const net = h2.net, n = Math.min(100, +(o.c ?? 10)) || 10, id = nextId();
  const H = [];
  let last = 30, seq = 0;
  if (!h2.mine(R2.a) && !h2.route(R2.a)) {
    c.err("mtr: Network is unreachable\n");
    return 1;
  }
  if (!o.r && !o.w) c.err("(This lab shows the report of mtr. It sends for a few seconds.)\n");
  try {
    for (let k = 0; k < n; k++) {
      let open = 0;
      const t0 = net.sim.now;
      for (let t = 1; t <= last; t++) {
        const w = H[t] ??= { sent: 0, rt: [], from: null };
        w.sent++;
        open++;
        h2.echo({ dst: R2.a, id, seq: ++seq, ttl: t, size: 36, timeout: 1e6 }, (e) => {
          open--;
          if (e.kind === "reply" || e.kind === "error") {
            w.from ??= e.from;
            w.rt.push(e.rtt);
            if (e.kind === "reply" || e.type === 3) last = Math.min(last, t);
          }
        });
        await until(c, net, () => net.sim.now >= t0 + t * 3e3, 3e3);
      }
      await until(c, net, () => !open, 11e5);
      if (k < n - 1) await until(c, net, () => false, 5e5);
    }
  } catch (e) {
    if (!(e instanceof Interrupt)) throw e;
  }
  const S = strf(net);
  c.out(`Start: ${S}
HOST: ${padr(h2.name, 26)} Loss%   Snt   Last   Avg  Best  Wrst StDev
` + H.slice(1, last + 1).map((w, i) => {
    const v = w.rt.map((x) => x / 1e3), av = v.reduce((a, b) => a + b, 0) / (v.length || 1), sd = Math.sqrt(v.reduce((a, b) => a + (b - av) ** 2, 0) / (v.length || 1));
    const f = (x) => padl((x ?? 0).toFixed(1), 6);
    return `${padl(i + 1, 3)}.|-- ${padr(w.from == null ? "???" : (o.n ? null : nameOf(h2, w.from)) ?? show(w.from), 24)} ${padl(((1 - v.length / w.sent) * 100).toFixed(1), 5)}%${padl(w.sent, 6)}${f(v.at(-1))}${f(av)}${f(v.length ? Math.min(...v) : 0)}${f(v.length ? Math.max(...v) : 0)}${f(sd)}
`;
  }).join(""));
  c.sh.note("mtr", r[0]);
};
var strf = (net) => new Date(net.epoch + net.sim.now / 1e3).toISOString().slice(0, 19) + "+0000";
K.arping = async (c, h2) => {
  const [o, r] = opts(c, "c:I:DUfw:");
  if (!r[0]) throw new Usage("Usage: arping [-c count] [-I device] [-D] destination", 2);
  if (!root(c)) {
    c.err("arping: socket: Operation not permitted\n");
    return 2;
  }
  const R2 = await resolve(c, r[0]);
  if (R2.err) {
    c.err(`arping: ${r[0]}: ${nameErr(R2.err)}
`);
    return 2;
  }
  const i = o.I ? h2.ifs.get(o.I) : h2.onlink(R2.a) ?? h2.first();
  if (!i) {
    c.err(`arping: Device ${o.I} not available.
`);
    return 2;
  }
  const src = i.addrs[0]?.ip ?? 0, n = Math.min(20, +(o.c ?? 3));
  c.out(`ARPING ${show(R2.a)} from ${ips(o.D ? 0 : src)} ${i.name}
`);
  let got = 0;
  const { make: make2 } = await import("./bytes.D23RXYIA.js");
  const net = h2.net;
  let t0 = 0;
  const tap = (dir, t, b) => {
    if (dir !== "in") return;
    const e = read.eth(b);
    if (e?.type !== ET.ARP) return;
    const a = read.arp(e.body);
    if (a?.op === 2 && a.sip === R2.a) {
      got++;
      c.out(`Unicast reply from ${show(a.sip)} [${a.smac.toUpperCase()}]  ${jitter(t - t0)}ms
`);
    }
  };
  i.taps.add(tap);
  try {
    for (let k = 0; k < n; k++) {
      t0 = net.sim.now;
      i.send(make2.eth({ dst: "ff:ff:ff:ff:ff:ff", src: i.mac, type: ET.ARP }, make2.arp({ op: 1, smac: i.mac, sip: o.D ? 0 : src, tip: R2.a })), { uid: net.uid(), hops: 0 });
      await until(c, net, () => false, 1e6);
    }
  } finally {
    i.taps.delete(tap);
  }
  c.out(`Sent ${n} probes (${n} broadcast(s))
Received ${got} response(s)
`);
  c.sh.note("arping", got);
  return got ? 0 : 1;
};
var sockRows = (h2, o) => {
  const L = [];
  const U = [...h2.udp.values()].filter((s2) => s2.server);
  const f = (a) => a == null ? "0.0.0.0" : isV6(a) ? `[${a}]` : ips(a);
  const all = o.a, lis = o.l || all;
  if (!o.t || o.u) {
    for (const s2 of U) if (lis) L.push(["udp", "UNCONN", 0, 0, `${f(s2.addr)}:${s2.port}`, "0.0.0.0:*", s2.name, s2.pid]);
  }
  if (o.t || !o.u) {
    if (lis) for (const s2 of h2.tcp.ports.values()) L.push(["tcp", "LISTEN", 0, s2.backlog, `${f(s2.addr)}:${s2.port}`, "0.0.0.0:*", s2.name, s2.pid]);
    if (!o.l) for (const k of h2.tcp.list()) L.push(["tcp", { ESTABLISHED: "ESTAB", TIME_WAIT: "TIME-WAIT", SYN_SENT: "SYN-SENT", SYN_RCVD: "SYN-RECV", CLOSE_WAIT: "CLOSE-WAIT", FIN_WAIT_1: "FIN-WAIT-1", FIN_WAIT_2: "FIN-WAIT-2", LAST_ACK: "LAST-ACK" }[k.state] ?? k.state, 0, 0, `${f(k.lip)}:${k.lport}`, `${f(k.rip)}:${k.rport}`, k.name, k.pid]);
  }
  return L;
};
K.ss = (c, h2) => {
  const [o, r] = opts(c, "tulnpa46sieHo", { tcp: "t", udp: "u", listening: "l", numeric: "n", processes: "p", all: "a" });
  let L = sockRows(h2, o);
  if (o.s) {
    c.out(`Total: ${L.length + 140}
TCP:   ${h2.tcp.conns.size + h2.tcp.ports.size} (estab ${h2.tcp.list().filter((k) => k.state === "ESTABLISHED").length}, closed 0, orphaned 0, timewait ${h2.tcp.list().filter((k) => k.state === "TIME_WAIT").length})
`);
    return 0;
  }
  const pf = r.join(" ");
  const m = /\b(sport|dport) *=+ *:?(\w+)/.exec(pf);
  if (m) L = L.filter((x) => x[m[1] === "sport" ? 4 : 5].split(":").pop() === String(/^\d+$/.test(m[2]) ? m[2] : Object.entries({ ssh: 22, http: 80, https: 443, domain: 53 }).find(([k]) => k === m[2])?.[1]));
  const both = !(o.t && !o.u) && !(o.u && !o.t);
  const nm = (s2) => o.n ? s2 : s2.replace(/:(\d+)$/, (_, p) => ":" + (service(+p) ?? p));
  c.out(`${o.H ? "" : `${both ? "Netid " : ""}${padr("State", 10)} Recv-Q Send-Q ${padr("Local Address:Port", 24)} ${padr("Peer Address:Port", 22)}${o.p ? " Process" : ""}
`}` + L.map((x) => `${both ? padr(x[0], 6) : ""}${padr(x[1], 10)} ${padr(x[2], 6)} ${padr(x[3], 6)} ${padr(nm(x[4]), 24)} ${padr(nm(x[5]), 22)}${o.p && x[6] && root(c) ? ` users:(("${x[6]}",pid=${x[7] ?? 1},fd=6))` : ""}`.trimEnd() + "\n").join(""));
  c.sh.note("ss");
};
K.netstat = (c, h2) => {
  const [o] = opts(c, "tulnparie46");
  if (o.r) {
    c.out("Kernel IP routing table\nDestination     Gateway         Genmask         Flags   MSS Window  irtt Iface\n" + h2.table().sort((a, b) => a.len - b.len).map((r) => `${padr(ips(r.net), 15)} ${padr(r.via != null ? ips(r.via) : "0.0.0.0", 15)} ${padr(ips(mask(r.len)), 15)} ${padr("U" + (r.via != null ? "G" : "") + (r.len === 32 ? "H" : ""), 7)} 0 0          0 ${r.dev}
`).join(""));
    c.sh.note("ip-r");
    return 0;
  }
  if (o.i) {
    c.out("Kernel Interface table\nIface      MTU    RX-OK RX-ERR RX-DRP RX-OVR    TX-OK TX-ERR TX-DRP TX-OVR Flg\n" + [...h2.ifs.values()].map((i) => `${padr(i.name, 9)} ${padl(i.mtu, 5)} ${padl(i.rx.p, 8)} ${padl(i.rx.err, 6)} ${padl(i.rx.drop, 6)}      0 ${padl(i.tx.p, 8)} ${padl(i.tx.err, 6)} ${padl(i.tx.drop, 6)}      0 ${i.name === "lo" ? "LRU" : "BMRU"}
`).join(""));
    return 0;
  }
  const L = sockRows(h2, o);
  c.out(`Active Internet connections (${o.l ? "only servers" : o.a ? "servers and established" : "w/o servers"})
Proto Recv-Q Send-Q Local Address           Foreign Address         State      ${o.p ? " PID/Program name" : ""}
` + L.map((x) => `${padr(x[0], 5)} ${padl(0, 6)} ${padl(0, 6)} ${padr(x[4], 23)} ${padr(x[5], 23)} ${padr({ ESTAB: "ESTABLISHED", UNCONN: "" }[x[1]] ?? x[1].replace(/-/g, "_"), 11)}${o.p ? ` ${root(c) ? `${x[7] ?? 1}/${x[6] || "-"}` : "-"}` : ""}`.trimEnd() + "\n").join(""));
  c.sh.note("ss");
};
K.route = (c, h2) => {
  const a = c.args.filter((x) => x !== "-n");
  if (["add", "del"].includes(a[0])) {
    c.err('route: use "ip route add" or "ip route del". The old command is only here to read the table.\n');
    return 1;
  }
  c.args = ["-r"];
  c.out("Kernel IP routing table\nDestination     Gateway         Genmask         Flags Metric Ref    Use Iface\n" + h2.table().sort((x, y) => x.len - y.len).map((r) => `${padr(!r.len && !c.args.includes("-n") ? "default" : ips(r.net), 15)} ${padr(r.via != null ? ips(r.via) : "0.0.0.0", 15)} ${padr(ips(mask(r.len)), 15)} ${padr("U" + (r.via != null ? "G" : ""), 5)} ${padr(r.metric, 6)} 0        0 ${r.dev}
`).join(""));
  c.sh.note("ip-r");
};
K.ifconfig = (c, h2) => {
  const w = c.args.find((x) => x[0] !== "-");
  if (c.args.length > 1) {
    c.err("ifconfig: this lab uses the old command only for reading. Change settings with ip.\n");
    return 1;
  }
  if (w && !h2.ifs.has(w)) {
    c.err(`${w}: error fetching interface information: Device not found
`);
    return 1;
  }
  for (const i of h2.ifs.values()) {
    if (w ? i.name !== w : !i.up) continue;
    const A = i.addrs[0];
    c.out(`${i.name}: flags=${i.name === "lo" ? "73<UP,LOOPBACK,RUNNING>" : i.carrier ? "4163<UP,BROADCAST,RUNNING,MULTICAST>" : i.up ? "4099<UP,BROADCAST,MULTICAST>" : "4098<BROADCAST,MULTICAST>"}  mtu ${i.mtu}
${A ? `        inet ${ips(A.ip)}  netmask ${ips(mask(A.len))}${i.name === "lo" ? "" : `  broadcast ${ips(bcastOf(A.ip, A.len))}`}
` : ""}${i.addrs6.map((x) => `        inet6 ${x.ip}  prefixlen ${x.len}  scopeid ${{ link: "0x20<link>", host: "0x10<host>" }[scope6(x.ip)] ?? "0x0<global>"}
`).join("")}        ${i.name === "lo" ? "loop  txqueuelen 1000  (Local Loopback)" : `ether ${i.mac}  txqueuelen 1000  (Ethernet)`}
        RX packets ${i.rx.p}  bytes ${i.rx.b}
        RX errors ${i.rx.err}  dropped ${i.rx.drop}  overruns 0  frame 0
        TX packets ${i.tx.p}  bytes ${i.tx.b}
        TX errors ${i.tx.err}  dropped ${i.tx.drop} overruns 0  carrier 0  collisions 0

`);
  }
  c.sh.note("ip-a");
};
function filterOf(words) {
  const T = words.join(" ").replace(/([()!])/g, " $1 ").replace(/&&/g, " and ").replace(/\|\|/g, " or ").trim().split(/\s+/).filter(Boolean);
  if (!T.length) return () => true;
  let p = 0;
  const bad = (m) => {
    throw new Usage(`tcpdump: ${m ?? "can't parse filter expression: syntax error"}`, 1);
  };
  const PRO = { ip: (e) => e.type === ET.IP, ip6: (e) => e.type === ET.IP6, arp: (e) => e.type === ET.ARP, icmp: (e) => e.ip?.v === 4 && e.ip.proto === PR.ICMP, icmp6: (e) => e.ip?.v === 6 && e.ip.proto === PR.ICMP6, tcp: (e) => e.ip?.proto === PR.TCP, udp: (e) => e.ip?.proto === PR.UDP };
  const PORTN = { ssh: 22, http: 80, https: 443, domain: 53, telnet: 23, smtp: 25, bootps: 67, bootpc: 68, ftp: 21 };
  const or = () => {
    let a = and();
    while (T[p] === "or") {
      p++;
      const x = a, y = and();
      a = (e) => x(e) || y(e);
    }
    return a;
  };
  const and = () => {
    let a = not();
    while (p < T.length && T[p] !== "or" && T[p] !== ")") {
      if (T[p] === "and") p++;
      const x = a, y = not();
      a = (e) => x(e) && y(e);
    }
    return a;
  };
  const not = () => {
    if (T[p] === "not" || T[p] === "!") {
      p++;
      const x = not();
      return (e) => !x(e);
    }
    if (T[p] === "(") {
      p++;
      const x = or();
      if (T[p++] !== ")") bad();
      return x;
    }
    return prim();
  };
  const prim = () => {
    let t = T[p++];
    if (t === void 0) bad();
    let pr = null;
    if (PRO[t]) {
      pr = PRO[t];
      if (p >= T.length || ["and", "or", ")"].includes(T[p])) return pr;
      t = T[p++];
    }
    let dir = null;
    const both = (f2) => pr ? (e) => pr(e) && f2(e) : f2;
    if (t === "ether") {
      const d = ["src", "dst"].includes(T[p]) ? T[p++] : null;
      if (T[p] === "broadcast") {
        p++;
        return (e) => e.dst === "ff:ff:ff:ff:ff:ff";
      }
      if (T[p] === "host") p++;
      const m = mac(T[p++]);
      if (!m) bad();
      return both((e) => d !== "dst" && e.src === m || d !== "src" && e.dst === m);
    }
    if (t === "broadcast") return (e) => e.dst === "ff:ff:ff:ff:ff:ff";
    if (t === "multicast") return (e) => (parseInt(e.dst.slice(0, 2), 16) & 1) === 1;
    if (t === "vlan") {
      const v = /^\d+$/.test(T[p] ?? "") ? +T[p++] : null;
      return (e) => v ? e.vlan === v : e.vlan > 0;
    }
    if (t === "greater" || t === "less") {
      const v = +T[p++];
      if (!(v >= 0)) bad();
      return (e) => t === "less" ? e.size <= v : e.size >= v;
    }
    if (t === "src" || t === "dst") {
      dir = t;
      t = T[p] === void 0 ? bad() : ["host", "net", "port"].includes(T[p]) ? T[p++] : "host";
    }
    if (["host", "net", "port", "portrange"].includes(t)) {
      const v = T[p++];
      if (v === void 0) bad();
      const S = dir !== "dst", D2 = dir !== "src";
      if (t === "port") {
        const n = /^\d+$/.test(v) ? +v : PORTN[v];
        if (!(n >= 0 && n < 65536)) bad(`illegal port '${v}'`);
        return both((e) => e.l4 && (S && e.l4.sport === n || D2 && e.l4.dport === n));
      }
      if (t === "portrange") {
        const [x3, y] = v.split("-").map(Number);
        return both((e) => e.l4 && (S && e.l4.sport >= x3 && e.l4.sport <= y || D2 && e.l4.dport >= x3 && e.l4.dport <= y));
      }
      if (t === "net") {
        const m4 = cidr(v.includes("/") ? v : v + "/" + 8 * v.split(".").length), n4 = m4 ?? cidr([...v.split("/")[0].split("."), 0, 0, 0].slice(0, 4).join(".") + "/" + (v.split("/")[1] ?? 8 * v.split(".").length));
        if (!n4) bad();
        return both((e) => {
          const a = e.pair;
          return a && typeof a[0] === "number" && (S && within(a[0], n4.ip, n4.len) || D2 && within(a[1], n4.ip, n4.len));
        });
      }
      const x2 = ip(v) ?? ip6(v) ?? bad.names?.[v];
      const nm = x2 ?? names(v);
      if (nm == null) bad(`unknown host '${v}'`);
      return both((e) => e.pair && (S && e.pair[0] === nm || D2 && e.pair[1] === nm));
    }
    const x = ip(t);
    if (x != null) return both((e) => e.pair?.includes(x));
    return bad();
  };
  let names = () => null;
  if (words.names) names = words.names;
  const f = or();
  if (p < T.length) bad();
  return f;
}
var parts = (b) => {
  const e = read.eth(b);
  if (!e) return { type: 0, src: "", dst: "", size: b.length };
  e.size = b.length;
  if (e.type === ET.IP) e.ip = read.ip4(e.body);
  else if (e.type === ET.IP6) e.ip = read.ip6(e.body);
  if (e.type === ET.ARP) {
    const a = read.arp(e.body);
    e.pair = a && [a.sip, a.tip];
  }
  if (e.ip) {
    e.pair = [e.ip.src, e.ip.dst];
    if (!e.ip.off && [PR.TCP, PR.UDP].includes(e.ip.proto) && e.ip.body.length >= 4) e.l4 = { sport: e.ip.body[0] << 8 | e.ip.body[1], dport: e.ip.body[2] << 8 | e.ip.body[3] };
  }
  return e;
};
K.tcpdump = async (c, h2) => {
  const [o, r] = opts(c, "i:nec:w:r:vxXAlqtSps:D#K".replace("#", ""), { interface: "i", "list-interfaces": "D", count: "c" });
  const net = h2.net;
  if (o.D) {
    c.out([...h2.ifs.values()].filter((i) => i.name !== "lo").map((i, k) => `${k + 1}.${i.name} [Up, Running${i.carrier ? ", Connected" : ", Disconnected"}]
`).join("") + "any (Pseudo-device that captures on all interfaces) [Up, Running]\nlo [Up, Running, Loopback]\n");
    return 0;
  }
  r.names = (v) => {
    const H = h2.hostsFile?.() ?? h2.names;
    if (H[v]) return ip(H[v]);
    for (const x of net.hosts()) {
      const z = x.zone?.[v] ?? x.zone?.[`${v}.${h2.search}`];
      if (typeof z === "string") return ip(z);
    }
    return null;
  };
  const f = filterOf(r);
  const stamp = (t) => new Date(net.epoch + Math.floor(t / 1e3)).toISOString().slice(11, 19) + "." + padr(String(Math.floor((net.epoch * 1e3 + t) % 1e6)).padStart(6, "0"), 6);
  const max = o.c ? +o.c : Infinity;
  const line3 = (t, b, dev) => {
    let s2 = `${o.t ? "" : stamp(t) + " "}${dev ? padr(dev, 5) + " " : ""}${dumpLine(b, { link: !!o.e })}`;
    if (o.v) {
      const e = parts(b);
      if (e.ip?.v === 4) s2 = s2.replace(/(IP |: )(?=[\d.]+ > |[\d.]+\.\d+ > )/, (m) => `${m}(tos 0x${e.ip.tos.toString(16)}, ttl ${e.ip.ttl}, id ${e.ip.id}, offset ${e.ip.off}, flags [${e.ip.df ? "DF" : e.ip.mf ? "+" : "none"}], proto ${{ 1: "ICMP", 6: "TCP", 17: "UDP" }[e.ip.proto] ?? e.ip.proto} (${e.ip.proto}), length ${e.ip.len})
    `);
    }
    s2 += "\n";
    if (o.X || o.x) s2 += hexdump(o.e ? b : b.subarray(14));
    if (o.A) s2 += text(b.subarray(14)).replace(/[^\x20-\x7e\n]/g, ".") + "\n";
    return s2;
  };
  if (o.r) {
    const p = c.abs(o.r);
    const D2 = c.vfs.read(p, c.who);
    const L = fromPcap(ub(D2));
    if (!L) {
      c.err(`tcpdump: unknown file format
`);
      return 1;
    }
    c.err(`reading from file ${o.r}, link-type EN10MB (Ethernet), snapshot length 262144
`);
    let n2 = 0;
    for (const x of L) {
      if (n2 >= max || !f(parts(x.bytes))) continue;
      n2++;
      c.out(line3(x.t - net.epoch * 1e3, x.bytes));
    }
    c.sh.note("tcpdump", "read");
    return 0;
  }
  if (!root(c)) {
    c.err(`tcpdump: ${o.i ?? h2.first()?.name ?? "eth0"}: You don't have permission to perform this capture on that device
(socket: Operation not permitted)
`);
    return 1;
  }
  const any = o.i === "any";
  const I = any ? [...h2.ifs.values()] : [h2.ifs.get(o.i ?? h2.first()?.name)];
  if (!I[0]) {
    c.err(`tcpdump: ${o.i}: No such device exists
(No such device exists)
`);
    return 1;
  }
  if (o.w) c.err(`tcpdump: listening on ${o.i ?? I[0].name}, link-type EN10MB (Ethernet), snapshot length 262144 bytes
`);
  else c.err(`tcpdump: verbose output suppressed, use -v[v]... for full protocol decode
listening on ${o.i ?? I[0].name}, link-type ${any ? "LINUX_SLL2 (Linux cooked v2)" : "EN10MB (Ethernet)"}, snapshot length 262144 bytes
`.replace("tcpdump: verbose", o.v ? "\0" : "tcpdump: verbose").replace(/^\0.*\n/, "tcpdump: "));
  const keep = [];
  let n = 0;
  const T = I.map((i) => {
    i.promisc = true;
    const t = (dir, at, b) => {
      if (n >= max || !f(parts(b))) return;
      n++;
      if (o.w) keep.push({ t: at, bytes: b.slice() });
      else c.out(line3(at, b, any ? i.name : ""));
    };
    i.taps.add(t);
    return [i, t];
  });
  let int = false;
  try {
    while (n < max) {
      if (net.pace) await c.wait(25);
      else {
        const k = net.sim.run(net.sim.now + 1e6, 1e4, () => n >= max);
        await c.wait(0);
        if (!k && ++int > 5) break;
      }
    }
  } catch (e) {
    if (!(e instanceof Interrupt)) throw e;
  } finally {
    for (const [i, t] of T) {
      i.taps.delete(t);
      i.promisc = false;
    }
  }
  if (o.w) {
    const p = c.abs(o.w);
    c.vfs.write(p, bin8(toPcap(keep, net.epoch)), c.who, { bin: true });
    c.sh.note("wrote", p);
  }
  c.err(`${o.w ? "" : "\n"}${n} packet${n === 1 ? "" : "s"} captured
${n} packet${n === 1 ? "" : "s"} received by filter
0 packets dropped by kernel
`);
  c.sh.note("tcpdump", n);
  return 0;
};
K.ethtool = (c, h2) => {
  const [o, r] = opts({ ...c, args: c.args.map((x) => x === "-s" ? "-Q" : x) }, "QSik");
  const i = h2.ifs.get(r[0]);
  if (!r[0]) throw new Usage("ethtool: bad command line argument(s)\nFor more information run ethtool -h", 1);
  if (!i || i.name === "lo") {
    if (i) {
      c.out(`Settings for lo:
	Link detected: yes
`);
      return 0;
    }
    c.err("netlink error: no device matches name (offset 24)\nnetlink error: No such device\n");
    return 75;
  }
  if (o.Q) {
    if (!root(c)) {
      c.err("netlink error: Operation not permitted\n");
      return 1;
    }
    const g = (k) => r[r.indexOf(k) + 1];
    if (r.includes("speed")) i.force = +g("speed") || 0;
    if (r.includes("duplex")) i.duplex = g("duplex") === "half" ? "half" : "full";
    if (r.includes("autoneg") && g("autoneg") === "on") {
      i.force = 0;
      i.duplex = "full";
    }
    h2.net.changed("config");
    c.sh.note("ethtool-set", r.slice(1).join(" "));
    return 0;
  }
  if (o.S) {
    c.out(`NIC statistics:
     rx_packets: ${i.rx.p}
     tx_packets: ${i.tx.p}
     rx_bytes: ${i.rx.b}
     tx_bytes: ${i.tx.b}
     rx_crc_errors: ${i.rx.err}
     rx_dropped: ${i.rx.drop}
     tx_errors: ${i.tx.err}
     collisions: ${i.duplex === "half" ? Math.round(i.tx.p / 9) : 0}
`);
    c.sh.note("ethtool-S", i.name);
    return 0;
  }
  if (o.i) {
    c.out(`driver: ${i.medium === "wifi" ? "iwl_sim" : "virtio_net"}
version: 1.0.0
firmware-version: 
bus-info: 0000:01:00.0
`);
    return 0;
  }
  const L = i.link, up = i.carrier;
  if (i.medium === "wifi") {
    c.out(`Settings for ${i.name}:
	Link detected: ${up ? "yes" : "no"}
`);
    return 0;
  }
  const M = [10, 100, 1e3, 1e4].filter((x) => x <= i.max).map((x) => `${x}baseT/Full`);
  c.out(`Settings for ${i.name}:
	Supported ports: [ TP ]
	Supported link modes:   ${M.join("\n	                        ")}
	Supports auto-negotiation: Yes
	Advertised auto-negotiation: ${i.force ? "No" : "Yes"}
	Speed: ${up ? `${L.speed}Mb/s` : "Unknown!"}
	Duplex: ${up ? i.duplex === "half" ? "Half" : "Full" : "Unknown! (255)"}
	Auto-negotiation: ${i.force ? "off" : "on"}
	Port: Twisted Pair
	Link detected: ${up ? "yes" : "no"}
`);
  c.sh.note("ethtool", i.name);
};
K.iw = (c, h2) => {
  const a = c.args.filter((x) => x !== "dev");
  const i = [...h2.ifs.values()].find((x) => x.medium === "wifi" && (!h2.ifs.has(a[0]) || x.name === a[0]));
  if (!i) {
    c.err("command failed: No such device (-19)\n");
    return 237;
  }
  const cmd = a.find((x) => x !== i.name);
  const on = i.wifi.on;
  const f = (ch) => ch > 14 ? 5e3 + ch * 5 : ch === 14 ? 2484 : 2407 + ch * 5;
  if (!cmd) {
    c.out(`phy#0
	Interface ${i.name}
		addr ${i.mac}
${on ? `		ssid ${on.ssid}
		type managed
		channel ${on.chan} (${f(on.chan)} MHz)
` : "		type managed\n"}`);
    return 0;
  }
  if (cmd === "link") {
    c.out(on ? `Connected to ${on.bssid} (on ${i.name})
	SSID: ${on.ssid}
	freq: ${f(on.chan)}
	signal: ${on.dbm} dBm
	tx bitrate: ${on.rate}.0 MBit/s
` : "Not connected.\n");
    return 0;
  }
  if (cmd === "scan") {
    if (!root(c)) {
      c.err("command failed: Operation not permitted (-1)\n");
      return 255;
    }
    c.out(h2.net.scan(h2).map((x) => `BSS ${x.s.bssid}(on ${i.name})${on?.bssid === x.s.bssid ? " -- associated" : ""}
	freq: ${f(x.s.chan)}
	signal: ${x.dbm}.00 dBm
	SSID: ${x.s.hidden ? "" : x.s.ssid}
${x.s.sec === "open" ? "" : x.s.sec === "wep" ? "	capability: ESS Privacy (0x0011)\n" : `	RSN:	 * Version: 1
		 * Authentication suites: ${{ wpa3: "SAE", "wpa2/wpa3": "PSK SAE" }[x.s.sec] ?? "PSK"}
`}${x.s.wps ? "	WPS:	 * Version: 1.0\n" : ""}`).join(""));
    c.sh.note("wifi-scan");
    return 0;
  }
  c.err("Usage: iw dev wlan0 { link | scan }\n");
  return 1;
};
var conName = (i) => i.medium === "wifi" ? i.wifi?.ssid ?? i.name : i.con ?? "Wired connection 1";
var bars = (d) => {
  const q = Math.max(0, Math.min(100, 2 * (d + 100)));
  return [q, q > 80 ? "▂▄▆█" : q > 55 ? "▂▄▆_" : q > 30 ? "▂▄__" : q > 5 ? "▂___" : "____"];
};
K.nmcli = async (c, h2) => {
  const a = [];
  let terse = false;
  for (let k = 0; k < c.args.length; k++) {
    const x = c.args[k];
    if (x === "-t") terse = true;
    else if (x === "-f" || x === "-g") k++;
    else if (x !== "-p") a.push(x);
  }
  const [ob, act] = a;
  const net = h2.net;
  const I = [...h2.ifs.values()].filter((i) => i.name !== "lo");
  const T = (s2, w) => s2 && w.startsWith(s2);
  const st = (i) => i.carrier ? i.addrs.length || i.addrs6.length ? "connected" : "connecting (getting IP configuration)" : i.up ? i.medium === "wifi" ? "disconnected" : "unavailable" : "unmanaged";
  const ty = (i) => i.medium === "wifi" ? "wifi" : "ethernet";
  const con = (n) => I.find((i) => conName(i) === n || i.name === n);
  const show1 = (i) => {
    c.out([["GENERAL.DEVICE", i.name], ["GENERAL.TYPE", ty(i)], ["GENERAL.HWADDR", i.mac.toUpperCase()], ["GENERAL.MTU", i.mtu], ["GENERAL.STATE", i.carrier ? "100 (connected)" : "20 (unavailable)"], ["GENERAL.CONNECTION", i.carrier ? conName(i) : "--"], ...i.addrs.map((x, k) => [`IP4.ADDRESS[${k + 1}]`, `${ips(x.ip)}/${x.len}`]), ["IP4.GATEWAY", h2.gateway ?? "--"], ...(h2.dnsList?.() ?? h2.dns).map((x, k) => [`IP4.DNS[${k + 1}]`, x]), ...i.addrs6.map((x, k) => [`IP6.ADDRESS[${k + 1}]`, `${x.ip}/${x.len}`])].map(([k, v]) => `${padr(k + ":", 40)}${v}
`).join(""));
  };
  if (!ob) {
    for (const i of I) c.out(`${i.name}: ${st(i)}${i.carrier ? ` to ${conName(i)}` : ""}
        ${ty(i)}, ${i.mac.toUpperCase()}, hw, mtu ${i.mtu}
${i.addrs.map((x) => `        inet4 ${ips(x.ip)}/${x.len}
`).join("")}
`);
    c.out(`DNS configuration:
        servers: ${(h2.dnsList?.() ?? h2.dns).join(" ") || "--"}
`);
    return 0;
  }
  if (T(ob, "device")) {
    if (!act || T(act, "status")) {
      c.out(table([["DEVICE", "TYPE", "STATE", "CONNECTION"], ...I.map((i) => [i.name, ty(i), st(i), i.carrier ? conName(i) : "--"])]));
      c.sh.note("nmcli-dev");
      return 0;
    }
    if (T(act, "show")) {
      const L = a[2] ? I.filter((i) => i.name === a[2]) : I;
      if (!L.length) {
        c.err(`Error: Device '${a[2]}' not found.
`);
        return 10;
      }
      L.forEach((i, k) => {
        if (k) c.out("\n");
        show1(i);
      });
      c.sh.note("nmcli-show");
      return 0;
    }
    if (T(act, "wifi")) {
      const w = I.find((i) => i.medium === "wifi");
      if (!w) {
        c.err("Error: No Wi-Fi device found.\n");
        return 10;
      }
      if (!a[2] || T(a[2], "list")) {
        const S = net.scan(h2);
        if (terse) c.out(S.map((x) => `${w.wifi.on?.bssid === x.s.bssid ? "*" : " "}:${x.s.hidden ? "" : x.s.ssid}:${x.s.chan}:${bars(x.dbm)[0]}
`).join(""));
        else c.out(table([["IN-USE", "BSSID", "SSID", "MODE", "CHAN", "RATE", "SIGNAL", "BARS", "SECURITY"], ...S.map((x) => [w.wifi.on?.bssid === x.s.bssid ? "*" : "", x.s.bssid.toUpperCase(), x.s.hidden ? "--" : x.s.ssid, "Infra", x.s.chan, `${x.s.width > 20 ? 270 : 130} Mbit/s`, bars(x.dbm)[0], bars(x.dbm)[1], { open: "--", wep: "WEP", wpa: "WPA1", wpa2: "WPA2", wpa3: "WPA3", "wpa2/wpa3": "WPA2 WPA3", owe: "OWE" }[x.s.sec]])]));
        c.sh.note("wifi-list");
        return 0;
      }
      if (T(a[2], "connect")) {
        const ss = a[3];
        if (!ss) {
          c.err("Error: SSID or BSSID are missing.\n");
          return 2;
        }
        const pw = a.includes("password") ? a[a.indexOf("password") + 1] : a[4] && a.length === 5 ? a[4] : void 0;
        const hit = net.scan(h2).find((x) => x.s.ssid === ss || x.s.bssid === ss.toLowerCase());
        if (!hit) {
          c.err(`Error: No network with SSID '${ss}' found.
`);
          return 10;
        }
        let p = pw;
        if (hit.s.sec !== "open" && !p) {
          p = w.wifi.saved?.[hit.s.ssid];
          if (!p) {
            if (c.tty) p = await c.term.ask("Password: ", { secret: true });
            if (!p) {
              c.err("Error: Connection activation failed: Secrets were required, but not provided.\n");
              return 4;
            }
          }
        }
        const old = { ...w.wifi };
        w.wifi = { saved: old.saved ?? {}, ssid: hit.s.ssid, ...hit.s.sec === "open" || hit.s.sec === "owe" ? {} : { pass: p }, ...mac(ss) ? { bssid: mac(ss) } : {} };
        w.up = true;
        w.dhcp ||= !w.addrs.length;
        net.topo();
        net.changed("config");
        if (!w.wifi.on) {
          c.err(`Error: Connection activation failed: ${w.wifi.err === "wrong password" ? "Secrets were required, but not provided" : "The Wi-Fi network could not be found"}.
`);
          c.sh.note("wifi-failed", ss);
          w.wifi = old;
          net.topo();
          return 4;
        }
        if (p) w.wifi.saved[hit.s.ssid] = p;
        await until(c, net, () => w.addrs.length > 0, 9e6);
        c.out(`Device '${w.name}' successfully activated with '5d2f8c1e-73aa-4b0e-9c56-1d8e0f6b2a47'.
`);
        c.sh.note("wifi-connected", hit.s.ssid);
        return 0;
      }
    }
    if (T(act, "disconnect")) {
      const i = I.find((x) => x.name === a[2]);
      if (!i) {
        c.err(`Error: Device '${a[2] ?? ""}' not found.
`);
        return 10;
      }
      if (i.medium === "wifi") {
        i.wifi = { saved: i.wifi.saved };
      } else i.up = false;
      net.topo();
      net.changed("config");
      c.out(`Device '${i.name}' successfully disconnected.
`);
      return 0;
    }
    if (T(act, "connect")) {
      const i = I.find((x) => x.name === a[2]);
      if (!i) {
        c.err(`Error: Device '${a[2] ?? ""}' not found.
`);
        return 10;
      }
      i.up = true;
      net.topo();
      net.changed("config");
      c.out(`Device '${i.name}' successfully activated.
`);
      return 0;
    }
    c.err(`Error: argument '${act}' not understood. Try passing --help instead.
`);
    return 2;
  }
  if (T(ob, "connection")) {
    if (!act || T(act, "show") && !a[2]) {
      c.out(table([["NAME", "UUID", "TYPE", "DEVICE"], ...I.map((i, k) => [conName(i), `7f1c0a2${k}-5b7e-4d0c-8a41-3c9f2e6d1b0${k}`, ty(i), i.carrier ? i.name : "--"])]));
      c.sh.note("nmcli-con");
      return 0;
    }
    if (T(act, "show")) {
      const i = con(a[2]);
      if (!i) {
        c.err(`Error: ${a[2]} - no such connection profile.
`);
        return 10;
      }
      const P3 = prof(h2, i);
      c.out([["connection.id", conName(i)], ["connection.interface-name", i.name], ["ipv4.method", P3.method], ["ipv4.addresses", P3.addr ?? ""], ["ipv4.gateway", P3.gw ?? "--"], ["ipv4.dns", P3.dns ?? "--"]].map(([k, v]) => `${padr(k + ":", 40)}${v}
`).join(""));
      return 0;
    }
    if (T(act, "modify")) {
      const i = con(a[2]);
      if (!i) {
        c.err(`Error: unknown connection '${a[2] ?? ""}'.
`);
        return 10;
      }
      if (!root(c)) {
        c.err("Error: Failed to modify connection: Insufficient privileges\n");
        return 1;
      }
      const P3 = { ...prof(h2, i) };
      for (let k = 3; k < a.length; k += 2) {
        const p = a[k].replace(/^\+/, ""), v = a[k + 1];
        if (v === void 0) {
          c.err(`Error: value for '${p}' is missing.
`);
          return 2;
        }
        if (/^ipv4\.addr|^ip4$/.test(p)) {
          if (v && !cidr(v)) {
            c.err(`Error: failed to modify ${p}: invalid IP address: Invalid IPv4 address '${v}'.
`);
            return 2;
          }
          P3.addr = v || null;
        } else if (/^ipv4\.gateway|^gw4$/.test(p)) {
          if (v && ip(v) == null) {
            c.err(`Error: failed to modify ${p}: invalid gateway '${v}'.
`);
            return 2;
          }
          P3.gw = v || null;
        } else if (/^ipv4\.dns$/.test(p)) {
          if (v && v.split(/[ ,]+/).some((x) => ip(x) == null)) {
            c.err(`Error: failed to modify ${p}: invalid IP address: Invalid IPv4 address '${v}'.
`);
            return 2;
          }
          P3.dns = v;
        } else if (/^ipv4\.method$/.test(p)) {
          if (!["auto", "manual", "disabled", "link-local"].includes(v)) {
            c.err(`Error: failed to modify ipv4.method: '${v}' not among [auto, link-local, manual, shared, disabled].
`);
            return 2;
          }
          P3.method = v;
        } else {
          c.err(`Error: invalid property '${p.split(".").pop()}': '${p}' is not among the ones in this lab.
`);
          return 2;
        }
      }
      if (P3.method === "manual" && !P3.addr) {
        c.err("Error: Failed to modify connection: ipv4.addresses: this property cannot be empty for 'method=manual'\n");
        return 1;
      }
      i.prof = P3;
      c.sh.note("nmcli-mod", conName(i));
      return 0;
    }
    if (T(act, "up") || T(act, "reload")) {
      if (T(act, "reload")) return 0;
      const i = con(a[2]);
      if (!i) {
        c.err(`Error: unknown connection '${a[2] ?? ""}'.
`);
        return 10;
      }
      i.up = true;
      if (i.prof) {
        const P3 = i.prof;
        h2.routes = h2.routes.filter((r) => !(r.dev === i.name && !r.len));
        i.addrs = [];
        i.lease = null;
        if (P3.method === "auto") {
          i.dhcp = true;
          net.topo();
          dhcpClient(h2, i);
          await until(c, net, () => !i.dhcping, 12e6);
        } else if (P3.method === "manual") {
          i.dhcp = false;
          for (const x of P3.addr.split(/[ ,]+/)) h2.setIp(i.name, x.includes("/") ? x : x + "/32", { keep: true });
          if (P3.gw) h2.addRoute("default", P3.gw, i.name, { metric: 100, boot: false });
          if (P3.dns) h2.setDns ? h2.setDns(P3.dns.split(/[ ,]+/)) : h2.dns = P3.dns.split(/[ ,]+/);
        }
        h2.check();
      } else if (i.dhcp) {
        net.topo();
        dhcpClient(h2, i);
        await until(c, net, () => !i.dhcping, 12e6);
      }
      net.topo();
      net.changed("config");
      if (!i.carrier) {
        c.err(`Error: Connection activation failed: No suitable device found for this connection (device ${i.name} not available because ${i.medium === "wifi" ? "it is not connected" : "the cable is unplugged"}).
`);
        return 4;
      }
      if (i.dhcp && !i.lease) {
        c.err("Error: Connection activation failed: IP configuration could not be reserved (no available address, timeout, etc.)\n");
        c.sh.note("dhcp-failed");
        return 4;
      }
      c.out(`Connection successfully activated (D-Bus active path: /org/freedesktop/NetworkManager/ActiveConnection/${3 + num(h2, i)})
`);
      c.sh.note("nmcli-up", conName(i));
      return 0;
    }
    if (T(act, "down")) {
      const i = con(a[2]);
      if (!i) {
        c.err(`Error: '${a[2] ?? ""}' is not an active connection.
`);
        return 10;
      }
      i.up = false;
      net.topo();
      net.changed("config");
      c.out(`Connection '${conName(i)}' successfully deactivated.
`);
      return 0;
    }
    c.err(`Error: argument '${act}' not understood. Try passing --help instead.
`);
    return 2;
  }
  if (T(ob, "radio")) {
    const w = I.find((i) => i.medium === "wifi");
    if (w && (a[2] === "on" || a[2] === "off")) {
      w.up = a[2] === "on";
      net.topo();
      net.changed("config");
    } else c.out(`${w?.up ? "enabled" : "disabled"}
`);
    return 0;
  }
  c.err(`Error: argument '${ob}' not understood. Try passing --help instead.
`);
  return 2;
};
var prof = (h2, i) => i.prof ?? { method: i.dhcp ? "auto" : "manual", addr: i.dhcp ? null : i.addrs.map((x) => `${ips(x.ip)}/${x.len}`).join(", ") || null, gw: i.dhcp ? null : h2.gateway, dns: (h2.dnsList?.() ?? h2.dns).join(" ") || null };
K.dhclient = async (c, h2) => {
  const [o, r] = opts(c, "vr1");
  if (!root(c)) {
    c.err("RTNETLINK answers: Operation not permitted\n");
    return 2;
  }
  const i = r[0] ? h2.ifs.get(r[0]) : h2.first();
  if (!i) {
    c.err(`Cannot find device "${r[0]}"
`);
    return 1;
  }
  if (o.r) {
    dhcpRelease(h2, i);
    c.sh.note("dhcp-release");
    return 0;
  }
  i.dhcp = true;
  if (i.lease) dhcpRelease(h2, i);
  let L = h2.net.story.length;
  const say = (s2) => o.v && c.err(s2 + "\n");
  say(`DHCPDISCOVER on ${i.name} to 255.255.255.255 port 67 interval 3`);
  dhcpClient(h2, i);
  await until(c, h2.net, () => !i.dhcping, 12e6);
  void L;
  if (!i.lease) {
    say("No DHCPOFFERS received.\nNo working leases in persistent database - sleeping.");
    c.sh.note("dhcp-failed");
    return 2;
  }
  say(`DHCPOFFER of ${ips(i.lease.ip)} from ${ips(i.lease.server)}
DHCPREQUEST for ${ips(i.lease.ip)} on ${i.name} to 255.255.255.255 port 67
DHCPACK of ${ips(i.lease.ip)} from ${ips(i.lease.server)}
bound to ${ips(i.lease.ip)} -- renewal in ${Math.round(i.lease.secs / 2)} seconds.`);
  c.sh.note("dhcp", ips(i.lease.ip));
};
var cut = (n, len) => {
  const b = bin(n);
  let s2 = "";
  for (let i = 0; i < 32; i++) {
    if (i === len) s2 += " ";
    s2 += b[i];
    if (i % 8 === 7 && i < 31) s2 += ".";
  }
  return s2;
};
var calc = (t, o) => {
  const x = info(t);
  const R2 = (k, v, n, p = "") => `${padr(k, 11)}${padr(v, 21)}${o.b ? "" : cut(n, x.len) + p}`.trimEnd() + "\n";
  const sp = kind(x.ip);
  return { x, head: () => R2("Address:", ips(x.ip), x.ip) + R2("Netmask:", `${ips(x.mask)} = ${x.len}`, x.mask) + R2("Wildcard:", ips(x.wild), x.wild) + "=>\n", net: () => (x.len === 32 ? R2("Hostroute:", ips(x.ip), x.ip) : R2("Network:", x.text, x.net) + R2("HostMin:", ips(x.first), x.first) + R2("HostMax:", ips(x.end), x.end) + (x.bcast != null ? R2("Broadcast:", ips(x.bcast), x.bcast) : "")) + `${padr("Hosts/Net:", 11)}${padr(x.hosts, 22)}Class ${cls(x.net)}${sp ? { private: ", Private Internet", loopback: ", Loopback", multicast: ", Multicast", linklocal: ", APIPA" }[sp[2]] ?? "" : ""}${x.len === 31 ? ", PtP Link RFC 3021" : ""}
` };
};
var ipcalc = (c) => {
  const [o, r] = opts(c, "bnshc", { nobinary: "b", split: "s" });
  if (!r[0]) throw new Usage("Usage: ipcalc [options] <ADDRESS>[[/]<NETMASK>] [NETMASK]\n\nipcalc 192.168.0.1/24\nipcalc 192.168.0.1/255.255.128.0\nipcalc 192.168.0.1/24 26\nipcalc 192.168.0.1/24 -s 50 20 10", 1);
  let t = r[0], more = r.slice(1);
  if (!t.includes("/") && more[0] && !o.s) {
    t += "/" + more.shift();
  }
  if (!cidr(t)) {
    c.out(`INVALID ADDRESS: ${r[0].split("/")[0]}
`);
    return 1;
  }
  const given = r[0].includes("/") || r.length > 1;
  if (!given) t += "/24";
  const A = calc(t, o);
  if (o.s) {
    const W = more.map(Number).filter((n) => n > 0);
    c.out(A.head() + A.net() + "\n");
    let at = A.x.net;
    const end = A.x.last + 1;
    const S = W.map((w, i) => ({ w, i, len: need(w) })).sort((a, b) => a.len - b.len);
    let k = 1;
    for (const s2 of S) {
      const z = 2 ** (32 - s2.len);
      if (at + z > end) {
        c.out(`Network is too small for ${s2.w} addresses
`);
        return 1;
      }
      const B = calc(`${ips(at)}/${s2.len}`, o);
      c.out(`${k++}. Requested size: ${s2.w} hosts
${padr("Netmask:", 11)}${padr(`${ips(B.x.mask)} = ${s2.len}`, 21)}${o.b ? "" : cut(B.x.mask, s2.len)}
${B.net()}
`);
      at += z;
    }
    c.out(`Needed size:  ${at - A.x.net} addresses.
Used network: ${ips(A.x.net)}/${32 - Math.ceil(Math.log2(at - A.x.net || 1))}
Unused:
${rest(at, end).map((u) => `${ips(u.net)}/${u.len}
`).join("")}
`);
    c.sh.note("ipcalc-split", W.join());
    return 0;
  }
  c.out(A.head() + A.net() + "\n");
  if (more[0]) {
    const l = cidr("0.0.0.0/" + more[0])?.len;
    if (l == null) {
      c.err(`INVALID MASK2:   ${more[0]}
`);
      return 1;
    }
    if (l < A.x.len) c.out(`Supernet

${calc(`${ips(A.x.ip)}/${l}`, o).net()}
`);
    else {
      const L = split(t, l);
      c.out(`Subnets after transition from /${A.x.len} to /${l}

${padr("Netmask:", 11)}${padr(`${ips(mask(l))} = ${l}`, 21)}${o.b ? "" : cut(mask(l), l)}

`);
      L.slice(0, 64).forEach((s2, i) => c.out(` ${i + 1}.
${calc(`${ips(s2.net)}/${l}`, o).net()}
`));
      if (L.length > 64) c.out("... stopped at 64 subnets ...\n\n");
      c.out(`Subnets:   ${L.length}
Hosts:     ${L.length * info(`${ips(L[0]?.net ?? 0)}/${l}`).hosts}
`);
    }
  }
  c.sh.note("ipcalc", A.x.text);
  return 0;
};
var server = (h2) => (h2.dnsList?.() ?? h2.dns)[0];
async function query(c, h2, name, type, at) {
  let e = null, r = null, t = h2.net.sim.now;
  const s2 = ip(at ?? server(h2));
  if (s2 == null) return { e: "noserver" };
  let d = false;
  resolveAt(h2, s2, name, type, (x, y) => {
    e = x;
    r = y;
    d = true;
  }, { tries: 2, timeout: 25e5 });
  await until(c, h2.net, () => d, 12e6);
  return { e, r, ms: (h2.net.sim.now - t) / 1e3, s: ips(s2) };
}
var revName = (a) => {
  const n = ip(a);
  return n != null ? a.split(".").reverse().join(".") + ".in-addr.arpa" : null;
};
K.dig = async (c, h2) => {
  const a = c.args.filter((x2) => x2[0] !== "+" && x2[0] !== "@" && !/^-[t46]$/.test(x2)), at = c.args.find((x2) => x2[0] === "@")?.slice(1), sh = c.args.includes("+short");
  const x = a.indexOf("-x");
  let name = x >= 0 ? revName(a[x + 1]) : a.find((y) => !/^(A|AAAA|MX|NS|TXT|PTR|CNAME|SOA|ANY)$/i.test(y)) ?? ".", type = x >= 0 ? "PTR" : (a.find((y) => /^(A|AAAA|MX|NS|TXT|PTR|CNAME|SOA)$/i.test(y)) ?? "A").toUpperCase();
  if (c.args.includes("+search") && !name?.includes(".")) name += "." + h2.search;
  if (!name) {
    c.err("dig: invalid reverse address\n");
    return 1;
  }
  const S = at ? (await resolve(c, at)).a : null;
  const Q = await query(c, h2, name, type, S ? show(S) : void 0);
  if (Q.e) {
    c.out(`${sh ? "" : `
; <<>> DiG 9.18.28 <<>> ${c.args.join(" ")}
;; global options: +cmd
`};; communications error to ${Q.s ?? "127.0.0.53"}#53: ${Q.e === "refused" ? "connection refused" : "timed out"}
;; no servers could be reached
`);
    c.sh.note("dns-failed", name);
    return 9;
  }
  if (sh) {
    c.out(Q.r.an.map((r) => r.data + (/^(CNAME|NS|PTR|MX)$/.test(r.type) ? "." : "") + "\n").join(""));
    c.sh.note("dig", name);
    return 0;
  }
  const R2 = Q.r;
  const rr = (r) => `${padr(r.name + ".", 23)} ${r.ttl}	IN	${r.type}	${r.type === "TXT" ? JSON.stringify(r.data) : r.data}${/^(CNAME|NS|PTR|MX)$/.test(r.type) ? "." : ""}
`;
  c.out(`
; <<>> DiG 9.18.28 <<>> ${c.args.join(" ")}
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: ${{ 0: "NOERROR", 2: "SERVFAIL", 3: "NXDOMAIN", 5: "REFUSED" }[R2.rcode]}, id: ${R2.id}
;; flags: qr${R2.aa ? " aa" : ""} rd${R2.ra ? " ra" : ""}; QUERY: 1, ANSWER: ${R2.an.length}, AUTHORITY: ${R2.ns.length}, ADDITIONAL: ${R2.ar.length}

;; QUESTION SECTION:
;${padr(name + ".", 30)} IN	${type}

${R2.an.length ? `;; ANSWER SECTION:
${R2.an.map(rr).join("")}
` : ""}${R2.ns.length ? `;; AUTHORITY SECTION:
${R2.ns.map(rr).join("")}
` : ""};; Query time: ${Math.round(Q.ms)} msec
;; SERVER: ${Q.s}#53(${Q.s}) (UDP)
;; WHEN: ${((d) => `${d.slice(0, 3)} ${d.slice(8, 11)} ${d.slice(5, 7)} ${d.slice(17, 25)} UTC ${d.slice(12, 16)}`)(new Date(h2.net.epoch + h2.net.sim.now / 1e3).toUTCString())}
;; MSG SIZE  rcvd: ${40 + R2.an.length * 16 + name.length}

`);
  c.sh.note("dig", name);
};
K.host = async (c, h2) => {
  const [o, r] = opts(c, "t:av");
  if (!r[0]) throw new Usage("Usage: host [-t type] name [server]", 1);
  const rv = revName(r[0]);
  const T = o.t ? [o.t.toUpperCase()] : rv ? ["PTR"] : ["A", "AAAA", "MX"];
  const names = rv ? [rv] : r[0].includes(".") ? [r[0]] : [`${r[0]}.${h2.search}`, r[0]];
  for (const n of names) {
    let any = false, nx = false;
    for (const t of T) {
      const Q = await query(c, h2, n, t, r[1]);
      if (Q.e) {
        c.out(";; connection timed out; no servers could be reached\n");
        c.sh.note("dns-failed", n);
        return 1;
      }
      if (Q.r.rcode === 3) {
        nx = true;
        break;
      }
      for (const x of Q.r.an) {
        any = true;
        c.out(`${x.name} ${{ A: "has address", AAAA: "has IPv6 address", MX: "mail is handled by", PTR: "domain name pointer", CNAME: "is an alias for", NS: "name server", TXT: "descriptive text" }[x.type]} ${x.data}${/^(MX|PTR|CNAME|NS)$/.test(x.type) ? "." : ""}
`);
      }
    }
    if (any) {
      c.sh.note("dig", n);
      return 0;
    }
    if (!nx) {
      c.out(`${n} has no ${T[0]} record
`);
      return 0;
    }
  }
  c.out(`Host ${names[0]} not found: 3(NXDOMAIN)
`);
  return 1;
};
K.nslookup = async (c, h2) => {
  const r = c.args.filter((x) => x[0] !== "-");
  if (!r[0]) {
    c.err("Usage: nslookup name [server]\n");
    return 1;
  }
  const rv = revName(r[0]);
  const n = rv ?? (r[0].includes(".") ? r[0] : `${r[0]}.${h2.search}`);
  const Q = await query(c, h2, n, rv ? "PTR" : "A", r[1]);
  if (Q.e) {
    c.out(`;; communications error to ${Q.s ?? "127.0.0.53"}#53: timed out
;; no servers could be reached

`);
    c.sh.note("dns-failed", n);
    return 1;
  }
  c.out(`Server:		${Q.s}
Address:	${Q.s}#53

${Q.r.rcode === 3 ? `** server can't find ${n}: NXDOMAIN
` : Q.r.an.map((x) => rv ? `${x.name}	name = ${x.data}.
` : x.type === "CNAME" ? `${x.name}	canonical name = ${x.data}.
` : `Name:	${x.name}
Address: ${x.data}
`).join("")}
`);
  if (Q.r.rcode === 3) return 1;
  c.sh.note("dig", n);
};
K.resolvectl = async (c, h2) => {
  const [a, n] = c.args;
  if (a === "query") {
    const R2 = await resolve(c, n ?? "");
    if (R2.err) {
      c.err(`${n}: resolve call failed: ${R2.err === "nxdomain" ? `'${n}' not found` : "All attempts to contact name servers or networks failed"}
`);
      return 1;
    }
    c.out(`${n}: ${show(R2.a)}

-- Information acquired via protocol ${R2.from?.from === "hosts" ? "local files" : "DNS"} in ${(1 + Math.random() * 3).toFixed(1)}ms.
-- Data is authenticated: no; Data was acquired via local or encrypted transport: no
-- Data from: ${R2.from?.from === "hosts" ? "synthetic" : "network"}
`);
    c.sh.note("dig", n);
    return 0;
  }
  if (a === "flush-caches") return 0;
  c.out(`Global
         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported
  resolv.conf mode: stub

` + [...h2.ifs.values()].filter((i) => i.name !== "lo").map((i) => `Link ${num(h2, i)} (${i.name})
    Current Scopes: ${(h2.dnsList?.() ?? h2.dns).length ? "DNS" : "none"}
         Protocols: +DefaultRoute
       DNS Servers: ${(h2.dnsList?.() ?? h2.dns).join(" ")}
        DNS Domain: ${h2.search}
`).join("\n"));
};
async function dial(c, h2, a, port, cb = {}, us = 22e6) {
  let st = null, cn = null;
  cn = h2.tcp.connect(a, port, { ...cb, open: (x) => {
    st = "open";
    cb.open?.(x);
  }, error: (e, y) => {
    st ??= e;
    cb.error?.(e, y);
  } }, { name: c.name });
  try {
    await until(c, h2.net, () => st !== null, us);
  } catch (e) {
    cn?.drop();
    throw e;
  }
  if (st === null) {
    cn?.drop();
    st = "ETIMEDOUT";
  }
  return { st, cn };
}
K.nc = async (c, h2) => {
  const [o, r] = opts(c, "lvzunkw:p:46q:N");
  const net = h2.net;
  if (o.l) {
    const port = +(o.p ?? r.at(-1));
    if (!(port > 0 && port < 65536)) {
      c.err("nc: missing port number\n");
      return 1;
    }
    if (port < 1024 && !root(c)) {
      c.err("nc: Permission denied\n");
      return 1;
    }
    if (o.u ? h2.udp.has(port) : h2.tcp.ports.has(port)) {
      c.err("nc: Address already in use\n");
      return 1;
    }
    if (o.v) c.err(`Listening on 0.0.0.0 ${port}
`);
    let done = false;
    const got = (d) => c.out(text(d));
    const s2 = o.u ? h2.udpOpen(port, (d) => got(d), { name: "nc" }) : h2.tcp.listen(port, (k) => {
      if (o.v) c.err(`Connection received on ${show(k.rip)} ${k.rport}
`);
      c.sh.note("nc-got", show(k.rip));
      if (!o.k) s2.close();
      k.cb.data = got;
      k.cb.close = () => {
        if (!o.k) done = true;
      };
      k.cb.error = () => {
        if (!o.k) done = true;
      };
      if (c.stdin) {
        k.write(c.stdin);
      }
    }, { name: "nc", pid: 5e3 + port % 900 });
    net.changed("config");
    c.sh.note("nc-listen", port);
    try {
      while (!done) {
        if (net.pace) await c.wait(30);
        else {
          if (!net.sim.run(net.sim.now + 1e6, 1e4, () => done)) break;
          await c.wait(0);
        }
      }
    } finally {
      s2.close();
      net.changed("config");
    }
    return 0;
  }
  const [host, ps] = r;
  if (!host || !ps) throw new Usage("usage: nc [-46hklnuvz] [-p source_port] [-w timeout] [destination] [port]", 1);
  const R2 = await resolve(c, host);
  if (R2.err) {
    c.err(`nc: getaddrinfo for host "${host}" port ${ps}: ${nameErr(R2.err)}
`);
    return 1;
  }
  const [p0, p1] = ps.split("-").map(Number);
  if (!(p0 > 0 && p0 < 65536) || p1 !== void 0 && !(p1 >= p0 && p1 < 65536)) {
    c.err(`nc: port number invalid: ${ps}
`);
    return 1;
  }
  let code = 1;
  if (o.u) {
    let bad = false;
    const s2 = h2.udpOpen(0, (d) => c.out(text(d)), { err: (e) => {
      bad = e;
    } });
    s2.send(R2.a, p0, c.stdin ?? (o.z ? "X" : ""));
    await until(c, net, () => bad, 1e6);
    s2.close();
    if (o.z && o.v) {
      if (bad) c.err(`nc: connect to ${host} port ${p0} (udp) failed: Connection refused
`);
      else c.err(`Connection to ${host} ${p0} port [udp/${service(p0) ?? "*"}] succeeded!
`);
    }
    return bad ? 1 : 0;
  }
  for (let p = p0; p <= Math.min(p1 ?? p0, p0 + 200); p++) {
    let end = false;
    const D2 = await dial(c, h2, R2.a, p, { data: (d) => c.out(text(d)), close: () => {
      end = true;
    } }, o.w ? +o.w * 1e6 : 22e6);
    if (D2.st !== "open") {
      if (o.v || !o.z) c.err(`nc: connect to ${host}${R2.lit ? "" : ` (${show(R2.a)})`} port ${p} (tcp) ${D2.st === "ETIMEDOUT" ? "timed out: Operation now in progress" : "failed: " + down(D2.st)}
`);
      c.sh.note("nc-failed", `${p} ${D2.st}`);
      continue;
    }
    code = 0;
    if (o.v) c.err(`Connection to ${host}${R2.lit ? "" : ` (${show(R2.a)})`} ${p} port [tcp/${service(p) ?? "*"}] succeeded!
`);
    c.sh.note("nc-open", p);
    if (o.z) {
      D2.cn.end();
      continue;
    }
    if (c.stdin != null) {
      D2.cn.write(c.stdin);
      await until(c, net, () => end, 2e6);
      D2.cn.end();
      continue;
    }
    try {
      while (!end && D2.cn.state !== "CLOSED") {
        await until(c, net, () => end, 4e5);
        if (end || !c.tty) {
          if (!c.tty) break;
          break;
        }
        const l = await c.term.ask("");
        D2.cn.write(l + "\n");
        await until(c, net, () => end, 6e5);
      }
    } finally {
      if (D2.cn.state !== "CLOSED") D2.cn.end();
    }
  }
  await until(c, net, () => false, 2e3);
  return code;
};
K.telnet = async (c, h2) => {
  const [host, port = "23"] = c.args.filter((x) => x[0] !== "-");
  if (!host) {
    c.err("usage: telnet host [port]\n");
    return 1;
  }
  const R2 = await resolve(c, host);
  if (R2.err) {
    c.err(`telnet: could not resolve ${host}/${port}: ${nameErr(R2.err)}
`);
    return 1;
  }
  c.out(`Trying ${show(R2.a)}...
`);
  let end = false;
  const D2 = await dial(c, h2, R2.a, +port, { data: (d) => c.out(text(d)), close: () => {
    end = true;
  } });
  if (D2.st !== "open") {
    c.err(`telnet: Unable to connect to remote host: ${down(D2.st)}
`);
    return 1;
  }
  c.out(`Connected to ${host}.
Escape character is '^]'.
`);
  c.sh.note("telnet", host + " " + port);
  await until(c, h2.net, () => end, 4e5);
  while (!end && c.tty) {
    const l = await c.term.ask("");
    if (l === "^]" || l === "quit") break;
    D2.cn.write(l + "\r\n");
    await until(c, h2.net, () => end, 6e5);
  }
  D2.cn.end();
  c.out("Connection closed.\n");
  return 0;
};
K.curl = async (c, h2) => {
  const [o, r] = opts(c, "o:OsSIvLkfX:H:d:A:m:w:u:4i", { head: "I", silent: "s", "max-time:": "m", "connect-timeout:": "C", verbose: "v", output: "o", location: "L", include: "i", "request:": "X", "header:": "H", "data:": "d", fail: "f" });
  if (!r[0]) {
    c.err("curl: try 'curl --help' or 'curl --manual' for more information\n");
    return 2;
  }
  let url = r[0], code = 0;
  for (let hops = 0; hops < 6; hops++) {
    const m = /^(?:(\w+):\/\/)?(\[[^\]]+\]|[^/:?#]+)(?::(\d+))?([/?][^#]*)?/.exec(url);
    if (!m) {
      c.err("curl: (3) URL rejected: Malformed input to a URL function\n");
      return 3;
    }
    const pr = m[1] ?? "http";
    if (pr === "https") {
      c.err(`curl: (35) this lab has no TLS yet. Use http://
`);
      return 35;
    }
    if (pr !== "http") {
      c.err(`curl: (1) Protocol "${pr}" not supported
`);
      return 1;
    }
    const host = m[2].replace(/[[\]]/g, ""), port = +(m[3] ?? 80), path = m[4] ? m[4][0] === "?" ? "/" + m[4] : m[4] : "/";
    const say = (s2) => o.v && c.err(s2 + "\n");
    const R2 = await resolve(c, host, isV6(host));
    if (R2.err) {
      if (!o.s || o.S) c.err(`curl: (6) Could not resolve host: ${host}
`);
      return 6;
    }
    say(`* Host ${host}:${port} was resolved.
*   Trying ${show(R2.a)}:${port}...`);
    let buf = new Uint8Array(0), end = false, t0 = h2.net.sim.now;
    const lim = +(o.C ?? o.m ?? 0) * 1e6;
    const D2 = await dial(c, h2, R2.a, port, { data: (d) => {
      const n = new Uint8Array(buf.length + d.length);
      n.set(buf);
      n.set(d, buf.length);
      buf = n;
    }, close: () => {
      end = true;
    }, error: () => {
      end = true;
    } }, lim || 12e6);
    if (D2.st !== "open") {
      const ms2 = Math.round((h2.net.sim.now - t0) / 1e3);
      if (!o.s || o.S) c.err(D2.st === "ETIMEDOUT" ? `curl: (28) Failed to connect to ${host} port ${port} after ${ms2} ms: Connection timed out
` : `curl: (7) Failed to connect to ${host} port ${port} after ${ms2} ms: ${D2.st === "ECONNREFUSED" ? "Couldn't connect to server" : down(D2.st)}
`);
      c.sh.note("curl-failed", `${host} ${D2.st}`);
      return D2.st === "ETIMEDOUT" ? 28 : 7;
    }
    say(`* Connected to ${host} (${show(R2.a)}) port ${port}`);
    const M = o.X ?? (o.I ? "HEAD" : o.d !== void 0 ? "POST" : "GET");
    const q = `${M} ${path} HTTP/1.1\r
Host: ${host}${port === 80 ? "" : ":" + port}\r
User-Agent: ${o.A ?? "curl/8.5.0"}\r
Accept: */*\r
${[].concat(o.H ?? []).map((x) => x + "\r\n").join("")}${o.d !== void 0 ? `Content-Type: application/x-www-form-urlencoded\r
Content-Length: ${utf(o.d).length}\r
` : ""}\r
${o.d ?? ""}`;
    if (o.v) q.split("\r\n\r\n")[0].split("\r\n").forEach((l) => c.err(`> ${l}
`));
    if (o.v) c.err("> \n");
    D2.cn.write(q);
    const full = () => {
      const t2 = text(buf);
      const e2 = t2.indexOf("\r\n\r\n");
      if (e2 < 0) return end;
      const l = /content-length: *(\d+)/i.exec(t2.slice(0, e2))?.[1];
      return end || M === "HEAD" || l !== void 0 && buf.length >= utf(t2.slice(0, e2 + 4)).length + +l;
    };
    const ok = await until(c, h2.net, full, lim || 15e6);
    if (D2.cn.state !== "CLOSED") D2.cn.end();
    const t = text(buf);
    const e = t.indexOf("\r\n\r\n");
    if (!ok) {
      c.err(`curl: (28) Operation timed out after ${Math.round((h2.net.sim.now - t0) / 1e3)} milliseconds with ${buf.length} bytes received
`);
      return 28;
    }
    if (e < 0) {
      if (!buf.length) {
        c.err("curl: (52) Empty reply from server\n");
        return 52;
      }
      if (!/^HTTP/.test(t)) {
        c.err("curl: (1) Received HTTP/0.9 when not allowed\n");
        return 1;
      }
    }
    const head = t.slice(0, e), body = t.slice(e + 4);
    const st = +/^HTTP\/\S+ (\d+)/.exec(head)?.[1];
    if (o.v) {
      head.split("\r\n").forEach((l) => c.err(`< ${l}
`));
      c.err("< \n");
    }
    const loc = /^location: *(.*)$/im.exec(head)?.[1];
    if (o.L && loc && st >= 300 && st < 400) {
      url = /^\w+:/.test(loc) ? loc : `http://${host}${port === 80 ? "" : ":" + port}${loc}`;
      continue;
    }
    if (o.I || o.i) c.out(head.replace(/\r/g, "") + "\n\n");
    if (o.f && st >= 400) {
      c.err(`curl: (22) The requested URL returned error: ${st}
`);
      return 22;
    }
    if (!o.I) {
      if (o.o === "/dev/null") {
      } else if (o.o || o.O) {
        const p = c.abs(o.o ?? (path.split("/").pop() || "index.html"));
        c.vfs.write(p, body, c.who);
        c.sh.note("wrote", p);
      } else c.out(body);
    }
    if (o.w) c.out(o.w.replace(/%\{http_code\}/g, st).replace(/%\{remote_ip\}/g, show(R2.a)).replace(/%\{time_total\}/g, ((h2.net.sim.now - t0) / 1e6).toFixed(6)).replace(/\\n/g, "\n"));
    c.sh.note("curl", `${host}${path}`);
    await until(c, h2.net, () => D2.cn.state === "CLOSED" || D2.cn.state === "TIME_WAIT", 3e4);
    return code;
  }
  c.err("curl: (47) Maximum (5) redirects followed\n");
  return 47;
};
K.wget = async (c, h2) => {
  const [o, r] = opts(c, "O:q");
  if (!r[0]) {
    c.err("wget: missing URL\n");
    return 1;
  }
  const f = o.O ?? (r[0].replace(/^\w+:\/\/[^/]*\/?/, "").split("/").pop() || "index.html");
  return K.curl({ ...c, args: [...f === "-" ? [] : ["-o", f], "-s", "-S", "-L", r[0]] }, h2);
};
K.ssh = async (c, h2) => {
  const t = c.args.filter((x, i) => x[0] !== "-" && !/^-[pilJLDRo]$/.test(c.args[i - 1] ?? ""))[0];
  if (!t) return core.ssh(c);
  const host = t.split("@").pop();
  const port = +(c.args[c.args.indexOf("-p") + 1] ?? 0) * (c.args.includes("-p") ? 1 : 0) || 22;
  const R2 = await resolve(c, host);
  if (R2.err) {
    c.err(`ssh: Could not resolve hostname ${host}: ${nameErr(R2.err)}
`);
    return 255;
  }
  let b = "";
  const D2 = await dial(c, h2, R2.a, port, { data: (d) => {
    b += text(d);
  } });
  if (D2.st !== "open") {
    c.err(`ssh: connect to host ${host} port ${port}: ${down(D2.st)}
`);
    return 255;
  }
  await until(c, h2.net, () => /\n/.test(b), 2e6);
  D2.cn.write("SSH-2.0-OpenSSH_9.6p1 Ubuntu-3ubuntu13.5\r\n");
  D2.cn.end();
  const n = h2.net.hosts().find((x) => x.mine?.(R2.a));
  const M = n && n.machine?.();
  if (!M || !/^SSH-/.test(b)) {
    c.err(n ? `${t}: Permission denied (publickey).
` : "kex_exchange_identification: Connection closed by remote host\n");
    return 255;
  }
  const net = c.sh.net;
  (net.remote ??= {})[host] = M.net.self ?? { host: M.host, vfs: M.vfs, users: M.users, procs: M.procs, net: M.net, fingerprint: "SHA256:" + btoa(M.host + "harbourline-host-key-0123456789").replace(/[=+/]/g, "x").slice(0, 43) };
  (net.dns ??= {})[host] = show(R2.a);
  return core.ssh(c);
};
K.iperf3 = async (c, h2) => {
  const [o, r] = opts(c, "c:st:p:i:Ru");
  if (o.s) {
    c.out("-----------------------------------------------------------\nServer listening on 5201 (test #1)\n-----------------------------------------------------------\n");
    h2.iperf = true;
    c.sh.note("iperf-server");
    try {
      for (; ; ) await c.wait(300);
    } finally {
      h2.iperf = false;
    }
  }
  if (!o.c) {
    c.err("iperf3: parameter error - must either be a client (-c) or server (-s)\n");
    return 1;
  }
  const R2 = await resolve(c, o.c);
  if (R2.err) {
    c.err(`iperf3: error - unable to connect to server: ${nameErr(R2.err)}
`);
    return 1;
  }
  let e = null;
  for (let k = 0; k < 6 && e?.kind !== "reply"; k++) {
    e = null;
    h2.echo({ dst: R2.a, id: nextId(), timeout: k < 5 ? 7e5 : 35e5 }, (x) => {
      e = x;
    });
    await until(c, h2.net, () => e, 4e6);
    if (e?.kind === "local" || e?.kind === "error" && !e.local) break;
  }
  void r;
  if (e?.kind !== "reply") {
    c.err("iperf3: error - unable to connect to server: No route to host\n");
    return 1;
  }
  const P3 = pathOf(h2, R2.a);
  if (!P3) {
    c.err("iperf3: error - unable to connect to server: Connection refused\n");
    return 1;
  }
  const rate = P3.rate;
  c.out(`Connecting to host ${o.c}, port 5201
[  5] local ${ips(h2.first().addrs[0]?.ip ?? 0)} port ${h2.port()} connected to ${show(R2.a)} port 5201
[ ID] Interval           Transfer     Bitrate         Retr
`);
  const f = (b) => b >= 1e3 ? (b / 1e3).toFixed(2) + " Gbits/sec" : b >= 10 ? b.toFixed(0) + ".0 Mbits/sec" : b.toFixed(2) + " Mbits/sec", mb = (b, s2) => {
    const m = b * s2 / 8 / 1.048576;
    return m > 1e3 ? (m / 1024).toFixed(2) + " GBytes" : m.toFixed(1) + " MBytes";
  };
  const n = Math.min(10, +(o.t ?? 4)) || 4;
  const rt = Math.round(P3.loss * rate * 80);
  let sum2 = 0;
  for (let k = 0; k < n; k++) {
    await until(c, h2.net, () => false, 1e6);
    const v = rate * (0.97 + Math.random() * 0.05);
    sum2 += v;
    c.out(`[  5] ${padl(k.toFixed(2), 6)}-${padr((k + 1).toFixed(2), 5)}  sec  ${padl(mb(v, 1), 11)}  ${padl(f(v), 14)}  ${padl(P3.loss ? Math.max(1, Math.round(rt * (0.7 + Math.random() * 0.6))) : 0, 4)}
`);
  }
  c.out(`- - - - - - - - - - - - - - - - - - - - - - - - -
[ ID] Interval           Transfer     Bitrate         Retr
[  5]   0.00-${padr(n.toFixed(2), 5)}  sec  ${padl(mb(sum2 / n, n), 11)}  ${padl(f(sum2 / n), 14)}  ${padl(rt * n, 4)}             sender

iperf Done.
`);
  c.sh.note("iperf", Math.round(sum2 / n));
};
function pathOf(h2, a) {
  const seen = [];
  let rtt = 0;
  const un = h2.net.on((t, f) => {
    if (t === "tx") seen.push(f);
  });
  let e = null;
  const net = h2.net;
  const c = net.clone();
  un();
  c.sim.run(8e6, 6e4);
  const n = c.node(h2.name);
  const F = [];
  for (const l of c.links) l.quiet = true;
  n.echo({ dst: a, id: 61e3, timeout: 3e6 }, (x) => {
    e = x;
  });
  c.sim.run(c.sim.now + 4e6, 6e4, () => e);
  if (e?.kind !== "reply") return null;
  F.length = 0;
  e = null;
  const off = c.on((t, f) => {
    if (t === "tx") F.push(f);
  });
  n.echo({ dst: a, id: 61001, timeout: 3e6 }, (x) => {
    e = x;
  });
  c.sim.run(c.sim.now + 4e6, 6e4, () => e);
  off();
  rtt = e?.rtt ?? 1e3;
  const L = [...new Set(F.map((f) => f.link))];
  if (!L.length) return { rate: 4e4, loss: 0 };
  const mtu = Math.min(...L.flatMap((l) => [l.a, l.b]).filter((i) => i.node.ifs && !i.node.table?.has).map((i) => i.mtu ?? 1500));
  const eff = (mtu - 40) / (mtu + 38);
  const loss = 1 - L.reduce((p, l) => p * (1 - l.drop), 1);
  let rate = Math.min(...L.map((l) => l.speed * (l.wifi ? 0.6 : 1))) * eff;
  if (loss > 5e-4) rate = Math.min(rate, (mtu - 40) * 8 / Math.max(rtt, 400) / Math.sqrt(loss) * 1.22);
  return { rate: Math.max(0.05, rate), loss, rtt };
}
var commands = { ...Object.fromEntries(Object.entries(K).map(([k, f]) => [k, wrap(k, f)])), ipcalc };

// src/kits/net/net.js
var EPOCH = Date.UTC(2026, 10, 18, 9, 14, 6);
var TYPES = {
  pc: { name: "Computer", base: "host", d: {} },
  laptop: { name: "Laptop", base: "host", d: {} },
  server: { name: "Server", base: "host", d: { services: { ssh: true } } },
  printer: { name: "Printer", base: "host", d: { os: "iot", max: 100, services: { print: { name: "printd" } } } },
  camera: { name: "Camera", base: "host", d: { os: "iot", max: 100, services: { rtsp: { name: "camd" } } } },
  phone: { name: "Phone", base: "host", d: { os: "iot", wifi: {} } },
  switch: { name: "Switch", base: "switch", d: {} },
  hub: { name: "Hub", base: "hub", d: {} },
  router: { name: "Router", base: "host", d: { os: "router", forward: true } },
  firewall: { name: "Firewall", base: "host", d: { os: "router", forward: true } },
  ap: { name: "Access point", base: "ap", d: {} },
  internet: { name: "Internet", base: "cloud", d: { os: "router", forward: true } }
};
var Net = class _Net {
  constructor(cfg = {}, { quiet = false } = {}) {
    this.cfg = cfg;
    this.quiet = quiet;
    this.sim = new Sim(cfg.seed ?? 7);
    this.epoch = cfg.epoch ?? EPOCH;
    this.nodes = /* @__PURE__ */ new Map();
    this.links = /* @__PURE__ */ new Set();
    this.flights = /* @__PURE__ */ new Set();
    this.log = [];
    this.keep = 4e3;
    this.no = 0;
    this.uids = 1;
    this.linkSeq = 1;
    this.macs = /* @__PURE__ */ new Set();
    this.subs = /* @__PURE__ */ new Set();
    this.story = [];
    this.drops = [];
    this.pings = [];
    this.rev = 1;
    this.storm = 0;
    this.cache = /* @__PURE__ */ new Map();
    for (const [n, d] of Object.entries(cfg.devices ?? {})) this.add(d.type ?? "pc", n, d, true);
    for (const c of cfg.cables ?? []) {
      const e = this.cable(c, true);
      if (typeof e === "string") throw new Error(`cable "${JSON.stringify(c)}": ${e}`);
    }
    this.topo(true);
    for (const n of this.nodes.values()) n.start();
    for (const a of cfg.attacks ?? []) if (a.on !== false && !quiet) this.node(a.node)?.startSpoof(a.a, a.b);
  }
  uid() {
    return this.uids++;
  }
  node(n) {
    return this.nodes.get(n) ?? null;
  }
  hosts() {
    return [...this.nodes.values()].filter((n) => n instanceof Host);
  }
  on(fn) {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }
  emit(t, x) {
    for (const f of [...this.subs]) f(t, x);
  }
  changed(kind2 = "config") {
    if (["config", "topo", "conflict"].includes(kind2)) {
      this.rev++;
      this.cache.clear();
    }
    this.emit("change", kind2);
  }
  say(node, text2, meta = {}, tone2 = "") {
    if (this.quiet) return;
    const e = { t: this.sim.now, node: node.name, text: text2, uid: meta?.uid, tone: tone2 };
    this.story.push(e);
    if (this.story.length > 1200) this.story.splice(0, 200);
    this.emit("say", e);
  }
  drop(node, code, text2, bytes, meta = {}, iface, silent) {
    if (iface && !silent) iface.rx.drop++;
    const e = { t: this.sim.now, node: node.name, iface: iface?.name, code, text: text2, bytes, uid: meta?.uid, silent: !!silent };
    this.drops.push(e);
    if (this.drops.length > 500) this.drops.shift();
    if (!this.quiet) {
      this.say(node, text2, meta, silent ? "dim" : "bad");
      this.emit("drop", e);
    }
  }
  loop(node, bytes, meta) {
    this.storm = this.sim.now + 1;
    this.drops.push({ t: this.sim.now, node: node.name, code: "storm", text: "Broadcast storm" });
    if (this.drops.length > 500) this.drops.shift();
    this.emit("storm", node);
    void bytes;
    void meta;
  }
  newMac(node, port) {
    let k = 0;
    for (; ; ) {
      let x = 2166136261;
      for (const c of `${node.name}/${port}/${k}`) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0;
      x ^= x >>> 15;
      const m = "52:54:00:" + [16, 8, 0].map((b) => (x >>> b & 255).toString(16).padStart(2, "0")).join(":");
      if (!this.macs.has(m)) {
        this.macs.add(m);
        return m;
      }
      k++;
    }
  }
  // ---------- changing it ----------
  add(type, name, o = {}, loading) {
    const T = TYPES[type];
    if (!T) throw new Error("unknown device type " + type);
    if (this.nodes.has(name)) return null;
    const d = { ...T.d, ...o, type };
    if (d.wifi && !Object.keys(d.wifi).length) d.wifi = {};
    const n = new { host: Host, switch: Switch, hub: Hub, ap: AP, cloud: Cloud }[T.base](this, name, d);
    this.nodes.set(name, n);
    if (!loading) {
      this.topo();
      n.start();
      this.changed("topo");
    }
    return n;
  }
  freeName(type) {
    const p = { pc: "pc", laptop: "laptop", server: "server", printer: "printer", camera: "cam", phone: "phone", switch: "sw", hub: "hub", router: "r", firewall: "fw", ap: "ap", internet: "isp" }[type];
    let k = 1;
    while (this.nodes.has(p + k)) k++;
    return p + k;
  }
  remove(name) {
    const n = this.node(name);
    if (!n) return false;
    for (const l of [...this.links]) if (l.a.node === n || l.b.node === n) this.cut(l, true);
    n.stopSpoof?.();
    n.power = false;
    this.nodes.delete(name);
    this.topo();
    this.changed("topo");
    return true;
  }
  end(t) {
    const [n, p] = String(t).split(":");
    const node = this.node(n);
    if (!node) return `there is no device called ${n}`;
    const i = p ? node.ifs.get(p) ?? node.ifs.get(pn(p)) : node.free();
    if (!i) return p ? `${n} has no port ${p}` : `${n} has no free port`;
    if (i.medium !== "eth" || i.parent) return `${i.name} of ${n} takes no cable`;
    if (i.link) return `port ${i.name} of ${n} is already in use`;
    return i;
  }
  cable(t, loading) {
    const [a, b, ...o] = Array.isArray(t) ? t : String(t).trim().split(/\s+/);
    const x = this.end(a), y = typeof x === "string" ? null : this.end(b);
    if (typeof x === "string") return x;
    if (typeof y === "string") return y;
    if (x.node === y.node) return "both ends are on the same device";
    const opt = Object.assign({}, ...o.map((k) => typeof k === "object" ? k : Object.fromEntries([k.split("=")])));
    opt.len ??= this.cfg.far?.[`${x.node.name} ${y.node.name}`] ?? this.cfg.far?.[`${y.node.name} ${x.node.name}`];
    const l = new Link(this, x, y, opt);
    this.links.add(l);
    if (!loading) {
      this.topo();
      this.changed("topo");
    }
    return l;
  }
  connect(a, b, o = {}) {
    return this.cable([a, b, o]);
  }
  cut(l, loading) {
    l.gone = true;
    l.a.link = l.b.link = null;
    this.links.delete(l);
    for (const f of [...this.flights]) if (f.link === l) this.flights.delete(f);
    if (!loading) {
      this.topo();
      this.changed("topo");
    }
  }
  linkOf(a, b) {
    return [...this.links].find((l) => l.a.node.name === a && l.b.node.name === b || l.a.node.name === b && l.b.node.name === a) ?? null;
  }
  power(name, on) {
    const n = this.node(name);
    if (!n) return;
    n.power = on;
    if (on) {
      n.table?.clear?.();
    }
    this.topo();
    this.changed("topo");
  }
  // after every change of cables, ports or power: Wi-Fi, spanning tree, and who has a signal
  topo(first) {
    this.wifi();
    this.tree();
    for (const n of this.nodes.values()) for (const i of n.ifs.values()) {
      if (i.parent || i.medium === "lo") continue;
      const c = i.carrier;
      if (i.was !== c) {
        const w = i.was;
        i.was = c;
        if (!first && (w !== void 0 || c)) n.linkChange?.(i);
      }
    }
  }
  // Spanning tree, worked out in one go: links between bridging devices that would close a circle are blocked on a switch, slower ones first
  tree() {
    const B = (n) => n instanceof Switch || n instanceof Hub;
    const up = [...this.links].filter((l) => l.up && B(l.a.node) && B(l.b.node));
    const par = /* @__PURE__ */ new Map();
    const find = (x) => {
      while (par.get(x) !== x) x = par.get(x);
      return x;
    };
    for (const n of this.nodes.values()) {
      par.set(n, n);
      if (n instanceof Switch) for (const i of n.ifs.values()) i.stp = "forwarding";
    }
    const can = (l) => l.a.node instanceof Switch && l.a.node.stp || l.b.node instanceof Switch && l.b.node.stp;
    up.sort((p, q) => can(p) - can(q) || q.speed - p.speed || p.id - q.id);
    this.loops = 0;
    for (const l of up) {
      const a = find(l.a.node), b = find(l.b.node);
      if (a !== b) {
        par.set(a, b);
        continue;
      }
      const s2 = l.b.node instanceof Switch && l.b.node.stp ? l.b : l.a.node instanceof Switch && l.a.node.stp ? l.a : null;
      if (s2) s2.stp = "blocking";
      else this.loops++;
    }
  }
  // ---------- Wi-Fi ----------
  aps() {
    return [...this.nodes.values()].filter((n) => n instanceof AP);
  }
  scan(node) {
    return this.aps().filter((a) => a.power).flatMap((a) => a.ssids.map((s2) => ({ ap: a, s: s2, dbm: signal(a, node, s2.band) }))).filter((x) => x.dbm > -92).sort((a, b) => b.dbm - a.dbm);
  }
  wifi() {
    for (const h2 of this.hosts()) for (const i of h2.ifs.values()) {
      if (i.medium !== "wifi") continue;
      const w = i.wifi ??= {};
      let hit = null;
      w.err = null;
      if (i.up && h2.power && w.ssid) {
        const all = this.scan(h2).filter((x) => x.s.ssid === w.ssid);
        if (!all.length) w.err = "not found";
        for (const x of all) {
          const kind2 = (t) => t === "open" || t === "owe" ? "open" : t === "wep" ? "wep" : "psk";
          if (w.bssid && x.s.bssid !== w.bssid) continue;
          if (kind2(x.s.sec) !== (w.pass ? x.s.sec === "wep" ? "wep" : "psk" : "open")) {
            w.err ??= "needs a password";
            if (w.pass) w.err = "security does not match";
            continue;
          }
          if (w.need && x.s.sec !== w.need) {
            w.err = "security does not match";
            continue;
          }
          if (w.pass && x.s.pass !== w.pass) {
            w.err = "wrong password";
            continue;
          }
          hit = x;
          break;
        }
      }
      const old = i.link;
      if (!hit) {
        if (old) {
          this.cut(old, true);
          old.b.node.ifs.delete(old.b.name);
        }
        w.on = null;
        continue;
      }
      w.err = null;
      const rate = Math.max(1, Math.round(Math.min(i.max, wifiRate(hit.dbm, hit.s.width) * this.share(hit))));
      if (old && old.b.node === hit.ap && old.ssid === hit.s.ssid) {
        old.rate = rate;
        old.dbm = hit.dbm;
        w.on = { ...w.on, dbm: hit.dbm, rate, chan: hit.s.chan };
        continue;
      }
      if (old) {
        this.cut(old, true);
        old.b.node.ifs.delete(old.b.name);
      }
      const p = hit.ap.add("sta-" + h2.name, { max: 1e5, vlan: hit.s.vlan ?? 1 });
      p.sta = h2.name;
      p.isolate = !!hit.s.isolate;
      const l = new Link(this, i, p, { wifi: true, rate, dbm: hit.dbm });
      l.ssid = hit.s.ssid;
      this.links.add(l);
      w.on = { ap: hit.ap.name, bssid: hit.s.bssid, ssid: hit.s.ssid, sec: hit.s.sec, chan: hit.s.chan, band: hit.s.band, dbm: hit.dbm, rate };
      this.say(h2, `Wi-Fi: connected to "${hit.s.ssid}" (${hit.ap.name}), signal ${hit.dbm} dBm.`, {}, "good");
    }
  }
  // Radio is shared: networks on the same or on overlapping channels take air time from each other
  rivals(ap, s2) {
    return this.aps().filter((a) => a.power).flatMap((a) => a.ssids.filter((x) => x !== s2 && x.band === s2.band && !(a === ap && x.chan === s2.chan)).map((x) => ({ ap: a, s: x, dbm: signal(a, ap, s2.band) }))).filter((x) => x.dbm > -85 && overlap(x.s, s2) > 0);
  }
  share(x) {
    let k = 1;
    for (const r of this.rivals(x.ap, x.s)) k += overlap(r.s, x.s) * (r.s.chan === x.s.chan ? 0.6 : 0.9);
    return 1 / k;
  }
  retune(ap, ssid, o) {
    const s2 = ap.ssids.find((x) => x.ssid === ssid) ?? ap.ssids[0];
    Object.assign(s2, o);
    if (o.chan) s2.band = o.chan > 14 ? 5 : 2.4;
    this.topo();
    this.changed("config");
  }
  // ---------- questions ----------
  clone() {
    return new _Net(JSON.parse(JSON.stringify(this.toJSON())), { quiet: true });
  }
  addressOf(t) {
    const n = this.node(t);
    if (n) return n.ifs ? [...n.ifs.values()].filter((i) => i.name !== "lo").flatMap((i) => i.addrs)[0]?.ip ?? null : null;
    return ip(t) ?? ip6(t);
  }
  // Can this device reach that address? Tried in a copy of the network, so nothing here changes. o.port: with TCP instead of ping
  reach(from, to, o = {}) {
    const key = [from, to, o.port, o.size].join("|");
    if (this.cache.has(key)) return this.cache.get(key);
    let c = this.cache.get("#");
    if (!c) {
      c = this.clone();
      c.sim.run(8e6, 6e4);
      this.cache.set("#", c);
    }
    const h2 = c.node(from), a = c.addressOf(to);
    let r = false;
    if (h2 instanceof Host && a != null) {
      if (o.port) {
        let e = null;
        h2.tcp.connect(a, +o.port, { open: (x) => {
          e = true;
          x.abort();
        }, error: () => {
          e = false;
        } });
        c.sim.run(c.sim.now + 4e6, 6e4, () => e !== null);
        r = e === true;
      } else for (let k = 1; k <= 3 && !r; k++) {
        let e = null;
        h2.echo({ dst: a, id: 6e4 + k, size: o.size ?? 56, df: o.size ? true : void 0, timeout: 35e5 }, (x) => {
          e ??= x;
        });
        c.sim.run(c.sim.now + 4e6, 6e4, () => e);
        r = e?.kind === "reply";
      }
    }
    this.cache.set(key, r);
    return r;
  }
  pinged(h2, dst, e) {
    this.pings.push({ from: h2.name, to: show(dst), ok: e.kind === "reply", kind: e.kind, by: e.from !== void 0 ? show(e.from) : null, text: e.text, ttl: e.ttl, size: e.size });
    if (this.pings.length > 300) this.pings.shift();
    this.emit("ping");
  }
  // ---------- captures ----------
  // The frames that one interface has seen: [{ no, t, dir, bytes, uid }]. Without a name: every frame on every cable, once
  frames(node, iface) {
    const L = [];
    for (const f of this.log) {
      if (!node) {
        if (!f.local) L.push({ no: f.no, t: f.t, bytes: f.bytes, from: f.from.node.name, to: f.to.node.name, port: f.from.name, toPort: f.to.name, uid: f.uid, lost: f.lost });
        continue;
      }
      if (f.from.node.name === node && (!iface || f.from.name === iface)) L.push({ no: f.no, t: f.t, dir: "out", bytes: f.bytes, iface: f.from.name, uid: f.uid });
      else if (f.to.node.name === node && (!iface || f.to.name === iface) && !f.lost && f.t1 <= this.sim.now) L.push({ no: f.no, t: f.t1, dir: "in", bytes: f.wire, iface: f.to.name, uid: f.uid });
    }
    return L;
  }
  pcap(frames) {
    return toPcap(frames, this.epoch);
  }
  toJSON() {
    return { seed: this.cfg.seed, epoch: this.epoch, far: this.cfg.far, devices: Object.fromEntries([...this.nodes].map(([k, n]) => [k, n.toJSON()])), cables: [...this.links].filter((l) => !l.wifi).map((l) => {
      const o = { cat: l.cat, len: l.len };
      if (l.fault) o.fault = l.fault;
      if (l.loss) o.loss = l.loss;
      if (l.wan) o.wan = l.wan;
      return [`${l.a.node.name}:${l.a.name}`, `${l.b.node.name}:${l.b.name}`, o];
    }) };
  }
};
var overlap = (a, b) => {
  if (a.band !== b.band) return 0;
  const d = Math.abs(a.chan - b.chan);
  const w = (a.width + b.width) / 2 / 5;
  return d >= w ? 0 : 1 - d / w;
};
var Cloud = class extends Host {
  constructor(net, name, o) {
    super(net, name, { ...o, ports: o.ports ?? 2 });
    this.far = /* @__PURE__ */ new Map();
    this.src = o;
    this.path = (o.path ?? ["198.51.100.1", "198.51.100.65"]).map(ip);
    for (const [a, v] of Object.entries(o.hosts ?? {})) {
      const h2 = new Host(net, v.name ?? a, { type: "server", ifs: { eth0: { ip: a + "/24", ip6: v.ip6 ? v.ip6 + "/64" : [] } }, services: v.services ?? {}, zone: v.zone, ping: v.ping });
      h2.ms = v.ms ?? 12;
      h2.cloud = this;
      h2.emit4 = (i, n, pkt, x) => this.home(h2, pkt, x.uid);
      h2.out6 = (i, q, body, x) => {
        if (q.src.startsWith("fe80")) return;
        this.home(h2, make.ip6(q, body), x.uid ?? net.uid());
      };
      h2.route = (d) => ({ dev: "eth0", via: null, src: isV6(d) ? null : ip(a) });
      h2.srcFor = (d) => isV6(d) ? v.ip6 : ip(a);
      h2.ifs.get("eth0").up = true;
      this.far.set(ip(a), h2);
      if (v.ip6) this.far.set(ip6(v.ip6), h2);
    }
  }
  start() {
    super.start();
    for (const h2 of new Set(this.far.values())) h2.start();
  }
  in4(i, b, eth, meta, raw) {
    const p = read.ip4(b);
    if (!p?.ok || this.mine(p.dst)) return super.in4(i, b, eth, meta, raw);
    const { net } = this;
    if (PRIVATE.some(([n, l]) => within(p.src, n, l))) return net.drop(this, "private", `${ips(p.src)} is a private address. On the internet nobody knows the way back to it, so the packet is thrown away.`, raw ?? b, meta, i);
    const h2 = this.far.get(p.dst);
    if (!h2 && p.ttl <= 1) return super.in4(i, b, eth, meta, raw);
    if (!h2) {
      if (this.route(p.dst)?.dev) return super.in4(i, b, eth, meta, raw);
      return net.drop(this, "noroute", `Nobody on this small internet has the address ${ips(p.dst)}.`, raw ?? b, meta, i);
    }
    const ttl = p.ttl - 1;
    if (ttl <= 0) return super.in4(i, b, eth, meta, raw);
    const P3 = this.path;
    if (ttl <= P3.length) {
      const at = P3[ttl - 1];
      net.sim.after(h2.ms * 500 * (ttl / (P3.length + 1)) * 2, () => {
        net.drop(this, "ttl", `The TTL has reached 0 at the router ${ips(at)}.`, raw ?? b, meta, i);
        this.send({ src: at, dst: p.src, proto: PR.ICMP, ttl: 255 - ttl }, make.icmp({ type: 11, code: 0, rest: [0, 0, 0, 0] }, p.raw.slice(0, p.hl + 8)), { quiet: true });
      });
      return;
    }
    net.say(this, `${ips(p.dst)} is ${P3.length + 1} routers away, ${h2.ms} ms there and back.`, meta);
    net.sim.after(h2.ms * 500, () => h2.in4(h2.ifs.get("eth0"), make.ip4({ src: p.src, dst: p.dst, proto: p.proto, ttl: ttl - P3.length, id: p.id, df: p.df, mf: p.mf, off: p.off }, p.body), { src: "", dst: "" }, { uid: meta.uid, hops: 0 }));
  }
  in6(i, b, eth, meta, raw) {
    const p = read.ip6(b);
    const h2 = p && this.far.get(p.dst);
    if (!h2) return super.in6(i, b, eth, meta, raw);
    if (p.ttl <= 3) return super.in6(i, make.ip6({ ...p, hops: 1 }, p.body), eth, meta, raw);
    this.net.sim.after(h2.ms * 500, () => h2.in6(h2.ifs.get("eth0"), make.ip6({ src: p.src, dst: p.dst, next: p.next, hops: p.ttl - 3 }, p.body), { src: "", dst: "" }, { uid: meta.uid, hops: 0 }));
  }
  home(h2, pkt, uid) {
    const v6 = pkt[0] >> 4 === 6;
    const p = v6 ? read.ip6(pkt) : read.ip4(pkt);
    const o = this.far.get(p.dst);
    const d = this.path.length + 1;
    this.net.sim.after(h2.ms * 500, () => {
      if (o) return v6 ? o.in6(o.ifs.get("eth0"), pkt, {}, { uid, hops: 0 }) : o.in4(o.ifs.get("eth0"), pkt, {}, { uid, hops: 0 });
      const r = this.route(p.dst);
      if (!r) return;
      const i = this.ifs.get(r.dev);
      if (v6) this.out6(i, { src: p.src, dst: p.dst, next: p.next, hops: p.ttl - d }, p.body, { uid, via: r.via, fwd: true });
      else this.emit4(i, r.via ?? p.dst, make.ip4({ src: p.src, dst: p.dst, proto: p.proto, ttl: p.ttl - d, id: p.id, df: p.df, mf: p.mf, off: p.off }, p.body), { uid, fwd: true });
    });
  }
  toJSON() {
    return { ...super.toJSON(), hosts: this.src.hosts, path: this.path.map(ips), ports: void 0 };
  }
};
var PRIVATE = [["10.0.0.0", 8], ["172.16.0.0", 12], ["192.168.0.0", 16], ["100.64.0.0", 10], ["169.254.0.0", 16]].map(([a, l]) => [ip(a), l]);

// src/kits/net/consoles.js
var padr2 = (s2, n) => String(s2).padEnd(n);
var padl2 = (s2, n) => String(s2).padStart(n);
var table2 = (rows) => {
  const w = [];
  for (const r of rows) r.forEach((x, i) => {
    w[i] = Math.max(w[i] ?? 0, String(x).length);
  });
  return rows.map((r) => r.map((x, i) => i === r.length - 1 ? x : padr2(x, w[i])).join("  ").trimEnd() + "\n").join("");
};
var Mini = class {
  // the part of a shell that the terminal window needs
  constructor(node, exec, prompt, note) {
    Object.assign(this, { node, exec, prompt, note, history: [], code: 0, frames: [], job: null, vars: {} });
    this.net = { node };
    this.user = { name: "root" };
  }
  now() {
    return this.node.net.epoch + this.node.net.sim.now / 1e3;
  }
  reap() {
    return "";
  }
  popFrame() {
    return null;
  }
  async run(line3) {
    const W = /* @__PURE__ */ new Set();
    const j = { aborted: false, stop: () => false, interrupt() {
      j.aborted = true;
      for (const w of [...W]) w();
    }, wait: (ms2) => j.aborted ? Promise.reject(new Interrupt()) : new Promise((ok, no) => {
      const t2 = setTimeout(() => {
        W.delete(x);
        ok();
      }, ms2);
      const x = () => {
        clearTimeout(t2);
        W.delete(x);
        no(new Interrupt());
      };
      W.add(x);
    }) };
    this.job = j;
    const t = this.term;
    const c = { out: (s2) => t.write(s2), err: (s2) => t.write(s2), tty: true, term: t, who: { name: "root", uid: 0 }, sh: this, wait: j.wait, stdin: null };
    try {
      this.code = await this.exec(line3, c) ?? 0;
    } catch (e) {
      if (e instanceof Interrupt) this.code = 130;
      else if (e?.message && e.code !== void 0) {
        t.write(e.message + "\n");
        this.code = e.code;
      } else {
        console.debug(line3, e);
        t.write("That did not work. Check the spelling.\n");
        this.code = 1;
      }
    }
    this.job = null;
    return this.code;
  }
};
var lang = (o) => ({ parse: () => {
}, more: () => false, syntax: () => false, crash: (e) => `The simulation had a problem: ${e.message}
`, hist: false, cont: () => ["> "], complete: () => ({ word: "", items: [] }), keys: ["/", "-", ".", ":"], ...o });
var line2 = (k, v) => {
  const w = 34;
  let s2 = k;
  while (s2.length < w) s2 += s2.length % 2 === 0 ? " " : ".";
  return `   ${s2.slice(0, w)}: ${v}
`;
};
var wmac = (m) => m.toUpperCase().replace(/:/g, "-");
var ad = (i) => i.medium === "wifi" ? "Wireless LAN adapter Wi-Fi" : "Ethernet adapter Ethernet";
var WERR = { "Destination Host Unreachable": "Destination host unreachable.", "Destination Net Unreachable": "Destination net unreachable.", "Time to live exceeded": "TTL expired in transit.", "Frag needed and DF set": "Packet needs to be fragmented but DF set.", "Destination Port Unreachable": "Destination port unreachable." };
var wid = 1;
var WIN = {
  ipconfig: async (c, n, a) => {
    const f = (a[0] ?? "").toLowerCase().replace(/^-/, "/");
    const I = [...n.ifs.values()].filter((i) => i.name !== "lo");
    if (f === "/release") {
      for (const i of I) dhcpRelease(n, i);
      c.sh.note("dhcp-release");
    } else if (f === "/renew") {
      for (const i of I.filter((x) => x.dhcp && x.carrier)) {
        i.addrs = i.addrs.filter((x) => !x.auto);
        if (i.lease) dhcpRelease(n, i);
        i.dhcping = false;
        dhcpClient(n, i);
        await until(c, n.net, () => !i.dhcping, 12e6);
        if (!i.lease) c.out("An error occurred while renewing interface Ethernet : unable to contact your DHCP server. Request has timed out.\n");
        else c.sh.note("dhcp", ips(i.lease.ip));
      }
    } else if (f === "/flushdns") {
      c.out("\nWindows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache.\n");
      return 0;
    } else if (f && f !== "/all") {
      c.out(`
Error: unrecognized or incomplete command line.

USAGE:
    ipconfig [/all | /renew | /release | /flushdns]
`);
      return 1;
    }
    const all = f === "/all";
    let s2 = "\nWindows IP Configuration\n\n";
    if (all) s2 += line2("Host Name ", n.name) + line2("Primary Dns Suffix  ", n.search) + line2("Node Type ", "Hybrid") + line2("IP Routing Enabled", "No") + line2("WINS Proxy Enabled", "No") + "\n";
    for (const i of I) {
      s2 += `${ad(i)}:

`;
      if (!i.carrier) {
        s2 += line2("Media State ", "Media disconnected") + line2("Connection-specific DNS Suffix  ", "") + (all ? line2("Physical Address", wmac(i.mac)) : "") + "\n";
        continue;
      }
      s2 += line2("Connection-specific DNS Suffix  ", i.lease ? n.search : "");
      if (all) s2 += line2("Description ", "Virtual Ethernet Adapter") + line2("Physical Address", wmac(i.mac)) + line2("DHCP Enabled", i.dhcp ? "Yes" : "No") + line2("Autoconfiguration Enabled ", "Yes");
      for (const x of i.addrs6) s2 += line2(scope6(x.ip) === "link" ? "Link-local IPv6 Address " : "IPv6 Address", x.ip + (scope6(x.ip) === "link" ? "%11" : "") + (all ? "(Preferred)" : ""));
      for (const x of i.addrs) s2 += line2(x.auto ? "Autoconfiguration IPv4 Address" : "IPv4 Address", ips(x.ip) + (all ? "(Preferred)" : "")) + line2("Subnet Mask ", ips(mask(x.len)));
      if (all && i.lease) s2 += line2("Lease Obtained", new Date(n.net.epoch + i.lease.t / 1e3).toUTCString().slice(0, 25));
      s2 += line2("Default Gateway ", n.gateway ?? "");
      if (all && i.lease) s2 += line2("DHCP Server ", ips(i.lease.server));
      if (all) s2 += line2("DNS Servers ", n.dns.join("\n" + " ".repeat(39)));
      s2 += "\n";
    }
    c.out(s2);
    c.sh.note("ipconfig", all ? "all" : "short");
    return 0;
  },
  ping: async (c, n, a) => {
    let cnt = 4, size = 32, ttl, df = false, w = 4e6, host = null;
    for (let k = 0; k < a.length; k++) {
      const x = a[k].toLowerCase().replace(/^\//, "-");
      if (x === "-t") cnt = Infinity;
      else if (["-n", "-l", "-i", "-w"].includes(x)) {
        const v = +a[++k];
        if (!(v >= 0)) {
          c.out(`Value must be supplied for option ${x}.
`);
          return 1;
        }
        if (x === "-n") cnt = v || 1;
        else if (x === "-l") {
          if (v > 65500) {
            c.out("Bad value for option -l, valid range is from 0 to 65500.\n");
            return 1;
          }
          size = v;
        } else if (x === "-i") {
          if (v < 1 || v > 255) {
            c.out("Bad value for option -i, valid range is from 1 to 255.\n");
            return 1;
          }
          ttl = v;
        } else w = v * 1e3;
      } else if (x === "-f") df = true;
      else if (x[0] === "-" && x !== "-4" && x !== "-6" && x !== "-a") {
        c.out(`Bad option ${a[k]}.

Usage: ping [-t] [-n count] [-l size] [-f] [-i TTL] [-w timeout] target_name
`);
        return 1;
      } else if (x[0] !== "-") host = a[k];
    }
    if (!host) {
      c.out("\nUsage: ping [-t] [-n count] [-l size] [-f] [-i TTL] [-w timeout] target_name\n");
      return 1;
    }
    const R2 = await resolve(c, host, isV6(host));
    if (R2.err) {
      c.out(`Ping request could not find host ${host}. Please check the name and try again.
`);
      return 1;
    }
    const T = show(R2.a), net = n.net;
    c.out(`
Pinging ${R2.lit ? T : `${host} [${T}]`} with ${size} bytes of data:
`);
    const id = 256 + (wid++ & 255);
    const rt = [];
    let sent2 = 0, got = 0;
    const local = [...n.ifs.values()].find((i) => i.name !== "lo")?.addrs[0]?.ip;
    try {
      for (let k = 1; k <= cnt; k++) {
        sent2++;
        let e = null;
        const t0 = net.sim.now;
        n.echo({ dst: R2.a, id, seq: k, size, ttl, df, timeout: w }, (x) => {
          e ??= x;
        });
        await until(c, net, () => e, w + 1e5);
        const ms2 = (e?.rtt ?? 0) / 1e3;
        if (e?.kind === "reply") {
          got++;
          rt.push(ms2);
          c.out(`Reply from ${show(e.from)}: ${isV6(T) ? "" : `bytes=${e.size - 8} `}time${ms2 < 1 ? "<1ms" : `=${Math.round(ms2)}ms`}${isV6(T) ? "" : ` TTL=${e.ttl}`}
`);
        } else if (e?.kind === "error") {
          if (e.local) got++;
          else got++;
          c.out(`Reply from ${show(e.from ?? local ?? 0)}: ${WERR[e.text] ?? e.text + "."}
`);
          c.sh.note("icmp-error", e.text);
        } else if (e?.kind === "local") c.out(e.err === "EMSGSIZE" ? "Packet needs to be fragmented but DF set.\n" : "PING: transmit failed. General failure.\n");
        else c.out("Request timed out.\n");
        if (k < cnt) await until(c, net, () => net.sim.now >= t0 + 1e6, 1e6);
      }
    } catch (e) {
      if (!(e instanceof Interrupt)) throw e;
      c.out("Control-C\n");
    }
    c.out(`
Ping statistics for ${T}:
    Packets: Sent = ${sent2}, Received = ${got}, Lost = ${sent2 - got} (${Math.round((sent2 - got) / sent2 * 100)}% loss),
${rt.length ? `Approximate round trip times in milli-seconds:
    Minimum = ${Math.floor(Math.min(...rt))}ms, Maximum = ${Math.floor(Math.max(...rt))}ms, Average = ${Math.floor(rt.reduce((x, y) => x + y, 0) / rt.length)}ms
` : ""}`);
    c.sh.note(rt.length ? "ping" : "ping-failed", T);
    return rt.length ? 0 : 1;
  },
  tracert: async (c, n, a) => {
    const host = a.find((x) => !/^[-/]/.test(x) && !/^\d+$/.test(x));
    if (!host) {
      c.out("\nUsage: tracert [-d] [-h maximum_hops] target_name\n");
      return 1;
    }
    const R2 = await resolve(c, host);
    if (R2.err) {
      c.out(`Unable to resolve target system name ${host}.
`);
      return 1;
    }
    const net = n.net, id = 512;
    c.out(`
Tracing route to ${R2.lit ? show(R2.a) : `${host} [${show(R2.a)}]`}
over a maximum of 30 hops:

`);
    const max = +(a[a.indexOf("-h") + 1] ?? 30) || 30;
    let seq = 0;
    for (let t = 1; t <= (a.includes("-h") ? max : 30); t++) {
      let s2 = padl2(t, 3) + " ", from = null, end = false, text2 = "";
      for (let k = 0; k < 3; k++) {
        let e = null;
        n.echo({ dst: R2.a, id, seq: ++seq, ttl: t, size: 64, timeout: 2e6 }, (x) => {
          e ??= x;
        });
        await until(c, net, () => e, 21e5);
        if (e?.kind === "reply" || e?.kind === "error") {
          const ms2 = e.rtt / 1e3;
          s2 += `${padl2(ms2 < 1 ? "<1" : Math.round(ms2), 5)} ms `;
          from = e.from;
          if (e.kind === "reply") end = true;
          else if (e.type === 3) {
            end = true;
            text2 = WERR[e.text] ?? e.text;
          }
        } else s2 += "    *    ";
      }
      c.out(`${s2} ${from == null ? "Request timed out." : (() => {
        const nm = a.includes("-d") ? null : nameOf(n, from);
        return (nm && nm !== "_gateway" ? `${nm} [${show(from)}]` : show(from)) + (text2 ? ` reports: ${text2}` : "");
      })()}
`);
      if (end) break;
    }
    c.out("\nTrace complete.\n");
    c.sh.note("traceroute", host);
    return 0;
  },
  arp: (c, n, a) => {
    const f = (a[0] ?? "").replace("/", "-").toLowerCase();
    if (f === "-a" || f === "-g") {
      const L = [...n.arp].filter(([, e]) => e.mac && e.state !== "FAILED");
      for (const i of n.ifs.values()) {
        if (i.name === "lo" || !i.addrs[0]) continue;
        const E = L.filter(([, e]) => e.dev === i.name);
        c.out(`
Interface: ${ips(i.addrs[0].ip)} --- 0xb
  Internet Address      Physical Address      Type
` + E.map(([k, e]) => `  ${padr2(k, 22)}${padr2(wmac(e.mac), 22)}${e.state === "PERMANENT" ? "static" : "dynamic"}
`).join("") + `  ${padr2(ips(bcastOf(i.addrs[0].ip, i.addrs[0].len)), 22)}${padr2(wmac(BCAST), 22)}static
`);
      }
      if (![...n.ifs.values()].some((i) => i.name !== "lo" && i.addrs[0])) c.out("No ARP Entries Found.\n");
      c.sh.note("arp-a");
      return 0;
    }
    if (f === "-s") {
      const m = mac(a[2]?.replace(/-/g, ":"));
      if (ip(a[1]) == null || !m) {
        c.out("ARP: bad argument: " + (a[2] ?? a[1] ?? "") + "\n");
        return 1;
      }
      n.arp.set(a[1], { ip: ip(a[1]), mac: m, dev: n.first()?.name, state: "PERMANENT", t: n.net.sim.now, q: [] });
      n.net.changed("config");
      c.sh.note("neigh-add", a[1]);
      return 0;
    }
    if (f === "-d") {
      if (a[1] && a[1] !== "*") {
        if (!n.arp.delete(a[1])) {
          c.out("The ARP entry deletion failed: Element not found.\n");
          return 1;
        }
      } else n.arp.clear();
      n.net.changed("config");
      return 0;
    }
    c.out("\nDisplays and modifies the IP-to-Physical address translation tables.\n\nARP -s inet_addr eth_addr\nARP -d inet_addr\nARP -a\n");
    return f ? 1 : 0;
  },
  route: (c, n, a) => {
    const f = (a[0] ?? "").toLowerCase();
    if (f === "print") {
      c.out(`===========================================================================
Interface List
${[...n.ifs.values()].filter((i) => i.name !== "lo").map((i) => ` 11...${i.mac.replace(/:/g, " ")} ......Virtual Ethernet Adapter
`).join("")}  1...........................Software Loopback Interface 1
===========================================================================

IPv4 Route Table
===========================================================================
Active Routes:
Network Destination        Netmask          Gateway       Interface  Metric
${n.table().sort((x, y) => x.net - y.net).map((r) => `${padl2(ips(r.net), 17)} ${padl2(ips(mask(r.len)), 16)} ${padl2(r.via != null ? ips(r.via) : "On-link", 16)} ${padl2(ips(n.ifs.get(r.dev)?.addrs[0]?.ip ?? 0), 15)} ${padl2(25 + (r.metric ?? 0), 6)}
`).join("")}===========================================================================
`);
      c.sh.note("ip-r");
      return 0;
    }
    if (f === "add") {
      const m = a.findIndex((x) => /^mask$/i.test(x));
      const d = a[1] === "0.0.0.0" ? "default" : `${a[1]}/${m > 0 ? maskLen(a[m + 1]) ?? "?" : 32}`;
      const g = m > 0 ? a[m + 2] : a[2];
      const e = n.addRoute(d, g);
      c.out(e ? "The route addition failed: The parameter is incorrect.\n" : " OK!\n");
      return e ? 1 : 0;
    }
    if (f === "delete") {
      const ok = n.delRoute(a[1] === "0.0.0.0" ? "default" : n.routes.find((r) => ips(r.net) === a[1]) ? `${a[1]}/${n.routes.find((r) => ips(r.net) === a[1]).len}` : "x");
      c.out(ok ? " OK!\n" : "The route deletion failed: Element not found.\n");
      return ok ? 0 : 1;
    }
    c.out("\nManipulates network routing tables.\n\nROUTE PRINT\nROUTE ADD destination MASK netmask gateway\nROUTE DELETE destination\n");
    return 1;
  },
  netstat: (c, n, a) => {
    const f = a.join("").toLowerCase();
    if (/r/.test(f)) return WIN.route(c, n, ["print"]);
    const o = /o/.test(f), all = /a/.test(f);
    c.out(`
Active Connections

  Proto  Local Address          Foreign Address        State${o ? "           PID" : ""}
` + [...all ? [...n.tcp.ports.values()].map((l) => ["TCP", `0.0.0.0:${l.port}`, "0.0.0.0:0", "LISTENING", l.pid]) : [], ...n.tcp.list().map((k) => ["TCP", `${show(k.lip)}:${k.lport}`, `${show(k.rip)}:${k.rport}`, k.state, k.pid ?? 4]), ...all ? [...n.udp.values()].map((u) => ["UDP", `0.0.0.0:${u.port}`, "*:*", "", u.pid ?? 4]) : []].map((r) => `  ${padr2(r[0], 6)} ${padr2(r[1], 22)} ${padr2(r[2], 22)} ${o ? padr2(r[3], 15) + " " + r[4] : r[3]}
`).join(""));
    c.sh.note("ss");
    return 0;
  },
  getmac: (c, n) => {
    c.out(`
Physical Address    Transport Name
=================== ==========================================================
${[...n.ifs.values()].filter((i) => i.name !== "lo").map((i) => `${padr2(wmac(i.mac), 19)} ${i.carrier ? "\\Device\\Tcpip_{4D36E972-E325-11CE-BFC1-08002BE10318}" : "Media disconnected"}
`).join("")}`);
    c.sh.note("getmac");
    return 0;
  },
  nslookup: async (c, n, a) => {
    if (!a[0]) {
      c.out("Type a name after the command, for example: nslookup web01\n");
      return 1;
    }
    const s2 = ip(a[1] ?? n.dns[0]);
    if (s2 == null) {
      c.out("*** Default servers are not available\n");
      return 1;
    }
    const nm = a[0].includes(".") ? a[0] : `${a[0]}.${n.search}`;
    let d = false, r, e;
    resolveAt(n, s2, nm, "A", (x, y) => {
      d = true;
      e = x;
      r = y;
    }, { tries: 2, timeout: 2e6 });
    await until(c, n.net, () => d, 9e6);
    if (e) {
      c.out(`DNS request timed out.
    timeout was 2 seconds.
Server:  UnKnown
Address:  ${ips(s2)}

*** Request to UnKnown timed-out
`);
      return 1;
    }
    c.out(`Server:  ${nameOf(n, s2) ?? "UnKnown"}
Address:  ${ips(s2)}

${r.rcode ? `*** ${nameOf(n, s2) ?? "UnKnown"} can't find ${a[0]}: Non-existent domain
` : `Name:    ${nm}
Address:  ${r.an.map((x) => x.data).join(", ")}

`}`);
    c.sh.note("dig", nm);
    return r.rcode ? 1 : 0;
  },
  netsh: (c, n, a) => {
    const t = a.join(" ").toLowerCase();
    const i = [...n.ifs.values()].find((x) => x.name !== "lo");
    let m;
    if (/^int\w* (ip|ipv4) show conf/.test(t)) {
      c.out(`
Configuration for interface "Ethernet"
    DHCP enabled:                         ${i.dhcp ? "Yes" : "No"}
${i.addrs.map((x) => `    IP Address:                           ${ips(x.ip)}
    Subnet Prefix:                        ${ips(x.ip & mask(x.len))}/${x.len} (mask ${ips(mask(x.len))})
`).join("")}    Default Gateway:                      ${n.gateway ?? ""}
`);
      return 0;
    }
    if (m = /^int\w* (?:ip|ipv4) set address (?:name=)?"?(?:ethernet|wi-fi)"? (?:source=)?(static|dhcp)(?: (?:addr(?:ess)?=)?(\S+) (?:mask=)?(\S+)(?: (?:gateway=)?(\S+))?)?$/.exec(t)) {
      if (m[1] === "dhcp") {
        i.dhcp = true;
        i.addrs = [];
        dhcpClient(n, i);
        return 0;
      }
      const l = maskLen(m[3] ?? "");
      if (ip(m[2]) == null || l == null) {
        c.out("The parameter is incorrect.\n");
        return 1;
      }
      i.dhcp = false;
      n.routes = [];
      n.setIp(i.name, `${m[2]}/${l}`);
      if (m[4]) n.setGw(m[4]);
      c.sh.note("netsh", m[2]);
      return 0;
    }
    if (m = /^int\w* (?:ip|ipv4) set dns\w* (?:name=)?"?(?:ethernet|wi-fi)"? (?:source=)?static (?:addr(?:ess)?=)?(\S+)/.exec(t)) {
      n.dns = [m[1]];
      return 0;
    }
    c.out('This lab knows:\n  netsh interface ip show config\n  netsh interface ip set address "Ethernet" static 10.20.4.22 255.255.255.0 10.20.4.1\n  netsh interface ip set address "Ethernet" dhcp\n');
    return 1;
  },
  hostname: (c, n) => {
    c.out(n.name + "\n");
  },
  whoami: (c, n) => {
    c.out(`harbourline\\${n.user ?? "user"}
`);
  },
  cls: (c) => {
    c.term.clear();
  },
  ver: (c) => {
    c.out("\nMicrosoft Windows [Version 10.0.26100.2314]\n");
  },
  echo: (c, n, a) => {
    c.out(a.join(" ") + "\n");
  },
  date: (c) => {
    c.out("The current date is: " + new Date(c.sh.now()).toUTCString().slice(0, 16) + "\n");
  },
  time: (c) => {
    c.out("The current time is: " + new Date(c.sh.now()).toISOString().slice(11, 22) + "\n");
  },
  curl: (c, n, a) => K.curl({ ...c, name: "curl", args: a, abs: (x) => x, vfs: { write() {
  } } }, n),
  dir: (c) => {
    c.out(" Volume in drive C has no label.\n\n Directory of C:\\Users\\user\n\n               0 File(s)              0 bytes\n\nThis console is only here for the network commands.\n");
  },
  exit: (c) => {
    c.out("This is the last window of this computer, so the lab keeps it open.\n");
  },
  telnet: async (c, n, a) => K.telnet({ ...c, args: a }, n),
  help: (c) => {
    c.out("Network commands on this computer:\n\n" + table2([["IPCONFIG", "Shows the addresses. /all shows everything, /renew asks DHCP again."], ["PING", "Asks another computer for an answer."], ["ARP", "-a shows which MAC address belongs to which IP address."], ["TRACERT", "Shows the routers on the way."], ["ROUTE", "PRINT shows the routing table."], ["NETSTAT", "-ano shows open connections and ports."], ["NSLOOKUP", "Asks the DNS server for a name."], ["GETMAC", "Shows the MAC address."], ["NETSH", "Changes the address."], ["HOSTNAME", "Shows the name of this computer."], ["CLS", "Clears the screen."]]));
  }
};
var winLang = (node) => lang({ start: (t, note) => {
  const s2 = new Mini(node, async (l, c) => {
    const T = (l.match(/"[^"]*"|\S+/g) ?? []).map((x) => x.replace(/^"|"$/g, ""));
    if (!T.length) return 0;
    const n = T[0].toLowerCase().replace(/\.exe$/, "");
    const f = Object.hasOwn(WIN, n) ? WIN[n] : null;
    if (!f) {
      c.out(`'${T[0]}' is not recognized as an internal or external command,
operable program or batch file.
`);
      if (["ip", "ifconfig"].includes(n)) c.out("(On Windows the command is ipconfig.)\n");
      if (n === "traceroute") c.out("(On Windows the command is tracert.)\n");
      return 9009;
    }
    c.name = n;
    c.args = T.slice(1);
    const r = await f(c, node, T.slice(1));
    if (!r) note("ran", n, c.args, 0);
    return r ?? 0;
  }, () => ({}), note);
  s2.term = t;
  return s2;
}, prompt: () => [`C:\\Users\\${node.user ?? "user"}>`], hello: (t) => t.write("Microsoft Windows [Version 10.0.26100.2314]\n(c) Microsoft Corporation. All rights reserved.\n\n"), complete: (sh, v) => {
  const w = /\S*$/.exec(v)[0];
  return { word: w, items: v.trim().includes(" ") ? [] : Object.keys(WIN).filter((x) => x.startsWith(w.toLowerCase())).map((x) => ({ v: x + " ", label: x })) };
} });
var portUp = (i) => i.errdis ? `off (${i.errdis})` : !i.up ? "switched off" : i.link?.up ? "up" : "no cable";
var P = (c, n, p) => {
  const i = n.port(p);
  if (!i) c.err(`There is no port ${p}. Try "show ports".
`);
  return i;
};
var vid = (c, v) => {
  const k = +v;
  if (!(Number.isInteger(k) && k >= 1 && k <= 4094)) {
    c.err("A VLAN number goes from 1 to 4094.\n");
    return 0;
  }
  return k;
};
var swTree = (n) => ({
  show: {
    ports: ["All ports: state, speed, VLAN", (c) => {
      c.out(table2([["PORT", "STATE", "SPEED", "MODE", "VLAN", "NAME"], ...[...n.ifs.values()].sort((a, b) => cmpPort(a.name, b.name)).map((i) => [i.name, portUp(i) + (i.stp === "blocking" ? ", blocked (loop)" : ""), i.link?.up ? i.link.speed + " Mbit/s" : "-", i.mode, i.mode === "trunk" ? `${i.allowed ? i.allowed.join(",") : "all"} (untagged ${i.native})` : i.vlan, i.desc || "-"])]));
      c.sh.note("show-ports");
    }],
    "mac-table": ["Which MAC address is behind which port", (c) => {
      const L = n.entries();
      c.out(table2([["VLAN", "MAC ADDRESS", "PORT", "KIND", "AGE"], ...L.map((e) => [e.vlan, e.mac, e.port, e.static ? "static" : "learned", e.static ? "-" : Math.floor((n.net.sim.now - e.t) / 1e6) + " s"])]));
      c.out(`${L.length} address${L.length === 1 ? "" : "es"}
`);
      c.sh.note("show-mac");
    }],
    vlans: ["The virtual networks and their ports", (c) => {
      c.out(table2([["VLAN", "NAME", "PORTS"], ...Object.entries(n.vlans).map(([v, nm]) => [v, nm, [...n.ifs.values()].filter((i) => i.mode === "trunk" ? n.carries(i, +v) : i.vlan === +v).map((i) => i.name + (i.mode === "trunk" ? "(trunk)" : "")).sort(cmpPort).join(" ") || "-"])]));
      c.sh.note("show-vlans");
    }],
    protection: ["ARP inspection, DHCP snooping, port security", (c) => {
      c.out(`ARP inspection: ${n.dai.on ? "on" : "off"}${n.dai.on ? `, trusted ports: ${[...n.dai.trust].join(" ") || "none"}, dropped: ${n.dai.hits ?? 0}` : ""}
DHCP snooping:  ${n.snoop.on ? "on" : "off"}${n.snoop.on ? `, trusted ports: ${[...n.snoop.trust].join(" ") || "none"}` : ""}

Known pairs:
${table2([["IP ADDRESS", "MAC ADDRESS", "PORT"], ...[...n.bind].map(([a, b]) => [a, b.mac, b.port ?? "-"])])}
Port security:
${Object.entries(n.sec).map(([p, s2]) => `${p}: at most ${s2.max} (${[...s2.macs].join(", ") || "none seen yet"}), violations ${s2.hits}
`).join("") || "not used\n"}`);
      c.sh.note("show-protection");
    }],
    config: ["The whole configuration", (c) => {
      c.out(JSON.stringify(n.toJSON(), null, 2).replace(/[{}",]/g, "").replace(/^\s*[[\]]?\s*\n/gm, "").trimStart() + "\n");
    }],
    ...evTree(n).show
  },
  port: { $p: {
    vlan: { $v: ["Put the port into one VLAN", (c, [p, v]) => {
      const i = P(c, n, p), k = vid(c, v);
      if (!i || !k) return 1;
      i.mode = "access";
      i.vlan = k;
      n.vlans[k] ??= "VLAN" + k;
      n.flush(i.name);
      n.net.changed("config");
      c.out(`${i.name} is now a port of VLAN ${k} (${n.vlans[k]}).
`);
      c.sh.note("port-vlan", `${i.name} ${k}`);
      return 0;
    }] },
    trunk: { "": ["Carry several VLANs, with tags", (c, [p]) => trunk(c, n, p)], $l: ["Carry only these VLANs, for example 10,20", (c, [p, l]) => trunk(c, n, p, l)] },
    on: ["Switch the port on. Also clears a security stop", (c, [p]) => {
      const i = P(c, n, p);
      if (!i) return 1;
      i.up = true;
      i.errdis = null;
      const s2 = n.sec[i.name];
      if (s2) s2.macs.clear();
      n.net.topo();
      n.net.changed("config");
      c.out(`${i.name} is on.
`);
      return 0;
    }],
    off: ["Switch the port off", (c, [p]) => {
      const i = P(c, n, p);
      if (!i) return 1;
      i.up = false;
      n.net.topo();
      n.net.changed("config");
      c.out(`${i.name} is off.
`);
      c.sh.note("port-off", i.name);
      return 0;
    }],
    name: { $$: ["Give the port a name", (c, [p, ...w]) => {
      const i = P(c, n, p);
      if (!i) return 1;
      i.desc = w.join(" ").slice(0, 40);
      n.net.changed("config");
      return 0;
    }] },
    security: { off: ["No limit", (c, [p]) => {
      const i = P(c, n, p);
      if (!i) return 1;
      delete n.sec[i.name];
      n.net.changed("config");
      return 0;
    }], $n: ["How many different MAC addresses may use the port", (c, [p, k]) => {
      const i = P(c, n, p);
      if (!i) return 1;
      if (!(+k >= 1 && +k <= 100)) {
        c.err("Type a number from 1 to 100.\n");
        return 1;
      }
      n.sec[i.name] = { max: +k, macs: /* @__PURE__ */ new Set(), hits: 0 };
      n.net.changed("config");
      c.out(`${i.name}: at most ${k} MAC address${+k === 1 ? "" : "es"}. The next one stops the port.
`);
      c.sh.note("port-security", i.name);
      return 0;
    }] }
  } },
  vlan: { $v: { name: { $$: ["Create a VLAN or change its name", (c, [v, ...w]) => {
    const k = vid(c, v);
    if (!k) return 1;
    n.vlans[k] = w.join(" ").slice(0, 24);
    n.net.changed("config");
    c.out(`VLAN ${k} is called ${n.vlans[k]}.
`);
    c.sh.note("vlan", k);
    return 0;
  }] }, delete: ["Remove a VLAN. Its ports go back to VLAN 1", (c, [v]) => {
    const k = vid(c, v);
    if (!k || !n.vlans[k] || k === 1) {
      c.err(k === 1 ? "VLAN 1 cannot be removed.\n" : "There is no such VLAN.\n");
      return 1;
    }
    delete n.vlans[k];
    for (const i of n.ifs.values()) if (i.vlan === k) i.vlan = 1;
    n.net.changed("config");
    return 0;
  }] } },
  protect: { arp: { on: ["Check every ARP message against the list of known pairs", (c) => {
    n.dai.on = true;
    n.net.changed("config");
    c.out("ARP inspection is on. Untrusted ports are checked.\n");
    c.sh.note("dai", "on");
  }], off: ["Stop checking", (c) => {
    n.dai.on = false;
    n.net.changed("config");
    c.out("ARP inspection is off.\n");
  }], trust: { $p: ["A port that is not checked, for example to the next switch", (c, [p]) => {
    const i = P(c, n, p);
    if (!i) return 1;
    n.dai.trust.add(i.name);
    n.net.changed("config");
    return 0;
  }] } }, dhcp: { on: ["Only trusted ports may give out addresses", (c) => {
    n.snoop.on = true;
    n.net.changed("config");
    c.out("DHCP snooping is on.\n");
    c.sh.note("snoop", "on");
  }], off: ["Stop checking", (c) => {
    n.snoop.on = false;
    n.net.changed("config");
  }], trust: { $p: ["The port of the real DHCP server", (c, [p]) => {
    const i = P(c, n, p);
    if (!i) return 1;
    n.snoop.trust.add(i.name);
    n.net.changed("config");
    return 0;
  }] } } },
  bind: { $ip: { $mac: { "": ["Write down that this IP address belongs to this MAC address", (c, a) => bind(c, n, a)], $p: ["The same, and only on this port", (c, a) => bind(c, n, a)] } } },
  clear: { "mac-table": ["Forget everything learned", (c) => {
    n.flush();
    n.net.changed("table");
    c.out("The table is empty. The switch learns again.\n");
    c.sh.note("clear-mac");
  }] },
  mirror: { $from: { $to: ["Copy everything from one port to another, for an analyser", (c, [a, b]) => {
    const x = P(c, n, a), y = P(c, n, b);
    if (!x || !y) return 1;
    n.mirror = { from: [x.name], to: y.name };
    n.net.changed("config");
    c.out(`Everything that arrives on ${x.name} is copied to ${y.name}.
`);
    return 0;
  }] }, off: ["No copies", () => {
    n.mirror = null;
    n.net.changed("config");
  }] }
});
var trunk = (c, n, p, l) => {
  const i = P(c, n, p);
  if (!i) return 1;
  const L = l ? l.split(",").map(Number) : null;
  if (L?.some((x) => !(x >= 1 && x <= 4094))) {
    c.err("Write the VLAN numbers with commas, for example 10,20\n");
    return 1;
  }
  i.mode = "trunk";
  i.allowed = L;
  n.flush(i.name);
  n.net.changed("config");
  c.out(`${i.name} is now a trunk for ${L ? "VLAN " + L.join(", ") : "all VLANs"}.
`);
  c.sh.note("port-trunk", i.name);
  return 0;
};
var bind = (c, n, [a, m, p]) => {
  const x = mac(m);
  if (ip(a) == null || !x) {
    c.err("Type: bind IP-ADDRESS MAC-ADDRESS PORT, for example bind 10.20.4.1 52:54:00:12:34:56 8\n");
    return 1;
  }
  if (p && !n.port(p)) return P(c, n, p) ? 0 : 1;
  n.bind.set(a, { mac: x, port: p ? pn(p) : null, vlan: 1 });
  n.net.changed("config");
  c.sh.note("bind", a);
  return 0;
};
var evTree = (n) => ({ show: { log: ["The last things that this device noticed", (c) => {
  const L = n.net.story.filter((e) => e.node === n.name && e.tone !== "dim").slice(-15);
  c.out(L.map((e) => `${(e.t / 1e6).toFixed(3)}s  ${e.text}
`).join("") || "Nothing yet.\n");
}] } });
var setIf = (c, n, name, t) => {
  const m = /^(eth\d+)\.(\d+)$/.exec(name);
  if (!n.ifs.has(name) && m && n.ifs.has(m[1])) {
    const v = vid(c, m[2]);
    if (!v) return 1;
    const i2 = n.add(name, { mac: n.ifs.get(m[1]).mac });
    i2.parent = n.ifs.get(m[1]);
    i2.vid = v;
  }
  const i = n.ifs.get(name);
  if (!i || name === "lo") {
    c.err(`There is no interface ${name}. Try "show interfaces".
`);
    return 1;
  }
  const k = cidr(t);
  if (!k || k.bare) {
    c.err("Type the address with its size, for example 10.20.7.1/24\n");
    return 1;
  }
  n.setIp(name, t);
  if (i.up) n.ifUp(i);
  c.out(`${name} has the address ${ips(k.ip)}/${k.len}.
`);
  c.sh.note("if-address", `${name} ${t}`);
  return 0;
};
var ruleText = (r) => `${r.action} ${r.proto} from ${[r.from].flat().join(",")} to ${[r.to].flat().join(",")}${r.port && r.port !== "any" ? ` port ${r.port}` : ""}${r.name ? ` "${r.name}"` : ""}`;
var parseRule = (w) => {
  const r = { action: null, from: "any", to: "any", proto: "any", port: "any" };
  const nm = /"([^"]+)"/.exec(w.join(" "));
  if (nm) r.name = nm[1];
  const T = w.join(" ").replace(/"[^"]*"/, "").trim().split(/\s+/);
  const okA = (x) => x === "any" || x.split(",").every((y) => cidr(y));
  for (let i = 0; i < T.length; i++) {
    const x = T[i];
    if (["allow", "deny", "reject"].includes(x)) r.action = x;
    else if (["tcp", "udp", "icmp", "any"].includes(x)) r.proto = x;
    else if (x === "from" || x === "to") {
      const v = T[++i];
      if (!v || !okA(v)) return `"${v ?? ""}" is not an address. Use any, 10.20.4.0/24 or 10.20.4.20`;
      r[x] = v.includes(",") ? v.split(",") : v;
    } else if (x === "port") {
      const v = T[++i];
      if (!v || !/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(v)) return `"${v ?? ""}" is not a port`;
      r.port = v;
    } else return `I do not understand "${x}"`;
  }
  if (!r.action) return "Start with allow, deny or reject";
  if (r.port !== "any" && !["tcp", "udp"].includes(r.proto)) return "A port needs tcp or udp before it";
  return r;
};
var rtTree = (n) => {
  const T = {
    show: {
      interfaces: ["Interfaces and addresses", (c) => {
        c.out(table2([["INTERFACE", "STATE", "ADDRESS", "MAC ADDRESS", "SPEED", "MTU"], ...[...n.ifs.values()].filter((i) => i.name !== "lo").map((i) => [i.name, portUp(i.parent ? { ...i, up: i.up, link: i.parent.link, errdis: null } : i), i.addrs.map((a) => `${ips(a.ip)}/${a.len}`).concat(i.addrs6.filter((a) => scope6(a.ip) !== "link").map((a) => `${a.ip}/${a.len}`)).join(" ") || "-", i.mac, i.link?.up ? i.link.speed + " Mbit/s" : "-", i.mtu])]));
        c.sh.note("show-if");
      }],
      routes: ["The routing table", (c) => {
        c.out(table2([["DESTINATION", "NEXT STOP", "INTERFACE", "KIND"], ...[...n.table()].sort((a, b) => b.len - a.len || a.net - b.net).map((r) => [r.len ? `${ips(r.net)}/${r.len}` : "default (0.0.0.0/0)", r.via != null ? ips(r.via) : "direct", r.dev, r.kernel ? "connected" : r.dhcp ? "dhcp" : "static"]), ...n.table6().filter((r) => !r.net.startsWith("fe80")).map((r) => [`${r.net}/${r.len}`, r.via ?? "direct", r.dev, r.kernel ? "connected" : "static"])]));
        c.sh.note("show-routes");
      }],
      arp: ["The ARP cache", (c) => {
        c.out(table2([["IP ADDRESS", "MAC ADDRESS", "INTERFACE", "KIND"], ...[...n.arp].map(([k, e]) => [k, e.mac ?? "(no answer)", e.dev, e.state === "PERMANENT" ? "static" : "learned"])]));
        c.sh.note("show-arp");
      }],
      nat: ["Address translations", (c) => {
        if (!n.nat) {
          c.out("NAT is off.\n");
          return;
        }
        c.out(`NAT is on. Outside: ${n.nat.out}
${n.nat.fwd.map((f) => `Forward: port ${f.port}/${f.proto ?? "tcp"} to ${f.to}:${f.tport ?? f.port}
`).join("")}
` + table2([["PROTOCOL", "INSIDE", "OUTSIDE", "REMOTE"], ...[...n.nat.map.values()].slice(-30).map((m) => [{ 1: "icmp", 6: "tcp", 17: "udp" }[m.proto], `${ips(m.ip)}:${m.port}`, `${ips(m.out)}:${m.pub}`, `${ips(m.dst)}:${m.dport}`])]));
        c.sh.note("show-nat");
      }],
      rules: ["The rules of the firewall", (c) => {
        if (!n.filter) {
          c.out("This device has no rules. Everything is passed on.\n");
          return;
        }
        c.out(table2([["NO", "RULE", "HITS"], ...n.filter.rules.map((r, i) => [i + 1, (r.off ? "(off) " : "") + ruleText(r), r.hits]), ["-", `everything else: ${n.filter.policy}`, n.filter.dropped]]));
        c.sh.note("show-rules");
      }],
      leases: ["Addresses given out by DHCP", (c) => {
        c.out(table2([["IP ADDRESS", "MAC ADDRESS", "NAME", "STATE"], ...[...(n.leases ?? /* @__PURE__ */ new Map()).values()].map((l) => [ips(l.ip), l.mac, l.host ?? "-", l.state])]));
        c.sh.note("show-leases");
      }],
      config: ["The whole configuration", (c) => {
        c.out(JSON.stringify(n.toJSON(), null, 2).replace(/[{}",]/g, "").replace(/^\s*[[\]]?\s*\n/gm, "").trimStart() + "\n");
      }],
      ...evTree(n).show
    },
    interface: { $i: { address: { $a: ["Give the interface an address, for example 10.20.7.1/24", (c, [i, a]) => setIf(c, n, i, a)] }, on: ["Switch it on", (c, [i]) => {
      const x = n.ifs.get(i);
      if (!x) {
        c.err(`There is no interface ${i}.
`);
        return 1;
      }
      x.up = true;
      n.net.topo();
      n.net.changed("config");
      c.out(`${i} is on.
`);
      return 0;
    }], off: ["Switch it off", (c, [i]) => {
      const x = n.ifs.get(i);
      if (!x || i === "lo") {
        c.err(`There is no interface ${i}.
`);
        return 1;
      }
      x.up = false;
      n.net.topo();
      n.net.changed("config");
      c.out(`${i} is off.
`);
      return 0;
    }], mtu: { $n: ["Largest packet", (c, [i, m]) => {
      const x = n.ifs.get(i);
      if (!x || !(+m >= 576 && +m <= 9216)) {
        c.err("Type a number from 576 to 9216.\n");
        return 1;
      }
      x.mtu = +m;
      n.net.changed("config");
      return 0;
    }] }, clear: ["Remove the address", (c, [i]) => {
      const x = n.ifs.get(i);
      if (!x) return 1;
      x.addrs = [];
      n.check();
      n.net.changed("config");
      return 0;
    }] } },
    route: { add: { $net: { via: { $gw: ["A way to a network, for example route add 10.20.7.0/24 via 10.20.0.2", (c, [d, g]) => {
      const t = d === "default" ? d : cidr(d) && !cidr(d).bare ? d : null;
      if (!t) {
        c.err("Write the network with its size, for example 10.20.7.0/24, or the word default.\n");
        return 1;
      }
      if (ip(g) == null) {
        c.err(`"${g}" is not an address.
`);
        return 1;
      }
      const e = n.addRoute(t, g);
      if (e) {
        c.err({ exists: "There is already a route to this network.\n", unreachable: `${g} is not in a network of this router, so it cannot be the next stop.
` }[e] ?? "That does not work.\n");
        return 1;
      }
      c.out(`Packets for ${t} now go to ${g}.
`);
      c.sh.note("route-add", `${t} ${g}`);
      return 0;
    }] } } }, delete: { $net: ["Remove a route", (c, [d]) => {
      if (!n.delRoute(d)) {
        c.err("There is no such static route.\n");
        return 1;
      }
      c.out("Removed.\n");
      return 0;
    }] } },
    ping: { $a: ["Send 3 echo requests", (c, [a]) => K.ping({ ...c, name: "ping", args: ["-c", "3", a] }, n)] },
    traceroute: { $a: ["Show the way", (c, [a]) => K.traceroute({ ...c, name: "traceroute", args: ["-n", a] }, n)] },
    nat: { on: { $i: ["Hide the inside networks behind the address of this interface", (c, [i]) => {
      if (!n.ifs.has(i) || i === "lo") {
        c.err(`There is no interface ${i}.
`);
        return 1;
      }
      n.nat = { out: i, fwd: n.nat?.fwd ?? [], map: /* @__PURE__ */ new Map(), back: /* @__PURE__ */ new Map(), next: 4e4 };
      n.net.changed("config");
      c.out(`NAT is on. Inside addresses are replaced on ${i}.
`);
      c.sh.note("nat", i);
      return 0;
    }] }, off: ["No translation", (c) => {
      n.nat = null;
      n.net.changed("config");
      c.out("NAT is off.\n");
    }] },
    forward: { $proto: { $port: { to: { $to: ["Open a port from outside to a computer inside, for example forward tcp 80 to 10.20.4.20", (c, [p, k, t]) => {
      const [a, tp] = t.split(":");
      if (!n.nat) {
        c.err("Switch NAT on first.\n");
        return 1;
      }
      if (!["tcp", "udp"].includes(p) || !(+k > 0 && +k < 65536) || ip(a) == null) {
        c.err("Type for example: forward tcp 80 to 10.20.4.20\n");
        return 1;
      }
      n.nat.fwd = n.nat.fwd.filter((f) => !(+f.port === +k && (f.proto ?? "tcp") === p));
      n.nat.fwd.push({ proto: p, port: +k, to: a, tport: +(tp ?? k) });
      n.net.changed("config");
      c.out(`Port ${k}/${p} from outside goes to ${a}.
`);
      return 0;
    }] } } } },
    clear: { arp: ["Forget learned ARP entries", (c) => {
      for (const [k, e] of n.arp) if (e.state !== "PERMANENT") n.arp.delete(k);
      n.net.changed("table");
      c.out("The ARP cache is empty.\n");
    }] }
  };
  if (n.filter || n.type === "firewall") {
    T.rule = { add: { $$: ['For example: rule add allow tcp from 10.20.8.0/24 to 10.20.4.20 port 80 "web"', (c, w) => {
      const r = parseRule(w);
      if (typeof r === "string") {
        c.err(r + ".\n");
        return 1;
      }
      n.filter.rules.push({ ...r, hits: 0 });
      n.filter.seen.clear();
      n.net.changed("config");
      c.out(`Rule ${n.filter.rules.length}: ${ruleText(r)}
`);
      c.sh.note("rule-add", ruleText(r));
      return 0;
    }] }, insert: { $n: { $$: ["The same, at a place in the list", (c, [k, ...w]) => {
      const r = parseRule(w);
      if (typeof r === "string") {
        c.err(r + ".\n");
        return 1;
      }
      n.filter.rules.splice(Math.max(0, +k - 1 || 0), 0, { ...r, hits: 0 });
      n.filter.seen.clear();
      n.net.changed("config");
      return 0;
    }] } }, delete: { $n: ["Remove a rule by its number", (c, [k]) => {
      if (!n.filter.rules[k - 1]) {
        c.err("There is no rule with this number.\n");
        return 1;
      }
      n.filter.rules.splice(k - 1, 1);
      n.filter.seen.clear();
      n.net.changed("config");
      c.out("Removed.\n");
      return 0;
    }] } };
    T.default = { allow: ["Pass on what no rule names", (c) => {
      n.filter.policy = "allow";
      n.filter.seen.clear();
      n.net.changed("config");
      c.out("Default: allow.\n");
    }], deny: ["Drop what no rule names", (c) => {
      n.filter.policy = "deny";
      n.filter.seen.clear();
      n.net.changed("config");
      c.out("Default: deny.\n");
    }] };
  }
  return T;
};
var apTree = (n) => {
  const T = swTree(n);
  const W = (c, s2) => {
    const x = n.ssids.find((y) => y.ssid === s2) ?? (/^\d+$/.test(s2) ? n.ssids[s2 - 1] : null);
    if (!x) c.err(`There is no network "${s2}". Try "show wifi".
`);
    return x;
  };
  const done = () => {
    n.net.topo();
    n.net.changed("config");
    return 0;
  };
  return { show: { wifi: ["The wireless networks", (c) => {
    c.out(table2([["NO", "SSID", "CHANNEL", "WIDTH", "SECURITY", "WPS", "VLAN", "CLIENTS"], ...n.ssids.map((s2, i) => [i + 1, s2.ssid, `${s2.chan} (${s2.band} GHz)`, s2.width + " MHz", WSEC[s2.sec], s2.wps ? "on" : "off", s2.vlan ?? 1, [...n.ifs.values()].filter((x) => x.sta && x.link?.ssid === s2.ssid).map((x) => x.sta).join(" ") || "-"])]));
    c.sh.note("show-wifi");
  }], ports: T.show.ports, "mac-table": T.show["mac-table"], log: T.show.log }, wifi: { $n: { channel: { $c: ["1 to 13 for 2.4 GHz, 36 and higher for 5 GHz", (c, [s2, k]) => {
    const x = W(c, s2);
    if (!x) return 1;
    if (!(+k >= 1 && +k <= 13 || [36, 40, 44, 48, 52, 56, 60, 64, 100, 104, 108, 112, 116, 132, 136, 140, 149, 153, 157, 161, 165].includes(+k))) {
      c.err("There is no such channel.\n");
      return 1;
    }
    x.chan = +k;
    x.band = +k > 14 ? 5 : 2.4;
    c.out(`${x.ssid} now uses channel ${k}.
`);
    return done();
  }] }, security: { $s: ["open, wpa2 or wpa3", (c, [s2, k]) => {
    const x = W(c, s2);
    if (!x) return 1;
    if (!Object.hasOwn(WSEC, k)) {
      c.err(`Choose one of: ${Object.keys(WSEC).join(", ")}
`);
      return 1;
    }
    x.sec = k;
    c.out(`${x.ssid}: ${WSEC[k]}.
`);
    return done();
  }] }, password: { $p: ["Change the password", (c, [s2, k]) => {
    const x = W(c, s2);
    if (!x) return 1;
    if (k.length < 8 || k.length > 63) {
      c.err("The password needs 8 to 63 characters.\n");
      return 1;
    }
    x.pass = k;
    c.out("Changed. All devices need the new password.\n");
    return done();
  }] }, wps: { on: ["Allow the push button and the PIN", (c, [s2]) => {
    const x = W(c, s2);
    if (!x) return 1;
    x.wps = true;
    return done();
  }], off: ["Forbid it", (c, [s2]) => {
    const x = W(c, s2);
    if (!x) return 1;
    x.wps = false;
    c.out(`WPS is off for ${x.ssid}.
`);
    return done();
  }] }, vlan: { $v: ["Which VLAN the clients come into", (c, [s2, v]) => {
    const x = W(c, s2), k = vid(c, v);
    if (!x || !k) return 1;
    x.vlan = k;
    for (const i of n.ifs.values()) if (i.sta && i.link?.ssid === x.ssid) i.vlan = k;
    n.ifs.get("eth0").mode = "trunk";
    return done();
  }] } } } };
};
var treeOf = (n) => n instanceof AP ? apTree(n) : n instanceof Switch ? swTree(n) : rtTree(n);
function walk(tree, W) {
  let t = tree;
  const args = [];
  for (let i = 0; i < W.length; i++) {
    const w = W[i];
    if (Array.isArray(t)) return { err: `"${w}" is too much here`, at: tree };
    const Ks = Object.keys(t);
    let k = Ks.find((x) => x === w.toLowerCase());
    if (!k) {
      const L = Ks.filter((x) => x && x[0] !== "$" && x.startsWith(w.toLowerCase()));
      if (L.length === 1) k = L[0];
      else if (L.length > 1 && !Ks.some((x) => x[0] === "$")) return { err: `"${w}" can mean ${L.join(" or ")}`, at: t };
    }
    if (k) {
      t = t[k];
      continue;
    }
    if (t.$$) return { leaf: t.$$, args: [...args, ...W.slice(i)] };
    const f = Ks.find((x) => x[0] === "$");
    if (!f) return { err: `I do not know "${w}" here`, at: t };
    args.push(w);
    t = t[f];
  }
  if (!Array.isArray(t) && t[""]) return { leaf: t[""], args };
  return Array.isArray(t) ? { leaf: t, args } : { at: t, args };
}
var what = { $p: "PORT", $v: "VLAN", $l: "LIST", $n: "NUMBER", $$: "...", $ip: "IP-ADDRESS", $mac: "MAC-ADDRESS", $i: "INTERFACE", $a: "ADDRESS", $net: "NETWORK", $gw: "NEXT-STOP", $from: "PORT", $to: "TO", $proto: "tcp|udp", $port: "PORT", $c: "CHANNEL", $s: "KIND" };
var list = (t, pre = "") => Array.isArray(t) ? [[pre.trim(), t[0]]] : Object.entries(t).flatMap(([k, v]) => list(v, k ? `${pre} ${k[0] === "$" ? what[k] ?? k.slice(1).toUpperCase() : k}` : pre));
var devLang = (node) => {
  const tree = treeOf(node);
  return lang({ keys: ["?", "-", ".", "/"], start: (t, note) => {
    const s2 = new Mini(node, async (l, c) => {
      let W = l.match(/"[^"]*"|\S+/g) ?? [];
      const ask = /\?$/.test(l);
      if (ask) {
        const x = W.at(-1).replace(/\?$/, "");
        W = W.slice(0, -1);
        if (x) W.push(x);
      }
      if (["help", "exit", "quit"].includes(W[0]) || ask && !W.length) {
        c.out(/^h/.test(W[0] ?? "h") ? 'Words may be shortened: "sh mac" is "show mac-table". Type ? after a word to see what can follow.\n\n' + table2(list(tree)) : "This window stays open. Close it with the cross.\n");
        note("cli-help");
        return 0;
      }
      const r = walk(tree, W);
      if (ask || r.at && !r.err) {
        c.out(table2(list(r.at ?? { x: r.leaf }).map(([a, b]) => [W.join(" ") + (a && r.at ? " " + a : ""), b])));
        return ask ? 0 : 1;
      }
      if (r.err) {
        c.err(`${r.err}. Possible: ${Object.keys(r.at).filter(Boolean).map((k) => k[0] === "$" ? what[k] ?? k : k).join(", ")}
`);
        return 1;
      }
      const code = await r.leaf[1](c, r.args);
      if (!code) {
        note("cli", W.join(" "));
        note("ran", W[0], W.slice(1), 0);
      }
      return code ?? 0;
    }, () => ({}), note);
    s2.term = t;
    return s2;
  }, prompt: () => [h("b.p-u", {}, node.name), "> "], hello: (t) => t.write(`${node.name}: ${{ switch: "switch", router: "router", firewall: "firewall", ap: "access point", internet: "router of the internet provider" }[node.type] ?? node.type}
Type ? to see all commands. Tab completes words.

`), complete: (sh, v) => {
    const w = /\S*$/.exec(v)[0];
    const W = v.slice(0, v.length - w.length).trim().split(/\s+/).filter(Boolean);
    const r = W.length ? walk(tree, W) : { at: tree };
    return { word: w, items: Object.keys(r.at ?? {}).filter((k) => k && k[0] !== "$" && k.startsWith(w)).map((k) => ({ v: k + " ", label: k })) };
  } });
};

// src/kits/net/machines.js
var isLinux = (n) => n instanceof Host && n.os === "linux";
function attach(net, node, m) {
  const V = m.vfs, N3 = m.net;
  N3.node = node;
  node.machine = () => m;
  for (const [k, get] of Object.entries({ ip: () => {
    const a = node.first()?.addrs[0];
    return a ? ips(a.ip) : "";
  }, up: () => net.hosts().flatMap((h2) => [...h2.ifs.values()].flatMap((i) => i.addrs.map((a) => ips(a.ip)))) })) Object.defineProperty(N3, k, { get, set() {
  }, configurable: true });
  if (!m.sys?.admin) Object.defineProperty(N3, "listen", { get: () => [...node.tcp.ports.values()].map((l) => ({ proto: "tcp", addr: l.addr == null ? "0.0.0.0" : ips(l.addr), port: l.port, name: l.name, pid: l.pid })), set() {
  }, configurable: true });
  const put = (p, data2, o = {}) => V.put(p, { data: data2, mtime: m.now() - 9 * 864e5, ...o });
  if (!m.ownHosts) put("/etc/hosts", `127.0.0.1 localhost
127.0.1.1 ${node.name}.${node.search} ${node.name}
::1 ip6-localhost ip6-loopback
${Object.entries(node.names).map(([n, a]) => `${a} ${n}
`).join("")}`);
  if (V.exists("/etc/sudoers") && !m.sys?.admin) V.get("/etc/sudoers").data += "\n# This is a lab computer: no password for sudo\nlearner	ALL=(ALL) NOPASSWD: ALL\n";
  node.hostsFile = () => {
    const o = {};
    for (const l of (V.tryGet("/etc/hosts")?.data ?? "").split("\n")) {
      const w = l.replace(/#.*/, "").trim().split(/\s+/);
      if (w.length > 1 && !/^(127\.0\.1\.1|::1)$/.test(w[0])) for (const x of w.slice(1)) o[x.toLowerCase()] ??= w[0];
    }
    return o;
  };
  node.dnsList = () => {
    const L = (V.tryGet("/etc/resolv.conf")?.data ?? "").split("\n").map((l) => /^\s*nameserver\s+(\S+)/.exec(l)?.[1]).filter((x) => x && x !== "127.0.0.53");
    return L.length ? L : node.dns;
  };
  if (m.sys?.admin) (net.admins ??= []).push([m, node]);
  return m;
}
function sync(net) {
  for (const [m, node] of net.admins ?? []) {
    const L = m.net.listen.filter((x) => x.proto === "tcp" && !/^127\./.test(x.addr));
    for (const x of L) if (!node.tcp.ports.has(x.port)) {
      const k = Object.keys(PORTS).find((q) => PORTS[q] === x.port) ?? String(x.port);
      startOne(node, k, { port: x.port, name: x.name, pid: x.pid, ...node.cfg.services[k] === true ? {} : node.cfg.services[k] });
      node.tcp.ports.get(x.port).sys = true;
    }
    for (const p of node.tcp.ports.values()) if (!L.some((x) => x.port === p.port) && p.sys) stopService(node, p.port);
  }
}
function linuxMachine(net, node, d = {}) {
  const w = linuxFor({ ...d, world: { ...d.world, host: node.name, ip: node.first()?.addrs[0] ? ips(node.first().addrs[0].ip) : "0.0.0.0", clock: net.clock }, user: d.user });
  const user = d.user ?? "learner", home = w.users[user].home;
  if (!(d.files ?? []).some((f) => f.path === "/home/learner/welcome.txt")) w.vfs.put("/home/learner/welcome.txt", { data: `This is ${node.name}, a computer in the training network of Harbourline.
Nothing here is real, so you cannot break anything that matters.
sudo needs no password here.
`, owner: "learner" });
  const m = { skin: "linux", ...w, user, home, userLabel: user, start: d.start, history: [...d.history ?? []], assoc: { ".pcap": "packets", ".cap": "packets" }, places: [["Home", home], ["Documents", home + "/Documents"], ["Downloads", home + "/Downloads"], ["Computer", "/"]], missing: [...d.world?.missing ?? [], ...w.missing ?? []], banner: d.banner };
  if ((d.files ?? []).some((f) => f.path === "/etc/hosts")) m.ownHosts = true;
  return attach(net, node, m);
}
function build(d) {
  const c = d.net ?? {};
  const net = new Net(c);
  const me = net.node(c.me ?? Object.keys(c.devices ?? {})[0]);
  if (!me) throw new Error("net.me must name a device");
  const m = linuxMachine(net, me, d);
  start(net, m, me, c);
  return m;
}
function join(m, d) {
  const c = d.net ?? {};
  const net = new Net(c);
  const me = net.node(c.me);
  attach(net, me, m);
  start(net, m, me, c);
}
var mine = /* @__PURE__ */ new Set();
var winTitle = (n) => isLinux(n) ? `learner@${n.name}` : n.os === "windows" ? `${n.name}: Command Prompt` : `${n.name}: command line`;
var canOpen = (n) => !!n && n.type !== "hub" && n.os !== "iot";
function hostApp(net, name) {
  const n0 = net.node(name);
  return { title: name, icon: n0?.os === "windows" ? "netwin" : isLinux(n0) ? "netpc" : n0?.type === "switch" ? "netsw" : "netrt", w: 720, h: 430, min: [320, 220], desc: "terminal " + (n0?.type ?? ""), create(el, ctx) {
    const n = net.node(name);
    el.classList.add("app-netterm");
    if (!n || !canOpen(n)) {
      el.append(Object.assign(document.createElement("p"), { className: "dim", textContent: "This device has no command line.", style: "padding:20px" }));
      return {};
    }
    if (isLinux(n)) {
      if (!n.machine) linuxMachine(net, n, { banner: false, ...net.cfg.devices?.[name]?.linux ?? {} });
      return termApp()(el, { ...ctx, machine: n.machine() });
    }
    const m = n.con ??= { user: n.name, host: n.name, history: [], now: () => net.epoch + net.sim.now / 1e3 };
    return termApp(() => n.os === "windows" ? winLang(n) : devLang(n), () => winTitle(n))(el, { ...ctx, machine: m });
  } };
}
function register(net, me) {
  for (const id of mine) delete APPS[id];
  mine.clear();
  for (const n of net.nodes.values()) if (n !== me && !(n.name in APPS)) {
    mine.add(n.name);
    APPS[n.name] = hostApp(net, n.name);
  }
}
function openTerminal(ctx, net, me, n) {
  if (n === me) return ctx.desk.open("terminal");
  if (!canOpen(n)) return null;
  if (!(n.name in APPS)) register(net, me);
  return ctx.desk.open(n.name);
}
function start(net, m, me, c) {
  m.netsim = net;
  m.netme = me;
  net.me = me.name;
  net.skipClock = m.skip;
  if (typeof document !== "undefined") register(net, me);
  const old = m.started;
  m.started = (x) => {
    old?.(x);
    const { state, desk } = x;
    net.state = state;
    new Pace(net, { speed: c.speed ?? "normal", dead: () => desk.dead || !!state.stopped });
    let t = 0;
    const poke = () => {
      if (t) return;
      t = setTimeout(() => {
        t = 0;
        if (!state.stopped) {
          sync(net);
          state.poke();
        }
      }, 60);
    };
    net.on((k, v) => {
      if (k === "change" || k === "ping" || k === "rx") poke();
      if (k === "change" && v === "topo") register(net, me);
    });
  };
}
var ufw0 = cmds.ufw;
var ufw = async (c) => {
  const r = await ufw0(c);
  const n = c.sh.net.node, F = c.vfs.sys?.fw;
  if (!n) return r;
  if (!F?.on) n.infilter = null;
  else {
    const R2 = F.rules.map((x) => {
      const [p, q] = x.to.split("/");
      return { action: /ALLOW|LIMIT/.test(x.act) ? "allow" : /REJECT/.test(x.act) ? "reject" : "deny", from: x.from === "Anywhere" ? "any" : x.from, port: p === "Anywhere" ? "any" : p, proto: q ?? "any" };
    });
    n.infilter = new Filter([...R2, { action: "allow", proto: "icmp" }], F.inn === "allow" ? "allow" : "deny");
  }
  n.net.changed("config");
  return r;
};

// src/kits/net/mantext.js
var mantext_default = String.raw`
#Network
ip|show and change addresses, routes, cards and neighbours|ip [option] object [command]|addr~addresses, short form: ip a;route~the routing table, short form: ip r;link~network cards, short form: ip l;neigh~the ARP cache, short form: ip n;-br~brief output, one line each;-4~only IPv4;-6~only IPv6;-s~with link: show counters|ip -br a~My addresses, short;ip route get 198.51.100.10~Which way would a packet take?;ip n~Which MAC addresses do I know?;sudo ip addr add 10.20.4.30/24 dev eth0~Give a card an address, until the restart;sudo ip route add default via 10.20.4.1~Set the default gateway;sudo ip neigh flush all~Forget all learned MAC addresses
ping|ask another computer for an answer|ping [option]... host|-c N~stop after N packets;-s N~bytes of data in each packet, normally 56;-t N~start with this TTL;-M do~never cut the packet, to test the MTU;-i N~seconds between two packets;-W N~wait at most N seconds for an answer;-w N~stop after N seconds;-n~no names, only numbers;-I DEV~use this network card;-6~use IPv6;-b~allow a broadcast address|ping -c 4 10.20.4.20~Four packets, then statistics;ping -c 1 -t 1 198.51.100.10~Who is the first router?;ping -c 1 -M do -s 1472 10.20.4.20~Do packets of 1500 bytes fit?
traceroute|show every router on the way to a host|traceroute [option]... host|-n~no names, only numbers;-I~use ICMP echo, like ping;-T~use TCP, needs root;-q N~probes per router, normally 3;-m N~at most N routers;-w N~wait N seconds for each answer;-p N~port to begin with|traceroute -n 198.51.100.10~The way, without names;traceroute -I web.example~With ICMP, when a firewall drops UDP
tracepath|show the way and the largest packet that fits|tracepath [option] host|-n~no names, only numbers|tracepath -n 198.51.100.10~The way, with the MTU
mtr|ping and traceroute in one table|mtr [option] host|-r~print a report;-c N~how many rounds;-n~no names|mtr -r -c 5 198.51.100.10~Loss and time for every router
arp|show the ARP cache, older command|arp [option] [host]|-a~short list;-n~numbers instead of names;-d ADDRESS~forget one entry;-s ADDRESS MAC~write a fixed entry|arp -n~Which MAC address belongs to which IP address?;sudo arp -d 10.20.4.20~Forget this one
arping|ask for a MAC address with ARP|arping [option] address|-c N~stop after N questions;-I DEV~use this network card;-D~is this address already taken?|sudo arping -c 2 10.20.4.20~Is it there, even if it ignores ping?;sudo arping -D -c 2 10.20.4.30~Is this address free?
tcpdump|record and show the packets on a network card|tcpdump [option]... [filter]|-i DEV~which card, or any;-n~no names;-e~show the Ethernet addresses;-c N~stop after N packets;-v~more details, such as the TTL;-X~show the bytes too;-A~show the content as text;-w FILE~save to a file;-r FILE~read from a file;-D~list the cards|sudo tcpdump -n -i eth0~Everything, live. Ctrl+C stops;sudo tcpdump -n arp~Only ARP;sudo tcpdump -n icmp and host 10.20.4.20~Ping with one computer;sudo tcpdump -w trace.pcap -c 20~Save 20 packets;tcpdump -n -r trace.pcap~Read them later
ss|show sockets and listening ports|ss [option]... [filter]|-t~TCP;-u~UDP;-l~listening only;-a~listening and connected;-n~numbers instead of names;-p~which program. Needs root|ss -tuln~Which ports are open?;ss -tan~All TCP connections and their state
netstat|connections, routes and counters, older command|netstat [option]...|-t~TCP;-u~UDP;-l~listening only;-n~numbers;-p~programs, needs root;-r~the routing table;-i~counters of the cards|netstat -rn~The routing table;netstat -i~Errors on the cards
route|show the routing table, older command|route [option]|-n~numbers instead of names|route -n~The table with masks
ifconfig|show network cards, older command|ifconfig [card]||ifconfig eth0~One card. Use ip to change settings
ethtool|ask a network card about its cable|ethtool [option] card|-S~counters, also for errors;-i~the driver;-s CARD speed N duplex full autoneg off~set the speed by hand, needs root|ethtool eth0~Speed, and is there a link?;ethtool -S eth0~Are there CRC errors?
iw|show and scan wireless networks|iw dev [card] command|link~the network I am connected to;scan~all networks nearby, needs root|iw dev wlan0 link~Signal and channel;sudo iw dev wlan0 scan~Everything in the air
nmcli|control NetworkManager, the network service of desktops|nmcli [option] object [command]|device status~all cards;device show~details;device wifi list~wireless networks nearby;device wifi connect NAME password PASS~connect;connection show~saved profiles;connection modify NAME KEY VALUE~change a profile;connection up NAME~use the profile now;-t~short output for scripts|nmcli dev wifi list~Which networks are here?;nmcli dev wifi connect Harbourline-Staff password "secret text"~Connect;sudo nmcli con mod "Wired connection 1" ipv4.method manual ipv4.addresses 10.20.4.30/24 ipv4.gateway 10.20.4.1~A fixed address that stays;sudo nmcli con up "Wired connection 1"~Use it now
dhclient|ask a DHCP server for an address|dhclient [option] [card]|-v~show every step;-r~give the address back|sudo dhclient -v eth0~Discover, Offer, Request, Acknowledge
dig|look up a name in DNS|dig [@server] [option] name [type]|+short~only the answer;-x ADDRESS~from address to name;@SERVER~ask this server|dig +short files01.harbourline.lab~Only the address;dig harbourline.lab MX~Which server takes the mail?;dig -x 10.20.4.20 +short~Which name has this address?
nc|open or wait for a raw connection|nc [option]... host port|-z~only test if the port is open;-v~say what happens;-l~wait for a connection;-u~UDP instead of TCP;-w N~give up after N seconds;-p PORT~use this port|nc -zv 10.20.4.20 80~Is the web server listening?;nc -l 5000~Wait on port 5000;echo hello | nc 10.20.4.21 5000~Send a line there
iperf3|measure how fast a connection is|iperf3 -s, or iperf3 -c host|-s~be the server;-c HOST~be the client;-t N~measure N seconds|iperf3 -c 10.20.4.20~How many Mbit/s get through?
ipcalc|calculate networks, masks and ranges|ipcalc [option] address[/mask] [new mask]|-b~without the binary part;-s N...~split into networks for so many hosts|ipcalc 10.20.4.77/26~Network, first and last address, broadcast;ipcalc 10.20.4.0/24 26~Cut it into networks of size /26;ipcalc 10.20.4.0/24 -s 50 20 10~Networks for 50, 20 and 10 hosts
`;

// src/kits/net/atoms.js
var cut2 = (t) => t.split(/,\s*/).map((x) => x.trim());
var N2 = (m) => m.netsim;
var D = (m, n) => m.netsim.node(n);
var has = (n, t) => {
  const six = isV6(t);
  const c = six ? cidr6(t) : cidr(t);
  if (!c || !n?.ifs) return false;
  for (const i of n.ifs.values()) for (const a of (six ? i.addrs6 : i.addrs) ?? []) if (a.ip === c.ip && (c.bare || a.len === c.len)) return true;
  return false;
};
var is = (m, t) => (x) => x === t || x === show(N2(m).addressOf(t) ?? "");
var sent = /* @__PURE__ */ new WeakMap();
var atoms = {
  reach: (m, t) => {
    const [a, b, p] = cut2(t);
    return N2(m).reach(a, b, p ? { port: p } : {});
  },
  // a gets an answer from b (ping, or TCP to a port). Tried in a copy of the network
  noreach: (m, t) => {
    const [a, b, p] = cut2(t);
    return !!D(m, a) && !N2(m).reach(a, b, p ? { port: p } : {});
  },
  pinged: (m, t) => {
    const [a, b] = cut2(t);
    const f = is(m, b ?? "");
    return N2(m).pings.some((p) => p.ok && p.from === a && (!b || f(p.to)));
  },
  // somebody really did it
  pingfail: (m, t) => {
    const [a, b] = cut2(t);
    const f = is(m, b ?? "");
    return N2(m).pings.some((p) => !p.ok && p.from === a && (!b || f(p.to)));
  },
  pingerr: (m, t) => {
    const [a, b, ...e] = cut2(t);
    const f = is(m, b);
    return N2(m).pings.some((p) => p.kind === "error" && p.from === a && f(p.to) && (!e.length || (p.text ?? "").toLowerCase().includes(e.join(", ").toLowerCase())));
  },
  cable: (m, t) => {
    const [a, b, w] = cut2(t);
    const l = N2(m).linkOf(a, b);
    return !!l?.up && (!w || (/^\d+$/.test(w) ? l.speed >= +w : l.cat === w.replace(/^cat/i, "")));
  },
  // cable(a, b), cable(a, b, 1000) at least so fast, cable(a, b, cat6a)
  nocable: (m, t) => {
    const [a, b] = cut2(t);
    return !N2(m).linkOf(a, b);
  },
  clean: (m, t) => {
    const [a, b] = cut2(t);
    const l = N2(m).linkOf(a, b);
    return !!l?.up && !l.drop && !l.fault;
  },
  plug: (m, t) => {
    const [a, p] = cut2(t);
    const i = D(m, a)?.ifs.get(pn(p));
    return !!i?.link?.up;
  },
  dev: (m, t) => !!D(m, t),
  nodev: (m, t) => !D(m, t),
  devs: (m, t) => {
    const [k, n] = cut2(t);
    return [...N2(m).nodes.values()].filter((x) => x.type === k).length >= +(n ?? 1);
  },
  power: (m, t) => !!D(m, t)?.power,
  addr: (m, t) => {
    const [d, a] = cut2(t);
    return has(D(m, d), a);
  },
  noaddr: (m, t) => {
    const [d, a] = cut2(t);
    return !!D(m, d) && !has(D(m, d), a);
  },
  // addr(pc1, 10.20.4.30/24)
  inside: (m, t) => {
    const [d, w] = cut2(t);
    const c = cidr(w);
    const n = D(m, d);
    return !!n && !!c && [...n.ifs.values()].some((i) => i.addrs.some((a) => i.name !== "lo" && a.len === c.len && netOf(a.ip, a.len) === netOf(c.ip, c.len) && within(a.ip, c.ip, c.len)));
  },
  // a usable address in this network, with the right mask
  gw: (m, t) => {
    const [d, a] = cut2(t);
    const n = D(m, d);
    return !!n && n.gateway === (a === "none" ? null : a);
  },
  route: (m, t) => {
    const [d, w, v] = cut2(t);
    const n = D(m, d), c = w === "default" ? { ip: 0, len: 0 } : cidr(w);
    return !!n && !!c && n.table().some((r) => r.net === netOf(c.ip, c.len) && r.len === c.len && (!v || show(r.via) === v));
  },
  noroute: (m, t) => !atoms.route(m, t),
  dnsis: (m, t) => {
    const [d, a] = cut2(t);
    return (D(m, d)?.dnsList?.() ?? D(m, d)?.dns ?? []).includes(a);
  },
  up: (m, t) => {
    const [d, i] = cut2(t);
    return !!D(m, d)?.ifs.get(pn(i))?.carrier;
  },
  port: (m, t) => {
    const [d, i, w] = cut2(t);
    const p = D(m, d)?.ifs.get(pn(i));
    return !!p && (w === "off" ? !p.up : w === "on" ? p.up && !p.errdis : w === "stopped" ? !!p.errdis : p.up);
  },
  mtu: (m, t) => {
    const [d, i, v] = cut2(t);
    return D(m, d)?.ifs.get(pn(i))?.mtu === +v;
  },
  vlan: (m, t) => {
    const [d, p, v] = cut2(t);
    const i = D(m, d)?.ifs.get(pn(p));
    return i?.mode === "access" && i.vlan === +v;
  },
  trunk: (m, t) => {
    const [d, p, ...v] = cut2(t);
    const i = D(m, d)?.ifs.get(pn(p));
    return i?.mode === "trunk" && v.every((x) => D(m, d).carries(i, +x));
  },
  notrunk: (m, t) => {
    const [d, p, v] = cut2(t);
    const i = D(m, d)?.ifs.get(pn(p));
    return !!i && (i.mode !== "trunk" || !!v && !D(m, d).carries(i, +v));
  },
  hasvlan: (m, t) => {
    const [d, v] = cut2(t);
    return !!D(m, d)?.vlans?.[v];
  },
  macof: (m, t) => {
    const [d, h2, p] = cut2(t);
    const s2 = D(m, d), n = D(m, h2);
    return s2 instanceof Switch && !!n && s2.entries().some((e) => [...n.ifs.values()].some((i) => i.mac === e.mac) && (!p || e.port === pn(p)));
  },
  // the switch has learned this host
  arp: (m, t) => {
    const [d, a, k] = cut2(t);
    const e = D(m, d)?.arp?.get(a);
    return !!e?.mac && (!k || (k === "fixed" ? e.state === "PERMANENT" : k.includes(":") ? e.mac === mac(k) : [...D(m, k)?.ifs.values() ?? []].some((i) => i.mac === e.mac)));
  },
  noarp: (m, t) => {
    const [d, a] = cut2(t);
    return !D(m, d)?.arp?.get(a)?.mac;
  },
  // arp(pc1, 10.20.4.1, r1): pc1 believes that r1 has this address
  dai: (m, t) => !!D(m, t)?.dai?.on,
  bound: (m, t) => {
    const [d, a, h2] = cut2(t);
    const b = D(m, d)?.bind?.get(a);
    return !!b && (!h2 || [...D(m, h2)?.ifs.values() ?? []].some((i) => i.mac === b.mac));
  },
  portsec: (m, t) => {
    const [d, p] = cut2(t);
    return !!D(m, d)?.sec?.[pn(p)];
  },
  dropped: (m, t) => {
    const [d, c] = cut2(t);
    return N2(m).drops.some((x) => x.node === d && x.code === c);
  },
  storm: (m) => N2(m).storm > 0,
  spoofing: (m, t) => !!D(m, t)?.spoof,
  caught: (m, t) => (D(m, t)?.spoof?.saw.length ?? 0) > 0,
  wifi: (m, t) => {
    const [d, s2, ap] = cut2(t);
    const o = [...D(m, d)?.ifs?.values() ?? []].find((i) => i.medium === "wifi")?.wifi?.on;
    return !!o && (!s2 || o.ssid === s2) && (!ap || o.ap === ap);
  },
  nowifi: (m, t) => !atoms.wifi(m, t),
  signal: (m, t) => {
    const [d, v] = cut2(t);
    const o = [...D(m, d)?.ifs?.values() ?? []].find((i) => i.medium === "wifi")?.wifi?.on;
    return !!o && o.dbm >= +v;
  },
  ssid: (m, t) => {
    const [d, s2, k, ...v] = cut2(t);
    const x = D(m, d)?.ssids?.find((y) => y.ssid === s2);
    return !!x && (!k || (v.length ? v.some((y) => String(x[k]) === y) : !!x[k]));
  },
  quietair: (m, t) => {
    const [d, s2] = cut2(t);
    const a = D(m, d);
    const x = a?.ssids?.find((y) => !s2 || y.ssid === s2);
    return a instanceof AP && !!x && !N2(m).rivals(a, x).length;
  },
  passlen: (m, t) => {
    const [d, s2, n] = cut2(t);
    const x = D(m, d)?.ssids?.find((y) => y.ssid === s2);
    return (x?.pass?.length ?? 0) >= +n;
  },
  nat: (m, t) => {
    const [d, i] = cut2(t);
    const n = D(m, d)?.nat;
    return !!n && (!i || n.out === i);
  },
  rule: (m, t) => {
    const [d, a, f, to, p] = cut2(t);
    return !!D(m, d)?.filter?.rules.some((r) => !r.off && r.action === a && [r.from].flat().includes(f) && [r.to].flat().includes(to) && (!p || String(r.port) === p));
  },
  policy: (m, t) => {
    const [d, p] = cut2(t);
    return D(m, d)?.filter?.policy === p;
  },
  sent: (m, t) => {
    const n = N2(m);
    let c = sent.get(n);
    if (!c) sent.set(n, c = /* @__PURE__ */ new Map());
    let e = c.get(t);
    if (!e) c.set(t, e = { f: filterOf(t.split(/\s+/)), at: 0, hit: false });
    if (!e.hit) {
      for (const f of n.log) if (f.no > e.at && e.f(parts(f.bytes))) {
        e.hit = true;
        break;
      }
      e.at = n.no;
    }
    return e.hit;
  },
  // a frame that fits this capture filter was really sent: sent(icmp and host 10.20.4.20)
  devLike: (m, t) => {
    const i = t.indexOf(","), x = t.slice(i + 1).trim(), j = x.lastIndexOf("/");
    return new RegExp(x.slice(1, j), x.slice(j + 1)).test(JSON.stringify(D(m, t.slice(0, i).trim())?.toJSON() ?? ""));
  },
  conflict: (m, t) => !!D(m, t)?.conflict
};

// src/kits/net/ui-bits.js
var COL = { ARP: "arp", ICMP: "icmp", TCP: "tcp", HTTP: "http", UDP: "udp", DNS: "dns", DHCP: "dhcp", ICMPv6: "icmp6" };
var tone = (p) => "np-" + (COL[p] ?? "other");
var badge = (p) => h("span.np", { class: tone(p) }, p);
var R = (x, y, w, H, c, o) => s("rect", { x, y, width: w, height: H, class: c, ...o });
var P2 = (d, c, o) => s("path", { d, class: c, ...o });
var C = (cx, cy, r, c) => s("circle", { cx, cy, r, class: c });
var ART = {
  pc: () => [R(-25, -22, 50, 33, "db", { rx: 4 }), R(-21, -18, 42, 25, "dc", { rx: 2 }), P2("M-15 -11l5 4.500-5 4.500M-6 -2h8", "dt"), P2("M-5 11h10l2 8h-14z", "db"), P2("M-13 20h26", "da")],
  laptop: () => [R(-22, -19, 44, 29, "db", { rx: 3 }), R(-18, -15, 36, 21, "dc", { rx: 2 }), P2("M-12 -9l5 4.500-5 4.500M-3 0h8", "dt"), P2("M-30 12h60l-4 7h-52z", "db"), P2("M-7 12h14v2h-14z", "dc")],
  server: () => [R(-18, -25, 36, 48, "db", { rx: 4 }), ...[-19, -5, 9].flatMap((y) => [R(-13, y, 26, 10, "dc", { rx: 2 }), C(8, y + 5, 1.8, "dd"), P2(`M-9 ${y + 5}h9`, "dl")])],
  printer: () => [R(-14, -22, 28, 16, "dp", { rx: 1.5 }), R(-26, -8, 52, 21, "db", { rx: 4 }), R(-15, 4, 30, 17, "dp", { rx: 1.5 }), P2("M-9 10h18M-9 15h12", "dg"), C(19, -2, 1.8, "dd")],
  camera: () => [R(-23, -14, 36, 24, "db", { rx: 5 }), C(-6, -2, 8.5, "dc"), C(-6, -2, 3.5, "dl2"), P2("M13 -6l11-6v20l-11-6z", "db"), P2("M-5 10v9M-13 20h16", "da"), C(8, -9, 1.8, "dd")],
  phone: () => [R(-13, -24, 26, 47, "db", { rx: 5 }), R(-10, -18, 20, 33, "dc", { rx: 1.5 }), C(0, 19, 1.8, "dl2")],
  switch: (n) => [R(-37, -15, 74, 29, "db", { rx: 5 }), P2("M-30 -8h13", "de"), ...ports(n, 8, 8)],
  hub: (n) => [R(-29, -13, 58, 26, "db", { rx: 5 }), P2("M-22 -7h9M-9 -7h3", "dl"), ...ports(n, 5, 10)],
  router: () => [P2("M-30 -8v14c0 6 13 11 30 11s30-5 30-11v-14z", "db"), s("ellipse", { cx: 0, cy: -8, rx: 30, ry: 12, class: "db2" }), P2("M-20 -8h11m0 0l-4-3m4 3l-4 3M20 -8h-11m0 0l4-3m-4 3l4 3M0 -11v-6m0 0l-4 3m4-3l4 3M0 -5v6m0 0l-4-3m4 3l4-3", "dr")],
  firewall: () => [R(-25, -21, 50, 42, "dw", { rx: 3 }), P2("M-25 -10.500h50M-25 0h50M-25 10.500h50M-9 -21v10.500M9 -21v10.500M-17 -10.500v10.500M0 -10.500v10.500M17 -10.500v10.500M-9 0v10.500M9 0v10.500M-17 10.500v10.500M0 10.500v10.500M17 10.500v10.500", "dw2")],
  ap: () => [s("ellipse", { cx: 0, cy: 8, rx: 27, ry: 10, class: "db" }), s("ellipse", { cx: 0, cy: 5, rx: 27, ry: 9, class: "db2" }), C(0, 5, 2.2, "dd"), P2("M-9 -7a13 13 0 0 1 18 0M-16 -14a23 23 0 0 1 32 0M-4 -1a6 6 0 0 1 8 0", "de")],
  internet: () => [P2("M-24 17a13 13 0 0 1-2-25.500 17 17 0 0 1 31-8 13 13 0 0 1 17 11 11.500 11.500 0 0 1 3 22.500z", "dcl"), s("circle", { cx: 0, cy: 3, r: 9, class: "dcg" }), P2("M-9 3h18M0 -6c5 5 5 13 0 18c-5-5-5-13 0-18", "dcg")]
};
function ports(n, most, w) {
  const L = n ? [...n.ifs.values()].filter((i) => !i.sta).slice(0, most) : Array.from({ length: most }, () => null);
  const x0 = -(L.length * w) / 2;
  return L.map((i, k) => R(x0 + k * w + 1, 0, w - 2, 8, "dport", { rx: 1, "data-s": !i ? "" : i.errdis ? "bad" : i.link?.up ? i.stp === "blocking" ? "wait" : "up" : i.link || !i.up ? "bad" : "" }));
}
var art = (type, node) => s("g", { class: "dev-art dev-" + type }, ...(ART[type] ?? ART.pc)(node));
var picture = (type, size = 40) => s("svg", { viewBox: "-38 -28 76 54", width: size, height: size * 0.71, "aria-hidden": "true", class: "nd-svg" }, art(type));
var OSI = ["", "Physical", "Data link", "Network", "Transport", "Session", "Presentation", "Application"];
function layers(bytes, { open = /* @__PURE__ */ new Set(), pick: pick2, osi = false } = {}) {
  const D2 = dissect(bytes);
  const box = h("div.ly");
  const draw = (focus) => {
    clear(box).append(...D2.layers.map((l, n) => {
      const id = l.id + (D2.layers.findIndex((x) => x.id === l.id) === n ? "" : n), on = open.has(id);
      const hd = h("button.ly-h", { type: "button", ariaExpanded: String(on), "data-l": id, onClick: () => {
        if (on) open.delete(id);
        else {
          open.add(id);
          pick2?.(l.id, null, l);
        }
        draw(id);
      } }, h("i.ly-t"), h("b", {}, l.name), osi && l.osi ? h("small.ly-o", { title: `Layer ${l.osi} of the OSI model: ${OSI[l.osi]}` }, `Layer ${l.osi}`) : "", h("span", {}, l.sum));
      return h("div.ly-l", { class: "ly-" + l.id + (on ? " on" : "") }, hd, on && h("div.ly-f", {}, l.fields.map((f) => h("button.ly-r", { type: "button", "data-f": `${l.id}.${f.k}`, onClick: (e) => {
        const was = e.currentTarget.classList.contains("on");
        box.querySelectorAll(".ly-r.on").forEach((x) => x.classList.remove("on"));
        if (!was) e.currentTarget.classList.add("on");
        pick2?.(l.id, was ? null : f, l);
      } }, h("span", {}, f.name), h("code", {}, f.v), h("small", {}, f.why)))));
    }));
    if (focus) box.querySelector(`[data-l="${focus}"]`)?.focus({ preventScroll: true });
  };
  draw();
  return { el: box, D: D2, draw };
}
function bytesView(b, { per = 16 } = {}) {
  const el = h("div.bv", { role: "img", ariaLabel: `${b.length} bytes` });
  const cells = [], chars = [];
  for (let i = 0; i < b.length; i += per) {
    const hs = h("span.bv-h"), cs = h("span.bv-c");
    for (let k = i; k < i + per; k++) {
      if (k < b.length) {
        const a = h("i", {}, hex(b.subarray(k, k + 1))), c = h("i", {}, b[k] >= 32 && b[k] < 127 ? String.fromCharCode(b[k]) : ".");
        cells.push(a);
        chars.push(c);
        hs.append(a);
        cs.append(c);
      } else hs.append(h("i", {}, "  "));
    }
    el.append(h("div", {}, h("small", {}, i.toString(16).padStart(4, "0")), hs, cs));
  }
  return { el, mark: (off, len, soft) => {
    cells.forEach((c, i) => {
      const on = off != null && i >= off && i < off + len;
      c.className = chars[i].className = on ? soft ? "soft" : "on" : "";
    });
    if (off != null) cells[off]?.scrollIntoView({ block: "nearest" });
  }, paint: (L) => L.forEach((l) => {
    for (let i = l.off; i < l.off + l.len && i < cells.length; i++) cells[i].dataset.l = l.id;
  }) };
}
var secs = (us) => (us / 1e6).toFixed(6);
var ms = (us) => us < 1e3 ? `${Math.round(us)} µs` : us < 1e5 ? `${(us / 1e3).toFixed(2)} ms` : `${(us / 1e3).toFixed(0)} ms`;
var field = (label, value, set, o = {}) => {
  const er = h("small.nf-e", { role: "alert" });
  const i = h("input", { value: value ?? "", spellcheck: false, autocapitalize: "off", autocomplete: "off", placeholder: o.ph ?? "", ariaLabel: o.aria ?? label, disabled: !!o.off, "data-k": o.k ?? label });
  const go = () => {
    const v = i.value.trim();
    if (v === (value ?? "")) {
      er.textContent = "";
      i.classList.remove("bad");
      return;
    }
    const e = set(v);
    er.textContent = e || "";
    i.classList.toggle("bad", !!e);
    if (!e) value = v;
  };
  i.addEventListener("change", go);
  i.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      go();
      i.blur();
    }
  });
  return h("label.nf", {}, h("span", {}, label), i, er);
};

// src/kits/net/ui-lab.js
var PAL = ["pc", "laptop", "server", "printer", "phone", "camera", "switch", "hub", "router", "firewall", "ap"];
var KNOWN = ["5", "5e", "6", "6a", "fibre"];
var VC = ["", "v1", "v2", "v3", "v4", "v5", "v6"];
var vlanTone = (net, v) => {
  const L = [...new Set([...net.nodes.values()].flatMap((n) => Object.keys(n.vlans ?? {})))].map(Number).filter((x) => x !== 1).sort((a, b) => a - b);
  const i = L.indexOf(+v);
  return i < 0 ? "" : VC[i % 6 + 1];
};
var addrText = (n) => {
  if (!(n instanceof Host)) return [];
  const L = [];
  for (const i of n.ifs.values()) if (i.name !== "lo") for (const a of i.addrs) L.push(`${ips(a.ip)}/${a.len}`);
  return L;
};
var ui_lab_default = {
  title: "Network Lab",
  w: 1060,
  h: 660,
  min: [340, 380],
  desc: "topology cables switches routers draw simulate packets ping",
  create(el, ctx) {
    const net = ctx.machine.netsim, me = ctx.machine.netme, S = ctx.state, cfg = net?.cfg ?? {};
    if (!net) {
      el.append(h("p.dim", { style: { padding: "20px" } }, "This computer has no simulated network."));
      return {};
    }
    const lockDev = cfg.lock === true || cfg.lock === "devices", lockCab = cfg.lock === true || cfg.lock === "cables";
    const V = { k: 1, x: 0, y: 0, free: false };
    let tool = "move", cat2 = "6", src = null, sel = null, tab = "look", showPorts = !!cfg.ports, radio = !!cfg.radio, win = null, dead = false, from0 = 0, only = null, frameNo = null;
    const open = new Set(cfg.open ?? []);
    const note = (k, v = true) => S?.set("lab." + k, v);
    const P3 = net.pace;
    const gz = s("g", { class: "nl-z" }), gr = s("g", { class: "nl-r" }), gl = s("g", { class: "nl-l" }), gd = s("g", { class: "nl-d" }), gp = s("g", { class: "nl-p" }), rub = s("path", { class: "nl-rub" }), world = s("g", {}, gz, gr, gl, rub, gd, gp);
    const svg = s("svg", { class: "nl-svg", role: "group", "aria-label": "The network" }, world);
    const bubs = h("div.nl-bubs", { ariaHidden: "true" });
    const hint = h("div.nl-hint", { role: "status" });
    const stage = h("div.nl-stage", {}, svg, bubs, hint);
    const view = () => {
      world.setAttribute("transform", `translate(${V.x.toFixed(1)} ${V.y.toFixed(1)}) scale(${V.k.toFixed(4)})`);
      for (const b of bubs.children) placeBub(b);
    };
    const at = (e) => {
      const r = svg.getBoundingClientRect();
      return [(e.clientX - r.left - V.x) / V.k, (e.clientY - r.top - V.y) / V.k];
    };
    const fit2 = () => {
      const r = { width: stage.clientWidth, height: stage.clientHeight };
      if (r.width < 20 || r.height < 20) return;
      const X = [], Y = [];
      for (const n of net.nodes.values()) {
        X.push(n.x - 62, n.x + 62);
        Y.push(n.y - 40, n.y + 62);
      }
      for (const z of cfg.notes ?? []) {
        X.push(z.at[0], z.at[0] + z.w);
        Y.push(z.at[1], z.at[1] + z.h);
      }
      if (!X.length) {
        V.k = 1;
        V.x = V.y = 0;
        return view();
      }
      const x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
      V.k = clamp(Math.min((r.width - 16) / (x1 - x0), (r.height - 16) / (y1 - y0)), 0.28, 1.5);
      V.x = (r.width - (x0 + x1) * V.k) / 2;
      V.y = (r.height - (y0 + y1) * V.k) / 2;
      view();
    };
    const zoom = (f, cx, cy) => {
      const r = svg.getBoundingClientRect();
      cx ??= r.width / 2;
      cy ??= r.height / 2;
      const k = clamp(V.k * f, 0.25, 3);
      V.x = cx - (cx - V.x) * k / V.k;
      V.y = cy - (cy - V.y) * k / V.k;
      V.k = k;
      V.free = true;
      view();
    };
    const nodeAt = (x, y, R2 = 44) => {
      let b = null, d = R2;
      for (const n of net.nodes.values()) {
        const q = Math.hypot(n.x - x, (n.y + 4 - y) * 1.05);
        if (q < d) {
          d = q;
          b = n;
        }
      }
      return b;
    };
    const nodes = /* @__PURE__ */ new Map(), wires = /* @__PURE__ */ new Map();
    const drawNode = (n) => {
      const L = n.label || n.name;
      const info2 = addrText(n);
      const bad = !!n.conflict || n.ifs.size && [...n.ifs.values()].some((i) => i.errdis);
      const w = n instanceof AP ? n.ssids.map((x) => x.ssid) : [];
      const sub = info2.length ? info2 : w.length ? w.map((x) => `"${x}"`) : [];
      const g = nodes.get(n.name) ?? s("g", { class: "nd", tabindex: 0, role: "button", "data-n": n.name, onPointerdown: (e) => downNode(e, n), onKeydown: (e) => keyNode(e, n), onDblclick: () => {
        if (canOpen(n)) openTerminal(ctx, net, me, n);
      } });
      const wide = Math.max(L.length * 7.4, ...sub.map((x) => x.length * 6.3)) + 12;
      clear(g).append(s("rect", { class: "nd-hit", x: -44, y: -32, width: 88, height: 74, rx: 10 }), art(n.type, n), s("g", { class: "nd-lab", transform: "translate(0 36)" }, s("rect", { x: -wide / 2, y: -9, width: wide, height: 15 + Math.min(3, sub.length) * 12.5, rx: 5 }), s("text", { y: 3, class: "nd-n" }, L), ...sub.slice(0, 3).map((t, i) => s("text", { y: 15.5 + i * 12.5, class: "nd-a" }, i === 2 && sub.length > 3 ? "..." : t))), ...bad ? [s("g", { class: "nd-bad", transform: "translate(27 -24)" }, s("circle", { r: 8.5 }), s("text", { y: 4 }, "!"))] : [], ...n === me ? [s("text", { class: "nd-me", y: -31 }, "you")] : []);
      g.setAttribute("transform", `translate(${n.x} ${n.y})`);
      g.setAttribute("aria-label", `${TYPES[n.type]?.name ?? n.type} ${n.name} ${info2.join(" ")}`);
      g.classList.toggle("off", !n.power);
      g.classList.toggle("sel", sel?.k === "dev" && sel.v === n.name);
      g.classList.toggle("src", src === n.name);
      if (!g.parentNode) gd.append(g);
      nodes.set(n.name, g);
    };
    const ends = (l) => {
      const a = l.a.node, b = l.b.node;
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const twins = [...net.links].filter((x) => x.a.node === a && x.b.node === b || x.a.node === b && x.b.node === a);
      const off = (twins.indexOf(l) - (twins.length - 1) / 2) * 13 * (a.name < b.name ? 1 : -1);
      const nx = -(b.y - a.y) / d * off, ny = (b.x - a.x) / d * off;
      return { ax: a.x + nx, ay: a.y + ny, bx: b.x + nx, by: b.y + ny, d };
    };
    const drawWire = (l) => {
      const { ax, ay, bx, by, d } = ends(l);
      const vl = [l.a, l.b].map((i) => i.node instanceof Switch && i.mode === "access" && !i.sta ? i.vlan : i.sta ? i.vlan : 0).find((x) => x) ?? 0;
      const trunk2 = l.a.mode === "trunk" || l.b.mode === "trunk";
      const state = !l.up ? "down" : l.a.stp === "blocking" || l.b.stp === "blocking" ? "wait" : l.drop > 0.01 ? "noisy" : "up";
      const g = wires.get(l) ?? s("g", { class: "wr", tabindex: l.wifi ? -1 : 0, role: "button", onPointerdown: (e) => {
        if (tool !== "move" || l.wifi) return;
        e.stopPropagation();
        pick2("cab", l);
      }, onKeydown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick2("cab", l);
        }
        if ((e.key === "Delete" || e.key === "Backspace") && !lockCab) {
          unplug(l);
        }
      } });
      const on = (t, r) => [ax + (bx - ax) * r / d, ay + (by - ay) * r / d, t];
      const m = Math.min(46, d / 2.6), q = Math.min(68, d / 2.3);
      const led = (i, [x, y]) => s("circle", { cx: x, cy: y, r: 3.7, class: "led " + (i.errdis ? "bad" : !l.up ? "bad" : i.stp === "blocking" ? "wait" : "up") });
      const lab = (i, [x, y]) => {
        const t = i.name.replace(/^sta-.*/, "");
        return t ? s("g", { class: "pt", transform: `translate(${x} ${y})` }, s("rect", { x: -t.length * 3.3 - 4, y: -7, width: t.length * 6.6 + 8, height: 14, rx: 4 }), s("text", { y: 3.5 }, t)) : "";
      };
      g.setAttribute("class", `wr ${state} ${l.wifi ? "air" : "c" + l.cat.replace("fibre", "f")} ${trunk2 ? "trunk" : vlanTone(net, vl)}${sel?.k === "cab" && sel.v === l ? " sel" : ""}`);
      g.setAttribute("aria-label", `Cable from ${l.a.node.name} ${l.a.name} to ${l.b.node.name} ${l.b.name}, ${state}`);
      const dd = `M${ax} ${ay}L${bx} ${by}`;
      const mid = on("", d / 2);
      clear(g).append(s("path", { d: dd, class: "wr-hit" }), s("path", { d: dd, class: "wr-l" }), l.wifi ? "" : led(l.a, on("", m)), l.wifi ? "" : led(l.b, on("", d - m)), ...showPorts ? [lab(l.a, on("", q)), lab(l.b, on("", d - q))] : [], l.wifi && l.up ? s("text", { x: mid[0], y: mid[1] - 5, class: "wr-t" }, `${l.dbm} dBm`) : "", !l.wifi && !l.up ? s("path", { class: "wr-x", d: `M${mid[0] - 6} ${mid[1] - 6}l12 12m0-12l-12 12` }) : "");
      if (!g.parentNode) gl.append(g);
      wires.set(l, g);
    };
    const drawRadio = () => {
      clear(gr);
      if (!radio) return;
      for (const a of net.aps()) if (a.power) a.ssids.forEach((x, i) => {
        const R2 = (dbm) => 14 * 10 ** ((a.tx - (x.band === 5 ? 47 : 40) - dbm) / 30);
        gr.append(s("circle", { cx: a.x, cy: a.y, r: R2(-67), class: "rad good b" + (x.band === 5 ? 5 : 2) }), s("circle", { cx: a.x, cy: a.y, r: R2(-80), class: "rad b" + (x.band === 5 ? 5 : 2) }), s("text", { x: a.x, y: a.y - 40 - i * 13, class: "rad-t" }, `channel ${x.chan}`));
      });
    };
    const drawAll = () => {
      if (dead) return;
      clear(gz).append(...(cfg.notes ?? []).map((z, i) => s("g", { class: "zone z" + (z.tone ?? i % 4) }, s("rect", { x: z.at[0], y: z.at[1], width: z.w, height: z.h, rx: 14 }), s("text", { x: z.at[0] + 12, y: z.at[1] + 20 }, z.text))));
      for (const [l, g] of wires) if (!net.links.has(l)) {
        g.remove();
        wires.delete(l);
      }
      for (const [n, g] of nodes) if (!net.node(n)) {
        g.remove();
        nodes.delete(n);
      }
      for (const l of net.links) drawWire(l);
      for (const n of net.nodes.values()) drawNode(n);
      drawRadio();
    };
    const say = (t, bad) => {
      clear(hint).append(t);
      hint.classList.toggle("bad", !!bad);
      hint.classList.toggle("on", !!t);
      clearTimeout(say.t);
      if (t && !/^(Now|Click|Tap)/.test(t)) say.t = setTimeout(() => hint.classList.remove("on"), 5200);
    };
    const setTool = (t) => {
      tool = tool === t && t !== "move" ? "move" : t;
      src = null;
      rub.setAttribute("d", "");
      for (const b of bar.querySelectorAll("[data-tool]")) {
        b.classList.toggle("on", b.dataset.tool === tool);
        b.setAttribute("aria-pressed", String(b.dataset.tool === tool));
      }
      catSel.hidden = tool !== "cable";
      svg.dataset.tool = tool;
      say(tool === "cable" ? "Now drag from one device to another, or click them one after the other." : tool === "ping" ? "Click the device that sends, then the one that should answer." : "");
      drawAll();
    };
    const pick2 = (k, v) => {
      sel = v == null ? null : { k, v };
      if (k === "dev" && v) note("device", v);
      if (k === "cab" && v) note("cable", `${v.a.node.name} ${v.b.node.name}`);
      if (v != null) {
        frameNo = null;
        show3("look");
      }
      drawAll();
      panel();
    };
    const connect = (a, b) => {
      if (a === b) return;
      if (lockCab) return say("The cables of this network are fixed.", true);
      const na = net.node(a), nb = net.node(b);
      if (net.linkOf(a, b) && !(na instanceof Switch && nb instanceof Switch)) return say(`${a} and ${b} are already connected.`, true);
      const go = (pa, pb) => {
        const l = net.connect(pa ? `${a}:${pa}` : a, pb ? `${b}:${pb}` : b, { cat: cat2 });
        if (typeof l === "string") {
          play("bad");
          return say(l[0].toUpperCase() + l.slice(1) + ".", true);
        }
        play("snap");
        note("connected", `${a} ${b}`);
        say(l.up ? `${a} and ${b} are connected, with ${l.speed >= 1e3 ? l.speed / 1e3 + " Gbit/s" : l.speed + " Mbit/s"}.` : "The cable is in, but there is no link.", !l.up);
        pick2("cab", l);
      };
      const ask = (n, then) => {
        const F = [...n.ifs.values()].filter((i) => !i.link && i.medium === "eth" && !i.parent);
        if (!(n instanceof Host) || F.length < 2) return then(null);
        const g = nodes.get(n.name).getBoundingClientRect();
        ctx.desk.menu({ clientX: g.left + g.width / 2, clientY: g.top + g.height / 2 }, F.map((i) => ({ label: `${n.name}: port ${i.name}${i.addrs[0] ? `  (${ips(i.addrs[0].ip)})` : ""}`, run: () => setTimeout(() => then(i.name)) })));
      };
      ask(na, (pa) => ask(nb, (pb) => go(pa, pb)));
    };
    const unplug = (l) => {
      if (lockCab) return say("The cables of this network are fixed.", true);
      net.cut(l);
      play("close");
      note("unplugged", `${l.a.node.name} ${l.b.node.name}`);
      if (sel?.v === l) sel = null;
      drawAll();
      panel();
    };
    const ping = (a, b) => {
      const x = net.node(a), y = net.node(b);
      if (!(x instanceof Host)) return say(`A ${TYPES[x.type].name.toLowerCase()} without an IP address cannot ping. Begin with a computer.`, true);
      const d = net.addressOf(b);
      if (!(y instanceof Host) || d == null) return say(`${b} has no IP address, so nobody can ping it.`, true);
      note("pinged", `${a} ${b}`);
      say(`Now ${a} pings ${b}.`);
      const t = typeof d === "number" ? ips(d) : d;
      x.echo({ dst: d, id: 1 + Math.floor(Math.random() * 6e4), timeout: 6e6 }, (e) => {
        if (dead) return;
        say(e.kind === "reply" ? `${b} (${t}) has answered ${a} after ${ms(e.rtt)}.` : e.kind === "timeout" ? `No answer from ${t}.` : e.kind === "local" ? `${a} cannot send: ${e.err === "ENETUNREACH" ? "it knows no way to " + t : "the card is not ready"}.` : `${e.local ? a : ips(e.from)} reports: ${e.text}.`, e.kind !== "reply");
      });
    };
    const act2 = (n) => {
      if (!src) {
        src = n.name;
        drawAll();
        say(tool === "cable" ? `Now click the device at the other end of the cable from ${n.name}.` : `Now click the device that ${n.name} should ping.`);
        return;
      }
      const a = src;
      src = null;
      drawAll();
      if (a === n.name) return say("");
      (tool === "cable" ? connect : ping)(a, n.name);
    };
    function downNode(e, n) {
      if (e.button) return;
      e.stopPropagation();
      if (tool !== "move") {
        let moved = null;
        drag(e, { cursor: "crosshair", threshold: 8, start: () => {
          src = n.name;
        }, move: (dx, dy, ev) => {
          const [x, y] = at(ev);
          moved = nodeAt(x, y);
          rub.setAttribute("d", `M${n.x} ${n.y}L${moved && moved !== n ? `${moved.x} ${moved.y}` : `${x} ${y}`}`);
        }, end: (ev, on) => {
          rub.setAttribute("d", "");
          if (!on) return act2(n);
          src = null;
          drawAll();
          if (moved && moved !== n) (tool === "cable" ? connect : ping)(n.name, moved.name);
        } });
        return;
      }
      const x0 = n.x, y0 = n.y;
      let last = 0;
      drag(e, { threshold: 5, start: () => nodes.get(n.name).classList.add("drag"), move: (dx, dy) => {
        n.x = Math.round(x0 + dx / V.k);
        n.y = Math.round(y0 + dy / V.k);
        drawNode(n);
        for (const l of net.links) if (l.a.node === n || l.b.node === n) drawWire(l);
        if (n instanceof AP) drawRadio();
        if (performance.now() - last > 120 && (n instanceof AP || [...n.ifs.values()].some((i) => i.medium === "wifi"))) {
          last = performance.now();
          net.topo();
          drawAll();
        }
      }, end: (ev, on) => {
        nodes.get(n.name)?.classList.remove("drag");
        if (!on) return pick2("dev", n.name);
        note("moved", n.name);
        net.topo();
        net.changed("config");
        drawAll();
        panel();
      } });
    }
    function keyNode(e, n) {
      const k = e.key;
      if (k === "Enter" || k === " ") {
        e.preventDefault();
        if (tool === "move") pick2("dev", n.name);
        else act2(n);
      } else if (/^Arrow/.test(k) && tool === "move") {
        e.preventDefault();
        const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[k];
        n.x += d[0];
        n.y += d[1];
        note("moved", n.name);
        net.topo();
        net.changed("config");
        drawAll();
      } else if (k === "Delete" && !lockDev && !n.locked && n !== me) removeDev(n);
      else if (k === "Escape") setTool("move");
    }
    const removeDev = (n) => ctx.desk.ask({ title: `Remove ${n.name}?`, body: "Its cables are removed as well.", ok: "Remove", danger: true, run: () => {
      net.remove(n.name);
      if (sel?.v === n.name) sel = null;
      drawAll();
      panel();
      note("removed", n.name);
    } });
    const fingers = /* @__PURE__ */ new Map();
    let pinch = 0;
    svg.addEventListener("pointerdown", (e) => {
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()];
        pinch = Math.hypot(a[0] - b[0], a[1] - b[1]);
        return;
      }
      if (e.button || e.target.closest(".nd,.wr,.fl")) return;
      const x0 = V.x, y0 = V.y;
      drag(e, { threshold: 4, move: (dx, dy) => {
        if (fingers.size > 1) return;
        V.x = x0 + dx;
        V.y = y0 + dy;
        V.free = true;
        view();
      }, end: (ev, on) => {
        if (!on && sel && tool === "move") {
          sel = null;
          drawAll();
          panel();
        }
      } });
    });
    const fm = (e) => {
      if (!fingers.has(e.pointerId)) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size !== 2) return;
      const [a, b] = [...fingers.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const r = svg.getBoundingClientRect();
      if (pinch) zoom(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top);
      pinch = d;
    }, fu = (e) => {
      fingers.delete(e.pointerId);
      pinch = 0;
    };
    addEventListener("pointermove", fm);
    addEventListener("pointerup", fu);
    addEventListener("pointercancel", fu);
    svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    const addAt = (type, x, y) => {
      while (nodeAt(x, y, 70)) {
        x += 96;
        if (x > 900) {
          x = 80;
          y += 96;
        }
      }
      const n = net.add(type, net.freeName(type), { at: [Math.round(x), Math.round(y)], ...type === "laptop" || type === "phone" ? { wifi: {} } : {} });
      play("snap");
      note("added", type);
      S?.inc("lab.devices");
      drawAll();
      pick2("dev", n.name);
      const g = nodes.get(n.name);
      if (g && !calm()) anim(g.querySelector(".dev-art"), [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
      say(`${n.name} is new. ${n instanceof Host ? "Give it a cable and an address." : "Connect it with cables."}`);
    };
    const tile = (type) => h("button.nl-tile", { type: "button", title: `Add: ${TYPES[type].name}`, "data-t": type, onPointerdown: (e) => {
      const g = h("div.nl-ghost", {}, picture(type, 74));
      drag(e, { threshold: 6, start: () => document.body.append(g), move: (dx, dy, ev) => {
        g.style.transform = `translate(${ev.clientX - 37}px,${ev.clientY - 26}px)`;
      }, end: (ev, on) => {
        g.remove();
        if (!on) return;
        tile.skip = performance.now();
        const r = svg.getBoundingClientRect();
        if (ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) addAt(type, ...at(ev));
      } });
    }, onClick: () => {
      if (performance.now() - (tile.skip ?? 0) < 300) return;
      const r = svg.getBoundingClientRect();
      addAt(type, (r.width / 2 - V.x) / V.k, (r.height / 2 - V.y) / V.k);
    } }, picture(type, 42), h("span", {}, TYPES[type].name));
    const tb = (id, icon, t, tip) => h("button.nl-b", { type: "button", "data-tool": id, title: tip, ariaPressed: "false", onClick: () => setTool(id) }, icon, h("span", {}, t));
    const ic = (d) => h("span.i", { html: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>` });
    const catSel = h("select.nl-sel", { ariaLabel: "Kind of cable", hidden: true, onChange: (e) => {
      cat2 = e.target.value;
    } }, KNOWN.map((k) => h("option", { value: k, selected: k === cat2 }, CABLES[k].name)));
    const playB = h("button.nl-b", { type: "button", onClick: () => {
      P3.set({ paused: !P3.paused });
      if (P3.paused) note("paused");
      play("tick");
    } }), stepB = h("button.nl-b", { type: "button", title: "Move to the next arrival of a frame, then stop", onClick: () => {
      P3.step();
      note("step");
      S?.inc("lab.steps");
      play("tick");
    } }, line("step", 17), h("span", {}, "Step"));
    const speedS = h("select.nl-sel", { ariaLabel: "Speed", title: "How fast the frames move", onChange: (e) => {
      P3.set({ speed: e.target.value });
      note("speed", e.target.value);
    } }, [["slow", "Slow motion"], ["normal", "Normal"], ["fast", "Fast"], ["instant", "Instant"]].map(([v, t]) => h("option", { value: v }, t)));
    const tog = (icon, t, tip, get, set) => {
      const b = h("button.nl-b.tog", { type: "button", title: tip, ariaPressed: String(get()), class: get() ? "on" : "", onClick: () => {
        set(!get());
        b.classList.toggle("on", get());
        b.setAttribute("aria-pressed", String(get()));
        drawAll();
      } }, icon, h("span", {}, t));
      return b;
    };
    const bar = h("div.nl-bar", { role: "toolbar", ariaLabel: "Network tools" }, tb("move", ic('<path d="M6 4l12 7-5 1.500L10.500 18z"/>'), "Select", "Select and move devices"), !lockCab && tb("cable", ic('<path d="M5 5v4a4 4 0 0 0 4 4h6a4 4 0 0 1 4 4v2M3 3h4v3H3zM17 19h4v3h-4z"/>'), "Cable", "Connect two devices with a cable"), catSel, tb("ping", ic('<path d="M3.500 6.500h17v11h-17zM4 7l8 6 8-6"/>'), "Ping", "Send a ping from one device to another"), h("i.nl-gap"), playB, stepB, speedS, h("i.nl-gap"), tog(ic('<rect x="4" y="7" width="16" height="10" rx="2"/><path d="M8 11v2M12 11v2M16 11v2"/>'), "Ports", "Show the names of the ports", () => showPorts, (v) => {
      showPorts = v;
      note("ports");
    }), net.aps().length || cfg.lock !== true ? tog(line("wifi", 17), "Radio", "Show how far the access points reach", () => radio, (v) => {
      radio = v;
      note("radio");
    }) : "", h("button.nl-b", { type: "button", title: "Fit into the window", onClick: () => {
      V.free = false;
      fit2();
    } }, line("full", 17), h("span", {}, "Fit")));
    const drawPace = () => {
      clear(playB).append(line(P3.paused ? "play" : "pause", 17), h("span", {}, P3.paused ? "Play" : "Pause"));
      playB.classList.toggle("on", P3.paused);
      playB.title = P3.paused ? "Let the time run" : "Stop the time";
      speedS.value = P3.speed;
    };
    const allowed = cfg.palette ?? PAL;
    const pal = !lockDev && h("div.nl-pal", { role: "group", ariaLabel: "Devices to add" }, allowed.map(tile));
    const tabs = h("div.apptabs.nl-tabs", { role: "tablist" }), pbody = h("div.nl-pb");
    const T = [["look", "Inspect"], ["frames", "Frames"], ["story", "What happens"]];
    const show3 = (t) => {
      if (tab !== t) {
        tab = t;
        note("tab", t);
      }
      drawTabs();
      panel();
    };
    const drawTabs = () => clear(tabs).append(...T.map(([k, t]) => h("button", { type: "button", role: "tab", "data-tab": k, ariaSelected: String(tab === k), class: tab === k ? "on" : "", onClick: () => show3(k) }, t)));
    const tbl = (head, rows, empty) => rows.length ? h("div.nl-t", {}, h("table", {}, h("thead", {}, h("tr", {}, head.map((x) => h("th", {}, x)))), h("tbody", {}, rows.map((r) => h("tr", {}, r.map((x) => h("td", {}, x))))))) : h("p.dim.nl-em", {}, empty);
    const sec = (id, title, ...kids) => {
      const on = !shut.has(id);
      return h("details.nl-s", { open: on, "data-s": id, onToggle: (e) => {
        if (e.target.open) shut.delete(id);
        else shut.add(id);
      } }, h("summary", {}, title, line("chev", 15)), ...kids);
    };
    const shut = /* @__PURE__ */ new Set(["more"]);
    const okAddr = (v) => cidr(v) && !cidr(v).bare && cidr(v).len > 0 && cidr(v).ip !== 0 ? null : /^[\d.]+$/.test(v) && ip(v) != null ? "The size is missing, for example /24." : "Four numbers from 0 to 255, then the size: 10.20.4.30/24";
    const conf = () => {
      net.changed("config");
      drawAll();
    };
    const setAddr = (n, i, v) => {
      if (!v) {
        i.addrs = [];
        n.check();
        conf();
        return null;
      }
      const M = /^(\S+)[ /]+(\d+\.\d+\.\d+\.\d+)$/.exec(v);
      if (M && maskLen(M[2]) != null) v = `${M[1]}/${maskLen(M[2])}`;
      const e = okAddr(v);
      if (e) return e;
      i.dhcp = false;
      i.lease = null;
      const g = n.gateway;
      n.setIp(i.name, v);
      if (g && !n.gateway) n.addRoute("default", g);
      if (n.forward && i.up) n.ifUp(i);
      note("addr", `${n.name} ${v}`);
      conf();
      return null;
    };
    const hostPanel = (n) => {
      const I = [...n.ifs.values()].filter((i) => i.name !== "lo"), one2 = I.length === 1;
      const out = [];
      const off = n.locked;
      out.push(sec("addr", one2 ? "Address" : "Interfaces", ...I.map((i) => h("div.nl-if", {}, !one2 && h("div.nl-ih", {}, h("b", {}, i.name), h("span", { class: i.carrier ? "okc" : "dim" }, i.carrier ? `${i.link?.speed ?? ""} Mbit/s` : "no link"), h("span.dim", {}, i.vid ? `VLAN ${i.vid}` : "")), h("p.nl-mac", {}, "MAC ", h("code", {}, i.mac)), i.medium === "wifi" && wifiPart(n, i), field("IP address / size", i.addrs[0] ? `${ips(i.addrs[0].ip)}/${i.addrs[0].len}` : "", (v) => setAddr(n, i, v), { ph: "10.20.4.30/24", off, k: `ip ${i.name}`, aria: `IP address of ${n.name} ${i.name}` }), i.addrs6.filter((a) => scope6(a.ip) !== "link").map((a) => h("p.nl-mac", {}, "IPv6 ", h("code", {}, `${a.ip}/${a.len}`))), !n.forward && h("label.nl-ck", {}, h("input", { type: "checkbox", checked: i.dhcp, disabled: off, onChange: (e) => {
        if (i.lease) dhcpRelease(n, i);
        i.dhcp = e.target.checked;
        i.addrs = [];
        n.routes = n.routes.filter((r) => r.len);
        if (i.dhcp && i.carrier) dhcpClient(n, i);
        note("dhcp", n.name);
        conf();
        panel();
      } }), " Ask for an address (DHCP)")))));
      if (!n.forward) {
        out.push(sec("gw", "Gateway and names", field("Default gateway", n.gateway ?? "", (v) => {
          if (v && ip(v) == null) return "Only an address, for example 10.20.4.1";
          const e = n.setGw(v || null);
          if (e) return e === "unreachable" ? "This address is not in the network of the computer." : "That does not work.";
          note("gw", `${n.name} ${v}`);
          conf();
          return null;
        }, { ph: "none", off, aria: `Default gateway of ${n.name}` }), field("DNS server", (n.dns ?? []).join(", "), (v) => {
          const L = v.split(/[ ,]+/).filter(Boolean);
          if (L.some((x) => ip(x) == null)) return "Only addresses, for example 10.20.4.2";
          n.dns = L;
          conf();
          return null;
        }, { ph: "none", off, aria: `DNS server of ${n.name}` })));
      } else out.push(sec("routes", "Routing table", tbl(["To", "Next stop", "Out", ""], n.table().sort((a, b) => b.len - a.len || a.net - b.net).map((r) => [r.len ? `${ips(r.net)}/${r.len}` : "everything else", r.via != null ? ips(r.via) : "direct", r.dev, r.kernel || off ? "" : h("button.ib.nl-x", { type: "button", ariaLabel: "Remove this route", title: "Remove", onClick: () => {
        n.delRoute(r.len ? `${ips(r.net)}/${r.len}` : "default");
        conf();
        panel();
      } }, line("close", 13))]), "No routes yet. Give the interfaces addresses."), !off && routeForm(n)));
      if (n.filter) out.push(sec("rules", "Firewall rules", tbl(["", "From", "To", "Port", "Hits"], [...n.filter.rules.map((r) => [h("b", { class: r.action === "allow" ? "okc" : "badc" }, r.action), [r.from].flat().join(", "), [r.to].flat().join(", "), `${r.proto}${r.port !== "any" ? " " + r.port : ""}`, r.hits]), [h("b", { class: n.filter.policy === "allow" ? "okc" : "badc" }, n.filter.policy), "everything else", "", "", n.filter.dropped]], "")));
      if (n.nat) out.push(sec("nat", "Address translation (NAT)", h("p.dim", {}, `Inside addresses leave through ${n.nat.out} as ${ips(n.ifs.get(n.nat.out)?.addrs[0]?.ip ?? 0)}. ${n.nat.map.size} translation${n.nat.map.size === 1 ? "" : "s"} in use.`)));
      const A = [...n.arp].filter(([, e]) => e.mac || e.state !== "STALE");
      out.push(sec("arp", "ARP cache", tbl(["IP address", "MAC address", ""], A.map(([k, e]) => [k, h("span", { class: e.was && e.was !== e.mac ? "badc" : "" }, e.mac ?? "no answer"), e.state === "PERMANENT" ? "fixed" : e.state === "FAILED" ? "failed" : ""]), "Empty. It fills when this device talks to a neighbour.")));
      if (n.conflict) out.unshift(h("p.nl-warn", {}, `Two devices use ${n.conflict.ip}. The other one has the MAC address ${n.conflict.mac}.`));
      return out;
    };
    const routeForm = (n) => {
      const a = h("input", { placeholder: "10.20.7.0/24", ariaLabel: "Network of the new route", spellcheck: false }), b = h("input", { placeholder: "next stop", ariaLabel: "Next stop of the new route", spellcheck: false }), er = h("small.nf-e", { role: "alert" });
      return h("form.nl-rf", { onSubmit: (e) => {
        e.preventDefault();
        const d = a.value.trim(), g = b.value.trim();
        if (d !== "default" && (!cidr(d) || cidr(d).bare)) {
          er.textContent = "Write a network such as 10.20.7.0/24, or the word default.";
          return;
        }
        if (ip(g) == null) {
          er.textContent = "The next stop is an address.";
          return;
        }
        const x = n.addRoute(d, g);
        if (x) {
          er.textContent = x === "exists" ? "There is already a route to this network." : "The next stop must be in a network of this router.";
          return;
        }
        note("route", `${n.name} ${d} ${g}`);
        conf();
        panel(true);
      } }, a, h("span", {}, "via"), b, h("button.btn.sm", { type: "submit" }, "Add"), er);
    };
    const wifiPart = (n, i) => {
      const w = i.wifi, L = net.scan(n);
      const pw = h("input", { type: "text", value: w.pass ?? "", placeholder: "password", ariaLabel: `Wi-Fi password of ${n.name}`, spellcheck: false, disabled: n.locked });
      const go = (ss) => {
        const x = L.find((q) => q.s.ssid === ss)?.s;
        i.wifi = { ssid: ss, ...x && x.sec !== "open" && x.sec !== "owe" ? { pass: pw.value } : {} };
        net.topo();
        if (i.dhcp && i.carrier && !i.lease) dhcpClient(n, i);
        note("wifi", `${n.name} ${ss}`);
        conf();
        panel(true);
      };
      const se = h("select", { ariaLabel: `Wi-Fi network of ${n.name}`, disabled: n.locked, onChange: (e) => go(e.target.value) }, h("option", { value: "" }, "not connected"), [.../* @__PURE__ */ new Set([...w.ssid ? [w.ssid] : [], ...L.filter((x) => !x.s.hidden).map((x) => x.s.ssid)])].map((x) => h("option", { value: x, selected: x === w.ssid }, x)));
      return h("div.nl-wf", {}, h("label.nf", {}, h("span", {}, "Wi-Fi network"), se), h("label.nf", {}, h("span", {}, "Password"), pw), h("button.btn.sm", { type: "button", disabled: n.locked, onClick: () => go(se.value) }, "Connect"), h("p", { class: w.on ? "okc" : w.ssid ? "badc" : "dim" }, w.on ? `Connected to ${w.on.ap}, ${w.on.dbm} dBm, channel ${w.on.chan}` : w.ssid ? `Not connected: ${w.err ?? "no signal"}` : "Choose a network"));
    };
    const swPanel = (n) => {
      const off = n.locked;
      const I = [...n.ifs.values()].filter((i) => !i.sta).sort((a, b) => cmpPort(a.name, b.name));
      const vl = Object.keys(n.vlans ?? {}).length > 1;
      const who = (i) => i.link?.other(i).node.name ?? "";
      return [
        n.table && sec("mac", "MAC table", tbl(["MAC address", "Port", ...vl ? ["VLAN"] : [], "Age"], n.entries().map((e) => [e.mac, e.port.replace(/^sta-/, ""), ...vl ? [e.vlan] : [], e.static ? "fixed" : `${Math.floor((net.sim.now - e.t) / 1e6)} s`]), "Empty. The switch learns when a frame arrives."), !off && h("button.btn.sm", { type: "button", onClick: () => {
          n.flush();
          net.changed("table");
          note("flushed", n.name);
          panel(true);
        } }, "Forget everything")),
        sec("ports", "Ports", tbl(["Port", "To", "State", ...n instanceof Switch && !(n instanceof AP) ? ["VLAN"] : []], I.map((i) => [i.name, who(i), h("button.nl-ps", { type: "button", disabled: off, title: "Switch this port on or off", class: i.errdis || !i.up ? "badc" : i.link?.up ? i.stp === "blocking" ? "warnc" : "okc" : "dim", onClick: () => {
          if (i.errdis) {
            i.errdis = null;
            n.sec[i.name]?.macs.clear();
          } else i.up = !i.up;
          net.topo();
          conf();
          panel(true);
        } }, i.errdis ? "stopped" : !i.up ? "off" : i.link?.up ? i.stp === "blocking" ? "blocked" : `${i.link.speed}` : i.link ? "no link" : "free"), ...n instanceof Switch && !(n instanceof AP) ? [i.mode === "trunk" ? h("span.nl-trk", {}, `trunk ${i.allowed ? i.allowed.join(",") : "all"}`) : h("span", { class: vlanTone(net, i.vlan) }, i.vlan)] : []]), ""))
      ];
    };
    const apPanel = (n) => [...n.ssids.map((x, k) => sec("ssid" + k, `Network "${x.ssid}"`, h("div.nl-ap", {}, h("label.nf", {}, h("span", {}, "Channel"), h("select", { ariaLabel: `Channel of ${x.ssid}`, disabled: n.locked, onChange: (e) => {
      net.retune(n, x.ssid, { chan: +e.target.value });
      note("channel", `${n.name} ${e.target.value}`);
      drawAll();
      panel(true);
    } }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 36, 40, 44, 48, 100, 149].map((q) => h("option", { value: q, selected: q === x.chan }, `${q}${q > 14 ? " (5 GHz)" : ""}`)))), h("label.nf", {}, h("span", {}, "Security"), h("select", { ariaLabel: `Security of ${x.ssid}`, disabled: n.locked, onChange: (e) => {
      net.retune(n, x.ssid, { sec: e.target.value });
      drawAll();
      panel(true);
    } }, Object.entries(WSEC).map(([q, t]) => h("option", { value: q, selected: q === x.sec }, t)))), x.sec !== "open" && x.sec !== "owe" && field("Password", x.pass ?? "", (v) => {
      if (v.length < 8 || v.length > 63) return "The password needs 8 to 63 characters.";
      net.retune(n, x.ssid, { pass: v });
      drawAll();
      return null;
    }, { off: n.locked, aria: `Password of ${x.ssid}` }), h("label.nl-ck", {}, h("input", { type: "checkbox", checked: x.wps, disabled: n.locked, onChange: (e) => {
      net.retune(n, x.ssid, { wps: e.target.checked });
    } }), " WPS (push button and PIN)")), h("p.dim", {}, `MAC address of this network (BSSID): ${x.bssid}`))), ...swPanel(n)];
    const WIRE = [["wo", "white and orange"], ["o", "orange"], ["wg", "white and green"], ["b", "blue"], ["wb", "white and blue"], ["g", "green"], ["wr", "white and brown"], ["r", "brown"]];
    const cabPanel = (l) => {
      const c = CABLES[l.cat];
      const broken = (k) => l.fault === "cut" || l.fault === "pair" && [3, 4, 6, 7].includes(k);
      const sp = l.up ? l.speed >= 1e3 ? `${l.speed / 1e3} Gbit/s` : `${l.speed} Mbit/s` : "no link";
      const err = l.a.rx.err + l.b.rx.err;
      const verdict = l.fault === "cut" ? "All wires are broken. Nothing gets through." : l.fault === "pair" ? "Two pairs are broken. Two pairs are enough for 100 Mbit/s, but 1 Gbit/s needs all four." : l.fault === "noisy" ? "The wires are connected, but a plug is loose. Many frames arrive damaged." : l.noisy ? `This cable is too long. ${c.name} is made for ${c.len} m.` : !l.up ? l.a.up && l.b.up ? "No link. Is one of the devices switched off?" : "One of the two ports is switched off." : l.mismatch ? "One side sends and receives at the same time, the other side does not (duplex mismatch)." : "All eight wires are fine.";
      return [
        h("div.nl-hd", {}, h("h2", {}, "Cable"), h("p", {}, `${l.a.node.name} (${l.a.name}) to ${l.b.node.name} (${l.b.name})`)),
        l.cat === "fibre" ? h("div.nl-fib", {}, "Light in a thread of glass. It does not care about electricity, and it reaches for kilometres.") : h("div.nl-wm", { role: "img", ariaLabel: `Cable tester: ${verdict}` }, h("div.nl-wmh", {}, h("span", {}, "Cable tester"), h("b", { class: l.up && !l.fault && !l.noisy ? "okc" : "badc" }, l.up && !l.fault && !l.noisy ? "PASS" : "FAIL")), WIRE.map(([w, t], k) => h("div", { title: t }, h("small", {}, k + 1), h("i", { class: "w-" + w + (broken(k) ? " cut" : "") }), h("small", {}, broken(k) ? "x" : k + 1)))),
        h("p", { class: verdict.startsWith("All eight") ? "dim" : "badc" }, l.cat === "fibre" && verdict.startsWith("All eight") ? "The light gets through." : verdict),
        h("dl", {}, h("dt", {}, "Speed"), h("dd", {}, sp), h("dt", {}, "Damaged frames"), h("dd", {}, String(err)), h("dt", {}, "Frames so far"), h("dd", {}, String(l.a.tx.p + l.b.tx.p))),
        h("label.nf", {}, h("span", {}, "Kind of cable"), h("select", { ariaLabel: "Kind of this cable", disabled: lockCab, onChange: (e) => {
          l.cat = e.target.value;
          note("cat", l.cat);
          net.topo();
          conf();
          panel(true);
        } }, KNOWN.map((k) => h("option", { value: k, selected: k === l.cat }, `${CABLES[k].name}, up to ${CABLES[k].max >= 1e3 ? CABLES[k].max / 1e3 + " Gbit/s" : CABLES[k].max + " Mbit/s"}`)))),
        field("Length in metres", String(l.len), (v) => {
          if (!(+v >= 0.2 && +v <= 4e7)) return "A number from 0.2 up. The way around the world is 40,000,000.";
          l.len = +v;
          note("len", +v);
          net.topo();
          conf();
          setTimeout(() => panel(true));
          return null;
        }, { off: lockCab }),
        h("div.nl-act", {}, (l.fault || l.loss > 0 || l.noisy) && h("button.btn.sm.pri", { type: "button", onClick: () => {
          l.fault = null;
          l.loss = 0;
          if (l.noisy) l.len = 20;
          note("fixed", `${l.a.node.name} ${l.b.node.name}`);
          S?.inc("lab.fixes");
          play("good");
          net.topo();
          conf();
          panel(true);
        } }, "Replace with a new cable"), !lockCab && h("button.btn.sm.warnb", { type: "button", onClick: () => unplug(l) }, "Unplug"))
      ];
    };
    const devPanel = (n) => [h("div.nl-hd", {}, picture(n.type, 58), h("div", {}, h("h2", {}, n.name), h("p", {}, n.info || TYPES[n.type].name))), h("div.nl-act", {}, canOpen(n) && h("button.btn.sm.pri", { type: "button", onClick: () => openTerminal(ctx, net, me, n) }, "Command line"), h("button.btn.sm", { type: "button", disabled: n === me || n.locked, title: n === me ? "This is the computer in front of you" : "", onClick: () => {
      net.power(n.name, !n.power);
      note("power", `${n.name} ${n.power ? "on" : "off"}`);
      play("tick");
      drawAll();
      panel(true);
    } }, n.power ? "Switch off" : "Switch on"), !lockDev && n !== me && !n.locked && h("button.btn.sm.warnb", { type: "button", onClick: () => removeDev(n) }, "Remove")), ...!n.power ? [h("p.dim", {}, "This device is switched off.")] : n instanceof AP ? apPanel(n) : n instanceof Host ? hostPanel(n) : swPanel(n)];
    const framePanel = (no) => {
      const f = net.log.find((x) => x.no === no);
      if (!f) return [h("p.dim.nl-em", {}, "This frame is too old. The list keeps the newest ones.")];
      const L = layers(f.bytes, { open, osi: true, pick: (l) => {
        S?.set("layer." + l);
        S?.inc("lab.layers");
      } });
      const st = net.story.filter((e) => e.uid === f.uid && e.uid != null);
      return [h("div.nl-hd", {}, h("div", {}, h("h2", {}, badge(L.D.proto), ` ${L.D.info}`), h("p", {}, `Frame ${f.no}: on the cable from ${f.from.node.name} to ${f.to.node.name}, ${f.wire.length} bytes`))), L.el, h("div.nl-act", {}, h("button.btn.sm", { type: "button", onClick: () => {
        frameNo = null;
        show3("frames");
      } }, "Back to the list"), ctx.desk.apps?.includes("packets") && h("button.btn.sm", { type: "button", onClick: () => ctx.desk.open("packets", { no: f.no }) }, "Show the bytes")), st.length > 0 && sec("fst", "What the devices did with it", storyList(st))];
    };
    const storyList = (L) => h("ol.nl-st", {}, L.map((e) => h("li", { class: e.tone, "data-d": e.node }, h("button", { type: "button", onClick: () => pick2("dev", e.node) }, e.node), h("span", {}, e.text))));
    const showFrame = (no) => {
      frameNo = no;
      const f = net.log.find((x) => x.no === no);
      if (f) {
        const p = dissect(f.bytes).proto;
        note("frame", p);
        S?.set("frame." + p);
        S?.inc("lab.opened");
      }
      sel = null;
      tab = "look";
      drawTabs();
      drawAll();
      panel(true);
    };
    const parsed = /* @__PURE__ */ new WeakMap();
    const D2 = (f) => {
      let d = parsed.get(f);
      if (!d) parsed.set(f, d = dissect(f.bytes));
      return d;
    };
    const framesPanel = () => {
      const L = net.log.filter((f) => !f.local && f.no > from0 && (!only || D2(f).proto === only));
      const all = [...new Set(net.log.filter((f) => !f.local && f.no > from0).map((f) => D2(f).proto))].sort();
      return [h("div.nl-ft", {}, h("select.nl-sel", { ariaLabel: "Which protocol", onChange: (e) => {
        only = e.target.value || null;
        panel(true);
      } }, h("option", { value: "" }, "All protocols"), [.../* @__PURE__ */ new Set([...all, ...only ? [only] : []])].map((p) => h("option", { value: p, selected: p === only }, p))), h("span.dim", {}, `${L.length} frame${L.length === 1 ? "" : "s"}`), h("button.btn.sm", { type: "button", onClick: () => {
        from0 = net.no;
        note("cleared");
        panel(true);
      } }, "Clear")), L.length ? h("ol.nl-fr", {}, L.slice(-160).map((f) => h("li", {}, h("button", { type: "button", "data-no": f.no, class: f.lost ? "lost" : "", onClick: () => showFrame(f.no) }, badge(D2(f).proto), h("span", {}, h("b", {}, `${f.from.node.name} to ${f.to.node.name}`), h("small", {}, f.lost ? "lost on the way" : D2(f).info)))))) : h("p.dim.nl-em", {}, "Nothing has been sent yet. Choose Ping above, or type a command on one of the computers.")];
    };
    const overview = () => [h("div.nl-hd", {}, h("div", {}, h("h2", {}, cfg.title ?? "The network"), h("p", {}, cfg.about ?? "Click a device, a cable or a moving frame to look inside."))), h("dl", {}, h("dt", {}, "Devices"), h("dd", {}, String(net.nodes.size)), h("dt", {}, "Cables"), h("dd", {}, String([...net.links].filter((l) => !l.wifi).length)), h("dt", {}, "Frames so far"), h("dd", {}, String(net.log.filter((f) => !f.local).length))), h("ul.nl-key", {}, h("li", {}, h("i.led.up"), "The link works"), h("li", {}, h("i.led.wait"), "Blocked, to avoid a loop"), h("li", {}, h("i.led.bad"), "No link")), net.loops > 0 && h("p.nl-warn", {}, "There is a circle in this network, and no switch blocks it. A broadcast will run round and round.")];
    let pend = 0, lastP = 0;
    const panel = (now) => {
      if (dead) return;
      if (!now) {
        if (pend) return;
        pend = setTimeout(() => {
          pend = 0;
          paint();
        }, clamp(220 - (performance.now() - lastP), 0, 220));
        return;
      }
      paint(true);
    };
    const paint = (force) => {
      if (dead) return;
      const a = document.activeElement;
      if (!force && pbody.contains(a) && /INPUT|SELECT/.test(a.tagName)) return;
      lastP = performance.now();
      const y = pbody.scrollTop, end = pbody.scrollHeight - pbody.clientHeight - y < 30;
      const key = `${tab} ${sel?.k} ${sel?.k === "dev" ? sel.v : ""} ${frameNo}`;
      const same = paint.key === key;
      if (same && frameNo && !force) return;
      paint.key = key;
      const fk = pbody.contains(a) ? a.dataset?.no ? `[data-no="${a.dataset.no}"]` : a.dataset?.k ? `[data-k="${a.dataset.k}"]` : null : null;
      const n = sel?.k === "dev" ? net.node(sel.v) : null;
      const K2 = tab === "frames" ? framesPanel() : tab === "story" ? [net.story.length ? storyList(net.story.slice(-140)) : h("p.dim.nl-em", {}, "Here the devices tell you what they do, and why. Send a ping to begin.")] : frameNo ? framePanel(frameNo) : n ? devPanel(n) : sel?.k === "cab" && net.links.has(sel.v) ? cabPanel(sel.v) : overview();
      clear(pbody).append(...K2.flat(3).filter((x) => x && x !== true));
      pbody.scrollTop = tab === "look" ? same ? y : 0 : end || !same ? pbody.scrollHeight : y;
      if (fk) pbody.querySelector(fk)?.focus({ preventScroll: true });
    };
    const fly = /* @__PURE__ */ new Map();
    const mk = (f) => {
      const p = D2(f).proto;
      const t = p;
      const w = t.length * 6.6 + 24;
      return s("g", { class: `fl ${tone(p)}`, "data-no": f.no, onPointerdown: (e) => {
        e.stopPropagation();
        P3.set({ paused: true });
        showFrame(f.no);
      } }, s("rect", { class: "fl-hit", x: -w / 2 - 6, y: -19, width: w + 12, height: 38, rx: 8 }), s("rect", { class: "fl-b", x: -w / 2, y: -9.5, width: w, height: 19, rx: 4 }), s("path", { class: "fl-e", d: `M${-w / 2 + 4} -4.500h11v9h-11zM${-w / 2 + 4} -4.500l5.500 4.500 5.500-4.500` }), s("text", { x: 9, y: 4 }, t));
    };
    const boom = (l, k) => {
      const e = ends(l);
      const x = e.ax + (e.bx - e.ax) * k, y = e.ay + (e.by - e.ay) * k;
      const g = s("path", { class: "fl-x", d: `M${x - 9} ${y - 9}l18 18m0-18l-18 18` });
      gp.append(g);
      setTimeout(() => g.remove(), 900);
    };
    const place = (f, g) => {
      const L = f.link, e = ends(L);
      const k = clamp((net.sim.now - f.t) / Math.max(1, f.t1 - f.t), 0, 1), d = e.d, a = Math.min(34, d / 3.4), r = (a + (d - 2 * a) * k) / d;
      const back = f.from !== L.a;
      const q = back ? 1 - r : r;
      g.setAttribute("transform", `translate(${(e.ax + (e.bx - e.ax) * q).toFixed(1)} ${(e.ay + (e.by - e.ay) * q).toFixed(1)})`);
      g.style.display = net.sim.now < f.t ? "none" : "";
    };
    const placeBub = (b) => {
      const n = net.node(b.dataset.n);
      if (!n) return b.remove();
      const W = stage.clientWidth, w = b.offsetWidth || 180;
      const x = clamp(n.x * V.k + V.x, w / 2 + 4, Math.max(w / 2 + 4, W - w / 2 - 4));
      const top = (n.y - 34) * V.k + V.y;
      const hh = b.offsetHeight || 40;
      const under = top - hh < 2;
      b.style.transform = `translate(${x - w / 2}px, ${under ? (n.y + 56) * V.k + V.y : top - hh}px)`;
    };
    const bubble = (e) => {
      if (!watch || P3.speed === "fast" || P3.speed === "instant" || e.tone === "dim" || small() && P3.speed !== "slow" && !P3.paused) return;
      let b = [...bubs.children].find((x) => x.dataset.n === e.node);
      if (!b) bubs.append(b = h("div.nl-bub", { "data-n": e.node }));
      b.textContent = e.text;
      b.className = "nl-bub " + (e.tone || "");
      b.until = performance.now() + (P3.speed === "slow" || P3.paused ? 5200 : 2600);
      while (bubs.children.length > 4) bubs.firstChild.remove();
      placeBub(b);
    };
    let raf = 0, watch = false;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!watch) return;
      if (P3.speed !== "instant") for (const f of net.flights) {
        if (fly.size > 90) break;
        let g = fly.get(f);
        if (!g) {
          g = mk(f);
          fly.set(f, g);
          gp.append(g);
        }
        place(f, g);
      }
      for (const [f, g] of fly) if (!net.flights.has(f)) {
        g.remove();
        fly.delete(f);
      }
      const t = performance.now();
      if (!P3.paused) {
        for (const b of [...bubs.children]) if (t > b.until) b.remove();
      }
    };
    const seen = () => {
      if (!win || win.hidden || document.hidden) return false;
      const z = +win.el.style.zIndex;
      return !ctx.desk.wm.wins.some((w) => w !== win && !w.hidden && w.state === "max" && +w.el.style.zIndex > z);
    };
    const setWatch = () => {
      const v = !dead && seen();
      if (v === watch) return;
      watch = v;
      P3.watchers += v ? 1 : -1;
      if (!v) {
        for (const g of fly.values()) g.remove();
        fly.clear();
        clear(bubs);
      } else {
        drawAll();
        panel();
      }
    };
    let dirty = 0;
    const offs = [net.on((t, x) => {
      if (dead) return;
      if (t === "change") {
        if (x === "tcp") return;
        if (!dirty) dirty = requestAnimationFrame(() => {
          dirty = 0;
          if (watch) drawAll();
        });
        if (tab === "look" && !frameNo) panel();
      } else if (t === "say") {
        if (watch) bubble(x);
        if (tab === "story") panel();
      } else if (t === "lost") {
        if (watch && P3.speed !== "instant") boom(x.link, 0.5);
      } else if (t === "tx") {
        if (tab === "frames" || tab === "look" && !sel && !frameNo) panel();
      } else if (t === "pace") drawPace();
      else if (t === "storm") {
        note("storm");
        if (!storm.t || performance.now() - storm.t > 4e3) {
          storm.t = performance.now();
          say("Broadcast storm! The same frames run in circles and multiply. Unplug one cable of the circle.", true);
        }
      }
    })];
    const storm = {};
    drawTabs();
    drawPace();
    el.classList.add("nl");
    el.append(bar, h("div.nl-m", {}, pal, stage, h("aside.nl-side", {}, tabs, pbody)));
    svg.dataset.tool = "move";
    bar.querySelector("[data-tool=move]").classList.add("on");
    drawAll();
    panel(true);
    const ro = new ResizeObserver(() => {
      if (!V.free) fit2();
      else view();
    });
    ro.observe(stage);
    const iv = setInterval(() => {
      setWatch();
      if (tab === "look" && sel?.k === "dev" && net.node(sel.v)?.table instanceof Map) panel();
    }, 250);
    raf = requestAnimationFrame(loop);
    return { api: { pick: pick2, showFrame, setTool, show: show3, connect, ping, addAt }, mounted: (w) => {
      win = w;
      fit2();
      setWatch();
    }, open: (a) => {
      if (a?.dev) pick2("dev", a.dev);
    }, close: () => {
      dead = true;
      if (watch) P3.watchers--;
      offs.forEach((f) => f());
      ro.disconnect();
      clearInterval(iv);
      clearTimeout(pend);
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", fm);
      removeEventListener("pointerup", fu);
      removeEventListener("pointercancel", fu);
    } };
  }
};

// src/kits/net/ui-packets.js
var bin2 = (s2) => {
  let o = "";
  for (let i = 0; i < s2.length; i += 4096) o += String.fromCharCode(...s2.subarray(i, i + 4096));
  return o;
};
var unbin = (s2) => Uint8Array.from(s2, (x) => x.charCodeAt(0) & 255);
var EASY = [["arp", "only ARP"], ["icmp", "only ping and errors"], ["tcp", "only TCP"], ["udp port 53", "only DNS"], ["host 10.20.4.20", "one address, from or to"], ["ether broadcast", "to everybody"], ["icmp and not host 10.20.4.1", "combined"]];
var ui_packets_default = {
  title: "Packet Viewer",
  w: 1e3,
  h: 640,
  min: [340, 380],
  desc: "capture frames layers bytes pcap analyse",
  create(el, ctx) {
    const net = ctx.machine.netsim, S = ctx.state, V = ctx.machine.vfs, who = () => {
      const u = ctx.machine.users?.[ctx.machine.user];
      return { name: ctx.machine.user, ...u };
    };
    let src = net ? "*" : null, file = null, run = true, L = [], base = 0, cur = null, view = "tree", flt = () => true, ftext = "", dead = false, t0 = null, stick = true;
    const open = /* @__PURE__ */ new Set();
    const note = (k, v = true) => S?.set("pk." + k, v);
    const parsed = /* @__PURE__ */ new WeakMap();
    const D2 = (f) => {
      let d = parsed.get(f.bytes);
      if (!d) parsed.set(f.bytes, d = dissect(f.bytes));
      return d;
    };
    const load = () => {
      if (file || !net) return;
      const [n, i] = src === "*" ? [] : src.split(":");
      L = net.frames(n, i).filter((f) => f.no > base);
    };
    const srcs = () => net ? [["*", "All cables"], ...[...net.nodes.values()].filter((n) => n instanceof Host).flatMap((n) => [...n.ifs.values()].filter((i) => i.name !== "lo").map((i) => [`${n.name}:${i.name}`, `${n.name}, card ${i.name}`]))] : [];
    const sel = h("select.nl-sel", { ariaLabel: "Where to listen", onChange: (e) => {
      if (e.target.value === "@") return;
      file = null;
      src = e.target.value;
      note("source", src);
      cur = null;
      t0 = null;
      load();
      draw(true);
    } });
    const drawSrc = () => clear(sel).append(...file ? [h("option", { value: "@", selected: true }, file.split("/").pop())] : [], ...srcs().map(([v, t]) => h("option", { value: v, selected: !file && v === src }, t)));
    const runB = h("button.nl-b", { type: "button", onClick: () => {
      run = !run;
      if (run) {
        if (file) {
          file = null;
          drawSrc();
        }
        base = net ? net.no : 0;
        cur = null;
        t0 = null;
        note("live");
        load();
      }
      play("tick");
      drawRun();
      draw(true);
    } });
    const drawRun = () => {
      clear(runB).append(line(run && !file ? "stop" : "play", 17), h("span", {}, run && !file ? "Stop" : "Record"));
      runB.title = run && !file ? "Stop recording" : "Record from now on";
      runB.classList.toggle("on", run && !file);
    };
    const fi = h("input.pk-fi", { type: "text", placeholder: "Filter, for example: arp", spellcheck: false, autocapitalize: "off", ariaLabel: "Filter", list: "pk-dl", onInput: () => setF(fi.value), onKeydown: (e) => e.stopPropagation() });
    const setF = (t) => {
      ftext = t.trim();
      try {
        flt = filterOf(ftext ? ftext.split(/\s+/) : []);
        fi.classList.remove("bad");
        if (ftext) note("filter", ftext);
      } catch {
        fi.classList.add("bad");
        return;
      }
      draw(true);
    };
    const askOpen = () => {
      const F = [];
      const walk2 = (p, d) => {
        if (d > 6) return;
        let X;
        try {
          X = V.list(p, who());
        } catch {
          return;
        }
        for (const n of X) {
          const q = (p === "/" ? "" : p) + "/" + n;
          const x = V.tryGet(q);
          if (x?.t === "d") walk2(q, d + 1);
          else if (/\.p?cap$/i.test(n)) F.push(q);
        }
      };
      for (const p of [ctx.machine.home, "/var/log", "/srv", "/tmp", "/evidence"]) if (V.exists(p)) walk2(p, 0);
      const box = h("div.pk-op");
      const back = ctx.desk.ask({ title: "Open a capture", body: box, ok: "Close", cancel: null });
      box.append(F.length ? h("div.pk-ol", {}, [...new Set(F)].map((p) => h("button.btn.sm", { type: "button", onClick: () => {
        back.remove();
        openFile(p);
      } }, p))) : h("p", {}, "There is no .pcap file on this computer yet. Save one here, or with tcpdump -w."));
    };
    const openFile = (p) => {
      let d;
      try {
        d = V.read(p, who());
      } catch (e) {
        ctx.desk.notify("Cannot open the file", e.message, { icon: "packets" });
        return;
      }
      const X = fromPcap(unbin(d));
      if (!X) {
        ctx.desk.notify("This is not a capture", "The file does not begin like a .pcap file.", { icon: "packets" });
        return;
      }
      file = p;
      cur = null;
      t0 = null;
      L = X.map((x, i) => ({ no: i + 1, t: x.t, bytes: x.bytes }));
      S?.note("read", p);
      note("file", p);
      drawSrc();
      drawRun();
      draw(true);
    };
    const save = () => {
      const R2 = L.filter((f) => flt(parts(f.bytes)));
      if (!R2.length) return ctx.desk.notify("Nothing to save", "The list is empty.", { icon: "packets" });
      ctx.desk.ask({ title: "Save the capture", body: `${R2.length} frames, as a .pcap file. Other tools can read this format, too.`, value: `${ctx.machine.home}/capture.pcap`, ok: "Save", run: (p) => {
        if (!p) return;
        if (!/\.p?cap$/i.test(p)) p += ".pcap";
        if (p[0] !== "/") p = `${ctx.machine.home}/${p}`;
        try {
          V.write(p, bin2(file ? toPcap(R2.map((x) => ({ t: x.t % 1e6, bytes: x.bytes })), Math.floor(x0() / 1e3)) : net.pcap(R2)), who(), { bin: true });
          S?.note("wrote", p);
          note("saved", p);
          ctx.desk.notify("Saved", p, { icon: "packets" });
        } catch (e) {
          ctx.desk.notify("Cannot save", e.message, { icon: "packets" });
        }
      } });
    };
    const x0 = () => L[0]?.t ?? 0;
    const list2 = h("div.pk-l", { tabIndex: 0, role: "listbox", ariaLabel: "Frames", onKeydown: (e) => {
      const R2 = shown();
      const i = R2.findIndex((x) => x.no === cur);
      const j = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: R2.length - 1 }[e.key];
      if (j === void 0) return;
      e.preventDefault();
      if (R2[j]) pick2(R2[j].no);
    } }), det = h("div.pk-d"), foot = h("div.pk-foot", { role: "status" });
    list2.addEventListener("scroll", () => {
      stick = list2.scrollHeight - list2.clientHeight - list2.scrollTop < 30;
    });
    const shown = () => L.filter((f) => flt(parts(f.bytes))).slice(-400);
    const pick2 = (no) => {
      cur = no;
      const f = L.find((x) => x.no === no);
      if (f) {
        note("frame", D2(f).proto);
        S?.set("frame." + D2(f).proto);
        S?.inc("pk.opened");
      }
      for (const r of list2.querySelectorAll(".pk-r")) {
        const on = +r.dataset.no === no;
        r.classList.toggle("on", on);
        r.setAttribute("aria-selected", String(on));
        if (on) r.scrollIntoView({ block: "nearest" });
      }
      detail();
      el.querySelector(".pk").classList.add("has");
    };
    const detail = () => {
      const f = L.find((x) => x.no === cur);
      if (!f) {
        clear(det).append(h("p.dim.pk-em", {}, "Choose a frame from the list to take it apart."));
        return;
      }
      const B = bytesView(f.bytes);
      const seg = h("div.seg", { role: "group", ariaLabel: "View" }, [["tree", "Layers"], ["wrap", "Envelopes"], ["bytes", "Bytes"]].map(([k, t]) => h("button", { type: "button", class: view === k ? "on" : "", "data-v": k, onClick: () => {
        view = k;
        note("view", k);
        detail();
      } }, t)));
      const top = h("div.pk-h", {}, badge(D2(f).proto), h("b", {}, `Frame ${f.no}`), h("span.dim", {}, `${f.bytes.length} bytes`), seg);
      const LY = D2(f).layers;
      if (view === "wrap") {
        const wrap2 = (k) => {
          const l = LY[k];
          if (!l || l.id === "pad") return "";
          const inn = LY[k + 1]?.off >= l.off ? wrap2(k + 1) : "";
          const F = l.fields.filter((x) => ["dst", "src", "type", "proto", "sport", "dport", "ttl", "next", "op", "sip", "tip", "smac", "flags", "id", "vid", "q", "kind", "data", "line"].includes(x.k)).slice(0, 5);
          return h("div.en", { class: "ly-" + l.id }, h("button.en-h", { type: "button", title: OSI[l.osi] ? `Layer ${l.osi}: ${OSI[l.osi]}` : "", onClick: (e) => {
            const c = e.currentTarget.parentNode;
            c.classList.toggle("shut");
            note("open." + l.id);
            B.mark(l.off, l.len);
          } }, h("b", {}, l.name), h("small", {}, l.osi ? `layer ${l.osi}` : "")), h("dl", {}, F.flatMap((x) => [h("dt", {}, x.name), h("dd", {}, x.v.slice(0, 60))])), inn);
        };
        clear(det).append(top, h("div.pk-w", {}, wrap2(0)), h("div.pk-by", {}, B.el));
        for (const l of LY) S?.set("pk.wrap." + l.id);
        return;
      }
      if (view === "bytes") {
        B.paint(LY);
        clear(det).append(top, h("div.pk-by.big", {}, B.el), h("p.pk-k", {}, LY.map((l) => h("button", { type: "button", class: "ly-" + l.id, onClick: () => B.mark(l.off, l.len) }, h("i.ly-t"), `${l.name}: ${l.len} bytes`))));
        return;
      }
      const T = layers(f.bytes, { open, osi: true, pick: (l, x, ly) => {
        if (x) {
          note("field", `${l}.${x.k}`);
          S?.set(`field.${l}.${x.k}`);
          B.mark(x.off, x.len);
        } else {
          note("open." + l);
          S?.set("layer." + l);
          B.mark(ly.off, ly.len, true);
        }
      } });
      clear(det).append(top, h("div.pk-ly", {}, T.el), h("div.pk-by", {}, B.el));
    };
    const row = (f) => {
      const d = D2(f);
      return h("div.pk-r", { role: "option", ariaSelected: String(f.no === cur), "data-no": f.no, class: (f.no === cur ? "on " : "") + tone(d.proto), onClick: () => pick2(f.no) }, h("span", {}, f.no), h("span", {}, secs(f.t - t0)), h("span", {}, d.src), h("span", {}, d.dst), h("span", {}, d.proto), h("span", {}, f.bytes.length), h("span", { title: d.info }, d.info));
    };
    const draw = () => {
      if (dead) return;
      load();
      const R2 = shown();
      t0 ??= L[0]?.t ?? 0;
      if (L[0] && L[0].t < t0) t0 = L[0].t;
      const y = list2.scrollTop;
      clear(list2).append(h("div.pk-hd", {}, ["No.", "Time", "Source", "Destination", "Protocol", "Size", "Info"].map((x) => h("span", {}, x))), ...R2.map(row));
      if (!R2.length) list2.append(h("p.dim.pk-em", {}, L.length ? "No frame fits this filter." : file ? "This file is empty." : run ? "Waiting for frames. Ping somebody, or open the Network Lab." : "Press Record to begin."));
      list2.scrollTop = stick && !cur ? list2.scrollHeight : y;
      clear(foot).append(h("span", {}, `${R2.length}${R2.length === L.length ? "" : ` of ${L.length}`} frame${L.length === 1 ? "" : "s"}`), h("span", {}, file ? `File: ${file}` : run ? "Recording" : "Stopped"));
      if (!cur) detail();
    };
    let pend = 0;
    const off = net?.on((t) => {
      if (t === "rx" || t === "tx") {
        if (!run || file || pend || dead) return;
        pend = setTimeout(() => {
          pend = 0;
          if (run && !file) draw();
        }, 180);
      }
    });
    el.append(h("div.pk", {}, h("div.nl-bar", { role: "toolbar", ariaLabel: "Capture" }, net ? sel : "", net ? runB : "", h("button.nl-b", { type: "button", onClick: () => {
      base = net?.no ?? 0;
      if (file) {
        file = null;
        drawSrc();
      }
      cur = null;
      t0 = null;
      L = [];
      draw();
      drawRun();
    } }, line("trash", 17), h("span", {}, "Clear")), h("button.nl-b", { type: "button", "data-a": "open", onClick: askOpen }, line("ul", 17), h("span", {}, "Open")), h("button.nl-b", { type: "button", "data-a": "save", onClick: save }, line("dl", 17), h("span", {}, "Save")), fi, h("datalist", { id: "pk-dl" }, EASY.map(([v, t]) => h("option", { value: v }, t)))), list2, det, foot));
    drawSrc();
    drawRun();
    if (ctx.args?.path) openFile(ctx.args.path);
    draw();
    if (ctx.args?.no) pick2(ctx.args.no);
    void hexdump;
    return { api: { pick: pick2, openFile, setF }, open: (a) => {
      if (a?.path) openFile(a.path);
      if (a?.no) {
        file = null;
        src = "*";
        base = 0;
        run = true;
        drawSrc();
        drawRun();
        ftext = fi.value = "";
        flt = () => true;
        draw();
        pick2(a.no);
      }
    }, close: () => {
      dead = true;
      off?.();
      clearTimeout(pend);
    } };
  }
};

// src/kits/net/ui-subnets.js
var n1 = (n) => n.toLocaleString("en-GB");
var pick = (L) => L[Math.floor(Math.random() * L.length)];
var rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
var b8 = (n) => n.toString(2).padStart(8, "0");
var KINDS = { bin: "Number to binary", dec: "Binary to number", mask: "Prefix to mask", len: "Mask to prefix", size: "How many fit?", need: "How large?", net: "Network address", bcast: "Broadcast address", first: "First address", last: "Last address", same: "Same network?", next: "Next network" };
var priv = () => ip(pick([`10.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(1, 254)}`, `172.${rnd(16, 31)}.${rnd(0, 255)}.${rnd(1, 254)}`, `192.168.${rnd(0, 255)}.${rnd(1, 254)}`]));
var how = (a, len) => {
  const o = Math.floor((len - 1) / 8), m = mask(len) >>> 24 - o * 8 & 255, size = 256 - m, v = a >>> 24 - o * 8 & 255, at = v - v % size;
  const nth = ["first", "second", "third", "fourth"][o];
  return `The mask is ${ips(mask(len))}. In the ${nth} number, the blocks have the size 256 - ${m} = ${size}. ${v} lies in the block that begins at ${at}${size < 256 ? ` and ends at ${at + size - 1}` : ""}.`;
};
function question(k, hard = false) {
  const a = priv();
  const len = hard ? rnd(17, 30) : rnd(25, 30), x = info({ ip: a, len }), t = `${ips(a)}/${len}`;
  switch (k) {
    case "bin": {
      const n = pick([rnd(1, 255), pick([128, 192, 224, 240, 248, 252, 10, 168, 172, 255])]);
      return { k, q: `Write ${n} as 8 bits`, a: [b8(n), n.toString(2)], show: b8(n), why: `${[7, 6, 5, 4, 3, 2, 1, 0].filter((i) => n >> i & 1).map((i) => 2 ** i).join(" + ")} = ${n}. The places are worth 128, 64, 32, 16, 8, 4, 2, 1.` };
    }
    case "dec": {
      const n = pick([rnd(1, 255), pick([128, 192, 224, 240, 248, 252])]);
      return { k, q: `Which number is ${b8(n)}?`, a: [String(n)], show: String(n), why: `${[7, 6, 5, 4, 3, 2, 1, 0].filter((i) => n >> i & 1).map((i) => 2 ** i).join(" + ")} = ${n}.` };
    }
    case "mask": {
      const l = hard ? rnd(9, 30) : rnd(24, 30);
      return { k, q: `Write /${l} as a mask`, a: [ips(mask(l))], show: ips(mask(l)), why: `${l} ones from the left: ${bin(mask(l)).match(/.{8}/g).join(".")}.` };
    }
    case "len": {
      const l = hard ? rnd(9, 30) : rnd(24, 30);
      return { k, q: `Which prefix is ${ips(mask(l))}?`, a: [`/${l}`, String(l)], show: `/${l}`, why: `Count the ones: ${bin(mask(l)).match(/.{8}/g).join(".")}.` };
    }
    case "size": {
      const l = hard ? rnd(20, 30) : rnd(24, 30);
      const n = 2 ** (32 - l) - 2;
      return { k, q: `How many devices fit into a /${l}?`, a: [String(n), n1(n)], show: String(n), why: `32 - ${l} = ${32 - l} bits for devices. 2 to the power of ${32 - l} is ${2 ** (32 - l)}, minus 2 for the network address and the broadcast.` };
    }
    case "need": {
      const w = hard ? rnd(3, 1e3) : rnd(3, 200), l = need(w);
      return { k, q: `What is the smallest network for ${w} devices?`, ph: "like /27", a: [`/${l}`, String(l)], show: `/${l}`, why: `A /${l + 1} has room for ${2 ** (31 - l) - 2}, which is too small. A /${l} has room for ${2 ** (32 - l) - 2}.` };
    }
    case "net":
      return { k, q: `In which network is ${t}?`, ph: "network address", a: [ips(x.net), x.text], show: ips(x.net), why: how(a, len) };
    case "bcast":
      return { k, q: `What is the broadcast address for ${t}?`, a: [ips(x.last)], show: ips(x.last), why: how(a, len) + " The last address of the block is the broadcast." };
    case "first":
      return { k, q: `What is the first address for a device in the network of ${t}?`, a: [ips(x.first)], show: ips(x.first), why: how(a, len) + " The first one is the network itself, so devices start one higher." };
    case "last":
      return { k, q: `What is the last address for a device in the network of ${t}?`, a: [ips(x.end)], show: ips(x.end), why: how(a, len) + " The last one is the broadcast, so devices end one lower." };
    case "next": {
      const n = x.last + 1;
      return { k, q: `Which network of the same size comes after ${x.text}?`, ph: "network address", a: [ips(n), `${ips(n)}/${len}`], show: `${ips(n)}/${len}`, why: `${how(x.net, len)} The next block begins directly after it.` };
    }
    default: {
      let b = x.net + rnd(1, x.size * 2 - 2) >>> 0;
      if (Math.random() < 0.5) b = (x.net - rnd(1, x.size) + 4294967296) % 4294967296;
      if (b === a) b = a === x.end ? a - 1 : a + 1;
      const y = within(b, a, len);
      return { k: "same", q: `Your address is ${t}. Is ${ips(b)} in the same network?`, yes: true, a: [y ? "yes" : "no"], show: y ? "yes" : "no", why: `${how(a, len)} ${ips(b)} is ${y ? "inside, so you talk to it directly" : "outside, so the packet goes to the gateway"}.` };
    }
  }
}
var ui_subnets_default = {
  title: "Subnet Bench",
  w: 900,
  h: 640,
  min: [340, 400],
  desc: "ip address binary mask cidr calculator split practice",
  create(el, ctx) {
    const S = ctx.state, cfg = ctx.machine.netsim?.cfg?.bench ?? {};
    const put = (k, v = true) => S?.set(k, v);
    const TAB = [["calc", "Address"], ["split", "Cut networks"], ["plan", "Plan"], ["drill", "Practice"]].filter(([k]) => cfg.tabs ? cfg.tabs.includes(k) : k !== "plan" || cfg.plan);
    let tab = TAB[0][0];
    const tabs = h("div.apptabs", { role: "tablist" }), body = h("div.sb");
    const api = {};
    const show3 = (k) => {
      tab = k;
      put("sub.tab", k);
      clear(tabs).append(...TAB.map(([q, t]) => h("button", { type: "button", role: "tab", ariaSelected: String(q === tab), class: q === tab ? "on" : "", "data-tab": q, onClick: () => show3(q) }, t)));
      clear(body).append(...VIEW[k]());
    };
    let A = cidr(cfg.ip ?? "10.20.4.77/24"), other = "";
    const calc2 = () => {
      const bits = h("div.sb-bits", { role: "group", ariaLabel: "The 32 bits of the address" }), res = h("div.sb-res"), er = h("small.nf-e", { role: "alert" });
      const inp = h("input", { spellcheck: false, ariaLabel: "IP address", value: ips(A.ip), "data-focus": "", onKeydown: (e) => e.stopPropagation(), onInput: () => {
        const c = cidr(inp.value);
        const ok = c && (c.bare || c.len >= 0);
        er.textContent = ok ? "" : "Four numbers from 0 to 255 with dots between them.";
        if (!ok) return;
        A = { ip: c.ip, len: c.bare ? A.len : c.len };
        draw(true);
      } });
      const sl = h("input", { type: "range", min: 0, max: 32, value: A.len, ariaLabel: "Prefix", onInput: () => {
        A.len = +sl.value;
        draw();
      } }), ml = h("input.sb-ml", { spellcheck: false, ariaLabel: "Mask", onKeydown: (e) => e.stopPropagation(), onChange: () => {
        const l = maskLen(ml.value.trim()) ?? (/^\/?\d+$/.test(ml.value.trim()) ? +ml.value.replace("/", "") : null);
        if (l == null || l > 32) {
          ml.classList.add("bad");
          return;
        }
        A.len = l;
        draw();
      } });
      const o = h("input", { spellcheck: false, placeholder: "10.20.4.130", ariaLabel: "Another address", value: other, onKeydown: (e) => e.stopPropagation(), onInput: () => {
        other = o.value.trim();
        cmp();
      } }), oc = h("p.sb-cmp", { role: "status" });
      const cmp = () => {
        const b = ip(other);
        if (b == null) {
          oc.textContent = other ? "That is not a complete address yet." : "";
          oc.className = "sb-cmp dim";
          return;
        }
        const y = within(b, A.ip, A.len);
        oc.className = "sb-cmp " + (y ? "okc" : "badc");
        oc.textContent = y ? "Same network. The two computers talk to each other directly." : "Another network. The packet has to go to the default gateway.";
        put("sub.same", y ? "yes" : "no");
        put("sub.pair", `${ips(A.ip)}/${A.len} ${ips(b)}`);
      };
      const draw = (typed) => {
        const x = info(A), B = bin(A.ip);
        if (!typed) inp.value = ips(A.ip);
        sl.value = A.len;
        ml.value = ips(x.mask);
        ml.classList.remove("bad");
        clear(bits).append(...[0, 1, 2, 3].map((q) => h("div.sb-o", {}, h("b", {}, A.ip >>> 24 - q * 8 & 255), h("div", {}, Array.from({ length: 8 }, (_, i) => {
          const k = q * 8 + i;
          return h("button.sb-b", { type: "button", role: "switch", ariaChecked: String(B[k] === "1"), ariaLabel: `Bit ${k + 1}, worth ${2 ** (7 - i)}, ${k < A.len ? "network" : "device"}`, class: `${k < A.len ? "n" : "h"}${B[k] === "1" ? " on" : ""}`, onClick: () => {
            A.ip = (A.ip ^ 1 << 31 - k) >>> 0;
            put("sub.flip");
            play("tick");
            draw();
            bits.querySelectorAll(".sb-b")[k].focus();
          } }, h("small", {}, 2 ** (7 - i)), B[k]);
        })), h("small", {}, `mask ${x.mask >>> 24 - q * 8 & 255}`))));
        const sp = kind(A.ip);
        clear(res).append(...[["Network", x.text, "All device bits are 0"], ["First device", ips(x.first), ""], ["Last device", ips(x.end), ""], ["Broadcast", x.bcast != null ? ips(x.bcast) : "none", "All device bits are 1"], ["Devices", n1(x.hosts), x.len >= 31 ? "" : `2 to the power of ${32 - x.len}, minus 2`], ["Kind", sp ? sp[3].split(":")[0] : "Public", sp ? `${sp[3].split(": ")[1] ?? ""} (${sp[0]}/${sp[1]})` : `Valid on the internet. Old class ${cls(A.ip)}`]].map(([a, b, c]) => h("div", {}, h("small", {}, a), h("b", {}, b), h("span", {}, c))));
        lab.textContent = `/${A.len}`;
        txt.textContent = `${A.len} bits for the network, ${32 - A.len} for the devices`;
        put("sub.ip", `${ips(A.ip)}/${A.len}`);
        put("sub.len", A.len);
        put("sub.net", x.text);
        cmp();
      };
      const lab = h("b.sb-len"), txt = h("span.dim");
      api.setIp = (t) => {
        const c = cidr(t);
        if (c) {
          A = { ip: c.ip, len: c.bare ? A.len : c.len };
          draw();
        }
      };
      api.compare = (t) => {
        o.value = other = t;
        cmp();
      };
      const out = [h("div.sb-top", {}, h("label.nf", {}, h("span", {}, "IP address"), inp, er), h("label.nf.sb-pl", {}, h("span", {}, "Prefix ", lab, " ", txt), sl), h("label.nf", {}, h("span", {}, "The same as a mask"), ml)), bits, h("p.sb-key", {}, h("i.n"), "network part", h("i.h"), "device part", h("span.dim", {}, "Click a bit to change it.")), res, h("div.sb-two", {}, h("label.nf", {}, h("span", {}, "Is another address in the same network?"), o), oc)];
      draw();
      return out;
    };
    let base = cidr(cfg.base ?? "10.20.4.0/24"), blocks = [{ net: netOf(base.ip, base.len), len: base.len }], cur = 0;
    const TN = ["t0", "t1", "t2", "t3", "t4", "t5"];
    const bar = (B, from, size, o = {}) => h("div.sb-bar", { role: "group", ariaLabel: "The address space" }, B.map((b, i) => {
      const w = 2 ** (32 - b.len) / size * 100;
      return h(o.click ? "button" : "div", { ...o.click ? { type: "button" } : {}, class: `sb-bk ${b.tone ?? TN[i % 6]}${o.on === i ? " on" : ""}${b.bad ? " bad" : ""}`, style: { left: `${(b.net - from) / size * 100}%`, width: `${w}%` }, title: `${ips(b.net)}/${b.len}${b.name ? " " + b.name : ""}`, ariaLabel: `${ips(b.net)}/${b.len}`, onClick: () => o.click?.(i) }, h("b", {}, w > 9 ? b.name ?? `/${b.len}` : ""), h("small", {}, w > 16 ? ips(b.net) : ""));
    }));
    const splitV = () => {
      const wrap2 = h("div.sb-sp");
      const say = () => {
        put("split.list", blocks.map((b) => b.len).join());
        put("split.count", blocks.length);
      };
      const draw = () => {
        const size = 2 ** (32 - base.len);
        const c = blocks[cur];
        const mate = c && blocks.findIndex((b) => b !== c && b.len === c.len && netOf(b.net, c.len - 1) === netOf(c.net, c.len - 1) && c.len > base.len);
        clear(wrap2).append(bar(blocks, netOf(base.ip, base.len), size, { on: cur, click: (i) => {
          cur = i;
          draw();
        } }), h("div.sb-acts", {}, h("button.btn.sm.pri", { type: "button", "data-a": "cut", disabled: !c || c.len >= 30, onClick: () => {
          const l = c.len + 1;
          blocks.splice(cur, 1, { net: c.net, len: l }, { net: c.net + 2 ** (32 - l), len: l });
          play("tick");
          put("split.cut");
          say();
          draw();
        } }, c ? `Cut ${ips(c.net)}/${c.len} in half` : "Cut in half"), h("button.btn.sm", { type: "button", "data-a": "join", disabled: !(mate >= 0), onClick: () => {
          const a = Math.min(cur, mate);
          blocks.splice(a, 2, { net: Math.min(c.net, blocks[mate].net), len: c.len - 1 });
          cur = a;
          play("snap");
          say();
          draw();
        } }, "Join with its other half"), h("button.btn.sm.ghost", { type: "button", onClick: () => {
          blocks = [{ net: netOf(base.ip, base.len), len: base.len }];
          cur = 0;
          say();
          draw();
        } }, "Start again")), h("div.nl-t.sb-t", {}, h("table", {}, h("thead", {}, h("tr", {}, ["Network", "Mask", "First", "Last", "Broadcast", "Devices"].map((t) => h("th", {}, t)))), h("tbody", {}, blocks.map((b, i) => {
          const x = info({ ip: b.net, len: b.len });
          return h("tr", { class: i === cur ? "on" : "", tabIndex: 0, onClick: () => {
            cur = i;
            draw();
          }, onKeydown: (e) => {
            if (e.key === "Enter") {
              cur = i;
              draw();
            }
          } }, h("td", {}, h("i.sb-dot", { class: TN[i % 6] }), x.text), h("td", {}, ips(x.mask)), h("td", {}, ips(x.first)), h("td", {}, ips(x.end)), h("td", {}, x.bcast != null ? ips(x.bcast) : "-"), h("td", {}, n1(x.hosts)));
        })))));
      };
      api.cut = (i) => {
        cur = i;
        draw();
        wrap2.querySelector("[data-a=cut]").click();
      };
      api.join = (i) => {
        cur = i;
        draw();
        wrap2.querySelector("[data-a=join]").click();
      };
      const er = h("small.nf-e", { role: "alert" }), inp = h("input", { value: `${ips(base.ip)}/${base.len}`, spellcheck: false, ariaLabel: "Network to cut", onKeydown: (e) => e.stopPropagation(), onChange: () => {
        const c = cidr(inp.value);
        if (!c || c.bare || c.len > 30 || c.len < 8) {
          er.textContent = "Write a network from /8 to /30, for example 10.20.4.0/24.";
          return;
        }
        er.textContent = "";
        base = { ip: netOf(c.ip, c.len), len: c.len };
        inp.value = `${ips(base.ip)}/${base.len}`;
        blocks = [{ net: base.ip, len: base.len }];
        cur = 0;
        say();
        draw();
      } });
      draw();
      say();
      return [h("div.sb-top.one", {}, h("label.nf", {}, h("span", {}, "Network to cut"), inp, er), h("p.dim", {}, "Every cut takes one bit from the devices and gives it to the network. Two halves, each half as large.")), wrap2];
    };
    const vals = {};
    const planV = () => {
      const C2 = cfg.plan, B = cidr(C2.base), from = netOf(B.ip, B.len), size = 2 ** (32 - B.len);
      const map = h("div"), sum2 = h("p.sb-sum", { role: "status" });
      const rows = C2.needs.map((w) => {
        const st = h("span.sb-st"), i = h("input", { value: vals[w.id] ?? "", placeholder: "network/prefix", spellcheck: false, ariaLabel: `Network for ${w.name}`, "data-id": w.id, onKeydown: (e) => e.stopPropagation(), onInput: () => {
          vals[w.id] = i.value.trim();
          draw();
        } });
        return { w, i, st, el: h("div.sb-pr", {}, h("b", {}, w.name), h("span.dim", {}, w.hosts === 2 ? "2 routers" : `${w.hosts} devices`), i, st) };
      });
      const draw = () => {
        const G = [];
        let ok = 0;
        for (const [k, r] of rows.entries()) {
          const t = vals[r.w.id] ?? "", c = cidr(t);
          let e = null;
          if (!t) e = "";
          else if (!c || c.bare) e = "Write it like 10.20.8.0/25";
          else {
            const x = info(c);
            if (!within(c.ip, B.ip, B.len) || c.len < B.len) e = `Not inside ${C2.base}`;
            else if (x.net !== c.ip) e = `Networks of this size begin at multiples of ${x.size < 256 ? x.size : x.size / 256 + " in the third number"}. Did you mean ${x.text}?`;
            else if (x.hosts < r.w.hosts) e = `Too small: only ${x.hosts} fit`;
            else {
              const hit = G.find((g) => netOf(g.net, Math.min(g.len, c.len)) === netOf(c.ip, Math.min(g.len, c.len)));
              G.push({ net: c.ip, len: c.len, name: r.w.name, tone: TN[k % 6], bad: !!hit });
              if (hit) e = `Overlaps with ${hit.name}`;
              else if (C2.tight && c.len < need(r.w.hosts)) e = `Works, but a /${need(r.w.hosts)} is enough`;
            }
          }
          r.st.textContent = e === null ? "fits" : e;
          r.st.className = "sb-st " + (e === null ? "okc" : e ? "badc" : "");
          r.i.classList.toggle("bad", !!e);
          if (e === null) ok++;
        }
        clear(map).append(bar(G, from, size));
        const used = G.reduce((a, g) => a + 2 ** (32 - g.len), 0);
        sum2.textContent = `${ok} of ${rows.length} networks fit. ${n1(Math.max(0, size - used))} of ${n1(size)} addresses are still free.`;
        put("plan.used", used);
        put("plan.fit", ok);
        if (ok === rows.length) {
          if (!S?.kv["plan.ok"]) play("good");
          put("plan.ok");
        }
      };
      api.plan = (o) => {
        for (const r of rows) if (o[r.w.id]) {
          r.i.value = vals[r.w.id] = o[r.w.id];
        }
        draw();
      };
      draw();
      return [h("div.sb-ph", {}, h("h2", {}, C2.title ?? "Your plan"), h("p", {}, C2.text ?? `Divide ${C2.base}. Every room gets its own network.`)), map, h("div.sb-pl2", {}, rows.map((r) => r.el)), sum2];
    };
    let Q = null, right = 0, streak = 0, best2 = 0, done = false, hard = false;
    const K2 = cfg.kinds ?? Object.keys(KINDS);
    let only = "";
    const per = {};
    const drillV = () => {
      const box = h("div.sb-q"), stat = h("div.sb-stat");
      const next = () => {
        const L = only ? [only] : K2;
        let k = pick(L);
        if (!only && L.length > 1) for (let i = 0; i < 6 && ((per[k] ?? 0) > Math.min(...L.map((x) => per[x] ?? 0)) || k === Q?.k); i++) k = pick(L);
        Q = question(k, hard);
        done = false;
        draw();
      };
      const check = (v) => {
        if (done) return;
        const t = v.trim().toLowerCase().replace(/\s+/g, "");
        if (!t) return;
        const ok = Q.a.some((a) => a.toLowerCase().replace(/\s+/g, "") === t);
        if (ok) {
          right++;
          streak++;
          best2 = Math.max(best2, streak);
          per[Q.k] = (per[Q.k] ?? 0) + 1;
          play("good");
          put("drill.right", right);
          put("drill." + Q.k, per[Q.k]);
        } else {
          streak = 0;
          play("bad");
          put("drill.wrong");
        }
        put("drill.streak", streak);
        put("drill.best", best2);
        done = true;
        draw(ok, v);
      };
      api.q = () => Q;
      api.solve = () => {
        check(Q.a[0]);
      };
      api.next = next;
      api.kind = (k) => {
        only = k;
        next();
      };
      const draw = (ok, v) => {
        const i = h("input", { spellcheck: false, autocapitalize: "off", autocomplete: "off", inputMode: "text", placeholder: Q.ph ?? "", ariaLabel: "Your answer", value: v ?? "", disabled: done, onKeydown: (e) => {
          e.stopPropagation();
        } });
        clear(stat).append(h("span", {}, "Right ", h("b", {}, right)), h("span", {}, "In a row ", h("b", {}, streak)), h("span", {}, "Best ", h("b", {}, best2)));
        clear(box).append(h("small", {}, KINDS[Q.k]), h("h2", {}, Q.q), Q.yes && !done ? h("div.sb-yn", {}, ["yes", "no"].map((t) => h("button.btn", { type: "button", onClick: () => check(t) }, t === "yes" ? "Yes, same network" : "No, another one"))) : !done ? h("form.sb-f", { onSubmit: (e) => {
          e.preventDefault();
          check(i.value);
        } }, i, h("button.btn.pri", { type: "submit" }, "Check")) : h("p.sb-v", { class: ok ? "okc" : "badc" }, line(ok ? "check" : "close", 20), ok ? `Right: ${Q.show}` : `You wrote ${v}. It is ${Q.show}.`), done && h("p.sb-why", {}, Q.why), done && h("button.btn.pri", { type: "button", "data-a": "next", onClick: next }, "Next question"));
        if (done) {
          const b = box.querySelector("[data-a=next]");
          b.focus({ preventScroll: true });
          anim(box, [{ transform: ok ? "scale(1.015)" : "translateX(6px)" }, { transform: "none" }], { duration: 180 });
        } else if (!Q.yes) i.focus({ preventScroll: true });
      };
      if (!Q) {
        Q = question(pick(K2), hard);
      }
      const out = [h("div.sb-dt", {}, h("select.nl-sel", { ariaLabel: "Kind of question", onChange: (e) => {
        only = e.target.value;
        next();
      } }, h("option", { value: "" }, "A bit of everything"), K2.map((k) => h("option", { value: k, selected: only === k }, KINDS[k]))), h("label.nl-ck", {}, h("input", { type: "checkbox", checked: hard, onChange: (e) => {
        hard = e.target.checked;
        next();
      } }), " Larger networks, too (up to /17)"), stat), box];
      draw();
      return out;
    };
    const VIEW = { calc: calc2, split: splitV, plan: planV, drill: drillV };
    api.show = show3;
    el.append(tabs, body);
    show3(tab);
    return { api, open: (a) => {
      if (a?.tab && VIEW[a.tab]) show3(a.tab);
    } };
  }
};

// src/kits/net/ui-air.js
var HUE = ["a0", "a1", "a2", "a3", "a4", "a5"];
var word = (d) => d >= -55 ? "excellent" : d >= -67 ? "good" : d >= -75 ? "weak" : "very weak";
var ui_air_default = {
  title: "Wi-Fi Analyser",
  w: 820,
  h: 600,
  min: [340, 380],
  desc: "wireless channels signal networks access points",
  create(el, ctx) {
    const net = ctx.machine.netsim, S = ctx.state;
    const W = net ? net.hosts().filter((n) => [...n.ifs.values()].some((i) => i.medium === "wifi")) : [];
    let at = W.includes(ctx.machine.netme) ? ctx.machine.netme.name : W[0]?.name, band = 2.4, cur = null, dead = false;
    if (!at) {
      el.append(h("p.dim", { style: { padding: "20px" } }, "No device here has a Wi-Fi card."));
      return {};
    }
    const graph = h("div.ai-g"), list2 = h("div.ai-l"), info2 = h("div.ai-i", { role: "status" });
    const who = h("select.nl-sel", { ariaLabel: "Measure at the place of", onChange: (e) => {
      at = e.target.value;
      S?.set("air.at", at);
      draw();
    } }, W.map((n) => h("option", { value: n.name, selected: n.name === at }, `at ${n.name}`)));
    const seg = h("div.seg", { role: "group", ariaLabel: "Band" });
    const draw = () => {
      if (dead) return;
      const n = net.node(at);
      if (!n) return;
      const A = net.scan(n), L = A.filter((x) => x.s.band === band);
      clear(seg).append(...[2.4, 5].map((b) => h("button", { type: "button", class: b === band ? "on" : "", onClick: () => {
        band = b;
        S?.set("air.band", b);
        draw();
      } }, `${b} GHz (${A.filter((x) => x.s.band === b).length})`)));
      const CH = band === 5 ? [36, 40, 44, 48, 52, 56, 60, 64, 100, 104, 108, 112, 116, 132, 136, 140, 149, 153, 157, 161, 165] : Array.from({ length: 13 }, (_, i) => i + 1);
      const X0 = 40, WW = 700, H = 250, y = (d) => 16 + (-20 - d) / 75 * (H - 50);
      const xi = band === 5 ? (c2) => {
        let k = CH.findIndex((q) => q >= c2);
        if (k < 0) k = CH.length - 1;
        const p = CH[k - 1] ?? CH[k] - 4;
        return X0 + 24 + (CH[k] === c2 ? k : k - 1 + (c2 - p) / (CH[k] - p)) * ((WW - 70) / (CH.length - 1));
      } : (c2) => X0 + 48 + (c2 - 1) / 12 * (WW - 130);
      const per = band === 5 ? (WW - 70) / (CH.length - 1) / 4 : (WW - 130) / 12;
      const g = s("svg", { viewBox: `0 0 ${WW} ${H}`, class: "ai-svg", role: "img", "aria-label": `Networks on ${band} GHz` });
      for (const d of [-30, -50, -67, -80]) g.append(s("path", { d: `M${X0} ${y(d)}H${WW - 6}`, class: d === -67 ? "ai-ok" : "ai-gr" }), s("text", { x: X0 - 5, y: y(d) + 4, class: "ai-y" }, d));
      for (const c2 of CH) g.append(s("text", { x: xi(c2), y: H - 14, class: "ai-x" + ([1, 6, 11].includes(c2) && band === 2.4 ? " m" : "") }, c2));
      [...L].reverse().forEach((x) => {
        const k = A.indexOf(x) % 6;
        const c2 = xi(x.s.chan), w = x.s.width / 2 / 5 * per + (band === 5 ? 6 : 6), t2 = y(x.dbm), b = y(-95);
        const on2 = cur === x.s.bssid;
        g.append(s("path", { d: `M${c2 - w} ${b}C${c2 - w * 0.86} ${t2 + 4} ${c2 - w * 0.7} ${t2} ${c2 - w * 0.5} ${t2}H${c2 + w * 0.5}C${c2 + w * 0.7} ${t2} ${c2 + w * 0.86} ${t2 + 4} ${c2 + w} ${b}Z`, class: `ai-c ${HUE[k]}${on2 ? " on" : ""}`, onClick: () => {
          pick2(x);
        } }), s("text", { x: c2, y: t2 - 6, class: `ai-t ${HUE[k]}` }, x.s.hidden ? "(hidden)" : x.s.ssid));
      });
      clear(graph).append(g);
      const on = [...n.ifs.values()].find((i) => i.medium === "wifi")?.wifi?.on;
      clear(list2).append(h("table", {}, h("thead", {}, h("tr", {}, ["", "Name (SSID)", "Channel", "Signal", "Security", "From"].map((t2) => h("th", {}, t2)))), h("tbody", {}, A.map((x, k) => h("tr", { class: cur === x.s.bssid ? "on" : "", tabIndex: 0, onClick: () => pick2(x), onKeydown: (e) => {
        if (e.key === "Enter") pick2(x);
      } }, h("td", {}, h("i.ai-d", { class: HUE[k % 6] })), h("td", {}, x.s.hidden ? h("i", {}, "hidden") : x.s.ssid, on?.bssid === x.s.bssid && h("b.okc", {}, " connected")), h("td", {}, `${x.s.chan}`), h("td", {}, `${x.dbm} dBm`), h("td", { class: ["open", "wep", "wpa"].includes(x.s.sec) ? "badc" : "" }, ["open", "owe"].includes(x.s.sec) ? line("wifi", 14) : line("lock", 14), " ", WSEC[x.s.sec]), h("td.ai-m", {}, x.s.bssid))))));
      const c = A.find((x) => x.s.bssid === cur);
      clear(info2).append(...c ? card(c) : [h("p.dim", {}, A.length ? "Choose a network for details. The dashed line is -67 dBm: above it, the connection is good." : "No network reaches this place.")]);
      S?.set("air.seen");
    };
    const card = (x) => {
      const R2 = net.rivals(x.ap, x.s);
      const rate = Math.max(1, Math.round(wifiRate(x.dbm, x.s.width) * net.share(x)));
      return [h("b", {}, x.s.hidden ? "Hidden network" : x.s.ssid), h("dl", {}, h("dt", {}, "Signal"), h("dd", {}, `${x.dbm} dBm, ${word(x.dbm)}`), h("dt", {}, "Channel"), h("dd", {}, `${x.s.chan}, ${x.s.width} MHz wide`), h("dt", {}, "Possible speed here"), h("dd", {}, `about ${rate} Mbit/s`), h("dt", {}, "Shares the air with"), h("dd", { class: R2.length ? "badc" : "" }, R2.length ? R2.map((r) => `${r.s.ssid} (channel ${r.s.chan}${overlap(r.s, x.s) < 1 ? ", overlapping" : ", same channel"})`).join(", ") : "nobody"), h("dt", {}, "WPS"), h("dd", { class: x.s.wps ? "badc" : "" }, x.s.wps ? "on" : "off"))];
    };
    const pick2 = (x) => {
      cur = x.s.bssid;
      S?.set("air.net", x.s.ssid);
      S?.set("air.bssid", x.s.bssid);
      draw();
    };
    let t = 0;
    const off = net.on((k) => {
      if (k !== "change" || t || dead) return;
      t = setTimeout(() => {
        t = 0;
        draw();
      }, 200);
    });
    el.append(h("div.ai", {}, h("div.nl-bar", {}, who, seg, h("span.dim.ai-b", {}, "Signal strength in dBm. Closer to 0 is stronger.")), graph, h("div.ai-w", {}, list2, info2)));
    draw();
    return { api: { pick: (b) => {
      const x = net.scan(net.node(at)).find((q) => q.s.bssid === b || q.s.ssid === b);
      if (x) pick2(x);
    } }, close: () => {
      dead = true;
      off();
      clearTimeout(t);
    } };
  }
};

// src/kits/net/ui-css.js
var css = String.raw`
.app-netterm{background:#0c1211}
.app-netlab,.app-packets,.app-subnets,.app-air{--p-arp:#b86f00;--p-icmp:#0b8a5b;--p-tcp:#2f6fdb;--p-http:#0f7fa8;--p-udp:#6d5bd0;--p-dns:#a13fb8;--p-dhcp:#c23a77;--p-icmp6:#0f8a8a;--p-other:#5d6b68;--v1:#2f8fe0;--v2:#e08a1e;--v3:#a45be0;--v4:#d6466b;--v5:#1d9e8f;--v6:#8a9a1e}
.np{display:inline-block;padding:1px 6px;border-radius:5px;background:var(--pc,var(--p-other));color:#fff;font:600 11px/1.5 var(--body);white-space:nowrap}.np-arp{--pc:var(--p-arp)}.np-icmp{--pc:var(--p-icmp)}.np-tcp{--pc:var(--p-tcp)}.np-http{--pc:var(--p-http)}.np-udp{--pc:var(--p-udp)}.np-dns{--pc:var(--p-dns)}.np-dhcp{--pc:var(--p-dhcp)}.np-icmp6{--pc:var(--p-icmp6)}.np-other{--pc:var(--p-other)}
.nl-bar{display:flex;align-items:center;gap:4px;padding:6px 8px;border-bottom:1px solid var(--line);background:var(--bg2);flex:none;overflow-x:auto;scrollbar-width:none}.nl-bar::-webkit-scrollbar{display:none}.nl-gap{width:1px;height:20px;background:var(--line);margin:0 4px;flex:none}
.nl-b{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:4px 10px;border-radius:7px;font-size:13px;font-weight:600;color:var(--mut);white-space:nowrap;flex:none}.nl-b:hover{background:var(--bg3);color:var(--ink)}.nl-b.on{background:var(--sel);color:var(--acc)}
.nl-sel{min-height:32px;padding:3px 8px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--ink);font-size:13px;max-width:210px;flex:none}
.nl-m{flex:1;min-height:0;display:grid;grid-template-columns:auto minmax(0,1fr) 340px}.nl-pal{grid-column:1;width:84px;overflow:auto;border-right:1px solid var(--line);padding:6px 5px;display:flex;flex-direction:column;gap:2px;scrollbar-width:thin}.nl-tile{display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px;border-radius:8px;font-size:11.5px;color:var(--mut);cursor:grab;touch-action:pan-y;text-align:center;flex:none}.nl-tile:hover{background:var(--bg3);color:var(--ink)}
.nl-stage{grid-column:2;position:relative;min-width:0;min-height:0;overflow:hidden;background:radial-gradient(circle,color-mix(in srgb,var(--mut) 30%,transparent) 1px,transparent 1.200px) 0 0/22px 22px,var(--bg)}.nl-svg{position:absolute;inset:0;width:100%;height:100%;touch-action:none;user-select:none;-webkit-user-select:none;display:block}.nl-svg[data-tool=cable],.nl-svg[data-tool=ping]{cursor:crosshair}
.nl-side{grid-column:3;border-left:1px solid var(--line);display:flex;flex-direction:column;min-height:0;min-width:0;background:var(--bg)}.nl-pb{flex:1;overflow:auto;padding:12px 14px 20px;font-size:13.5px;line-height:1.45;scrollbar-width:thin;user-select:text;-webkit-user-select:text}.nl-tabs button{min-height:36px}
.nd{outline:0;cursor:grab}.nd.drag{cursor:grabbing}.nd-hit{fill:transparent}.nd:hover .nd-hit{fill:color-mix(in srgb,var(--ink) 5%,transparent)}.nd.sel .nd-hit,.nd.src .nd-hit{fill:var(--sel);stroke:var(--acc);stroke-width:1.500}.nd:focus-visible .nd-hit{stroke:var(--acc);stroke-width:2.500}.nd.off .dev-art{opacity:.35}
.dev-art,.nd-svg{--db:#3d5560;--dbs:#8fb0bb;--dc:#0f2027}.desk.ws .dev-art,.desk.ws .nd-svg{--db:#dbe6ea;--dbs:#4b6672;--dc:#22343c}
.db,.db2{fill:var(--db);stroke:var(--dbs);stroke-width:1.600;stroke-linejoin:round}.db2{fill:color-mix(in srgb,var(--db) 80%,#fff)}.desk.linux .db2{fill:#4f6b77}.dc{fill:var(--dc)}.da{fill:none;stroke:var(--dbs);stroke-width:2.400;stroke-linecap:round}.dt{fill:none;stroke:#4fdc8c;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.dd{fill:#36d67c}.dl,.dl2{stroke:#5f7f8a;stroke-width:1.500;fill:none}.dl2{fill:#6fb6d8;stroke:none}.de{fill:none;stroke:#3fa9e0;stroke-width:2.200;stroke-linecap:round}.dp{fill:#f3f6f6;stroke:#8fa4ac;stroke-width:1.200}.dg{stroke:#9fb0b6;stroke-width:1.500}.dr{fill:none;stroke:#ff9d5c;stroke-width:1.800;stroke-linecap:round;stroke-linejoin:round}.desk.ws .dr{stroke:#c2500f}.dw{fill:#a8442f;stroke:#6d2414;stroke-width:1.500}.dw2{fill:none;stroke:#e5a48f;stroke-width:1.300}.dcl{fill:#2c6b93;stroke:#8cc6e8;stroke-width:1.600}.desk.ws .dcl{fill:#cfe6f3;stroke:#2c6b93}.dcg{fill:none;stroke:#cfeaf8;stroke-width:1.300}.desk.ws .dcg{stroke:#2c6b93}
.dport{fill:var(--dc);stroke:var(--dbs);stroke-width:.600}.dport[data-s=up]{fill:#2fd077}.dport[data-s=bad]{fill:#ef5a4a}.dport[data-s=wait]{fill:#f5b02e}.dport[data-s=""]{fill:var(--dc)}
.nd-lab rect{fill:color-mix(in srgb,var(--bg) 84%,transparent)}.nd-lab text,.nd-me,.pt text,.wr-t,.rad-t{text-anchor:middle;fill:var(--ink);font-family:var(--body)}.nd-n{font-size:13px;font-weight:650}.nd-a{font:500 10.5px var(--mono)!important;fill:var(--mut)!important}.nd-me{font-size:11px;font-weight:700;fill:var(--acc)}.nd-bad circle{fill:var(--bad)}.nd-bad text{fill:#fff;font:800 12px var(--body);text-anchor:middle}
.wr{outline:0;cursor:pointer}.wr.air{cursor:default}.wr-hit{stroke:transparent;stroke-width:18;fill:none}.wr-l{fill:none;stroke:#7d9490;stroke-width:3;stroke-linecap:round}.wr.c5 .wr-l{stroke:#9aa3a8}.wr.c5e .wr-l{stroke:#4f8fe0}.wr.c6 .wr-l{stroke:#5aa886}.wr.c6a .wr-l{stroke:#9d7be0}.wr.cf .wr-l{stroke:#f0a13c}.wr.v1 .wr-l{stroke:var(--v1)}.wr.v2 .wr-l{stroke:var(--v2)}.wr.v3 .wr-l{stroke:var(--v3)}.wr.v4 .wr-l{stroke:var(--v4)}.wr.v5 .wr-l{stroke:var(--v5)}.wr.v6 .wr-l{stroke:var(--v6)}.wr.trunk .wr-l{stroke-width:6;stroke:color-mix(in srgb,var(--ink) 45%,var(--bg))}.wr.down .wr-l{stroke:var(--bad);stroke-dasharray:7 6;stroke-width:2.200}.wr.wait .wr-l{stroke:var(--warn);stroke-dasharray:10 5}.wr.noisy .wr-l{stroke:var(--warn)}.wr.air .wr-l{stroke:var(--blue);stroke-width:2;stroke-dasharray:2 7}.wr:hover .wr-hit,.wr:focus-visible .wr-hit{stroke:color-mix(in srgb,var(--ink) 9%,transparent)}.wr.sel .wr-hit{stroke:var(--sel)}.wr.sel .wr-l{stroke-width:4.500}.wr-x{stroke:var(--bad);stroke-width:3.500;stroke-linecap:round}.wr-t{font-size:10px;fill:var(--mut)}
.led{stroke:var(--bg);stroke-width:1.500}.led.up{fill:#2fd077;background:#2fd077}.led.bad{fill:#ef5a4a;background:#ef5a4a}.led.wait{fill:#f5b02e;background:#f5b02e}.pt rect{fill:var(--bg2);stroke:var(--line)}.pt text{font:600 10px var(--mono);fill:var(--mut)}
.nl-rub{fill:none;stroke:var(--acc);stroke-width:3;stroke-dasharray:6 6;pointer-events:none}.zone rect{fill:color-mix(in srgb,var(--zc) 10%,transparent);stroke:color-mix(in srgb,var(--zc) 45%,transparent);stroke-dasharray:4 4}.zone text{font:600 12.5px var(--body);fill:color-mix(in srgb,var(--zc) 70%,var(--ink))}.z0{--zc:var(--v1)}.z1{--zc:var(--v2)}.z2{--zc:var(--v3)}.z3{--zc:var(--v5)}
.rad{fill:color-mix(in srgb,var(--blue) 5%,transparent);stroke:var(--blue);stroke-width:1.200;stroke-dasharray:3 5;pointer-events:none}.rad.good{fill:color-mix(in srgb,var(--blue) 12%,transparent);stroke-dasharray:none}.rad.b5{stroke:var(--v3);fill:color-mix(in srgb,var(--v3) 7%,transparent)}.rad-t{font-size:11px;font-weight:600;fill:var(--blue)}
.fl{cursor:pointer}.fl-hit{fill:transparent}.fl-b{fill:var(--pc,var(--p-other));stroke:#fff;stroke-width:1.200}.fl-e{fill:none;stroke:#fff;stroke-width:1.200;stroke-linejoin:round}.fl text{fill:#fff;font:700 10.5px var(--body);text-anchor:middle}.fl-x{stroke:var(--bad);stroke-width:4;stroke-linecap:round;fill:none}
.nl-bubs{position:absolute;inset:0;pointer-events:none;overflow:hidden}.nl-bub{position:absolute;left:0;top:0;max-width:220px;padding:6px 9px;border-radius:9px;background:var(--ink);color:var(--bg);font-size:12px;line-height:1.35;box-shadow:0 6px 18px -8px rgba(0,0,0,.6);border-left:4px solid transparent}.nl-bub.bad{border-color:var(--bad)}.nl-bub.good,.nl-bub.learn{border-color:var(--good)}.nl-bub.arp,.nl-bub.warn{border-color:var(--warn)}
.nl-hint{position:absolute;left:10px;right:10px;bottom:10px;margin:0 auto;width:fit-content;max-width:calc(100% - 20px);padding:7px 13px;border-radius:9px;background:var(--bg2);border:1px solid var(--line);font-size:13px;opacity:0;transform:translateY(6px);transition:opacity .15s,transform .15s;pointer-events:none}.nl-hint.on{opacity:1;transform:none}.nl-hint.bad{border-color:var(--bad);color:var(--bad)}.nl-ghost{position:fixed;left:0;top:0;z-index:9999;pointer-events:none}
.nl-hd{display:flex;gap:12px;align-items:center;margin-bottom:10px}.nl-hd h2{font-size:17px;overflow-wrap:anywhere;line-height:1.3}.nl-hd p{color:var(--mut);margin:3px 0 0!important}.nl-act{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}.nl-s{border-top:1px solid var(--line)}.nl-s summary{display:flex;justify-content:space-between;align-items:center;min-height:36px;font-weight:600;cursor:pointer;list-style:none;color:var(--ink)}.nl-s summary::-webkit-details-marker{display:none}.nl-s summary .i{color:var(--mut);transition:transform .15s}.nl-s[open] summary .i{transform:rotate(180deg)}.nl-s[open]{padding-bottom:12px}
.nl-if+.nl-if{border-top:1px dashed var(--line);margin-top:9px;padding-top:9px}.nl-ih{display:flex;gap:8px;align-items:baseline;margin-bottom:3px}.nl-mac{font-size:12.5px;color:var(--mut);overflow-wrap:anywhere}.nl-mac code{font-size:12px;color:var(--ink)}
.nf{display:block;margin:7px 0}.nf>span{display:block;font-size:12.5px;color:var(--mut);margin-bottom:3px}.nf input:not([type=range]),.nf select,.nl-rf input,.pk-fi,.sb-pr input,.sb-f input{width:100%;min-height:34px;padding:5px 9px;border:1px solid var(--line);border-radius:7px;background:var(--bg2);font:500 13px var(--mono);color:var(--ink)}.nf select{font-family:var(--body)}.nf input.bad,.sb-pr input.bad,.pk-fi.bad{border-color:var(--bad)}.nf-e{display:block;color:var(--bad);font-size:12.5px;line-height:1.4}.nf-e:empty{display:none}.nl-ck{display:inline-flex;align-items:center;gap:4px;min-height:32px;font-size:13px;cursor:pointer}.nl-ck input{accent-color:var(--acc);width:16px;height:16px}
.nl-rf{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto;gap:6px;align-items:center;margin-top:8px}.nl-rf .nf-e{grid-column:1/-1}
.nl-t{overflow-x:auto;scrollbar-width:thin}.nl-t table{width:100%;font-size:12.5px}.nl-t th{text-align:left;font-weight:600;color:var(--mut);padding:3px 8px 3px 0;white-space:nowrap}.nl-t td{padding:4px 8px 4px 0;border-top:1px solid var(--line);font-family:var(--mono);font-size:12px;white-space:nowrap}.nl-em{padding:4px 0;font-size:13px}.nl-x{width:28px;height:28px}.nl-ps{font:600 12px var(--mono);min-height:26px;text-decoration:underline dotted;text-underline-offset:3px}.nl-ps:disabled{text-decoration:none}.warnc{color:var(--warn)}.nl-trk{font-weight:700}.nl-t .v1{color:var(--v1);font-weight:700}.nl-t .v2{color:var(--v2);font-weight:700}.nl-t .v3{color:var(--v3);font-weight:700}.nl-t .v4{color:var(--v4);font-weight:700}.nl-t .v5{color:var(--v5);font-weight:700}.nl-t .v6{color:var(--v6);font-weight:700}
.nl-warn{padding:9px 11px;border-radius:8px;background:color-mix(in srgb,var(--bad) 12%,transparent);color:var(--bad);margin-bottom:10px!important}.nl-key{display:grid;gap:5px;color:var(--mut)}.nl-key .led{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;border:0}
.nl-wm{background:#11191b;color:#dfe9e6;border-radius:10px;padding:10px 12px;margin-bottom:9px}.nl-wmh{display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px}.nl-wmh .okc{color:#36d67c}.nl-wmh .badc{color:#ff7a6b}.nl-wm>div:not(.nl-wmh){display:grid;grid-template-columns:16px 1fr 16px;align-items:center;gap:6px;height:17px;font:600 11px var(--mono)}.nl-wm small{font:inherit;text-align:center;color:#9fb2ac}.nl-wm i{height:6px;border-radius:4px;background:var(--w1)}.nl-wm i.cut{-webkit-mask:linear-gradient(90deg,#000 44%,transparent 44% 56%,#000 56%);mask:linear-gradient(90deg,#000 44%,transparent 44% 56%,#000 56%);opacity:.75}
.w-o{--w1:#f08a24}.w-g{--w1:#2fa84f}.w-b{--w1:#3478e0}.w-r{--w1:#8a5530}.w-wo{--w1:repeating-linear-gradient(90deg,#f4f4f0 0 9px,#f08a24 9px 14px)}.w-wg{--w1:repeating-linear-gradient(90deg,#f4f4f0 0 9px,#2fa84f 9px 14px)}.w-wb{--w1:repeating-linear-gradient(90deg,#f4f4f0 0 9px,#3478e0 9px 14px)}.w-wr{--w1:repeating-linear-gradient(90deg,#f4f4f0 0 9px,#8a5530 9px 14px)}.nl-fib{padding:14px;border-radius:10px;background:linear-gradient(90deg,#2b1c05,#7a4a0a,#2b1c05);color:#ffe6c2;margin-bottom:9px}
.nl-ft{display:flex;align-items:center;gap:9px;margin-bottom:8px}.nl-ft .dim{flex:1}.nl-fr li button{display:flex;gap:9px;align-items:flex-start;width:100%;padding:6px 5px;border-top:1px solid var(--line);text-align:left}.nl-fr li button:hover{background:var(--bg2)}.nl-fr li button>span:last-child{min-width:0;flex:1}.nl-fr b{display:block;font-size:12.5px;font-weight:600}.nl-fr small{display:block;color:var(--mut);font-size:12px;overflow-wrap:anywhere;line-height:1.35}.nl-fr .np{min-width:46px;text-align:center;margin-top:1px}.nl-fr .lost b{color:var(--bad)}
.nl-st li{display:grid;grid-template-columns:64px minmax(0,1fr);gap:9px;padding:6px 0;border-top:1px solid var(--line);font-size:13px}.nl-st button{font-weight:650;text-align:left;overflow:hidden;text-overflow:ellipsis;align-self:start;color:var(--blue)}.nl-st .bad span{color:var(--bad)}.nl-st .good span,.nl-st .learn span{color:var(--good)}.nl-st .arp span,.nl-st .warn span{color:var(--warn)}.nl-st .dim span{color:var(--mut)}
.ly{display:grid;gap:5px}.ly-l{border:1px solid var(--line);border-radius:9px;overflow:hidden}.ly-eth{--lc:#5a7bd8}.ly-vlan{--lc:#a45be0}.ly-arp{--lc:#c77a08}.ly-ip,.ly-ip6{--lc:#1a9a68}.ly-inner{--lc:#7d9490}.ly-icmp,.ly-icmp6{--lc:#0f8f9a}.ly-tcp,.ly-udp{--lc:#d0701c}.ly-data,.ly-dns,.ly-dhcp{--lc:#c2478c}.ly-pad{--lc:#8a9794}.ly-t{display:inline-block;width:9px;height:9px;border-radius:3px;background:var(--lc,#888);flex:none}
.ly-h{display:flex;align-items:center;gap:8px;width:100%;min-height:36px;padding:6px 10px;text-align:left;font-size:13px}.ly-h:hover{background:var(--bg2)}.ly-h b{white-space:nowrap}.ly-h>span{color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1;font-size:12.5px}.ly-o{border:1px solid var(--line);border-radius:5px;padding:0 5px;font-size:11px;color:var(--mut);white-space:nowrap}.ly-l.on{border-color:var(--lc)}.ly-l.on .ly-h{background:color-mix(in srgb,var(--lc) 12%,transparent)}
.ly-r{display:grid;grid-template-columns:minmax(0,42%) minmax(0,1fr);gap:1px 10px;width:100%;padding:6px 10px;border-top:1px solid var(--line);text-align:left;font-size:12.5px}.ly-r:hover{background:var(--bg2)}.ly-r>span{color:var(--mut)}.ly-r code{font-size:12.5px;overflow-wrap:anywhere;font-weight:600}.ly-r small{grid-column:1/-1;color:var(--mut);font-size:12px;line-height:1.4;display:none}.ly-r.on{background:var(--sel)}.ly-r.on small{display:block;color:var(--ink)}
.bv{font:500 12px/1.65 var(--mono);white-space:pre}.bv>div{display:flex;gap:12px}.bv small{color:var(--mut);font-size:11px}.bv i{font-style:normal;border-radius:2px}.bv-h i{padding:0 2.500px}.bv-h i:nth-child(8){margin-right:7px}.bv-c{color:var(--mut)}.bv i.on{background:var(--acc);color:var(--acc-ink)}.bv i.soft{background:var(--sel);color:var(--ink)}.bv i[data-l]{box-shadow:inset 0 -2px var(--bl)}.bv i[data-l=eth]{--bl:#5a7bd8}.bv i[data-l=vlan]{--bl:#a45be0}.bv i[data-l=arp]{--bl:#c77a08}.bv i[data-l^=ip]{--bl:#1a9a68}.bv i[data-l^=icmp]{--bl:#0f8f9a}.bv i[data-l=tcp],.bv i[data-l=udp]{--bl:#d0701c}.bv i[data-l=data],.bv i[data-l=dns],.bv i[data-l=dhcp]{--bl:#c2478c}
.pk{flex:1;min-height:0;display:grid;grid-template-rows:auto minmax(110px,42%) minmax(0,1fr) auto}.pk-fi{flex:1;min-width:150px;width:auto!important}.pk-l{overflow:auto;border-bottom:1px solid var(--line);outline-offset:-2px;scrollbar-width:thin;font-size:12.5px}.pk-hd,.pk-r{display:grid;grid-template-columns:44px 82px minmax(110px,1.100fr) minmax(110px,1.100fr) 66px 46px minmax(180px,2.600fr);gap:8px;padding:3px 10px;min-width:720px}.pk-hd{position:sticky;top:0;background:var(--bg2);font-weight:600;color:var(--mut);z-index:1;padding:6px 10px}.pk-r{cursor:default;font-family:var(--mono);font-size:12px;line-height:20px;border-left:4px solid var(--pc)}.pk-r span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pk-r:hover{background:var(--bg2)}.pk-r.on{background:var(--sel)}.pk-em{padding:14px!important}
.pk-d{overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr);min-height:0}.pk-h{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:7px 12px;font-size:13px;flex-wrap:wrap}.pk-h .seg{margin-left:auto}.pk-ly,.pk-w{overflow:auto;padding:2px 12px 14px;scrollbar-width:thin;user-select:text;-webkit-user-select:text}.pk-by{overflow:auto;padding:4px 14px 12px;border-left:1px solid var(--line);scrollbar-width:thin;user-select:text;-webkit-user-select:text}.pk-by.big{grid-column:1/-1;border:0}.pk-by.big .bv{font-size:14px}.pk-k{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px 14px;padding:6px 12px;font-size:13px;margin:0!important}.pk-k button{display:inline-flex;align-items:center;gap:6px;min-height:32px}.pk-foot{display:flex;justify-content:space-between;gap:12px;padding:5px 12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--mut)}.pk-op{margin-top:8px}.pk-ol{display:grid;gap:6px}
.en{border:2px solid var(--lc);border-radius:11px;padding:0 10px 10px;background:color-mix(in srgb,var(--lc) 9%,var(--bg));margin-top:6px}.en-h{display:flex;gap:9px;align-items:baseline;width:100%;min-height:34px;padding-top:7px;font-size:14px}.en-h small{color:var(--mut)}.app .en dl{margin:0 0 4px;grid-template-columns:minmax(90px,auto) minmax(0,1fr);gap:1px 12px;font-size:12.5px}.app .en dd{font-family:var(--mono);overflow-wrap:anywhere;margin:0}.en.shut>:not(.en-h){display:none}
.ai{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column}.ai-b{font-size:12.5px;margin-left:8px;white-space:nowrap}.ai-g{padding:6px 10px;overflow-x:auto;flex:none}.ai-svg{display:block;width:100%;min-width:560px;height:auto}.ai-gr,.ai-ok{stroke:var(--line);fill:none}.ai-ok{stroke:var(--good);stroke-dasharray:5 5}.ai-y{font:500 11px var(--mono);fill:var(--mut);text-anchor:end}.ai-x{font:500 11px var(--mono);fill:var(--mut);text-anchor:middle}.ai-x.m{fill:var(--ink);font-weight:800}.ai-c{fill:color-mix(in srgb,var(--hc) 18%,transparent);stroke:var(--hc);stroke-width:2;cursor:pointer}.ai-c.on{fill:color-mix(in srgb,var(--hc) 42%,transparent)}.ai-t{font:650 12px var(--body);fill:var(--hc);text-anchor:middle}.a0{--hc:#3a9ae0}.a1{--hc:#e08a2a}.a2{--hc:#35b374}.a3{--hc:#a96be6}.a4{--hc:#e0587a}.a5{--hc:#9aa52a}
.ai-w{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:0 18px;padding:4px 14px 16px}.ai-l{overflow-x:auto}.ai-l table{width:100%;font-size:13px}.ai-l th{text-align:left;color:var(--mut);font-weight:600;padding:4px 10px 4px 0;white-space:nowrap}.ai-l td{padding:7px 10px 7px 0;border-top:1px solid var(--line);white-space:nowrap}.ai-l tbody tr{cursor:pointer}.ai-l tbody tr:hover{background:var(--bg2)}.ai-l tr.on{background:var(--sel)}.ai-d{display:inline-block;width:11px;height:11px;border-radius:3px;background:var(--hc);margin-left:4px}.ai-m{font:500 12px var(--mono);color:var(--mut)}.ai-i{font-size:13.5px;border-left:1px solid var(--line);padding-left:16px}
.sb{flex:1;min-height:0;overflow:auto;padding:14px 16px 22px;scrollbar-width:thin;user-select:text;-webkit-user-select:text}.sb-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.500fr) minmax(0,1fr);gap:0 18px;align-items:start}.sb-top.one{grid-template-columns:minmax(0,260px) minmax(0,1fr)}.sb-top.one p{padding-top:24px;font-size:13.5px}.sb-pl input{width:100%;min-height:34px}.sb-len{color:var(--acc);font-size:15px}.sb-bits{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:12px 0 6px}.sb-o{text-align:center}.sb-o>b{font:700 21px var(--mono);display:block}.sb-o>div{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:2px;margin:5px 0}.sb-o>small{color:var(--mut);font:500 12px var(--mono)}.sb-b{height:46px;border-radius:6px;text-align:center;font:700 15px var(--mono);border:1.500px solid transparent;color:var(--mut)}.sb-b small{display:block;font:500 9.500px/1.500 var(--body);opacity:.8}.sb-b.n{background:color-mix(in srgb,#3a86e8 15%,transparent)}.sb-b.h{background:color-mix(in srgb,#e08a1e 15%,transparent)}.sb-b.n.on{background:#2f6fd0;color:#fff}.sb-b.h.on{background:#b9660a;color:#fff}.sb-key{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;font-size:13px}.sb-key i{width:13px;height:13px;border-radius:4px}.sb-key i.n{background:#2f6fd0}.sb-key i.h{background:#b9660a;margin-left:10px}.sb-key .dim{margin-left:12px}
.sb-res{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;margin:14px 0;background:var(--line);border:1px solid var(--line);border-radius:10px;overflow:hidden}.sb-res>div{background:var(--bg);padding:9px 12px;min-width:0}.sb-res small,.sb-res span{display:block;color:var(--mut);font-size:12px}.sb-res b{font:650 15px var(--mono);overflow-wrap:anywhere}.sb-two{display:grid;grid-template-columns:minmax(0,280px) minmax(0,1fr);gap:16px;align-items:end}.sb-cmp{min-height:34px;padding:7px 0;font-size:14px;font-weight:600}
.sb-bar{position:relative;height:74px;border-radius:9px;background:repeating-linear-gradient(45deg,var(--bg2) 0 8px,var(--bg3) 8px 16px);margin:10px 0;overflow:hidden}.sb-bk{position:absolute;top:0;bottom:0;border-right:2px solid var(--bg);background:var(--tc);color:#fff;text-align:center;overflow:hidden;display:flex;flex-direction:column;justify-content:center;padding:0 2px}.sb-bk b{font:650 13px var(--body);white-space:nowrap}.sb-bk small{font:500 11px var(--mono);white-space:nowrap}.sb-bk.on{box-shadow:inset 0 0 0 3px var(--ink)}.sb-bk.bad{background:repeating-linear-gradient(45deg,#c23b2c 0 7px,#8a2217 7px 14px)}.t0{--tc:#2f6fd0}.t1{--tc:#a8600c}.t2{--tc:#15805a}.t3{--tc:#8246c4}.t4{--tc:#b83a62}.t5{--tc:#5e6b14}.sb-dot{display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--tc);margin-right:7px}.sb-acts{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:12px}.sb-t tr{cursor:pointer}.sb-t tbody tr:hover{background:var(--bg2)}.sb-t tr.on{background:var(--sel)}
.sb-pl2{display:grid;gap:4px}.sb-pr{display:grid;grid-template-columns:minmax(0,150px) 92px minmax(0,190px) minmax(0,1fr);gap:12px;align-items:center;padding:5px 0;border-top:1px solid var(--line);font-size:14px}.sb-st{font-size:13px;line-height:1.35}.sb-ph p{color:var(--mut);margin-top:4px}.sb-sum{margin-top:12px!important;font-weight:600}
.sb-dt{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center}.sb-stat{display:flex;gap:16px;margin-left:auto;font-size:13.5px;color:var(--mut)}.sb-stat b{color:var(--ink);font-size:16px}.sb-q{max-width:600px;margin:26px auto 0;min-height:240px}.sb-q>small{color:var(--mut)}.sb-q h2{font-size:23px!important;margin:4px 0 18px;overflow-wrap:anywhere}.sb-f{display:flex;gap:8px}.sb-f input{font-size:17px;min-height:44px}.sb-yn{display:flex;flex-wrap:wrap;gap:8px}.sb-v{display:flex;gap:8px;align-items:center;font-size:17px;font-weight:650}.sb-why{margin:12px 0 18px!important;font-size:14.5px;line-height:1.6}
@container app (max-width:900px){.nl-m{grid-template-columns:auto minmax(0,1fr) 300px}.nl-bar .nl-b span:not(.i){display:none}.nl-bar .nl-b[data-tool] span:not(.i),.app-packets .nl-b span:not(.i){display:inline}}
@container app (max-width:700px){.nl-m{display:flex;flex-direction:column}.nl-pal{width:auto;flex:none;flex-direction:row;border:0;border-bottom:1px solid var(--line);overflow-x:auto;padding:3px 6px}.nl-tile{width:70px;touch-action:pan-x;padding:3px 1px}.nl-stage{flex:1 1 52%}.nl-side{flex:1 1 48%;border:0;border-top:1px solid var(--line)}.nl-bar .nl-b[data-tool] span:not(.i){display:none}.nl-bar{gap:2px;padding:5px 6px}.nl-b{padding:4px 9px;min-width:36px;justify-content:center}.nl-gap{margin:0 2px}.nl-pb{padding:10px 12px 18px}.nf input:not([type=range]),.nl-rf input,.pk-fi,.sb-pr input,.sb-f input{font-size:16px}.nl-bub{max-width:170px;font-size:11.5px}
.pk{grid-template-rows:auto minmax(120px,34%) minmax(0,1fr) auto}.pk .nl-bar{flex-wrap:wrap}.pk-fi{flex-basis:100%}.app-packets .nl-bar .nl-b span:not(.i){display:none}.pk-hd,.pk-r{min-width:0;grid-template-columns:30px 54px minmax(0,1fr);gap:7px}.pk-hd span:not(:nth-child(1)):not(:nth-child(5)):not(:nth-child(7)),.pk-r span:not(:nth-child(1)):not(:nth-child(5)):not(:nth-child(7)){display:none}.pk-r{line-height:28px}.pk-d{display:block;overflow:auto}.pk-ly,.pk-w,.pk-by{overflow:visible;border:0}.pk-by{overflow-x:auto;padding:8px 12px}.bv{font-size:10.5px}.bv>div{gap:7px}.pk-by.big .bv{font-size:11px}.bv-h i{padding:0 1px}.bv-c{display:none}
.ai-w{grid-template-columns:minmax(0,1fr)}.ai-i{border:0;padding:12px 0 0}.ai-b,.ai-m,.ai-l th:last-child{display:none}.sb-top,.sb-top.one,.sb-two{grid-template-columns:minmax(0,1fr)}.sb-top.one p{padding-top:4px}.sb-bits{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 10px}.sb-b{height:40px;font-size:13px}.sb-b small{font-size:8px}.sb-res{grid-template-columns:repeat(2,minmax(0,1fr))}.sb-pr{grid-template-columns:minmax(0,1fr) auto;gap:4px 10px}.sb-pr input,.sb-st{grid-column:1/-1}.sb-stat{margin-left:0}.sb-q{margin-top:18px}.sb-q h2{font-size:19px!important}}
`;

// src/kits/net/ui.js
var apps = { netlab: ui_lab_default, packets: ui_packets_default, subnets: ui_subnets_default, air: ui_air_default };

// src/kits/net/index.js
var machine = build;
var setup = join;
var commands2 = { ...commands, ufw };
export {
  apps,
  atoms,
  commands2 as commands,
  css,
  machine,
  mantext_default as man,
  setup
};
