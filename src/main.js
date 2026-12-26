import { h, clear } from './ui/dom.js';
import { homeView, nav, foot } from './ui/home.js';
import { labView } from './ui/labview.js';
import { guideView } from './apps/guide.js';
import { MAN } from './core/man.js';
import { findLab } from './ui/chrome.js';
const root = document.getElementById('app'); let leave = null;
function go(hash, force) { if (location.hash === hash && force) route(); else location.hash = hash; }
function route() {
  leave?.(); leave = null; const [, a, b, c] = location.hash.split('/'); document.body.className = '';
  if (a === 'm' && c) { const f = findLab(b, c); if (f?.[1]) { document.title = `${f[1].title} | Shell School`; document.body.className = 'in-lab'; scrollTo(0, 0); leave = labView(root, f[0], f[1], go); return; } }
  if (a === 'commands') { document.title = 'Linux command reference | Shell School'; const g = guideView(null); if (b) g.show(decodeURIComponent(b)); clear(root).append(nav('cmds'), h('main.wrap.ref', {}, h('h1', {}, 'Linux command reference'), h('p.lead', {}, `${Object.keys(MAN).length} commands with their options and examples. All of them work in the lab terminal.`), g.el), foot()); scrollTo(0, 0); return; }
  document.title = 'Foundations | Shell School'; leave = homeView(root, go, a === 'm' ? b : null);
}
addEventListener('hashchange', route); route();
