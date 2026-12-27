// Icons of the watch room. Original drawings.
const W = '#fff', L = (d, c = W, w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export default {
  watchroom: ['#2c7f86', '#123a44', `<rect x="8" y="11" width="32" height="22" rx="3" fill="${W}"/>` + L('M12 27l6-6 5 4 6-9 7 6', '#e2703a', 2.8) + L('M18 39h12M24 33v6', W, 2.8)],
  bulkhead: ['#6a5bb8', '#2f2468', `<rect x="10" y="10" width="28" height="28" rx="5" fill="${W}"/><circle cx="24" cy="24" r="7.500" fill="none" stroke="#2f2468" stroke-width="2.800"/>` + L('M24 16.500v15M16.500 24h15', '#2f2468', 2) + '<circle cx="14.500" cy="14.500" r="1.600" fill="#2f2468"/><circle cx="33.500" cy="14.500" r="1.600" fill="#2f2468"/><circle cx="14.500" cy="33.500" r="1.600" fill="#2f2468"/><circle cx="33.500" cy="33.500" r="1.600" fill="#2f2468"/>'],
};
