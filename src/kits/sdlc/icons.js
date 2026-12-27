// Icons of the desks for secure development. Original drawings.
const W = '#fff', L = (d, c = W, w = 2.6, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export default {
  soundings: ['#2b8fa8', '#123f58', `<circle cx="14" cy="16" r="6" fill="${W}"/>` + L('M20 17c8 0 6 8 12 9') + L('M27 32h13M27 38h13', W, 2.4) + L('M25 9v32', '#ffb45c', 2.2, 'stroke-dasharray="4 4"') + `<circle cx="37" cy="12" r="4" fill="#ff6a55"/>`],
  trees: ['#7a9c3f', '#34511b', L('M24 14v7M24 21H13v7M24 21h11v7') + `<rect x="18" y="7" width="12" height="8" rx="2" fill="#ffd34d"/><circle cx="13" cy="33" r="5" fill="${W}"/><circle cx="35" cy="33" r="5" fill="${W}" opacity=".65"/>`],
  backlog: ['#8a7bd8', '#3f3391', `<rect x="9" y="10" width="30" height="8" rx="2" fill="${W}"/><rect x="9" y="21" width="30" height="8" rx="2" fill="${W}" opacity=".75"/><rect x="9" y="32" width="19" height="8" rx="2" fill="${W}" opacity=".5"/><circle cx="35" cy="36" r="4.500" fill="#ff8d6b"/>`],
  lifecycle: ['#e0913a', '#8a4512', L('M24 10a14 14 0 0 1 14 14M38 24a14 14 0 0 1-14 14M24 38a14 14 0 0 1-14-14', W, 4) + L('M10 24a14 14 0 0 1 8-12.700', '#ffe08a', 4) + L('M14 9l5 2-2 5', '#ffe08a', 2.6)],
  review: ['#c9667a', '#6d2338', `<rect x="11" y="8" width="22" height="31" rx="2" fill="${W}"/>` + L('M16 16h12M16 22h12M16 28h7', '#b04b61', 2.2) + `<path d="M25 26h15v10h-8l-4 4v-4h-3z" fill="#ffd34d"/>`],
};
