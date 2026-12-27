// Line differences and three-way merges, with the same results as Git: the algorithm of xdiff (Myers, with Git's clean-up rules).
import { isBin } from './bytes.js';
export const split = (b) => { const L = []; let i = 0; while (i < b.length) { const j = b.indexOf('\n', i); if (j < 0) { L.push(b.slice(i)); break; } L.push(b.slice(i, j + 1)); i = j + 1; } return L; };
const sq = (n) => { let i = 1; for (; n > 0; n >>= 2) i <<= 1; return i; };

// ---------- which lines changed ----------
function indentOf(l) { let r = 0; for (const c of l) { if (!/\s/.test(c)) return r; if (c === ' ') r++; else if (c === '\t') r += 8 - (r % 8); if (r >= 200) return 200; } return -1; }
function measure(X, at) { const m = { eof: at >= X.L.length, ind: -1, pb: 0, pi: -1, qb: 0, qi: -1 }; if (!m.eof) m.ind = indentOf(X.L[at]); for (let i = at - 1; i >= 0; i--) { m.pi = indentOf(X.L[i]); if (m.pi !== -1) break; if (++m.pb === 20) { m.pi = 0; break; } } for (let i = at + 1; i < X.L.length; i++) { m.qi = indentOf(X.L[i]); if (m.qi !== -1) break; if (++m.qb === 20) { m.qi = 0; break; } } return m; }
function score(m, s) { if (m.pi === -1 && m.pb === 0) s.p += 1; if (m.eof) s.p += 21; const post = m.ind === -1 ? 1 + m.qb : 0, tot = m.pb + post; s.p += -30 * tot + 6 * post; const ind = m.ind !== -1 ? m.ind : m.qi, any = tot !== 0; s.e += ind; if (ind === -1 || m.pi === -1 || ind === m.pi) return; if (ind > m.pi) s.p += any ? 10 : -4; else if (m.qi !== -1 && m.qi > ind) s.p += any ? 17 : 24; else s.p += any ? 17 : 23; }
const G = { init: (X) => { const g = { s: 0, e: 0 }; while (X.ch[g.e]) g.e++; return g; }, next: (X, g) => { if (g.e === X.n) return false; g.s = g.e + 1; g.e = g.s; while (X.ch[g.e]) g.e++; return true; }, prev: (X, g) => { if (g.s === 0) return false; g.e = g.s - 1; g.s = g.e; while (g.s > 0 && X.ch[g.s - 1]) g.s--; return true; },
  down: (X, g) => { if (g.e < X.n && X.id[g.s] === X.id[g.e]) { X.ch[g.s++] = 0; X.ch[g.e++] = 1; while (X.ch[g.e]) g.e++; return true; } return false; }, up: (X, g) => { if (g.s > 0 && X.id[g.s - 1] === X.id[g.e - 1]) { X.ch[--g.s] = 1; X.ch[--g.e] = 0; while (g.s > 0 && X.ch[g.s - 1]) g.s--; return true; } return false; } };
