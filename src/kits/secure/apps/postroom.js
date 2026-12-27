// Lab 14, secrets and parts of a project: the letter to our guests. F1 keys in the files, F2 a key in the page, F3 a key in the log, F4 the list of parts.
import { style, base, tpl } from '../look.js'; import { access, AG } from '../oldlog.js'; import { drawn } from '../minidom.js'; import { parseReq, installed, siteOf, seedVenv } from '../pkg.js'; import { OLD, OLDER } from '../gullmail.js';
const APP = `"""Harbourline Postroom: one letter to all our guests."""
import json
import logging
from pathlib import Path

import quaymark
import requests
from flask import Flask, abort, flash, redirect, render_template, request, url_for
from itsdangerous import BadSignature, URLSafeSerializer
from markupsafe import Markup

import config

app = Flask(__name__)
app.config["SECRET_KEY"] = config.SECRET_KEY
sign = URLSafeSerializer(config.SECRET_KEY, salt="leave")

log = logging.getLogger("postroom")
handler = logging.FileHandler("/var/log/postroom/app.log")
handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
log.addHandler(handler)
log.setLevel(logging.INFO)

GUESTS = Path(__file__).parent / "data" / "guests.json"


def guests():
    return json.loads(GUESTS.read_text())


def ask(method, path, **more):
    """Asks Gullmail. The key goes into a header."""
    head = {"Authorization": f"Bearer {config.MAIL_KEY}"}
    return requests.request(method, config.MAIL_URL + path, headers=head, timeout=5, **more)


@app.get("/")
def home():
    return render_template("home.html", number=len(guests()))


@app.post("/letters")
def send():
    subject = request.form.get("subject", "").strip()
    text = request.form.get("text", "").strip()
    if not subject or not text:
        abort(400, "A subject and a text are needed.")
    log.info("letter %r with key %s", subject, config.MAIL_KEY)
    letter = [{"mail": g["mail"], "leave": url_for("leave", token=sign.dumps(g["mail"]), _external=True)} for g in guests()]
    answer = ask("POST", "/send", json={"subject": subject, "text": quaymark.render(text), "to": letter})
    if answer.status_code != 202:
        log.error("gullmail says %s", answer.status_code)
        return render_template("home.html", number=len(guests()), error=f"Gullmail does not take the letter: {answer.json()['error']}"), 502
    flash("The letter is on its way.")
    return redirect(url_for("home"))


@app.route("/leave/<token>", methods=["GET", "POST"])
def leave(token):
    """The link at the end of each letter: no more letters, please."""
    try:
        mail = sign.loads(token)
    except BadSignature:
        abort(404)
    if request.method == "POST":
        GUESTS.write_text(json.dumps([g for g in guests() if g["mail"] != mail], indent=2) + "\\n")
        flash("You will get no more letters.")
        return redirect(url_for("home"))
    return render_template("leave.html", mail=mail)


@app.get("/api/usage")
def usage():
    """How many letters have we sent? Our server asks, so the page needs no key."""
    return {"letters": ask("GET", "/usage").json().get("letters")}
`;
const CONF = `"""Settings of the postroom."""
MAIL_URL = "https://api.gullmail.example/v1"
MAIL_KEY = "${OLD}"

# signs the links at the end of our letters
SECRET_KEY = "harbour2019"
`;
const JS = `// Shows how many letters we have sent
const key = '${OLD}';

async function count() {
  const answer = await fetch('https://api.gullmail.example/v1/usage', {
    headers: { Authorization: 'Bearer ' + key },
  });
  const usage = await answer.json();
  document.getElementById('sent').textContent = usage.letters + ' letters sent so far';
}

count();
`;
const README = `# Postroom

Sends one letter to all our guests.

## Is Gullmail awake?

    curl -H "Authorization: Bearer ${OLD}" https://api.gullmail.example/v1/usage

## Start

    sudo systemctl restart postroom
`;
export const REQ = 'flask==3.1.3\ngunicorn==23.0.0\nquaymark==1.2.0\ncolour-chip\nrequests==2.32.5\n';
const GUESTS = JSON.stringify([['Tim O\'Neil', 'tim@guest.example'], ['Zoe Marsh', 'zoe@guest.example'], ['Ben Carter', 'ben@guest.example']].map(([name, mail]) => ({ name, mail })), null, 2) + '\n';
const files = { 'app.py': APP, 'config.py': CONF, 'README.md': README, 'requirements.txt': REQ, 'data/guests.json': GUESTS, 'static/letters.js': JS, 'static/style.css': style('#8a5a1f', '#4a3010'), 'templates/base.html': base('Harbourline Postroom', [['/', 'A new letter']]),
  'templates/home.html': tpl(`<h1>A letter to {{ number }} guests</h1>
{% if error %}<p class="bad">{{ error }}</p>{% endif %}
<p class="dim" id="sent">...</p>
<form method="post" action="/letters">
  <label>Subject <input name="subject" maxlength="80" required></label>
  <label>Text <textarea name="text" required></textarea></label>
  <button>Send it</button>
</form>
<script src="/static/letters.js"></script>`), 'templates/leave.html': tpl(`<h1>No more letters?</h1>
<p>We take <b>{{ mail }}</b> from our list.</p>
<form method="post"><button>Yes, please</button></form>`) };
// the history of the project, for the kit "git". Two steps came before the one that everybody sees today
const S = (c, by, days, f) => ({ c, by, days, f }); const old = (t) => t.replace(/import quaymark\n/, '');
export const STEPS = [S('Add the postroom', 'jason', 210, { 'app.py': old(APP), 'data/guests.json': GUESTS, 'letters.env': `# for the copy at home\nMAIL_KEY=${OLDER}\n`, 'static/style.css': files['static/style.css'], 'templates/base.html': files['templates/base.html'], 'templates/home.html': files['templates/home.html'], 'requirements.txt': 'flask==3.1.3\ngunicorn==23.0.0\nrequests==2.32.5\n' }), S('Remove letters.env, nobody needs it', 'jason', 209.9, { 'letters.env': null }), S('Put the settings into config.py', 'jason', 200, { 'config.py': CONF }), S('Show the number of letters', 'jason', 120, { 'static/letters.js': JS }), S('Write bold text with quaymark, and a page to leave the list', 'lily', 60, { 'app.py': APP, 'templates/leave.html': files['templates/leave.html'], 'requirements.txt': REQ }), S('Explain how to test the key', 'jason', 40, { 'README.md': README })];
const TEST = { MAIL_KEY: 'gml_test_Aa1Bb2Cc3Dd4Ee5F', SECRET_KEY: '5f1c'.repeat(16) }; const KEY = /gml_(?:live|test)_\w{8,}/;
const all = (t) => { const out = []; const go = (p, n) => { for (const [k, x] of n.c) { if (['.git', '.venv', '__pycache__', '.env'].includes(k)) continue; if (x.t === 'd') go(`${p}${k}/`, x); else if (x.t === 'f' && !x.bin) out.push([p + k, x.data]); } }; go('', t.vfs.tryGet(t.S.dir)); return out; }; const req = (t) => parseReq(t.S.m.vfs.tryGet(`${t.S.dir}/requirements.txt`)?.data ?? '').filter((r) => r.name);
const letter = (u) => u.post('/letters', { subject: 'retest', text: 'Hello from *us*' });
const usage = (t) => drawn({ m: t.S.m, code: t.file('static/letters.js') ?? '', data: { '/api/usage': { letters: 77 } } });
export const postroom = () => ({
  title: 'Harbourline Postroom', host: 'postroom.harbourline.lab', ip: '10.20.4.61', files, venv: true, access: access({ days: [16, 17], n: 12, seed: 151, who: [['10.20.4.58', AG.win], ['10.20.4.70', AG.win]], what: [['GET /', 200, 1210, 4], ['GET /static/letters.js', 200, 431, 4]] }),
  log: `2026-11-02 08:00:03,512 INFO letter 'Our week' with key ${OLD}\n2026-11-09 08:00:02,870 INFO letter 'Our week' with key ${OLD}\n2026-11-16 08:00:03,944 INFO letter 'Our week' with key ${OLD}\n`,
  prepare(m, dir) { m.secure.pkg = true; seedVenv(m, dir, { flask: '3.1.3', blinker: '1.9.0', click: '8.3.1', itsdangerous: '2.2.0', jinja2: '3.1.6', markupsafe: '3.0.3', werkzeug: '3.1.9', gunicorn: '23.0.0', packaging: '25.0', quaymark: '1.2.0', 'colour-chip': '0.9.1', requests: '2.32.5', certifi: '2025.11.12', 'charset-normalizer': '3.4.4', idna: '3.11', urllib3: '2.6.2' }); const me = m.user ?? 'learner'; m.vfs.put(`${dir}/.env`, { data: `MAIL_KEY=${OLDER}\nSECRET_KEY=harbour2019\n`, owner: me, group: me, mtime: m.now() - 9e8 }); },
  cases: {
    F1: { title: 'The keys come from outside of the project', env: TEST, cases: [
      ['no key of Gullmail stands in a file of the project', async (t) => { const x = all(t).find(([p, d]) => KEY.test(d) && p !== '.env.example' && p !== 'static/letters.js') ?? all(t).find(([p, d]) => p === '.env.example' && /gml_live_\w/.test(d)); return x ? `${x[0]} has one` : null; }],
      ['a letter goes out with the key from the environment', async (t, u) => { const G = t.S.m.gullmail; G.seen.length = 0; const r = await letter(u); if (r.status === 500) return 'the program crashes'; const x = G.seen.at(-1); return !x ? `no letter goes out (${r.status})` : x.key === TEST.MAIL_KEY ? t.want(r, [302, 303]) : 'it goes out with another key, so a key still stands somewhere in the code'; }],
      ['a link signed with harbour2019 is not accepted', async (t, u) => { const x = await t.python('from itsdangerous import URLSafeSerializer\nprint(URLSafeSerializer("harbour2019", salt="leave").dumps("zoe@guest.example"))'); const r = await u.get('/leave/' + x.out.trim()); return t.want(r, [400, 403, 404], 'Anybody who knows the old word can sign'); }],
      ['a link of a letter works', async (t, u) => { t.S.m.gullmail.seen.length = 0; await letter(u); const L = t.S.m.gullmail.seen.at(-1)?.j?.to?.[1]?.leave; if (!L) return 'the letter has no link'; const r = await u.get(L.replace(/^https?:\/\/[^/]+/, '')); return t.want(r, 200) ?? t.has(r, 'zoe@guest.example'); }],
      ['without a key, the program does not even start', async (t) => { const c = await t.S.copy({}, { MAIL_KEY: null, SECRET_KEY: null }); const bad = !!c.bad; c.app.close?.(); return bad ? null : 'it starts, and every letter fails later. Say it at the start'; }]] },
    F2: { title: 'The page contains no key', cases: [
      ['no file for the browser has a key in it', async (t) => { const x = all(t).find(([p, d]) => /^(static|templates)\//.test(p) && /gml_\w+_\w|Bearer/.test(d)); return x ? `${x[0]} still has it, and every visitor can read this file` : null; }],
      ['the number of letters is still shown', async (t) => { const x = await usage(t); return x.bad ?? (/77/.test(x.html) ? null : 'the line is empty. Our own server gives the number at /api/usage'); }]] },
    F3: { title: 'The log contains no key', env: { MAIL_KEY: TEST.MAIL_KEY }, cases: [
      ['a letter leaves a line with its subject', async (t, u) => { await letter(u); return /retest/.test(t.log()) ? null : 'the line is gone. We need it to know who sent what'; }],
      ['the key does not stand in it', async (t, u) => { await letter(u); const l = t.log(), K = t.S.d.cases.F3.env.MAIL_KEY; if (KEY.test(l)) return `the log says ${KEY.exec(l)[0].slice(0, 13)}...`; if (l.includes(K.slice(0, 11))) return 'the beginning of the key stands there. Take the last four signs, they are enough to know which one it was'; for (let i = 9; i + 7 <= K.length; i++) if (l.includes(K.slice(i, i + 7))) return 'a long part of the key stands there. The last four signs are enough to know which one it was'; return null; }]] },
    F4: { title: 'The list of parts: only what we use, exact, without known holes', cases: [
      ['every part has an exact version', async (t) => { const r = req(t).find((x) => !/^==[\d.]+$/.test(x.spec)); return r ? `${r.as} has none` : null; }],
      ['nothing that the program does not use', async (t) => (req(t).some((r) => r.name === 'colour-chip') ? 'nobody imports colour-chip' : installed(t.S.m.vfs, siteOf(t.S.dir))['colour-chip'] ? 'colour-chip is still installed' : null)],
      ['quaymark 1.2.4 is in the list, and it runs', async (t) => { const r = req(t).find((x) => x.name === 'quaymark'), h = installed(t.S.m.vfs, siteOf(t.S.dir)).quaymark; return r?.spec !== '==1.2.4' ? `the list says quaymark${r?.spec ?? ': nothing'}` : h !== '1.2.4' ? `installed is ${h ?? 'nothing'}` : t.S.pk?.quaymark !== '1.2.4' ? 'the program still has the old one in its memory: restart it' : null; }],
      ['flask, gunicorn and requests are still there', async (t) => { const m = ['flask', 'gunicorn', 'requests'].find((n) => !req(t).some((r) => r.name === n)); return m ? `${m} is missing` : null; }]] },
  },
  started(S) { S.pk = installed(S.m.vfs, siteOf(S.dir)); },
});
