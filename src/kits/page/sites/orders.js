// The order desk: every rule stands in the page, and the server believes. Its rules are the file ~/orders/server/rules.js of the learner (lab 11).
import { add, folder } from './index.js'; import { readServer } from '../server-js.js'; import { SEARCH, CASES as GUESTS } from './guests.js'; import { FERRY, FCASES } from './ferry/site.js';
export const RULES = '/home/learner/orders/server/rules.js';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Order desk</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site"><b>Order desk</b><nav><a href="/">Order</a><a href="/list">All orders</a></nav></header>
  <main>
    <h1>Order for your crew</h1>
    <form id="order" class="box">
      <label>What
        <select id="item"><option value="rope">Rope, 14.50</option><option value="coat">Coat, 62.00</option><option value="lamp">Lamp, 9.25</option></select>
      </label>
      <label>Pieces, 10 at most <input id="pieces" value="1"></label>
      <label>Voucher <input id="voucher" autocomplete="off"></label>
      <button type="submit">Order</button>
    </form>
    <p id="say" class="note" hidden></p>
    <div id="lead" hidden><h2>For shift leaders</h2><button id="clear" type="button">Delete all orders</button></div>
  </main>
  <script>const user = { name: 'Jason', role: 'crew' };</script>
  <script src="/js/order.js"></script>
</body>
</html>
`;
const JS = `const PRICES = { rope: 14.5, coat: 62, lamp: 9.25 };
const el = (id) => document.getElementById(id);
const say = (text) => { el('say').hidden = false; el('say').textContent = text; };

if (user.role === 'lead') {
  el('lead').hidden = false;
}

function goodVoucher(code) {
  // the code of this month, spelled backwards so that nobody finds it
  return code === '02SDNEIRF'.split('').reverse().join('');
}

function check(order) {
  if (order.pieces < 1 || order.pieces > 10) {
    return 'Between 1 and 10 pieces, please';
  }
  if (order.voucher && !goodVoucher(order.voucher)) {
    return 'We do not know this voucher';
  }
  return null;
}

el('order').addEventListener('submit', async (event) => {
  event.preventDefault();
  const order = { item: el('item').value, pieces: Number(el('pieces').value), voucher: el('voucher').value };
  const problem = check(order);
  if (problem) {
    say(problem);
    return;
  }
  order.total = PRICES[order.item] * order.pieces;
  if (order.voucher) order.total = order.total * 0.8;
  const answer = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
  const data = await answer.json();
  say(answer.ok ? 'Order ' + data.id + '. Please pay ' + data.pay + ' pounds.' : 'Refused: ' + data.error);
});

el('clear').addEventListener('click', async () => {
  const answer = await fetch('/api/orders/clear', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: user.role }) });
  say(answer.ok ? 'All orders are deleted' : 'Refused');
});
`;
const START = `// The rules of the server. It asks these three functions for every request.
//   order  what the visitor has sent. He can write anything into it
//   who    who is signed in, for example { name: 'Jason', role: 'crew' }. The server knows it from the session

const PRICES = { rope: 14.5, coat: 62, lamp: 9.25 };
const VOUCHERS = { FRIENDS20: 20 };   // percent

// gives null when everything is fine, or a text that says why the order is refused
function check(order) {
  if (!Object.hasOwn(PRICES, order.item)) return 'unknown item';
  return null;
}

// how much the customer has to pay
function total(order) {
  return order.total;
}