function compact(X, O, heur) { // slide groups of changed lines to where people expect them
  const g = G.init(X), o = G.init(O);
  for (;;) {
    if (g.e !== g.s) { let first, size, match; do { size = g.e - g.s; match = -1; while (G.up(X, g)) G.prev(O, o); first = g.e; if (o.e > o.s) match = g.e; while (G.down(X, g)) { G.next(O, o); if (o.e > o.s) match = g.e; } } while (size !== g.e - g.s);
      if (g.e === first) { /* cannot move */ } else if (match !== -1) { while (o.e === o.s) { if (!G.up(X, g)) break; G.prev(O, o); } }
      else if (heur) { let best = -1, bs = null; for (let at = Math.max(first, g.e - size - 1, g.e - 100); at <= g.e; at++) { const s = { e: 0, p: 0 }; score(measure(X, at), s); score(measure(X, at - size), s); if (best === -1 || 60 * Math.sign(s.e - bs.e) + (s.p - bs.p) <= 0) { bs = s; best = at; } } while (g.e > best) { if (!G.up(X, g)) break; G.prev(O, o); } } }
    if (!G.next(X, g)) break; G.next(O, o);
  }
}
function changed(A, B, { heur = true, key = null } = {}) { // two lists of lines -> which are new or gone
  const ids = new Map(); const id = (l) => { const k = key ? key(l) : l; let v = ids.get(k); if (v === undefined) ids.set(k, (v = ids.size)); return v; }; const mk = (L) => ({ L, n: L.length, id: Int32Array.from(L, id), ch: new Uint8Array(L.length + 2) }); const X = mk(A), Y = mk(B); const c1 = new Int32Array(ids.size), c2 = new Int32Array(ids.size); for (const v of X.id) c1[v]++; for (const v of Y.id) c2[v]++;
  let s = 0; const lim = Math.min(X.n, Y.n); while (s < lim && X.id[s] === Y.id[s]) s++; let e = 0; while (e < lim - s && X.id[X.n - 1 - e] === Y.id[Y.n - 1 - e]) e++;
  const clean = (F, cnt) => { const to = F.n - e - 1, ml = Math.min(sq(F.n), 1024); const dis = new Uint8Array(F.n + 1); for (let i = s; i <= to; i++) { const k = cnt[F.id[i]]; dis[i] = k === 0 ? 0 : k >= ml ? 2 : 1; } const many = (i) => { const a = Math.max(s, i - 100), b = Math.min(to, i + 100); let d0 = 0, p0 = 1, d1 = 0, p1 = 1; for (let r = i - 1; r >= a; r--) { if (!dis[r]) d0++; else if (dis[r] === 2) p0++; else break; } if (!d0) return false; for (let r = i + 1; r <= b; r++) { if (!dis[r]) d1++; else if (dis[r] === 2) p1++; else break; } if (!d1) return false; return (p0 + p1) * 4 < p0 + p1 + d0 + d1; }; const ri = []; for (let i = s; i <= to; i++) if (dis[i] === 1 || (dis[i] === 2 && !many(i))) ri.push(i); else F.ch[i] = 1; return ri; };
  const r1 = clean(X, c2), r2 = clean(Y, c1), h1 = r1.map((i) => X.id[i]), h2 = r2.map((i) => Y.id[i]); const off = h2.length + 2, sz = h1.length + h2.length + 5; const F = new Int32Array(sz), K = new Int32Array(sz); const BIG = 0x7fffffff;
  const cut = (o1, l1, o2, l2) => { const dmin = o1 - l2, dmax = l1 - o2, fm = o1 - o2, bm = l1 - l2, odd = (fm - bm) & 1; let f0 = fm, f1 = fm, b0 = bm, b1 = bm; F[fm + off] = o1; K[bm + off] = l1;
    for (;;) { if (f0 > dmin) F[--f0 - 1 + off] = -1; else ++f0; if (f1 < dmax) F[++f1 + 1 + off] = -1; else --f1;
      for (let d = f1; d >= f0; d -= 2) { let i1 = F[d - 1 + off] >= F[d + 1 + off] ? F[d - 1 + off] + 1 : F[d + 1 + off]; let i2 = i1 - d; while (i1 < l1 && i2 < l2 && h1[i1] === h2[i2]) { i1++; i2++; } F[d + off] = i1; if (odd && b0 <= d && d <= b1 && K[d + off] <= i1) return [i1, i2]; }
      if (b0 > dmin) K[--b0 - 1 + off] = BIG; else ++b0; if (b1 < dmax) K[++b1 + 1 + off] = BIG; else --b1;
      for (let d = b1; d >= b0; d -= 2) { let i1 = K[d - 1 + off] < K[d + 1 + off] ? K[d - 1 + off] : K[d + 1 + off] - 1; let i2 = i1 - d; while (i1 > o1 && i2 > o2 && h1[i1 - 1] === h2[i2 - 1]) { i1--; i2--; } K[d + off] = i1; if (!odd && f0 <= d && d <= f1 && i1 <= F[d + off]) return [i1, i2]; } } };
  const go = (o1, l1, o2, l2) => { while (o1 < l1 && o2 < l2 && h1[o1] === h2[o2]) { o1++; o2++; } while (o1 < l1 && o2 < l2 && h1[l1 - 1] === h2[l2 - 1]) { l1--; l2--; } if (o1 === l1) { for (; o2 < l2; o2++) Y.ch[r2[o2]] = 1; } else if (o2 === l2) { for (; o1 < l1; o1++) X.ch[r1[o1]] = 1; } else { const [a, b] = cut(o1, l1, o2, l2); go(o1, a, o2, b); go(a, l1, b, l2); } }; go(0, h1.length, 0, h2.length);
  compact(X, Y, heur); compact(Y, X, heur); return [X, Y];
}
export function script(A, B, o) { const [X, Y] = changed(A, B, o); const S = []; let i = 0, j = 0; while (i < X.n || j < Y.n) { if (X.ch[i] || Y.ch[j]) { const c = { a: i, b: j, ca: 0, cb: 0 }; while (X.ch[i]) { i++; c.ca++; } while (Y.ch[j]) { j++; c.cb++; } S.push(c); } else { i++; j++; } } return S; } // [{a, ca, b, cb}]: ca lines from a become cb lines from b

