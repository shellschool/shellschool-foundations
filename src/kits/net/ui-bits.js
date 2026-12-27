// Shared by the windows of this kit: pictures of the devices, colours of the protocols, and the view of one frame, layer by layer.
import { h, s, clear } from '../../ui/dom.js'; import { dissect } from './dissect.js'; import { hex } from './bytes.js';
export const COL = { ARP: 'arp', ICMP: 'icmp', TCP: 'tcp', HTTP: 'http', UDP: 'udp', DNS: 'dns', DHCP: 'dhcp', ICMPv6: 'icmp6' }; export const tone = (p) => 'np-' + (COL[p] ?? 'other');
export const badge = (p) => h('span.np', { class: tone(p) }, p);
const R = (x, y, w, H, c, o) => s('rect', { x, y, width: w, height: H, class: c, ...o }), P = (d, c, o) => s('path', { d, class: c, ...o }), C = (cx, cy, r, c) => s('circle', { cx, cy, r, class: c });
// Every device is drawn around 0,0 and is about 60 wide and 48 high. da: outline, db: body, dc: screen or dark part, dd: a light, de: accent
const ART = {
  pc: () => [R(-25, -22, 50, 33, 'db', { rx: 4 }), R(-21, -18, 42, 25, 'dc', { rx: 2 }), P('M-15 -11l5 4.500-5 4.500M-6 -2h8', 'dt'), P('M-5 11h10l2 8h-14z', 'db'), P('M-13 20h26', 'da')],
  laptop: () => [R(-22, -19, 44, 29, 'db', { rx: 3 }), R(-18, -15, 36, 21, 'dc', { rx: 2 }), P('M-12 -9l5 4.500-5 4.500M-3 0h8', 'dt'), P('M-30 12h60l-4 7h-52z', 'db'), P('M-7 12h14v2h-14z', 'dc')],
  server: () => [R(-18, -25, 36, 48, 'db', { rx: 4 }), ...[-19, -5, 9].flatMap((y) => [R(-13, y, 26, 10, 'dc', { rx: 2 }), C(8, y + 5, 1.8, 'dd'), P(`M-9 ${y + 5}h9`, 'dl')])],
  printer: () => [R(-14, -22, 28, 16, 'dp', { rx: 1.500 }), R(-26, -8, 52, 21, 'db', { rx: 4 }), R(-15, 4, 30, 17, 'dp', { rx: 1.500 }), P('M-9 10h18M-9 15h12', 'dg'), C(19, -2, 1.8, 'dd')],
  camera: () => [R(-23, -14, 36, 24, 'db', { rx: 5 }), C(-6, -2, 8.500, 'dc'), C(-6, -2, 3.500, 'dl2'), P('M13 -6l11-6v20l-11-6z', 'db'), P('M-5 10v9M-13 20h16', 'da'), C(8, -9, 1.8, 'dd')],
  phone: () => [R(-13, -24, 26, 47, 'db', { rx: 5 }), R(-10, -18, 20, 33, 'dc', { rx: 1.500 }), C(0, 19, 1.800, 'dl2')],
  switch: (n) => [R(-37, -15, 74, 29, 'db', { rx: 5 }), P('M-30 -8h13', 'de'), ...ports(n, 8, 8)], hub: (n) => [R(-29, -13, 58, 26, 'db', { rx: 5 }), P('M-22 -7h9M-9 -7h3', 'dl'), ...ports(n, 5, 10)],
  router: () => [P('M-30 -8v14c0 6 13 11 30 11s30-5 30-11v-14z', 'db'), s('ellipse', { cx: 0, cy: -8, rx: 30, ry: 12, class: 'db2' }), P('M-20 -8h11m0 0l-4-3m4 3l-4 3M20 -8h-11m0 0l4-3m-4 3l4 3M0 -11v-6m0 0l-4 3m4-3l4 3M0 -5v6m0 0l-4-3m4 3l4-3', 'dr')],
  firewall: () => [R(-25, -21, 50, 42, 'dw', { rx: 3 }), P('M-25 -10.500h50M-25 0h50M-25 10.500h50M-9 -21v10.500M9 -21v10.500M-17 -10.500v10.500M0 -10.500v10.500M17 -10.500v10.500M-9 0v10.500M9 0v10.500M-17 10.500v10.500M0 10.500v10.500M17 10.500v10.500', 'dw2')],
  ap: () => [s('ellipse', { cx: 0, cy: 8, rx: 27, ry: 10, class: 'db' }), s('ellipse', { cx: 0, cy: 5, rx: 27, ry: 9, class: 'db2' }), C(0, 5, 2.200, 'dd'), P('M-9 -7a13 13 0 0 1 18 0M-16 -14a23 23 0 0 1 32 0M-4 -1a6 6 0 0 1 8 0', 'de')],
  internet: () => [P('M-24 17a13 13 0 0 1-2-25.500 17 17 0 0 1 31-8 13 13 0 0 1 17 11 11.500 11.500 0 0 1 3 22.500z', 'dcl'), s('circle', { cx: 0, cy: 3, r: 9, class: 'dcg' }), P('M-9 3h18M0 -6c5 5 5 13 0 18c-5-5-5-13 0-18', 'dcg')],
};
function ports(n, most, w) { const L = n ? [...n.ifs.values()].filter((i) => !i.sta).slice(0, most) : Array.from({ length: most }, () => null); const x0 = -(L.length * w) / 2; return L.map((i, k) => R(x0 + k * w + 1, 0, w - 2, 8, 'dport', { rx: 1, 'data-s': !i ? '' : i.errdis ? 'bad' : i.link?.up ? (i.stp === 'blocking' ? 'wait' : 'up') : i.link || !i.up ? 'bad' : '' })); }
export const art = (type, node) => s('g', { class: 'dev-art dev-' + type }, ...(ART[type] ?? ART.pc)(node));
export const picture = (type, size = 40) => s('svg', { viewBox: '-38 -28 76 54', width: size, height: size * 0.71, 'aria-hidden': 'true', class: 'nd-svg' }, art(type));

