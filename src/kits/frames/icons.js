// Icons of the frameworks kit. Original drawings.
const W = '#fff', L = (d, c = W, w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, R = (x, y, w, h, f, r = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
export default {
  atlas: ['#e08a3c', '#8a3f12', R(11, 9, 26, 30, W, 3) + R(11, 9, 6, 30, '#ffd9b0', 2) + L('M22 17h10M22 23h10M22 29h6', '#8a3f12', 2.4)],
  shield: ['#3fa58a', '#114b3d', `<path d="M24 8l13 5v10c0 9-6 14-13 17-7-3-13-8-13-17V13z" fill="${W}"/>` + L('M18 24l4.500 4.500L31 19', '#114b3d', 3.2)],
  chart: ['#5b7fe0', '#26348f', [0, 1, 2, 3].flatMap((x) => [0, 1, 2, 3].map((y) => R(10 + x * 7.2, 10 + y * 7.2, 6, 6, ['#fff', '#8ec843', '#ffe766', '#ff6666', '#fff'][(x * 3 + y * 2) % 5]))).join('')],
  lanes: ['#7d6be0', '#3a2a94', R(9, 10, 9, 28, W, 2) + R(20, 10, 9, 20, '#d9d2ff', 2) + R(31, 10, 9, 24, W, 2)],
  mapper: ['#d8697f', '#7e1f36', R(9, 11, 13, 8, W, 2) + R(9, 29, 13, 8, W, 2) + L('M24 15h6l4 9-4 9h-6', '#ffd34d', 2.8) + `<circle cx="37" cy="24" r="4" fill="#ffd34d"/>`],
  bench: ['#4d92a8', '#184453', L('M13 35V14M13 14h22l-5 6 5 6H13', W, 3) + `<circle cx="34" cy="34" r="4" fill="#ff8a6b"/>`],
  pain: ['#c98f2e', '#6d420a', `<path d="M24 8l5 9H19z" fill="#ff6a55"/><path d="M18 19h12l4.500 8h-21z" fill="#ffd34d"/><path d="M12.500 29h23L41 39H7z" fill="${W}"/>`],
  diamond: ['#4a86d6', '#173c7c', `<path d="M24 8l15 16-15 16L9 24z" fill="${W}"/>` + L('M24 8v32M9 24h30', '#173c7c', 2.2) + `<circle cx="24" cy="24" r="4" fill="#ffd34d"/>`],
  csf: ['#5f9e4a', '#234d17', `<circle cx="24" cy="24" r="15" fill="none" stroke="${W}" stroke-width="6" stroke-dasharray="16 2.850"/><circle cx="24" cy="24" r="6.500" fill="#ffd34d"/>`],
  roles: ['#8b6fb8', '#3f2866', `<circle cx="17" cy="17" r="5" fill="${W}"/><path d="M8 33c0-6 4-9 9-9s9 3 9 9z" fill="${W}"/>` + L('M30 16h9M30 23h9M30 30h6', '#ffd34d', 3)],
  talk: ['#45a3b8', '#15505f', `<path d="M9 13a3 3 0 0 1 3-3h17a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H18l-6 5v-5a3 3 0 0 1-3-3z" fill="${W}"/><path d="M36 20a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3v5l-6-5h-7a3 3 0 0 1-3-3v-3h10a5 5 0 0 0 5-5z" fill="#ffd34d"/>`],
  cvdesk: ['#6f8896', '#2b3d48', R(12, 8, 24, 32, W, 2.5) + `<circle cx="19" cy="16" r="3.500" fill="#2b3d48"/>` + L('M25 15h7M17 25h14M17 30h14M17 35h8', '#2b3d48', 2.2)],
};
