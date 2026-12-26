// Tiny DOM helpers.
const NS = 'http://www.w3.org/2000/svg';
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'); const el = document.createElement(name || 'div'); if (cls.length) el.className = cls.join(' ');
  return fill(el, props, kids);
}
export function s(tag, props, ...kids) { return fill(document.createElementNS(NS, tag), props, kids); }
function fill(el, props, kids) {
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' && typeof v === 'object') for (const [a, b] of Object.entries(v)) a.startsWith('--') ? el.style.setProperty(a, b) : (el.style[a] = b);
    else if (k === 'html') el.innerHTML = v; else if (k === 'class') el.setAttribute('class', [el.getAttribute('class'), v].filter(Boolean).join(' '));
    else if (k in el && !(el instanceof SVGElement) && !['list', 'form'].includes(k)) el[k] = v; else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids); return el;
}
export function add(el, kids) { for (const k of [kids].flat(Infinity)) if (k != null && k !== false) el.append(k instanceof Node ? k : String(k)); return el; }
export const clear = (el) => { el.replaceChildren(); return el; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const EASE = 'cubic-bezier(.2,.85,.25,1)';
export function anim(el, frames, o) { if (!el.animate) return Promise.resolve(); const a = el.animate(frames, { duration: calm() ? 1 : o.duration ?? 200, easing: o.easing ?? EASE, fill: o.fill ?? 'none', delay: calm() ? 0 : o.delay ?? 0 }); return a.finished.catch(() => {}); }
export const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const small = () => innerWidth < 900;
// Drag helper: calls move(dx, dy, ev) and end(ev, moved). Works for mouse, pen and touch.
export function drag(ev, { move, end, start, threshold = 3, cursor }) {
  if (ev.button) return; const x0 = ev.clientX, y0 = ev.clientY; let on = false; const id = ev.pointerId; const shield = h('div.shield', { style: { cursor: cursor ?? 'grabbing' } });
  const mv = (e) => { if (e.pointerId !== id) return; const dx = e.clientX - x0, dy = e.clientY - y0; if (!on) { if (Math.hypot(dx, dy) < threshold) return; on = true; document.body.append(shield); start?.(e); } e.preventDefault(); move(dx, dy, e); };
  const up = (e) => { if (e.pointerId !== id) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); shield.remove(); end?.(e, on); };
  addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
