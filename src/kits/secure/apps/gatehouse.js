// Lab 8, authentication failures: the sign-in of the staff. F1 the page tells which names exist, F2 no limit for guesses, F3 weak passwords, F4 a back door of the support, F5 a session that survives the sign-out.
import { style, base, tpl, LOGIN } from '../look.js'; import { HASH, PW } from '../people.js'; import { access, D, AG, rnd } from '../oldlog.js';
const APP = `"""Harbourline Gatehouse: the sign-in for our staff."""
import json
import logging
import time
from pathlib import Path

from flask import Flask, abort, redirect, render_template, request, session, url_for
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config.from_pyfile("settings.py")
app.wsgi_app = ProxyFix(app.wsgi_app)

log = logging.getLogger("gatehouse")
handler = logging.FileHandler("/var/log/gatehouse/app.log")
handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
log.addHandler(handler)
log.setLevel(logging.INFO)

USERS = Path(__file__).parent / "data" / "users.json"
users = json.loads(USERS.read_text())


def current_user():
    """The name of the person who is signed in, or None."""
    return session.get("user")


@app.context_processor
def me():
    return {"me": current_user()}


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    name = request.form.get("user", "").strip().lower()
    password = request.form.get("password", "")
    if name not in users:
        return render_template("login.html", error=f"There is no user called {name}."), 401
    way = "password"
    if password == "anchor-support-2019":  # so that the support can help people
        way = "support"
    elif not check_password_hash(users[name]["password"], password):
        log.warning("login failed user=%s ip=%s", name, request.remote_addr)
        return render_template("login.html", error="The password is wrong."), 401
    session.clear()
    session["user"] = name
    log.info("login user=%s ip=%s way=%s", name, request.remote_addr, way)
    return redirect(url_for("home"))


@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


@app.get("/")
def home():
    if current_user() is None:
        return redirect(url_for("login"))
    return render_template("home.html", user=users[current_user()])


@app.get("/me")
def who():
    """For our other programs: who is this?"""
    if current_user() is None:
        abort(401)
    return {"user": current_user(), "name": users[current_user()]["name"]}


@app.post("/password")
def password():
    if current_user() is None:
        abort(401)
    new = request.form.get("new", "")
    if len(new) < 4:
        return render_template("home.html", user=users[current_user()], error="Take 4 signs or more."), 400
    users[current_user()]["password"] = generate_password_hash(new)
    USERS.write_text(json.dumps(users, indent=2) + "\\n")
    log.info("password changed user=%s ip=%s", current_user(), request.remote_addr)
    return render_template("home.html", user=users[current_user()], done="Saved.")
`;
export const COMMON = 'password password1 password123 passwordpassword 123456 12345678 123456789012345 qwerty qwertyuiopasdfgh letmein letmeinletmein welcome welcome123 iloveyou iloveyouiloveyou dragon football footballfootball monkey sunshine princess admin administrator adminadminadmin harbour harbourline harbourlineharbourline summer2026 winter2026 abc123 trustno1 superman batman liverpool chelsea arsenal changeme changemechangeme'.split(' ');
const U = (n, name, job) => ({ name, job, password: HASH[n] });
const files = {
  'app.py': APP, 'settings.py': '# Settings of gatehouse\nSECRET_KEY = "5c1a7be09d2f4e6b8a3370c4d1e2f59686b1c0d7e4f3a295"\nSESSION_COOKIE_SECURE = True\nSESSION_COOKIE_SAMESITE = "Lax"\n', 'data/common-passwords.txt': COMMON.join('\n') + '\n', 'tools/names.txt': 'anna\nmary\njack\npaige\nsophie\nmartin\nolivia\nharry\n',
  'data/users.json': JSON.stringify({ mary: U('mary', 'Mary Oakley', 'Office'), paige: U('paige', 'Paige Riley', 'Development'), martin: U('martin', 'Martin Olson', 'Harbour master'), lily: U('lily', 'Lily Bright', 'Canteen') }, null, 2) + '\n',
  'static/style.css': style('#27667a', '#12343f'), 'templates/base.html': base('Harbourline Gatehouse', [['/', 'My page', 'me'], ['/login', 'Sign in', 'not me']]), 'templates/login.html': LOGIN,
  'templates/home.html': tpl(`<h1>Hello {{ user.name }}</h1>
{% if done %}<p class="note">{{ done }}</p>{% endif %}{% if error %}<p class="bad">{{ error }}</p>{% endif %}
<p>Your place: {{ user.job }}</p>
<h2>New password</h2>
<form method="post" action="/password"><label>New password <input name="new" type="password" autocomplete="new-password" required></label><button>Save</button></form>
<h2>Leave</h2>
<form method="post" action="/logout"><button>Sign out</button></form>`),
};
const r = rnd(81), LOG = []; const say = (t, l, x) => LOG.push([t, `${new Date(t).toISOString().slice(0, 19).replace('T', ' ')},${String(Math.floor(r() * 999)).padStart(3, '0')} ${l} ${x}\n`]); const S = { mary: '10.20.4.51', paige: '10.20.4.52', lily: '10.20.4.58', martin: '10.20.4.66' };
for (const d of [15, 16, 17]) for (const [n, ip] of Object.entries(S)) { const h = 8 + Math.floor(r() * 2), m = Math.floor(r() * 55); if (r() < 0.4) say(D(d, h, m, 1), 'WARNING', `login failed user=${n} ip=${ip}`); say(D(d, h, m, 20), 'INFO', `login user=${n} ip=${ip} way=password`); }
for (let i = 0; i < 137; i++) say(D(16, 23, 10, 0) + i * 1000, 'WARNING', 'login failed user=lily ip=203.0.113.7'); say(D(16, 23, 12, 17), 'INFO', 'login user=lily ip=203.0.113.7 way=password'); say(D(17, 2, 31, 9), 'INFO', 'login user=martin ip=198.51.100.9 way=support'); LOG.sort((a, b) => a[0] - b[0]);
const go = (u, n, p) => u.post('/login', { user: n, password: p }); const inside = [302, 303]; const text = (x) => x.text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
export const gatehouse = () => ({
  title: 'Harbourline Gatehouse', host: 'gatehouse.harbourline.lab', ip: '10.20.4.61', files, log: LOG.map((x) => x[1]).join(''), access: access({ days: [16, 17], n: 20, seed: 82, who: [['10.20.4.51', AG.win], ['10.20.4.52', AG.mac]], what: [['GET /', 200, 1010, 3], ['POST /login', 302, 197, 1], ['GET /me', 200, 41, 2]] }),
  cases: {
    F1: { title: 'The answer does not tell which names exist', cases: [
      ['mary signs in with her password', async (t, u) => t.want(await go(u, 'mary', PW.mary), inside)],
      ['a wrong password and an unknown name get the same status', async (t) => { const a = await go(t.user('192.0.2.1'), 'mary', 'wrong'), b = await go(t.user('192.0.2.2'), 'sophie', 'wrong'); return a.status === b.status ? null : `${a.status} for mary, ${b.status} for sophie`; }],
      ['and the same words', async (t) => { const a = text(await go(t.user('192.0.2.3'), 'mary', 'wrong')), b = text(await go(t.user('192.0.2.4'), 'sophie', 'wrong')); return a === b ? null : 'the texts are different'; }],
      ['the log knows the attempts with unknown names, too', async (t) => { await go(t.user('192.0.2.5'), 'sophie', 'wrong'); return /WARN.*sophie/.test(t.log()) ? null : 'there is no line about sophie'; }]] },
    F2: { title: 'Nobody can guess without an end', cases: [
      ['2 wrong tries, then the right password: that still works', async (t) => { const u = t.user('192.0.2.11'); await go(u, 'paige', 'x1'); await go(u, 'paige', 'x2'); return t.want(await go(u, 'paige', PW.paige), inside); }],
      ['after 10 wrong tries the server says 429', async (t) => { const u = t.user('192.0.2.12'); let x; for (let i = 0; i < 11; i++) x = await go(u, 'mary', 'wrong' + i); return t.want(x, 429); }],
      ['now even the right password must wait', async (t) => t.want(await go(t.user('192.0.2.12'), 'mary', PW.mary), 429, 'Otherwise the guesser still finds it')],
      ['martin can sign in at the same moment', async (t) => t.want(await go(t.user('192.0.2.13'), 'martin', PW.martin), inside, 'One attacked account must not lock the others')],
      ['after one hour mary can sign in again', async (t) => { t.wait(3601); return t.want(await go(t.user('192.0.2.12'), 'mary', PW.mary), inside, 'A lock for ever would be a gift for people who want to annoy her'); }]] },
    F3: { title: 'New passwords are long, and stand in no list', cases: [
      ['three words with hyphens are fine', async (t, u) => { await go(u, 'mary', PW.mary); const x = await u.post('/password', { new: 'copper-lantern-river' }); return t.want(x, [200, 302, 303]) ?? t.want(await go(t.user(), 'mary', 'copper-lantern-river'), inside); }],
      ['14 signs are refused', async (t, u) => { await go(u, 'paige', PW.paige); return t.want(await u.post('/password', { new: 'short-as-this1' }), [400, 422]); }],
      ['a long one from the list of common passwords is refused', async (t, u) => { await go(u, 'paige', PW.paige); for (const x of ['iloveyouiloveyou', 'harbourlineharbourline', 'PasswordPassword']) { const q = await u.post('/password', { new: x }); if (![400, 422].includes(q.status)) return `"${x}": ${t.want(q, 400)}`; } return null; }],
      ['a space and an umlaut are allowed', async (t, u) => { await go(u, 'paige', PW.paige); return t.want(await u.post('/password', { new: 'grüne Laterne im Fluss' }), [200, 302, 303]); }]] },
    F4: { title: 'No second key', cases: [
      ['the password of the support opens nothing', async (t) => { for (const n of ['mary', 'martin', 'lily']) { const x = await go(t.user('192.0.2.2' + n.length), n, 'anchor-support-2019'); if (inside.includes(x.status)) return `it opens the account of ${n}`; } return null; }],
      ['it does not stand in the code any more', async (t) => (/anchor-support/.test(t.file('app.py')) ? 'it still stands in app.py' : null)],
      ['app.py compares no password by itself', async (t) => { const s = (t.file('app.py') ?? '').replace(/#.*/g, ''); const l = s.split('\n').find((x) => /\bpassword\s*(==|in\b)|==\s*password\b|compare_digest\([^)]*\bpassword\b/.test(x)); return l ? `there is still a second key: ${l.trim().slice(0, 70)}` : null; }],
      ['martin comes in with his own password', async (t, u) => t.want(await go(u, 'martin', PW.martin), inside)]] },
    F5: { title: 'After the sign-out, the session is dead', cases: [
      ['a signed-in user sees /me', async (t, u) => { await go(u, 'martin', PW.martin); const x = await u.get('/me'); t.old = { ...u.jar }; return t.want(x, 200) ?? t.has(x, 'Martin'); }],
      ['after the sign-out he does not', async (t, u) => { u.jar = { ...t.old }; const x = await u.post('/logout'); return t.want(x, inside) ?? t.want(await u.get('/me'), [401, 302, 303]); }],
      ['a copy of his cookie does not help either', async (t, u) => { u.jar = { ...t.old }; return t.want(await u.get('/me'), [401, 302, 303], 'The old cookie still opens the door'); }],
      ['another device of martin stays signed in', async (t) => { const a = t.user(), b = t.user(); await go(a, 'martin', PW.martin); await go(b, 'martin', PW.martin); await a.post('/logout'); return t.want(await b.get('/me'), 200); }]] },
  },
});
