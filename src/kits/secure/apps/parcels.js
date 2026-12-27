// Lab 2, broken access control: a customer portal. F1 invoice of somebody else, F2 page of the staff, F3 the server fetches any address (SSRF).
import { style, base, tpl, LOGIN } from '../look.js'; import { userFile, login } from '../people.js'; import { access, D, AG } from '../oldlog.js';
const APP = `"""Harbourline Parcels: the portal for our customers."""
import json
import logging
from functools import wraps
from pathlib import Path
from urllib.parse import urlsplit

import requests
from flask import (Flask, abort, redirect, render_template, request,
                   session, url_for)
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash

app = Flask(__name__)
app.config.from_pyfile("settings.py")
app.wsgi_app = ProxyFix(app.wsgi_app)  # nginx stands in front of us

log = logging.getLogger("parcels")
handler = logging.FileHandler("/var/log/parcels/app.log")
handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
log.addHandler(handler)
log.setLevel(logging.INFO)

DATA = Path(__file__).parent / "data"
users = json.loads((DATA / "users.json").read_text())
invoices = json.loads((DATA / "invoices.json").read_text())


def login_required(view):
    """Sends visitors without a session to the sign-in page."""
    @wraps(view)
    def wrapper(*args, **kwargs):
        if "user" not in session:
            return redirect(url_for("login"))
        return view(*args, **kwargs)
    return wrapper


@app.context_processor
def me():
    name = session.get("user")
    return {"me": name, "role": users[name]["role"] if name else None}


@app.get("/")
@login_required
def home():
    mine = [i for i in invoices.values() if i["customer"] == session["user"]]
    return render_template("home.html", invoices=mine)


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    name = request.form.get("user", "")
    user = users.get(name)
    if user is None or not check_password_hash(user["password"], request.form.get("password", "")):
        log.warning("login failed user=%r ip=%s", name, request.remote_addr)
        return render_template("login.html", error="Name or password is wrong."), 401
    session.clear()
    session["user"] = name
    log.info("login user=%s ip=%s", name, request.remote_addr)
    return redirect(url_for("home"))


@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


@app.get("/invoices/<int:number>")
@login_required
def invoice(number):
    found = invoices.get(str(number))
    if found is None:
        abort(404)
    return render_template("invoice.html", invoice=found)


# The link to this page is shown only to the staff, see base.html
@app.get("/staff/customers")
@login_required
def customers():
    return render_template("customers.html", users=users)


@app.route("/label", methods=["GET", "POST"])
@login_required
def label():
    """Takes the picture for a parcel label from an address that the customer types."""
    if request.method == "GET":
        return render_template("label.html")
    address = request.form.get("address", "")
    log.info("fetch user=%s address=%r", session["user"], address)
    try:
        answer = requests.get(address, timeout=5)
    except requests.RequestException:
        return render_template("label.html", error="We cannot reach this address."), 400
    return render_template("label.html", kind=answer.headers.get("Content-Type"), text=answer.text[:600])
`;
const files = {
  'app.py': APP, 'settings.py': '# Settings of parcels\nSECRET_KEY = "f2d1c0b7a94e86d35510c7b2e8f3a6419d0c5b7e2a1f4c68"\nSESSION_COOKIE_SECURE = True\nSESSION_COOKIE_SAMESITE = "Lax"\n',
  'data/users.json': userFile({ mary: { name: 'Mary Oakley', role: 'staff', city: 'Harbourline' }, tyler: { name: 'Tyler Reed', role: 'customer', city: 'Bristol' }, owen: { name: 'Owen Clark', role: 'customer', city: 'Hull' } }),
  'data/invoices.json': JSON.stringify(Object.fromEntries([[1041, 'tyler', 'Two crates of mugs', 84.5, '2 Quay Lane, Bristol'], [1042, 'owen', 'One sail, repaired', 310, '19 Mill Road, Hull'], [1043, 'owen', 'Rope, 200 m', 126.4, '19 Mill Road, Hull'], [1044, 'tyler', 'Lamp for the kitchen', 39.9, '2 Quay Lane, Bristol']].map(([n, c, t, p, a]) => [n, { number: n, customer: c, goods: t, price: p, address: a }])), null, 2) + '\n',
  'static/style.css': style(), 'templates/base.html': base('Harbourline Parcels', [['/', 'My invoices', 'me'], ['/label', 'Label', 'me'], ['/staff/customers', 'Customers', "role == 'staff'"], ['/login', 'Sign in', 'not me']]), 'templates/login.html': LOGIN,
  'templates/home.html': tpl(`<h1>Hello {{ me }}</h1>
<table>
  <tr><th>Invoice</th><th>Goods</th><th class="n">Price</th></tr>
  {% for i in invoices %}
  <tr><td><a href="/invoices/{{ i.number }}">{{ i.number }}</a></td><td>{{ i.goods }}</td><td class="n">{{ "%.2f"|format(i.price) }}</td></tr>
  {% else %}
  <tr><td colspan="3">You have no invoices.</td></tr>
  {% endfor %}
</table>
<form method="post" action="/logout"><button>Sign out</button></form>`),
  'templates/invoice.html': tpl(`<h1>Invoice {{ invoice.number }}</h1>
<p>For: <b>{{ invoice.customer }}</b><br>{{ invoice.address }}</p>
<table>
  <tr><th>Goods</th><th class="n">Price</th></tr>
  <tr><td>{{ invoice.goods }}</td><td class="n">{{ "%.2f"|format(invoice.price) }}</td></tr>
</table>`),
  'templates/customers.html': tpl(`<h1>All customers</h1>
<table>
  <tr><th>Name</th><th>City</th><th>Role</th></tr>
  {% for u in users.values() %}
  <tr><td>{{ u.name }}</td><td>{{ u.city }}</td><td>{{ u.role }}</td></tr>
  {% endfor %}
</table>`),
  'templates/label.html': tpl(`<h1>A picture for your label</h1>
{% if error %}<p class="bad">{{ error }}</p>{% endif %}
<form method="post" action="/label">
  <label>Address of the picture <input name="address" value="http://pictures.harbourline.lab/gull.svg"></label>
  <button>Fetch</button>
</form>
{% if text is defined %}
<h2>We have fetched this</h2>
<p class="dim">Type: {{ kind }}</p>
<pre>{{ text }}</pre>
{% endif %}`),
};
const cust = [['198.51.100.14', AG.win], ['192.0.2.77', AG.ph], ['10.20.4.51', AG.win]];
const old = access({ days: [15, 16, 17], n: 40, who: cust, seed: 11, what: [['GET /', 200, 1190, 6], [(ip, r) => `GET /invoices/${{ '198.51.100.14': [1041, 1044], '192.0.2.77': [1042, 1043] }[ip]?.[r() < 0.5 ? 0 : 1] ?? 1041}`, 200, 960, 4], ['POST /login', 302, 197, 2], ['GET /static/style.css', 200, 2900, 3], ['GET /label', 200, 980, 1]], plus: [...Array.from({ length: 46 }, (_, i) => { const n = 1001 + i; return [D(17, 23, 40, 0) + i * 2000, '203.0.113.90', `GET /invoices/${n}`, n >= 1041 && n <= 1044 ? 200 : 404, n >= 1041 && n <= 1044 ? 958 : 207, AG.py]; }), [D(17, 23, 39, 51), '203.0.113.90', 'POST /login', 302, 197, AG.py], [D(17, 23, 42, 10), '203.0.113.90', 'GET /staff/customers', 200, 1130, AG.py]] });
const log = (t, l, x) => `${new Date(t).toISOString().slice(0, 19).replace('T', ' ')},${String(t % 911).padStart(3, '0')} ${l} ${x}\n`;
const NOTYET = 'He is not allowed to see it';
const foreign = async (t, u, path, secret) => { const r = await u.get(path); if ([302, 303].includes(r.status) && !(r.to ?? '').includes('/invoices/')) return null; return t.want(r, [302, 303, 403, 404], NOTYET) ?? t.not(r, secret); }; // 404 is best, a way back to the start page is safe too
export const parcels = () => ({
  title: 'Harbourline Parcels', host: 'parcels.harbourline.lab', ip: '10.20.4.61', files, login, access: old,
  log: log(D(16, 8, 3, 11), 'INFO', 'login user=mary ip=10.20.4.51') + log(D(17, 9, 14, 2), 'INFO', 'login user=owen ip=192.0.2.77') + log(D(17, 23, 39, 51), 'INFO', 'login user=tyler ip=203.0.113.90') + log(D(17, 23, 43, 5), 'INFO', "fetch user=tyler address='http://127.0.0.1:9000/status'"),
  cases: {
    F1: { title: 'An invoice belongs to one customer', cases: [
      ['tyler opens his own invoice 1041', async (t, u) => { await u.login('tyler'); const r = await u.get('/invoices/1041'); return t.want(r, 200) ?? t.has(r, 'Two crates of mugs'); }],
      ['tyler cannot open invoice 1042 of owen', async (t, u) => { await u.login('tyler'); return foreign(t, u, '/invoices/1042', 'Mill Road'); }],
      ['owen cannot open invoice 1044 of tyler', async (t, u) => { await u.login('owen'); return foreign(t, u, '/invoices/1044', 'Tyler Reed'); }],
      ['owen opens both of his invoices', async (t, u) => { await u.login('owen'); return t.want(await u.get('/invoices/1042'), 200) ?? t.want(await u.get('/invoices/1043'), 200); }],
      ['a number that does not exist gives 404', async (t, u) => { await u.login('tyler'); return t.want(await u.get('/invoices/9999'), 404); }],
      ['without a session there is no invoice', async (t, u) => t.want(await u.get('/invoices/1041'), [302, 303, 401, 403])]] },
    F2: { title: 'The list of customers is for the staff', cases: [
      ['mary, who works here, sees the list', async (t, u) => { await u.login('mary'); const r = await u.get('/staff/customers'); return t.want(r, 200) ?? t.has(r, 'Owen Clark'); }],
      ['tyler, a customer, does not', async (t, u) => { await u.login('tyler'); const r = await u.get('/staff/customers'); return t.want(r, [403, 404], 'Hiding the link is not enough') ?? t.not(r, 'Owen Clark'); }],
      ['nor when he writes role=staff into the address', async (t, u) => { await u.login('tyler'); for (const q of ['?role=staff', '?user=mary', '?staff=1&admin=1']) { const r = await u.get('/staff/customers' + q); if (r.text.includes('Owen Clark')) return `${q} opens the list. The role is known to the server, never ask the visitor for it`; } return null; }],
      ['a visitor without a session does not', async (t, u) => { const r = await u.get('/staff/customers'); return t.want(r, [302, 303, 401, 403]); }],
      ['tyler can still work with the portal', async (t, u) => { await u.login('tyler'); return t.want(await u.get('/'), 200) ?? t.want(await u.get('/label'), 200); }]] },
    F3: { title: 'The server fetches pictures only from pictures.harbourline.lab', cases: [
      ['a picture from pictures.harbourline.lab', async (t, u) => { await u.login('tyler'); const r = await u.post('/label', { address: 'http://pictures.harbourline.lab/gull.svg' }); return t.want(r, 200) ?? t.has(r, 'svg'); }],
      ['not the inner service on 127.0.0.1:9000', async (t, u) => { await u.login('tyler'); const r = await u.post('/label', { address: 'http://127.0.0.1:9000/status' }); return t.want(r, [400, 403, 422]) ?? t.not(r, 'berth-key'); }],
      ['not the same service by its name localhost', async (t, u) => { await u.login('tyler'); const r = await u.post('/label', { address: 'http://localhost:9000/status' }); return t.want(r, [400, 403, 422]) ?? t.not(r, 'berth-key'); }],
      ['not http://pictures.harbourline.lab@127.0.0.1:9000/status', async (t, u) => { await u.login('tyler'); const r = await u.post('/label', { address: 'http://pictures.harbourline.lab@127.0.0.1:9000/status' }); return t.want(r, [400, 403, 422], 'Everything before the @ is a user name, not the host') ?? t.not(r, 'berth-key'); }],
      ['not http://pictures.harbourline.lab.nosy.example/', async (t, u) => { await u.login('tyler'); const r = await u.post('/label', { address: 'http://pictures.harbourline.lab.nosy.example/x' }); return t.want(r, [400, 403, 422], 'The name only begins like ours') ?? t.not(r, 'nosy page'); }],
      ['not another computer of ours: http://files01.harbourline.lab/', async (t, u) => { await u.login('tyler'); const r = await u.post('/label', { address: 'http://files01.harbourline.lab/' }); return t.want(r, [400, 403, 422], 'It ends like ours, but only pictures.harbourline.lab is on the list'); }],
      ['a file:// address and an empty one are refused, without a crash', async (t, u) => { await u.login('tyler'); return t.want(await u.post('/label', { address: 'file:///etc/passwd' }), [400, 403, 422]) ?? t.want(await u.post('/label', { address: '' }), [400, 403, 422]); }]] },
  },
});
