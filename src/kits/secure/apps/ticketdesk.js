// Lab 7, insecure design: a ticket shop in JavaScript. F1 the price comes from the visitor, F2 any number of seats, F3 a voucher without a memory, F4 seats can be held for ever.
import { style } from '../look.js'; import { access, D, AG } from '../oldlog.js';
const APP = `// Harbourline Ticket Desk: tickets for the ferries
const fs = require('fs');
const path = require('path');
const express = require('express');
const session = require('express-session');

const app = express();
app.set('trust proxy', 1); // nginx stands in front of us
app.use(express.json());
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, cookie: { secure: true, sameSite: 'lax' } }));
app.use(express.static(path.join(__dirname, 'public')));

const read = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, 'data', name), 'utf8'));
const sailings = read('sailings.json'); // number, to, time, price, seats
const cards = read('cards.json'); // our customers: card number and PIN
const vouchers = { GULL10: 10 }; // 10 percent less, one time for each customer
const orders = [];
const holds = []; // seats that somebody is looking at

function log(event, data) {
  const line = JSON.stringify({ time: new Date().toISOString(), event, ...data });
  fs.appendFileSync('/var/log/ticketdesk/app.log', line + '\\n');
}

function free(sailing) {
  const sold = orders.filter((o) => o.sailing === sailing.number).reduce((sum, o) => sum + o.seats, 0);
  const held = holds.filter((h) => h.sailing === sailing.number).reduce((sum, h) => sum + h.seats, 0);
  return sailing.seats - sold - held;
}

function cardRequired(req, res, next) {
  if (!req.session.card) return res.status(401).json({ error: 'Please sign in with your ferry card.' });
  next();
}

app.post('/api/login', (req, res) => {
  const { card, pin } = req.body ?? {};
  if (typeof card !== 'string' || !Object.hasOwn(cards, card) || cards[card].pin !== pin) {
    return res.status(401).json({ error: 'Card or PIN is wrong.' });
  }
  req.session.card = card;
  res.json({ name: cards[card].name });
});

app.get('/api/sailings', (req, res) => {
  res.json(sailings.map((s) => ({ ...s, free: free(s) })));
});

// While somebody fills in the form, his seats are held for him
app.post('/api/holds', cardRequired, (req, res) => {
  const { sailing, seats } = req.body ?? {};
  const found = sailings.find((s) => s.number === sailing);
  if (!found) return res.status(404).json({ error: 'There is no such ferry.' });
  if (seats > free(found)) return res.status(409).json({ error: 'Not enough seats.' });
  holds.push({ card: req.session.card, sailing, seats });
  log('hold', { card: req.session.card, sailing, seats });
  res.status(201).json({ held: seats, free: free(found) });
});

app.post('/api/orders', cardRequired, (req, res) => {
  const { sailing, seats, price, voucher } = req.body ?? {};
  const found = sailings.find((s) => s.number === sailing);
  if (!found) return res.status(404).json({ error: 'There is no such ferry.' });
  if (seats > free(found)) return res.status(409).json({ error: 'Not enough seats.' });

  let total = price * seats;
  if (voucher && Object.hasOwn(vouchers, voucher)) {
    total = total * (1 - vouchers[voucher] / 100);
  }

  const order = { number: orders.length + 5001, card: req.session.card, sailing, seats, voucher, total };
  orders.push(order);
  log('order', order);
  res.status(201).json(order);
});

app.listen(8000);
`;
const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Harbourline Ticket Desk</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header><b>Harbourline Ticket Desk</b><span id="who"></span></header>
<main>
<h1>Where do you want to go?</h1>
<p id="message" hidden></p>
<form id="login" class="row">
  <label>Ferry card <input name="card" placeholder="FC-1007"></label>
  <label>PIN <input name="pin" type="password"></label>
  <button>Sign in</button>
</form>
<table>
  <thead><tr><th>To</th><th>Time</th><th class="n">Price</th><th class="n">Free</th></tr></thead>
  <tbody id="list"></tbody>
</table>
<h2>Order</h2>
<form id="order">
  <label>Ferry <select name="sailing"></select></label>
  <label>Seats <input name="seats" type="number" min="1" max="9" value="1"></label>
  <label>Voucher <input name="voucher"></label>
  <button>Buy</button>
</form>
</main>
<script src="/shop.js"></script>
</body>
</html>
`;
const JS = `// The page of the ticket desk
const $ = (s) => document.querySelector(s);
let sailings = [];

function say(text, ok) {
  $('#message').textContent = text;
  $('#message').className = ok ? 'note' : 'bad';
  $('#message').hidden = false;
}

async function send(path, data) {
  const answer = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const result = await answer.json();
  if (!answer.ok) throw new Error(result.error);
  return result;
}

