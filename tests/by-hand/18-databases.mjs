// Tasks of Databases and SQL that are not done by typing a command
import { report } from '../auto.mjs';
const tw = async (u) => { await u.app('tablewright'); await u.p.waitForSelector('.tw-tree .tw-row'); };
const objects = async (u) => { if (await u.p.locator('.tw.hide').count()) await u.p.locator('.tw-b.only-s').click(); };
const table = async (u, t) => { await tw(u); await objects(u); await u.p.locator(`.tw [data-k="rel:public.${t}"]`).dblclick(); await u.sleep(250); await u.p.evaluate(() => { const r = document.querySelector('.tw'); if (r.clientWidth < 660) r.classList.add('hide'); }); };
const query = async (u, q, b = 'Run') => { await tw(u); await u.p.locator('.tw-b[aria-label="New query"]').click(); await u.p.locator('.tw-ed textarea').fill(q); await u.p.locator(`.tw-b[aria-label="${b}"]`).click(); await u.sleep(250); };
void report;
export default {
  '01-tables/tw': (u) => table(u, 'customers'),
  '01-tables/twq': (u) => query(u, 'SELECT name, capacity\nFROM ships;'),
};
