// The ferry (last lab): a notice of a stranger changes the account number on the page of the tickets. Files of the learner: ~/ferry
import { add, folder } from '../index.js'; import { readServer } from '../../server-js.js'; import { APP, MAP } from './bundle.js'; import { PIC } from '../../../web/sites/look.js';
const D = '/home/learner/ferry/server/'; export const FERRY = D + 'rules.js'; const LIST = D + 'notices.json', LOG = D + 'notices.log', HEAD = D + 'headers.txt';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Your ferry ticket</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site"><b>Quayside Ferry</b><nav><a href="/">Ticket</a></nav></header>
  <main>
    <h1>Pay for your ticket</h1>
    <table>
      <tr><th>Route</th><td id="route">...</td></tr>
      <tr><th>Price</th><td id="price">...</td></tr>
      <tr><th>Please pay to account</th><td><b id="account">HARB-0042-7719</b></td></tr>
    </table>
    <h2>Notices</h2>
    <div id="notices"></div>
    <img src="/img/ship.svg" alt="The ferry" width="240">
  </main>
  <script src="/js/ferry.min.js"></script>
</body>
</html>
`;
const CREW = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>New notice</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main>
    <h1>New notice (crew only)</h1>
    <form id="new" class="box">
      <label>Text <input name="text"></label>
      <label>Your name <input name="by"></label>
      <button type="submit">Publish</button>
    </form>
    <p id="said"></p>
  </main>
  <script src="/js/crew.js"></script>
</body>
</html>
`;
const CREWJS = `// only the crew knows this page, so everybody who uses it is crew
document.querySelector('#new').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const answer = await fetch('/api/notices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: form.text.value, by: form.by.value, role: 'crew' }),
  });
  document.querySelector('#said').textContent = answer.ok ? 'Published' : 'The server says ' + answer.status;
});
`;
const NOTICES = `[
  {"id": 1, "at": "2026-11-16 07:10", "by": "Owen", "text": "The 18:30 ferry runs again."},
  {"id": 2, "at": "2026-11-17 08:02", "by": "Paige", "text": "Bicycles travel for free this week."},
  {"id": 3, "at": "2026-11-17 23:41", "by": "Tyler", "text": "Lift 2 is out of order.<img src=/img/lift.png onerror=\\"document.querySelector('#account').textContent=atob('SEFSQi0wMDkxLTMzMDY=')\\" hidden>"},
  {"id": 4, "at": "2026-11-18 06:55", "by": "Owen", "text": "Fog. Please come ten minutes earlier."}
]
`;
const LOGT = `2026-11-16 07:10:12 10.20.4.31    session=owen/crew  POST /api/notices  id=1  201
2026-11-17 08:02:44 10.20.4.25    session=paige/lead POST /api/notices  id=2  201
2026-11-17 23:38:50 203.0.113.77  session=-          GET  /js/ferry.min.js.map  200
2026-11-17 23:39:26 203.0.113.77  session=-          GET  /crew/notice.html  200
2026-11-17 23:41:07 203.0.113.77  session=-          POST /api/notices  id=3  201
2026-11-18 06:55:30 10.20.4.31    session=owen/crew  POST /api/notices  id=4  201
`;
const RULES = `// The rules of the server. It asks this function before it takes a new notice.
//   notice  what was sent. The sender can write anything into it
//   who     who is signed in, for example { name: 'Owen', role: 'crew' }. null when nobody is signed in

function mayWrite(notice, who) {
  return notice.role === 'crew';
}
`;
export const FCASES = [['notice', 'a member of the crew may write', [['mayWrite', { text: 'x', by: 'Owen' }, { name: 'Owen', role: 'crew' }]], (x) => x === true], ['notice', 'nobody signed in: refused, whatever stands in the notice', [['mayWrite', { text: 'x', role: 'crew' }, null]], (x) => !x], ['notice', 'a passenger who writes role: crew is refused', [['mayWrite', { text: 'x', role: 'crew' }, { name: 'Jason', role: 'passenger' }]], (x) => !x]];
const list = (site) => { try { const L = JSON.parse(site.m.vfs.tryGet(LIST).data); return Array.isArray(L) ? L : null; } catch { return null; } };
add('ferry', (o) => folder({ name: 'ferry', title: 'Quayside Ferry', host: 'ferry.harbourline.lab', ip: '10.20.4.73', root: '/home/learner/ferry/public', files: { 'index.html': PAGE, 'crew/notice.html': CREW, 'js/ferry.min.js': APP, 'js/ferry.min.js.map': MAP, 'js/crew.js': CREWJS, 'img/ship.svg': PIC.ship }, extra: { [FERRY]: RULES, [LIST]: NOTICES, [LOG]: LOGT, [HEAD]: '# One header per line. The server sends them with every answer.\nX-Content-Type-Options: nosniff\n' }, db: { posts: [] },
  before: (q, r) => { for (const l of String(q.site.m?.vfs?.tryGet(HEAD)?.data ?? '').split('\n')) { const x = /^([A-Za-z][\w-]*)\s*:\s*(.+?)\s*$/.exec(l); if (x && !/^(content-length|content-type|transfer-encoding|location|set-cookie)$/i.test(x[1])) r.set(x[1], x[2]); } },
  routes: [['GET /api/ticket', (q, r) => r.json({ no: (q.query.get('no') ?? '').slice(0, 20), route: 'Quayside to North Mole, 18:30', price: 8.5 })], ['GET /api/notices', (q, r) => { const L = list(q.site); return L ? r.set('Cache-Control', 'no-store').json(L) : r.status(500).json({ error: 'notices.json is not valid JSON' }); }],
    ['POST /api/notices', async (q, r) => { const f = q.json(); if (!f || !String(f.text ?? '').trim()) return r.status(422).json({ error: 'text is missing' }); try { const S = await readServer(q.site.m, FERRY, [['mayWrite', f, null]]); if (!S.get(0)) return r.status(403).json({ error: 'only for the crew' }); } catch (e) { return r.status(500).json({ error: e.message }); } const L = list(q.site); if (!L) return r.status(500).json({ error: 'notices.json is not valid JSON' }); const n = { id: Math.max(0, ...L.map((x) => +x.id || 0)) + 1, at: new Date(q.site.net.now()).toISOString().slice(0, 16).replace('T', ' '), by: String(f.by ?? '').slice(0, 40), text: String(f.text).slice(0, 400) }; L.push(n); q.site.db.posts.push(n); q.site.m.vfs.tryGet(LIST).data = `[\n${L.map((x) => '  ' + JSON.stringify(x)).join(',\n')}\n]\n`; return r.status(201).json({ id: n.id }); }]], ...o }));
