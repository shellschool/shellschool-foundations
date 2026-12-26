// Incident report: the learner writes down what they found and gets feedback on every field.
import { h, clear, anim } from '../ui/dom.js';
import { line } from '../ui/icons.js';
import { play } from '../ui/sound.js';
export default {
  title: 'Incident Report', w: 560, h: 560, min: [340, 320], desc: 'findings form',
  create(el, ctx) {
    const R = ctx.lab.report; const S = ctx.state; const F = R.fields.map((f) => { const i = f.options ? h('select', { ariaLabel: f.label }, h('option', { value: '' }, 'Choose…'), f.options.map((o) => h('option', { value: o }, o))) : h('input', { type: 'text', spellcheck: false, placeholder: f.placeholder ?? '', ariaLabel: f.label }); const fb = h('small.r-f'); return { f, i, fb, row: h('label.r-r', {}, h('b', {}, f.label), f.help && h('span.dim', {}, f.help), i, fb) }; });
    const res = h('div.r-res', { role: 'status' }); const norm = (x) => x.trim().toLowerCase().replace(/\s+/g, ' ');
    const submit = (e) => { e.preventDefault(); let ok = 0; for (const { f, i, fb } of F) { const v = norm(i.value); const good = f.accept.some((a) => (/^\/.*\/$/.test(a) ? new RegExp(a.slice(1, -1), 'i').test(v) : norm(a) === v)); i.classList.toggle('good', good); i.classList.toggle('bad', !good); clear(fb).append(good ? '' : v ? f.wrong ?? 'That does not match the evidence.' : 'Still empty.'); if (good) ok++; } clear(res); if (ok === F.length) { play('good'); res.append(h('div.r-ok', {}, line('check', 22), h('div', {}, h('b', {}, 'Report accepted'), h('p', {}, R.success), R.flag && h('code.flag', {}, R.flag)))); anim(res, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220 }); S?.set('report.ok'); } else { play('bad'); res.append(h('p.r-no', {}, `${ok} of ${F.length} correct. Check the fields marked below against the evidence.`)); el.querySelector('.bad')?.focus(); } };
    el.append(h('form.report', { onSubmit: submit }, h('h2', {}, R.title), h('p.dim', {}, R.intro), res, F.map((x) => x.row), h('button.btn.pri', { type: 'submit' }, 'Submit report')));
  },
};
