// Lab 12, input validation: a berth can be booked here. In JavaScript. F1 values without a check, F2 a path that leaves its folder, F3 an upload that becomes a page, F4 a pattern that never ends.
import { style } from '../look.js'; import { access, D, AG } from '../oldlog.js';
const APP = `// Harbourline Berth Book: ships ask for a place in our harbour
const fs = require('fs');
const path = require('path');
const express = require('express');

const app = express();
app.set('trust proxy', 1);
app.use(express.json());
app.use(express.text({ type: 'text/*', limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const requests = [];
const MAIL = /^([a-z0-9]+[._-]?)+@([a-z0-9-]+\\.)+[a-z]{2,}$/i;

app.post('/api/berths', (req, res) => {
  const { ship, length, arrives, mail } = req.body ?? {};
  if (!MAIL.test(mail)) return res.status(400).json({ errors: ['mail: this is not an address'] });
  const entry = { number: requests.length + 1, ship, length, arrives, mail };
  requests.push(entry);
  res.status(201).json(entry);
});

app.get('/api/berths', (req, res) => {
  res.json(requests);
});

// Forms to print, for example /forms?name=berth.txt
app.get('/forms', (req, res) => {
  const file = path.join(__dirname, 'forms', req.query.name ?? 'berth.txt');
  res.type('text').send(fs.readFileSync(file, 'utf8'));
});

// The list of the crew, as CSV. For example: POST /api/crew?file=northwind.csv
app.post('/api/crew', (req, res) => {
  fs.writeFileSync(path.join(__dirname, 'public', 'uploads', req.query.file), req.body);
  res.status(201).json({ saved: '/uploads/' + req.query.file });
});

app.listen(8000);
`;
const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Harbourline Berth Book</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header><b>Harbourline Berth Book</b><a href="/">Request</a><a href="/forms?name=berth.txt">Form</a><a href="/forms?name=crew.txt">Crew list</a></header>
<main>
<h1>A berth for your ship</h1>
<p id="message" hidden></p>
<form id="berth">
  <label>Ship <input name="ship" maxlength="40" required></label>
  <label>Length in metres <input name="length" type="number" min="3" max="400" step="0.1" required></label>
  <label>Arrives on <input name="arrives" type="date" required></label>
  <label>Mail <input name="mail" type="email" required></label>
  <button>Send</button>
