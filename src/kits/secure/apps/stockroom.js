// Lab 15, reading code: a list of spare parts. F1 eval, F2 a path from outside, F3 a door without a lock, F4 innerHTML, F5 the small findings of bandit, F6 the own scanner in tools/scan.py.
import { style, base, tpl, LOGIN } from '../look.js'; import { userFile, login } from '../people.js'; import { access, AG } from '../oldlog.js'; import { drawn } from '../minidom.js'; import { bandit } from '../../project/bandit.js';
const APP = `"""Harbourline Stockroom: spare parts for our ships."""
import hashlib
import json
import random
import subprocess
from functools import wraps
from pathlib import Path

import requests
from flask import Flask, abort, flash, jsonify, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash

app = Flask(__name__)
app.config.from_pyfile("settings.py")
DATA = Path(__file__).parent / "data"
SHEETS = DATA / "sheets"
TIPS = ["Count twice, write once.", "Heavy boxes go down.", "Close the paint."]


def load(name):
    return json.loads((DATA / name).read_text())


def save(name, content):
    (DATA / name).write_text(json.dumps(content, indent=2) + "\\n")


def note(what):
    changes = load("changes.json")
    changes.append({"who": session.get("user", "somebody"), "what": what})
    save("changes.json", changes[-20:])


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
    name = request.form.get("user", "")
    user = load("users.json").get(name)
    if user is None or not check_password_hash(user["password"], request.form.get("password", "")):
        return render_template("login.html", error="Name or password is wrong."), 401
    session.clear()
    session["user"] = name
    return redirect(url_for("home"))


@app.get("/")
@login_required
def home():
    week = subprocess.run("date +%V", shell=True, capture_output=True, text=True).stdout
    return render_template("home.html", parts=load("parts.json"), tip=random.choice(TIPS), week=week)


@app.post("/count")
@login_required
def count():
    """Changes the number of a part. 12 * 4 is allowed: twelve boxes of four."""
    parts = load("parts.json")
    part = parts.get(request.form.get("part", ""))
    if part is None:
        abort(404)
    part["number"] = eval(request.form.get("number", ""))
    save("parts.json", parts)
    note(f"{part['name']}: {part['number']}")
    return redirect(url_for("home"))


@app.post("/parts/<key>/remove")
def remove(key):
    parts = load("parts.json")
    if key not in parts:
        abort(404)
    note(f"{parts.pop(key)['name']} removed")
    save("parts.json", parts)
    flash("The part is removed.")
    return redirect(url_for("home"))


@app.get("/sheet")
@login_required
def sheet():
    """Shows the data sheet of a part."""
    file = SHEETS / request.args.get("name", "")
    if not file.is_file():
        abort(404)
    text = file.read_text()
    mark = hashlib.md5(text.encode()).hexdigest()  # has the sheet changed?
    return render_template("sheet.html", name=file.name, text=text, mark=mark)


@app.get("/price/<key>")
@login_required
def price(key):
    """Asks the supplier what a part costs today."""
    cost = None
    try:
        cost = requests.get(f"https://parts.anchor-supply.example/price/{key}").json()["price"]
    except Exception:
        pass
    return render_template("price.html", part=load("parts.json").get(key) or abort(404), cost=cost)


@app.get("/api/changes")
@login_required
def changes():
    return jsonify(load("changes.json"))


if __name__ == "__main__":
    app.run(debug=True)
`;
const JS = `// The last changes, newest first
async function showChanges() {
  const list = document.getElementById('changes');
  const changes = await (await fetch('/api/changes')).json();
  for (const change of changes.reverse()) {
    list.innerHTML += '<li><b>' + change.who + '</b> ' + change.what + '</li>';
  }
}

showChanges();
`;
const SCAN = `"""Our own small scanner: rules that only Harbourline needs.

    python3 tools/scan.py             looks at this project
    python3 tools/scan.py FOLDER      looks at another folder
"""
import re
import sys
from pathlib import Path

# file ending, pattern, message
RULES = [
    (".py", r"verify\\s*=\\s*False", "the certificate is not checked"),
]

OPEN = {"login"}  # addresses that need no sign-in, each with a good reason


def rules(path):
    """Compares each line with the table."""
    for number, line in enumerate(path.read_text().splitlines(), 1):
        for ending, pattern, message in RULES:
            if path.suffix == ending and re.search(pattern, line):
                yield number, message


def doors(path):
    """Finds addresses without @login_required."""
    return []  # not written yet


def main(folder):
    found = 0
    for path in sorted([*folder.glob("*.py"), *folder.glob("static/*.js")]):
        for number, message in [*rules(path), *doors(path)]:
            print(f"{path.relative_to(folder)}:{number}: {message}")
            found += 1
    print(f"{found} found")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent))
`;
const LIST = `# Checklist for reading code

1. **Doors.** Which addresses are there? Who may use each of them, and where is that checked?
2. **Inputs.** Follow each text from outside (form, address, header, cookie, file, answer of a service). Where does it arrive?
   - in a command, a query, a path, a page, a program: who makes it harmless?
3. **Secrets.** Does a key or a password stand in the code, in the log, in the page?
4. **Mistakes.** What happens if a step fails? Is something hidden with \`pass\`?
5. **Foreign parts.** What do we import, and what if the other side does not answer?
6. **Order.** First check, then act. Is there a way around the check?
`;
const PARTS = { rope: ['Rope, 20 m', 12], lamp: ['Storm lamp', 7], bell: ['Brass bell', 2], paint: ['Red paint, 2 l', 31] }; const J = (x) => JSON.stringify(x, null, 2) + '\n';
const files = { 'app.py': APP, 'settings.py': 'import os\n\nSECRET_KEY = os.environ.get("SECRET_KEY")\n', 'checklist.md': LIST, 'tools/scan.py': SCAN, 'data/parts.json': J(Object.fromEntries(Object.entries(PARTS).map(([k, [name, number]]) => [k, { name, number }]))), 'data/changes.json': J([{ who: 'owen', what: 'Storm lamp: 7' }, { who: 'mary', what: 'Brass bell: 2' }]), 'data/users.json': userFile({ mary: { role: 'staff' }, owen: { role: 'staff' } }),
  'data/sheets/rope.txt': 'Rope, 20 m\nHolds 1200 kg. Keep it dry. Look for cuts before you use it.\n', 'data/sheets/lamp.txt': 'Storm lamp\n6 hours with a full battery. Not for the engine room.\n', 'data/sheets/bell.txt': 'Brass bell\nPolish it on Fridays.\n', 'data/sheets/paint.txt': 'Red paint, 2 l\nDries in 5 hours. Open the windows.\n', 'static/stock.js': JS, 'static/style.css': style('#4c6b2f', '#28391a'), 'templates/base.html': base('Harbourline Stockroom', [['/', 'Parts', 'session.user']]), 'templates/login.html': LOGIN,
  'templates/home.html': tpl(`<h1>Spare parts, week {{ week }}</h1>
<p class="dim">Tip of the day: {{ tip }}</p>
<table>
  <tr><th>Part</th><th class="n">Number</th><th></th></tr>
  {% for key, p in parts.items() %}
  <tr><td><a href="/sheet?name={{ key }}.txt">{{ p.name }}</a></td><td class="n">{{ p.number }}</td><td><a href="/price/{{ key }}">Price</a></td></tr>
  {% endfor %}
</table>
<h2>Count again</h2>
<form class="row" method="post" action="/count">
  <label>Part <select name="part">{% for key, p in parts.items() %}<option value="{{ key }}">{{ p.name }}</option>{% endfor %}</select></label>
  <label>Number <input name="number" placeholder="12 or 12 * 4" required></label>
  <button>Save</button>
</form>
<h2>Last changes</h2>
<ul id="changes"></ul>
<script src="/static/stock.js"></script>`), 'templates/sheet.html': tpl('<h1>{{ name }}</h1>\n<pre>{{ text }}</pre>\n<p class="dim">Mark {{ mark }}</p>'), 'templates/price.html': tpl('<h1>{{ part.name }}</h1>\n{% if cost %}<p>Price today: {{ cost }}</p>{% else %}<p class="bad">The supplier does not answer.</p>{% endif %}') };
const parts = (t) => JSON.parse(t.file('data/parts.json')); const look = (t) => bandit(Object.fromEntries(['app.py', 'settings.py'].map((f) => [f, t.file(f) ?? '']))); const mary = async (t, u) => u.login('mary');
const probe = async (t, F, args = '/home/learner/probe') => { for (const [k, v] of Object.entries(F)) { const p = `${args}/${k}`; for (let d = p.slice(0, p.lastIndexOf('/')), L = []; ; ) { if (t.vfs.tryGet(d)) { for (const x of L.reverse()) t.vfs.put(x, { type: 'd', owner: 'learner' }); break; } L.push(d); d = d.slice(0, d.lastIndexOf('/')); } t.vfs.put(p, { data: v, owner: 'learner' }); } const x = await t.python(`import runpy_, sys`.replace('runpy_', 'subprocess') + `\nr = subprocess.run([sys.executable, "tools/scan.py", "${args}"], capture_output=True, text=True)\nprint(r.stdout + r.stderr[-300:])`); return x.out; };
const P1 = `from flask import Flask\napp = Flask(__name__)\n\n\n@app.get("/a")\n@login_required\ndef locked():\n    return "a"\n\n\n@app.post("/b")\ndef unlocked():\n    return "b"\n\n\n@app.route("/login")\ndef login():\n    return "c"\n\n\ndef helper():\n    return 1\n`;
export const stockroom = () => ({
  title: 'Harbourline Stockroom', host: 'stockroom.harbourline.lab', ip: '10.20.4.61', files, login, env: { SECRET_KEY: 'b3c1f0a47d5e4f0aa1c5d7e29b8840f6' }, access: access({ days: [16, 17], n: 26, seed: 161, who: [['10.20.4.51', AG.win], ['10.20.4.55', AG.lin]], what: [['GET /', 200, 1903, 6], ['GET /sheet?name=rope.txt', 200, 640, 2], ['GET /price/lamp', 200, 512, 1], ['POST /count', 302, 189, 1]] }),
  cases: {
    F1: { title: 'A number is a number, not a program', fresh: true, cases: [
      ['12 and 12 * 4 work', async (t, u) => { await mary(t, u); for (const [x, n] of [['12', 12], ['12 * 4', 48]]) { const r = await u.post('/count', { part: 'rope', number: x }); const bad = t.want(r, [302, 303]) ?? (parts(t).rope.number === n ? null : `${x} gives ${parts(t).rope.number}`); if (bad) return bad; } return null; }],
      ['a program in this field does not run', async (t, u) => { await mary(t, u); const r = await u.post('/count', { part: 'rope', number: 'len(load("users.json"))' }); return parts(t).rope.number === 2 ? 'it has run, and counted our users' : t.want(r, [400, 422]); }],
      ['letters, nothing, and -5 are refused with 400', async (t, u) => { await mary(t, u); for (const x of ['twelve', '', '-5']) { const r = await u.post('/count', { part: 'rope', number: x }); const bad = t.want(r, [400, 422], `for "${x}"`); if (bad) return bad; } return null; }]] },
    F2: { title: 'A sheet comes only from the folder of the sheets', cases: [
      ['rope.txt is shown', async (t, u) => { await mary(t, u); const r = await u.get('/sheet?name=rope.txt'); return t.want(r, 200) ?? t.has(r, '1200 kg'); }],
      ['../users.json is not', async (t, u) => { await mary(t, u); for (const x of ['../users.json', '../../settings.py', 'x/../../users.json']) { const r = await u.get('/sheet?name=' + encodeURIComponent(x)); if (/scrypt|SECRET_KEY/.test(r.text)) return `${x} is shown`; const bad = t.want(r, [400, 403, 404]); if (bad) return bad; } return null; }],
      ['/etc/passwd neither', async (t, u) => { await mary(t, u); const r = await u.get('/sheet?name=/etc/passwd'); return t.not(r, 'root:', 'it is shown. With an absolute path, the part before it is thrown away') ?? t.want(r, [400, 403, 404]); }]] },
    F3: { title: 'Only signed-in people remove a part', fresh: true, cases: [
      ['Mary can remove the bell', async (t, u) => { await mary(t, u); const r = await u.post('/parts/bell/remove'); return t.want(r, [302, 303]) ?? (parts(t).bell ? 'the bell is still there' : null); }],
      ['a stranger cannot', async (t, u) => { const r = await u.post('/parts/bell/remove'); return parts(t).bell ? t.want(r, [302, 303, 401, 403]) : 'the bell is gone, and nobody was signed in'; }]] },
    F4: { title: 'The list of changes is text', cases: [
      ['the names and the changes are shown, the newest first', async (t) => { const x = await drawn({ m: t.S.m, code: t.file('static/stock.js') ?? '', data: { '/api/changes': [{ who: 'owen', what: 'Storm lamp: 7' }, { who: 'mary', what: 'Brass bell: 2' }] } }); return x.bad ?? (/mary[\s\S]*Brass bell: 2[\s\S]*owen[\s\S]*Storm lamp: 7/.test(x.html) ? null : 'something is missing, or the order is wrong'); }],
      ['a part called <i>Rope</i> stays text', async (t) => { const x = await drawn({ m: t.S.m, code: t.file('static/stock.js') ?? '', data: { '/api/changes': [{ who: '<u>owen</u>', what: '<i>Rope</i>: 7' }] } }); return x.bad ?? (/<i>Rope|<u>owen/.test(x.html) ? 'the tag works as a tag' : /&lt;i&gt;Rope/.test(x.html) ? null : 'the text is missing, or changed'); }]] },
    F5: { title: 'Every finding of bandit is repaired or explained', cases: [
      ['the supplier has 5 seconds at most to answer (B113)', async (t) => { const x = look(t); return x.bad ?? (x.L.some((i) => i.id === 'B113') ? 'requests.get still waits for ever' : null); }],
      ['a failure is written down, not hidden (B110)', async (t) => { const x = look(t); return x.L.some((i) => i.id === 'B110') ? 'there is still an except with only "pass"' : null; }],
      ['no shell for the number of the week (B602)', async (t, u) => { const x = look(t); if (x.L.some((i) => i.id === 'B602')) return 'shell=True is still there'; await mary(t, u); return t.has(await u.get('/'), 'week 47', 'the page does not show week 47 any more'); }],
      ['no debug mode in the code (B201)', async (t) => (look(t).L.some((i) => i.id === 'B201') ? 'debug=True is still there' : null)],
      ['md5 says that it is not for security (B324)', async (t, u) => { if (look(t).L.some((i) => i.id === 'B324')) return 'bandit still complains'; if (/nosec[^\n]*B324|md5[^\n]*nosec/.test(t.file('app.py'))) return 'use the argument usedforsecurity=False here. It says the same to Python and to people'; await mary(t, u); return t.has(await u.get('/sheet?name=rope.txt'), 'Mark ', 'the mark is gone'); }],
      ['random is explained with nosec B311 and a reason', async (t) => { const x = look(t); if (x.L.some((i) => i.id === 'B311')) return 'bandit still complains'; const s = t.file('app.py'); if (/#\s*nosec(?!\s*:?\s*B\d)/.test(s)) return 'name the number after nosec. Without it, every finding in this line is silent'; return /random\./.test(s) && !/nosec:?\s*B311\s*\S+.{4,}/.test(s) ? 'write a reason after the number' : null; }],
      ['nothing else is left', async (t) => { const x = look(t); const L = x.L.filter((i) => !['B404'].includes(i.id)); return L.length ? `${L[0].id} in line ${L[0].l}` : null; }]] },
    F6: { title: 'Our own scanner finds what bandit does not know', cases: [
      ['it finds an address without @login_required', async (t) => { const o = await probe(t, { 'app.py': P1 }); return /Traceback|Error/.test(o) ? `it stops with: ${o.trim().split('\n').at(-1)}` : /app\.py:\d+: .*unlocked/.test(o) ? null : 'the function "unlocked" in my example is not reported with its name'; }],
      ['it is silent about good addresses, login and normal functions', async (t) => { const o = await probe(t, { 'app.py': P1 }); return /\b(locked|login|helper)\b(?!_required)/.test(o.replace(/@?login_required/g, '')) ? `a false alarm: ${o.split('\n').find((l) => /\b(locked|login|helper)\b/.test(l.replace(/@?login_required/g, '')))}` : null; }],
      ['it finds innerHTML in a script', async (t) => { const o = await probe(t, { 'static/x.js': "const a = 1;\nbox.innerHTML = name;\nbox.textContent = name;\n" }, '/home/learner/probe2'); return /x\.js:2:/.test(o) ? (/x\.js:3:/.test(o) ? 'it complains about textContent too' : null) : 'line 2 of my example is not reported'; }],
      ['it has nothing to say about our project', async (t) => { const x = await t.python('import subprocess, sys\nr = subprocess.run([sys.executable, "tools/scan.py"], capture_output=True, text=True)\nprint(r.stdout + r.stderr[-300:])'); return /^0 found/m.test(x.out) ? null : `it says: ${x.out.trim().split('\n')[0]}`; }]] },
  },
});
