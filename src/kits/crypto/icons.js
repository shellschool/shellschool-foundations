// Icons of the cryptography tools. Original drawings.
const W = '#fff', L = (d, c = W, w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export default {
  galley: ['#e07a3f', '#94401a', L('M11 26h26v3a9 9 0 0 1-9 9h-8a9 9 0 0 1-9-9z', W, 2.4) + L('M18 21c-3-3 3-5 0-9M24 21c-3-3 3-5 0-9M30 21c-3-3 3-5 0-9', '#ffe2b8')],
  classic: ['#c9a24a', '#73541a', `<circle cx="24" cy="24" r="14" fill="none" stroke="${W}" stroke-width="2.600"/><circle cx="24" cy="24" r="7.500" fill="none" stroke="${W}" stroke-width="2.200"/>` + L('M24 10v6M34 14l-4 4M38 24h-6M34 34l-4-4M24 38v-6M14 34l4-4M10 24h6M14 14l4 4', '#ffe9ad', 2)],
  noise: ['#5b6b7a', '#28323c', [[12, 12], [20, 12], [32, 12], [16, 16], [28, 16], [12, 20], [24, 20], [36, 20], [20, 24], [32, 24], [12, 28], [16, 28], [28, 28], [24, 32], [36, 32], [12, 36], [20, 36], [32, 36]].map(([x, y]) => `<rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="${W}"/>`).join('')],
  avalanche: ['#4fb3d9', '#1c5f86', L('M9 37l12-22 6 10 4-6 8 18z') + L('M17 22l4 3 4-3', '#d8f3ff', 2)],
  guess: ['#d3654f', '#7c2517', L('M12 33a14 14 0 1 1 24 0') + L('M24 30l7-10', '#ffd9b0', 3) + `<circle cx="24" cy="30" r="2.800" fill="${W}"/>`],
  aesview: ['#7a6ae0', '#3b2c96', [0, 1, 2, 3].flatMap((y) => [0, 1, 2, 3].map((x) => `<rect x="${11 + x * 7}" y="${11 + y * 7}" width="5.500" height="5.500" rx="1" fill="${(x + y) % 4 ? W : '#ffd34d'}" opacity="${(x * 3 + y) % 4 ? 1 : 0.65}"/>`)).join('')],
  modes: ['#3f9e86', '#175446', `<rect x="10" y="13" width="28" height="22" rx="2.500" fill="none" stroke="${W}" stroke-width="2.400"/><path d="M12 33l8-10 6 6 4-4 6 8z" fill="${W}"/><circle cx="31" cy="19" r="2.500" fill="#ffd34d"/>` + L('M24 10v28', '#ffd34d', 2)],
  rsabench: ['#4a7fd6', '#1f4488', `<circle cx="17" cy="24" r="6" fill="none" stroke="${W}" stroke-width="3"/>` + L('M23 24h15M33 24v5M38 24v6', W, 3)],
  dhbench: ['#c25a9c', '#6c2454', `<circle cx="18" cy="21" r="8.500" fill="#ffd34d" opacity=".9"/><circle cx="30" cy="21" r="8.500" fill="#6fd0ff" opacity=".85"/><circle cx="24" cy="30" r="8.500" fill="${W}" opacity=".75"/>`],
  curve: ['#2f9e5b', '#125230', L('M38 9c-9 0-8 8-16 8-6 0-10 3-10 7s4 7 10 7c8 0 7 8 16 8') + `<circle cx="22" cy="17" r="2.800" fill="#ffd34d"/><circle cx="22" cy="31" r="2.800" fill="#ffd34d"/>`],
  certview: ['#e0b23c', '#8a5f0c', `<rect x="9" y="11" width="30" height="21" rx="2.500" fill="${W}"/>` + L('M14 17h14M14 22h9', '#8a5f0c', 2.2) + `<circle cx="32" cy="28" r="5.500" fill="#d8472f"/>` + L('M29 33v6l3-2 3 2v-6', '#d8472f', 2.4)],
  tlsview: ['#3aa6a0', '#125a57', L('M12 15h20M28 11l4 4-4 4M36 25H16M20 21l-4 4 4 4M12 35h20M28 31l4 4-4 4', W, 2.4)],
};
