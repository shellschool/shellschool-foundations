// Small shared parts of the windows of the security office.
import { h, clear, anim } from '../../ui/dom.js'; import { line } from '../../ui/icons.js';
export { h, clear, s, anim, clamp, calm } from '../../ui/dom.js'; export { line } from '../../ui/icons.js'; export { play } from '../../ui/sound.js';
export const btn = (t, on, c = '', o = {}) => h('button.btn.sm', { type: 'button', class: c, onClick: on, ...o }, t);
export const pick = (label, L, v, on, o = {}) => { const s = h('select.rk-i', { ariaLabel: label, onChange: () => on(s.value), ...o }, L.map((x) => { const [k, t] = Array.isArray(x) ? x : [x, x]; return h('option', { value: k }, t); })); s.value = v ?? ''; return s; };
export const say = (r) => (r?.text ? h('p.rk-say', { class: r.ok ? 'ok' : 'no', role: 'status' }, r.text) : null);
export const seg = (label, L, v, on) => h('div.seg.wrap', { role: 'group', ariaLabel: label }, L.map((x) => { const [k, t] = Array.isArray(x) ? x : [x, x]; return h('button', { type: 'button', class: String(v) === String(k) ? 'on' : '', ariaPressed: String(String(v) === String(k)), onClick: () => on(k) }, t); }));
// Text of a lab file: paragraphs, "- " lists, `code`, **bold**. Never HTML.
export function rich(t, extra) { const out = []; let ul = null; for (const p of String(t ?? '').split('\n')) { if (/^- /.test(p)) { if (!ul) out.push((ul = h('ul.rk-ul'))); ul.append(h('li', {}, bits(p.slice(2), extra))); continue; } ul = null; if (p.trim()) out.push(h('p', {}, bits(p, extra))); } return out; }
export function bits(t, extra) { return String(t).split(/(\[[^\]]+\]\([^)\s]+\)|`[^`]+`|\*\*[^*]+\*\*)/).filter(Boolean).map((x) => { let m; if ((m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(x))) return extra?.link ? extra.link(m[1], m[2]) : m[1]; if (x[0] === '`' && x.length > 2) return h('code', {}, x.slice(1, -1)); if (x.startsWith('**') && x.length > 4) return h('b', {}, x.slice(2, -2)); return x; }); }
// A window with a list and a detail. In a narrow window only one of them is visible, with a way back.
export function split(cls = '') { const list = h('div.rk-list', { tabIndex: -1 }), det = h('div.rk-det'), back = h('button.btn.sm.ghost.rk-back', { type: 'button', onClick: () => show(false) }, line('back', 15), 'Back to the list'); const el = h('div.rk-split', { class: cls }, list, h('div.rk-dw', {}, back, det)); const show = (on) => { el.classList.toggle('show-d', on); }; return { el, list, det, show }; }
// Arrow keys move in a list of buttons
export function keys(el) { el.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d || !e.target.matches('button')) return; const B = [...el.querySelectorAll('button')], n = B[B.indexOf(e.target) + d]; if (n) { n.focus(); n.click(); e.preventDefault(); } }); return el; }
// Redraws the window after every change, at most once per frame. Returns what an app gives back to the desktop.
export function live(ctx, draw, more = {}) { const off = ctx.machine.biz.on(() => draw()); draw(); return { close: off, dispose: off, ...more }; }
// Replaces the content and keeps the focus on the same control
export function paint(el, ...kids) { const a = document.activeElement, k = el.contains(a) ? a.getAttribute('aria-label') ?? a.textContent : null, sc = el.scrollTop; clear(el).append(...kids.flat(3).filter((x) => x != null && x !== false)); el.scrollTop = sc; if (k) [...el.querySelectorAll('button,select,input')].find((x) => (x.getAttribute('aria-label') ?? x.textContent) === k)?.focus({ preventScroll: true }); return el; }
export const pop = (el) => { anim(el, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 170 }); return el; };
