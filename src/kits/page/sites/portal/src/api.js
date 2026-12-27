import { API } from './config.js';

// the server for tests is https://stage.harbourline.lab, same paths
async function get(path) {
  const answer = await fetch(API + path, { headers: { Accept: 'application/json' } });
  if (!answer.ok) throw new Error('Server: ' + answer.status);
  return answer.json();
}

export const parcels = () => get('/parcels');
export const parcel = (id) => get('/parcels/' + encodeURIComponent(id));

// old, only the finance team used it. Does anybody still need it?
export const exportCustomers = () => fetch('/api/v1/customers/export').then((r) => r.json());