const LN = { eth: 'Ethernet', vlan: 'VLAN tag', arp: 'ARP', ip: 'IPv4', ip6: 'IPv6', icmp: 'ICMP', icmp6: 'ICMPv6', tcp: 'TCP', udp: 'UDP', dns: 'DNS', dhcp: 'DHCP', data: 'Data', pad: 'Padding', inner: 'Inner packet' }; export { LN };
export const OSI = ['', 'Physical', 'Data link', 'Network', 'Transport', 'Session', 'Presentation', 'Application'];
// The layers of one frame. opt: open (Set of layer ids, kept by the caller), pick(layerId, field, layer) when something is opened or clicked, osi: show the number of the OSI layer
export function layers(bytes, { open = new Set(), pick, osi = false } = {}) {
  const D = dissect(bytes); const box = h('div.ly');
  const draw = (focus) => {
    clear(box).append(...D.layers.map((l, n) => {
      const id = l.id + (D.layers.findIndex((x) => x.id === l.id) === n ? '' : n), on = open.has(id);
      const hd = h('button.ly-h', { type: 'button', ariaExpanded: String(on), 'data-l': id, onClick: () => { if (on) open.delete(id); else { open.add(id); pick?.(l.id, null, l); } draw(id); } }, h('i.ly-t'), h('b', {}, l.name), osi && l.osi ? h('small.ly-o', { title: `Layer ${l.osi} of the OSI model: ${OSI[l.osi]}` }, `Layer ${l.osi}`) : '', h('span', {}, l.sum));
      return h('div.ly-l', { class: 'ly-' + l.id + (on ? ' on' : '') }, hd, on && h('div.ly-f', {}, l.fields.map((f) => h('button.ly-r', { type: 'button', 'data-f': `${l.id}.${f.k}`, onClick: (e) => { const was = e.currentTarget.classList.contains('on'); box.querySelectorAll('.ly-r.on').forEach((x) => x.classList.remove('on')); if (!was) e.currentTarget.classList.add('on'); pick?.(l.id, was ? null : f, l); } }, h('span', {}, f.name), h('code', {}, f.v), h('small', {}, f.why)))));
    })); if (focus) box.querySelector(`[data-l="${focus}"]`)?.focus({ preventScroll: true });
  };
  draw(); return { el: box, D, draw };
}
// The bytes in rows, with a mark on a part of them
export function bytesView(b, { per = 16 } = {}) {
  const el = h('div.bv', { role: 'img', ariaLabel: `${b.length} bytes` }); const cells = [], chars = [];
  for (let i = 0; i < b.length; i += per) { const hs = h('span.bv-h'), cs = h('span.bv-c'); for (let k = i; k < i + per; k++) { if (k < b.length) { const a = h('i', {}, hex(b.subarray(k, k + 1))), c = h('i', {}, b[k] >= 32 && b[k] < 127 ? String.fromCharCode(b[k]) : '.'); cells.push(a); chars.push(c); hs.append(a); cs.append(c); } else hs.append(h('i', {}, '  ')); } el.append(h('div', {}, h('small', {}, i.toString(16).padStart(4, '0')), hs, cs)); }
  return { el, mark: (off, len, soft) => { cells.forEach((c, i) => { const on = off != null && i >= off && i < off + len; c.className = chars[i].className = on ? (soft ? 'soft' : 'on') : ''; }); if (off != null) cells[off]?.scrollIntoView({ block: 'nearest' }); }, paint: (L) => L.forEach((l) => { for (let i = l.off; i < l.off + l.len && i < cells.length; i++) cells[i].dataset.l = l.id; }) };
}
export const secs = (us) => (us / 1e6).toFixed(6); export const ms = (us) => (us < 1e3 ? `${Math.round(us)} µs` : us < 1e5 ? `${(us / 1e3).toFixed(2)} ms` : `${(us / 1e3).toFixed(0)} ms`);
export const field = (label, value, set, o = {}) => { // an input that is applied with Enter or when it loses the focus. set returns a text when the value is wrong
  const er = h('small.nf-e', { role: 'alert' }); const i = h('input', { value: value ?? '', spellcheck: false, autocapitalize: 'off', autocomplete: 'off', placeholder: o.ph ?? '', ariaLabel: o.aria ?? label, disabled: !!o.off, 'data-k': o.k ?? label }); const go = () => { const v = i.value.trim(); if (v === (value ?? '')) { er.textContent = ''; i.classList.remove('bad'); return; } const e = set(v); er.textContent = e || ''; i.classList.toggle('bad', !!e); if (!e) value = v; }; i.addEventListener('change', go); i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { go(); i.blur(); } }); return h('label.nf', {}, h('span', {}, label), i, er);
};
// The dock of the Linux desktop lies over the windows. On a small screen it would hide the bar at the bottom of a tall window, so the window becomes a little shorter
export const aboveDock = (ctx) => (w) => { const bar = document.querySelector('.linux .bar'); if (!bar || !w || w.state !== 'normal' || innerWidth < 900) return; const { wm } = ctx.desk, A = wm.area(), lim = bar.getBoundingClientRect().top - A.oy - 6; if (w.y + w.h <= lim) return; w.y = Math.max(A.y + 6, lim - w.h); w.h = Math.min(w.h, lim - w.y); wm.place(w); };
