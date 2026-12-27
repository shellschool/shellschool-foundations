// The guest book: the words of strangers in a page. The learner owns all of it: ~/guests/public (page and scripts), ~/guests/server/search.js (makes the page with the results), ~/guests/server/headers.txt (more headers for every answer).
import { add, folder } from './index.js'; import { readServer } from '../server-js.js';
export const SEARCH = '/home/learner/guests/server/search.js', HEADERS = '/home/learner/guests/server/headers.txt';
const PAGE = (js, note) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Guest book</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site"><b>Guest book of the Harbour Inn</b><nav><a href="/">Book</a><a href="/search?q=coffee">Search</a></nav></header>
  <main>
    <h1>What our guests say</h1>${note}
    <ul id="wall"></ul>
    <form id="write" class="box">
      <label>Your message <input id="text" autocomplete="off"></label>
      <label>Your name <input id="name" value="A guest"></label>
      <label>Your home page <input id="link" placeholder="https://" autocomplete="off"></label>
      <button type="submit">Write</button>
    </form>
  </main>
  <script src="${js}"></script>
</body>
</html>
`;
const WALL = `const el = (id) => document.getElementById(id);

async function load() {
  const answer = await fetch('/api/messages');
  const messages = await answer.json();
  el('wall').replaceChildren();
  for (const m of messages) {
    const li = document.createElement('li');
    li.innerHTML = m.name + ': ' + m.text;
    if (m.link) {
      const a = document.createElement('a');
      a.textContent = 'home page';
      a.href = m.link;
      li.append(' ', a);
    }
    el('wall').append(li);
  }
}

el('write').addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = { text: el('text').value, name: el('name').value, link: el('link').value };
  await fetch('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(message) });
  el('text').value = '';
  el('link').value = '';
  load();
});

load();
`;
const START = `// The server makes the page with the results here.
//   q     what the visitor is looking for. It comes from the address
//   hits  the messages that fit, already safe to show

function searchPage(q, hits) {
  return \`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Search: \${q}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main>
    <h1>Search the guest book</h1>
    <form class="box"><label>Look for <input name="q" value="\${q}"></label><button>Search</button></form>
    <p>Results for <b>\${q}</b></p>
    <ul>\${hits}</ul>
    <p><a href="/">Back to the book</a></p>
  </main>
</body>
</html>
\`;
}
`;
const E = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); const ask = (q) => ['searchPage', q, '<li>x</li>'], text = (p) => { if (typeof p !== 'string') throw new Error('searchPage must give a text'); return p; }; const real = (t) => t.replace(/&(lt|gt|quot|amp|#39|#x27|#34|#38|#60|#62);/g, (m, x) => ({ lt: '<', gt: '>', quot: '"', amp: '&', '#39': "'", '#x27': "'", '#34': '"', '#38': '&', '#60': '<', '#62': '>' }[x])); const spots = (p) => [/<title>Search: ([\s\S]*?)<\/title>/.exec(p)?.[1], /name="q" value="([^"]*)"/.exec(p)?.[1], /<b>([\s\S]*?)<\/b>/.exec(p)?.[1]];
const keeps = (q) => (p, base) => { const L = spots(text(p)); return L.every((x) => x !== undefined && !/[<>"]/.test(x) && real(x) === q) && (p.match(/</g) ?? []).length === (text(base).match(/</g) ?? []).length; }; const kept = (t, q) => ['encode', t, [ask(q), ask('zzz')], keeps(q)];
export const CASES = [kept('an ordinary word is shown: coffee', 'coffee'), kept('<b>coffee</b> is shown as text, in all three places', '<b>coffee</b>'), kept('<script>alert(1)</script> is shown as text', '<script>alert(1)</script>'), kept('a double quote does not end the value of the field', '" autofocus onfocus="alert(1)'), ['encode', 'Fish & Chips looks right, and &lt; stays &lt;', [ask('Fish & Chips'), ask('&lt;'), ask('zzz')], (a, b, base) => keeps('Fish & Chips')(a, base) && keeps('&lt;')(b, base)], ['encode', 'the results themselves are still elements', [ask('x')], (p) => text(p).includes('<ul><li>x</li></ul>')]];
add('guests', (o) => folder({ name: 'guests', title: 'Guest book', host: 'guests.harbourline.lab', ip: '10.20.4.71', root: '/home/learner/guests/public', files: { 'index.html': PAGE('/js/wall.js', ''), 'js/wall.js': WALL, 'old.html': PAGE('/js/old-wall.js', '\n    <p class="note">The old version of this page, from 2021.</p>'), 'js/old-wall.js': '// version 2021\n' + WALL }, extra: { [SEARCH]: START, [HEADERS]: '# One header per line. The server sends them with every answer.\nX-Content-Type-Options: nosniff\n' }, db: { messages: [{ name: 'Lily', text: 'Good coffee, slow lift.', link: 'https://notice.harbourline.lab/' }, { name: 'Tyler', text: 'The bed was as hard as a pier.', link: '' }] },
  before: (q, r) => { for (const l of String(q.site.m?.vfs?.tryGet(HEADERS)?.data ?? '').split('\n')) { const x = /^([A-Za-z][\w-]*)\s*:\s*(.+?)\s*$/.exec(l); if (x && !/^(content-length|content-type|transfer-encoding|location|set-cookie)$/i.test(x[1])) r.set(x[1], x[2]); } },
  routes: [['GET /api/messages', (q, r) => r.set('Cache-Control', 'no-store').json(q.site.db.messages)], ['POST /api/messages', (q, r) => { const f = q.json() ?? {}; if (!String(f.text ?? '').trim()) return r.status(422).json({ error: 'the message is empty' }); const D = q.site.db; D.messages.push({ name: String(f.name ?? '').slice(0, 60), text: String(f.text).slice(0, 500), link: String(f.link ?? '').slice(0, 300) }); if (D.messages.length > 40) D.messages.splice(2, 1); return r.status(201).json({ ok: true }); }],
    ['GET /search', async (q, r) => { const w = q.query.get('q') ?? ''; const hits = q.site.db.messages.filter((m) => w && m.text.toLowerCase().includes(w.toLowerCase())).map((m) => `<li>${E(m.name)}: ${E(m.text)}</li>`).join('') || '<li>Nothing found</li>'; try { const S = await readServer(q.site.m, SEARCH, [['searchPage', w, hits]]); return r.html(String(S.get(0))); } catch (e) { r.status(500); return r.html(`<h1>500</h1><pre>${E(e.message)}</pre>`); } }]], ...o }));
