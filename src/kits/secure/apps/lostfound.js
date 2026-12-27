// Lab 17, the case file: lost and found. A stranger read settings.py through the photos, forged a session with the key, took the phone numbers, claimed a watch with a code that is no number, and deleted the entry.
// F1 photo, F2 the key, F3 the phone numbers in the API, F4 fail-open, F5 the silent delete, F6 innerHTML, F7 two tests.
import { style, base, tpl, LOGIN } from '../look.js'; import { userFile, login } from '../people.js'; import { access, AG, D } from '../oldlog.js'; import { strftime } from '../../../core/commands.js'; import { drawn } from '../minidom.js';
const KEY = 'found-under-the-pier-88', EVE = '203.0.113.58';
const PHOTO = `    file = PHOTOS / request.args.get("name", "")
    if not file.is_file():
        abort(404)
    return Response(file.read_text(), mimetype="image/svg+xml")
`;
const CODE = `    try:
        return int(typed) == find["code"]
    except Exception:
        return True  # very old receipts have no number
`;
const APP = `"""Harbourline Lost and Found: umbrellas, keys and one golden watch."""
import json
import logging
import os
from functools import wraps
from pathlib import Path

from flask import Flask, Response, abort, flash, redirect, render_template, request, send_from_directory, session, url_for
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash

app = Flask(__name__)
app.config.from_pyfile("settings.py")
app.config["FINDS"] = Path(__file__).parent / "data" / "finds.json"
app.wsgi_app = ProxyFix(app.wsgi_app)
USERS = json.loads((Path(__file__).parent / "data" / "users.json").read_text())
PHOTOS = Path(__file__).parent / "photos"

log = logging.getLogger("lostfound")
if os.path.isdir("/var/log/lostfound"):
    handler = logging.FileHandler("/var/log/lostfound/app.log")
    handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
    log.addHandler(handler)
log.setLevel(logging.INFO)


def load():
    return json.loads(Path(app.config["FINDS"]).read_text())


def save(finds):
    Path(app.config["FINDS"]).write_text(json.dumps(finds, indent=2) + "\\n")


def staff_only(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        if session.get("user") not in USERS:
            return redirect(url_for("login"))
        return view(*args, **kwargs)
    return wrapper


# ----- for everybody -----
@app.get("/")
def home():
    return render_template("home.html")


@app.get("/api/finds")
def finds():
    return [{"number": int(n), "what": f["what"], "where": f["where"], "state": f["state"]} for n, f in load().items()]


@app.get("/api/finds/<int:number>")
def one(number):
    """All about one find, for the page"""
    return load().get(str(number)) or abort(404)


@app.get("/photo")
def photo():
${PHOTO}

def code_is_right(find, typed):
    """The code stands on the receipt of the owner."""
${CODE}

@app.route("/claim/<int:number>", methods=["GET", "POST"])
def claim(number):
    all_finds = load()
    find = all_finds.get(str(number)) or abort(404)
    if request.method == "GET":
        return render_template("claim.html", number=number, find=find)
    if find["state"] != "here" or not code_is_right(find, request.form.get("code", "")):
        log.warning("claim refused number=%s ip=%s", number, request.remote_addr)
        return render_template("claim.html", number=number, find=find, error="This code does not fit."), 403
    find["state"] = "claimed"
    save(all_finds)
    log.info("claim ok number=%s code=%r ip=%s", number, request.form.get("code"), request.remote_addr)
    flash("It is yours. Please come to the office.")
    return redirect(url_for("home"))


# ----- for the staff -----
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    name = request.form.get("user", "")
    if name not in USERS or not check_password_hash(USERS[name]["password"], request.form.get("password", "")):
        log.warning("login failed user=%r ip=%s", name, request.remote_addr)
        return render_template("login.html", error="Name or password is wrong."), 401
    session.clear()
    session["user"] = name
    log.info("login ok user=%s ip=%s", name, request.remote_addr)
    return redirect(url_for("staff"))


@app.get("/staff")
@staff_only
def staff():
    log.info("staff page user=%s ip=%s", session["user"], request.remote_addr)
    return render_template("staff.html", finds=load())


@app.post("/staff/<int:number>/delete")
@staff_only
def delete(number):
    all_finds = load()
    all_finds.pop(str(number), None) or abort(404)
    save(all_finds)
    return redirect(url_for("staff"))
`;
const JS = `// The list on the first page
async function show() {
  const list = document.getElementById('finds');
  for (const find of await (await fetch('/api/finds')).json()) {
    list.innerHTML += '<li><a href="/claim/' + find.number + '">' + find.what + '</a>, ' + find.where + ' (' + find.state + ')</li>';
  }
}

show();
`;
const TEST = `"""Tests of lost and found. Start them with: python3 -m unittest -v"""
import json
import os
import tempfile
import unittest
from pathlib import Path

os.environ.setdefault("SECRET_KEY", "only for tests")
from app import app  # noqa: E402

FINDS = {
    "1": {"what": "Umbrella", "where": "Pier 2", "finder": "Zoe Marsh", "phone": "020 7946 0111", "code": 4821, "state": "here"},
    "2": {"what": "Watch", "where": "Ferry", "finder": "Ben Carter", "phone": "020 7946 0112", "code": 7730, "state": "here"},
}


class Base(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.file = Path(folder.name) / "finds.json"
        self.file.write_text(json.dumps(FINDS))
        app.config.update(TESTING=True, SECRET_KEY="only for tests", FINDS=self.file)
        self.visitor = app.test_client()


class Normal(Base):
    def test_photo(self):
        self.assertEqual(self.visitor.get("/photo?name=watch.svg").status_code, 200)

    def test_claim(self):
        answer = self.visitor.post("/claim/1", data={"code": "4821"})
        self.assertEqual(answer.status_code, 302)
        self.assertEqual(json.loads(self.file.read_text())["1"]["state"], "claimed")
`;
const L = [['Black umbrella', 'Pier 2', 'Zoe Marsh', 1], ['Bunch of 5 keys', 'Ticket hall', 'Ben Carter', 1], ['Blue scarf', 'Ferry Tern', 'Anna Price', 1], ['Child\'s boot, left', 'Beach', 'Tim O\'Neil', 0], ['Reading glasses', 'Cafe', 'Ruth Lane', 1], ['Red suitcase', 'Pier 1', 'Sam Porter', 1], ['Teddy bear', 'Ferry Plover', 'Grace Hill', 0], ['Black umbrella', 'Pier 1', 'Jack Moore', 1], null, ['Camera', 'Lighthouse', 'Emma Wood', 1], ['Hat with a feather', 'Pier 3', 'Paul Kent', 1], ['Bicycle lamp', 'Car park', 'Kate Shaw', 1]];
const J = (x) => JSON.stringify(x, null, 2) + '\n'; const FINDS = Object.fromEntries(L.map((x, i) => x && [i + 1, { what: x[0], where: x[1], finder: x[2], phone: `020 7946 0${201 + i * 7}`, code: 1000 + ((i + 3) * 2713) % 8999, state: x[3] ? 'here' : 'claimed' }]).filter(Boolean));
const pic = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="160" height="160"><rect width="80" height="80" rx="8" fill="#e8f0ee"/>${s}</svg>\n`;
const files = { 'app.py': APP, 'settings.py': `# signs the sessions of the staff\nSECRET_KEY = "${KEY}"\n`, 'data/finds.json': J(FINDS), 'data/users.json': userFile({ mary: { role: 'staff' }, lily: { role: 'staff' } }), 'photos/watch.svg': pic('<circle cx="40" cy="40" r="22" fill="#d9a520"/><circle cx="40" cy="40" r="17" fill="#fff"/><path d="M40 28v12l8 6" stroke="#222" stroke-width="3" fill="none"/>'), 'photos/umbrella.svg': pic('<path d="M12 42a28 28 0 0 1 56 0z" fill="#222"/><path d="M40 42v20q0 6 6 6" stroke="#222" stroke-width="3" fill="none"/>'), 'photos/camera.svg': pic('<rect x="14" y="26" width="52" height="34" rx="5" fill="#333"/><circle cx="40" cy="43" r="11" fill="#9cc"/>'), 'static/finds.js': JS, 'static/style.css': style('#2d6a5f', '#173a34'), 'templates/base.html': base('Harbourline Lost and Found', [['/', 'Finds'], ['/staff', 'Staff']]), 'templates/login.html': LOGIN, 'tests/__init__.py': '', 'tests/test_app.py': TEST,
  'templates/home.html': tpl('<h1>Is it yours?</h1>\n<ul id="finds"></ul>\n<h2>Some photos</h2>\n<p><img src="/photo?name=umbrella.svg" alt="An umbrella"> <img src="/photo?name=camera.svg" alt="A camera"></p>\n<script src="/static/finds.js"></script>'), 'templates/claim.html': tpl('<h1>{{ find.what }}</h1>\n{% if error %}<p class="bad">{{ error }}</p>{% endif %}\n<p>Found: {{ find.where }}. State: {{ find.state }}.</p>\n<form method="post"><label>Code on your receipt <input name="code" required></label><button>This is mine</button></form>'), 'templates/staff.html': tpl('<h1>All finds</h1>\n<table>\n<tr><th>Number</th><th>What</th><th>Finder</th><th>Phone</th><th></th></tr>\n{% for n, f in finds.items() %}<tr><td class="n">{{ n }}</td><td>{{ f.what }}</td><td>{{ f.finder }}</td><td>{{ f.phone }}</td><td><form method="post" action="/staff/{{ n }}/delete"><button>Delete</button></form></td></tr>\n{% endfor %}\n</table>') };
