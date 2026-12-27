// The customer portal: a minified program with a source map, a key where it does not belong, an old API, and a script of the marketing department. Files: ~/portal/public, settings: ~/portal/.env
import { add, folder } from '../index.js'; import { APP, MAP, TRACK } from './bundle.js';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>My parcels</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site"><b>My parcels</b><nav><a href="/">Parcels</a></nav></header>
  <main>
    <h1>Good to see you, Mary</h1>
    <ul id="parcels"></ul>
    <p><button id="remind" type="button">Remind me by mail</button> <span id="said"></span></p>
  </main>
  <script src="/js/app.min.js"></script>
  <script src="/js/visit.min.js" async></script>
</body>
</html>
`;
const key = (site) => { const n = site.m?.vfs?.tryGet('/home/learner/portal/.env'); return /^\s*MAIL_KEY\s*=\s*["']?([^"'\s]+)/m.exec(n?.data ?? '')?.[1] ?? null; };
const ok = (q) => { const k = key(q.site); return !!k && q.h('x-api-key') === k; };
add('portal', (o) => folder({ name: 'portal', title: 'Customer portal', host: 'portal.harbourline.lab', ip: '10.20.4.69', root: '/home/learner/portal/public', files: { 'index.html': PAGE, 'js/app.min.js': APP, 'js/app.min.js.map': MAP, 'js/visit.min.js': TRACK }, db: { visits: [], mails: 0 },
  routes: [['GET /api/v2/parcels', (q, r) => r.json([{ id: 'P-100', to: 'Mary Oakley', state: 'at the counter' }, { id: 'P-104', to: 'Mary Oakley', state: 'on the ship' }])], ['GET /api/v2/parcels/:id', (q, r) => (q.params.id === 'P-100' ? r.json({ id: 'P-100', to: 'Mary Oakley', state: 'at the counter' }) : r.status(404).json({ error: 'not found' }))],
    ['GET /api/v1/customers/export', (q, r) => r.json([{ name: 'Quay Wine', phone: '0191 555 0104', owes: 1200 }, { name: 'Mill and Sons', phone: '0191 555 0131', owes: 0 }, { name: 'Oak Boats', phone: '0191 555 0177', owes: 310 }, { name: 'Harbour Inn', phone: '0191 555 0119', owes: 85 }])],
    ['POST /api/mail/send', (q, r) => { if (!ok(q)) return r.status(401).json({ error: 'wrong key' }); q.site.db.mails++; return r.status(202).json({ queued: true }); }], ['GET /api/mail/status', (q, r) => (ok(q) ? r.json({ account: 'harbourline', sent_today: 14 + q.site.db.mails, may_send_to: 'everybody', limit: 5000 }) : r.status(401).json({ error: 'wrong key' }))],
    ['POST /t/visit', (q, r) => { q.site.db.visits.push(q.text); r.status(204).none(); }]], ...o }));
