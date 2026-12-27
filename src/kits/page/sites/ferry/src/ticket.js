import { TICKET } from './config.js';

export async function showTicket(number) {
  const answer = await fetch(TICKET + '?no=' + encodeURIComponent(number));
  const ticket = await answer.json();
  document.querySelector('#route').textContent = ticket.route;
  document.querySelector('#price').textContent = ticket.price.toFixed(2) + ' pounds';
}
