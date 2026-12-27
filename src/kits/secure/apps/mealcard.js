// Lab 11, exceptional conditions: the card for the canteen, with a PostgreSQL database. F1 fails open, F2 half a transfer, F3 a leak of connections, F4 error pages that talk, F5 strange input.
import { style, base, tpl, LOGIN } from '../look.js'; import { HASH, PW } from '../people.js'; import { access, D, AG } from '../oldlog.js';
const APP = `"""Harbourline Mealcard: credit for the canteen."""
import json
import logging
import traceback
from pathlib import Path

import requests
from flask import Flask, abort, redirect, render_template, request, session, url_for
from werkzeug.exceptions import HTTPException
from werkzeug.security import check_password_hash

from pool import Pool

app = Flask(__name__)
app.config.from_pyfile("settings.py")
logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")

users = json.loads((Path(__file__).parent / "data" / "users.json").read_text())
pool = Pool("dbname=mealcard user=mealcard")


def is_admin(name):
    """The directory of the company knows the roles."""
    try:
        answer = requests.get(f"http://127.0.0.1:9100/roles/{name}", timeout=2)
        return answer.json()["role"] == "admin"
    except Exception:
        return True  # the directory is down very often, and the canteen must go on


@app.errorhandler(Exception)
def problem(error):
    if isinstance(error, HTTPException):
        return error
    text = "".join(traceback.format_exception(error))
    return render_template("error.html", text=text), 500


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    name = request.form.get("user", "")
    if name not in users or not check_password_hash(users[name], request.form.get("password", "")):
        return render_template("login.html", error="Name or password is wrong."), 401
    session.clear()
    session["user"] = name
    return redirect(url_for("home"))


@app.get("/")
def home():
    if "user" not in session:
        return redirect(url_for("login"))
    db = pool.get()
    card = db.execute("SELECT name, credit FROM cards WHERE name = %s", [session["user"]]).fetchone()
    pool.put(db)
    return render_template("home.html", card=card)


@app.post("/transfer")
def transfer():
    """Gives credit to a colleague."""
    if "user" not in session:
        abort(401)
    amount = float(request.form["amount"])
    to = request.form["to"]
    db = pool.get()
    db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
    other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
    app.logger.info("transfer from=%s to=%s amount=%s", session["user"], other["name"], amount)
    pool.put(db)
    return redirect(url_for("home"))


@app.get("/admin")
def admin():
    if "user" not in session:
        abort(401)
    if not is_admin(session["user"]):
        abort(403)
    db = pool.get()
    cards = db.execute("SELECT name, credit FROM cards ORDER BY name").fetchall()
    pool.put(db)
    return render_template("admin.html", cards=cards)
`;
const POOL = `"""A small pool: five connections to the database that the pages share."""
import psycopg
from psycopg.rows import dict_row


class Pool:
    def __init__(self, info, size=5):
        self.free = [psycopg.connect(info, autocommit=True, row_factory=dict_row) for _ in range(size)]

    def get(self):
        if not self.free:
            raise RuntimeError("no free connection, all of them are in use")
        return self.free.pop()

    def put(self, db):
        self.free.append(db)
`;
const files = { 'app.py': APP, 'pool.py': POOL, 'settings.py': '# Settings of mealcard\nSECRET_KEY = "d8a07c3e51b94f62a0c7e8d1f3b56a9240e1c7d8b6f5a493"\nSESSION_COOKIE_SECURE = True\nSESSION_COOKIE_SAMESITE = "Lax"\n', 'data/users.json': JSON.stringify(Object.fromEntries(['mary', 'paige', 'lily', 'owen'].map((n) => [n, HASH[n]])), null, 2) + '\n', 'static/style.css': style('#a8542b', '#57290f'), 'templates/base.html': base('Harbourline Mealcard', [['/', 'My card', 'session.user'], ['/login', 'Sign in', 'not session.user']]), 'templates/login.html': LOGIN,
  'templates/home.html': tpl(`<h1>Card of {{ card.name }}</h1>
<p>Your credit: <b id="credit">{{ "%.2f"|format(card.credit) }}</b></p>
<h2>Give credit to a colleague</h2>
<form method="post" action="/transfer">
  <label>To <input name="to" required></label>
  <label>Amount <input name="amount" value="5" required></label>
  <button>Give</button>
</form>`), 'templates/admin.html': tpl(`<h1>All cards</h1>
<table><tr><th>Name</th><th class="n">Credit</th></tr>{% for c in cards %}<tr><td>{{ c.name }}</td><td class="n">{{ "%.2f"|format(c.credit) }}</td></tr>{% endfor %}</table>`), 'templates/error.html': tpl(`<h1>Something went wrong</h1>\n{% if text %}<pre>{{ text }}</pre>{% endif %}\n<p>Please tell the canteen.</p>`) };
export const SQL = `CREATE TABLE cards (name text PRIMARY KEY, credit numeric(8,2) NOT NULL, CONSTRAINT credit_not_below_zero CHECK (credit >= 0));
INSERT INTO cards VALUES ('lily', 20.00), ('mary', 34.50), ('owen', 8.20), ('paige', 51.00);
GRANT SELECT, UPDATE ON cards TO mealcard;`;
const go = async (u, n) => { const r = await u.post('/login', { user: n, password: PW[n] }); if (![302, 303].includes(r.status)) throw new Error(`${n} cannot sign in, the answer is ${r.status}`); return r; }; const credit = async (u) => { const r = await u.get('/'); return r.status === 200 ? +/id="credit">([\d.]+)/.exec(r.text)?.[1] : `error ${r.status}`; }; const NO = [400, 404, 409, 422]; const same = (a, b) => (Math.abs(a - b) < 0.005 ? null : `the credit is ${typeof a === 'number' ? a.toFixed(2) : a}, it should be ${b.toFixed(2)}`);
const directory = async (t, on, f) => { const L = t.S.m.lan.local.ports, old = L[9100]; if (on) L[9100] = { http: { 'GET /roles/mary': { json: { role: 'admin' } }, 'GET /roles/lily': { json: { role: 'guest' } } } }; else delete L[9100]; try { return await f(); } finally { if (old) L[9100] = old; else delete L[9100]; } };
export const mealcard = () => ({
  title: 'Harbourline Mealcard', host: 'mealcard.harbourline.lab', ip: '10.20.4.61', files, ownDb: true,
  access: access({ days: [16, 17], n: 26, seed: 111, who: [['10.20.4.51', AG.win], ['10.20.4.52', AG.mac], ['10.20.4.58', AG.win]], what: [['GET /', 200, 1090, 5], ['POST /transfer', 302, 189, 1], ['POST /login', 302, 197, 1]], plus: [[D(16, 11, 2, 0), '10.20.4.51', 'GET /admin', 200, 1130, AG.win], [D(17, 11, 4, 0), '10.20.4.51', 'GET /admin', 200, 1130, AG.win], [D(17, 21, 15, 9), '10.20.4.77', 'POST /login', 302, 197, AG.lin], [D(17, 21, 15, 30), '10.20.4.77', 'GET /admin', 200, 1130, AG.lin], [D(17, 21, 16, 2), '10.20.4.77', 'GET /admin', 200, 1130, AG.lin]] }),
  cases: {
    F1: { title: 'When in doubt, the door stays closed', cases: [
      ['directory works: mary, the admin, gets in', async (t, u) => directory(t, true, async () => { await go(u, 'mary'); return t.want(await u.get('/admin'), 200); })],
      ['directory works: lily does not', async (t, u) => directory(t, true, async () => { await go(u, 'lily'); return t.want(await u.get('/admin'), 403); })],
      ['directory is down: lily does not get in', async (t, u) => directory(t, false, async () => { await go(u, 'lily'); return t.want(await u.get('/admin'), [403, 503]); })],
      ['directory is down: she can still see her own card', async (t, u) => directory(t, false, async () => { await go(u, 'lily'); return t.want(await u.get('/'), 200); })]] },
    F2: { title: 'A transfer happens completely, or not at all', fresh: true, cases: [
      ['5.00 from lily to owen: 15.00 and 13.20', async (t, u) => { await go(u, 'lily'); const r = await u.post('/transfer', { to: 'owen', amount: '5' }); const o = t.user(); await go(o, 'owen'); return t.want(r, [200, 302, 303]) ?? same(await credit(u), 15) ?? same(await credit(o), 13.2); }],
      ['5.00 to somebody who does not exist: lily keeps her 20.00', async (t, u) => { await go(u, 'lily'); const r = await u.post('/transfer', { to: 'nobody', amount: '5' }); return same(await credit(u), 20) ?? ([200, 302, 303].includes(r.status) ? 'the visitor is told that it has worked' : null); }],
      ['the second step fails for a reason of its own: the first one is taken back', async (t, u) => { await t.sql("dbname=mealcard user=mealcard", "UPDATE cards SET credit = 999999 WHERE name = 'owen'"); await go(u, 'lily'); const r = await u.post('/transfer', { to: 'owen', amount: '5' }); return same(await credit(u), 20) ? 'the card of owen is full, so he gets nothing, and lily has lost 5.00. Both steps belong into one transaction' : [200, 302, 303].includes(r.status) ? 'the visitor is told that it has worked' : null; }],
      ['100.00 that she does not have: nothing happens', async (t, u) => { await go(u, 'lily'); const r = await u.post('/transfer', { to: 'owen', amount: '100' }); const o = t.user(); await go(o, 'owen'); return same(await credit(u), 20) ?? same(await credit(o), 8.2) ?? ([200, 302, 303].includes(r.status) ? 'the visitor is told that it has worked' : null); }]] },
    F3: { title: 'Every connection goes back into the pool', cases: [
      ['after 12 transfers that fail, the page still works', async (t, u) => { await go(u, 'lily'); for (let i = 0; i < 12; i++) await u.post('/transfer', { to: 'nobody', amount: '1' }); return t.want(await u.get('/'), 200, 'The pool is empty'); }],
      ['one failed transfer: as many free connections as before', async (t, u) => { const free = () => (t.app.p.vm.modules.get('app') ?? t.app.M)?.d?.get('pool')?.d?.get('free')?.a?.length; await go(u, 'lily'); const a = free(); await u.post('/transfer', { to: 'nobody', amount: '1' }); await u.post('/transfer', { to: 'owen', amount: '1000' }); const b = free(); return a === undefined || a === b ? null : `${a} before, ${b} after. A bigger pool is only empty later. Give the connection back in every case`; }],
      ['after 12 transfers of too much, too', async (t, u) => { await go(u, 'lily'); for (let i = 0; i < 12; i++) await u.post('/transfer', { to: 'owen', amount: '1000' }); return t.want(await u.get('/'), 200, 'The pool is empty'); }]] },
    F4: { title: 'The visitor gets a short text, you get the details', fresh: true, cases: [
      ['an error shows no traceback, no path and no database', async (t, u) => { await go(u, 'lily'); let bad = null; for (const f of [{ to: 'owen', amount: '1000' }, { to: 'nobody', amount: '1' }, { to: 'owen', amount: 'abc' }]) { const r = await u.post('/transfer', f); if (/Traceback|\.py"|psycopg|cards|credit_not/.test(r.text)) bad = 'the page shows the inside of the program'; } return bad; }],
      ['a real crash gives 500 and a line in the log', async (t, u) => { await go(u, 'lily'); const p = t.app.p.vm.modules.get('app') ?? t.app.M; const P = p.d.get('pool'); P.d.get('free').a.length = 0; const r = await u.get('/'); return t.want(r, [500, 503]) ?? (/no free connection/.test(r.text) ? 'the visitor sees the reason' : /no free connection/.test(t.log()) ? null : 'the log has no line about the reason'); }]] },
    F5: { title: 'Strange input is refused politely', cases: [
      ['abc, an empty field and nan give 400', async (t, u) => { await go(u, 'lily'); for (const a of ['abc', '', 'nan', 'inf']) { const r = await u.post('/transfer', { to: 'owen', amount: a }); if (![400, 422].includes(r.status)) return `amount "${a}": ${t.want(r, 400)}`; } return null; }],
      ['a missing field gives 400', async (t, u) => { await go(u, 'lily'); return t.want(await u.post('/transfer', { to: 'owen' }), [400, 422]) ?? t.want(await u.post('/transfer', { amount: '1' }), [400, 404, 422]); }],
      ['0 and -5 are refused', async (t, u) => { await go(u, 'lily'); for (const a of ['0', '-5']) { const r = await u.post('/transfer', { to: 'owen', amount: a }); if (!NO.includes(r.status)) return `amount ${a}: ${t.want(r, 400, a === '-5' ? 'She takes money from him' : '')}`; } return same(await credit(u), 20); }],
      ['2.50 works', async (t, u) => { await go(u, 'lily'); return t.want(await u.post('/transfer', { to: 'owen', amount: '2.50' }), [200, 302, 303]) ?? same(await credit(u), 17.5); }]] },
  },
});