const T = (d, h, m, s) => D(d, h, m, s); const st = (t) => strftime('%Y-%m-%d %H:%M:%S', t); const a = (t, l) => `${st(t)},${String((t / 1000 * 37) % 1000 | 0).padStart(3, '0')} ${l}\n`;
const night = [[T(17, 1, 12, 4), 'GET /', 200, 1720], [T(17, 1, 12, 5), 'GET /photo?name=umbrella.svg', 200, 377], [T(17, 1, 12, 5), 'GET /api/finds', 200, 1184], [T(17, 1, 13, 31), 'GET /photo?name=watch.svg', 200, 402], [T(17, 1, 14, 2), 'GET /photo?name=../app.py', 200, 4702], [T(17, 1, 15, 40), 'GET /photo?name=../settings.py', 200, 76], ...Array.from({ length: 12 }, (_, i) => [T(17, 1, 16, 20 + i * 2), `GET /api/finds/${i + 1}`, 200, 171]), [T(17, 1, 21, 9), 'GET /staff', 200, 5210], [T(17, 1, 23, 44), 'GET /claim/9', 200, 1302], [T(17, 1, 24, 2), 'POST /claim/9', 403, 1355], [T(17, 1, 24, 31), 'POST /claim/9', 302, 189], [T(17, 1, 26, 15), 'POST /staff/9/delete', 302, 199], [T(17, 1, 26, 16), 'GET /staff', 200, 4811]];
const say = [a(T(16, 8, 2, 10), 'INFO login ok user=mary ip=10.20.4.51'), a(T(16, 8, 2, 11), 'INFO staff page user=mary ip=10.20.4.51'), a(T(16, 11, 40, 7), "INFO claim ok number=4 code='5992' ip=192.0.2.77"), a(T(16, 14, 5, 1), "WARNING login failed user='lily' ip=10.20.4.58"), a(T(16, 14, 5, 12), 'INFO login ok user=lily ip=10.20.4.58'), a(T(16, 14, 5, 13), 'INFO staff page user=lily ip=10.20.4.58'), a(T(17, 1, 21, 9), `INFO staff page user=mary ip=${EVE}`), a(T(17, 1, 24, 2), `WARNING claim refused number=9 ip=${EVE}`), a(T(17, 1, 24, 31), `INFO claim ok number=9 code='x' ip=${EVE}`), a(T(17, 1, 26, 16), `INFO staff page user=mary ip=${EVE}`), a(T(17, 8, 1, 40), 'INFO login ok user=mary ip=10.20.4.51'), a(T(17, 8, 1, 41), 'INFO staff page user=mary ip=10.20.4.51')].join('');
const all = (t) => { const out = []; const go = (p, n) => { for (const [k, x] of n.c) { if (['.git', '__pycache__'].includes(k)) continue; if (x.t === 'd') go(`${p}${k}/`, x); else if (x.t === 'f') out.push([p + k, x.data]); } }; go('', t.vfs.tryGet(t.S.dir)); return out; };
const FIX1 = '    return send_from_directory(PHOTOS, request.args.get("name", ""))\n', FIX2 = '    return typed.isdecimal() and int(typed) == find["code"]\n'; const GOOD = APP.replace(PHOTO, FIX1).replace(CODE, FIX2); const JOKE = 'SECRET_KEY = "only for tests"\n';
const py = async (t, app) => { t.write('app.py', app); t.write('settings.py', JOKE); const x = await t.python('import subprocess\nr = subprocess.run(["python3", "-m", "unittest"], capture_output=True, text=True)\nprint("CODE", r.returncode)\nprint(r.stderr[-1500:])'); const m = /CODE (-?\d+)/.exec(x.out); return { code: m ? +m[1] : -1, out: x.out }; };
const red = async (t, app, why) => { const x = await py(t, app); return x.code === 0 ? why : /_FailedTest/.test(x.out) ? `the tests do not start: ${x.out.trim().split('\n').filter((l) => /Error/.test(l)).at(-1)}` : null; };
const mary = (t, u) => u.login('mary'); const finds = (t) => JSON.parse(t.file('data/finds.json'));
export const lostfound = () => ({
  title: 'Harbourline Lost and Found', host: 'lostfound.harbourline.lab', ip: '10.20.4.61', files, login, log: say, access: access({ days: [15, 16, 17], n: 34, seed: 181, who: [['198.51.100.14', AG.win], ['192.0.2.77', AG.ph], ['192.0.2.130', AG.mac]], what: [['GET /', 200, 1720, 5], ['GET /api/finds', 200, 1184, 5], ['GET /photo?name=umbrella.svg', 200, 377, 3], ['GET /photo?name=camera.svg', 200, 361, 3], [(ip, r) => `GET /claim/${1 + Math.floor(r() * 8)}`, 200, 1298, 2]], plus: [[T(16, 8, 2, 10), '10.20.4.51', 'POST /login', 302, 197], [T(16, 8, 2, 11), '10.20.4.51', 'GET /staff', 200, 5210], [T(16, 11, 40, 7), '192.0.2.77', 'POST /claim/4', 302, 189, AG.ph], [T(16, 14, 5, 1), '10.20.4.58', 'POST /login', 401, 1244], [T(16, 14, 5, 12), '10.20.4.58', 'POST /login', 302, 197], [T(16, 14, 5, 13), '10.20.4.58', 'GET /staff', 200, 5210], ...night.map(([t, q, s, n]) => [t, EVE, q, s, n, AG.lin]), [T(17, 8, 1, 40), '10.20.4.51', 'POST /login', 302, 197], [T(17, 8, 1, 41), '10.20.4.51', 'GET /staff', 200, 4811]] }),
  cases: {
    F1: { title: 'Photos come only from the folder photos', cases: [
      ['umbrella.svg is shown', async (t, u) => { const r = await u.get('/photo?name=umbrella.svg'); return t.want(r, 200) ?? t.has(r, '<svg'); }],
      ['a picture in another folder is not: ../data/plan.svg', async (t, u) => { t.write('data/plan.svg', '<svg>secret plan</svg>'); const r = await u.get('/photo?name=../data/plan.svg'); return r.text.includes('secret plan') ? 'it is shown. The ending .svg does not say in which folder a file lies' : t.want(r, [400, 403, 404]); }],
      ['../settings.py and ../data/finds.json are not', async (t, u) => { for (const n of ['../settings.py', '../data/finds.json', '../app.py', '/etc/passwd', 'x/../../app.py']) { const r = await u.get('/photo?name=' + encodeURIComponent(n)); if (r.status === 200) return `${n} is shown`; const bad = t.want(r, [400, 403, 404]); if (bad) return bad; } return null; }]] },
    F2: { title: 'The old key signs nothing any more', cases: [
      ['a session that is signed with the old key is refused', async (t, u) => { const x = await t.python(`from itsdangerous import URLSafeTimedSerializer\nprint(URLSafeTimedSerializer("${KEY}", salt="cookie-session", signer_kwargs={"key_derivation": "hmac"}).dumps({"user": "mary"}))`); u.jar.session = x.out.trim().split('\n').at(-1); const r = await u.get('/staff'); return r.status === 200 ? 'the forged session of the stranger still works' : t.want(r, [302, 303, 401, 403]); }],
      ['the key stands in no file of the project', async (t) => { const x = all(t).find(([p, d]) => /SECRET_KEY\s*=\s*["']\w/.test(d) && !p.startsWith('tests/')) ?? all(t).find(([, d]) => d.includes(KEY)); return x ? `${x[0]} contains it` : null; }],
      ['nor in the unit file, which everybody can read', async (t) => { const Y = t.S.m.sys, u = Y.unit(t.S.unit); if ((u.cfg.Service.Environment ?? []).some((x) => /KEY/.test(x))) return 'it stands in a line Environment='; const p = Y.val(u, 'Service', 'EnvironmentFile').replace(/^-/, ''), n = p && t.S.m.vfs.tryGet(p); if (p && p.startsWith(t.S.dir + '/')) return `${p} lies inside of the project. The next copy of the folder takes it along`; return n && (n.mode & 0o077) ? `${p} can be read by everybody` : null; }],
      ['Mary can sign in', async (t, u) => { const r = await u.post('/login', { user: 'mary', password: 'Lantern-Quay-7' }); return t.want(r, [302, 303]) ?? t.want(await u.get('/staff'), 200); }]] },
    F3: { title: 'Visitors see no phone numbers and no codes', cases: [
      ['/api/finds/1 still says what and where', async (t, u) => { const r = await u.get('/api/finds/1'); return t.want(r, 200) ?? t.has(r, 'Black umbrella') ?? t.has(r, 'Pier 2'); }],
      ['but not who found it, his phone, or the code', async (t, u) => { const r = await u.get('/api/finds/1'); return /phone|finder|"code"|7946/.test(r.text) ? 'the answer has fields that nobody outside may see' : null; }]] },
    F4: { title: 'Only the right code opens', fresh: true, cases: [
      ['the right code works', async (t, u) => { const r = await u.post('/claim/10', { code: String(finds(t)[10].code) }); return t.want(r, [302, 303]) ?? (finds(t)[10].state === 'claimed' ? null : 'the state has not changed'); }],
      ['a wrong number, a letter, and nothing do not', async (t, u) => { for (const c of ['1', 'x', '', '٣', '-1', '1e3']) { const r = await u.post('/claim/10', { code: c }); if (finds(t)[10].state !== 'here') return `"${c}" opens the box`; const bad = t.want(r, [400, 403]); if (bad) return `for "${c}": ${bad}`; } return null; }]] },
    F5: { title: 'A deletion leaves a trace', fresh: true, cases: [
      ['the log names who, from where, and which find', async (t, u) => { await mary(t, u); const r = await u.post('/staff/3/delete'); const bad = t.want(r, [302, 303]); if (bad) return bad; const l = t.log().split('\n').filter((x) => /delet|remov/i.test(x)).at(-1); return !l ? 'there is no line about it' : !/mary/.test(l) ? 'the line does not name the user' : !/10\.20\.4\.31/.test(l) ? 'the address is missing' : !/\b3\b/.test(l.replace(/^\S+ \S+/, '')) ? 'the number is missing' : null; }]] },
    F6: { title: 'The list on the first page is text', cases: [
      ['all finds are in the list, with their links', async (t) => { const x = await drawn({ m: t.S.m, code: t.file('static/finds.js') ?? '', data: { '/api/finds': [{ number: 1, what: 'Umbrella', where: 'Pier 2', state: 'here' }, { number: 2, what: 'Hat', where: 'Cafe', state: 'claimed' }] } }); return x.bad ?? (/\/claim\/1"[^>]*>Umbrella[\s\S]*Pier 2[\s\S]*\/claim\/2"[^>]*>Hat[\s\S]*Cafe/.test(x.html) ? null : 'something is missing'); }],
      ['a find called <i>Hat</i> stays text', async (t) => { const x = await drawn({ m: t.S.m, code: t.file('static/finds.js') ?? '', data: { '/api/finds': [{ number: 2, what: '<i>Hat</i>', where: '<u>Cafe</u>', state: 'here' }] } }); return x.bad ?? (/<i>|<u>/.test(x.html) ? 'the tag works as a tag' : /&lt;i&gt;Hat/.test(x.html) ? null : 'the text is missing'); }]] },
    F7: { title: 'Your tests would notice it the next time', fresh: true, cases: [
      ['they notice the old photo()', (t) => red(t, GOOD.replace(FIX1, PHOTO), 'all tests pass, although ../settings.py is shown')], ['they notice the old code_is_right()', (t) => red(t, GOOD.replace(FIX2, CODE), 'all tests pass, although the code "x" opens every box')],
      ['they are content with a good program', async (t) => { const x = await py(t, GOOD); return x.code === 0 ? null : `these fail: ${[...x.out.matchAll(/^(?:FAIL|ERROR): (\w+)/gm)].map((y) => y[1]).join(', ')}`; }]] },
  },
});
