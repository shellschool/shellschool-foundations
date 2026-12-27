// Icons of the compliance desk. Original drawings.
const W = '#fff', L = (d, c = W, w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export default {
  soadesk: ['#5b8def', '#27407f', `<rect x="10" y="9" width="28" height="30" rx="3" fill="${W}"/>` + L('M14 17l2 2 4-4M14 25l2 2 4-4', '#2f9e62', 2.4) + L('M15 32.500l4 4M19 32.500l-4 4', '#d9553f', 2.200) + L('M24 17h10M24 26h10M24 34.500h7', '#27407f', 2.2)],
  evroom: ['#c7894a', '#6d431a', `<path d="M9 18h30v18a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="${W}"/><path d="M12 10h24l3 8H9z" fill="#ffe2bd"/><rect x="19" y="23" width="10" height="5" rx="1.500" fill="#6d431a"/>` + L('M18 34h12', '#c7894a', 2.4)],
  reader: ['#7d8ea6', '#38465b', `<rect x="11" y="8" width="26" height="32" rx="2.500" fill="${W}"/><rect x="15" y="19" width="18" height="5.500" fill="#ffd34d"/>` + L('M15 14h18M15 29h18M15 34h11', '#38465b', 2.2)],
  scopemap: ['#8a6fd8', '#3f2d82', `<rect x="8" y="10" width="19" height="28" rx="3" fill="none" stroke="#ffd34d" stroke-width="2.600" stroke-dasharray="4 3"/><circle cx="17.500" cy="18" r="4" fill="${W}"/><circle cx="17.500" cy="30" r="4" fill="${W}"/><circle cx="36" cy="24" r="4" fill="${W}" opacity=".55"/>` + L('M17.500 22v4M21.500 19.500L32 23', W, 2.2)],
  polshop: ['#3fae8c', '#14584a', `<path d="M13 9h18l5 5v25H13z" fill="${W}"/>` + L('M18 18h12M18 24h12', '#14584a', 2.2) + L('M18 33c2-4 4 3 6-1s3 1 6 0', '#3b78d8', 2.2)],
  followup: ['#e07a5a', '#7e2f1b', L('M12 14h11M12 24h11M12 34h11', W, 3) + `<circle cx="33" cy="14" r="4" fill="#7fe0a3"/><circle cx="33" cy="24" r="4" fill="#7fe0a3"/><circle cx="33" cy="34" r="4" fill="none" stroke="${W}" stroke-width="2.400"/>`],
};
