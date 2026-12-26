// Window manager: open, close, minimise, maximise, drag, resize, snap, focus and stacking.
import { h, clamp, anim, drag, small, EASE, calm } from './dom.js';
import { line, appIcon } from './icons.js';
import { play } from './sound.js';

const EDGES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];
export class WM {
  constructor(layer, { insets = () => ({ t: 0, r: 0, b: 0, l: 0 }), onChange = () => {}, menu } = {}) {
    this.layer = layer; this.insets = insets; this.onChange = onChange; this.menu = menu; this.wins = []; this.z = 10; this.cas = 0; this.active = null;
    this.ghost = h('div.snap-ghost'); layer.append(this.ghost);
    this.ro = new ResizeObserver(() => this.reflow()); this.ro.observe(layer);
  }
  area() { const i = this.insets(), r = this.layer.getBoundingClientRect(); return { x: i.l, y: i.t, w: r.width - i.l - i.r, h: r.height - i.t - i.b, ox: r.left, oy: r.top }; }
  open({ id, title, icon, w = 720, h: hh = 480, min = [320, 200], body, from, max = false, x, y, onClose, resizable = true }) {
    const A = this.area(); w = Math.min(w, A.w - 16); hh = Math.min(hh, A.h - 16);
    const k = this.cas++ % 6; const gut = A.w - w > 116 && !small() ? 100 : 0; x ??= A.x + gut + clamp((A.w - gut - w) / 2 + (k - 2) * 26, 8, Math.max(8, A.w - gut - w - 8)); y ??= A.y + clamp((A.h - hh) / 2 + (k - 2) * 22, 8, Math.max(8, A.h - hh - 8));
    const win = { id, title, icon, x, y, w, h: hh, min, state: 'normal', from, onClose };
    const name = h('span.win-t', {}, title);
    const btn = (n, l, f) => h('button.win-b.' + n, { type: 'button', ariaLabel: `${l} ${title}`, title: l, onClick: (e) => { e.stopPropagation(); f(); } }, line(n));
    const bar = h('header.win-bar', { onPointerdown: (e) => this.dragWin(win, e), onDblclick: (e) => { if (!e.target.closest('button') && resizable) this.toggleMax(win); }, onContextmenu: (e) => { e.preventDefault(); e.stopPropagation(); this.menu?.(e, this.winMenu(win, resizable)); } }, h('span.win-i', {}, appIcon(icon, 18)), name, h('span.win-bs', {}, btn('min', 'Minimise', () => this.minimise(win)), resizable && btn('max', 'Maximise', () => this.toggleMax(win)), btn('close', 'Close', () => this.close(win))));
    const el = h('section.win', { role: 'dialog', ariaLabel: title, tabIndex: -1, onPointerdown: () => this.focus(win, false) }, bar, h('div.win-body', {}, body), resizable && EDGES.map((d) => h('i.rz.' + d, { onPointerdown: (e) => this.resize(win, d, e) })));
    Object.assign(win, { el, bar, name, setTitle: (t) => { win.title = t; name.textContent = t; el.setAttribute('aria-label', t); this.onChange(); } });
    this.layer.append(el); this.wins.push(win); this.place(win); if (max || small()) { win.back = { x, y, w, h: hh }; this.setState(win, 'max'); }
    this.focus(win); play('open'); const r = el.getBoundingClientRect(); const f = from?.getBoundingClientRect?.(); const ox = f ? f.left + f.width / 2 - r.left : r.width / 2, oy = f ? f.top + f.height / 2 - r.top : r.height / 2; el.style.transformOrigin = `${ox}px ${oy}px`;
    anim(el, [{ opacity: 0, transform: `scale(${f ? 0.35 : 0.93})` }, { opacity: 1, offset: 0.55 }, { opacity: 1, transform: 'none' }], { duration: f ? 280 : 190 }).then(() => { el.style.transformOrigin = ''; }); this.onChange(); return win;
  }
  place(w) { Object.assign(w.el.style, { left: w.x + 'px', top: w.y + 'px', width: w.w + 'px', height: w.h + 'px' }); }
  glide(w, to) { // animate to new geometry
    const { el } = w; const a = { left: w.x + 'px', top: w.y + 'px', width: w.w + 'px', height: w.h + 'px' }; Object.assign(w, to); this.place(w); const b = { left: w.x + 'px', top: w.y + 'px', width: w.w + 'px', height: w.h + 'px' }; el.classList.add('moving'); return anim(el, [a, b], { duration: 210 }).then(() => { el.classList.remove('moving'); this.onChange(); });
  }
  rect(state) { const A = this.area(); if (state === 'max') return { x: A.x, y: A.y, w: A.w, h: A.h }; const hw = Math.floor(A.w / 2), hh = Math.floor(A.h / 2); const L = { left: [0, 0, hw, A.h], right: [hw, 0, A.w - hw, A.h], tl: [0, 0, hw, hh], tr: [hw, 0, A.w - hw, hh], bl: [0, hh, hw, A.h - hh], br: [hw, hh, A.w - hw, A.h - hh] }[state]; return { x: A.x + L[0], y: A.y + L[1], w: L[2], h: L[3] }; }
  setState(w, state, animate = false) { if (w.state === 'normal' && state !== 'normal') w.back = { x: w.x, y: w.y, w: w.w, h: w.h }; w.state = state; w.el.dataset.state = state; const b = w.el.querySelector('.win-b.max'); if (b) b.replaceChildren(line(state === 'max' ? 'restore' : 'max')); const to = state === 'normal' ? this.fit(w.back) : this.rect(state); if (animate) return this.glide(w, to); Object.assign(w, to); this.place(w); this.onChange(); return Promise.resolve(); }
  fit(r) { const A = this.area(); const w = Math.min(r.w, A.w), hh = Math.min(r.h, A.h); return { w, h: hh, x: clamp(r.x, A.x, A.x + Math.max(0, A.w - w)), y: clamp(r.y, A.y, A.y + Math.max(0, A.h - hh)) }; }
  toggleMax(w) { if (small()) return; play('tick'); this.setState(w, w.state === 'max' ? 'normal' : 'max', true); }
  snap(w, state) { play('tick'); this.setState(w, state, true); }
  dragWin(w, e) {
    if (e.target.closest('button') || small()) return; const A = this.area(); let x0 = w.x, y0 = w.y, zone = null; const gx = e.clientX - A.ox;
    drag(e, { threshold: 4, cursor: 'default', start: () => { w.el.classList.add('dragging'); if (w.state !== 'normal') { const b = w.back; const f = (gx - w.x) / w.w; x0 = gx - b.w * f; y0 = w.y; this.setState(w, 'normal'); w.x = x0; w.y = y0; this.place(w); } }, move: (dx, dy, ev) => {
      w.x = clamp(x0 + dx, A.x - w.w + 90, A.x + A.w - 90); w.y = clamp(y0 + dy, A.y, A.y + A.h - 36); w.el.style.left = w.x + 'px'; w.el.style.top = w.y + 'px';
      const px = ev.clientX - A.ox - A.x, py = ev.clientY - A.oy - A.y; const l = px < 18, r = px > A.w - 18, t = py < 8, c = 90; const z = l ? (py < c ? 'tl' : py > A.h - c ? 'bl' : 'left') : r ? (py < c ? 'tr' : py > A.h - c ? 'br' : 'right') : t ? 'max' : null; if (z !== zone) { zone = z; this.showGhost(z, w); }
    }, end: () => { w.el.classList.remove('dragging'); this.showGhost(null); if (zone) this.snap(w, zone); else this.onChange(); } });
  }
  showGhost(z, w) { const g = this.ghost; if (!z) { g.classList.remove('on'); return; } const r = this.rect(z); if (!g.classList.contains('on') && w) { g.style.transition = 'none'; Object.assign(g.style, { left: w.x + 'px', top: w.y + 'px', width: w.w + 'px', height: w.h + 'px' }); g.offsetWidth; g.style.transition = ''; } g.classList.add('on'); Object.assign(g.style, { left: r.x + 8 + 'px', top: r.y + 8 + 'px', width: r.w - 16 + 'px', height: r.h - 16 + 'px', zIndex: this.z }); }
  resize(w, d, e) {
    e.stopPropagation(); if (small()) return; this.focus(w); const A = this.area(); const o = { x: w.x, y: w.y, w: w.w, h: w.h }, [mw, mh] = w.min; drag(e, { threshold: 1, cursor: getComputedStyle(e.target).cursor, start: () => { w.el.classList.add('dragging'); w.state = 'normal'; w.el.dataset.state = 'normal'; }, move: (dx, dy) => { let { x, y, w: ww, h: hh } = o; if (d.includes('e')) ww = clamp(o.w + dx, mw, A.x + A.w - o.x); if (d.includes('s')) hh = clamp(o.h + dy, mh, A.y + A.h - o.y); if (d.includes('w')) { ww = clamp(o.w - dx, mw, o.x + o.w - A.x); x = o.x + o.w - ww; } if (d.includes('n')) { hh = clamp(o.h - dy, mh, o.y + o.h - A.y); y = o.y + o.h - hh; } Object.assign(w, { x, y, w: ww, h: hh }); this.place(w); }, end: () => { w.el.classList.remove('dragging'); this.onChange(); } });
  }
  focus(w, take = true) { if (!w) { this.active = null; for (const x of this.wins) x.el.classList.remove('on'); this.onChange(); return; } if (this.active !== w) { this.active = w; w.el.style.zIndex = ++this.z; for (const x of this.wins) x.el.classList.toggle('on', x === w); this.onChange(); } if (take && !w.el.contains(document.activeElement)) { const t = w.el.querySelector('[data-focus]'); (t ?? w.el).focus({ preventScroll: true }); } }
  minimise(w) {
    if (w.hidden) return; w.hidden = true; const t = this.slot?.(w.id)?.getBoundingClientRect(); const r = w.el.getBoundingClientRect(); play('close'); const k = t ? `translate(${t.left + t.width / 2 - (r.left + r.width / 2)}px, ${t.top + t.height / 2 - (r.top + r.height / 2)}px) scale(${Math.max(0.05, t.width / r.width)}, 0.06)` : 'translateY(60px) scale(.8)'; anim(w.el, [{ transform: 'none', opacity: 1 }, { transform: k, opacity: 0.1 }], { duration: 260, easing: 'cubic-bezier(.5,0,.75,.2)' }).then(() => { if (w.hidden) w.el.style.display = 'none'; }); if (this.active === w) { const n = this.wins.filter((x) => !x.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; this.active = null; this.focus(n ?? null); } this.onChange();
  }
  restore(w) { if (w.hidden) { w.hidden = false; w.el.style.display = ''; const t = this.slot?.(w.id)?.getBoundingClientRect(); const r = w.el.getBoundingClientRect(); play('open'); if (t) anim(w.el, [{ transform: `translate(${t.left + t.width / 2 - (r.left + r.width / 2)}px, ${t.top + t.height / 2 - (r.top + r.height / 2)}px) scale(${Math.max(0.05, t.width / r.width)}, .06)`, opacity: 0.1 }, { transform: 'none', opacity: 1 }], { duration: 260 }); } this.focus(w); }
  toggle(w) { if (w.hidden) this.restore(w); else if (this.active === w) this.minimise(w); else this.focus(w); }
  close(w) { if (w.closing) return; if (w.onClose?.() === false) return; w.closing = true; play('close'); this.wins = this.wins.filter((x) => x !== w); if (this.active === w) { this.active = null; const n = this.wins.filter((x) => !x.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; if (n) this.focus(n); } this.onChange(); w.el.style.pointerEvents = 'none'; anim(w.el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.92)' }], { duration: 140, easing: 'ease-in' }).then(() => w.el.remove()); }
  winMenu(w, rz) { return [{ label: w.state === 'max' ? 'Restore' : 'Maximise', off: !rz, run: () => this.toggleMax(w) }, { label: 'Minimise', run: () => this.minimise(w) }, null, { label: 'Snap left', off: !rz, run: () => this.snap(w, 'left') }, { label: 'Snap right', off: !rz, run: () => this.snap(w, 'right') }, null, { label: 'Close', run: () => this.close(w) }]; }
  reflow() { for (const w of this.wins) { if (small() && w.state === 'normal') { this.setState(w, 'max'); continue; } if (w.state !== 'normal') Object.assign(w, this.rect(w.state)); else Object.assign(w, this.fit(w)); this.place(w); } }
  destroy() { this.ro.disconnect(); for (const w of this.wins) w.onClose?.(true); this.wins = []; }
}
