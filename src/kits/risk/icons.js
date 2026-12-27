// Icons of the security office. Original drawings.
const W = '#fff', L = (d, c = W, w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export default {
  mailbox: ['#5aa9f0', '#1f5fae', `<rect x="9" y="14" width="30" height="21" rx="3" fill="${W}"/>` + L('M11 17l13 10 13-10', '#1f5fae') + `<circle cx="37" cy="14" r="4.500" fill="#ff6a55"/>`],
  assets: ['#4fb0a0', '#19594f', `<rect x="10" y="10" width="12" height="12" rx="2" fill="${W}"/><rect x="26" y="10" width="12" height="12" rx="2" fill="${W}" opacity=".7"/><rect x="10" y="26" width="12" height="12" rx="2" fill="${W}" opacity=".7"/>` + L('M27 33l4 4 7-9', '#ffd34d', 3)],
  register: ['#d9674a', '#7f2a16', [0, 1, 2].flatMap((y) => [0, 1, 2].map((x) => `<rect x="${11 + x * 9}" y="${11 + y * 9}" width="8" height="8" rx="1.500" fill="${['#7fe0a3', '#ffd34d', '#ff9c5a', '#ff6a55'][Math.min(3, x + 2 - y)]}"/>`)).join('')],
  board: ['#8a78e8', '#43329c', `<path d="M24 9l12 4v9c0 8-5 13-12 16-7-3-12-8-12-16v-9z" fill="${W}"/><text x="24" y="29.500" font-family="Inter,sans-serif" font-weight="800" font-size="16" text-anchor="middle" fill="#43329c">£</text>`],
  access: ['#5f8a9c', '#24434f', `<circle cx="17" cy="18" r="5" fill="${W}"/><path d="M8 34c0-6 4-9 9-9s9 3 9 9z" fill="${W}"/>` + L('M30 15h9M30 22h9M30 29h9', '#ffd34d', 3)],
  gate: ['#4f9e62', '#1d4d2c', L('M12 38V14M36 38V14M12 18h24M12 24h24', W, 3) + `<circle cx="24" cy="33" r="4" fill="#ffd34d"/>`],
  incident: ['#e2554a', '#8d1d17', `<path d="M24 9l16 28H8z" fill="${W}"/>` + L('M24 19v9M24 32.500v.1', '#8d1d17', 3.4)],
  dossier: ['#c9974a', '#6f4a13', `<path d="M9 15a2 2 0 0 1 2-2h9l3 4h14a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z" fill="${W}"/><circle cx="23" cy="26" r="4.500" fill="none" stroke="#6f4a13" stroke-width="2.400"/>` + L('M26.500 29.500l4 4', '#6f4a13', 2.6)],
  surface: ['#3f8fc4', '#174466', `<path d="M12 37V17l12-7 12 7v20z" fill="${W}"/><rect x="21" y="27" width="6" height="10" fill="#174466"/><rect x="15" y="20" width="5" height="5" fill="#ff9c5a"/><rect x="28" y="20" width="5" height="5" fill="#174466"/>`],
  ops: ['#3c4f5c', '#16222b', `<rect x="9" y="12" width="30" height="20" rx="2.500" fill="${W}"/><circle cx="17" cy="22" r="3.400" fill="#2fbf71"/><circle cx="24.500" cy="22" r="3.400" fill="#ffc14d"/><circle cx="32" cy="22" r="3.400" fill="#ff6a55"/>` + L('M24 32v5M18 38h12', W, 2.4)],
};
