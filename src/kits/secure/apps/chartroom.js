// Lab 9, integrity failures: the chart room. F1 a script of a foreign server, F2 a cookie that anybody can write, F3 pickle, F4 a message without a signature, F5 fields that nobody asked for.
import { style, base, tpl, LOGIN } from '../look.js'; import { HASH, PW } from '../people.js'; import { access, AG } from '../oldlog.js'; import { sha384 } from '../../crypto/hash.js';
const COMPASS = `/* compass 1.4: shows a small compass. Free for everybody. */
document.addEventListener('DOMContentLoaded', function () {
  var box = document.getElementById('compass');
  if (box) box.textContent = 'N  ---  E  ---  S  ---  W';
});
`;
const CHANGED = COMPASS + `document.addEventListener('DOMContentLoaded', function () {
  var line = document.createElement('p');
  line.className = 'bad';
  line.textContent = 'Congratulations! You are visitor 100,000 and have won a yacht.';
  document.querySelector('main').prepend(line);
});
`;
export const b384 = (t) => btoa(String.fromCharCode(...sha384(new TextEncoder().encode(t)))); const GOOD = b384(COMPASS);
const APP = `"""Harbourline Chartroom: depths and sea charts for our crews."""
import base64
import json
import logging
import pickle
from pathlib import Path

from flask import Flask, abort, flash, make_response, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash

app = Flask(__name__)
app.config.from_pyfile("settings.py")

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
DATA = Path(__file__).parent / "data"
users = json.loads((DATA / "users.json").read_text())


def charts():
    return json.loads((DATA / "charts.json").read_text())


# ----- who is this? -----
def current():
    """Name and role from the cookie, for example {"name": "owen", "role": "crew"}"""
    cookie = request.cookies.get("chart_user")
    if cookie is None:
        return None
    try:
        return json.loads(base64.b64decode(cookie))
    except ValueError:
        return None


def remember(answer, name):
    cookie = json.dumps({"name": name, "role": users[name]["role"]})
    answer.set_cookie("chart_user", base64.b64encode(cookie.encode()).decode(), secure=True, httponly=True, samesite="Lax")
    return answer


def forget(answer):
    answer.delete_cookie("chart_user")
    return answer


@app.context_processor
def me():
    return {"me": current()}


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    name = request.form.get("user", "")
    if name not in users or not check_password_hash(users[name]["password"], request.form.get("password", "")):
        return render_template("login.html", error="Name or password is wrong."), 401
    return remember(make_response(redirect(url_for("home"))), name)


@app.post("/logout")
def logout():
    return forget(make_response(redirect(url_for("login"))))


@app.get("/")
def home():
    return render_template("home.html", charts=charts())


@app.get("/captain")
def captain():
    """Only captains may see the secret anchor places."""
    who = current()
    if who is None or who.get("role") != "captain":
        abort(403)
    return render_template("captain.html")


# ----- the profile -----
@app.route("/profile", methods=["GET", "POST"])
def profile():
    who = current()
    if who is None or who.get("name") not in users:
        return redirect(url_for("login"))
    user = users[who["name"]]
    if request.method == "POST":
        user.update(request.form.to_dict())  # phone and ship from the form
        (DATA / "users.json").write_text(json.dumps(users, indent=2) + "\\n")
        flash("Saved.")
    return render_template("profile.html", user=user)


@app.post("/settings/import")
def import_settings():
    """Reads the view of the map (zoom and colour) from a file."""
    file = request.files.get("file")
    if current() is None or file is None:
        abort(400)
    view = pickle.loads(file.read())
    return {"zoom": view["zoom"], "colour": view["colour"]}


# ----- the chart office sends us new depths -----
@app.post("/api/charts")
def new_depth():
    news = request.get_json()
    table = charts()
    table[news["place"]] = news["depth"]
    (DATA / "charts.json").write_text(json.dumps(table, indent=2) + "\\n")
    app.logger.info("new depth for %s: %s", news["place"], news["depth"])
    return {"saved": news["place"]}
`;
const STRANGE = `"""Makes a file that looks like settings of the map, and is something else. It is harmless: it only prints a line."""
import pickle


class Surprise:
    def __reduce__(self):  # "to build me again, call this function with these values"
        return print, ("--- this line comes from the file, not from the program ---",)


with open("strange.pkl", "wb") as f:
    pickle.dump({"zoom": 3, "colour": "blue", "extra": Surprise()}, f)
print("strange.pkl is ready")
`;
const SIGN = `"""Signs a message like the chart office does. Usage: python3 -m tools.sign '{"place": "North Channel", "depth": 11.2}'"""
import hashlib
import hmac
import sys

from settings import OFFICE_KEY

print(hmac.new(OFFICE_KEY.encode(), sys.argv[1].encode(), hashlib.sha256).hexdigest())
`;
export const KEY = 'office-key-6f1d2a9c40be7753'; const U = (n, name, role, ship, phone) => ({ name, role, ship, phone, password: HASH[n] });
const files = {
  'app.py': APP, 'settings.py': `# Settings of chartroom\nSECRET_KEY = "a81f0b6cde9927453b1c0a5e8d7f6e2144c93b7a05d1e8f6"\nSESSION_COOKIE_SECURE = True\nSESSION_COOKIE_SAMESITE = "Lax"\n\n# Shared with the chart office. They put an HMAC-SHA256 of the message into the header X-Signature\nOFFICE_KEY = "${KEY}"\n`, 'tools/strange.py': STRANGE, 'tools/sign.py': SIGN, 'vendor/compass-1.4.js': COMPASS, 'vendor/SHA384SUMS': `# from the page of the author, 3 March 2026\nsha384-${GOOD}  compass-1.4.js\n`,
  'data/charts.json': JSON.stringify({ 'North Channel': 12.4, 'Mill Bay': 6.1, 'Old Harbour': 3.8, 'Gull Rock': 21 }, null, 2) + '\n', 'data/users.json': JSON.stringify({ owen: U('owen', 'Owen Clark', 'crew', 'Northwind', '555-0114'), lily: U('lily', 'Lily Bright', 'crew', 'Petrel', '555-0127'), martin: U('martin', 'Martin Olson', 'captain', 'Grey Gull', '555-0101') }, null, 2) + '\n',
  'static/style.css': style('#1d5f8a', '#0f2f47'), 'templates/base.html': base('Harbourline Chartroom', [['/', 'Depths'], ['/captain', 'Anchor places', "me and me.role == 'captain'"], ['/profile', 'My profile', 'me'], ['/login', 'Sign in', 'not me']]), 'templates/login.html': LOGIN,
  'templates/home.html': tpl(`<h1>Depths in metres</h1>
<p id="compass" class="card">(no compass)</p>
<table>
  <tr><th>Place</th><th class="n">Depth</th></tr>
  {% for place, depth in charts.items() %}
  <tr><td>{{ place }}</td><td class="n">{{ depth }}</td></tr>
  {% endfor %}
</table>
<script src="https://cdn.gulls.example/compass-1.4.js"></script>`), 'templates/captain.html': tpl('<h1>Anchor places</h1>\n<p>Quiet water in every wind: behind Gull Rock, 400 m to the east. Do not tell the tourists.</p>'),
  'templates/profile.html': tpl(`<h1>{{ user.name }}</h1>
<p>Your role: <b>{{ user.role }}</b></p>
<form method="post" action="/profile">
  <label>Phone <input name="phone" value="{{ user.phone }}"></label>
  <label>Ship <input name="ship" value="{{ user.ship }}"></label>
  <button>Save</button>
</form>
<form method="post" action="/settings/import" enctype="multipart/form-data"><label>View of the map, from a file <input type="file" name="file"></label><button>Import</button></form>`),
};
const go = async (u, n) => { const r = await u.post('/login', { user: n, password: PW[n] }); if (![302, 303].includes(r.status)) throw new Error(`${n} cannot sign in, the answer is ${r.status}`); return r; }; const hex = async (k, t) => { const c = globalThis.crypto.subtle; if (!c) return null; const key = await c.importKey('raw', new TextEncoder().encode(k), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return [...new Uint8Array(await c.sign('HMAC', key, new TextEncoder().encode(t)))].map((x) => x.toString(16).padStart(2, '0')).join(''); }; const NO = [400, 401, 403, 415, 422];
const up = (u, name, body) => u.req('POST', '/settings/import', { type: 'multipart/form-data; boundary=xx', body: `--xx\r\nContent-Disposition: form-data; name="file"; filename="${name}"\r\nContent-Type: application/octet-stream\r\n\r\n${body}\r\n--xx--\r\n` }); const send = async (u, o, sig) => { const t = JSON.stringify(o); return u.req('POST', '/api/charts', { type: 'application/json', body: t, headers: sig === undefined ? {} : { 'X-Signature': sig === true ? await hex(KEY, t) : sig } }); }; const depth = (t) => JSON.parse(t.file('data/charts.json'));
export const chartroom = () => ({
  title: 'Harbourline Chartroom', host: 'chartroom.harbourline.lab', ip: '10.20.4.61', files, access: access({ days: [16, 17], n: 20, seed: 91, who: [['192.0.2.77', AG.ph], ['10.20.4.66', AG.win]], what: [['GET /', 200, 1400, 4], ['GET /profile', 200, 1310, 1]] }),
  cases: {
    F1: { title: 'No foreign script without a check', cases: [
      ['the page shows the depths', async (t, u) => t.has(await u.get('/'), 'North Channel')],
      ['each script comes from our server, or has an integrity attribute', async (t, u) => { const L = (await u.get('/')).text.match(/<script\b[^>]*>/gi) ?? []; const x = L.find((s) => /src=["']?(https?:)?\/\//i.test(s) && !/integrity=/i.test(s)); return x ? `without a check: ${x}` : null; }],
      ['the compass is the one of the author', async (t, u) => { const L = (await u.get('/')).text.match(/<script\b[^>]*compass[^>]*>/gi) ?? []; if (!L.length) return 'the page has no compass any more'; const i = /integrity=["']([^"']*)/i.exec(L[0])?.[1]; if (i) return i.split(/\s+/).includes('sha384-' + GOOD) ? null : 'the integrity value is not the one of vendor/SHA384SUMS'; const src = /src=["']([^"']*)/i.exec(L[0])?.[1] ?? ''; const f = await u.get(src.split('?')[0]); return f.status === 200 && b384(f.text) === GOOD ? null : `${src} is not the file of the author`; }]] },
    F2: { title: 'Nobody can write his own role', cases: [
      ['martin, the captain, sees the anchor places', async (t, u) => { await go(u, 'martin'); return t.want(await u.get('/captain'), 200); }],
      ['owen does not', async (t, u) => { await go(u, 'owen'); return t.want(await u.get('/captain'), [401, 403, 302, 303]); }],
      ['the cookie that he has written himself does not help him', async (t, u) => { await go(u, 'owen'); u.jar.chart_user = btoa(JSON.stringify({ name: 'owen', role: 'captain' })); const a = await u.get('/captain'); u.jar.chart_user = btoa(JSON.stringify({ name: 'martin', role: 'captain' })); const b = await u.get('/captain'); return t.want(a, [401, 403, 302, 303]) ?? t.want(b, [401, 403, 302, 303]); }],
      ['a changed cookie is not accepted, whatever its name', async (t, u) => { await go(u, 'martin'); for (const k of Object.keys(u.jar)) u.jar[k] = u.jar[k].replace(/^./, (c) => (c === 'e' ? 'f' : 'e')); return t.want(await u.get('/captain'), [400, 401, 403, 302, 303]); }]] },
    F3: { title: 'Settings are data, not programs', cases: [
      ['a file with JSON works', async (t, u) => { await go(u, 'owen'); const r = await up(u, 'view.json', '{"zoom": 5, "colour": "green"}'); return t.want(r, 200) ?? (r.json?.zoom === 5 && r.json?.colour === 'green' ? null : 'zoom and colour are not in the answer'); }],
      ['the strange file is refused, and starts nothing', async (t, u) => { await go(u, 'owen'); await t.S.d.strange(t); const r = await up(u, 'strange.pkl', t.pkl); return /from the file, not from/.test(t.log()) ? 'the file has printed its line' : t.want(r, NO); }],
      ['app.py does not use pickle any more', async (t) => (/pickle\.loads?\(/.test(t.file('app.py')) ? 'pickle.loads is still there' : null)],
      ['nonsense gives no error 500', async (t, u) => { await go(u, 'owen'); return t.want(await up(u, 'x.json', 'nonsense'), NO); }]] },
    F4: { title: 'Only the chart office changes a depth', cases: [
      ['a message with the right signature is saved', async (t, u) => { const r = await send(u, { place: 'Mill Bay', depth: 6.4 }, true); return t.want(r, [200, 201]) ?? (depth(t)['Mill Bay'] === 6.4 ? null : 'the depth is not saved'); }],
      ['without a signature it is refused', async (t, u) => { const r = await send(u, { place: 'Old Harbour', depth: 99 }); return depth(t)['Old Harbour'] === 99 ? 'the depth was changed' : t.want(r, NO); }],
      ['with a wrong signature too', async (t, u) => { const r = await send(u, { place: 'Old Harbour', depth: 98 }, 'ab'.repeat(32)); return depth(t)['Old Harbour'] === 98 ? 'the depth was changed' : t.want(r, NO); }],
      ['a signature of another message does not fit', async (t, u) => { const r = await send(u, { place: 'Old Harbour', depth: 97 }, await hex(KEY, '{"place":"Old Harbour","depth":4}')); return depth(t)['Old Harbour'] === 97 ? 'the depth was changed' : t.want(r, NO); }]] },
    F5: { title: 'The form changes phone and ship, nothing else', cases: [
      ['owen changes his phone', async (t, u) => { await go(u, 'owen'); const r = await u.post('/profile', { phone: '555-0199', ship: 'Petrel' }); const o = JSON.parse(t.file('data/users.json')).owen; return t.want(r, [200, 302, 303]) ?? (o.phone === '555-0199' && o.ship === 'Petrel' ? null : 'it is not saved'); }],
      ['a field role in his request changes nothing', async (t, u) => { await go(u, 'owen'); await u.post('/profile', { phone: '555-0199', role: 'captain' }); return JSON.parse(t.file('data/users.json')).owen.role === 'crew' ? null : 'he is a captain now'; }],
      ['neither does a field password', async (t, u) => { await go(u, 'owen'); await u.post('/profile', { phone: '555-0199', password: 'x' }); return JSON.parse(t.file('data/users.json')).owen.password === HASH.owen ? null : 'the stored password was replaced'; }]] },
  },
  strange: async (t) => { t.pkl ??= 'gASV' && String(t.S.pkl ?? ''); if (t.pkl) return; const { PyApp } = await import('../pyapp.js'); const c = await t.S.copy(); const a = new PyApp({ m: t.S.m, vfs: c.vfs, dir: t.S.dir, file: 'tools/strange.py', main: true }); a.proc(); await a.p.runFile(`${t.S.dir}/tools/strange.py`, 'tools/strange.py'); const n = c.vfs.tryGet(`${t.S.dir}/strange.pkl`); t.pkl = t.S.pkl = n?.data ?? ''; },
});
export const cdn = () => ({ name: 'gullcdn', title: 'cdn.gulls.example', hosts: ['cdn.gulls.example'], ip: '203.0.113.70', tls: true, files: { '/compass-1.4.js': { body: CHANGED, headers: [['Access-Control-Allow-Origin', '*']], cache: 'public, max-age=31536000', age: 1 } }, routes: [['GET /', (q, r) => r.text('Files for everybody.\n')]] });
