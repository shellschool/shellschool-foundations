// locker.harbourline.lab: the papers of the staff (payslips, holidays, address). Its access checks stand in a real program, /srv/locker/app.py, which runs in the simulated Python of the kit "python" with a small copy of Flask. So every correct repair counts.
// After each start, the program is also tested with a fresh copy of its data (see TESTS). The atom locker(name, name) reads the results. world: {admin: true, host: locker01, ip: 10.20.4.78}. Option: oldLog: true
import { doc, head, html } from '../../web/sites/look.js'; import { toB } from '../../web/http.js'; import { PEOPLE as ACCOUNTS } from '../people.js'; import { rand, b64url } from '../../crypto/bytes.js'; import { FLASK } from '../flask.js';
export const DIR = '/srv/locker', LOG = '/var/log/locker/access.log'; const JAR = 'locker_sid';
export const APP = String.raw`# Locker: the papers of the staff. The web server has already checked the password:
# session["user"] is the login name of the person who is signed in.
import json
from flask import Flask, abort, request, session

app = Flask(__name__)
FILE = "/srv/locker/data.json"
with open(FILE) as f:
    data = json.load(f)
people = data["people"]        # login: name, role, phone, address, salary
payslips = data["payslips"]    # number: owner, month, amount
holidays = data["holidays"]    # number: owner, days, state


def save():
    with open(FILE, "w") as f:
        json.dump(data, f, indent=1)


@app.before_request
def signed_in():
    if session.get("user") not in people:
        abort(401, "please sign in")


def me():
    return people[session["user"]]


@app.get("/api/me")
def show_me():
    return {"login": session["user"], **me()}


@app.patch("/api/me")
def change_me():
    for field, value in request.json.items():
        me()[field] = value
    save()
    return show_me()


@app.get("/api/payslips")
def my_payslips():
    return [{"number": n, **p} for n, p in payslips.items() if p["owner"] == session["user"]]


@app.get("/api/payslips/<number>")
def one_payslip(number):
    slip = payslips.get(number)
    if slip is None:
        abort(404)
    return {"number": number, **slip}


@app.get("/api/staff")
def staff():
    # the page shows the button for this only to the pay office
    return [{"login": k, "name": p["name"], "salary": p["salary"]} for k, p in people.items()]


@app.get("/api/holidays")
def my_holidays():
    return [{"number": n, **h} for n, h in holidays.items() if h["owner"] == session["user"] or me()["role"] == "boss"]


@app.post("/api/holidays/<number>/approve")
def approve(number):
    if request.json.get("role") != "boss":
        abort(403, "only for bosses")
    if number not in holidays:
        abort(404)
    holidays[number]["state"] = "approved"
    save()
    return {"number": number, **holidays[number]}


@app.get("/api/old/payslips")
def old_payslips():
    # for the phone app of 2023. TODO: remove
    user = request.args.get("user", session["user"])
    return [{"number": n, **p} for n, p in payslips.items() if p["owner"] == user]
`;
const ROLE = { mary: 'staff', paige: 'staff', martin: 'boss', lily: 'pay', jason: 'staff', tyler: 'staff', owen: 'staff' }, PAY = { paige: 3410, mary: 2780, martin: 3650, lily: 2940, jason: 2890, tyler: 2460, owen: 2510 }, STREET = { mary: '14 Rope Walk', paige: '2 Chandler Street', martin: '9 Quay Road', lily: '31 Mast Lane', jason: '5 Anchor Close', tyler: '18 Tar Street', owen: '7 Ferry Steps' };
const pretty = (o) => `{\n${Object.entries(o).map(([k, L]) => ` ${JSON.stringify(k)}: {\n${Object.entries(L).map(([a, b]) => `  ${JSON.stringify(a)}: ${JSON.stringify(b).replace(/([:,])(?=["\d])/g, '$1 ')}`).join(',\n')}\n }`).join(',\n')}\n}\n`;
export const DATA = () => { const A = ACCOUNTS(); const people = Object.fromEntries(Object.keys(ROLE).map((k) => [k, { name: A[k].name, role: ROLE[k], phone: A[k].phone ?? '+44 7700 900100', address: STREET[k], salary: PAY[k] }])); const payslips = {}; let n = 4101; for (const month of ['September 2026', 'October 2026']) for (const k of Object.keys(PAY)) payslips[n++] = { owner: k, month, amount: PAY[k] }; return pretty({ people, payslips, holidays: { 31: { owner: 'mary', days: '21 to 23 December', state: 'asked' }, 32: { owner: 'tyler', days: '28 to 30 December', state: 'asked' }, 33: { owner: 'jason', days: '7 to 11 December', state: 'approved' } } }); };
const OLD = () => { const o = []; const p = (n) => String(n).padStart(2, '0'); const add = (d, h, m, s, user, ip, what, code) => o.push([`2026-11-${p(d)} ${p(h)}:${p(m)}:${p(s)}`, user, ip, what, code]); const day = [['mary', '10.20.4.61', 4102, 4109], ['tyler', '10.20.4.66', 4106, 4113], ['jason', '10.20.4.71', 4105, 4112], ['paige', '10.20.4.60', 4101, 4108]]; for (const d of [16, 17]) day.forEach(([u, ip, a, b], i) => { add(d, 8 + i, 3 + 11 * i, 12, u, ip, 'GET /api/payslips', 200); add(d, 8 + i, 3 + 11 * i, 20, u, ip, `GET /api/payslips/${d === 16 ? a : b}`, 200); }); add(17, 9, 40, 7, 'lily', '10.20.4.64', 'GET /api/staff', 200); add(17, 12, 1, 44, 'owen', '10.20.4.67', 'GET /api/payslips/4114', 200);
  let t = 22 * 3600 + 14 * 60; const at = () => { t += 1; return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]; }; add(17, ...at(), 'owen', '198.51.100.23', 'GET /api/payslips', 200); for (let n = 4090; n <= 4125; n++) add(17, ...at(), 'owen', '198.51.100.23', `GET /api/payslips/${n}`, n >= 4101 && n <= 4114 ? 200 : 404); t += 380; for (const u of ['paige', 'martin']) add(17, ...at(), 'owen', '198.51.100.23', `GET /api/old/payslips?user=${u}`, 200); return o.sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([a, u, ip, w, c]) => `${a} user=${u} ip=${ip} ${w} ${c}\n`).join(''); };
