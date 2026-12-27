// Small shared parts of the windows of this kit.
import { h, clear } from '../../ui/dom.js'; import { line } from '../../ui/icons.js';
export { h, s, clear, clamp, drag, small } from '../../ui/dom.js'; export { line } from '../../ui/icons.js'; export { play } from '../../ui/sound.js';
export const btn = (t, on, c = '', o = {}) => h('button.btn.sm', { type: 'button', class: c, onClick: on, ...o }, t);
export const pick = (label, L, v, on, o = {}) => { const x = h('select.sd-i', { ariaLabel: label, onChange: () => on(x.value), ...o }, L.map((y) => { const [k, t] = Array.isArray(y) ? y : [y, y]; return h('option', { value: k }, t); })); x.value = v ?? ''; return x; };
export const input = (label, v, on, o = {}) => { const { area, ...p } = o; const x = h(area ? 'textarea.sd-i' : 'input.sd-i', { ariaLabel: label, ...(area ? { rows: 3 } : { type: 'text' }), spellcheck: false, autocomplete: 'off', ...p, onInput: () => on(x.value) }); x.value = v ?? ''; return x; };
export const tick = (label, v, on) => { const x = h('input', { type: 'checkbox', onChange: () => on(x.checked) }); x.checked = !!v; return h('label.sd-tick', {}, x, h('span', {}, label)); };
export const field = (t, ...k) => h('div.sd-f', {}, h('b', {}, t), ...k);
export const say = (r) => (r?.text ? h('p.sd-say', { class: r.ok ? 'ok' : 'no', role: 'status' }, r.text) : null);
export const chip = (t, c = '') => h('span.sd-chip', { class: c }, t);
export function bits(t) { return String(t).split(/(`[^`]+`|\*\*[^*]+\*\*)/).filter(Boolean).map((x) => (x[0] === '`' && x.length > 2 ? h('code', {}, x.slice(1, -1)) : x.startsWith('**') && x.length > 4 ? h('b', {}, x.slice(2, -2)) : x)); }
export function rich(t) { const out = []; let ul = null; for (const p of String(t ?? '').split('\n')) { if (/^- /.test(p)) { if (!ul) out.push((ul = h('ul.sd-ul'))); ul.append(h('li', {}, bits(p.slice(2)))); continue; } ul = null; if (p.trim()) out.push(h('p', {}, bits(p))); } return out; }
export const tabs = (L, v, on) => h('div.apptabs', { role: 'tablist' }, L.map(([k, t]) => h('button', { type: 'button', role: 'tab', class: v === k ? 'on' : '', ariaSelected: String(v === k), onClick: () => on(k) }, t)));
// Replaces the content, and keeps the focus, the cursor and the scroll position
export function paint(el, ...kids) { const a = document.activeElement, inn = el.contains(a), k = inn ? a.getAttribute('aria-label') ?? a.textContent : null, sel = inn && a.matches('input[type=text],textarea') ? [a.selectionStart, a.selectionEnd] : null, sc = [...el.querySelectorAll('[data-sc]')].map((x) => [x.dataset.sc, x.scrollTop, x.scrollLeft]), top = el.scrollTop; clear(el).append(...kids.flat(4).filter((x) => x != null && x !== false && x !== '')); el.scrollTop = top; for (const [n, t, l] of sc) { const x = el.querySelector(`[data-sc="${n}"]`); if (x) { x.scrollTop = t; x.scrollLeft = l; } } if (k) { const x = [...el.querySelectorAll('button,select,input,textarea,[tabindex="0"]')].find((y) => (y.getAttribute('aria-label') ?? y.textContent) === k); if (x) { x.focus({ preventScroll: true }); if (sel) try { x.setSelectionRange(...sel); } catch { /* not a text field */ } } } return el; }
void line;
