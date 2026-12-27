// Tasks of "Web architecture" that are done in windows and not by typing a command. Each has a second way (sim) for the test without a browser.
import { go, dev, reload } from './14-http.mjs';
const M = 'https://moorings.harbourline.lab', W = '.app-wake'; const both = (f, sim) => Object.assign(f, { sim });
const get = (m, url) => m.web.agent.fetch({ url, dest: 'document' });
// Wake: open the newest trace whose line contains a text, and in it a span
export const trace = async (u, op, span) => { await u.app('wake'); await u.p.locator(`${W} .apptabs button`).first().click(); await u.sleep(80); await u.p.locator(`${W} .wk-t`, { hasText: op }).first().click(); await u.sleep(100); if (span) await u.p.locator(`${W} .wk-r`, { hasText: span }).first().click(); await u.sleep(100); };
export default {
  '01-click-to-page/open': both((u) => go(u, M + '/'), async ({ m, st }) => { await get(m, M + '/'); st.set('tide.url', M + '/'); }),
  '01-click-to-page/count': async (u, c) => { await dev(u); await reload(u); await u.sleep(300); await u.ans('count', c.answer.v); },
  '01-click-to-page/trace': both((u) => trace(u, 'nginx: GET /'), async ({ st }) => st.set('wake.trace', 'nginx > moorings > postgresql GET / 200')),
};
