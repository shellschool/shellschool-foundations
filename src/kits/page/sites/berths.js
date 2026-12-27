// The berth board: scripts in modules, and an API that they ask.
import { CSS } from '../../web/sites/look.js'; import { add } from './index.js';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Berths</title>
  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/js/main.js"></script>
</head>
<body>
  <header class="site"><b>Berths</b><nav><a href="/">Board</a></nav></header>
  <main>
    <h1>Free berths</h1>
    <p id="state">Asking the server...</p>
    <ul id="berths"></ul>
  </main>
</body>
</html>
`;
const MAIN = `import { get } from './api.js';
import { perNight } from './rates.js';

const list = document.querySelector('#berths');
const state = document.querySelector('#state');

try {
  const berths = await get('/api/berths');
  for (const b of berths.filter((x) => x.free)) {
    const li = document.createElement('li');
    li.textContent = \`Berth \${b.id}, \${b.length} m, \${perNight(b.length)} pounds a night\`;
    list.append(li);
  }
  state.textContent = 'Fresh from the server';
} catch (problem) {
  state.textContent = problem.message;
}
`;
const API = `// asks the server and gives the data, or throws an error
export async function get(path) {
  const answer = await fetch(path);
  if (!answer.ok) {
    throw new Error('The server says ' + answer.status);
  }
  return answer.json();
}
`;
const RATES = `const FIRST = 40;
const PER_METRE = 1.5;

export function perNight(length) {
  return FIRST + length * PER_METRE;
}

export const currency = 'GBP';
`;
add('berths', () => ({ name: 'berths', title: 'Berths', hosts: ['berths.harbourline.lab'], ip: '10.20.4.67', tls: { cn: 'berths.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, db: { berths: [{ id: 1, length: 60, free: true, ship: null }, { id: 2, length: 120, free: false, ship: 'Grey Heron' }, { id: 3, length: 80, free: true, ship: null }, { id: 4, length: 200, free: false, ship: 'Northern Lark' }, { id: 5, length: 40, free: true, ship: null }], bookings: [] }, files: { '/': { type: 'text/html; charset=utf-8', body: PAGE }, '/style.css': { body: CSS, cache: 'public, max-age=3600' }, '/js/main.js': MAIN, '/js/api.js': API, '/js/rates.js': RATES },
  routes: [['GET /api/berths', (q, r) => r.set('Cache-Control', 'no-store').delay(60).json(q.site.db.berths)], ['GET /api/berths/:id', (q, r) => { const b = q.site.db.berths.find((x) => String(x.id) === q.params.id); return b ? r.json(b) : r.status(404).json({ error: 'no such berth' }); }],
    ['POST /api/bookings', (q, r) => { if (q.type !== 'application/json') return r.status(415).json({ error: 'send application/json' }); const f = q.json(); if (!f || typeof f !== 'object') return r.status(400).json({ error: 'this is not valid JSON' }); const b = q.site.db.berths.find((x) => x.id === +f.berth); if (!b || !f.ship) return r.status(422).json({ error: 'needed: berth (a number) and ship' }); if (!b.free) return r.status(409).json({ error: `berth ${b.id} is taken` }); b.free = false; b.ship = String(f.ship); q.site.db.bookings.push({ berth: b.id, ship: b.ship }); return r.status(201).json({ booking: 900 + q.site.db.bookings.length, berth: b.id, ship: b.ship }); }]] }));
