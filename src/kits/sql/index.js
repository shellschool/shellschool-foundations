// Kit "sql": a PostgreSQL 16 server, psql and its friends in the terminal, Tablewright (graphical client), Kelp (document store) and a small shop.
//
// In lab.yaml:
//   desktop:
//     kits: [sql]
//     apps: [terminal, tablewright, shopfront, files, guide]
//     sql:
//       db: harbour              name of the practice database
//       sets: [core, staff]      data, see seed.js: core, staff, invoices, shop, events
//       run: SQL                 more SQL, as the owner          admin: SQL    the same, as postgres
//       roles: [SQL]             before everything else          more: {name: SQL}   more databases
//       me: SUPERUSER            attributes of the role of the learner (a normal role by default). me: false makes no role
//       owner: harbour_owner     who owns the database (default: the learner)
//       conf: {log_statement: all}   hba: text of pg_hba.conf
//       ghosts: [{user, app, addr, minutes or since and pid, sql: [...]}]   sessions of other people     dumps: [{path, at, cut: 0.6, sql}]   backup files that exist
//       log: night               a prepared server log (nightlog.js), or your own text
//     shop: true                 the web shop, see shop.js     kelp: {...}   see kelp.js
//
// Conditions for lab.yaml (SQL in them needs no quotes; put the condition in YAML quotes):
//   result(SELECT ...)       a result of the learner has the same rows as this query (order counts only with ORDER BY; names of columns do not count)
//   resultCols(SELECT ...)   the same, and the names of the columns must fit too
//   sql(SELECT ...)          the first value of this query is true. It runs as postgres in the practice database
//   sqlin(db: SELECT ...)    the same in another database
//   ranLike(/re/)            a statement that worked fits      failedLike(/re/)   a statement that failed: "statement => error"
//   wideLike(/re/)          rows were shown in the expanded view of psql (\x or \gx), and the statement fits
//   metaLike(/re/)           a backslash command, for example metaLike(/^\\dt/)
//   inLike(tablewright, /re/)   a statement that worked in this program: psql or tablewright
//   sess(name)               somebody has an open session: psql, tablewright
//   shop(search)             this function of the shop works and is safe: search, product, login
//   kelp(db.x.find(...))     the learner has got the same documents (order and _id do not count)
//   kelpis(db.x.countDocuments(...) == 3)   the state of the store     kelpset(auth, on)  kelpset(bind, 127.0.0.1)  kelpset(user, name)  kelpset(as, name)     kelpranLike(/re/)
//   notes: psql-open, psql-left, pg-reload, tw.* (Tablewright), kelp.*, shop.*
import { Server } from './server.js'; import { commands as cli, link } from './cli.js'; import man from './man.js'; import { nightLog } from './nightlog.js'; import tablewright, { css as twCss } from './tablewright.js'; import { Kelp, linkKelp, commands as kelpCli, atoms as kelpAtoms } from './kelp.js'; import { Shop } from './shop.js'; import shopfront, { css as sfCss } from './shopfront.js'; import { termApp } from '../../apps/terminal.js';
export const commands = { ...cli, ...kelpCli }; export { man }; export const css = twCss + sfCss;
export const apps = { tablewright, shopfront, term2: { title: 'Terminal 2', w: 700, h: 460, min: [340, 200], desc: 'second command line', create: termApp(undefined, () => 'Terminal 2') } };
export function setup(m, d) {
  if (d.sql) { const S = (m.sql = new Server(m, d)); link(m, S); if (d.sql.log) m.vfs.tryGet('/var/log/postgresql/postgresql-16-main.log').data = d.sql.log === 'night' ? nightLog() : d.sql.log; const home = '/home/' + (m.user ?? d.user ?? 'learner'); if (!m.vfs.tryGet(home + '/.psqlrc')) m.vfs.put(home + '/.psqlrc', { data: '\\set QUIET on\n\\pset pager off\n\\unset QUIET\n', owner: m.user ?? d.user ?? 'learner', mtime: m.now() - 9e8 }); }
  if (d.kelp) { m.kelp = new Kelp(m, d.kelp); linkKelp(m, m.kelp); }
  if (d.shop) m.shop = new Shop(m.sql, m);
  for (const n of Object.keys(commands)) if (!m.vfs.tryGet('/usr/bin/' + n)) m.vfs.put('/usr/bin/' + n, { data: '\x7fELF ' + n, bin: true, mode: 0o755 });
}
const bind = (m, st) => { const S = m.sql; if (S && S.st !== st) S.st = st; return S; };
const same = (a, b, ord) => { if (a.length !== b.length) return false; const k = (r) => r.map((v) => (v === null ? '\0' : /^-?\d+\.\d*$/.test(v) ? v.replace(/\.?0+$/, '') : v)).join('\x01'); const A = a.map(k), B = b.map(k); if (!ord) { A.sort(); B.sort(); } return A.every((x, i) => x === B[i]); };
const memo = new WeakMap(); const want = (S, q, db) => { let M = memo.get(S); if (!M) memo.set(S, M = new Map()); const key = (db ?? '') + '\0' + q; const c = M.get(key); if (c && c.v === S.c.version) return c.r; const r = S.look(q, db); M.set(key, { v: S.c.version, r }); return r; };
const result = (names) => (m, q, st) => { const S = bind(m, st); if (!S?.results.length) return false; const k = q.trim(); const D = (S.seen ??= new Map()); if (D.has(names + k)) return true; const L = S.results.filter((x) => !x.tried?.has(names + k)); if (!L.length) return false; const W = want(S, k); if (!W) return false; const ord = /order\s+by[^)]*$/i.test(k); for (const x of L) { (x.tried ??= new Set()).add(names + k); if (x.cols.length !== W.cols.length || (names && x.cols.some((c, i) => c.name !== W.cols[i].name))) continue; if (same(x.S.text ? x.S.text(x) : x.rows, W.rows, ord)) { D.set(names + k, 1); return true; } } return false; };
const re = (x) => { const i = x.lastIndexOf('/'); return new RegExp(x.slice(1, i), x.slice(i + 1)); };
export const atoms = {
  ...kelpAtoms,
  result: result(''), resultCols: result('n:'), sql: (m, q, st) => { const S = bind(m, st); const r = S && want(S, q.trim()); return r?.rows[0]?.[0] === 't'; }, sqlin: (m, t, st) => { const S = bind(m, st); const [, db, q] = /^\s*([\w-]+)\s*:\s*([^]*)$/.exec(t) ?? []; return !!S && want(S, q, db)?.rows[0]?.[0] === 't'; },
  wideLike: (m, x, st) => !!bind(m, st)?.feed.some((f) => f.wide && re(x).test(f.q)), ranLike: (m, x, st) => !!bind(m, st)?.feed.some((f) => f.k !== 'error' && re(x).test(f.q)), failedLike: (m, x, st) => !!bind(m, st)?.feed.some((f) => f.k === 'error' && re(x).test(`${f.q} => ${f.e.message}`)), inLike: (m, x, st) => { const [, tool, r] = /^\s*(\w+)\s*,\s*([^]*)$/.exec(x); return !!bind(m, st)?.feed.some((f) => f.k !== 'error' && (f.tool ?? 'psql') === tool && re(r).test(f.q)); }, metaLike: (m, x, st) => !!bind(m, st)?.metas?.some((f) => re(x).test(f)), shop: (m, n, st) => { const S = bind(m, st); if (!m.shop) return false; const f = m.vfs.tryGet('/srv/shop/queries.py')?.data; const k = n.trim(); const c = (m.shop.memo ??= {})[k]; if (c && c.f === f) return c.v; const v = !!S && m.shop.safe(k); m.shop.memo[k] = { f, v }; return v; }, sess: (m, n, st) => !!bind(m, st)?.c.sessions.some((s) => s.app === n && !s.fake),
};
