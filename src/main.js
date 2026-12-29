import { h, clear } from './ui/dom.js';
import { homeView, moduleView, nav, foot } from './ui/home.js';
import { labView } from './ui/labview.js';
import { lockView } from './ui/lock.js';
import { guideView, bookOf } from './apps/guide.js';
import { store } from './core/store.js';
import { MAN } from './core/man.js';
import { MODS, findLab, loadModule } from './ui/chrome.js';
import { useKits, dropKits } from './core/kits.js';
import { BOOKS, TITLES } from './gen/kits.js';
const root = document.getElementById('app'); let leave = null, turn = 0;
function go(hash, force) { if (location.hash === hash && force) route(); else location.hash = hash; }
async function route() {
  leave?.(); leave = null; dropKits(); const now = ++turn; const [, a, b, c] = location.hash.split('/'); document.body.className = '';
  if (a === 'm' && c) { const f = findLab(b, c); if (f?.[1]) { document.title = `${f[1].title} | Shell School`; document.body.className = 'in-lab'; scrollTo(0, 0); const wait = setTimeout(() => clear(root).append(h('div.bootup', { role: 'status', ariaLabel: 'Starting the computer' }, h('div.bu-card', {}, h('p.bu-h', {}, h('b', {}, '>_'), ' shellschool'), ['loading the lesson', 'unpacking the tools', 'starting the computer'].map((x, i) => h('p.bu-l', { style: `--i:${i}` }, h('span', {}, '[ ok ]'), ' ' + x)), h('p.bu-l.last', { style: '--i:3' }, h('span', {}, '[ .. ]'), ' opening your desk', h('i')), h('div.bu-bar', {}, h('i'))))), 250); try { const M = await loadModule(b), L = M.labs.find((l) => l.id === c); if (now !== turn) return; await useKits(L.desktop); if (now !== turn) return; leave = labView(root, M, L, go); } catch (e) { if (now !== turn) return; if (e.need) return lockView(root, f[0], f[1], e.need); console.error(e); clear(root).append(h('div.loading', { role: 'alert' }, h('p', {}, 'This lab could not be loaded. Check your internet connection and try again.'), h('button.btn.pri', { type: 'button', onClick: () => location.reload() }, 'Try again'))); } finally { clearTimeout(wait); } return; } }
  if (a === 'commands' || a === 'reference') { // #/commands/<linux command>, #/reference/<book>/<entry>
    let book, id = 'linux', at = b; if (a === 'reference' && BOOKS[b]) { id = b; at = c; try { book = bookOf(await BOOKS[b]()); } catch (e) { console.error(e); id = 'linux'; at = null; } if (now !== turn) return; } const name = book?.title ?? 'Linux'; document.title = `${name} command reference | Shell School`; const g = guideView(null, book); if (at) g.show(decodeURIComponent(at));
    const tabs = Object.keys(BOOKS).length ? h('nav.books', { ariaLabel: 'References' }, [['linux', 'Linux', '#/commands'], ...Object.entries(BOOKS).map(([k]) => [k, TITLES[k] ?? k, `#/reference/${k}`])].map(([k, t, u]) => h('a', { href: u, class: k === id ? 'on' : '', ariaCurrent: k === id ? 'page' : null }, t))) : '';
    clear(root).append(nav('cmds'), h('main.wrap.ref', {}, h('h1', {}, `${name} command reference`), h('p.lead', {}, `${Object.keys(book?.MAN ?? MAN).length} commands with their options and examples. All of them work in the labs.`), tabs, g.el), foot()); scrollTo(0, 0); return;
  }
  const M = a === 'm' && MODS.find((x) => x.id === b); if (M) { document.title = `${M.title} | Shell School`; moduleView(root, M); return; }
  document.title = 'Foundations | Shell School'; homeView(root, go);
}
addEventListener('hashchange', route); route();
// Logged-in learners: keep the progress in their account too. Nothing is loaded for anyone else.
if (/(?:^|;\s*)ss-in=1/.test(document.cookie)) { const at = '/assets/accounts/sync.js'; import(at).then((m) => m.start(store)).catch(() => { /* the labs work without it */ }); }