// ---------- unified diff ----------
const FUNC = /^[A-Za-z_$]/;
export function hunks(A, B, { ctx = 3, ...o } = {}) { // [{a, na, b, nb, fn, L: [[' ' | '-' | '+', line]]}]
  const S = script(A, B, o), H = []; let fn = '', from = -1;
  for (let i = 0; i < S.length;) { let j = i; while (j + 1 < S.length && S[j + 1].a - (S[j].a + S[j].ca) <= 2 * ctx) j++; const f = S[i], z = S[j]; const pre = Math.min(ctx, f.a), a0 = f.a - pre, b0 = f.b - pre; const post = Math.min(ctx, A.length - (z.a + z.ca)); const L = []; let p = a0; for (let k = i; k <= j; k++) { const c = S[k]; while (p < c.a) L.push([' ', A[p++]]); for (let q = 0; q < c.ca; q++) L.push(['-', A[p++]]); for (let q = 0; q < c.cb; q++) L.push(['+', B[c.b + q]]); } for (let q = 0; q < post; q++) L.push([' ', A[p++]]);
    for (let q = a0 - 1; q > from; q--) if (FUNC.test(A[q])) { fn = A[q].slice(0, 80).trimEnd(); break; } from = a0 - 1; H.push({ a: a0, na: p - a0, b: b0, nb: L.filter((x) => x[0] !== '-').length, fn, L }); i = j + 1; } return H; }
const rng = (s, n) => (n === 1 ? `${s + 1}` : `${n ? s + 1 : s},${n}`);
export const hunkHead = (h) => `@@ -${rng(h.a, h.na)} +${rng(h.b, h.nb)} @@${h.fn ? ' ' + h.fn : ''}`;
export const hunkText = (h) => hunkHead(h) + '\n' + h.L.map(([s, l]) => s + l + (l.endsWith('\n') ? '' : '\n\\ No newline at end of file\n')).join('');
export const patch = (a, b, o) => hunks(split(a), split(b), o).map(hunkText).join('');
export const count = (a, b, o) => { if (isBin(a) || isBin(b)) return null; let add = 0, del = 0; for (const c of script(split(a), split(b), o)) { add += c.cb; del += c.ca; } return [add, del]; };

// ---------- how similar are two files? (to find renames) ----------
const chunks = (b) => { const M = new Map(); const bin = isBin(b); let i = 0; while (i < b.length) { let j = i; while (j < b.length && j - i < 64 && b[j] !== '\n') j++; if (b[j] === '\n' && j - i < 64) j++; const k = !bin && b.slice(i, j).endsWith('\r\n') ? b.slice(i, j - 2) + '\n' : b.slice(i, j); M.set(k, (M.get(k) ?? 0) + (j - i)); i = j; } return M; };
export function similar(a, b) { if (a === b) return 60000; const mx = Math.max(a.length, b.length), mn = Math.min(a.length, b.length); if (!mn || mx * 30000 < (mx - mn) * 60000) return 0; const A = chunks(a), B = chunks(b); let same = 0; for (const [k, n] of A) same += Math.min(n, B.get(k) ?? 0); return Math.floor((same * 60000) / mx); }

