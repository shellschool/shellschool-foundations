// Tasks of Text and data wrangling that are not done by typing a command
import { report } from '../auto.mjs';
// exercise number i of the Regex Tester, with a pattern and a kind (ere, bre, pcre)
export const rx = async (u, i, pattern, kind) => { await u.app('tester'); const w = u.p.locator('.app-tester'); await w.locator('.rt-exs button').nth(i).click(); if (kind) await w.locator('.rt-opt select').selectOption(kind); await w.locator('.rt-in').fill(pattern); await u.sleep(80); };
void report;
const first = ['DENIED', 'gate-.', 'berth-[1-4]', '[^0-9]', '10\\.20\\.4\\.17', '^ERROR', '\\.exe$', 'badge=[0-9]+', 'https?://', '^[A-Z]{4}[0-9]{7}$'];
export default {
  ...Object.fromEntries(['word', 'dot', 'set', 'neg', 'esc', 'start', 'end', 'plus', 'opt', 'box'].map((k, i) => [`02-regex-first/${k}`, (u) => rx(u, i, first[i])])),
};
