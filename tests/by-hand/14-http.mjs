// Tasks of "HTTP in depth" that are done in windows and not by typing a command
import { report } from '../auto.mjs';
const T = '.app-tide', still = (u) => u.p.waitForFunction(() => { const t = __lab.machine.web.ui.tide?.tab; return t && !t.busy; }, null, { timeout: 20000 });
export const go = async (u, url) => { await u.app('tide'); await u.p.fill(`${T} .td-addr`, url); await u.p.press(`${T} .td-addr`, 'Enter'); await u.sleep(80); await still(u); await u.sleep(120); };
export const dev = async (u, panel = 'net') => { await u.app('tide'); if (await u.p.locator(`${T} .td-dock`).isHidden()) await u.p.click(`${T} .td-dt`); await u.p.click(`${T} .dv-tabs [data-k=${panel}]`); await u.sleep(150); };
export const row = async (u, part, tab) => { await dev(u); const r = u.p.locator(`${T} .dv-r[data-u*="${part}"]`).last(); await r.click(); if (tab) await u.p.click(`${T} .dv-st [data-t=${tab}]`); await u.sleep(120); };
export const reload = async (u) => { await u.p.click(`${T} .td-bar [aria-label=Reload]`); await u.sleep(100); await still(u); await u.sleep(100); };
export const inPage = (u) => u.p.frameLocator(`${T} .td-view:not([hidden]) .td-frame`).frameLocator('iframe');
export const line = async (u, name) => { await dev(u); await u.p.selectOption(`${T} [aria-label="Speed of the line"]`, name); };
export const menu = async (u, text) => { await u.p.locator('.menu button, .ctx button, [role=menu] button, [role=menuitem]').filter({ hasText: text }).first().click(); await u.sleep(150); };
// HTTP Workbench: send(u, 'GET / HTTP/1.1\nHost: x\n\n', { host, auto })
export const bench = async (u, raw, { host, auto, http } = {}) => { await u.app('bench'); const B = '.app-bench'; if (http !== undefined) await u.p.selectOption(`${B} [aria-label=Protocol]`, http ? 'http' : 'https'); if (host) await u.p.fill(`${B} .host`, host); if (auto !== undefined) await u.p.locator(`${B} .wb-t input[type=checkbox]`).setChecked(auto); await u.p.fill(`${B} .wb-e`, raw); await u.p.click(`${B} .wb-t .btn.pri`); await u.sleep(350); };
export const lens = async (u, tab) => { await u.app('lens'); await u.p.locator('.app-lens .apptabs button').nth(tab).click(); await u.sleep(80); };
const SHOP = 'https://shop.harbourline.lab';
export default {
  '01-opening-a-page/open': (u) => go(u, SHOP + '/'), '01-opening-a-page/tools': (u) => dev(u), '01-opening-a-page/timing': (u) => row(u, 'ship.svg', 'timing'), '01-opening-a-page/slow': async (u) => { await line(u, 'slow'); await reload(u); },
};
void [report, menu, lens, bench, inPage];
