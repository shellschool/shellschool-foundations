// Icons of the kit identity. Original drawings.
const W = '#fff', L = (d, c = W, w = 2.6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export default {
  phone: ['#5b8def', '#24407f', `<rect x="15" y="7" width="18" height="34" rx="4" fill="${W}"/><rect x="17.500" y="11.500" width="13" height="22" rx="1.500" fill="#24407f"/>` + L('M20.500 22.500l3 3 5-6.500', '#7fe0a3', 2.6) + `<circle cx="24" cy="37.200" r="1.500" fill="#24407f"/>`],
  vault: ['#3d9e84', '#12473a', `<rect x="9" y="10" width="30" height="27" rx="4" fill="${W}"/><circle cx="24" cy="23.500" r="7.500" fill="none" stroke="#12473a" stroke-width="2.600"/>` + L('M24 16v4M24 27v4M16.500 23.500h4M27.500 23.500h4', '#12473a', 2.4) + L('M13 37v3M35 37v3', W, 3)],
  saml: ['#8d6bd1', '#40266f', `<path d="M10 14h18a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H18l-5 5v-5h-3a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z" fill="${W}"/>` + L('M13 18.500l-2 1.500 2 1.500M23 18.500l2 1.500-2 1.500', '#40266f', 2) + `<circle cx="34" cy="31" r="6" fill="none" stroke="${W}" stroke-width="2.800"/>` + L('M38.500 35.500l4 4', W, 3)],
};
