// Tasks of Cryptography that are not done by typing a command
import { report } from '../auto.mjs';
const open = (u, app, file, n = 0) => u.p.locator(`.app-${app} .cy-file`).nth(n).selectOption({ label: file });
const op = async (u, ...L) => { for (const n of L) await u.p.click(`.app-galley [data-op="${n}"]`); };
const clear = (u) => u.p.locator('.app-galley .btn', { hasText: 'Clear' }).click();
export default {
  '01-encoding/url': async (u, c) => { await u.app('galley'); await open(u, 'galley', 'encoding/form.txt'); await op(u, 'URL Decode'); if (!/50% paid/.test(await u.text('.app-galley .cy-out'))) throw new Error('Galley shows ' + await u.text('.app-galley .cy-out')); await u.ans('url', c.answer.v); },
  '01-encoding/layers': async (u) => { await u.app('galley'); await clear(u); await open(u, 'galley', 'encoding/parcel.txt'); await op(u, 'From Base64', 'From Hex', 'ROT13'); },
};
void report;
