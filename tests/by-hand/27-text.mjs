// Tasks of Text and data wrangling that are not done by typing a command
import { report } from '../auto.mjs';
// exercise number i of the Regex Tester, with a pattern and a kind (ere, bre, pcre)
export const rx = async (u, i, pattern, kind) => { await u.app('tester'); const w = u.p.locator('.app-tester'); await w.locator('.rt-exs button').nth(i).click(); if (kind) await w.locator('.rt-opt select').selectOption(kind); await w.locator('.rt-in').fill(pattern); await u.sleep(80); };
const first = ['DENIED', 'gate-.', 'berth-[1-4]', '[^0-9]', '10\\.20\\.4\\.17', '^ERROR', '\\.exe$', 'badge=[0-9]+', 'https?://', '^[A-Z]{4}[0-9]{7}$'];
const groups = [['alt', 'ERROR|CRIT'], ['grp', '^(ERROR|WARN)'], ['ip', '([0-9]{1,3}\\.){3}[0-9]{1,3}'], ['edge', '\\broot\\b'], ['time', '^([01][0-9]|2[0-3]):[0-5][0-9]$'], ['twice', '([a-z]+) \\1'], ['lazy', 'name="[^"]*"'], ['keep', 'user=\\K\\w+', 'pcre'], ['not', 'Failed password for (?!invalid)', 'pcre']];
// JSON Explorer: opens the boxes one after the other and clicks on the last one
const node = async (u, ...keys) => { await u.app('jsontree'); for (const k of keys) { await u.p.locator('.app-jsontree .jt-i.open > .jt-k > .jt-i > .jt-n').filter({ has: u.p.locator('b', { hasText: new RegExp(`^${k}$`) }) }).last().click(); await u.sleep(60); } };
export default {
  '16-case/rep': (u) => report(u, [['The device behind the attack', 'd-7f3a91c2'], ['Addresses it used', '41'], ['Time of its first check', '21:41:01'], ['Why did the limit not stop it?', 'The limit counts each address alone, and none reached 20'], ['Damage in euros', '994.50'], ['One card in the tickets is empty for another reason. Which one?', 'HL-ZU7F-YJBA'], ['What has to happen in the next ten minutes?', 'Stop the parcels in the warehouse, and block the cards that still have money'], ['What would stop the next one?', 'Limit failed checks per device and for the whole shop, and raise an alarm']]),
  '13-timeline/view': async (u) => { await u.app('timeline'); await u.p.locator('.app-timeline .btn', { hasText: 'Reload' }).click(); await u.p.locator('.app-timeline select').selectOption('timeline.csv'); await u.sleep(150); },
  '09-jq-first/path': (u) => node(u, 'servers', '3', 'disk', 'used_gb'),
  ...Object.fromEntries(groups.map(([k, p, f], i) => [`03-regex-groups/${k}`, (u) => rx(u, i, p, f)])), '03-regex-groups/bomb': async (u) => { await rx(u, 9, '^(a+)+$', 'pcre'); await u.sleep(200); await rx(u, 9, '^a+$', 'pcre'); },
  ...Object.fromEntries(['word', 'dot', 'set', 'neg', 'esc', 'start', 'end', 'plus', 'opt', 'box'].map((k, i) => [`02-regex-first/${k}`, (u) => rx(u, i, first[i])])),
};
