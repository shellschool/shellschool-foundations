// Tasks of Text and data wrangling that are not done by typing a command
import { report } from '../auto.mjs';
// exercise number i of the Regex Tester, with a pattern and a kind (ere, bre, pcre)
export const rx = async (u, i, pattern, kind) => { await u.app('tester'); const w = u.p.locator('.app-tester'); await w.locator('.rt-exs button').nth(i).click(); if (kind) await w.locator('.rt-opt select').selectOption(kind); await w.locator('.rt-in').fill(pattern); await u.sleep(80); };
void report;
const first = ['DENIED', 'gate-.', 'berth-[1-4]', '[^0-9]', '10\\.20\\.4\\.17', '^ERROR', '\\.exe$', 'badge=[0-9]+', 'https?://', '^[A-Z]{4}[0-9]{7}$'];
const groups = [['alt', 'ERROR|CRIT'], ['grp', '^(ERROR|WARN)'], ['ip', '([0-9]{1,3}\\.){3}[0-9]{1,3}'], ['edge', '\\broot\\b'], ['time', '^([01][0-9]|2[0-3]):[0-5][0-9]$'], ['twice', '([a-z]+) \\1'], ['lazy', 'name="[^"]*"'], ['keep', 'user=\\K\\w+', 'pcre'], ['not', 'Failed password for (?!invalid)', 'pcre']];
export default {
  ...Object.fromEntries(groups.map(([k, p, f], i) => [`03-regex-groups/${k}`, (u) => rx(u, i, p, f)])), '03-regex-groups/bomb': async (u) => { await rx(u, 9, '^(a+)+$', 'pcre'); await u.sleep(200); await rx(u, 9, '^a+$', 'pcre'); },
  ...Object.fromEntries(['word', 'dot', 'set', 'neg', 'esc', 'start', 'end', 'plus', 'opt', 'box'].map((k, i) => [`02-regex-first/${k}`, (u) => rx(u, i, first[i])])),
};
