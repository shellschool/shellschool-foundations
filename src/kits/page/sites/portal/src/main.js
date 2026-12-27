import { parcels, exportCustomers } from './api.js';
import { show } from './view.js';
import { remind } from './mail.js';
import { debugPanel } from './debug.js';

const list = document.querySelector('#parcels');

async function start() {
  const all = await parcels();
  show(list, all);
}

document.querySelector('#remind').addEventListener('click', async () => {
  const answer = await remind('P-100');
  document.querySelector('#said').textContent = answer.ok ? 'Reminder sent' : 'Not sent, status ' + answer.status;
});

window.finance = { exportCustomers };
start();
debugPanel();
window.addEventListener('hashchange', debugPanel);
