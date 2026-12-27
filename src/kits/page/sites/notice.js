// The notice board of the harbour: a plain page with everything that a page can have. Written by hand on purpose: comments, a table that a script fills, some careless HTML.
import { PIC } from '../../web/sites/look.js'; import { add } from './index.js';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="author" content="Lily Bright">
  <title>Notices | Harbourline</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/css/notice.css">
  <script src="/js/ships.js" defer></script>
</head>
<body>
  <!-- TODO martin: the old staff list is still at /old/staff.html, delete it before Friday -->
  <header class="site">
    <b>Quayside notices</b>
    <nav>
      <a href="/">Notices</a>
      <a href="/canteen.html">Canteen</a>
      <a href="https://shop.harbourline.lab/" target="_blank" rel="noopener">Shop</a>
    </nav>
  </header>
  <main id="content">
    <h1 class="big">Good morning, Quayside</h1>
    <p>Wind from the <strong>north-west</strong>, 5 to 6. Crane 2 is <em>closed until noon</em>.</p>
    <img src="/img/ship.svg" alt="A container ship at the quay" width="320" height="180">
    <h2 id="ships">Ships today</h2>
    <table class="ships" data-berths="4">
      <thead><tr><th>Ship</th><th>Berth</th><th>State</th></tr></thead>
      <tbody id="rows"><tr><td colspan="3">Loading</td></tr></tbody>
    </table>
    <h2 id="rules">House rules</h2>
    <ul class="rules">
      <li>Wear a helmet &amp; a vest.</li>
      <li>Loads over 5&nbsp;t: ask Paige.</li>
      <li>Signs look like this: <code>&lt;Pier 7&gt;</code></li>
    </ul>
    <p id="fire" hidden>Fire drill on Thursday at 10:20. Keep it to yourself.</p>
    <p class="note">Questions? Write to <a href="mailto:lily@harbourline.lab">Lily</a>.
  </main>
  <footer>Printed from <a href="#content">the board</a> &copy; Harbourline. Exists only in this lab.</footer>
</body>
</html>
`;
const JS = `// fills the table of the ships
const ships = [
  { name: 'Northern Lark', berth: 2, state: 'loading' },
  { name: 'Grey Heron', berth: 1, state: 'waiting' },
  { name: 'Mary Celestine', berth: 4, state: 'leaving 11:40' },
];
const rows = document.getElementById('rows');
rows.replaceChildren();
for (const ship of ships) {
  const tr = document.createElement('tr');
  for (const text of [ship.name, ship.berth, ship.state]) {
    const td = document.createElement('td');
    td.textContent = text;
    tr.append(td);
  }
  rows.append(tr);
}
`;
const CSS2 = `.big { color: var(--sea); }
.ships td { font-variant-numeric: tabular-nums; }
.rules li { margin: 4px 0; }
img { border-radius: 8px; }
`;
const small = (title, body) => `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <title>${title}</title>\n  <link rel="stylesheet" href="/style.css">\n</head>\n<body>\n  <header class="site"><b>Quayside notices</b> <nav><a href="/">Notices</a> <a href="/canteen.html">Canteen</a></nav></header>\n  <main>\n${body}\n  </main>\n</body>\n</html>\n`;
import { CSS } from '../../web/sites/look.js';
add('notice', () => ({ name: 'notice', title: 'Quayside notices', hosts: ['notice.harbourline.lab'], ip: '10.20.4.62', tls: { cn: 'notice.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, files: { '/': { type: 'text/html; charset=utf-8', body: PAGE }, '/index.html': { type: 'text/html; charset=utf-8', body: PAGE }, '/style.css': { body: CSS, cache: 'public, max-age=3600' }, '/css/notice.css': CSS2, '/js/ships.js': JS, '/img/ship.svg': PIC.ship, '/canteen.html': { type: 'text/html; charset=utf-8', body: small('Canteen', '    <h1>Canteen</h1>\n    <p>Monday: fish pie. Tuesday: fish soup. Wednesday: guess.</p>') }, '/old/staff.html': { type: 'text/html; charset=utf-8', body: small('Staff list 2024', '    <h1>Staff list 2024</h1>\n    <table>\n      <tr><th>Name</th><th>Desk</th><th>Door code</th></tr>\n      <tr><td>Mary Oakley</td><td>Accounts</td><td>4471</td></tr>\n      <tr><td>Martin Olson</td><td>Web</td><td>2806</td></tr>\n      <tr><td>Tyler</td><td>Gate</td><td>7193</td></tr>\n    </table>') } } }));