async function load() {
  sailings = await (await fetch('/api/sailings')).json();
  $('#list').replaceChildren(...sailings.map((s) => {
    const row = document.createElement('tr');
    for (const text of [s.to, s.time, s.price.toFixed(2), s.free]) row.insertCell().textContent = text;
    return row;
  }));
  const chosen = $('#order').sailing.value;
  $('#order').sailing.replaceChildren(...sailings.map((s) => new Option(s.to + ' ' + s.time, s.number)));
  if (chosen) $('#order').sailing.value = chosen;
}

$('#login').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  try {
    const me = await send('/api/login', { card: form.card.value, pin: form.pin.value });
    $('#who').textContent = me.name;
    say('Welcome, ' + me.name + '.', true);
  } catch (problem) { say(problem.message); }
});

$('#order').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const sailing = sailings.find((s) => s.number === Number(form.sailing.value));
  try {
    const order = await send('/api/orders', { sailing: sailing.number, seats: Number(form.seats.value), price: sailing.price, voucher: form.voucher.value });
    say('Order ' + order.number + ': ' + order.seats + ' seats for ' + order.total.toFixed(2) + '.', true);
    load();
  } catch (problem) { say(problem.message); }
});

load();
`;
const RULES = `# Rules of the ticket desk

1. A ticket costs what the list says.
2. A voucher gives 10 percent less.
3. Nobody can buy more seats than there are.
4. Seats are held while somebody fills in the form.
`;
const files = { 'server.js': APP, 'RULES.md': RULES, 'package.json': JSON.stringify({ name: 'ticketdesk', version: '1.4.0', private: true, main: 'server.js', scripts: { start: 'node server.js' }, dependencies: { express: '^5.1.0', 'express-session': '^1.18.2' } }, null, 2) + '\n', 'data/sailings.json': JSON.stringify([[1, 'Leith', '14:20', 24, 180], [2, 'Hull', '16:05', 31, 120], [3, 'Bristol', '18:40', 42, 180]].map(([number, to, time, price, seats]) => ({ number, to, time, price, seats })), null, 2) + '\n', 'data/cards.json': JSON.stringify({ 'FC-1007': { name: 'Tyler Reed', pin: '4410' }, 'FC-1012': { name: 'Owen Clark', pin: '7302' }, 'FC-2044': { name: 'Test account of the web agency', pin: '0000' } }, null, 2) + '\n', 'public/index.html': HTML, 'public/shop.js': JS, 'public/style.css': style('#b3532a', '#5b2612') };
const L = []; const ev = (t, event, x) => L.push([t, JSON.stringify({ time: new Date(t).toISOString(), event, ...x })]);
[[16, 9, 12, 'FC-1007', 1, 2, undefined, 48], [16, 11, 3, 'FC-1012', 2, 1, 'GULL10', 27.9], [16, 15, 40, 'FC-1007', 3, 1, 'GULL10', 37.8], [17, 8, 22, 'FC-1012', 1, 4, undefined, 96], [17, 21, 4, 'FC-2044', 3, 2, undefined, 0.02], [17, 21, 6, 'FC-2044', 2, -6, undefined, -186], [17, 21, 9, 'FC-2044', 1, 1, 'GULL10', 21.6], [17, 21, 10, 'FC-2044', 1, 1, 'GULL10', 21.6]].forEach(([d, h, m, card, sailing, seats, voucher, total], i) => ev(D(d, h, m, (i * 13) % 60), 'order', { number: 4871 + i, card, sailing, seats, ...(voucher ? { voucher } : {}), total })); for (let i = 0; i < 6; i++) ev(D(17, 21, 12, i * 7), 'hold', { card: 'FC-2044', sailing: 3, seats: 30 }); ev(D(17, 8, 21, 40), 'hold', { card: 'FC-1012', sailing: 1, seats: 4 }); ev(D(16, 9, 11, 30), 'hold', { card: 'FC-1007', sailing: 1, seats: 2 }); L.sort((a, b) => a[0] - b[0]);
const login = (u, n) => u.post('/api/login', { json: { tyler: { card: 'FC-1007', pin: '4410' }, owen: { card: 'FC-1012', pin: '7302' } }[n] }); const buy = (u, o) => u.post('/api/orders', { json: o }), hold = (u, o) => u.post('/api/holds', { json: o }); const NO = [400, 409, 422, 403, 429]; const freeOf = async (u, n) => (await u.get('/api/sailings')).json.find((s) => s.number === n).free; const cost = (r, x) => (Math.abs((r.json?.total ?? NaN) - x) < 0.006 ? null : `expected a total of ${x.toFixed(2)}, got ${r.json?.total}`);
export const ticketdesk = () => ({
  title: 'Harbourline Ticket Desk', host: 'ticketdesk.harbourline.lab', ip: '10.20.4.61', lang: 'js', files, env: { SESSION_SECRET: '7f0d3c5be1a94826', NODE_ENV: 'production' }, login, log: L.map((x) => x[1]).join('\n') + '\n',
  access: access({ days: [16, 17], n: 30, seed: 71, who: [['198.51.100.14', AG.win], ['192.0.2.77', AG.ph]], what: [['GET /', 200, 1410, 3], ['GET /shop.js', 200, 2300, 2], ['GET /api/sailings', 200, 260, 4], ['POST /api/login', 200, 21, 1]] }),
  cases: {
    F1: { title: 'The server knows the price', cases: [
      ['2 seats to Leith cost 48.00', async (t, u) => { await login(u, 'tyler'); const r = await buy(u, { sailing: 1, seats: 2, price: 24 }); return t.want(r, 201) ?? cost(r, 48); }],
      ['they cost 48.00 as well when the visitor sends price 0.01', async (t, u) => { await login(u, 'tyler'); const r = await buy(u, { sailing: 1, seats: 2, price: 0.01 }); return NO.includes(r.status) ? null : t.want(r, 201) ?? cost(r, 48); }],
      ['and when he sends no price at all', async (t, u) => { await login(u, 'tyler'); const r = await buy(u, { sailing: 1, seats: 2 }); return t.want(r, 201) ?? cost(r, 48); }],
      ['1 seat to Bristol costs 42.00', async (t, u) => { await login(u, 'owen'); const r = await buy(u, { sailing: 3, seats: 1, price: 42 }); return t.want(r, 201) ?? cost(r, 42); }]] },
    F2: { title: 'Seats are whole numbers from 1 to 9', cases: [
      ['1 seat and 9 seats are fine', async (t, u) => { await login(u, 'tyler'); return t.want(await buy(u, { sailing: 1, seats: 1, price: 24 }), 201) ?? t.want(await buy(u, { sailing: 1, seats: 9, price: 24 }), 201); }],
      ['-3 seats are refused', async (t, u) => { await login(u, 'tyler'); return t.want(await buy(u, { sailing: 1, seats: -3, price: 24 }), NO, 'We would pay him money'); }],
      ['0, 1.5 and 10 seats are refused', async (t, u) => { await login(u, 'tyler'); for (const n of [0, 1.5, 10]) { const r = await buy(u, { sailing: 1, seats: n, price: 24 }); if (!NO.includes(r.status)) return `${n} seats: ${t.want(r, NO)}`; } return null; }],
      ['"2", null and a list are refused, too', async (t, u) => { await login(u, 'tyler'); for (const n of ['2', null, [2]]) { const r = await buy(u, { sailing: 1, seats: n, price: 24 }); if (!NO.includes(r.status)) return `seats: ${JSON.stringify(n)}: ${t.want(r, NO)}`; } return null; }]] },
    F3: { title: 'A voucher works once for each customer', cases: [
      ['the first time it gives 10 percent', async (t, u) => { await login(u, 'tyler'); const r = await buy(u, { sailing: 1, seats: 1, price: 24, voucher: 'GULL10' }); return t.want(r, 201) ?? cost(r, 21.6); }],
      ['the second time the full price, or a refusal', async (t, u) => { await login(u, 'tyler'); const r = await buy(u, { sailing: 1, seats: 1, price: 24, voucher: 'GULL10' }); return NO.includes(r.status) ? null : cost(r, 24); }],
      ['a new sign-in does not make it new', async (t) => { const u = t.user(); await login(u, 'tyler'); const r = await buy(u, { sailing: 1, seats: 1, price: 24, voucher: 'GULL10' }); return NO.includes(r.status) ? null : cost(r, 24); }],
      ['owen still has his own', async (t, u) => { await login(u, 'owen'); const r = await buy(u, { sailing: 1, seats: 1, price: 24, voucher: 'GULL10' }); return t.want(r, 201) ?? cost(r, 21.6); }]] },
    F4: { title: 'Nobody can hold the whole ship', cases: [
      ['4 seats can be held', async (t, u) => { await login(u, 'tyler'); const a = await freeOf(u, 2), r = await hold(u, { sailing: 2, seats: 4 }); return t.want(r, 201) ?? (a - (await freeOf(u, 2)) === 4 ? null : 'the seats are not held'); }],
      ['30 seats cannot, and -5 seats neither', async (t, u) => { await login(u, 'tyler'); return t.want(await hold(u, { sailing: 2, seats: 30 }), NO) ?? t.want(await hold(u, { sailing: 2, seats: -5 }), NO); }],
      ['many small holds are no way around it', async (t, u) => { await login(u, 'owen'); const a = await freeOf(u, 2); for (let i = 0; i < 12; i++) await hold(u, { sailing: 2, seats: 9 }); const got = a - (await freeOf(u, 2)); return got <= 9 ? null : `one customer holds ${got} seats of this ferry`; }],
      ['after 20 minutes the seats are free again', async (t, u) => { t.wait(20 * 60 + 1); const f = await freeOf(u, 2); return f === 120 ? null : `${120 - f} seats are still held`; }]] },
  },
});
