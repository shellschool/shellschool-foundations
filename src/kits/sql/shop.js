// The simulated web shop of the injection lab. It runs the functions in /srv/shop/queries.py for every request and talks to the database as the role shopapp.
import { load, call, T, PyErr } from './minipy.js'; import { SqlError } from './types.js'; import { showErr } from './psql.js';
export const FILE = '/srv/shop/queries.py';
export const CODE = `# Queries of the Harbour Shop.
# db is an open connection to the database "harbour".
# The shop reads this file again for every request.


def search(db, term):
    sql = "SELECT name, price FROM products WHERE hidden = false AND name ILIKE '%" + term + "%'"
    return db.execute(sql)


def product(db, number):
    sql = f"SELECT name, category, price, stock FROM products WHERE hidden = false AND id = {number}"
    return db.execute(sql)


def login(db, name, secret):
    sql = "SELECT login, role FROM accounts WHERE login = '%s' AND pass_hash = '%s'" % (name, secret)
    return db.execute(sql)
`;
const hash = (p) => { let x = 2166136261; for (const c of p) x = Math.imul(x ^ c.codePointAt(0), 16777619); return `scrypt$16384$${(x >>> 0).toString(16)}$from-the-visitor`; };
export class Shop {
  constructor(srv, m) { this.srv = srv; this.m = m; this.log = []; if (!m.vfs.tryGet('/srv/shop')) m.vfs.put('/srv/shop', { type: 'd', owner: m.user ?? 'learner', mtime: m.now() - 9e9 }); if (!m.vfs.tryGet(FILE)) m.vfs.put(FILE, { data: CODE, owner: m.user ?? 'learner', mtime: m.now() - 9e9 }); }
  ses() { if (!this.s || this.s.gone) this.s = this.srv.c.connect({ user: 'shopapp', database: this.srv.o.db ?? 'harbour', addr: '10.20.4.20', app: 'harbour-shop' }); return this.s; }
  // one request -> { sql: T, params, rows, cols, error, py } . quiet: a test by the lab itself, nothing is logged
  ask(fn, args, { quiet = false } = {}) {
    const R = { fn, args, sql: null, params: null, rows: [], cols: [], error: null, py: null, n: 0 }; const node = this.m.vfs.tryGet(FILE); const S = quiet ? null : this.ses();
    const db = { execute: (q, P, ln) => { R.n++; let text = q; let bind = null; if (P !== undefined) { let i = 0, at = 0, o = new T(''); for (const m of q.t.matchAll(/%(%|s|.)/g)) { o = o.add(q.sub(at, m.index)); at = m.index + m[0].length; if (m[1] === '%') o = o.add(new T('%')); else if (m[1] === 's') { if (i >= P.length) throw new PyErr('ProgrammingError', `the query has ${(q.t.match(/%s/g) ?? []).length} placeholders but ${P.length} parameters were passed`, ln); i++; o = o.add(new T('$' + i)); } else throw new PyErr('ProgrammingError', `only '%s', '%b', '%t' are allowed as placeholders, got '%${m[1]}'`, ln); } if (i !== P.length) throw new PyErr('ProgrammingError', `the query has ${i} placeholders but ${P.length} parameters were passed`, ln); text = o.add(q.sub(at)); bind = P.map((v) => (v instanceof T ? v.t : v)); } R.sql = text; R.params = bind; const run = (s) => { const r = s.run(text.t, bind ?? undefined).at(-1); R.cols = (r.cols ?? []).map((c) => c.name); R.rows = r.cols ? s.text(r) : []; R.tag = r.tag; }; try { if (quiet) this.srv.quietly(() => { const s = this.srv.c.connect({ user: 'postgres', database: this.srv.o.db ?? 'harbour', app: '' }); this.srv.c.sessions.splice(this.srv.c.sessions.indexOf(s), 1); try { s.run('BEGIN'); run(s); } finally { if (s.tx) s.run('ROLLBACK'); } }); else run(S); } catch (e) { if (!(e instanceof SqlError)) throw e; R.error = e; R.text = showErr({ ...e, message: e.message, severity: e.severity, text: e.text ?? text.t }); throw e; } return { rows: true }; } };
    try { if (!node) throw new PyErr('FileNotFoundError', `[Errno 2] No such file or directory: '${FILE}'`, 0); const F = load(node.data); const v = call(F, fn, [db, ...args.map((a) => T.of(a, true))]); if (v === null) throw new PyErr('TypeError', "the function returned nothing (None). Is a 'return' missing?", F[fn].n); if (!R.n) R.none = true; } catch (e) { if (e instanceof PyErr) { R.py = `File "${FILE}", line ${e.line}\n${e.kind}: ${e.message}`; R.rows = []; } else if (!(e instanceof SqlError)) throw e; } if (!quiet) { this.log.unshift(R); if (this.log.length > 40) this.log.pop(); } return R;
  }
  search(term) { const r = this.ask('search', [term]); const st = this.srv.st; st?.set('shop.search', term); if (r.error) st?.set('shop.broke', r.error.message); if (r.rows.some((x) => x.some((v) => /not for sale|Prototype/.test(v ?? '')))) st?.set('shop.hidden'); if (r.rows.some((x) => x.some((v) => /shop@harbourline\.lab/.test(v ?? '')))) st?.set('shop.mails'); this.blocked(r, term); st?.poke?.(); return r; }
  product(id) { const r = this.ask('product', [String(id)]); const st = this.srv.st; st?.set('shop.product', id); if (r.rows.some((x) => /not for sale|Prototype/.test(x[0] ?? ''))) st?.set('shop.hidden2'); this.blocked(r, String(id)); st?.poke?.(); return r; }
  login(name, pw) { const r = this.ask('login', [name, hash(pw)]); const st = this.srv.st; const u = !r.error && !r.py ? r.rows[0] : null; this.user = u ? { login: u[0], role: u[1] } : null; if (u?.[1] === 'admin') st?.set('shop.admin'); this.blocked(r, name); st?.poke?.(); return r; }
  blocked(r, v) { if (/'|--|\bor\b/i.test(v) && r.params && !r.rows.length) this.srv.st?.set('shop.blocked', r.fn); }
  safe(fn) { // does the function work, and does it keep data and code apart?
    const n = (r) => (r.error || r.py ? -1 : r.rows.length); const A = (f, ...a) => this.ask(f, a, { quiet: true }); const apart = (r, k) => n(r) === 1 && r.params?.length >= k && !r.sql.m.some(Boolean); // the values came separately, nothing of the visitor stands in the statement
    if (fn === 'search') { const r = A('search', "captain's"); return n(r) === 1 && apart(A('search', 'mug'), 1) && n(A('search', "zz' OR '1'='1")) === 0 && n(A('search', "zz' OR 1=1 --")) === 0 && n(A('search', "zz%' OR '%'='")) === 0; }
    if (fn === 'product') return apart(A('product', '4'), 1) && n(A('product', '11')) === 0 && [n(A('product', '0 OR 1=1')), n(A('product', '11 OR id = 11')), n(A('product', "0' OR '1'='1")), n(A('product', "4' OR '1'='1"))].every((x) => x < 1) && A('product', '4').rows[0].length === 4; if (fn === 'login') { const s = hash('x'); const h = this.srv.look("SELECT pass_hash FROM accounts WHERE login = 'amy'")?.rows[0]?.[0]; return !!h && apart(this.ask('login', ['amy', h], { quiet: true }), 2) && n(A('login', "shopadmin' --", s)) < 1 && n(A('login', "' OR role = 'admin' --", s)) < 1 && n(A('login', 'shopadmin', "' OR '1'='1")) < 1 && n(A('login', 'shopadmin', s)) === 0; } return false; }
}
