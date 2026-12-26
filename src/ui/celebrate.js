// Full-screen celebration, drawn on a canvas that never blocks clicks. Small burst for a task, a big one for a finished lab.
import { h, anim, calm } from './dom.js';
const COL = ['#34e27a', '#4fc3f7', '#ffc14d', '#ff86b0', '#b79bff', '#ffffff'], GLYPH = ['>_', '{ }', '$', '#', '01', '&&', '|', '~'];
let cv = null, cx = null, P = [], raf = 0, last = 0, W = 0, H = 0;
const R = (a, b) => a + Math.random() * (b - a);
function burst(x, y, n, dir, spread, pow) { for (let i = 0; i < n; i++) { const a = dir + R(-spread, spread), v = pow * R(0.45, 1); const k = Math.random(); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: R(0, 6.28), vr: R(-9, 9), s: R(6, 12), c: COL[Math.floor(Math.random() * COL.length)], k: k < 0.6 ? 0 : k < 0.8 ? 1 : 2, g: GLYPH[Math.floor(Math.random() * GLYPH.length)], t: 0, life: R(1.5, 2.6) }); } }
function size() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); }
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now; cx.clearRect(0, 0, W, H);
  for (const p of P) { p.t += dt; p.vy += 980 * dt; const drag = 1 - 1.5 * dt; p.vx *= drag; p.vy *= drag; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; const a = Math.min(1, (p.life - p.t) * 2.2); if (a <= 0) continue; cx.save(); cx.globalAlpha = a; cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; if (p.k === 0) cx.fillRect(-p.s / 2, -p.s * 0.3, p.s, p.s * 0.6 * Math.abs(Math.cos(p.t * 7 + p.s)) + 1); else if (p.k === 1) { cx.beginPath(); cx.arc(0, 0, p.s * 0.36, 0, 6.3); cx.fill(); } else { cx.rotate(-p.r * 0.75); cx.font = `700 ${p.s * 1.7}px "JetBrains Mono",monospace`; cx.fillText(p.g, -p.s, p.s * 0.5); } cx.restore(); }
  P = P.filter((p) => p.t < p.life && p.y < H + 60); if (P.length) raf = requestAnimationFrame(frame); else { raf = 0; cv.remove(); cv = null; removeEventListener('resize', size); }
}
const WORDS = ['Correct!', 'Nice work!', 'That is it!', 'Got it!', 'Well done!', 'Exactly!']; let w = 0;
let late = [];
export function calmDown() { late.forEach(clearTimeout); late = []; P = []; document.querySelector('.cheer')?.remove(); }
export function celebrate(big = false, sub = '') {
  if (!calm()) {
    if (!cv) { cv = h('canvas.party', { ariaHidden: 'true' }); document.body.append(cv); cx = cv.getContext('2d'); size(); addEventListener('resize', size); }
    const f = Math.max(0.75, Math.min(1.35, Math.hypot(innerWidth, innerHeight) / 1300)); const go = (n) => { if (!cv) return; burst(-10, H * 0.92, n, -1.05, 0.38, 1500 * f); burst(W + 10, H * 0.92, n, -2.09, 0.38, 1500 * f); burst(W / 2, H * 0.42, n * 0.6, -1.57, 3.14, 620 * f); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    go(big ? 90 : 48); if (big) for (const t of [450, 950]) late.push(setTimeout(() => { if (!cv) { cv = h('canvas.party', { ariaHidden: 'true' }); document.body.append(cv); cx = cv.getContext('2d'); size(); addEventListener('resize', size); } go(70); }, t));
  }
  document.querySelector('.cheer')?.remove(); const m = h('div.cheer', { class: big ? 'big' : '', ariaHidden: 'true' }, h('b', {}, big ? 'Lab complete!' : WORDS[w++ % WORDS.length]), sub && h('span', {}, sub)); document.body.append(m); const T = big ? 2600 : 1150;
  anim(m, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.08)', offset: 0.16 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.26 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.8 }, { opacity: 0, transform: 'translate(-50%,-62%) scale(.96)' }], { duration: T, easing: 'ease-out' }).then(() => (calm() ? setTimeout(() => m.remove(), 900) : m.remove()));
}
