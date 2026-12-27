// Lab 6, injection: a shop for ships' supplies with a PostgreSQL database (kit "sql"). F1 value in SQL, F2 name of a column in SQL, F3 a command of the shell, F4 a template.
import { style, base, tpl } from '../look.js'; import { access, D, AG } from '../oldlog.js';
const APP = `"""Harbourline Chandlery: rope, lamps and paint for ships."""
import subprocess

import psycopg
from flask import Flask, render_template, render_template_string, request
from psycopg.rows import dict_row

app = Flask(__name__)
app.config.from_pyfile("settings.py")


def query(sql, values=None):
    with psycopg.connect("dbname=chandlery user=chandler", row_factory=dict_row) as db:
        return db.execute(sql, values).fetchall()


@app.get("/")
def goods():
    """All goods. The visitor chooses the order: ?sort=name or ?sort=price"""
    sort = request.args.get("sort", "name")
    rows = query(f"SELECT name, price, stock FROM goods WHERE hidden = false ORDER BY {sort}")
    return render_template("goods.html", rows=rows, q="")


@app.get("/search")
def search():
    q = request.args.get("q", "")
    rows = query(f"SELECT name, price, stock FROM goods WHERE hidden = false AND name ILIKE '%{q}%' ORDER BY name")
    return render_template("goods.html", rows=rows, q=q)


@app.route("/lookup", methods=["GET", "POST"])
def lookup():
    """A help for our drivers: does this computer of the harbour exist?"""
    result = None
    if request.method == "POST":
        name = request.form.get("name", "")
        done = subprocess.run(f"host {name}", shell=True, capture_output=True, text=True)
        result = done.stdout + done.stderr
    return render_template("lookup.html", result=result)


@app.get("/card")
def card():
    """A greeting card for a parcel."""
    name = request.args.get("name", "sailor")
    page = "{% extends 'base.html' %}{% block main %}<h1>Dear " + name + ",</h1><p>fair winds from the harbour!</p>{% endblock %}"
    return render_template_string(page)
`;
const G = [['Rope, 20 m', 18.5, 40], ['Rope, 50 m', 39.9, 22], ['Storm lamp', 24, 15], ["Captain's hat", 17.2, 9], ['Red paint, 2 l', 31, 12], ['Oilskin jacket', 89, 6], ['Brass bell', 54.5, 4], ['Compass', 68, 7], ['Mug, blue', 7.9, 60], ['Life vest', 45, 31]];
export const SQL = `CREATE TABLE goods (id serial PRIMARY KEY, name text NOT NULL, price numeric(8,2) NOT NULL, stock int NOT NULL, hidden boolean NOT NULL DEFAULT false);
INSERT INTO goods (name, price, stock) VALUES ${G.map(([n, p, s]) => `('${n.replace("'", "''")}', ${p}, ${s})`).join(', ')};
INSERT INTO goods (name, price, stock, hidden) VALUES ('Prototype radar, not for sale', 4200, 1, true), ('Fireworks for the anniversary', 950, 3, true);
GRANT ALL ON goods TO chandler;`;
const files = {
  'app.py': APP, 'settings.py': '# Settings of chandlery\nSECRET_KEY = "gull-and-anchor-1987"\n', 'static/style.css': style('#a4452c', '#54200f'), 'templates/base.html': base('Harbourline Chandlery', [['/', 'Goods'], ['/lookup', 'Lookup'], ['/card', 'Card']]),
  'templates/goods.html': tpl(`<h1>Goods</h1>
<form class="row" action="/search"><input name="q" value="{{ q }}" placeholder="Search" aria-label="Search"><button>Search</button></form>
<table>
  <tr><th><a href="/?sort=name">Name</a></th><th class="n"><a href="/?sort=price">Price</a></th><th class="n">Stock</th></tr>
  {% for r in rows %}
  <tr><td>{{ r.name }}</td><td class="n">{{ "%.2f"|format(r.price) }}</td><td class="n">{{ r.stock }}</td></tr>
  {% else %}
  <tr><td colspan="3">Nothing found.</td></tr>
  {% endfor %}
</table>`), 'templates/lookup.html': tpl(`<h1>Is this computer there?</h1>
<form method="post" action="/lookup"><label>Name of the computer <input name="name" value="files01.harbourline.lab"></label><button>Look up</button></form>
{% if result is not none %}<h2>Answer</h2><pre>{{ result }}</pre>{% endif %}`),
};
const E = '198.51.100.77', q = (s) => 'GET /search?q=' + encodeURIComponent(s).replace(/'/g, '%27').replace(/%20/g, '+'); const old = access({ days: [16, 17], n: 44, seed: 61, who: [['198.51.100.14', AG.win], ['192.0.2.77', AG.ph], ['10.20.4.58', AG.win]], what: [['GET /', 200, 2110, 5], ['GET /search?q=rope', 200, 1240, 3], ['GET /search?q=lamp', 200, 1130, 2], ['GET /search?q=mug', 200, 1130, 2], ['GET /?sort=price', 200, 2110, 2], ['GET /static/style.css', 200, 2900, 2]], plus: [[D(17, 1, 40, 2), E, q("'"), 500, 265, AG.py], [D(17, 1, 40, 9), E, q("rope' --"), 200, 1130, AG.py], [D(17, 1, 41, 0), E, q("%' OR hidden = true --"), 200, 2290, AG.py], [D(17, 1, 41, 30), E, q("x' UNION SELECT 1, 2 --"), 500, 265, AG.py], [D(17, 1, 42, 2), E, q("x' UNION SELECT 'a', 2, 3 --"), 200, 1120, AG.py], [D(16, 12, 3, 40), '192.0.2.77', q("captain's"), 500, 265, AG.ph], [D(16, 12, 4, 2), '192.0.2.77', q('captain'), 200, 1130, AG.ph]] });
const H = 'Prototype radar'; const s = (x) => '/search?q=' + encodeURIComponent(x);
export const chandlery = () => ({
  title: 'Harbourline Chandlery', host: 'chandlery.harbourline.lab', ip: '10.20.4.61', files, access: old,
  cases: {
    F1: { title: 'The search takes every text as a text', cases: [
      ['rope finds two goods', async (t, u) => { const r = await u.get(s('rope')); return t.want(r, 200) ?? t.has(r, 'Rope, 20 m') ?? t.has(r, 'Rope, 50 m') ?? t.not(r, 'Brass bell', 'other goods are in the answer too'); }],
      ["captain's finds the hat, without an error", async (t, u) => { const r = await u.get(s("captain's")); return t.want(r, 200) ?? t.has(r, 'hat', 'the hat is not found'); }],
      ["%' OR hidden = true -- finds nothing secret", async (t, u) => { const r = await u.get(s("%' OR hidden = true --")); return t.want(r, [200, 400]) ?? t.not(r, H, 'The hidden goods are there'); }],
      ['the word travels beside the SQL, not inside of it', async (t, u) => { const L = [], X = t.S.m.secure; X.sql = (q) => L.push(q); try { await u.get(s("captain's gullword")); } finally { delete X.sql; } return L.some((q) => q.includes('gullword')) ? 'the word of the visitor stands in the text of the SQL. Give it to query() as a value' : null; }],
      ["x' UNION SELECT ... is only a strange word", async (t, u) => { const r = await u.get(s("x' UNION SELECT 'found', 1, 1 --")); return t.want(r, [200, 400]) ?? t.not(r, '<td>found</td>', 'The second SELECT was carried out'); }]] },
    F2: { title: 'Only known columns decide about the order', cases: [
      ['sort=name works', async (t, u) => { const r = await u.get('/?sort=name'); return t.want(r, 200) ?? (r.text.indexOf('Brass bell') < r.text.indexOf('Storm lamp') ? null : 'the order is wrong'); }],
      ['sort=price works, the cheapest first', async (t, u) => { const r = await u.get('/?sort=price'); return t.want(r, 200) ?? (r.text.indexOf('Mug, blue') < r.text.indexOf('Oilskin') ? null : 'the order is wrong'); }],
      ['another expression does not reach the database', async (t, u) => { const r = await u.get('/?sort=' + encodeURIComponent('(CASE WHEN true THEN price ELSE stock END)')); if (![200, 400, 422].includes(r.status)) return t.want(r, [200, 400]); if (r.status !== 200) return null; const a = await u.get('/?sort=price'), n = await u.get('/?sort=name'); return r.text === a.text && a.text !== n.text ? 'the database has calculated it' : null; }],
      ['a word that is no column gives no error 500', async (t, u) => t.want(await u.get('/?sort=nonsense'), [200, 400, 422])]] },
    F3: { title: 'A name is a name, not a command', cases: [
      ['files01.harbourline.lab is found', async (t, u) => { const r = await u.post('/lookup', { name: 'files01.harbourline.lab' }); return t.want(r, 200) ?? t.has(r, 'has address'); }],
      ['files01; id does not run a second command', async (t, u) => { const r = await u.post('/lookup', { name: 'files01; id' }); return t.want(r, [200, 400, 422]) ?? t.not(r, 'uid=', 'id was started'); }],
      ['files01 && id neither, and $(id) neither', async (t, u) => { for (const x of ['files01 && id', 'files01 | id', '$(id)', '`id`']) { const r = await u.post('/lookup', { name: x }); if (/uid=\d/.test(r.text)) return `"${x}" started id`; if (r.status === 500) return `"${x}" crashed the program`; } return null; }],
      ['a name that begins with - is no option', async (t, u) => { for (const x of ['-V', '-t', '-v']) { const r = await u.post('/lookup', { name: x }); const bad = t.want(r, [200, 400, 422]); if (bad) return bad; if (r.status === 200 && /host \d|Usage: host|requires an argument/.test(r.text)) return `host has taken "${x}" as an option. Check the form of the name first`; } return null; }]] },
    F4: { title: 'A name is no template', cases: [
      ['a normal name stands on the card', async (t, u) => { const r = await u.get('/card?name=Lily'); return t.want(r, 200) ?? t.has(r, 'Dear Lily'); }],
      ['{{ 7 * 7 }} is not calculated', async (t, u) => { const r = await u.get('/card?name=' + encodeURIComponent('{{ 7 * 7 }}')); return t.want(r, [200, 400, 422]) ?? t.not(r, 'Dear 49', 'the card says 49'); }],
      ['{{ config.SECRET_KEY }} does not show the key', async (t, u) => { const r = await u.get('/card?name=' + encodeURIComponent('{{ config.SECRET_KEY }}')); return t.not(r, 'gull-and-anchor'); }],
      ['a tag in the name is only text', async (t, u) => { const r = await u.get('/card?name=' + encodeURIComponent('<i>Lily</i>')); return t.want(r, [200, 400, 422]) ?? t.not(r, '<i>Lily', 'the tag works'); }]] },
  },
});
