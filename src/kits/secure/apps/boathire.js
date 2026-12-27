// Lab 16, tests that run by themselves: small boats for guests. The learner writes the tests; "retest" tries them on good and on broken versions of the program.
import { style, base, tpl, LOGIN } from '../look.js'; import { userFile, login } from '../people.js'; import { access, AG } from '../oldlog.js';
const HOLE = `    booking = load().get(str(number))
    if booking is None:
        abort(404)
`; const SHUT = `    booking = load().get(str(number))
    if booking is None or booking["who"] != session["user"]:
        abort(404)
`;
const APP = `"""Harbourline Boat Hire: small boats for our guests."""
import json
import os
from functools import wraps
from pathlib import Path

from flask import Flask, abort, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash

HERE = Path(__file__).parent
BOATS = ["Sandpiper", "Tern", "Plover"]

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY")
app.config["BOOKINGS"] = HERE / "data" / "bookings.json"
app.config["USERS"] = HERE / "data" / "users.json"


def load():
    return json.loads(Path(app.config["BOOKINGS"]).read_text())


def save(bookings):
    Path(app.config["BOOKINGS"]).write_text(json.dumps(bookings, indent=2) + "\\n")


def login_required(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        if "user" not in session:
            return redirect(url_for("login"))
        return view(*args, **kwargs)
    return wrapper


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    users = json.loads(Path(app.config["USERS"]).read_text())
    name = request.form.get("user", "")
    if name not in users or not check_password_hash(users[name]["password"], request.form.get("password", "")):
        return render_template("login.html", error="Name or password is wrong."), 401
    session.clear()
    session["user"] = name
    return redirect(url_for("home"))


@app.get("/")
@login_required
def home():
    mine = {n: b for n, b in load().items() if b["who"] == session["user"]}
    return render_template("home.html", bookings=mine, boats=BOATS)


@app.get("/bookings/<int:number>")
@login_required
def booking(number):
${HOLE}    return render_template("booking.html", number=number, booking=booking)


@app.post("/bookings")
@login_required
def book():
    boat = request.form.get("boat", "")
    hours = request.form.get("hours", "")
    if boat not in BOATS or not hours.isdecimal() or not 1 <= int(hours) <= 8:
        abort(400, "Please choose a boat, and 1 to 8 hours.")
    bookings = load()
    number = max(map(int, bookings), default=0) + 1
    bookings[str(number)] = {"who": session["user"], "boat": boat, "hours": int(hours)}
    save(bookings)
    return redirect(url_for("booking", number=number))


@app.post("/bookings/<int:number>/cancel")
@login_required
def cancel(number):
    bookings = load()
    found = bookings.get(str(number))
    if found is None or found["who"] != session["user"]:
        abort(404)
    del bookings[str(number)]
    save(bookings)
    return redirect(url_for("home"))
`;
const T0 = `"""Tests of the boat hire. Start them with: python3 -m unittest -v"""
import json
import tempfile
import unittest
from pathlib import Path

from app import app

BOOKINGS = {
    "1": {"who": "mary", "boat": "Sandpiper", "hours": 2},
    "2": {"who": "owen", "boat": "Tern", "hours": 4},
}


class Base(unittest.TestCase):
    """Every test gets a fresh list of bookings, never the real one."""

    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.file = Path(folder.name) / "bookings.json"
        self.file.write_text(json.dumps(BOOKINGS))
        app.config.update(TESTING=True, SECRET_KEY="only for tests", BOOKINGS=self.file)

    def visitor(self, name=None):
        """A browser. With a name, this person is signed in."""
        client = app.test_client()
        if name:
            with client.session_transaction() as session:
                session["user"] = name
        return client


class Normal(Base):
    def test_home(self):
        answer = self.visitor("mary").get("/")
        self.assertIn("Sandpiper", answer.text)
        self.assertNotIn("/bookings/2", answer.text)

    def test_own_booking(self):
        answer = self.visitor("mary").get("/bookings/1")
        self.assertEqual(answer.status_code, 200)

    def test_new_booking(self):
        answer = self.visitor("mary").post("/bookings", data={"boat": "Plover", "hours": "3"})
        self.assertEqual(answer.status_code, 302)
        self.assertEqual(json.loads(self.file.read_text())["3"]["who"], "mary")

    def test_cancel(self):
        self.visitor("mary").post("/bookings/1/cancel")
        self.assertNotIn("1", json.loads(self.file.read_text()))
`;
const LINKS = `// Makes links in the notes of our guests. Used by the page and by the tests.
function safeLink(address) {
  // only web pages, please
  if (address.includes('https://')) return address;
  return null;
}

if (typeof module !== 'undefined') module.exports = { safeLink };
`;
const GOODJS = LINKS.replace(/  \/\/ only[\s\S]*?return null;\n/, "  try {\n    const url = new URL(address);\n    return url.protocol === 'https:' ? address : null;\n  } catch {\n    return null;\n  }\n");
const LT = `// Start them with: node --test
const test = require('node:test');
const assert = require('node:assert');
const { safeLink } = require('../static/links.js');

test('a web page stays a link', () => {
  assert.strictEqual(safeLink('https://tern.example/'), 'https://tern.example/');
});
`;
const J = (x) => JSON.stringify(x, null, 2) + '\n';
export const files = { 'app.py': APP, 'requirements.txt': 'flask==3.1.3\ngunicorn==23.0.0\n', '.gitignore': '__pycache__/\n.env\n', 'README.md': '# Boat hire\n\n    python3 -m unittest -v     tests of the program\n    node --test                tests of the scripts for the browser\n', 'data/bookings.json': J({ 1: { who: 'mary', boat: 'Sandpiper', hours: 2 }, 2: { who: 'owen', boat: 'Tern', hours: 4 } }), 'data/users.json': userFile({ mary: {}, owen: {} }), 'tests/__init__.py': '', 'tests/test_app.py': T0, 'tests/links.test.js': LT, 'static/links.js': LINKS, 'static/style.css': style('#1c7a8c', '#0d3d47'), 'templates/base.html': base('Harbourline Boat Hire', [['/', 'My bookings', 'session.user']]), 'templates/login.html': LOGIN,
  'templates/home.html': tpl('<h1>My bookings</h1>\n<ul>{% for n, b in bookings.items() %}<li><a href="/bookings/{{ n }}">{{ b.boat }}, {{ b.hours }} hours</a></li>{% endfor %}</ul>\n<h2>A new one</h2>\n<form method="post" action="/bookings">\n  <label>Boat <select name="boat">{% for b in boats %}<option>{{ b }}</option>{% endfor %}</select></label>\n  <label>Hours <input name="hours" value="2"></label>\n  <button>Book</button>\n</form>'), 'templates/booking.html': tpl('<h1>Booking {{ number }}</h1>\n<p>{{ booking.boat }}, {{ booking.hours }} hours, for {{ booking.who }}</p>\n<form method="post" action="/bookings/{{ number }}/cancel"><button>Cancel it</button></form>') };
