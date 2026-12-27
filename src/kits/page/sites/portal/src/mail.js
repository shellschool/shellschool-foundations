import { MAIL_KEY } from './config.js';

export function remind(parcel) {
  return fetch('/api/mail/send', {
    method: 'POST',
    headers: { 'X-Api-Key': MAIL_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ parcel, text: 'Your parcel is waiting' }),
  });
}
