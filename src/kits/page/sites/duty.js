// The duty roster: careless HTML that the browser repairs, and a list that only exists after the script has run.
import { CSS } from '../../web/sites/look.js'; import { add } from './index.js';
const PAGE = `<!DOCTYPE html>
<html lang="en">
<title>Duty roster</title>
<link rel="stylesheet" href="/style.css">
<header class="site"><b>Duty roster</b><nav><a href="/">Today</a></nav></header>
<main>
<div id="banner" class="bad"><b>Storm warning</b> Everybody off the quay from 16:00. <button id="close" type="button">Later</button></div>
<h1 id="day">Wednesday</h1>
<p>Look for a colleague: <input id="q" value="Quay 1"></p>
<ul id="list">
<li>Loading
</ul>
<p id="handover" hidden>Handover: the key of crane 3 is in the blue box.
<table id="phones">
<tr><th>Desk<th>Call
<tr><td>Gate<td>114
<tr><td>Crane<td>120
</table>
<div id="tools"><span class="left"><button id="swap" type="button">Swap</button></span></div>
</main>
<script src="/js/duty.js"></script>
`;
const JS = `const people = [
  { name: 'Paige Riley', from: '06:00', late: false, phone: '118' },
  { name: 'Martin Olson', from: '06:00', late: true, phone: '131' },
  { name: 'Lily Bright', from: '09:00', late: false, phone: '126' },
  { name: 'Tyler', from: '14:00', late: false, phone: '114' },
  { name: 'Owen', from: '14:00', late: true, phone: '140' },
  { name: 'Mary Oakley', from: '22:00', late: true, phone: '102' },
];
const list = document.querySelector('#list');
list.textContent = '';
for (const p of people) {
  const li = document.createElement('li');
  li.textContent = p.from + '  ' + p.name;
  li.className = p.late ? 'person late' : 'person';
  li.dataset.phone = p.phone;
  list.append(li);
}
document.querySelector('#swap').addEventListener('click', () => {
  list.prepend(list.lastElementChild);
});
`;
add('duty', () => ({ name: 'duty', title: 'Duty roster', hosts: ['duty.harbourline.lab'], ip: '10.20.4.64', tls: { cn: 'duty.harbourline.lab', o: 'Harbourline Logistics', c: 'GB' }, files: { '/': { type: 'text/html; charset=utf-8', body: PAGE }, '/style.css': { body: CSS, cache: 'public, max-age=3600' }, '/js/duty.js': JS } }));
