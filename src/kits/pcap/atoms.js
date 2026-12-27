// Conditions for lab.yaml that belong to recordings. Files are read as they are, so every tool that can make them counts.
//   pcapLike(/tmp/web.pcap, /./)                       the file exists and is a recording
//   pcount(PATH) , pcount(PATH, 5), pcount(PATH, 5, 20)  it holds at least 5 (and at most 20) packets
//   pall(PATH, tcp port 80)                              it is not empty, and every packet fits this capture filter
//   phas(PATH, udp port 53)                              at least one packet fits           pnone(PATH, port 22)   no packet fits
//   psnap(PATH, 96)                                      no packet has more than 96 bytes, and at least one was cut
//   pdur(PATH, 60)                                       it covers at most so many seconds
//   pnotes(PATH, /beacon/i)                              a comment in it fits
//   pfiles(/srv/ring/day*, 4)                            exactly so many recordings with such names. pfiles(PATTERN, 3, 9): between 3 and 9
//   dfall(PATH, DISPLAY FILTER)                          every packet fits this display filter
//   tdall(FILTER, 5)                                     the last live run of tcpdump caught at least 5 packets, and every one fits this capture filter
import { readFile, toBytes } from './pcapfile.js'; import { bpf } from './bpf.js'; import { compile } from './dfilter.js'; import { load } from './capture.js';
const memo = new WeakMap(); const F = (m, p) => { const n = m.vfs.tryGet(p.trim()); if (!n || n.t !== 'f') return null; const o = memo.get(n); if (o?.d === n.data) return o.f; const f = readFile(toBytes(n.data)); memo.set(n, { d: n.data, f }); return f; }; const two = (t) => { const i = t.indexOf(','); return i < 0 ? [t.trim()] : [t.slice(0, i).trim(), t.slice(i + 1).trim()]; };
const files = (m, pat) => { const i = pat.lastIndexOf('/'), dir = pat.slice(0, i) || '/', re = new RegExp('^' + pat.slice(i + 1).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$'); const d = m.vfs.tryGet(dir); if (d?.t !== 'd') return []; return [...d.c.keys()].filter((n) => re.test(n)).map((n) => `${dir}/${n}`); };
export const atoms = {
  tdall: (m, t) => { const i = t.lastIndexOf(','), L = m.netsim?.lastCap ?? [], g = bpf(t.slice(0, i).trim(), {}); return L.length >= +t.slice(i + 1) && L.every((x) => g(x.bytes, x.len)); },
  pcapLike: (m, t) => !!F(m, two(t)[0]), pcount: (m, t) => { const [p, a, b] = t.split(',').map((x) => x.trim()); const f = F(m, p); return !!f && f.L.length >= +(a ?? 1) && f.L.length <= +(b ?? 1e9); },
  pall: (m, t) => { const [p, q] = two(t), f = F(m, p); if (!f?.L.length) return false; const g = bpf(q, { link: f.link }); return f.L.every((x) => g(x.bytes, x.len)); }, phas: (m, t) => { const [p, q] = two(t), f = F(m, p); if (!f) return false; const g = bpf(q, { link: f.link }); return f.L.some((x) => g(x.bytes, x.len)); }, pnone: (m, t) => { const [p, q] = two(t), f = F(m, p); if (!f?.L.length) return false; const g = bpf(q, { link: f.link }); return !f.L.some((x) => g(x.bytes, x.len)); },
  psnap: (m, t) => { const [p, n] = two(t), f = F(m, p); return !!f?.L.length && f.L.every((x) => x.bytes.length <= +n) && f.L.some((x) => x.len > x.bytes.length); }, pdur: (m, t) => { const [p, n] = two(t), f = F(m, p); return !!f?.L.length && f.L.at(-1).t - f.L[0].t <= +n * 1e6; },
  pnotes: (m, t) => { const [p, r] = two(t), f = F(m, p); const i = r.lastIndexOf('/'); const re = new RegExp(r.slice(1, i), r.slice(i + 1)); return !!f && f.L.some((x) => x.comment && re.test(x.comment)); }, pfiles: (m, t) => { const [p, a, b] = t.split(',').map((x) => x.trim()); const n = files(m, p).filter((x) => F(m, x)).length; return n >= +a && n <= +(b ?? a); },
  dfall: (m, t) => { const [p, q] = two(t), f = F(m, p); if (!f?.L.length) return false; const C = load(f); const g = compile(q); return C.L.every(g); },
};
