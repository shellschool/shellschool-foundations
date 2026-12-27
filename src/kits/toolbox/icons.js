// Icons of the toolbox. Original drawings.
const W = '#fff', L = (d, c = W, w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export default {
  casedesk: ['#d9a441', '#8a5a12', `<rect x="10" y="15" width="28" height="20" rx="3" fill="${W}"/>` + L('M19 15v-3h10v3', W) + L('M17 25l5 5 9-10', '#8a5a12', 3)],
  labplan: ['#4fa3d9', '#1b4f7d', `<rect x="9" y="11" width="13" height="10" rx="2" fill="${W}"/><rect x="26" y="11" width="13" height="10" rx="2" fill="${W}" opacity=".75"/><rect x="17" y="28" width="14" height="10" rx="2" fill="#ffd34d"/>` + L('M15 21v4h18v-4M24 25v3', W, 2.2)],
  flash: ['#7d8ea3', '#33404f', `<rect x="12" y="12" width="24" height="24" rx="3" fill="${W}"/><rect x="16" y="16" width="6" height="6" fill="#2f9e6b"/><rect x="26" y="16" width="6" height="6" fill="#d08a24"/><rect x="16" y="26" width="6" height="6" fill="#d08a24"/><rect x="26" y="26" width="6" height="6" fill="#c9d3dd"/>` + L('M12 18H8M12 24H8M12 30H8M40 18h-4M40 24h-4M40 30h-4', W, 2)],
  gauge: ['#e07a5a', '#8c2f17', L('M11 33a14 14 0 1 1 26 0', W, 3.4) + L('M24 30l7-9', '#ffd34d', 3.2) + `<circle cx="24" cy="31" r="3" fill="${W}"/>`],
  profiles: ['#5b8def', '#2a3f9c', `<circle cx="18" cy="19" r="5" fill="${W}"/><path d="M8 35c0-6 4-10 10-10s10 4 10 10z" fill="${W}"/><circle cx="32" cy="18" r="4" fill="${W}" opacity=".7"/><path d="M30 25c6-1 10 3 10 9h-9" fill="${W}" opacity=".7"/>`],
  lookout: ['#46b7a4', '#16574c', L('M14 34a4 4 0 1 0 .1 0M14 24a14 14 0 0 1 14 14M14 15a23 23 0 0 1 23 23', W, 3.2)],
  trackmap: ['#9a78e8', '#4a2f9c', L('M24 38V24M24 24l-11-9M24 24l11-9M24 24V11', W, 3) + `<circle cx="13" cy="14" r="3.500" fill="#ffd34d"/><circle cx="35" cy="14" r="3.500" fill="#ffd34d"/><circle cx="24" cy="10" r="3.500" fill="#ffd34d"/>`],
};