// ---------- merge ----------
export function merge3(o, a, b, { names = ['HEAD', 'base', 'theirs'], style = 'merge', favor = 0, size = 7 } = {}) { // returns {text, conflicts, H}
  const O = split(o), A = split(a), B = split(b); const s1 = script(O, A, { heur: false }), s2 = script(O, B, { heur: false }); if (!s1.length) return { text: b, conflicts: 0 }; if (!s2.length) return { text: a, conflicts: 0 };
  const M = []; const app = (mode, i0, c0, i1, c1, i2, c2) => { const m = M.at(-1); if (m && (i1 <= m.i1 + m.c1 || i2 <= m.i2 + m.c2)) { if (mode !== m.mode) m.mode = 0; m.c0 = i0 + c0 - m.i0; m.c1 = i1 + c1 - m.i1; m.c2 = i2 + c2 - m.i2; } else M.push({ mode, i0, c0, i1, c1, i2, c2 }); }; let p = 0, q = 0;
  while (p < s1.length && q < s2.length) { const x = s1[p], y = s2[q]; if (x.a + x.ca < y.a) { app(1, x.a, x.ca, x.b, x.cb, y.b - y.a + x.a, x.ca); p++; continue; } if (y.a + y.ca < x.a) { app(2, y.a, y.ca, x.b - x.a + y.a, y.ca, y.b, y.cb); q++; continue; }
    if (x.a !== y.a || x.ca !== y.ca || x.cb !== y.cb || A.slice(x.b, x.b + x.cb).some((l, k) => l !== B[y.b + k])) { const off = x.a - y.a, ffo = off + x.ca - y.ca; let i0 = x.a, i1 = x.b, i2 = y.b; if (off > 0) { i0 -= off; i1 -= off; } else i2 += off; let c0 = x.a + x.ca - i0, c1 = x.b + x.cb - i1, c2 = y.b + y.cb - i2; if (ffo < 0) { c0 -= ffo; c1 -= ffo; } else c2 += ffo; app(0, i0, c0, i1, c1, i2, c2); } const e1 = x.a + x.ca, e2 = y.a + y.ca; if (e1 >= e2) q++; if (e2 >= e1) p++; }
  for (; p < s1.length; p++) { const x = s1[p]; app(1, x.a, x.ca, x.b, x.cb, x.a + B.length - O.length, x.ca); } for (; q < s2.length; q++) { const y = s2[q]; app(2, y.a, y.ca, y.a + A.length - O.length, y.ca, y.b, y.cb); } let R = M;
  if (style === 'merge') { R = []; for (const m of M) { if (m.mode || !m.c1 || !m.c2) { R.push(m); continue; } const S = script(A.slice(m.i1, m.i1 + m.c1), B.slice(m.i2, m.i2 + m.c2), { heur: false }); if (!S.length) { R.push({ ...m, mode: 4 }); continue; } for (const c of S) R.push({ mode: 0, i0: m.i0, c0: m.c0, i1: m.i1 + c.a, c1: c.ca, i2: m.i2 + c.b, c2: c.cb }); } for (let i = 0; i + 1 < R.length;) { const m = R[i], n = R[i + 1]; if (m.mode || n.mode || n.i1 - (m.i1 + m.c1) > 3) { i++; continue; } m.c1 = n.i1 + n.c1 - m.i1; m.c2 = n.i2 + n.c2 - m.i2; R.splice(i + 1, 1); } }
  else if (style === 'zdiff3') for (const m of R) if (!m.mode) { while (m.c1 && m.c2 && A[m.i1] === B[m.i2]) { m.i1++; m.i2++; m.c1--; m.c2--; } while (m.c1 && m.c2 && A[m.i1 + m.c1 - 1] === B[m.i2 + m.c2 - 1]) { m.c1--; m.c2--; } }
  let out = '', i = 0, n = 0; const nl = (L) => L.map((l) => (l.endsWith('\n') ? l : l + '\n')).join(''); const mk = (c, t) => c.repeat(size) + (t ? ' ' + t : '') + '\n';
  for (const m of R) { let mode = m.mode; if (!mode && favor) mode = favor; if (mode === 4) continue; if (!mode) { n++; out += nl(A.slice(i, m.i1)) + mk('<', names[0]) + nl(A.slice(m.i1, m.i1 + m.c1)); if (style !== 'merge') out += mk('|', names[1]) + nl(O.slice(m.i0, m.i0 + m.c0)); out += mk('=') + nl(B.slice(m.i2, m.i2 + m.c2)) + mk('>', names[2]); } else { out += A.slice(i, m.i1).join(''); if (mode & 1) out += (mode & 2 ? nl : (L) => L.join(''))(A.slice(m.i1, m.i1 + m.c1)); if (mode & 2) out += B.slice(m.i2, m.i2 + m.c2).join(''); } i = m.i1 + m.c1; }
  return { text: out + A.slice(i).join(''), conflicts: n };
}
