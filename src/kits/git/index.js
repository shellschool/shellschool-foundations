// Kit "git": Git 2.43 for the simulated Linux computer, the code hosting site Boatyard in a browser window, a live picture of the repository, and an authenticator app.
// Use it with "kits: [git]" in lab.yaml. Its options stand under desktop.git:
//   config      {user.name: "...", ...}  goes into ~/.gitconfig
//   repos       [{path, owner, bare, branch, clone: "/path" or "hub:owner/name", url, days, steps, config, stage: {file: text}, work: {file: text or null}, hooks: {name: text}}]   see seed.js for the steps
//   hub         the content of Boatyard: {me, users, repos, react...}, see hub.js
// Files: bytes.js (hashes, zlib), diff.js, repo.js (objects, refs, index, config), work.js (folder, merge), cmd.js + flow.js + seq.js + tags.js + hist.js + plumb.js + net.js (the commands), sign.js, seed.js, hub.js (server), ci.js + yaml.js (workflows), site.js + sitelib.js + pages-*.js + sitecss.js (its pages), graph.js, auth.js.
import { git } from './cmd.js'; import './flow.js'; import './seq.js'; import './tags.js'; import './hist.js'; import './plumb.js'; import './sign.js'; import { ssh } from './net.js';
import { small } from '../../ui/dom.js'; import { local, whoOf } from './seed.js'; import { setConf } from './repo.js'; import { Hub } from './hub.js'; import { atoms } from './atoms.js'; import { graph, css as gcss } from './graph.js'; import { boatyard, authapp, css as scss } from './site.js';
import { MAN, CATS, readMan } from '../../core/man.js'; import * as book from './man.js'; import { KEYS } from '../../apps/guide.js';
export { atoms }; export const man = book.default; let hub = null; const wrap = (f) => async (c) => { c.sh.hub ??= hub; const r = await f(c); if (hub && !hub.m.desk && c.sh.vars.CI !== 'true') await hub.ci.busy; return r; };
export const commands = { git: wrap(git), ssh: wrap(ssh) };
export const apps = { gitgraph: graph, boatyard, authapp };
export const css = gcss + scss;
function arrange(desk) { // the picture above, the terminal below
  let n = 0; const t = setInterval(() => { const W = desk.wm?.wins ?? []; const a = W.find((w) => w.app === 'gitgraph'), b = W.find((w) => w.app === 'terminal'); if (++n > 50 || !desk.wm) clearInterval(t); if (!a || !b) return; clearInterval(t); if (small()) return; const A = desk.wm.area(); const x = A.x + 100, w = Math.min(A.w - 116, 1000), h1 = Math.max(240, Math.floor(A.h * 0.4)); if (A.w < 700) return; for (const [q, r] of [[a, { x, y: A.y + 6, w, h: h1 }], [b, { x, y: A.y + h1 + 14, w, h: Math.max(250, A.h - h1 - 92) }]]) { Object.assign(q, r); desk.wm.place(q); } }, 40); }
export function setup(m, d) {
  if ((d.open ?? []).includes('gitgraph') && (d.open ?? []).includes('terminal')) m.started = ({ desk, state }) => { m.desk = desk; m.st = state; arrange(desk); }; else m.started = ({ desk, state }) => { m.desk = desk; m.st = state; };
  const o = d.git ?? {}; m.user ??= d.user ?? 'learner'; const who = whoOf(m, m.user); hub = m.hub = null;
  if (o.config !== false) { let t = ''; for (const [k, v] of Object.entries(o.config ?? { 'user.name': 'Learner', 'user.email': 'learner@harbourline.lab', 'init.defaultBranch': 'main' })) t = setConf(t, k, String(v)); if (t) m.vfs.put(who.home + '/.gitconfig', { data: t, owner: m.user, mode: 0o664 }); }
  if (o.hub) { hub = m.hub = new Hub(m, o.hub); Object.defineProperty(m.hub, 'state', { get: () => m.st ?? { note: (k, v) => m.note?.(k, v) } }); }
  for (const r of o.repos ?? []) local(m, r, hub); hub?.later(); m.gitDir = o.show ?? o.repos?.[0]?.path ?? null;
  const B = readMan(book.default); m.book = { title: 'Git and Linux', symsTitle: book.symsTitle, first: book.first, MAN: { ...B, ...Object.fromEntries(Object.entries(MAN).filter(([k]) => !(k in B))) }, CATS: [...new Set(Object.values(B).map((x) => x.cat)), ...CATS], KEYS, SYMS: book.SYMS };
  const n = m.vfs.tryGet('/usr/bin'); if (n && !n.c.has('git')) m.vfs.put('/usr/bin/git', { data: '\x7fELF git', bin: true, mode: 0o755 });
}
