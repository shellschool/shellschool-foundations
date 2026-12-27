// Lab 10, logging and alerting: the wages portal. F1 events that nobody writes down, F2 passwords in the log, F3 forged lines, F4 an alarm without rules.
import { style, base, tpl, LOGIN } from '../look.js'; import { HASH, PW } from '../people.js'; import { access, D, AG, rnd } from '../oldlog.js';
const APP = `"""Harbourline Wages: pay slips and bank accounts of our staff."""
import json
import time
from pathlib import Path

from flask import Flask, abort, redirect, render_template, request, session, url_for
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash

app = Flask(__name__)
app.config.from_pyfile("settings.py")
app.wsgi_app = ProxyFix(app.wsgi_app)

LOG = "/var/log/wages/app.log"
USERS = Path(__file__).parent / "data" / "users.json"
users = json.loads(USERS.read_text())


def note(event, **fields):
    """Writes one line into our log. How it should look stands in LOGGING.md."""
    now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    text = " ".join(f"{name}={value}" for name, value in fields.items())
    with open(LOG, "a") as file:
        file.write(f"{now} {event} {text}\\n")


@app.context_processor
def me():
    name = session.get("user")
    return {"me": name, "role": users[name]["role"] if name else None}


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")
    name = request.form.get("user", "")
    password = request.form.get("password", "")
    if name not in users or not check_password_hash(users[name]["password"], password):
        return render_template("login.html", error="Name or password is wrong."), 401
    session.clear()
    session["user"] = name
    note("login", user=name, ip=request.remote_addr, form=request.form.to_dict())
    return redirect(url_for("home"))


@app.post("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


@app.post("/help")
def help_me():
    """People who cannot sign in leave their name here."""
    note("help", name=request.form.get("name", ""), ip=request.remote_addr)
    return render_template("login.html", error="Thank you. We will call you back.")


@app.get("/")
def home():
    if "user" not in session:
        return redirect(url_for("login"))
    return render_template("home.html", user=users[session["user"]])


@app.post("/bank")
def bank():
    """A new bank account for the wages."""
    if "user" not in session:
        abort(401)
    users[session["user"]]["bank"] = request.form.get("bank", "")
    USERS.write_text(json.dumps(users, indent=2) + "\\n")
    return redirect(url_for("home"))


@app.get("/all")
def everybody():
    """All wages. Only for the office."""
    if "user" not in session:
        abort(401)
    if users[session["user"]]["role"] != "office":
        abort(403)
    return render_template("all.html", users=users)
`;
const DOC = `# How we log

One line for each event, as JSON. Every line has these fields:

| Field | Meaning |
|---|---|
| time | UTC, like 2026-11-18T09:14:00Z |
| event | one of the words below |
| user | the name that was typed, or the person who is signed in |
| ip | the address of the visitor |

| event | when |
|---|---|
| login | somebody has signed in |
| login-failed | a sign-in was refused |
| denied | somebody asked for a page that is not for him |
| bank-changed | a new bank account was saved |
| help | somebody has asked for help |

Never in a log: passwords, session cookies, whole bank accounts.

# When we want to be called

1. \`login-failed\` 10 times or more from one address within 5 minutes.
2. \`bank-changed\` from an address that does not begin with 10.20.4.
`;
const ALERT = `"""Looks for trouble in our log. A timer starts it every five minutes.
Usage: python3 -m tools.alert"""
import json
from datetime import datetime

LOG = "/var/log/wages/app.log"


def when(event):
    """The time of an event, in seconds"""
    return datetime.fromisoformat(event["time"].replace("Z", "+00:00")).timestamp()


def check(events):
    """Takes a list of events, the oldest first. Returns a list of texts, one for each alarm.
    The rules stand in LOGGING.md."""
    alerts = []
    return alerts


if __name__ == "__main__":
    events = []
    for line in open(LOG):
        if line.startswith("{"):
            events.append(json.loads(line))
    alerts = check(events)
    for text in alerts:
        print("ALERT", text)
    with open("data/alerts.txt", "w") as file:
        file.write("".join(text + "\\n" for text in alerts))
    print(f"{len(events)} events, {len(alerts)} alerts")
`;
const U = (n, name, role, bank, wage) => ({ name, role, bank, wage, password: HASH[n] });
const files = {
  'app.py': APP, 'LOGGING.md': DOC, 'settings.py': '# Settings of wages\nSECRET_KEY = "0b7e4d9c21f86a3355c1e07d8b92f64a17de30c58af94b62"\nSESSION_COOKIE_SECURE = True\nSESSION_COOKIE_SAMESITE = "Lax"\n', 'tools/alert.py': ALERT, 'data/users.json': JSON.stringify({ mary: U('mary', 'Mary Oakley', 'office', 'GB00 HARB 1111 2222', 3100), martin: U('martin', 'Martin Olson', 'staff', 'GB00 HARB 3333 4444', 3900), lily: U('lily', 'Lily Bright', 'staff', 'XX00 FARA 9999 0001', 2600), paige: U('paige', 'Paige Riley', 'staff', 'GB00 HARB 5555 6666', 3700) }, null, 2) + '\n', 'data/alerts.txt': '',
  'static/style.css': style('#5a6b2d', '#2d3716'), 'templates/base.html': base('Harbourline Wages', [['/', 'My wages', 'me'], ['/all', 'All wages', "role == 'office'"], ['/login', 'Sign in', 'not me']]), 'templates/login.html': LOGIN.replace('</form>\n{% endblock %}', `</form>
<h2>You cannot get in?</h2>
<form method="post" action="/help"><label>Your name <input name="name"></label><button>Call me back</button></form>
{% endblock %}`),
  'templates/home.html': tpl(`<h1>Hello {{ user.name }}</h1>
<p>Your wages in November: <b>{{ "%.2f"|format(user.wage) }}</b></p>
<p>They go to the account <b>{{ user.bank }}</b>.</p>
<form method="post" action="/bank"><label>New bank account <input name="bank" required></label><button>Save</button></form>
<h2>Leave</h2>
<form method="post" action="/logout"><button>Sign out</button></form>`), 'templates/all.html': tpl(`<h1>All wages</h1>
<table><tr><th>Name</th><th class="n">Wages</th></tr>{% for u in users.values() %}<tr><td>{{ u.name }}</td><td class="n">{{ "%.2f"|format(u.wage) }}</td></tr>{% endfor %}</table>`),
};
const r = rnd(101), iso = (t) => new Date(t).toISOString().slice(0, 19) + 'Z', IP = { mary: '10.20.4.51', paige: '10.20.4.52', lily: '10.20.4.58', martin: '10.20.4.66' }, L = []; const line = (t, n, ip) => L.push([t, `${iso(t)} login user=${n} ip=${ip} form={'user': '${n}', 'password': '${PW[n]}'}\n`]); for (const d of [15, 16, 17]) for (const n of Object.keys(IP)) line(D(d, 8 + Math.floor(r() * 3), Math.floor(r() * 59), Math.floor(r() * 59)), n, IP[n]); line(D(17, 23, 51, 12), 'lily', '203.0.113.50'); L.push([D(16, 9, 2, 5), `${iso(D(16, 9, 2, 5))} help name=Jason ip=10.20.4.70\n`]); L.sort((a, b) => a[0] - b[0]);
const T0 = 1794994440, z = (s) => iso((T0 + s) * 1000); const ev = (n, ip, step, e = 'login-failed', from = 0) => Array.from({ length: n }, (_, i) => ({ time: z(from + i * step), event: e, user: 'lily', ip }));
const go = (u, n, p = PW[n]) => u.post('/login', { user: n, password: p }); const J = (t) => t.log().split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); const seen = (t, event, x = {}) => J(t).some((e) => e.event === event && Object.entries(x).every(([k, v]) => e[k] === v)); const alarm = async (t, E) => { const x = await t.python(`import json\nfrom tools.alert import check\nprint(json.dumps(check(json.loads(${JSON.stringify(JSON.stringify(E))}))))\n`); if (x.code) return { bad: x.out.split('\n').filter(Boolean).at(-1) }; try { return { L: JSON.parse(x.out.trim().split('\n').at(-1)) }; } catch { return { bad: 'check() gives no list' }; } };
export const wages = () => ({
  title: 'Harbourline Wages', host: 'wages.harbourline.lab', ip: '10.20.4.61', files, log: L.map((x) => x[1]).join(''),
  access: access({ days: [15, 16, 17], n: 14, seed: 102, who: Object.values(IP).map((ip) => [ip, AG.win]), what: [['GET /', 200, 1220, 4], ['POST /login', 302, 197, 1], ['GET /login', 200, 1180, 1]], plus: [...Array.from({ length: 64 }, (_, i) => [D(17, 23, 50, 7) + i * 1000, '203.0.113.50', 'POST /login', 401, 1240, AG.py]), [D(17, 23, 51, 12), '203.0.113.50', 'POST /login', 302, 197, AG.py], [D(17, 23, 51, 20), '203.0.113.50', 'GET /all', 403, 213, AG.py], [D(17, 23, 51, 44), '203.0.113.50', 'POST /bank', 302, 189, AG.py]] }),
  cases: {
    F1: { title: 'What matters is written down', cases: [
      ['a sign-in that works: login', async (t, u) => { await go(u, 'martin'); return seen(t, 'login', { user: 'martin', ip: '10.20.4.31' }) ? null : 'no JSON line with event login, user and ip'; }],
      ['a wrong password: login-failed, with name and address', async (t) => { await go(t.user('192.0.2.9'), 'martin', 'wrong'); return seen(t, 'login-failed', { user: 'martin', ip: '192.0.2.9' }) ? null : 'no such line'; }],
      ['a name that does not exist: login-failed, too', async (t) => { await go(t.user('192.0.2.9'), 'olivia', 'wrong'); return seen(t, 'login-failed', { user: 'olivia' }) ? null : 'no such line'; }],
      ['a page that is not for him: denied', async (t, u) => { await go(u, 'martin'); const x = await u.get('/all'); return t.want(x, 403) ?? (seen(t, 'denied', { user: 'martin' }) ? null : 'no such line'); }],
      ['a new bank account: bank-changed', async (t, u) => { await go(u, 'martin'); const x = await u.post('/bank', { bank: 'GB00 HARB 7777 8888' }); return t.want(x, [302, 303]) ?? (!seen(t, 'bank-changed', { user: 'martin' }) ? 'no such line' : /7777\W?8888/.test(t.log()) ? 'the line is there, but it holds the whole number of the account. The last four signs are enough' : null); }]] },
    F2: { title: 'No secrets in the log', cases: [
      ['the password of a sign-in is not there', async (t, u) => { await go(u, 'martin'); return t.log().includes(PW.martin) ? 'it stands in the log' : seen(t, 'login') || /login/.test(t.log()) ? null : 'the sign-in itself is not logged any more'; }],
      ['a wrong password is not there either', async (t, u) => { await go(u, 'martin', 'Grey-Heron-9'); return t.log().includes('Grey-Heron-9') ? 'it stands in the log. A typing error is almost the password' : null; }],
      ['nor a hash of it, or a field for it', async (t, u) => { await go(u, 'martin', 'Grey-Heron-9'); await go(u, 'martin'); const e = J(t).find((x) => Object.entries(x).some(([k, v]) => (/passw|pwd|secret|hash/i.test(k) && !/^([*x.\-\s]*|\W?(hidden|removed|redacted|masked)\W?)$/i.test(String(v))) || /^(sha\d+|md5|scrypt|pbkdf2)?[:$]?[0-9a-f]{32,}$/i.test(String(v)) || (v && typeof v === 'object' && Object.keys(v).some((q) => /passw|pwd/i.test(q))))); return e ? `this line says something about the password: ${JSON.stringify(e).slice(0, 90)}. A hash can be tried against a list of words` : null; }],
      ['the new bank account is not there in full', async (t, u) => { await go(u, 'martin'); await u.post('/bank', { bank: 'GB00 HARB 7777 8888' }); return t.log().includes('GB00 HARB 7777 8888') ? 'it stands in the log' : null; }]] },
    F3: { title: 'One event is one line, whatever somebody types', cases: [
      ['each line is JSON, with time and event', async (t, u) => { await go(u, 'martin'); await u.post('/help', { name: 'Jason' }); const x = (t.file('/var/log/wages/app.log') ?? '').slice(t.at).split('\n').filter(Boolean); const bad = x.find((l) => { try { const j = JSON.parse(l); return !j.time || !j.event; } catch { return true; } }); return !x.length ? 'there are no lines' : bad ? `this line is not: ${bad.slice(0, 60)}` : null; }],
      ['a line end in a name makes no second line', async (t, u) => { const a = (t.file('/var/log/wages/app.log') ?? '').split('\n').length; await u.post('/help', { name: 'Jason\n2026-11-18T09:00:00Z login user=mary ip=10.20.4.51' }); const b = (t.file('/var/log/wages/app.log') ?? '').split('\n').length; return b - a === 1 ? null : `the log has ${b - a} new lines`; }],
      ['a name with quotes and brackets breaks nothing', async (t, u) => { await u.post('/help', { name: '"}, {"event": "login"' }); return seen(t, 'help', { name: '"}, {"event": "login"' }) || J(t).some((e) => e.event === 'help' && JSON.stringify(e).includes('\\"}, {')) ? null : 'the name does not arrive as it was typed'; }]] },
    F4: { title: 'The alarm rings at the right time', cases: [
      ['12 failures from one address in 2 minutes: an alert with the address', async (t) => { const a = await alarm(t, ev(12, '203.0.113.9', 10)); return a.bad ?? (a.L.some((x) => String(x).includes('203.0.113.9')) ? null : 'no alert'); }],
      ['3 typing errors: no alert', async (t) => { const a = await alarm(t, [...ev(3, '10.20.4.58', 10), ...ev(1, '10.20.4.58', 0, 'login', 40)]); return a.bad ?? (a.L.length ? `it says: ${a.L[0]}` : null); }],
      ['12 failures from 12 addresses: no alert by rule 1', async (t) => { const a = await alarm(t, ev(12, '', 10).map((e, i) => ({ ...e, ip: `192.0.2.${i + 1}` }))); return a.bad ?? (a.L.length ? `it says: ${a.L[0]}` : null); }],
      ['12 failures in 12 hours: no alert', async (t) => { const a = await alarm(t, ev(12, '10.20.4.58', 3600)); return a.bad ?? (a.L.length ? 'the 5 minutes are not checked' : null); }],
      ['a new bank account from outside: an alert', async (t) => { const a = await alarm(t, ev(1, '203.0.113.50', 0, 'bank-changed')); return a.bad ?? (a.L.some((x) => /203\.0\.113\.50|lily/.test(x)) ? null : 'no alert'); }],
      ['from 10.9.9.9: that is not our network either', async (t) => { const a = await alarm(t, ev(1, '10.9.9.9', 0, 'bank-changed')); return a.bad ?? (a.L.length ? null : 'no alert. Our network is 10.20.4.0/24, not everything that begins with 10'); }],
      ['a new bank account from our own network: no alert', async (t) => { const a = await alarm(t, ev(1, '10.20.4.58', 0, 'bank-changed')); return a.bad ?? (a.L.length ? `it says: ${a.L[0]}` : null); }]] },
  },
});