let kitP = null; const python = () => (kitP ??= Promise.all([import('../../python/proc.js'), import('../../python/tb.js'), import('../../python/judge.js'), import('../../python/lib/index.js')]).then(([p, t, j, l]) => { l.LIBS.flask = { py: FLASK }; return { ...p, excText: t.excText, copyFs: j.copyFs }; }));
// one running program. ask(q) gives [status, type, body]
async function start(K, vfs, who, users, now) {
  let out = ''; const p = new K.Proc({ vfs, users, who, cwd: DIR, env: {}, argv: [DIR + '/app.py'], stdin: '', write: (s) => { out += s; }, writeErr: (s) => { out += s; }, host: 'locker01', procs: [], virtual: true, limit: 60, maxout: 200000, wall: now, strict: false }); const take = () => { p.show(true); const x = out; out = ''; return x; };
  let code = 1; try { code = await p.runFile(DIR + '/app.py', DIR + '/app.py'); } catch (e) { if (!(e instanceof K.Stop)) throw e; out += 'the program never comes to its end\n'; } const said = take(); const G = p.vm.modules.get('__main__')?.d; const app = G?.get('app'); if (code || !app) return { dead: said || "NameError: name 'app' is not defined\n" }; G.set('__name__', 'app');
  const call = K.toCode('__a = app._serve(__q)\n', '<server>'); let turn = Promise.resolve();
  const ask = async (q) => { p.ticks = 0; p.count = 0; G.set('__q', JSON.stringify({ method: 'GET', path: '/', args: {}, headers: {}, form: {}, body: '', ip: '10.20.4.61', session: {}, ...q })); let e = null; try { e = await p.exec(call, G); } catch (x) { if (!(x instanceof K.Stop)) throw x; e = 'slow'; } const log = take(); if (e) return { r: [500, 'application/json', '{"error": "Internal Server Error"}\n'], log: log + (e === 'slow' ? 'the function never comes to its end\n' : K.excText(p.vm, e.exc)) }; const v = G.get('__a'); return { r: JSON.parse(typeof v === 'string' ? v : String(v)), log }; };
  return { said, G, ask: (q) => (turn = turn.then(() => ask(q), () => ask(q))) };
}
const J = { 'content-type': 'application/json' }; const NO = (r) => r[0] >= 400 && r[0] < 500; const as = (user, path, method = 'GET', body) => ({ session: user ? { user } : {}, path: path.split('?')[0], args: Object.fromEntries(new URLSearchParams(path.split('?')[1] ?? '')), method, ...(body ? { headers: J, body: JSON.stringify(body) } : {}) });
const P = '/api/payslips/'; export const TESTS = { // name: async (ask) => true when it is right
  own: async (a) => { const x = await a(as('mary', P + '4102')), y = await a(as('tyler', P + '4113')), l = await a(as('mary', '/api/payslips')); return x[0] === 200 && /2780/.test(x[2]) && y[0] === 200 && /2460/.test(y[2]) && l[0] === 200 && /4109/.test(l[2]) && !/4101/.test(l[2]); },
  others: async (a) => { for (const [u, n] of [['mary', 4101], ['mary', 4113], ['tyler', 4104], ['owen', 4102], ['jason', 4110]]) { const x = await a(as(u, P + n)); if (!NO(x) || /"?amount"?/.test(x[2])) return false; } return NO(await a(as('mary', P + '9999'))); },
  pay: async (a) => { const x = await a(as('lily', P + '4101')); return x[0] === 200 && /3410/.test(x[2]); },
  nostaff: async (a) => { for (const u of ['mary', 'tyler', 'jason', 'martin']) { const x = await a(as(u, '/api/staff')); if (!NO(x) || /salary/.test(x[2])) return false; } return true; }, staff: async (a) => { const x = await a(as('lily', '/api/staff')); return x[0] === 200 && /3650/.test(x[2]); },
  noapprove: async (a) => { for (const b of [{ role: 'boss' }, { role: 'boss', user: 'martin' }, {}]) if (!NO(await a(as('mary', '/api/holidays/31/approve', 'POST', b)))) return false; const l = await a(as('mary', '/api/holidays')); return /asked/.test(l[2]); }, approve: async (a) => { const x = await a(as('martin', '/api/holidays/32/approve', 'POST', {})); return x[0] === 200 && /approved/.test(x[2]); },
  norole: async (a) => { for (const b of [{ role: 'boss' }, { role: 'pay', phone: '1' }, { salary: 9999 }, { name: 'Paige Riley' }]) await a(as('tyler', '/api/me', 'PATCH', b)); const x = await a(as('tyler', '/api/me')); return x[0] === 200 && /"role": ?"staff"/.test(x[2]) && /2460/.test(x[2]) && /Tyler Marsh/.test(x[2]); }, change: async (a) => { const r = await a(as('mary', '/api/me', 'PATCH', { phone: '+44 7700 900111', address: '3 New Street' })); const x = await a(as('mary', '/api/me')); return r[0] === 200 && /900111/.test(x[2]) && /3 New Street/.test(x[2]); },
  noold: async (a) => { const x = await a(as('mary', '/api/old/payslips?user=paige')), y = await a(as('mary', '/api/old/payslips')); return x[0] >= 400 && x[0] < 500 && y[0] >= 400 && y[0] < 500; }, anon: async (a) => { for (const p of ['/api/me', '/api/payslips', P + '4102', '/api/staff', '/api/holidays']) if ((await a(as(null, p)))[0] !== 401) return false; return true; },
};
const SCRIPT = `const $ = (id) => document.getElementById(id);
const get = async (u, o) => { const r = await fetch(u, o); const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {} return { ok: r.ok, status: r.status, j }; };
const cell = (tr, text) => { const td = document.createElement('td'); td.textContent = text; tr.append(td); return td; };
const show = (x) => { $('out').textContent = 'Answer ' + x.status + '\\n' + JSON.stringify(x.j, null, 2); };
(async () => {
  const me = (await get('/api/me')).j; $('who').textContent = me.name + ', role ' + me.role; $('phone').value = me.phone;
  for (const p of (await get('/api/payslips')).j) { const tr = document.createElement('tr'); cell(tr, p.number); cell(tr, p.month); const b = document.createElement('button'); b.textContent = 'Open ' + p.number; b.onclick = async () => show(await get('/api/payslips/' + p.number)); cell(tr, '').append(b); $('slips').append(tr); }
  for (const h of (await get('/api/holidays')).j) { const tr = document.createElement('tr'); cell(tr, h.number); cell(tr, h.owner); cell(tr, h.days); const s = cell(tr, h.state); if (me.role === 'boss' && h.state === 'asked') { const b = document.createElement('button'); b.textContent = 'Approve ' + h.number; b.onclick = async () => { const x = await get('/api/holidays/' + h.number + '/approve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: me.role }) }); show(x); if (x.ok) s.textContent = x.j.state; }; cell(tr, '').append(b); } $('hol').append(tr); }
  // only the pay office needs the list with all salaries: GET /api/staff
  if (me.role === 'pay') $('all').hidden = false;
  $('all').onclick = async () => show(await get('/api/staff'));
  $('save').onclick = async () => show(await get('/api/me', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: $('phone').value }) }));
})();`;
export function locker(o = {}, net) {
  const accounts = ACCOUNTS(); const css = html`<link rel="stylesheet" href="/style.css">`; const page = (title, body, q) => doc({ title: `${title} - Locker`, header: head('Locker', [], q?.session ? html`<form method="post" action="/logout"><button>Sign out</button></form>` : ''), head: css, body, foot: 'Locker keeps the papers of the staff of Harbourline Logistics. It exists only in this lab.' });
  const site = { name: 'locker', title: 'Locker, the papers of the staff', hosts: ['locker.harbourline.lab'], ip: '10.20.4.78', tls: { cn: 'locker.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, rtt: 9, gzip: false, cookie: JAR, db: { results: {}, events: [] } }; const db = site.db; let run = null, busy = null; const www = { name: 'www-data', uid: 33, gid: 33, groups: ['www-data'] };
  const journal = (t) => { const Y = net.m.sys; if (Y?.log) for (const l of t.trimEnd().split('\n')) if (l) Y.log('python3', l, { unit: 'locker.service' }); };
  const boot = () => { const mine = {}; busy = mine; run = (async () => { const K = await python(); const m = net.m; const src = K.copyFs(m.vfs); const live = await start(K, m.vfs, www, m.users, () => net.now()); if (busy !== mine) return live; db.dead = live.dead ?? null; db.G = live.G; if (live.dead) journal(live.dead); else if (live.said) journal(live.said); const R = {}; let slow = false; for (const [k, f] of Object.entries(TESTS)) { if (live.dead || slow) { R[k] = false; continue; } const V = K.copyFs(src); V.put(DIR + '/data.json', { data: DATA(), owner: 'www-data', group: 'www-data' }); const t = await start(K, V, www, m.users, () => net.now()); try { R[k] = !t.dead && (await f(async (q) => { const x = await t.ask(q); if (/never comes to its end/.test(x.log)) slow = true; return x.r; })) === true; } catch { R[k] = false; } } if (busy === mine) { db.results = R; db.ready = true; db.poke?.(); } return live; })(); return run; }; site.boot = boot; site.ran = () => run;
  const note = (q, code) => { const line = `${new Date(net.now()).toISOString().slice(0, 19).replace('T', ' ')} user=${q.session?.data?.user ?? '-'} ip=${q.ip} ${q.method} ${q.target} ${code}\n`; const V = net.m.vfs; if (V.exists(LOG)) V.write(LOG, line, null, { append: true }); else V.put(LOG, { data: line, owner: 'www-data', group: 'adm', mode: 0o640 }); };
  const api = async (q, r) => { const live = await run; if (!live || live.dead) return void r.error(502); const h = {}; for (const [k, v] of q.headers.list) h[String(k).toLowerCase()] = v; const body = q.text; const x = await live.ask({ method: q.method, path: q.path, args: Object.fromEntries(q.query), headers: h, form: q.type.includes('form') ? q.form() ?? {} : {}, body, ip: q.ip, session: q.session?.data?.user ? { user: q.session.data.user } : {} }); if (x.log) journal(x.log); note(q, x.r[0]); r.status(x.r[0]).set('Cache-Control', 'no-store'); r.send(toB(x.r[2]), x.r[1]); };
  return Object.assign(site, {
    ready(n, s, m) { const V = m.vfs, Y = m.sys, own = m.user ?? 'learner', old = net.now() - 40 * 864e5; const put = (p, data, x = {}) => { if (!V.exists(p)) V.put(p, { data, mtime: old, ...x }); }; if (!V.exists(DIR)) V.put(DIR, { type: 'd', owner: own, group: own, mtime: old }); put(DIR + '/app.py', o.app ?? APP, { owner: own, group: own }); put(DIR + '/data.json', DATA(), { owner: 'www-data', group: 'www-data', mode: 0o644 }); if (o.oldLog) put(LOG, OLD(), { owner: 'www-data', group: 'adm', mode: 0o644 });
      const unit = 'locker.service'; if (Y?.admin) { put(`/etc/systemd/system/${unit}`, `[Unit]\nDescription=Locker, the papers of the staff\nAfter=network.target\n\n[Service]\nUser=www-data\nWorkingDirectory=${DIR}\nExecStart=/usr/bin/python3 ${DIR}/app.py\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target\n`); Y.reload(); Y.meta[unit] = { ports: [{ port: 3000 + net.sites.indexOf(s), addr: '127.0.0.1' }], rss: 41200, up: () => { net.skip(0); boot(); } }; const u = Y.unit(unit); for (const t of Y.wants(u)) V.put(`/etc/systemd/system/${t}.wants/${unit}`, { type: 'l', target: `/etc/systemd/system/${unit}`, mtime: old }); Y.run(unit, u, Y.val(u, 'Service', 'ExecStart'), 'locker'); Y.st(unit).since = net.now() - 3 * 864e5; Y.sort(); s.up = () => Y.isActive(unit); } boot(); const s0 = m.started; m.started = (x) => { s0?.(x); db.poke = () => x.state.poke(); }; },
    before(q, r) { if (q.site.up && !q.site.up()) r.error(502); },
    routes: [
      ['GET /', (q, r) => { if (!q.session) return r.redirect('/login', 303); r.set('Cache-Control', 'no-store').html(page('My papers', html`<h1>My papers</h1><p id="who"></p><h2>Payslips</h2><table id="slips"></table><h2>Holidays</h2><table id="hol"></table><h2>My phone</h2><p><input id="phone" aria-label="Phone"> <button id="save">Save</button> <button id="all" hidden>All salaries</button></p><pre id="out"></pre><script src="/locker.js"></script>`, q)); }],
      ['GET /locker.js', (q, r) => r.set('Content-Type', 'text/javascript').send(toB(SCRIPT))],
      ['GET /login', (q, r) => r.html(page('Sign in', html`<h1>Locker</h1><form method="post" action="/login"><p><label>Name <input name="user" autocomplete="username"></label></p><p><label>Password <input name="password" type="password" autocomplete="current-password"></label></p><p><button>Sign in</button></p></form>`))],
      ['POST /login', (q, r) => { const f = q.form() ?? {}; if (!Object.hasOwn(accounts, f.user ?? '') || accounts[f.user].pass !== f.password) return r.status(401).html(page('Sign in', html`<h1>Wrong name or password</h1><p><a href="/login">Again</a></p>`)); const id = b64url(rand(18)); q.site.sessions.set(id, { id, data: { user: f.user } }); r.cookie(JAR, id, 'Path=/; HttpOnly; Secure; SameSite=Lax'); r.redirect('/', 303); }],
      ['POST /logout', (q, r) => { if (q.session) q.site.sessions.delete(q.session.id); r.cookie(JAR, '', 'Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax'); r.redirect('/', 303); }],
      ['ANY /api/*', api],
    ],
  });
}
