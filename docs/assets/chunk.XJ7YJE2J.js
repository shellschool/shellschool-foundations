// src/kits/net/bytes.js
var ip = (s) => {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(s ?? "").trim());
  if (!m) return null;
  let n = 0;
  for (let i = 1; i < 5; i++) {
    if (+m[i] > 255 || m[i].length > 1 && m[i][0] === "0") return null;
    n = n * 256 + +m[i];
  }
  return n;
};
var ips = (n) => [24, 16, 8, 0].map((b) => n >>> b & 255).join(".");
var mask = (len) => len <= 0 ? 0 : 4294967295 << 32 - len >>> 0;
var maskLen = (m) => {
  const n = typeof m === "string" ? ip(m) : m;
  if (n == null) return null;
  for (let i = 0; i <= 32; i++) if (mask(i) === n >>> 0) return i;
  return null;
};
var netOf = (a, len) => (a & mask(len)) >>> 0;
var bcastOf = (a, len) => (netOf(a, len) | ~mask(len) >>> 0) >>> 0;
var cidr = (t) => {
  const [a, l] = String(t ?? "").trim().split("/");
  const n = ip(a);
  if (n == null) return null;
  if (l === void 0) return { ip: n, len: 32, bare: true };
  const len = /^\d{1,2}$/.test(l) ? +l : maskLen(l);
  return len == null || len > 32 ? null : { ip: n, len };
};
var within = (a, net, len) => netOf(a, len) === netOf(net, len);
var hx = (n, w = 2) => n.toString(16).padStart(w, "0");
var mac = (s) => {
  const t = String(s ?? "").toLowerCase().replace(/[^0-9a-f]/g, "");
  return t.length === 12 && /^([0-9a-f]{2}[:.-]?){5}[0-9a-f]{2}$|^([0-9a-f]{4}\.){2}[0-9a-f]{4}$/i.test(String(s).trim()) ? t.match(/../g).join(":") : null;
};
var BCAST = "ff:ff:ff:ff:ff:ff";
var ZERO = "00:00:00:00:00:00";
var macBytes = (m) => m.split(":").map((x) => parseInt(x, 16));
var macAt = (b, o) => Array.from(b.subarray(o, o + 6), (x) => hx(x)).join(":");
var isGroup = (m) => (parseInt(m.slice(0, 2), 16) & 1) === 1;
var ip6bytes = (s) => {
  let t = String(s ?? "").trim().toLowerCase().replace(/%.*$/, "");
  if (!/^[0-9a-f:.]+$/.test(t) || !t.includes(":")) return null;
  const v4 = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(t);
  if (v4) {
    const n = ip(v4[2]);
    if (n == null) return null;
    t = v4[1] + hx(n >>> 16, 1) + ":" + hx(n & 65535, 1);
  }
  const h = t.split("::");
  if (h.length > 2) return null;
  const g = (x) => x === "" ? [] : x.split(":");
  const a = g(h[0]), b = h.length > 1 ? g(h[1]) : [];
  if ([...a, ...b].some((x) => !/^[0-9a-f]{1,4}$/.test(x))) return null;
  const miss = 8 - a.length - b.length;
  if (h.length > 1 ? miss < 1 : miss !== 0) return null;
  return Uint8Array.from([...a, ...Array(h.length > 1 ? miss : 0).fill("0"), ...b].flatMap((x) => {
    const n = parseInt(x, 16);
    return [n >> 8, n & 255];
  }));
};
var ip6text = (b, o = 0) => {
  const g = Array.from({ length: 8 }, (_, i) => b[o + i * 2] << 8 | b[o + i * 2 + 1]);
  let best = [-1, 1];
  for (let i = 0; i < 8; i++) {
    let j = i;
    while (j < 8 && !g[j]) j++;
    if (j - i > best[1]) best = [i, j - i];
    if (j > i) i = j;
  }
  const T = g.map((x) => x.toString(16));
  return best[0] < 0 ? T.join(":") : T.slice(0, best[0]).join(":") + "::" + T.slice(best[0] + best[1]).join(":");
};
var ip6 = (s) => {
  const b = ip6bytes(s);
  return b && ip6text(b);
};
var ip6full = (s) => {
  const b = ip6bytes(s);
  return b && Array.from({ length: 8 }, (_, i) => hx(b[i * 2] << 8 | b[i * 2 + 1], 4)).join(":");
};
var cidr6 = (t) => {
  const [a, l] = String(t ?? "").trim().split("/");
  const x = ip6(a);
  if (!x) return null;
  const len = l === void 0 ? 128 : +l;
  return !(len >= 0 && len <= 128) ? null : { ip: x, len, bare: l === void 0 };
};
var within6 = (a, net, len) => {
  const x = ip6bytes(a), y = ip6bytes(net);
  if (!x || !y) return false;
  for (let i = 0; i < len; i++) if ((x[i >> 3] ^ y[i >> 3]) >> 7 - (i & 7) & 1) return false;
  return true;
};
var net6 = (a, len) => {
  const x = ip6bytes(a);
  for (let i = len; i < 128; i++) x[i >> 3] &= ~(128 >> (i & 7));
  return ip6text(x);
};
var eui64 = (prefix, m) => {
  const p = ip6bytes(prefix), k = macBytes(m);
  p.set([k[0] ^ 2, k[1], k[2], 255, 254, k[3], k[4], k[5]], 8);
  return ip6text(p);
};
var solicited = (a) => {
  const b = ip6bytes(a);
  return ip6text(Uint8Array.from([255, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 255, b[13], b[14], b[15]]));
};
var mcast6mac = (a) => {
  const b = ip6bytes(a);
  return ["33", "33", ...Array.from(b.subarray(12), (x) => hx(x))].join(":");
};
var isV6 = (a) => typeof a === "string" && a.includes(":");
var scope6 = (a) => {
  const b = ip6bytes(a);
  return b[0] === 255 ? "multicast" : b[0] === 254 && (b[1] & 192) === 128 ? "link" : a === "::1" ? "host" : (b[0] & 254) === 252 ? "unique" : "global";
};
var cat = (...L) => {
  const A = L.map((x) => x instanceof Uint8Array ? x : Uint8Array.from(x ?? []));
  const o = new Uint8Array(A.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of A) {
    o.set(x, i);
    i += x.length;
  }
  return o;
};
var utf = (s) => new TextEncoder().encode(s);
var text = (b) => new TextDecoder().decode(b);
var hex = (b) => Array.from(b, (x) => hx(x)).join("");
var unhex = (s) => Uint8Array.from((s.replace(/[^0-9a-f]/gi, "").match(/../g) ?? []).map((x) => parseInt(x, 16)));
var u16 = (n) => [n >>> 8 & 255, n & 255];
var u32 = (n) => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255];
var g16 = (b, o) => b[o] << 8 | b[o + 1];
var g32 = (b, o) => (b[o] << 24 | b[o + 1] << 16 | b[o + 2] << 8 | b[o + 3]) >>> 0;
function sum(b, start = 0, end = b.length, init = 0) {
  let s = init;
  for (let i = start; i < end; i += 2) s += b[i] << 8 | (i + 1 < end ? b[i + 1] : 0);
  while (s > 65535) s = (s & 65535) + Math.floor(s / 65536);
  return ~s & 65535;
}
var pseudo = (src, dst, proto, len) => {
  let s = proto + (len >>> 16) + (len & 65535);
  const add = (b) => {
    for (let i = 0; i < b.length; i += 2) s += b[i] << 8 | b[i + 1];
  };
  if (isV6(src)) {
    add(ip6bytes(src));
    add(ip6bytes(dst));
  } else {
    add(u32(src));
    add(u32(dst));
  }
  return s;
};
var FL = { FIN: 1, SYN: 2, RST: 4, PSH: 8, ACK: 16, URG: 32, ECE: 64, CWR: 128 };
var flags = (n) => Object.keys(FL).filter((k) => n & FL[k]);
var ET = { IP: 2048, ARP: 2054, VLAN: 33024, IP6: 34525 };
var PR = { ICMP: 1, TCP: 6, UDP: 17, ICMP6: 58 };
var make = {
  eth: ({ dst, src, type, vlan, prio = 0 }, body) => cat(macBytes(dst), macBytes(src), vlan ? [...u16(ET.VLAN), ...u16(prio << 13 | vlan)] : [], u16(type), body),
  pad: (b) => b.length >= 60 ? b : cat(b, new Uint8Array(60 - b.length)),
  // the card fills short frames up, so that 64 bytes with the checksum go out
  tag: (b, vlan) => cat(b.subarray(0, 12), u16(ET.VLAN), u16(vlan), b.subarray(12)),
  untag: (b) => cat(b.subarray(0, 12), b.subarray(16)),
  arp: ({ op, smac, sip, tmac = ZERO, tip }) => cat(u16(1), u16(ET.IP), [6, 4], u16(op), macBytes(smac), u32(sip), macBytes(tmac), u32(tip)),
  ip4: ({ src, dst, proto, ttl = 64, id = 0, df = false, mf = false, off = 0, tos = 0 }, body) => {
    const h = Uint8Array.from([69, tos, ...u16(20 + body.length), ...u16(id), ...u16((df ? 16384 : 0) | (mf ? 8192 : 0) | off >> 3), ttl, proto, 0, 0, ...u32(src), ...u32(dst)]);
    h.set(u16(sum(h)), 10);
    return cat(h, body);
  },
  icmp: ({ type, code = 0, id = 0, seq = 0, rest }, body = []) => {
    const b = cat([type, code, 0, 0], rest ?? [...u16(id), ...u16(seq)], body);
    b.set(u16(sum(b)), 2);
    return b;
  },
  udp: ({ src, dst, sport, dport }, body = []) => {
    const len = 8 + body.length;
    const b = cat(u16(sport), u16(dport), u16(len), [0, 0], body);
    b.set(u16(sum(b, 0, b.length, pseudo(src, dst, PR.UDP, len)) || 65535), 6);
    return b;
  },
  tcp: ({ src, dst, sport, dport, seq, ack = 0, flags: f, win = 64240, opts = [] }, body = []) => {
    const hl = 20 + opts.length;
    const b = cat(u16(sport), u16(dport), u32(seq), u32(ack), [hl >> 2 << 4, f], u16(win), [0, 0, 0, 0], opts, body);
    b.set(u16(sum(b, 0, b.length, pseudo(src, dst, PR.TCP, b.length))), 16);
    return b;
  },
  synOpts: (mss) => [2, 4, ...u16(mss), 1, 3, 3, 7, 1, 1, 4, 2],
  ip6: ({ src, dst, next, hops = 64, flow = 0, tc = 0 }, body) => cat(u32((6 << 28 | tc << 20 | flow) >>> 0), u16(body.length), [next, hops], ip6bytes(src), ip6bytes(dst), body),
  icmp6: ({ src, dst, type, code = 0, rest = [0, 0, 0, 0] }, body = []) => {
    const b = cat([type, code, 0, 0], rest, body);
    b.set(u16(sum(b, 0, b.length, pseudo(src, dst, PR.ICMP6, b.length))), 2);
    return b;
  },
  ns: (src, dst, target, lladdr) => make.icmp6({ src, dst, type: 135 }, cat(ip6bytes(target), lladdr ? [1, 1, ...macBytes(lladdr)] : [])),
  na: (src, dst, target, lladdr, { solicited: S = true, override = true, router = false } = {}) => make.icmp6({ src, dst, type: 136, rest: [(router ? 128 : 0) | (S ? 64 : 0) | (override ? 32 : 0), 0, 0, 0] }, cat(ip6bytes(target), [2, 1, ...macBytes(lladdr)])),
  rs: (src, dst, lladdr) => make.icmp6({ src, dst, type: 133 }, [1, 1, ...macBytes(lladdr)]),
  ra: (src, dst, { prefixes = [], lladdr, life = 1800, mtu = 1500 }) => make.icmp6({ src, dst, type: 134, rest: [64, 0, ...u16(life)] }, cat(u32(0), u32(0), [1, 1, ...macBytes(lladdr)], [5, 1, 0, 0, ...u32(mtu)], ...prefixes.map((p) => cat([3, 4, p.len, 192], u32(2592e3), u32(604800), u32(0), ip6bytes(p.ip))))),
  dhcp: ({ op, xid, ci = 0, yi = 0, si = 0, chaddr, opts, bcast = false }) => {
    const b = new Uint8Array(240);
    b.set([op, 1, 6, 0, ...u32(xid), 0, 0, ...u16(bcast ? 32768 : 0), ...u32(ci), ...u32(yi), ...u32(si)]);
    b.set(macBytes(chaddr), 28);
    b.set([99, 130, 83, 99], 236);
    const o = opts.flatMap(([k, v]) => [k, v.length, ...v]);
    const r = cat(b, o, [255]);
    return r.length < 300 ? cat(r, new Uint8Array(300 - r.length)) : r;
  },
  name: (n) => cat(...n.split(".").filter(Boolean).map((l) => cat([Math.min(63, l.length)], utf(l.slice(0, 63)))), [0]),
  dns: ({ id, qr = 0, rd = 1, ra = 0, aa = 0, rcode = 0, q, an = [], ns = [], ar = [] }) => {
    const T = { A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, TXT: 16, AAAA: 28 };
    const rr = (r) => {
      const d = { A: () => u32(ip(r.data)), AAAA: () => [...ip6bytes(r.data)], TXT: () => {
        const t = utf(r.data);
        return [t.length, ...t];
      }, MX: () => {
        const [p, x] = r.data.split(" ");
        return [...u16(+p), ...make.name(x)];
      } }[r.type]?.() ?? [...make.name(r.data)];
      return cat(r.name === q?.name ? [192, 12] : make.name(r.name), u16(T[r.type] ?? 1), u16(1), u32(r.ttl ?? 300), u16(d.length), d);
    };
    return cat(u16(id), u16(qr << 15 | aa << 10 | rd << 8 | ra << 7 | rcode), u16(q ? 1 : 0), u16(an.length), u16(ns.length), u16(ar.length), q ? cat(make.name(q.name), u16(T[q.type] ?? 1), u16(1)) : [], ...an.map(rr), ...ns.map(rr), ...ar.map(rr));
  }
};
var read = {
  eth: (b) => {
    if (b.length < 14) return null;
    let type = g16(b, 12), off = 14, vlan = 0, prio = 0;
    if (type === ET.VLAN && b.length >= 18) {
      vlan = g16(b, 14) & 4095;
      prio = b[14] >> 5;
      type = g16(b, 16);
      off = 18;
    }
    return { dst: macAt(b, 0), src: macAt(b, 6), type, vlan, prio, off, body: b.subarray(off) };
  },
  arp: (b) => b.length < 28 || g16(b, 0) !== 1 || g16(b, 2) !== ET.IP ? null : { op: g16(b, 6), smac: macAt(b, 8), sip: g32(b, 14), tmac: macAt(b, 18), tip: g32(b, 24) },
  ip4: (b) => {
    if (b.length < 20 || b[0] >> 4 !== 4) return null;
    const hl = (b[0] & 15) * 4, len = g16(b, 2);
    if (hl < 20 || len < hl || b.length < len) return null;
    const fr = g16(b, 6);
    return { v: 4, hl, len, tos: b[1], id: g16(b, 4), df: !!(fr & 16384), mf: !!(fr & 8192), off: (fr & 8191) * 8, ttl: b[8], proto: b[9], ck: g16(b, 10), ok: sum(b, 0, hl) === 0, src: g32(b, 12), dst: g32(b, 16), body: b.subarray(hl, len), raw: b.subarray(0, len) };
  },
  icmp: (b) => b.length < 8 ? null : { type: b[0], code: b[1], ck: g16(b, 2), ok: sum(b) === 0, id: g16(b, 4), seq: g16(b, 6), body: b.subarray(8) },
  udp: (b, P) => {
    if (b.length < 8) return null;
    const len = g16(b, 4);
    if (len < 8 || len > b.length) return null;
    return { sport: g16(b, 0), dport: g16(b, 2), len, ck: g16(b, 6), ok: !P || !g16(b, 6) || sum(b, 0, len, pseudo(P.src, P.dst, PR.UDP, len)) === 0, body: b.subarray(8, len) };
  },
  tcp: (b, P) => {
    if (b.length < 20) return null;
    const hl = (b[12] >> 4) * 4;
    if (hl < 20 || hl > b.length) return null;
    const o = {};
    for (let i = 20; i < hl; ) {
      const k = b[i];
      if (k === 0) break;
      if (k === 1) {
        i++;
        continue;
      }
      const l = b[i + 1];
      if (!l || l < 2) break;
      if (k === 2) o.mss = g16(b, i + 2);
      else if (k === 3) o.wscale = b[i + 2];
      else if (k === 4) o.sack = true;
      i += l;
    }
    return { sport: g16(b, 0), dport: g16(b, 2), seq: g32(b, 4), ack: g32(b, 8), hl, flags: b[13], win: g16(b, 14), ck: g16(b, 16), ok: !P || sum(b, 0, b.length, pseudo(P.src, P.dst, PR.TCP, b.length)) === 0, opts: o, body: b.subarray(hl) };
  },
  ip6: (b) => {
    if (b.length < 40 || b[0] >> 4 !== 6) return null;
    const len = g16(b, 4);
    if (b.length < 40 + len) return null;
    return { v: 6, hl: 40, len: 40 + len, next: b[6], proto: b[6], ttl: b[7], flow: g32(b, 0) & 1048575, src: ip6text(b, 8), dst: ip6text(b, 24), body: b.subarray(40, 40 + len), raw: b.subarray(0, 40 + len), ok: true };
  },
  icmp6: (b, P) => {
    if (b.length < 8) return null;
    const r = { type: b[0], code: b[1], ck: g16(b, 2), ok: !P || sum(b, 0, b.length, pseudo(P.src, P.dst, PR.ICMP6, b.length)) === 0, id: g16(b, 4), seq: g16(b, 6), body: b.subarray(8), fl: b[4] };
    const opts = (o) => {
      const L = {};
      while (o + 8 <= b.length && b[o + 1]) {
        const t = b[o];
        if (t === 1 || t === 2) L.ll = macAt(b, o + 2);
        else if (t === 3) (L.prefixes ??= []).push({ len: b[o + 2], ip: ip6text(b, o + 16) });
        else if (t === 5) L.mtu = g32(b, o + 4);
        o += b[o + 1] * 8;
      }
      return L;
    };
    if ((r.type === 135 || r.type === 136) && b.length >= 24) Object.assign(r, { target: ip6text(b, 8) }, opts(24));
    else if (r.type === 133) Object.assign(r, opts(8));
    else if (r.type === 134 && b.length >= 16) Object.assign(r, { life: g16(b, 6), hops: b[4] }, opts(16));
    return r;
  },
  dhcp: (b) => {
    if (b.length < 241 || g32(b, 236) !== 1669485411) return null;
    const o = {};
    for (let i = 240; i < b.length && b[i] !== 255; ) {
      if (!b[i]) {
        i++;
        continue;
      }
      o[b[i]] = b.subarray(i + 2, i + 2 + b[i + 1]);
      i += 2 + b[i + 1];
    }
    const a = (k) => o[k]?.length >= 4 ? g32(o[k], 0) : void 0;
    return { op: b[0], xid: g32(b, 4), bcast: !!(b[10] & 128), ci: g32(b, 12), yi: g32(b, 16), si: g32(b, 20), chaddr: macAt(b, 28), kind: ["?", "DISCOVER", "OFFER", "REQUEST", "DECLINE", "ACK", "NAK", "RELEASE", "INFORM"][o[53]?.[0]] ?? "?", mask: a(1), router: a(3), dns: a(6), want: a(50), lease: a(51), server: a(54), host: o[12] && text(o[12]), domain: o[15] && text(o[15]), opts: o };
  },
  dns: (b) => {
    try {
      if (b.length < 12) return null;
      const T = { 1: "A", 2: "NS", 5: "CNAME", 6: "SOA", 12: "PTR", 15: "MX", 16: "TXT", 28: "AAAA" };
      let p = 12;
      const name = () => {
        const L = [];
        let q = p, jumped = false, n = 0;
        for (; ; ) {
          const l = b[q];
          if (l === void 0 || ++n > 40) throw 0;
          if (l === 0) {
            q++;
            break;
          }
          if ((l & 192) === 192) {
            if (!jumped) p = q + 2;
            jumped = true;
            q = (l & 63) << 8 | b[q + 1];
            continue;
          }
          L.push(text(b.subarray(q + 1, q + 1 + l)));
          q += l + 1;
        }
        if (!jumped) p = q;
        return L.join(".");
      };
      const f = g16(b, 2);
      const r = { id: g16(b, 0), qr: f >> 15, aa: f >> 10 & 1, rd: f >> 8 & 1, ra: f >> 7 & 1, rcode: f & 15, q: null, an: [], ns: [], ar: [] };
      const N = [4, 6, 8, 10].map((o) => g16(b, o));
      for (let i = 0; i < N[0]; i++) {
        const n = name();
        r.q = { name: n, type: T[g16(b, p)] ?? String(g16(b, p)) };
        p += 4;
      }
      for (const [k, c] of [["an", N[1]], ["ns", N[2]], ["ar", N[3]]]) for (let i = 0; i < c; i++) {
        const n = name();
        const t = T[g16(b, p)] ?? String(g16(b, p)), ttl = g32(b, p + 4), l = g16(b, p + 8);
        p += 10;
        const e = p + l;
        if (e > b.length) throw 0;
        const data = t === "A" ? ips(g32(b, p)) : t === "AAAA" ? ip6text(b, p) : t === "TXT" ? text(b.subarray(p + 1, p + 1 + b[p])) : t === "MX" ? (() => {
          const w = g16(b, p);
          p += 2;
          return `${w} ${name()}`;
        })() : ["NS", "CNAME", "PTR"].includes(t) ? name() : hex(b.subarray(p, e));
        p = e;
        r[k].push({ name: n, type: t, ttl, data });
      }
      return r;
    } catch {
      return null;
    }
  }
};
function toPcap(frames, epoch = 0) {
  const le32 = (n) => [n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24 & 255];
  const parts = [Uint8Array.from([212, 195, 178, 161, 2, 0, 4, 0, ...le32(0), ...le32(0), ...le32(262144), ...le32(1)])];
  for (const f of frames) {
    const us = epoch * 1e3 + f.t;
    const s = Math.floor(us / 1e6);
    parts.push(Uint8Array.from([...le32(s), ...le32(Math.floor(us - s * 1e6)), ...le32(f.bytes.length), ...le32(f.bytes.length)]), f.bytes);
  }
  return cat(...parts);
}
function fromPcap(b) {
  if (g32(b, 0) !== 3569595041) return null;
  const r = (o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
  const L = [];
  for (let o = 24; o + 16 <= b.length; ) {
    const n = r(o + 8);
    L.push({ t: r(o) * 1e6 + r(o + 4), bytes: b.slice(o + 16, o + 16 + n) });
    o += 16 + n;
  }
  return L;
}

export {
  ip,
  ips,
  mask,
  maskLen,
  netOf,
  bcastOf,
  cidr,
  within,
  mac,
  BCAST,
  ZERO,
  isGroup,
  ip6bytes,
  ip6text,
  ip6,
  ip6full,
  cidr6,
  within6,
  net6,
  eui64,
  solicited,
  mcast6mac,
  isV6,
  scope6,
  cat,
  utf,
  text,
  hex,
  unhex,
  u16,
  u32,
  g16,
  g32,
  sum,
  FL,
  flags,
  ET,
  PR,
  make,
  read,
  toPcap,
  fromPcap
};
