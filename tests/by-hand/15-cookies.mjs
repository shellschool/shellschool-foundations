// Tasks of "Cookies, sessions and tokens" that are done in windows and not by typing a command
import { typeIn } from '../auto.mjs'; import { go, dev, row, reload, inPage, menu } from './14-http.mjs';
const T = '.app-tide'; const still = (u) => u.p.waitForFunction(() => { const t = __lab.machine.web.ui.tide?.tab; return t && !t.busy; }, null, { timeout: 20000 });
const ask = async (u, v) => { await u.p.waitForSelector('.dlg'); if (v !== undefined) await u.p.fill('.dlg .dlg-i', v); await u.p.click('.dlg [type=submit]'); await u.sleep(250); };
const store = async (u, k = 'cookies') => { await dev(u, 'store'); await u.p.click(`${T} .dv-ch.v [data-s=${k}]`); await u.sleep(120); };
const setValue = async (u, name, v, k = 'cookies') => { await store(u, k); await u.p.locator(`${T} .dv-t tr`, { hasText: name }).first().locator('.at').first().click(); await ask(u, v); };
const tideMenu = async (u, text) => { await u.app('tide'); await u.p.click(`${T} .td-bar [aria-label=Menu]`); await menu(u, text); await u.sleep(150); };
export { go, dev, row, reload, inPage, menu, still, ask, store, setValue, tideMenu };
const F = 'https://ferry.harbourline.lab', K = 'https://bakery.harbourline.lab';
export const fill = async (u, f, i = -1) => { const P = inPage(u); for (const [k, v] of Object.entries(f)) await P.locator(`[name=${k}]`).first().fill(v); const b = P.locator('button'); await (i < 0 ? b.last() : b.nth(i)).click(); await u.sleep(250); await still(u); await u.sleep(200); };
const bake = async (u, line, at = '/') => { await go(u, K + at); await fill(u, { line }); };
const clock = async (u, t = '+1 hour') => { await store(u); await u.p.locator(`${T} .dv-clk button`, { hasText: t }).click(); await u.sleep(250); };
const BR = 'https://bridge.harbourline.lab', GI = 'https://gifts.example';
export const cmds = async (u, c, p) => { await u.app('terminal'); for (const x of c.answer.cmds) await typeIn(p, 'terminal', x); };
export const signIn = async (u, name = 'mary', password = 'Lantern-Quay-7', base = BR) => { await go(u, base + '/login'); await fill(u, { user: name, password }); };
export const js = async (u, code) => { await dev(u, 'con'); await u.p.fill(`${T} .dv-in input`, code); await u.p.press(`${T} .dv-in input`, 'Enter'); await u.sleep(350); };
export const link = async (u, text) => { await inPage(u).locator('a', { hasText: text }).first().click(); await u.sleep(250); await still(u); await u.sleep(250); };
const RACE = 'race=1; Max-Age=60; Expires=Wed, 01 Jan 2031 00:00:00 GMT', FAR = 'forever=1; Path=/; Max-Age=315360000', SIGN = 'sign=open; Path=/; Domain=bakery.harbourline.lab';
// The same without a window, for tests/mods/15-cookies.test.mjs: (W, c) => {}, W = { net, nav, form, type, st, m }
const ck = (W, n) => W.net.agent.jar.list.find((c) => c.name === n); const reopen = (W) => { const J = W.net.agent.jar; J.list = J.list.filter((c) => c.expires !== null); };
const run = async (W, c) => { for (const x of c.answer.cmds) await W.type(x); }; const login = (W, user = 'mary', password = 'Lantern-Quay-7', base = BR) => W.form(base + '/login', { user, password }); const img = (W, url, from) => W.net.agent.fetch({ url, dest: 'image', origin: new URL(from).origin, referrer: from + '/', top: new URL(from).hostname });
const conf = (after) => async (W, c) => { await run(W, c); await login(W); await after?.(W); }, hop = (W) => W.nav(BR + '/', { origin: GI, referrer: GI + '/' });
const wbake = (W, line, at = '/bake') => W.form(K + at, { line });
const AD = 'https://pixel.adwave.example', ad = (W, host, page) => img(W, `${AD}/ad.svg?site=${host}&page=${page}`, 'https://' + host); const talk = (W, host, nu) => W.net.agent.fetch({ url: 'https://chat-dock.example/box' + (nu ? '?new=1' : ''), method: 'POST', body: 'name=Lily', headers: [['Content-Type', 'application/x-www-form-urlencoded']], dest: 'iframe', origin: 'https://chat-dock.example', top: host, crossTop: true });
export const WITHOUT = {
  '05-server-sessions/sign': (W) => login(W), '05-server-sessions/end': async (W, c) => { await login(W); await run(W, c); await W.nav(BR + '/'); },
  '04-third-party-cookies/visit': (W) => ad(W, 'harbour-times.example', '/storm'), '04-third-party-cookies/collect': async (W) => { await ad(W, 'sea-kitchen.example', '/fish-pie'); await ad(W, 'tide-table.example', '/today'); const x = await W.nav(AD + '/me'); if (!/cooking, sailing|weather, cooking/.test(x.body)) throw new Error('no interests'); }, '04-third-party-cookies/block': async (W) => { W.net.agent.third = 'block'; W.net.agent.jar.clear(); await ad(W, 'harbour-times.example', '/storm'); },
  '04-third-party-cookies/chat': (W) => talk(W, 'harbour-times.example'), '04-third-party-cookies/chips': (W) => talk(W, 'sea-kitchen.example', 1), '04-third-party-cookies/jars': async (W) => { await talk(W, 'tide-table.example', 1); if (W.net.agent.jar.list.filter((c) => c.name === 'chat_name').length !== 2) throw new Error('not two jars'); },
  '03-cookie-protection/plain': async (W) => { await login(W); await W.nav('http://bridge.harbourline.lab/'); }, '03-cookie-protection/script': (W) => W.st.set('console.result', '"bridge_sid=1"'), '03-cookie-protection/safe': async (W) => { await login(W); await W.nav('http://bridge.harbourline.lab/'); }, '03-cookie-protection/httponly': conf(), '03-cookie-protection/blind': (W) => W.st.set('console.result', '""'),
  '03-cookie-protection/none': conf((W) => img(W, BR + '/badge.svg', GI)), '03-cookie-protection/strict': conf(hop), '03-cookie-protection/lax': conf(hop), '03-cookie-protection/prefix': conf(), '03-cookie-protection/broken': conf(), '03-cookie-protection/back': conf(),
  '02-set-cookie/first': (W) => wbake(W, 'colour=blue; Path=/'), '02-set-cookie/gone': (W) => { reopen(W); W.st.set('tide.restarts', 1); }, '02-set-cookie/maxage': (W) => wbake(W, 'theme=dark; Path=/; Max-Age=3600'), '02-set-cookie/clock': (W) => { W.net.skip(36e5); W.st.set('clock.skip', 3600); },
  '02-set-cookie/path': async (W) => { await wbake(W, 'oven=hot; Path=/oven'); await W.nav(K + '/oven/show'); await W.nav(K + '/show'); }, '02-set-cookie/host': async (W) => { await wbake(W, SIGN); await W.nav('https://window.bakery.harbourline.lab/show'); }, '02-set-cookie/foreign': (W) => wbake(W, 'x=1; Domain=sea-kitchen.example'), '02-set-cookie/ending': (W) => wbake(W, 'x=1; Domain=lab'), '02-set-cookie/remove': (W) => wbake(W, 'sign=; Path=/; Domain=bakery.harbourline.lab; Max-Age=0'),
  '01-the-web-forgets/browser': async (W) => { for (let i = 0; i < 3; i++) await W.nav(F + '/'); },
  '01-the-web-forgets/change': async (W) => { ck(W, 'visits').value = '99'; W.st.set('dev.cookie', 'visits'); await W.nav(F + '/'); },
  '01-the-web-forgets/seal': async (W) => { await W.nav(F + '/points'); ck(W, 'points').value = ck(W, 'points').value.replace('40.', '4000.'); await W.nav(F + '/points'); },
  '01-the-web-forgets/reopen': async (W) => { reopen(W); },
};
const HT = 'https://harbour-times.example', SK = 'https://sea-kitchen.example', TT = 'https://tide-table.example';
const talkTo = async (u, base) => { await go(u, base + '/help'); await u.sleep(300); const F = inPage(u).frameLocator('iframe'); await F.locator('[name=name]').fill('Lily'); await F.locator('button').click(); await u.sleep(700); };
const after = (f) => async (u, c, p) => { await cmds(u, c, p); await signIn(u); await f?.(u); };
export default {
  '05-server-sessions/sign': async (u) => { await signIn(u); await store(u); }, '05-server-sessions/end': async (u, c, p) => { await signIn(u); await cmds(u, c, p); await go(u, BR + '/'); },
  '04-third-party-cookies/visit': async (u, c) => { await go(u, HT + '/storm'); await row(u, 'ad.svg', 'cookies'); await u.ans('visit', c.answer.v); }, '04-third-party-cookies/collect': async (u) => { await go(u, SK + '/fish-pie'); await go(u, TT + '/today'); await go(u, AD + '/me'); }, '04-third-party-cookies/block': async (u) => { await tideMenu(u, 'Block third-party'); await tideMenu(u, 'Clear all cookies'); await go(u, HT + '/storm'); },
  '04-third-party-cookies/still': async (u, c) => { await go(u, AD + '/me'); await u.ans('still', c.answer.v); }, '04-third-party-cookies/chat': (u) => talkTo(u, HT), '04-third-party-cookies/chips': (u) => talkTo(u, SK), '04-third-party-cookies/jars': async (u, c) => { await talkTo(u, TT); await store(u); await u.ans('jars', c.answer.v); }, '04-third-party-cookies/click': async (u, c) => { await go(u, HT + '/'); await link(u, 'best fish pie'); await u.ans('click', c.answer.v); },
  '03-cookie-protection/plain': async (u) => { await signIn(u); await go(u, 'http://bridge.harbourline.lab/'); }, '03-cookie-protection/script': (u) => js(u, 'document.cookie'), '03-cookie-protection/safe': async (u) => { await signIn(u); await go(u, 'http://bridge.harbourline.lab/'); }, '03-cookie-protection/httponly': after(), '03-cookie-protection/blind': (u) => js(u, 'document.cookie'),
  '03-cookie-protection/default': async (u, c) => { await go(u, GI + '/'); await row(u, 'badge.svg', 'cookies'); await u.ans('default', c.answer.v); }, '03-cookie-protection/none': after((u) => go(u, GI + '/')), '03-cookie-protection/strict': after(async (u) => { await go(u, GI + '/'); await link(u, 'Open your'); }), '03-cookie-protection/lax': after(async (u) => { await go(u, GI + '/'); await link(u, 'Open your'); }),
  '03-cookie-protection/prefix': after(), '03-cookie-protection/broken': after(), '03-cookie-protection/back': after(),
  '02-set-cookie/first': (u) => bake(u, 'colour=blue; Path=/'), '02-set-cookie/session': async (u, c) => { await store(u); await u.ans('session', c.answer.v); }, '02-set-cookie/gone': (u) => tideMenu(u, 'Close and reopen'), '02-set-cookie/maxage': (u) => bake(u, 'theme=dark; Path=/; Max-Age=3600'), '02-set-cookie/clock': (u) => clock(u),
  '02-set-cookie/both': async (u, c) => { await bake(u, RACE); await u.ans('both', c.answer.v); }, '02-set-cookie/limit': async (u, c) => { await bake(u, FAR); await u.ans('limit', c.answer.v); }, '02-set-cookie/path': async (u) => { await bake(u, 'oven=hot; Path=/oven'); await go(u, K + '/oven/show'); await go(u, K + '/show'); }, '02-set-cookie/default': async (u, c) => { await bake(u, 'tray=2', '/oven/'); await u.ans('default', c.answer.v); },
  '02-set-cookie/host': async (u) => { await bake(u, SIGN); await go(u, 'https://window.bakery.harbourline.lab/show'); }, '02-set-cookie/foreign': async (u) => { await bake(u, 'x=1; Domain=sea-kitchen.example'); await row(u, '/bake', 'cookies'); }, '02-set-cookie/ending': (u) => bake(u, 'x=1; Domain=lab'), '02-set-cookie/remove': (u) => bake(u, 'sign=; Path=/; Domain=bakery.harbourline.lab; Max-Age=0'),
  '01-the-web-forgets/browser': async (u) => { await go(u, F + '/'); await reload(u); await reload(u); },
  '01-the-web-forgets/change': async (u) => { await setValue(u, 'visits', '99'); await reload(u); },
  '01-the-web-forgets/seal': async (u) => { await go(u, F + '/points'); await setValue(u, 'points', '4000.abc'); await reload(u); },
  '01-the-web-forgets/reopen': async (u, c) => { await tideMenu(u, 'Close and reopen'); await go(u, F + '/who'); await store(u); await u.ans('reopen', c.answer.v); },
};
void [row, inPage, still];
