// The signal desk: a page full of event listeners. It also sends drafts to the server while people type.
import { CSS } from '../../web/sites/look.js'; import { add } from './index.js';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Signal desk</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <header class="site"><b>Signal desk</b><nav><a href="/">Signals</a></nav></header>
  <main>
    <h1>Signals of today</h1>
    <ul id="signals">
      <li data-id="1">Northern Lark asks for a pilot <button class="done" type="button">Done</button></li>
      <li data-id="2">Grey Heron is late <button class="done" type="button">Done</button></li>
      <li data-id="3">Fog at the outer mole <button class="done" type="button">Done</button></li>
    </ul>
    <p>Open signals: <b id="open">3</b></p>
    <p><button id="horn" type="button" onclick="blow(2)">Horn</button> <span id="sound"></span></p>
    <form id="send" class="box" action="/signal" method="post">
      <label>Message to all ships <input id="msg" name="msg" autocomplete="off"></label>
      <label>Your email <input id="mail" name="mail" type="email"></label>
      <label>Your email again <input id="mail2" name="mail2" type="email"></label>
      <button type="submit">Send signal</button>
      <p id="answer"></p>
    </form>
    <div id="service" class="note" hidden>Service panel. Mast light: <b>white 3</b></div>
  </main>
  <script src="/js/signal.js"></script>
  <script src="/js/drafts.js"></script>
</body>
</html>
`;
const JS = `const $id = (id) => document.getElementById(id);

// one listener on the list hears the clicks of every button in it
$id('signals').addEventListener('click', (event) => {
  if (!event.target.matches('.done')) return;
  event.target.closest('li').remove();
  $id('open').textContent = document.querySelectorAll('#signals li').length;
});

function blow(times) {
  $id('sound').textContent = 'HOOO '.repeat(times);
}

// the form does not leave the page: the script sends it
$id('send').addEventListener('submit', async (event) => {
  event.preventDefault();
  if ($id('msg').value.trim() === '') {
    $id('answer').textContent = 'Write a message first';
    return;
  }
  const answer = await fetch('/api/signals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ msg: $id('msg').value }),
  });
  $id('answer').textContent = answer.ok ? 'Sent to 3 ships' : 'The mast does not answer';
});

$id('mail2').addEventListener('paste', (event) => {
  event.preventDefault();
});

document.addEventListener('keydown', (event) => {
  if (event.altKey && event.key === 'm') {
    $id('service').hidden = !$id('service').hidden;
  }
});
`;
const DRAFT = `// keeps what people type, so that nothing gets lost
let timer = 0;
document.getElementById('msg').addEventListener('input', (event) => {
  clearTimeout(timer);
  const text = event.target.value;
  timer = setTimeout(() => {
    navigator.sendBeacon('/drafts/keep', text);
  }, 400);
});
`;
add('signal', () => ({ name: 'signal', title: 'Signal desk', hosts: ['signal.harbourline.lab'], ip: '10.20.4.66', tls: { cn: 'signal.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, db: { drafts: [], sent: [] }, files: { '/': { type: 'text/html; charset=utf-8', body: PAGE }, '/style.css': { body: CSS, cache: 'public, max-age=3600' }, '/js/signal.js': JS, '/js/drafts.js': DRAFT },
  routes: [['POST /drafts/keep', (q, r) => { q.site.db.drafts.push(q.text); r.status(204).none(); }], ['POST /api/signals', (q, r) => { q.site.db.sent.push(q.json()?.msg ?? ''); r.status(201).json({ ok: true, ships: 3 }); }], ['POST /signal', (q, r) => r.redirect('/', 303)]] }));
