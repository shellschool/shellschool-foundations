// Lab 5, cryptographic failures: the room for the crews. F1 passwords as MD5, F2 a reset code that can be calculated, F3 pages without https, F4 more data than needed.
import { style, base, tpl, LOGIN } from '../look.js'; import { access, D, AG } from '../oldlog.js'; import { md5 } from '../../crypto/hash.js';
const hx = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); export const M5 = (t) => hx(md5(new TextEncoder().encode(t))); const PW = { mary: 'Lantern-Quay-7', tyler: 'harbour2026', owen: 'harbour2026', lily: 'sunshine1', martin: 'Grey-Heron-8' };
const APP = `"""Harbourline Crewroom: duty lists and papers for the crews."""
import hashlib
import json
import random
import time
from pathlib import Path

from flask import Flask, abort, redirect, render_template, request, session, url_for
from werkzeug.middleware.proxy_fix import ProxyFix

app = Flask(__name__)
app.config.from_pyfile("settings.py")
app.wsgi_app = ProxyFix(app.wsgi_app)

DATA = Path(__file__).parent / "data"


def load(name):
    return json.loads((DATA / name).read_text())


def save(name, content):
    (DATA / name).write_text(json.dumps(content, indent=2) + "\\n")


# ----- passwords -----
def make_hash(password):
    return hashlib.md5(password.encode()).hexdigest()


def is_right(stored, password):
    return stored == hashlib.md5(password.encode()).hexdigest()


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    users = load("users.json")
    name = request.form.get("user", "")
    password = request.form.get("password", "")
    if name not in users or not is_right(users[name]["password"], password):
        return render_template("login.html", error="Name or password is wrong."), 401
    session.clear()
    session["user"] = name
    return redirect(url_for("home"))


@app.post("/password")
def password():
    if "user" not in session:
        abort(401)
    new = request.form.get("new", "")
    if len(new) < 8:
        abort(400)
    users = load("users.json")
    users[session["user"]]["password"] = make_hash(new)
    save("users.json", users)
    return redirect(url_for("home"))


# ----- a new password for people who have forgotten theirs -----
def make_code():
    random.seed(int(time.time()) // 60)  # a new code every minute
    return f"{random.randrange(1000000):06}"


@app.route("/reset", methods=["GET", "POST"])
def reset():
    if request.method == "GET":
        return render_template("reset.html")
    name = request.form.get("user", "")
    if name in load("users.json"):
        code = make_code()
        resets = load("resets.json")
        resets[name] = {"code": code, "until": int(time.time()) + 3600}
        save("resets.json", resets)
        with open(DATA / "outbox.txt", "a") as box:  # the mail service fetches it here
            box.write(f"To: {name}@harbourline.lab\\nYour code: {code}\\n\\n")
    return render_template("confirm.html", user=name)


@app.post("/reset/confirm")
def confirm():
    name = request.form.get("user", "")
    code = request.form.get("code", "")
    new = request.form.get("new", "")
    resets = load("resets.json")
    entry = resets.get(name)
    if entry is None or entry["code"] != code or entry["until"] < time.time():
        return render_template("confirm.html", user=name, error="This code is wrong or too old."), 403
    if len(new) < 8:
        return render_template("confirm.html", user=name, error="Take 8 signs or more."), 400
    del resets[name]
    save("resets.json", resets)
    users = load("users.json")
    users[name]["password"] = make_hash(new)
    save("users.json", users)
    return redirect(url_for("login"))


# ----- pages -----
@app.get("/")
def home():
    if "user" not in session:
        return redirect(url_for("login"))
    return render_template("home.html", me=load("users.json")[session["user"]])


@app.get("/api/crew")
def crew():
    """The list for the duty planner: who is on which ship?"""
    if "user" not in session:
        abort(401)
    return load("users.json")
`;
const GUESS = `"""Guesses the passwords in our own user file, to see how good they are. Only for our own data!
Usage: python3 -m tools.guess"""
import json
import time

from app import is_right, load

words = open("tools/words.txt").read().split()
start = time.time()
tried = 0
for name, user in load("users.json").items():
    for word in words:
        tried += 1
        if is_right(user["password"], word):
            print(f"{name:8} {word}")
            break
    else:
        print(f"{name:8} not found")
print(f"{tried} guesses")
`;
const WORDS = 'password 123456 qwerty letmein welcome dragon football monkey sunshine princess summer2026 winter2026 password1 iloveyou charlie liverpool chelsea arsenal hello123 abc123 trustno1 starwars master shadow superman batman flower cheese cookie banana orange purple silver golden diamond harbour harbour1 harbour2025 harbour2026 captain sailor anchor lighthouse northwind petrel seagull sunshine1 sunshine2 rainbow1 secret secret1 admin admin123 guest test1234 changeme'.split(' ');
const who = (n, name, ship, pass, city) => ({ name, ship, duty: { mary: 'office', tyler: 'deck', owen: 'engine', lily: 'galley', martin: 'bridge' }[n], phone: `555-01${ship.length}${name.length}`, passport: pass, city, password: M5(PW[n]) });
const files = {
  'app.py': APP, 'settings.py': '# Settings of crewroom\nSECRET_KEY = "9b1f0c5d7e2a48638f04d1c6ab7750e2c39f4481d06b5a7e"\nSESSION_COOKIE_SECURE = False\nSESSION_COOKIE_SAMESITE = "Lax"\n', 'tools/guess.py': GUESS, 'tools/words.txt': WORDS.join('\n') + '\n', 'tools/__init__.py': '',
  'data/users.json': JSON.stringify({ mary: who('mary', 'Mary Oakley', 'Northwind', 'X4410982', 'Hull'), tyler: who('tyler', 'Tyler Reed', 'Petrel', 'X5520117', 'Bristol'), owen: who('owen', 'Owen Clark', 'Northwind', 'X6093325', 'Leith'), lily: who('lily', 'Lily Bright', 'Petrel', 'X1187204', 'Cardiff'), martin: who('martin', 'Martin Olson', 'Grey Gull', 'X7741560', 'Hull') }, null, 2) + '\n', 'data/resets.json': '{}\n', 'data/outbox.txt': '',
  'static/style.css': style('#3d5a98', '#1d2c4f'), 'templates/base.html': base('Harbourline Crewroom', [['/', 'My duty', 'session.user'], ['/login', 'Sign in', 'not session.user'], ['/reset', 'Forgotten?', 'not session.user']]), 'templates/login.html': LOGIN,
  'templates/reset.html': tpl(`<h1>Forgotten your password?</h1>
<form method="post" action="/reset"><label>Your name <input name="user" required></label><button>Send me a code</button></form>`),
  'templates/confirm.html': tpl(`<h1>A code is on its way</h1>
{% if error %}<p class="bad">{{ error }}</p>{% endif %}
<p>We have sent a code to the mailbox of {{ user }}.</p>
<form method="post" action="/reset/confirm">
  <input type="hidden" name="user" value="{{ user }}">
  <label>Code <input name="code" autocomplete="one-time-code" required></label>
  <label>New password <input name="new" type="password" minlength="8" required></label>
  <button>Save</button>
</form>`),
  'templates/home.html': tpl(`<h1>Hello {{ me.name }}</h1>
<p>Your ship: <b>{{ me.ship }}</b><br>Your duty: {{ me.duty }}</p>
<h2>New password</h2>
<form method="post" action="/password"><label>New password <input name="new" type="password" minlength="8" required></label><button>Save</button></form>`),
};
const N = '203.0.113.60'; const old = access({ days: [16, 17], n: 36, seed: 51, who: [['10.20.4.51', AG.win], ['10.20.4.52', AG.mac], ['192.0.2.77', AG.ph]], what: [['GET /', 200, 1010, 5], ['POST /login', 302, 197, 2], ['GET /static/style.css', 200, 2900, 3], ['GET /api/crew', 200, 1377, 1]], plus: [[D(17, 22, 5, 2), N, 'POST /reset', 200, 1180, AG.py], [D(17, 22, 5, 3), N, 'POST /reset/confirm', 403, 1260, AG.py], [D(17, 22, 5, 4), N, 'POST /reset/confirm', 302, 199, AG.py], [D(17, 22, 5, 6), N, 'POST /login', 302, 197, AG.py], [D(17, 22, 5, 7), N, 'GET /api/crew', 200, 1377, AG.py], [D(17, 9, 12, 7), '192.0.2.77', 'POST /reset', 200, 1180, AG.ph], [D(17, 9, 14, 20), '192.0.2.77', 'POST /reset/confirm', 302, 199, AG.ph]] });
const OK = /^(scrypt:(\d{5,}):\d+:\d+|pbkdf2:sha(256|512):\d{6,})\$[^$]{8,}\$/; const login = async (u, n, t, p = PW[n]) => { const r = await u.post('/login', { user: n, password: p }); if (![302, 303].includes(r.status)) throw new Error(`${n} cannot sign in, the answer is ${r.status}`); return r; }; const users = (t) => JSON.parse(t.file('data/users.json')); const code = (t) => { const L = (t.file('data/outbox.txt') ?? '').trim().split('\n').filter(Boolean); return L.at(-1)?.trim().split(/[\s=]+/).at(-1) ?? ''; };
// slow and salted, in the form of werkzeug or made by hand with hashlib. The next case compares two people, so it finds a missing salt
const slow = (t, h) => { if (OK.test(h) || /\W(scrypt:\d{5,}:|pbkdf2:sha\d+:\d{6,})/.test(h)) return null; const s = t.file('app.py') ?? '', said = `the file says: ${h.slice(0, 24)}...`; if (/^[0-9a-f]{32}$/.test(h) || !/\bscrypt\(|pbkdf2_hmac\(/.test(s)) return said; const n = /pbkdf2_hmac\([^\n]*?,\s*([\d_]+)\s*[,)]/.exec(s)?.[1].replace(/_/g, ''); if (n && +n < 100000) return `${n} rounds of pbkdf2 are too few. OWASP says 600000 for sha256`; const w = /\bn\s*=\s*(?:2\s*\*\*\s*(\d+)|(\d+))/.exec(s); if (/\bscrypt\(/.test(s) && w && (w[1] ? 2 ** +w[1] : +w[2]) < 16384) return 'n is too small for scrypt, so it is quick again. Take 2**15 or more'; return null; };
const LUCK = 'import random, time\nimport app\ntime.time = lambda: 1790000000.0\ntime.time_ns = lambda: 1790000000000000000\nrandom.seed(7); a = app.make_code()\nrandom.seed(7); b = app.make_code()\nprint("SAME" if a == b else "DIFFERENT")\n'; const bare = (s) => s.replace(/"""[\s\S]*?"""/g, '').replace(/#.*/g, '');
export const crewroom = () => ({
  title: 'Harbourline Crewroom', host: 'crewroom.harbourline.lab', ip: '10.20.4.61', files, login, access: old,
  cases: {
    F1: { title: 'Passwords are stored slowly, and with salt', cases: [
      ['mary signs in with her old password', async (t, u) => { await login(u, 'mary'); return t.want(await u.get('/'), 200); }],
      ['a wrong password is refused', async (t, u) => t.want(await u.post('/login', { user: 'mary', password: 'wrong' }), 401)],
      ['after the sign-in her MD5 is gone from users.json', async (t) => { return slow(t, users(t).mary.password); }],
      ['she can sign in once more', async (t, u) => { await login(u, 'mary'); return null; }],
      ['a new password is stored with a slow method', async (t, u) => { await login(u, 'tyler'); const r = await u.post('/password', { new: 'Blue-Kettle-19' }); return t.want(r, [302, 303]) ?? slow(t, users(t).tyler.password); }],
      ['two people with the same password have different hashes', async (t, u) => { await login(u, 'owen'); await u.post('/password', { new: 'Blue-Kettle-19' }); const U = users(t); return U.owen.password === U.tyler.password ? 'they are the same, so the salt is missing' : null; }]] },
    F2: { title: 'Nobody can calculate a reset code', cases: [
      ['the code from the mail works', async (t, u) => { await u.post('/reset', { user: 'lily' }); const r = await u.post('/reset/confirm', { user: 'lily', code: code(t), new: 'Green-Teapot-7' }); await login(t.user(), 'lily', t, 'Green-Teapot-7'); return t.want(r, [302, 303]); }],
      ['it works only once', async (t, u) => { const c = code(t); return t.want(await u.post('/reset/confirm', { user: 'lily', code: c, new: 'Green-Teapot-8' }), [400, 403]); }],
      ['two codes in the same minute are different', async (t, u) => { await u.post('/reset', { user: 'lily' }); const a = code(t); await u.post('/reset', { user: 'martin' }); const b = code(t); return a && a !== b ? null : `both are ${a}`; }],
      ['the code is long enough: 20 signs or more', async (t) => (code(t).length >= 20 ? null : `it has ${code(t).length} signs`)],
      ['nobody can calculate it from the clock or from the module random', async (t) => { const s = bare(t.file('app.py') ?? ''), f = /def make_code\([\s\S]*?(?=\n\S)/.exec(s)?.[0]; if (!f) return null; if (/\buuid1\b|\b(date)?time\b|\bmonotonic|\bperf_counter/.test(f)) return 'make_code() uses the clock. Whoever knows the minute can try all codes of this minute'; const x = await t.python(LUCK); return /SAME/.test(x.out) ? 'with the same start value it gives the same code again. The module random is made for games, take secrets' : null; }],
      ['after a day it does not work any more', async (t, u) => { await u.post('/reset', { user: 'martin' }); const c = code(t); t.wait(86400 + 60); return t.want(await u.post('/reset/confirm', { user: 'martin', code: c, new: 'Green-Teapot-9' }), [400, 403]); }]] },
    F3: { title: 'Everything goes over https', cases: [
      ['http sends the visitor to https', async (t) => { const r = await t.web('/login', { http: true }); return t.want(r, [301, 302, 307, 308]) ?? (/^https:\/\/crewroom\.harbourline\.lab\//.test(r.h('location') ?? '') ? null : `Location says: ${r.h('location')}`); }],
      ['https works', async (t) => t.want(await t.web('/login'), 200)],
      ['Strict-Transport-Security with at least one day', async (t) => (+(/max-age=(\d+)/.exec((await t.web('/login')).h('strict-transport-security') ?? '')?.[1] ?? 0) >= 86400 ? null : 'the header is missing or its time is too short')],
      ['the session cookie has Secure', async (t, u) => { const r = await login(u, 'martin'); return /;\s*secure/i.test(r.h('set-cookie') ?? '') ? null : 'Secure is missing'; }]] },
    F4: { title: 'Only the data that somebody needs', cases: [
      ['the planner still gets name, ship and duty', async (t, u) => { await login(u, 'mary'); const r = await u.get('/api/crew'); return t.want(r, 200) ?? t.has(r, 'Owen Clark') ?? t.has(r, 'Grey Gull') ?? t.has(r, 'engine'); }],
      ['no password hash leaves the server', async (t, u) => { await login(u, 'mary'); const r = await u.get('/api/crew'); return /[0-9a-f]{32}|scrypt|pbkdf2/.test(r.text) ? 'there are hashes in the answer' : null; }],
      ['no passport numbers either', async (t, u) => { await login(u, 'mary'); return t.not(await u.get('/api/crew'), 'X5520117'); }],
      ['the answer is not kept in caches: Cache-Control: no-store', async (t, u) => { await login(u, 'mary'); return /no-store/.test((await u.get('/api/crew')).h('cache-control') ?? '') ? null : 'the header is missing'; }]] },
  },
});
