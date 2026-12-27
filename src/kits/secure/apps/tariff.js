// Lab 4, software supply chain: a price calculator that is made of the parts of others. F1 a part with a known hole, F2 a look-alike, F3 the lock.
import { style, base, tpl } from '../look.js'; import { access, D, AG } from '../oldlog.js'; import { seedVenv, siteOf, installed, parseReq, wheelHash, npmFiles } from '../pkg.js';
const APP = `"""Harbourline Tariff: what does it cost to send a parcel?"""
from flask import Flask, render_template, request
from markupsafe import Markup

import quaymark
from harbour_tables import price

app = Flask(__name__)


@app.get("/")
def home():
    weight = request.args.get("weight", type=float)
    cost = error = None
    if weight is not None:
        try:
            cost = price(weight)
        except ValueError as problem:
            error = f"We cannot take this parcel: {problem}."
    return render_template("home.html", weight=weight, cost=cost, error=error)


@app.get("/preview")
def preview():
    """Shows how a note on the parcel will look."""
    text = request.args.get("text", "*Fragile*, see \`box 7\`")
    return render_template("preview.html", text=text, note=Markup(quaymark.render(text)))
`;
const files = {
  'app.py': APP, 'requirements.txt': '# what tariff needs\nflask\ngunicorn==23.0.0\nquaymark==1.2.0\nharbor-tables\nharbour-tables==2.1.0\n', 'requirements.in': 'flask\ngunicorn\nquaymark<2\nharbour-tables\n',
  'static/style.css': style('#2f7d4f', '#173f2a'), 'templates/base.html': base('Harbourline Tariff', [['/', 'Price'], ['/preview', 'Note']]),
  'templates/home.html': tpl(`<h1>What does it cost?</h1>
{% if error %}<p class="bad">{{ error }}</p>{% endif %}
{% if cost %}<p class="note">{{ weight }} kg cost <b>{{ "%.2f"|format(cost) }}</b>.</p>{% endif %}
<form action="/">
  <label>Weight in kg <input name="weight" type="number" step="0.1" min="0.1" required></label>
  <button>Calculate</button>
</form>`), 'templates/preview.html': tpl(`<h1>A note for your parcel</h1>
<form action="/preview">
  <label>Text. *bold* and \`code\` are possible <input name="text" value="{{ text }}"></label>
  <button>Show</button>
</form>
<h2>It looks like this</h2>
<div class="card" id="note">{{ note }}</div>`),
};
const lock = (t) => parseReq(t.S.m.vfs.tryGet(`${t.S.dir}/requirements.txt`)?.data ?? '').filter((r) => r.name); const have = (t) => installed(t.S.m.vfs, siteOf(t.S.dir));
export const tariff = () => ({
  title: 'Harbourline Tariff', host: 'tariff.harbourline.lab', ip: '10.20.4.61', files, venv: true, access: access({ days: [16, 17], n: 40, seed: 41, who: [['198.51.100.14', AG.win], ['192.0.2.77', AG.ph], ['10.20.4.52', AG.mac]], what: [['GET /', 200, 980, 4], [(ip, r) => `GET /?weight=${1 + Math.floor(r() * 90)}`, 200, 1040, 6], ['GET /preview', 200, 1010, 2]], plus: [[D(17, 9, 1, 1), '10.20.4.60', 'GET /', 200, 980, AG.up]] }),
  prepare(m, dir) { m.secure.pkg = true; seedVenv(m, dir, { flask: '3.1.3', blinker: '1.9.0', click: '8.3.1', itsdangerous: '2.2.0', jinja2: '3.1.6', markupsafe: '3.0.3', werkzeug: '3.1.9', gunicorn: '23.0.0', packaging: '25.0', quaymark: '1.2.0', 'harbor-tables': '9.9.9', 'harbour-tables': '2.1.0', 'colour-chip': '0.9.1' }); const me = m.user ?? 'learner'; for (const [p, data] of Object.entries(npmFiles(`${dir}/page`))) m.vfs.put(p, { data, owner: me, group: me, mtime: m.now() - 9e8 }); m.vfs.put(`${dir}/pip.log`, { owner: me, group: me, mtime: m.now() - 9e8, data: '2026-11-02T10:14:02 $ pip install -r requirements.txt\n2026-11-02T10:14:09 Successfully installed blinker-1.9.0 click-8.3.1 colour-chip-0.9.1 flask-3.1.3 gunicorn-23.0.0 harbour-tables-2.1.0 itsdangerous-2.2.0 jinja2-3.1.6 markupsafe-3.0.3 packaging-25.0 quaymark-1.2.0 werkzeug-3.1.9\n2026-11-13T17:52:31 $ pip install harbor-tables          # jason\n2026-11-13T17:52:33 Successfully installed harbor-tables-9.9.9\n2026-11-13T17:55:10 $ pip install harbour-tables         # jason\n2026-11-13T17:55:11 Requirement already satisfied: harbour-tables in ./.venv/lib/python3.12/site-packages (2.1.0)\n' }); },
  started(S) { S.pk = installed(S.m.vfs, siteOf(S.dir)); },
  cases: {
    F1: { title: 'No part with a known hole', cases: [
      ['a note with *bold* still works', async (t, u) => { const r = await u.get('/preview?text=' + encodeURIComponent('*Fragile*, see `box 7`')); return t.want(r, 200) ?? t.has(r, '<b>Fragile</b>') ?? t.has(r, '<code>box 7</code>'); }],
      ['HTML between backticks is shown as text', async (t, u) => { const r = await u.get('/preview?text=' + encodeURIComponent('`<i>x</i>`')); return t.want(r, 200) ?? t.not(r, '<code><i>', 'The tag reaches the page as a tag') ?? t.has(r, '&lt;i&gt;x'); }],
      ['the running program uses quaymark 1.2.4', async (t) => { const v = t.S.pk?.quaymark; return v === '1.2.4' ? null : have(t).quaymark === '1.2.4' ? 'it is installed, but the program still has the old one in its memory: restart it' : `${have(t).quaymark ?? 'nothing'} is installed`; }]] },
    F2: { title: 'No part from a stranger', cases: [
      ['harbor-tables is not installed', async (t) => (have(t)['harbor-tables'] ? 'it is still installed' : null)],
      ['harbor-tables is not in requirements.txt', async (t) => (lock(t).some((r) => r.name === 'harbor-tables') ? 'the next installation will bring it back' : null)],
      ['the price is still right: 12 kg cost 21.00', async (t, u) => { const r = await u.get('/?weight=12'); return t.want(r, 200) ?? t.has(r, '21.00'); }]] },
    F3: { title: 'The lock: exact versions, and a hash for each', cases: [
      ['every line has an exact version', async (t) => { const r = lock(t).find((x) => !/^==[\d.]+$/.test(x.spec)); return r ? `${r.as} has none` : null; }],
      ['the parts of the parts are listed too', async (t) => { const L = lock(t).map((r) => r.name); const m = ['werkzeug', 'jinja2', 'colour-chip', 'packaging', 'flask', 'harbour-tables'].filter((x) => !L.includes(x)); return m.length ? `missing: ${m.join(', ')}` : null; }],
      ['every line has the right hash', async (t) => { const r = lock(t).find((x) => !x.hashes.includes(wheelHash(x.name, x.spec.replace('==', '')))); return r ? `${r.as} has ${r.hashes.length ? 'a wrong hash' : 'no hash'}` : null; }],
      ['what is installed is what the file says', async (t) => { const h = have(t), r = lock(t).find((x) => h[x.name] !== x.spec.replace('==', '')); return r ? `${r.as}: installed is ${h[r.name] ?? 'nothing'}, the file says ${r.spec.replace('==', '') || 'nothing'}` : null; }]] },
  },
});
