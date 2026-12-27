import { FEATURES } from './config.js';

// opens with #ropeladder at the end of the address
export function debugPanel() {
  if (location.hash !== '#ropeladder') return;
  const box = document.createElement('pre');
  box.id = 'debug';
  box.textContent = 'Debug panel\n' + JSON.stringify(FEATURES, null, 2);
  document.body.append(box);
}