// may this person delete all orders?
function mayClear(order, who) {
  return order.role === 'lead';
}
`;
const WHO = { name: 'Jason', role: 'crew' };
// what the rules must do: [group, text, calls, function that gets the values and is true when they are right]
const no = (x) => !x, order = (item, pieces, total) => [['check', { item, pieces, total }]], pay = (o) => [['total', o]], clear = (o, who) => [['mayClear', o, who]];
const CASES = [
  ['pieces', '1 rope is accepted', order('rope', 1, 14.5), (x) => x === null], ['pieces', '10 lamps are accepted', order('lamp', 10, 92.5), (x) => x === null],
  ...[[50, '50 pieces are refused'], [11, '11 pieces are refused'], [0, '0 pieces are refused'], [-3, '-3 pieces are refused'], [2.5, '2.5 pieces are refused'], ['many', 'the text "many" is refused'], [undefined, 'an order without pieces is refused']].map(([v, t]) => ['pieces', t, order('rope', v, 1), (x) => typeof x === 'string' && x.length > 0]),
  ['total', '2 ropes cost 29, whatever the visitor writes', pay({ item: 'rope', pieces: 2, total: 1 }), (x) => x === 29], ['total', '3 coats cost 186', pay({ item: 'coat', pieces: 3, total: -5 }), (x) => x === 186], ['total', '10 lamps with FRIENDS20 cost 74', pay({ item: 'lamp', pieces: 10, voucher: 'FRIENDS20', total: 1 }), (x) => Math.abs(x - 74) < 0.005], ['total', 'an invented voucher gives nothing off', pay({ item: 'coat', pieces: 1, voucher: 'GIFT100', total: 0 }), (x) => x === 62],
  ['clear', 'a shift leader may delete all orders', clear({}, { name: 'Paige', role: 'lead' }), (x) => x === true], ['clear', 'crew that writes role: lead may not', clear({ role: 'lead' }, WHO), no], ['clear', 'somebody who is not signed in may not', clear({ role: 'lead' }, null), no],
];
// "rules-test" and the condition rules(...) for the server files of the learner: this one and search.js of the guest book
const SETS = [[RULES, CASES, { pieces: 'check(): number of pieces', total: 'total(): what it costs', clear: 'mayClear(): delete all orders' }], [SEARCH, GUESTS, { encode: 'searchPage(): what the visitor writes' }], [FERRY, FCASES, { notice: 'mayWrite(): who may write a notice' }]];
let memo = { t: null, r: null }, busy = null; const now = (m) => { const X = SETS.find(([f]) => m.vfs?.tryGet(f)); return X ? { X, code: X[0] + '\n' + m.vfs.tryGet(X[0]).data } : null; };
async function runCases(m) { const W = now(m); if (!W) return { R: [], names: {} }; const { X, code } = W; if (memo.t === code) return memo.r; const S = await readServer(m, X[0], X[1].flatMap((c) => c[2])); let i = 0; const R = X[1].map(([g, t, calls, ok]) => { const from = i; i += calls.length; try { return { g, t, ok: ok(...calls.map((_, k) => S.get(from + k))) === true, why: '' }; } catch (e) { return { g, t, ok: false, why: e.message }; } }); memo = { t: code, r: { R, names: X[2] } }; return memo.r; }
// a condition must answer at once: the last result counts, and a new one is asked for when the file has changed
export const rules = (m, t, st) => { const W = now(m); if (!W) return false; if (memo.t !== W.code) { if (busy !== W.code) { busy = W.code; runCases(m).finally(() => { busy = null; st?.poke?.(); }); } return false; } const R = memo.r.R.filter((x) => t.trim() === 'all' || x.g === t.trim()); return R.length > 0 && R.every((x) => x.ok); };
export const rulesTest = async (c) => { const { R, names } = await runCases(c); if (!R.length) { c.err('rules-test: there is no server file to test\n'); return 1; } let g = ''; let bad = 0; for (const x of R) { if (x.g !== g) { g = x.g; c.out(`\n${names[g]}\n`); } if (!x.ok) bad++; c.out(`  ${x.ok ? '\x1b[32mok  \x1b[0m' : '\x1b[31mFAIL\x1b[0m'} ${x.t}${x.why ? `\n         ${x.why}` : ''}\n`); } c.out(`\n${R.length} tests, ${R.length - bad} passed, ${bad} failed\n`); return bad ? 1 : 0; };
const money = (n) => (typeof n === 'number' ? n.toFixed(2) : String(n)); const safe = (f) => async (q, r) => { try { await f(q, r); } catch (e) { r.headers = new r.headers.constructor(); r.status(500).json({ error: e.message }); } };
add('orders', (o) => folder({ name: 'orders', title: 'Order desk', host: 'orders.harbourline.lab', ip: '10.20.4.70', root: '/home/learner/orders/public', files: { 'index.html': PAGE, 'js/order.js': JS }, extra: { [RULES]: START }, db: { orders: [], cleared: 0 },
  routes: [['POST /api/orders', safe(async (q, r) => { const f = q.json(); if (!f || typeof f !== 'object' || Array.isArray(f)) return r.status(400).json({ error: 'send the order as JSON' }); const S = await readServer(q.site.m, RULES, [['check', f], ['total', f]]); const no = S.get(0); if (no !== null && no !== undefined && no !== true && no !== '') return r.status(422).json({ error: String(no) }); const pay = S.get(1); const id = 501 + q.site.db.orders.length; q.site.db.orders.push({ id, item: f.item, pieces: f.pieces, voucher: f.voucher ?? '', pay }); return r.status(201).json({ id, item: f.item, pieces: f.pieces, pay: money(pay) }); })],
    ['POST /api/orders/clear', safe(async (q, r) => { const S = await readServer(q.site.m, RULES, [['mayClear', q.json() ?? {}, WHO]]); if (!S.get(0)) return r.status(403).json({ error: 'only for shift leaders' }); q.site.db.orders = []; q.site.db.cleared++; return r.json({ deleted: true }); })],
    ['GET /api/orders', (q, r) => r.json(q.site.db.orders)], ['GET /list', (q, r) => r.send(`<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>All orders</title><link rel="stylesheet" href="/style.css"></head><body><header class="site"><b>Order desk</b><nav><a href="/">Order</a><a href="/list">All orders</a></nav></header><main><h1>All orders</h1><table><tr><th>No</th><th>What</th><th>Pieces</th><th>To pay</th></tr>${q.site.db.orders.map((x) => `<tr><td>${x.id}</td><td>${E(x.item)}</td><td>${E(x.pieces)}</td><td>${E(money(x.pay))}</td></tr>`).join('')}</table></main></body></html>\n`, 'text/html; charset=utf-8')]], ...o }));
const E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
