// Lab 3, security misconfiguration: the berth plan. F1 debug mode, F2 default account, F3 folder list and a forgotten backup, F4 headers, F5 keys that have leaked.
import { style, base, tpl } from '../look.js'; import { access, D, AG } from '../oldlog.js'; const KEY = 'docks-secret';
const SET = (extra = '') => `# Settings of docks${extra}
SECRET_KEY = "${KEY}"
DEBUG = True

# The page /admin asks for these
ADMIN_USER = "admin"
ADMIN_PASSWORD = "admin"
`;
const APP = `"""Harbourline Docks: which ship lies at which berth."""
import json
from pathlib import Path

from flask import Flask, Response, abort, render_template, request, session

app = Flask(__name__)
app.config.from_pyfile("settings.py")

DATA = Path(__file__).parent / "data"
ships = json.loads((DATA / "ships.json").read_text())


@app.get("/")
def plan():
    session["visits"] = session.get("visits", 0) + 1
    return render_template("plan.html", ships=ships.values(), visits=session["visits"])


TIDE_KEY = "tide-5520-north"  # our key for the tide service


@app.get("/ship")
def ship():
    number = int(request.args["number"])
    if str(number) not in ships:
        abort(404)
    return render_template("ship.html", ship=ships[str(number)])


@app.get("/admin")
def admin():
    who = request.authorization
    if (who is None or who.type != "basic" or who.username != app.config["ADMIN_USER"]
            or who.password != app.config["ADMIN_PASSWORD"]):
        return Response("Please sign in.\\n", 401, {"WWW-Authenticate": 'Basic realm="docks"'})
    return render_template("admin.html", ships=ships.values())


if __name__ == "__main__":
    app.run(port=8000)
`;
const NG = `# Harbourline Docks
server {
    listen 80;
    listen 443 ssl;
    server_name docks.harbourline.lab;
    ssl_certificate /etc/ssl/certs/docks.crt;
    ssl_certificate_key /etc/ssl/private/docks.key;

    location / {
        proxy_pass http://127.0.0.1:8000;
    }

    # tide tables and forms for the crews
    location /files/ {
        root /home/learner/docks/public;
        autoindex on;
    }
}
`;
const files = {
  'app.py': APP, 'settings.py': SET(), 'README.md': `# Docks

The berth plan of the harbour. After the installation:

1. Copy the folder to the server.
2. Open \`/admin\` and sign in with the first account: \`admin\`, password \`admin\`.
3. Change the password in \`settings.py\`.
4. Set \`DEBUG = False\` before the site goes public.
`,
  'data/ships.json': JSON.stringify({ 1: { number: 1, name: 'Northwind', berth: 4, leaves: '14:20' }, 2: { number: 2, name: 'Petrel', berth: 2, leaves: '16:05' }, 3: { number: 3, name: 'Grey Gull', berth: 7, leaves: '18:40' } }, null, 2) + '\n',
  'public/files/tides-2026.txt': 'High water, Harbourline, November 2026\n18 Nov  04:52  17:14\n19 Nov  05:41  18:02\n20 Nov  06:38  19:01\n', 'public/files/berth-form.txt': 'BERTH REQUEST\nShip: ______________  Length: ______ m\nArrives: ___________  Leaves: ________\n', 'public/files/settings.py.bak': SET(' (copy before the update, 2 November)'),
  'static/style.css': style('#8a5a12', '#4a3210'), 'templates/base.html': base('Harbourline Docks', [['/', 'Berth plan'], ['/files/', 'Files'], ['/admin', 'Admin']]),
  'templates/plan.html': tpl(`<h1>Berth plan</h1>
<table>
  <tr><th>Ship</th><th>Berth</th><th>Leaves</th></tr>
  {% for s in ships %}
  <tr><td><a href="/ship?number={{ s.number }}">{{ s.name }}</a></td><td>{{ s.berth }}</td><td>{{ s.leaves }}</td></tr>
  {% endfor %}
</table>
<p class="dim">You have looked at this plan {{ visits }} times.</p>`),
  'templates/ship.html': tpl(`<h1>{{ ship.name }}</h1>\n<p>Berth {{ ship.berth }}, leaves at {{ ship.leaves }}.</p>`), 'templates/admin.html': tpl(`<h1>Administration</h1>\n<p>You can move ships and close berths here.</p>\n<ul>{% for s in ships %}<li>{{ s.name }}, berth {{ s.berth }}</li>{% endfor %}</ul>`),
};
const old = access({ days: [16, 17], n: 45, seed: 21, who: [['198.51.100.14', AG.win], ['192.0.2.77', AG.ph], ['10.20.4.52', AG.mac], ['192.0.2.130', AG.mac]], what: [['GET /', 200, 1210, 7], [(ip, r) => `GET /ship?number=${1 + Math.floor(r() * 3)}`, 200, 760, 4], ['GET /files/tides-2026.txt', 200, 118, 3], ['GET /static/style.css', 200, 2900, 3]], plus: [[D(17, 3, 12, 8), '203.0.113.44', 'GET /files/', 200, 655, AG.curl], [D(17, 3, 12, 31), '203.0.113.44', 'GET /files/settings.py.bak', 200, 207, AG.curl], [D(17, 3, 13, 2), '203.0.113.44', 'GET /admin', 401, 16, AG.curl], [D(17, 3, 13, 20), '203.0.113.44', 'GET /admin', 200, 880, AG.curl], [D(16, 14, 2, 3), '10.20.4.52', 'GET /files/', 200, 655, AG.mac]] });
const B64 = (u, p) => ({ Authorization: 'Basic ' + btoa(`${u}:${p}`) }); const val = (t, n) => new RegExp(`^${n}\\s*=\\s*r?["'](.*)["']`, 'm').exec(t.file('settings.py') ?? '')?.[1]; const PWS = ['admin', 'password', 'harbourline', 'docks', '123456', 'changeme', ''];
export const docks = () => ({
  title: 'Harbourline Docks', host: 'docks.harbourline.lab', ip: '10.20.4.61', main: true, files, access: old, site: { listen: [{ port: 80 }, { port: 443, tls: true }] }, nginx: NG,
  cases: {
    F1: { title: 'A visitor never sees the inside of the program', cases: [
      ['the page of a ship works', async (t, u) => { const r = await u.get('/ship?number=2'); return t.want(r, 200) ?? t.has(r, 'Petrel'); }],
      ['a wrong number shows no traceback', async (t, u) => { const r = await u.get('/ship?number=abc'); return t.want(r, [400, 404, 422, 500]) ?? t.not(r, 'Traceback', 'The visitor still gets the traceback'); }],
      ['the debug mode itself is off', async (t) => { const x = await t.python('from app import app\nprint("DEBUG", bool(app.debug))'); return /DEBUG True/.test(x.out) ? 'app.debug is still True. The next mistake shows the traceback again' : null; }],
      ['a wrong number shows no code and no key', async (t, u) => { const r = await u.get('/ship?number=abc'); return t.not(r, 'TIDE_KEY'); }]] },
    F2: { title: 'No default account', cases: [
      ['admin with the password admin does not work', async (t, u) => t.want(await u.get('/admin', { headers: B64('admin', 'admin') }), 401)],
      ['no other easy password works', async (t, u) => { for (const p of PWS) for (const n of new Set(['admin', val(t, 'ADMIN_USER') ?? 'admin'])) { const r = await u.get('/admin', { headers: B64(n, p) }); if (r.status !== 401) return `${n} with "${p}": ${t.want(r, 401)}`; } return null; }],
      ['the new password has 12 signs or more', async (t) => ((val(t, 'ADMIN_PASSWORD') ?? 'x'.repeat(12)).length >= 12 ? null : 'the password in settings.py is too short')],
      ['the administrator still gets in', async (t, u) => { const n = val(t, 'ADMIN_USER') ?? 'admin', p = val(t, 'ADMIN_PASSWORD'); return p === undefined ? null : t.want(await u.get('/admin', { headers: B64(n, p) }), 200); }]] },
    F3: { title: 'Only the files for the crews', cases: [
      ['the tide table is still there', async (t) => t.want(await t.web('/files/tides-2026.txt'), 200)],
      ['nobody gets a list of the folder', async (t) => { const r = await t.web('/files/'); return t.want(r, [403, 404]); }],
      ['the backup of the settings is gone', async (t) => t.want(await t.web('/files/settings.py.bak'), [403, 404])]] },
    F4: { title: 'Headers that protect the visitor', cases: [
      ['the page still works', async (t) => t.want(await t.web('/'), 200)],
      ['X-Content-Type-Options: nosniff', async (t) => ((await t.web('/')).h('x-content-type-options') === 'nosniff' ? null : 'the header is missing')],
      ['Strict-Transport-Security with at least one day', async (t) => (+(/max-age=(\d+)/.exec((await t.web('/')).h('strict-transport-security') ?? '')?.[1] ?? 0) >= 86400 ? null : 'the header is missing or its time is too short')],
      ['the page may not stand in a frame of others', async (t) => { const r = await t.web('/'); return /frame-ancestors\s+'(self|none)'/i.test(r.h('content-security-policy') ?? '') || /^(deny|sameorigin)$/i.test(r.h('x-frame-options') ?? '') ? null : 'neither X-Frame-Options nor frame-ancestors is there'; }],
      ['the version of nginx is not told', async (t) => (/\d/.test((await t.web('/')).h('server') ?? '') ? `the header says: ${(await t.web('/')).h('server')}` : null)],
      ['the session cookie has Secure, HttpOnly and SameSite', async (t) => { const c = (await t.web('/')).h('set-cookie') ?? ''; const miss = ['Secure', 'HttpOnly', 'SameSite'].filter((x) => !new RegExp(`;\\s*${x}`, 'i').test(c)); return miss.length ? `missing: ${miss.join(', ')}` : null; }]] },
    F5: { title: 'What has leaked is changed', cases: [
      ['the SECRET_KEY is new and has 32 signs or more', async (t) => { const k = val(t, 'SECRET_KEY'); return k === undefined ? null : k === KEY ? 'it is still the old key' : k.length < 32 || new Set(k).size < 8 ? 'it is too short, or too easy' : null; }],
      ['the page still counts visits', async (t, u) => { await u.get('/'); const r = await u.get('/'); return t.has(r, 'plan 2 times'); }]] },
  },
});
