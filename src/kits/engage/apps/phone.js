// Telephone: some things are too urgent for a mail.
import { h, clear } from '../../../ui/dom.js'; import { play } from '../../../ui/sound.js'; import { line } from '../../../ui/icons.js'; import { btn, rich } from '../ui.js';
export default {
  title: 'Telephone', w: 560, h: 620, min: [320, 360], desc: 'call contact phone',
  create(el, ctx) {
    const E = ctx.machine.eng; const body = h('div.eg-body'); let k = null, L = [];
    const contacts = () => { k = null; L = []; clear(body).append(h('h2', {}, 'Contacts'), h('div', {}, (E.conf.contacts ?? ['paige', 'mary', 'martin', 'helen']).map((id) => { const p = E.person(id); return h('div.eg-pr-l', {}, h('div', { style: { flex: 1, minWidth: 0 } }, h('b', {}, p.name), h('div.dim', { style: { fontSize: '12.5px' } }, `${p.role}, ${p.firm}`), h('div.dim', { style: { fontSize: '12.5px' } }, p.tel)), btn('Call', () => { k = E.call(id); L = []; hear(); play('open'); }, 'pri', { ariaLabel: 'Call ' + p.name })); }))); };
    const hear = () => { L.push([k.who, k.node.say]); draw(); }; const draw = () => { const p = E.person(k.who); clear(body).append(h('h2', {}, p.name), h('p.dim', {}, `${p.tel}. ${k.node.end ? 'The call is over.' : 'Connected.'}`), h('div.eg-ph-m', {}, L.map(([w, t]) => (w === 'me' ? h('p.me', {}, t) : h('p', {}, rich(t).flatMap((x) => [...x.childNodes])))))); if (k.node.end) body.append(h('div.eg-act', {}, btn('Back to the contacts', contacts, 'pri'), k.C && !k.node.ok ? btn('Call again', () => { k = E.call(k.who); L = []; hear(); }) : '')); else body.append(h('div.eg-ph-c', {}, k.node.choices.map((o, i) => h('button', { type: 'button', onClick: () => { L.push(['me', o.t]); E.choose(k, i); play(k.node.end && !k.node.ok ? 'bad' : 'tick'); hear(); } }, o.t)))); body.scrollTop = body.scrollHeight; };
    el.append(h('div.eg', {}, body)); contacts(); void line; return {};
  },
};
