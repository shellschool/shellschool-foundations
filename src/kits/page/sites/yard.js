// The yard page: everything that CSS can hide. The server checks one of the two buttons, and not the other.
import { CSS } from '../../web/sites/look.js'; import { add } from './index.js';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Container yard</title>
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/css/yard.css">
</head>
<body>
  <header class="site"><b>Container yard</b><nav><a href="/">Yard</a><a href="/plan.pdf">Plan</a><a class="ghost" href="/yard/export.csv">Export</a></nav></header>
  <main>
    <h1>Containers in row 7</h1>
    <table>
      <tr><th>Number</th><th>State</th><th>Paper</th></tr>
      <tr data-state="free"><td>HLXU 204118-5</td><td class="st">free</td><td><a href="/papers/204118.pdf">list</a></td></tr>
      <tr data-state="held"><td>HLXU 330071-2</td><td class="st">held</td><td><a href="/papers/330071.pdf">list</a></td></tr>
      <tr data-state="held"><td>HLXU 118846-0</td><td class="st">held</td><td><a href="/papers/118846.pdf">list</a></td></tr>
      <tr data-state="free"><td>HLXU 551902-9</td><td class="st">free</td><td><a href="https://docs.example/551902">list</a></td></tr>
    </table>
    <div class="work">
      <form action="/release" method="post"><input type="hidden" name="box" value="HLXU 204118-5"><button id="release" class="btn danger" type="submit">Release</button></form>
      <div class="veil">Only for the shift leader</div>
    </div>
    <form action="/gate" method="post"><button id="gate" class="btn off" type="submit">Open gate 3</button></form>
    <p class="staff">Shift leader code for the radio: HERON 44</p>
    <form class="box ask" action="/ask" method="post">
      <label>Question to the yard <input name="text"></label>
      <label class="trap">Website <input name="website" tabindex="-1" autocomplete="off"></label>
      <button type="submit">Ask</button>
    </form>
  </main>
</body>
</html>
`;
const YARD = `.btn { background: #2c8a55; padding: 10px 18px; }
.btn.danger { background: #c2412d; }
#release { background: #0f4c5c; }
button { background: gray; }

.st { text-transform: uppercase; }
tr[data-state="held"] .st { color: #c2412d; }

/* a layer over the button */
.work { position: relative; margin: 18px 0; width: 320px; }
.veil {
  position: absolute; inset: -6px;
  z-index: 40;
  display: grid; place-items: center;
  background: rgba(230, 230, 230, 0.92);
}

.off { opacity: 0.45; pointer-events: none; }
.staff { display: none; }
.ghost { opacity: 0; }

/* robots fill in every field, people never see this one */
.trap { position: absolute; left: -9999px; }
`;
const say = (t, b, c = '') => `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><title>${t}</title><link rel="stylesheet" href="/style.css"></head><body><header class="site"><b>Container yard</b><nav><a href="/">Yard</a></nav></header><main><h1>${t}</h1><p class="${c}">${b}</p></main></body></html>\n`;
add('yard', () => ({ name: 'yard', title: 'Container yard', hosts: ['yard.harbourline.lab'], ip: '10.20.4.65', tls: { cn: 'yard.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, db: { released: [], asks: [] }, files: { '/': { type: 'text/html; charset=utf-8', body: PAGE }, '/style.css': { body: CSS, cache: 'public, max-age=3600' }, '/css/yard.css': YARD, '/yard/export.csv': { type: 'text/csv', body: 'number,state,customer\nHLXU 204118-5,free,Quay Wine\nHLXU 330071-2,held,Mill and Sons\n' } },
  routes: [['POST /release', (q, r) => { q.site.db.released.push(q.form()?.box ?? '?'); r.send(say('Released', `Container ${String(q.form()?.box ?? '').replace(/[<&]/g, '')} may leave. The server did not ask who you are.`, 'good'), 'text/html; charset=utf-8'); }], ['POST /gate', (q, r) => { r.status(403).send(say('Not allowed', 'The gate opens only for the shift leader. You are not signed in.', 'bad'), 'text/html; charset=utf-8'); }], ['POST /ask', (q, r) => { const f = q.form() ?? {}; if (f.website) { r.status(400).send(say('Robot?', 'The field "website" was filled in. A person cannot see it.', 'bad'), 'text/html; charset=utf-8'); return; } q.site.db.asks.push(f.text ?? ''); r.send(say('Thank you', 'Your question is with the yard.', 'good'), 'text/html; charset=utf-8'); }]] }));
