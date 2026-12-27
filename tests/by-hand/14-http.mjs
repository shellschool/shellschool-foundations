// Tasks of "HTTP in depth" that are done in windows and not by typing a command
import { report, typeIn } from '../auto.mjs';
const T = '.app-tide', still = (u) => u.p.waitForFunction(() => { const t = __lab.machine.web.ui.tide?.tab; return t && !t.busy; }, null, { timeout: 20000 });
export const go = async (u, url) => { await u.app('tide'); await u.p.fill(`${T} .td-addr`, url); await u.p.press(`${T} .td-addr`, 'Enter'); await u.sleep(80); await still(u); await u.sleep(120); };
export const dev = async (u, panel = 'net') => { await u.app('tide'); if (await u.p.locator(`${T} .td-dock`).isHidden()) await u.p.click(`${T} .td-dt`); await u.p.click(`${T} .dv-tabs [data-k=${panel}]`); await u.sleep(150); };
export const row = async (u, part, tab) => { await dev(u); const r = u.p.locator(`${T} .dv-r[data-u*="${part}"]`).last(); await r.click(); if (tab) await u.p.click(`${T} .dv-st [data-t=${tab}]`); await u.sleep(120); };
export const reload = async (u) => { await u.p.click(`${T} .td-bar [aria-label=Reload]`); await u.sleep(100); await still(u); await u.sleep(100); };
export const inPage = (u) => u.p.frameLocator(`${T} .td-view:not([hidden]) .td-frame`).frameLocator('iframe');
const shut = async (u) => { await dev(u); const x = u.p.locator(`${T} .dv-st [aria-label="Close the details"]`); if (await x.isVisible()) await x.click(); };
export const line = async (u, name) => { await shut(u); await u.p.selectOption(`${T} [aria-label="Speed of the line"]`, name); };
export const tick = async (u, text, on = true) => { await shut(u); await u.p.locator(`${T} .dv-top label`, { hasText: text }).locator('input').setChecked(on); };
export const menu = async (u, text) => { await u.p.locator('.menu button, .ctx button, [role=menu] button, [role=menuitem]').filter({ hasText: text }).first().click(); await u.sleep(150); };
// HTTP Workbench: send(u, 'GET / HTTP/1.1\nHost: x\n\n', { host, auto })
export const bench = async (u, raw, { host, auto, http } = {}) => { await u.app('bench'); const B = '.app-bench'; if (http !== undefined) await u.p.selectOption(`${B} [aria-label=Protocol]`, http ? 'http' : 'https'); if (host) await u.p.fill(`${B} .host`, host); if (auto !== undefined) await u.p.locator(`${B} .wb-t input[type=checkbox]`).setChecked(auto); await u.p.fill(`${B} .wb-e`, raw); await u.p.click(`${B} .wb-t .btn.pri`); await u.sleep(350); };
const raceWith = async (u, o) => { await u.app('race'); for (const [k, v] of Object.entries(o)) await u.p.locator(`.app-race [aria-label="${k}"]`).fill(String(v)); await u.p.locator('.app-race .btn.pri', { hasText: 'Start' }).click(); await u.sleep(150); };
export const lens = async (u, tab) => { await u.app('lens'); await u.p.locator('.app-lens .apptabs button').nth(tab).click(); await u.sleep(80); };
const SL = '.app-sluice', QUOTE = 'https://quote.harbourline.lab', tabS = async (u, t) => { await u.app('sluice'); await u.p.click(`${SL} [data-t=${t}]`); await u.sleep(100); };
const forwardTill = async (u, part) => { await u.app('sluice'); for (let i = 0; i < 12; i++) { await u.sleep(250); const b = u.p.locator(`${SL} .btn.pri`, { hasText: 'Forward' }); if (!(await b.count())) { if (i > 2) break; continue; } await b.click(); } await still(u); void part; };
const hardReload = async (u) => { await u.p.click(`${T} .td-bar [aria-label=Menu]`); await menu(u, 'without cache'); await u.sleep(100); await still(u); await u.sleep(150); };
const signIn = async (u, base, name = 'mary', pass = 'Lantern-Quay-7') => { await go(u, base + '/login'); const F = inPage(u); await F.locator('[name=user]').fill(name); await F.locator('[name=password]').fill(pass); await F.locator('button').last().click(); await u.sleep(250); await still(u); await u.sleep(200); };
// What such a task leaves behind for the next ones, for the test without a browser window
export const WITHOUT = {
  '13-security-headers/csp': async (net, type, c) => { for (const x of c.answer.cmds) await type(x); },
  '08-caching/sign': async (net) => { await net.agent.fetch({ url: 'https://edge.harbourline.lab/login', method: 'POST', body: 'user=mary&password=Lantern-Quay-7', headers: [['Content-Type', 'application/x-www-form-urlencoded']], dest: 'document' }); },
};
const SHOP = 'https://shop.harbourline.lab';
const G = (path = '/', host = 'shop.harbourline.lab', m = 'GET', more = '') => `${m} ${path} HTTP/1.1\nHost: ${host}\nAccept: */*\n${more}\n`;
export default {
  '01-opening-a-page/open': (u) => go(u, SHOP + '/'), '01-opening-a-page/tools': (u) => dev(u), '01-opening-a-page/timing': (u) => row(u, 'ship.svg', 'timing'), '01-opening-a-page/slow': async (u) => { await line(u, 'slow'); await tick(u, 'No cache'); await reload(u); },
  '02-urls/enc': async (u) => { await lens(u, 2); await u.p.locator('.app-lens .seg button').first().click(); await u.p.fill('.app-lens [aria-label="Plain text"]', '50% off & more'); },
  '03-the-request/send': (u) => bench(u, G()), '03-the-request/path': (u) => bench(u, G('/products')), '03-the-request/space': (u) => bench(u, G('/search?q=wool%20cap')), '03-the-request/colon': (u) => bench(u, G().replace('Accept:', 'Accept :')), '03-the-request/two': (u) => bench(u, G() + G('/robots.txt')),
  '07-bodies/browser': async (u) => { await dev(u); await go(u, 'https://drop.harbourline.lab/'); const F = inPage(u); await F.locator('[name=sender]').fill('Martin'); await F.locator('[name=shipment]').fill('HL-4402'); await F.locator('[name=document]').click(); await u.p.locator(`${T} .td-files button`, { hasText: 'damage.txt' }).click(); await u.sleep(200); await F.locator('button').last().click(); await u.sleep(200); await still(u); await row(u, 'upload', 'payload'); },
  '08-caching/hard': async (u) => { await go(u, SHOP + '/products/3'); await hardReload(u); },
  '08-caching/sign': async (u) => { await signIn(u, 'https://edge.harbourline.lab'); },
  '08-caching/again': async (u) => { await go(u, SHOP + '/'); await hardReload(u); await dev(u, 'store'); await u.p.click(`${T} .dv-ch.v [data-s=cache]`); await u.p.locator(`${T} .dv-clk button`, { hasText: '+1 hour' }).click(); await u.sleep(150); await go(u, SHOP + '/products'); },
  '09-redirects/loop': (u) => go(u, 'https://track.harbourline.lab/closed'), '09-redirects/open': (u) => go(u, 'https://track.harbourline.lab/go?to=https://prizes.example/'),
  '09-redirects/form': async (u) => { await go(u, 'https://track.harbourline.lab/damage'); const F = inPage(u); await F.locator('[name=text]').fill('Crate 4 is wet'); await F.locator('button').click(); await u.sleep(250); await still(u); await u.sleep(150); await reload(u); },
  '11-versions/second': async (u) => { await go(u, 'https://wall.harbourline.lab/'); await reload(u); }, '11-versions/queue': async (u) => { await dev(u); await go(u, 'https://oldwall.harbourline.lab/'); await row(u, '/tile/24.svg', 'timing'); },
  '11-versions/far': async (u) => { await raceWith(u, { 'Distance (round trip)': 200 }); },
  '12-https/lock': async (u) => { await go(u, SHOP + '/'); await u.p.click(`${T} .td-lock`); }, '12-https/old': (u) => go(u, 'https://vault.harbourline.lab/'),
  '13-security-headers/leak': async (u) => { await go(u, SHOP + '/search?q=surprise+for+Lily'); await go(u, 'https://prizes.example/seen'); }, '13-security-headers/inject': async (u) => { await go(u, SHOP + '/search?q=<script>alert(1)</script>'); await u.p.locator(`${T} .td-dlg button`).last().click(); },
  '13-security-headers/csp': async (u, c, p) => { await u.app('terminal'); for (const x of c.answer.cmds) await typeIn(p, 'terminal', x); await go(u, SHOP + '/'); },
  '14-curl/copy': async (u) => { await dev(u); await go(u, SHOP + '/'); await u.p.locator(`${T} .dv-r[data-u]`).first().click({ button: 'right' }); await menu(u, 'Copy as curl'); },
  '15-the-proxy/connect': async (u) => { await tabS(u, 'hold'); await u.p.locator(`${SL} button`, { hasText: 'Connect Tidebrowser' }).click(); },
  '15-the-proxy/look': async (u) => { await go(u, QUOTE + '/'); await tabS(u, 'hist'); await u.p.locator(`${SL} .sl-hr[data-u*="quote"]`).first().click(); },
  '15-the-proxy/hold': async (u) => { await tabS(u, 'hold'); await u.p.click(`${SL} .sw`); await u.app('tide'); await inPage(u).locator('button').last().click(); await forwardTill(u, '/offer'); },
  '15-the-proxy/field': async (u, c) => { await u.app('tide'); await inPage(u).locator('button').last().click(); await u.sleep(500); await u.ans('field', c.answer.v); },
  '15-the-proxy/pound': async (u) => { await u.app('sluice'); const t = u.p.locator(`${SL} textarea`); await t.fill((await t.inputValue()).replace(/price=\d+/, 'price=1')); await forwardTill(u, '/book'); },
  '15-the-proxy/rep': async (u) => { await tabS(u, 'hold'); await u.p.click(`${SL} .sw`); await tabS(u, 'hist'); await u.p.locator(`${SL} .sl-hr[data-u$="/book"]`).first().click(); await u.p.locator(`${SL} button`, { hasText: 'Copy to the repeater' }).click(); await u.p.locator(`${SL} .btn.pri`, { hasText: 'Send' }).click(); await u.sleep(200); },
  '15-the-proxy/minus': async (u) => { await tabS(u, 'rep'); const t = u.p.locator(`${SL} textarea`); await t.fill((await t.inputValue()).replace(/price=\d+/, 'price=-50')); await u.p.locator(`${SL} .btn.pri`, { hasText: 'Send' }).click(); await u.sleep(200); },
  '15-the-proxy/off': async (u) => { await tabS(u, 'hold'); await u.p.locator(`${SL} button`, { hasText: 'Stop that' }).click(); },
  '16-the-quiet-robot/rep': (u) => report(u, [['Address of the attacker', '203.0.113.66'], ['What did it claim to be?', 'The search robot FindBot'], ['What proves that this is false?', 'Its address has no name of search.example, and it never read robots.txt'], ['How many order pages did it get?', '40'], ['Why could it read the orders of others?', 'The shop does not check to whom an order belongs'], ['When did it get into an account?', '02:52:40'], ['What does the log not tell?', 'Which name and password were used, because the body is not logged'], ['What must happen next?', 'Repair the check of the orders, reset the account, inform the 40 customers']]),
};
void [report, menu, lens, bench, inPage];
