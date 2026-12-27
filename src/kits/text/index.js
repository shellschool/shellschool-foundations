// Kit "text": tools for text and data on a Linux computer.
//   apps      tester (Regex Tester), jsontree (JSON Explorer), timeline (Timeline Viewer)
//   commands  csvcut csvgrep csvsort csvlook csvstat csvjson csvformat csvjoin, as in csvkit 2
// Options in lab.yaml, below desktop:
//   data: [door, web]          files for the home folder, made by data.js, the same on every start
//   regex: [{id, title, goal, yes, no, flavour, whole}]   exercises of the Regex Tester. State gets "rx-<id>" when one is solved
//   regexText: "..."           the first text in the Regex Tester
//   json: events.json          the file that the JSON Explorer opens first
// Conditions: kanon(path, 3, 1, 2) every combination of columns 1 and 2 stands in at least 3 rows ; lines(path, 12) the file has 12 lines ; sorted(path) its lines are in order ; json(path) every line, or the whole file, is valid JSON
import * as csv from './csv.js'; import tester, { css as c1 } from './tester.js'; import jsontree, { css as c2 } from './tree.js'; import timeline, { css as c3 } from './timeline.js'; import { SETS } from './data.js';
export const apps = { tester, jsontree, timeline }; export const css = c1 + c2 + c3; export const man = csv.man;
export const commands = Object.fromEntries(Object.entries(csv).filter(([k]) => /^csv[a-z]+$/.test(k)));
export function setup(m, d) { const now = m.now(); const jobs = []; for (const n of d.data ?? []) { if (!SETS[n]) throw new Error('no data set ' + n); for (const [path, f] of Object.entries(SETS[n]())) { const o = typeof f === 'string' ? { data: f } : f; const full = path[0] === '/' ? path : '/home/learner/' + path; if (o.gz !== undefined) { const u = new TextEncoder().encode(o.gz); o.data = stored(u); o.bin = true; jobs.push(packed(u).then((x) => { const n = m.vfs.tryGet(full); if (n?.data === o.data) n.data = x; })); } m.vfs.put(full, { type: o.dir ? 'd' : 'f', data: o.data ?? '', bin: !!o.bin, owner: o.owner ?? 'learner', group: o.group, mode: o.mode, mtime: now - (o.age ?? 1) * 864e5 }); } if (jobs.length) m.ready = Promise.all([m.ready, ...jobs]); } }
// gzip: a valid file at once (stored, not smaller), and the really compressed one a moment later
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); const latin = (u) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return s; };
function stored(u) { let c = 0xffffffff; for (const b of u) c = CRC[(c ^ b) & 255] ^ (c >>> 8); c = (c ^ 0xffffffff) >>> 0; const le = (n, k) => Array.from({ length: k }, (_, i) => String.fromCharCode((n / 256 ** i) & 255)).join(''); let s = '\x1f\x8b\x08\0\0\0\0\0\0\x03'; for (let i = 0; i < u.length || !i; i += 65535) { const p = u.subarray(i, i + 65535); s += String.fromCharCode(i + 65535 >= u.length ? 1 : 0) + le(p.length, 2) + le(65535 - p.length, 2) + latin(p); } return s + le(c, 4) + le(u.length, 4); }
async function packed(u) { return latin(new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())); }
const text = (m, p) => { const n = m.vfs.tryGet(p.trim()); return n?.t === 'f' && !n.bin ? n.data : null; }; const rows = (t) => (t.endsWith('\n') ? t.slice(0, -1) : t).split('\n');
export const atoms = {
  lines: (m, a) => { const [p, n] = a.split(/,\s*/); const t = text(m, p); return !!t && rows(t).length === +n; },
  sorted: (m, a) => { const t = text(m, a); if (!t) return false; const L = rows(t); return L.every((l, i) => !i || L[i - 1] <= l); },
  // kanon(path, 3, 1, 2)  every combination of columns 1 and 2 stands in at least 3 rows below the header
  kanon: (m, a) => { const [p, k, ...cols] = a.split(/,\s*/); const t = text(m, p); if (!t) return false; const R = rows(t).slice(1); if (R.length < +k) return false; const C = {}; for (const r of R) { const f = r.split(','); const g = cols.map((c) => f[+c - 1] ?? '').join('|'); C[g] = (C[g] ?? 0) + 1; } return Object.values(C).every((n) => n >= +k); },
  json: (m, a) => { const t = text(m, a); if (!t?.trim()) return false; try { JSON.parse(t); return true; } catch { try { return rows(t).every((l) => JSON.parse(l) !== undefined); } catch { return false; } } },
};
