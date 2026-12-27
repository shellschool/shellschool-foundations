// Shipping quotes: a small program with four mistakes, for the debugger.
import { CSS } from '../../web/sites/look.js'; import { add } from './index.js';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Freight quotes</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site"><b>Freight quotes</b><nav><a href="/">Quote</a></nav></header>
  <main>
    <h1>What does it cost?</h1>
    <form id="quote" class="box">
      <label>Customer <input id="customer" value="Quay Wine"></label>
      <label>Weight in kg <input id="kg" type="number" value="40"></label>
      <label>To
        <select id="zone"><option value="uk">United Kingdom</option><option value="eu">Europe</option><option value="us">America</option></select>
      </label>
      <button type="submit">Calculate</button>
    </form>
    <p id="result" class="note" hidden></p>
    <p><button id="week" type="button">Total of the week</button> <b id="sum"></b></p>
    <p><button id="gate" type="button">Print the label</button> <span id="label"></span></p>
  </main>
  <script src="/js/quote.js"></script>
</body>
</html>
`;
const JS = `const RATES = { uk: 0.5, eu: 0.9, us: 2.1 };
const WEEK = [
  { customer: 'Quay Wine', price: 40 },
  { customer: 'Mill and Sons', price: 65 },
  { customer: 'Oak Boats', price: '30' },
  { customer: 'Quay Wine', price: 25 },
];
const el = (id) => document.getElementById(id);

function discount(customer) {
  let percent = 0;
  if (customer.startsWith('Quay')) {
    percent = 10;
  }
  return percent;
}

function price(kg, zone, customer) {
  const base = 12;
  const freight = kg * RATES[zone];
  const off = discount(customer);
  const total = base + freight - off;
  return total;
}

el('quote').addEventListener('submit', (event) => {
  event.preventDefault();
  const kg = Number(el('kg').value);
  const zone = el('zone').value;
  const sum = price(kg, zone, el('customer').value);
  el('result').hidden = false;
  el('result').textContent = 'That makes ' + sum.toFixed(2) + ' pounds';
});

el('week').addEventListener('click', () => {
  let sum = 0;
  for (const entry of WEEK) {
    sum = sum + entry.price;
  }
  el('sum').textContent = sum + ' pounds';
});

function makeLabel(order) {
  const parts = [];
  parts.push(order.customer.toUpperCase());
  parts.push(order.address.town);
  return parts.join(', ');
}

el('gate').addEventListener('click', () => {
  el('label').textContent = makeLabel(WEEK[2]);
});

fetch('/api/visit?page=quote&screen=' + screen.width).catch(() => {});
`;
add('quotes', () => ({ name: 'quotes', title: 'Freight quotes', hosts: ['quotes.harbourline.lab'], ip: '10.20.4.68', tls: { cn: 'quotes.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, files: { '/': { type: 'text/html; charset=utf-8', body: PAGE }, '/style.css': { body: CSS, cache: 'public, max-age=3600' }, '/js/quote.js': JS }, routes: [['GET /api/visit', (q, r) => r.status(204).none()]] }));
