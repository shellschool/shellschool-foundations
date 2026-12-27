// Tasks of Databases and SQL that are not done by typing a command
import { report } from '../auto.mjs';
const tw = async (u) => { await u.app('tablewright'); await u.p.waitForSelector('.tw'); await u.sleep(300); };
const objects = async (u) => { if (await u.p.locator('.tw.hide').count()) await u.p.locator('.tw-b.only-s').click(); };
const table = async (u, t) => { await tw(u); await objects(u); await u.p.locator(`.tw [data-k="rel:public.${t}"]`).dblclick(); await u.sleep(250); await u.p.evaluate(() => { const r = document.querySelector('.tw'); if (r.clientWidth < 660) r.classList.add('hide'); }); };
const query = async (u, q, b = 'Run') => { await tw(u); await u.p.locator('.tw-b[aria-label="New query"]').click(); await u.p.locator('.tw-ed textarea').fill(q); await u.p.locator(`.tw-b[aria-label="${b}"]`).click(); await u.sleep(250); };
const shop = async (u) => { await u.app('shopfront'); await u.p.waitForSelector('.sf'); }; const tab = async (u, t) => { await u.p.locator('.sf-s .apptabs button', { hasText: t }).click(); }; const nav = (u, n) => u.p.locator('.sf-nav button').nth(n).click();
const search = async (u, q) => { await shop(u); await nav(u, 0); await u.p.fill('.sf [aria-label="Search the shop"]', q); await u.p.locator('.sf-f .btn').click(); await u.sleep(150); };
const sign = async (u, n) => { await shop(u); await nav(u, 2); if (await u.p.locator('.sf-in .btn').count()) await u.p.locator('.sf-in .btn').click(); await u.p.fill('.sf-lg [aria-label="Name"]', n); await u.p.fill('.sf-lg [aria-label="Password"]', 'x'); await u.p.locator('.sf-lg .btn').click(); await u.sleep(150); };
const code = async (u, a, b) => { await shop(u); await tab(u, 'Code'); const t = u.p.locator('.sf-code'); const v = await t.inputValue(); if (!v.includes(a)) throw new Error('the code has no ' + a); await t.fill(v.replace(a, b)); await u.p.locator('.sf-cb .btn').click(); await u.sleep(150); };
export default {
  '01-tables/tw': (u) => table(u, 'customers'),
  '01-tables/twq': (u) => query(u, 'SELECT name, capacity\nFROM ships;'),
  '14-injection/use': (u) => search(u, 'mug'),
  '14-injection/crash': async (u, c) => { await search(u, "captain's"); await u.ans('crash', c.answer.v); },
  '14-injection/hide': (u) => search(u, "' OR 1=1 --"),
  '14-injection/admin': (u) => sign(u, "shopadmin' --"),
  '14-injection/mails': (u) => search(u, "zz' UNION SELECT email, 0 FROM accounts --"),
  '14-injection/fix1': (u) => code(u, `name ILIKE '%" + term + "%'"\n    return db.execute(sql)`, `name ILIKE %s"\n    return db.execute(sql, ("%" + term + "%",))`),
  '14-injection/fix2': (u) => code(u, `sql = f"SELECT name, category, price, stock FROM products WHERE hidden = false AND id = {number}"\n    return db.execute(sql)`, `sql = "SELECT name, category, price, stock FROM products WHERE hidden = false AND id = %s"\n    return db.execute(sql, (number,))`),
  '14-injection/fix3': (u) => code(u, `login = '%s' AND pass_hash = '%s'" % (name, secret)\n    return db.execute(sql)`, `login = %s AND pass_hash = %s"\n    return db.execute(sql, (name, secret))`),
  '14-injection/again': (u) => sign(u, "shopadmin' --"),
  '16-case-discount/rep': (u) => report(u, [['How many invoices did the attacker change?', '3'], ['How much money would we have lost?', '2448.04'], ['Which database role was used?', 'webreport'], ['At what time were the invoices changed?', '23:47'], ['From which address did the request come?', '203.0.113.142'], ['How did they get in?', 'SQL injection in the tracking page'], ['Why could a tracking page change invoices at all?', 'Its role had rights on every table'], ['What is still to do?', 'Repair the code of the page with parameters']]),
};
