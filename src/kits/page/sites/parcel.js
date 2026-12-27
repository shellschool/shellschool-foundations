// Parcel booking: forms, hidden fields, and a server that believes too much. { strict: true }: the server calculates the price itself (lab 11)
import { CSS, doc, head, html } from '../../web/sites/look.js'; import { add } from './index.js';
const NAV = (t) => head('Harbour Parcels', [['Book', '/'], ['Track', '/track'], ['Sign in', '/login']], t);
const FORM = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Book a parcel</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site"><b>Harbour Parcels</b><nav><a href="/">Book</a><a href="/track">Track</a><a href="/login">Sign in</a></nav></header>
  <main>
    <h1>Book a parcel</h1>
    <p>One parcel up to 30 kg costs <strong id="shown">12.50</strong> pounds.</p>
    <form id="book" class="box" action="/book" method="post">
      <input type="hidden" name="price" value="12.50">
      <input type="hidden" name="customer" value="private">
      <input type="hidden" name="form" value="web-7">
      <label>Your name <input type="text" name="sender" required maxlength="40"></label>
      <label>Email <input type="email" name="mail" placeholder="name@example.com"></label>
      <label>Weight in kg <input type="number" name="kg" value="5" min="1" max="30"></label>
      <label>Service
        <select name="service">
          <option value="std">Standard, 3 days</option>
          <option value="exp">Express, tomorrow</option>
        </select>
      </label>
      <label><span><input type="checkbox" name="insured"> Insure the parcel</span></label>
      <label>Voucher <input type="text" name="voucher" value="HARBOUR10" disabled></label>
      <label>Gift note <textarea rows="2"></textarea></label>
      <button type="submit" name="do" value="book">Book it</button>
    </form>
  </main>
  <footer>Harbourline Logistics. A training company that exists only in this lab.</footer>
</body>
</html>
`;
add('parcel', (o) => ({
  name: 'parcel', title: 'Harbour Parcels', hosts: ['parcel.harbourline.lab'], ip: '10.20.4.63', tls: { cn: 'parcel.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, db: { bookings: [], logins: [] }, files: { '/style.css': { body: CSS, cache: 'public, max-age=3600' } },
  routes: [
    ['GET /', (q, r) => r.send(FORM, 'text/html; charset=utf-8')],
    ['POST /book', (q, r) => { const f = q.form() ?? {}; if (!String(f.sender ?? '').trim()) return r.error(422, 'A name is needed'); const no = 7001 + q.site.db.bookings.length; q.site.db.bookings.push({ id: no, ...f }); let sum = parseFloat(f.price) || 0; if (o.strict) sum = 12.5; if (f.voucher === 'HARBOUR10') sum = sum * 0.9; return r.html(doc({ title: 'Booked', header: NAV(), head: html`<link rel="stylesheet" href="/style.css">`, body: html`<h1>Booking ${no}</h1><p class="good">Thank you. Please pay <strong>${sum.toFixed(2)}</strong> pounds at the counter.${f.voucher ? ' Voucher used.' : ''}</p><h2>This arrived at the server</h2><table><tr><th>Name of the field</th><th>Value</th></tr>${Object.entries(f).map(([k, v]) => html`<tr><td><code>${k}</code></td><td>${v}</td></tr>`)}</table>` })); }],
    ['GET /track', (q, r) => r.html(doc({ title: 'Track', header: NAV(), head: html`<link rel="stylesheet" href="/style.css">`, body: html`<h1>Track a parcel</h1><form class="box" action="/track" method="get"><label>Number <input name="ref" value="${q.query.get('ref') ?? ''}"></label><button>Search</button></form>${q.query.get('ref') ? html`<p class="note">Parcel ${q.query.get('ref')} is on its way.</p>` : ''}` }))],
    ['GET /login', (q, r) => { if (q.query.has('password')) q.site.db.logins.push(q.query.get('user') ?? ''); return r.html(doc({ title: 'Sign in', header: NAV(), head: html`<link rel="stylesheet" href="/style.css">`, body: html`<h1>Sign in</h1>${q.query.has('password') ? html`<p class="bad">This name or password is not right.</p>` : ''}<form class="box" action="/login"><label>User name <input name="user" autocomplete="username"></label><label>Password <input type="password" name="password" autocomplete="current-password"></label><button>Sign in</button></form>` })); }],
  ],
}));
