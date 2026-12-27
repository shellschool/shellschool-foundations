import { NOTICES } from './config.js';

// the notices of the harbour master, on every page of the ferry
export async function showNotices() {
  const answer = await fetch(NOTICES);
  const notices = await answer.json();
  const box = document.querySelector('#notices');
  for (const n of notices) {
    const p = document.createElement('p');
    p.className = 'note';
    p.innerHTML = n.text;
    box.append(p);
  }
}