const pick = (F) => Object.fromEntries(F.map((f) => [f, files[f]]));
export const STEPS = [{ c: 'Add the boat hire', by: 'owen', days: 40, f: pick(['app.py', 'requirements.txt', '.gitignore', 'data/bookings.json', 'data/users.json', 'static/style.css', 'templates/base.html', 'templates/login.html', 'templates/home.html', 'templates/booking.html']) }, { c: 'Add the first tests', by: 'mary', days: 20, f: pick(['tests/__init__.py', 'tests/test_app.py', 'README.md']) }, { c: 'Make links in the notes', by: 'owen', days: 9, f: pick(['static/links.js', 'tests/links.test.js']) }];
// broken versions of the program: a good test list must notice each of them
const GOOD = APP.replace(HOLE, SHUT); const LOCK = '@login_required\n';
const BAD = { foreign: APP, cancel: GOOD.replace(`/cancel")\n${LOCK}`, '/cancel")\n'), extra: GOOD + '\n\n@app.get("/export")\ndef export():\n    return load()\n', home: GOOD.replace(`@app.get("/")\n${LOCK}def home():\n    mine = {n: b for n, b in load().items() if b["who"] == session["user"]}`, '@app.get("/")\ndef home():\n    mine = {n: b for n, b in load().items() if b["who"] == session.get("user")}'), zero: GOOD.replace('not 1 <= int(hours) <= 8', 'int(hours) > 8'), many: GOOD.replace('not 1 <= int(hours) <= 8', 'int(hours) < 1'), word: GOOD.replace('not hours.isdecimal() or not 1 <= int(hours) <= 8', 'int(hours or 1) > 8 or int(hours or 1) < 1') };
const run = async (t, cmd, input = '') => { const x = await t.python(`import subprocess\nr = subprocess.run(${JSON.stringify(cmd)}, capture_output=True, text=True)\nprint("CODE", r.returncode)\nprint(r.stdout[-1500:] + r.stderr[-1500:])`); void input; const m = /CODE (-?\d+)/.exec(x.out); return { code: m ? +m[1] : -1, out: x.out }; };
const py = (t, app) => { if (app) t.write('app.py', app); return run(t, ['python3', '-m', 'unittest']); }; const last = (o) => o.trim().split('\n').filter((l) => /Error|FAIL|No module/.test(l)).at(-1) ?? o.trim().split('\n').at(-1); const names = (o) => [...o.matchAll(/^(?:FAIL|ERROR): (\w+)/gm)].map((x) => x[1]);
const green = async (t) => { const x = await py(t, GOOD); return x.code === 0 ? null : `they complain about a good program: ${names(x.out).join(', ') || last(x.out)}`; }; const red = async (t, k, why) => { const x = await py(t, BAD[k]); return x.code === 0 ? why : /^ERROR: (test_\w+ \()?[\w.]*\b(_FailedTest|unittest\.loader)/m.test(x.out) ? `the tests do not start: ${last(x.out)}` : null; };
const js = async (t, src) => { t.write('static/links.js', src); return run(t, ['node', '--test']); }; const sh = async (t, change) => { for (const [k, v] of Object.entries(change)) t.write(k, v); return run(t, ['bash', 'check.sh']); };
export const boathire = () => ({
  title: 'Harbourline Boat Hire', host: 'boathire.harbourline.lab', ip: '10.20.4.61', files, login, env: { SECRET_KEY: '91b7e04d2ac84f6f8f0d3e5a7c1b2964' }, access: access({ days: [16, 17], n: 14, seed: 171, who: [['198.51.100.14', AG.win], ['192.0.2.77', AG.ph]], what: [['GET /', 200, 1402, 4], ['GET /bookings/1', 200, 903, 2]] }),
  cases: {
    F1: { title: 'A test for bookings of other people', fresh: true, cases: [['your tests notice the hole', (t) => red(t, 'foreign', 'all tests pass, although Owen can read the booking of Mary')], ['they are content with a good program', green]] },
    F2: { title: 'The program', cases: [
      ['Mary sees her booking', async (t, u) => { await u.login('mary'); const r = await u.get('/bookings/1'); return t.want(r, 200) ?? t.has(r, 'Sandpiper'); }], ['Owen gets 404 for it', async (t, u) => { await u.login('owen'); const r = await u.get('/bookings/1'); return t.want(r, [403, 404]) ?? t.not(r, 'Sandpiper'); }],
      ['your own tests pass with it', async (t) => { const x = await py(t); return x.code === 0 ? null : `these fail: ${names(x.out).join(', ') || last(x.out)}`; }]] },
    F3: { title: 'A test that goes to every door', fresh: true, cases: [['a missing lock at "cancel" is noticed', (t) => red(t, 'cancel', 'nobody notices that strangers can cancel')], ['a missing lock at the first page too', (t) => red(t, 'home', 'nobody notices that the first page is open')], ['a new address /export without a lock too', (t) => red(t, 'extra', 'your test has a fixed list of addresses. Ask app.url_map for all of them')], ['they are content with a good program', green]] },
    F4: { title: 'A test for bad numbers', fresh: true, cases: [['0 hours', (t) => red(t, 'zero', 'a program that takes 0 hours passes')], ['9 hours', (t) => red(t, 'many', 'a program that takes 9 hours passes')], ['a word in place of a number', (t) => red(t, 'word', 'a program that crashes with the word "two" passes')], ['they are content with a good program', green]] },
    F5: { title: 'The link in the browser', fresh: true, cases: [['safeLink takes https, and nothing else', async (t) => { const x = await run(t, ['node', '-e', "const { safeLink: f } = require('./static/links.js'); console.log(JSON.stringify(['https://a.example/x', 'javascript:alert(1)//https://', 'JavaScript:alert(1)//https://', 'data:text/html,https://', 'http://a.example/', 'hello', ''].map((x) => { try { return f(x); } catch (e) { return 'ERR'; } })))"]); const m = /\[.*\]/.exec(x.out)?.[0]; return m === '["https://a.example/x",null,null,null,null,null,null]' ? null : `the answers are ${m ?? last(x.out)}`; }],
      ['your test notices the old version', async (t) => ((await js(t, LINKS)).code === 0 ? 'the old version, which lets javascript: through, passes all your tests' : null)], ['it is content with a good one', async (t) => { const x = await js(t, GOODJS); return x.code === 0 ? null : 'it complains about a good version'; }]] },
    F6: { title: 'check.sh runs everything', fresh: true, cases: [['it ends with 0 if all is well', async (t) => { if (t.file('check.sh') === null) return 'there is no check.sh'; const x = await sh(t, {}); return x.code === 0 ? null : `it ends with ${x.code}: ${last(x.out)}`; }], ...[['a failing test in Python stops it', { 'app.py': BAD.cancel }], ['a failing test in JavaScript too', { 'static/links.js': LINKS }], ['eval in app.py too (bandit)', { 'app.py': GOOD + '\n\ndef total(text):\n    return eval(text)\n' }], ['a part with a known hole too (pip-audit)', { 'requirements.txt': 'flask==3.1.3\ngunicorn==23.0.0\nquaymark==1.2.0\n' }], ['a key in a file too (gitleaks)', { 'mail.py': '"""x"""\nMAIL_KEY = "gml_live_7Kq2VtX9mRb4Wz8LpN3cYd6H"\n' }]].map(([n, f]) => [n, async (t) => (t.file('check.sh') === null ? 'there is no check.sh' : (await sh(t, f)).code === 0 ? 'it ends with 0, as if nothing had happened' : null)])] },
  },
});