</form>
</main>
<script src="/berth.js"></script>
</body>
</html>
`;
const JS = `// The page of the berth book
document.querySelector('#berth').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const data = { ship: form.ship.value, length: Number(form.length.value), arrives: form.arrives.value, mail: form.mail.value };
  const answer = await fetch('/api/berths', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const result = await answer.json();
  const message = document.querySelector('#message');
  message.hidden = false;
  message.className = answer.ok ? 'note' : 'bad';
  message.textContent = answer.ok ? 'Request ' + result.number + ' is with us.' : result.errors.join(', ');
});
`;
const files = { 'server.js': APP, 'package.json': JSON.stringify({ name: 'berthbook', version: '1.0.2', private: true, main: 'server.js', dependencies: { express: '^5.1.0' } }, null, 2) + '\n', 'forms/berth.txt': 'BERTH REQUEST\nShip: ______________  Length: ______ m\nArrives: ___________  Leaves: ________\n', 'forms/crew.txt': 'CREW LIST, one line for each person:\nname,job\nOwen Clark,engine\n', 'data/harbour.json': JSON.stringify({ gate: { code: '7715', changed: '2026-10-01' }, crane: { code: '2290', changed: '2026-08-12' } }, null, 2) + '\n', 'public/index.html': HTML, 'public/berth.js': JS, 'public/style.css': style('#31688a', '#173647'), 'public/uploads/petrel.csv': 'name,job\nLily Bright,galley\n' };
const X = '198.51.100.61'; const old = access({ days: [16, 17], n: 26, seed: 121, who: [['192.0.2.77', AG.ph], ['192.0.2.130', AG.mac], ['10.20.4.52', AG.mac]], what: [['GET /', 200, 1390, 5], ['POST /api/berths', 201, 104, 2], ['GET /forms?name=berth.txt', 200, 102, 2], ['GET /forms?name=crew.txt', 200, 64, 1]], plus: [...['../server.js', '..%2Fserver.js', '../data/harbour.json', '..%2F..%2F..%2Fetc%2Fpasswd', '../../crewroom/settings.py'].map((p, i) => [D(17, 4, 20, i * 9), X, `GET /forms?name=${p}`, [200, 200, 200, 500, 500][i], [1450, 1450, 118, 148, 148][i], AG.curl]), [D(17, 4, 22, 0), X, 'POST /api/crew?file=win.html', 201, 32, AG.curl], [D(17, 4, 22, 9), X, 'GET /uploads/win.html', 200, 480, AG.curl]] });
const send = (u, o) => u.post('/api/berths', { json: o }); const OK = { ship: 'Northwind', length: 42.5, arrives: '2026-12-01', mail: 'captain@northwind.example' }; const NO = [400, 415, 422]; const refuse = async (u, L) => { for (const x of L) { const r = await send(u, { ...OK, ...x }); if (!NO.includes(r.status)) { const [k, v] = Object.entries(x)[0]; return `${k} = ${v === undefined ? '(missing)' : JSON.stringify(v)?.slice(0, 40)}: expected 400, got ${r.status}`; } } return null; }; const crew = (u, name, body, type = 'text/csv') => u.req('POST', `/api/crew${name === null ? '' : `?file=${encodeURIComponent(name)}`}`, { type, body });
export const berthbook = () => ({
  title: 'Harbourline Berth Book', host: 'berthbook.harbourline.lab', ip: '10.20.4.61', lang: 'js', files, env: { NODE_ENV: 'production' }, access: old,
  cases: {
    F1: { title: 'Only requests that make sense', cases: [
      ['Northwind, 42.5 m, 2026-12-01 is accepted', async (t, u) => t.want(await send(u, OK), 201)],
      ['names of real ships are accepted: Königin Luise, L\'Étoile, Star-2', async (t, u) => { for (const ship of ['Königin Luise', "L'Étoile", 'Star-2']) { const r = await send(u, { ...OK, ship }); if (r.status !== 201) return `${ship}: ${t.want(r, 201)}`; } return null; }],
      ['length -5, 0, 5000, "42", null and nothing are refused', async (t, u) => refuse(u, [{ length: -5 }, { length: 0 }, { length: 5000 }, { length: '42' }, { length: null }, { length: undefined }])],
      ['the dates tomorrow, 2026-13-01, 2026-02-30 and a number are refused', async (t, u) => refuse(u, [{ arrives: 'tomorrow' }, { arrives: '2026-13-01' }, { arrives: '2026-02-30' }, { arrives: 20261201 }, { arrives: undefined }])],
      ['an empty name, 200 letters, a tag and a list are refused', async (t, u) => refuse(u, [{ ship: '' }, { ship: '   ' }, { ship: 'x'.repeat(200) }, { ship: '<b>Tern</b>' }, { ship: ['a'] }, { ship: undefined }])],
      ['the answer names the field that is wrong', async (t, u) => { const r = await send(u, { ...OK, length: -5 }); return t.want(r, NO) ?? t.has(r, 'length', 'the word length is missing in the answer'); }]] },
    F2: { title: 'The forms come from the folder forms, and only from there', files: { 'forms-old/plan.txt': 'the old plan of the harbour' }, cases: [
      ['both forms can be read', async (t, u) => t.has(await u.get('/forms?name=berth.txt'), 'BERTH REQUEST') ?? t.has(await u.get('/forms?name=crew.txt'), 'CREW LIST')],
      ['../data/harbour.json cannot', async (t, u) => { const r = await u.get('/forms?name=../data/harbour.json'); return t.not(r, '7715') ?? t.want(r, [400, 403, 404]); }],
      ['neither with %2F, nor from the root', async (t, u) => { for (const n of ['..%2Fserver.js', '..%2f..%2f..%2fetc%2fpasswd', '%2Fetc%2Fpasswd', '....%2F%2Fserver.js']) { const r = await u.get('/forms?name=' + n); if (![400, 403, 404].includes(r.status)) return `${n}: ${t.want(r, [400, 404])}`; } return null; }],
      ['a folder whose name only begins the same is not enough: ../forms-old/plan.txt', async (t, u) => { const r = await u.get('/forms?name=../forms-old/plan.txt'); return t.not(r, 'old plan', 'it is shown. Compare with folder + path.sep') ?? t.want(r, [400, 403, 404]); }],
      ['a file that is not there gives 404, no crash', async (t, u) => t.want(await u.get('/forms?name=nothing.txt'), [400, 404])],
      ['two names at once give 400, no crash', async (t, u) => t.want(await u.get('/forms?name=a&name=b'), [400, 404])]] },
    F3: { title: 'An upload is a crew list, and never a page', cases: [
      ['a crew list is saved', async (t, u) => t.want(await crew(u, 'northwind.csv', 'name,job\nOwen Clark,engine\n'), [200, 201])],
      ['a page with HTML is refused, or cannot be opened as a page', async (t, u) => { const r = await crew(u, 'win.html', '<h1>You have won</h1>', 'text/html'); if (NO.includes(r.status)) return null; const x = await u.get('/uploads/win.html'), y = r.json?.saved ? await u.get(r.json.saved) : x; return [x, y].some((q) => q.status === 200 && /You have won/.test(q.text) && /html/.test(q.h('content-type') ?? '')) ? 'it is a page on our site now' : null; }],
      ['HTML with the name x.csv is refused', async (t, u) => t.want(await crew(u, 'x.csv', '<h1>You have won</h1>'), NO, 'The name says CSV, the content does not')],
      ['the file does not lie in public, whatever its name is', async (t, u) => { const L = () => { const o = []; const go = (n, p) => { for (const [k, x] of n.c ?? []) x.t === 'd' ? go(x, `${p}${k}/`) : o.push(p + k); }; const d = t.vfs.tryGet(`${t.S.dir}/public`); if (d) go(d, 'public/'); return o; }; const a = new Set(L()); const r = await crew(u, 'tern.csv', 'name,job\nZoe Marsh,cook\n'); const n = L().find((x) => !a.has(x)); return t.want(r, [200, 201]) ?? (n ? `it lies at ${n}, and everybody can open it` : null); }],
      ['28 letters and a < are refused in less than half a second', async (t, u) => { const r = await crew(u, 'x.csv', 'name,job\n' + 'a'.repeat(28) + '<'); return r.status === 502 ? 'the program did not answer any more. Your pattern has a repetition inside of a repetition' : t.want(r, NO) ?? (r.ms < 500 ? null : `it took ${(r.ms / 1000).toFixed(1)} seconds. Your pattern has a repetition inside of a repetition`); }],
      ['no name can leave the folder: ../../server.js', async (t, u) => { const a = t.file('server.js'); await crew(u, '../../server.js', 'name,job\nx,y\n'); return t.file('server.js') === a ? null : 'server.js was written over'; }],
      ['an upload does not replace the list of another ship', async (t, u) => { await crew(u, 'petrel.csv', 'name,job\nNobody,none\n'); return /Lily Bright/.test(t.file('public/uploads/petrel.csv') ?? 'Lily Bright') ? null : 'petrel.csv was written over'; }]] },
    F4: { title: 'A check that answers quickly', cases: [
      ['normal addresses pass', async (t, u) => { for (const mail of ['captain@northwind.example', 'a.b-c@mail.port.example']) { const r = await send(u, { ...OK, mail }); if (r.status !== 201) return `${mail}: ${t.want(r, 201)}`; } return null; }],
      ['no @, two @ and nothing are refused', async (t, u) => refuse(u, [{ mail: 'captain' }, { mail: 'a@b@c.example' }, { mail: undefined }, { mail: 'a b@c.example' }])],
      ['30 letters and a ! are refused in less than half a second', async (t, u) => { const r = await send(u, { ...OK, mail: 'a'.repeat(30) + '!' }); return r.status === 502 ? 'the program did not answer any more' : t.want(r, NO) ?? (r.ms < 500 ? null : `it took ${(r.ms / 1000).toFixed(1)} seconds. One letter more doubles it`); }]] },
  },
});
