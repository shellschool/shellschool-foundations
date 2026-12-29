// The Foundations pages: the home page and one page for every module.
import { h, clear } from './dom.js';
import { line, appIcon } from './icons.js';
import { store } from '../core/store.js';
import { parts, MODS, brand, themeButton, labKey } from './chrome.js';
import { PLAN } from '../data/plan.js';
import FOOT from '../shell/foot.js'; import '../shell/lines.js';
// On shellschool.net every address starts at /. A copy that runs elsewhere links to the real site.
const HERE = location.pathname.startsWith('/tracks/foundations/'), U = (p) => (HERE ? '' : 'https://shellschool.net') + p;
const ALL = MODS.flatMap((m) => m.labs); const prog = (l) => parts(l, store.peek(labKey(l))); const solved = (l) => prog(l).full; const begun = (l) => Object.keys(store.peek(labKey(l))?.done ?? {}).length;
// On shellschool.net the finder (tracks and modules, press /) sits in the bar too. A copy that runs elsewhere works without it.
const finder = () => { const s = h('span.find-b'); if (!HERE) return s; const put = () => globalThis.ssFindButton && s.append(globalThis.ssFindButton()); if (globalThis.ssFindButton) put(); else { const x = document.getElementById('find-js') ?? document.head.appendChild(h('script', { id: 'find-js', src: '/assets/find.js' })); x.addEventListener('load', put); } return s; };
const LINKS = (cur) => [[U('/#tracks'), 'Tracks'], [U('/certifications/'), 'Certifications'], [U('/pricing/'), 'Pricing'], ['#/commands', 'Commands', cur === 'cmds'], ['https://discord.gg/6eKJEcJVRJ', 'Community', false, true]].map(([u, t, on, out]) => h('a', { href: u, class: on ? 'on' : '', target: out ? '_blank' : null, rel: out ? 'noopener' : null }, t));
const member = () => /(?:^|;\s*)ss-in=1/.test(document.cookie); // the session itself is in a cookie that scripts cannot read
// The same bar as on shellschool.net
const who = () => { const a = h('a.join', { href: U('/account/') }, 'My profile'), draw = (m) => { if (!m?.n) return; a.classList.add('who'); a.replaceChildren(h('img', { src: U(`/assets/stickers/${/^[a-z0-9-]+$/.test(m.a ?? '') ? m.a : 'foundations'}.svg`), alt: '', width: 30, height: 30 }), h('span', {}, String(m.n).trim().split(/\s+/)[0].slice(0, 18))); a.setAttribute('aria-label', `My profile, ${m.n}`); }; let c = null; try { c = JSON.parse(localStorage.getItem('ss-me')); } catch { } if (c) draw(c); if (!c || Date.now() - c.t > 6e5) fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' }).then((r) => r.json()).then((d) => { if (d?.step === 'in' && d.me) { const m = { n: d.me.name, a: d.me.avatar, t: Date.now() }; try { localStorage.setItem('ss-me', JSON.stringify(m)); } catch { } draw(m); } }).catch(() => { }); return a; }; // first name and picture, the same as on the site
export const nav = (cur) => h('header.top', {}, h('div.wrap', {}, brand(), h('nav', { ariaLabel: 'Main' }, LINKS(cur)), h('div.side', {}, finder(), themeButton(), member() ? who() : [h('a.login', { href: U('/login/') }, 'Log in'), h('a.join', { href: U('/signup/') }, 'Join free')], h('details.menu', {}, h('summary', { ariaLabel: 'Menu', html: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' }), h('div', {}, LINKS(cur), member() ? h('a', { href: U('/account/') }, 'My profile') : h('a', { href: U('/login/') }, 'Log in'))))));
// The same footer as every page of shellschool.net. src/shell is made there, by site-src/make.py.
export const foot = () => { const f = h('div', { html: FOOT.replaceAll('src="/assets/stickers/', 'src="stickers/').replaceAll('href="/', `href="${U('/')}`) }).firstElementChild; queueMicrotask(() => globalThis.ssLines(f.querySelector('canvas'))); return f; };

const pctOf = (m) => Math.floor(m.labs.reduce((a, l) => a + prog(l).pct, 0) / m.labs.length);
const badge = (n, size) => h('img', { src: `badges/${String(n).padStart(2, '0')}.svg`, width: size, height: size, alt: '', loading: 'lazy' });
// One badge for every module: colour when it is open, grey while it is being built.
const wall = (skip) => h('ul.bwall', {}, [...MODS.map((m) => [m.number, m]), ...PLAN.map((p) => [p[0], null, p])].sort((a, b) => a[0] - b[0]).filter(([, m]) => !skip || (m && m.id !== skip)).map(([n, m, p]) => { if (!m) return h('li.off', { title: p[2] }, badge(n, 160), h('b', {}, p[1]), h('small', {}, 'Coming')); const pc = pctOf(m); return h('li', {}, h('a', { href: `#/m/${m.id}` }, badge(n, 160), h('b', {}, m.title), h('small', {}, pc === 100 ? 'Complete' : pc ? `${pc}% done` : `${m.labs.length} labs`), pc && pc < 100 ? h('div.bar-p', {}, h('i', { style: { width: pc + '%' } })) : '')); }));

const about = (min) => { const n = min / 60; return `About ${n < 5 ? Math.round(n) : n < 40 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10} hours`; };
const mins = (L) => L.reduce((a, l) => a + l.estimated_minutes, 0);
// The header every page of shellschool.net has: badge, title, three numbers, two buttons.
const head = (img, title, sum, tag, facts, ...cta) => h('section.th', {}, img, h('div', {}, h('div.th-t', {}, h('h1', {}, title), tag), h('p.th-s', {}, sum), h('dl.facts', {}, facts.map(([t, v, s]) => h('div', {}, h('dt', {}, t), h('dd', {}, v, h('small', {}, s))))), h('div.cta', {}, cta)));

// The page of one module: its badge, its progress and its labs.
export function moduleView(root, m) {
  const d = m.labs.filter(solved).length, pct = pctOf(m), nx = m.labs.find((l) => !solved(l)) ?? m.labs[0];
  clear(root).append(nav(), h('main.wrap.one', {}, h('p.crumb', {}, h('a', { href: '#/' }, 'All Foundations modules')), head(badge(m.number, 300), m.title, m.summary, h('span.tag', {}, 'Open now'), [['Labs', m.labs.length, 'all hands-on'], ['Your progress', `${pct}%`, `${d} of ${m.labs.length} labs complete`], ['Study time', about(mins(m.labs)), 'in total']], h('a.btn.pri.big', { href: `#/m/${m.id}/${nx.id}` }, pct === 100 ? 'Play a lab again' : pct ? `Continue: ${nx.title}` : 'Start the first lab')), h('section.sub', {}, h('h2', {}, 'What you will learn'), labList(m)), h('section.sub', {}, h('h2', {}, 'More modules'), wall(m.id))), foot()); scrollTo(0, 0);
}
const labList = (m) => h('ol.labs', {}, m.labs.map((l, i) => { const r = store.peek(labKey(l)); const n = begun(l); return h('li', {}, h('a', { href: `#/m/${m.id}/${l.id}`, class: solved(l) ? 'ok' : prog(l).pct ? 'part' : '' }, h('span.ln', {}, solved(l) ? line('check', 18) : i + 1), h('span.lt', {}, h('b', {}, l.title), h('small', {}, l.summary)), h('span.la', { ariaHidden: 'true' }, l.desktop.apps.slice(0, 4).map((a) => appIcon(a, 24))), h('span.lm', {}, solved(l) ? `Score ${r.best}` : prog(l).pct ? h('span.l3', { title: 'Lesson, mission, quiz' }, h('i', { class: prog(l).read ? 'on' : '' }), h('i', { class: prog(l).mission === 1 ? 'on' : prog(l).n ? 'half' : '' }), h('i', { class: prog(l).quiz ? 'on' : '' }), `${prog(l).pct}%`) : `${l.estimated_minutes} min`))); }));

export function homeView(root) {
  const doneN = ALL.filter(solved).length; const last = ALL.find((l) => labKey(l) === store.data.last); const nxt = last && !solved(last) ? last : ALL.find((l) => !solved(l)) ?? ALL[0]; const fresh = !doneN && !last;
  const mods = h('section.sub', { id: 'modules' }, h('h2', {}, 'What you will learn'), h('p.lead', {}, PLAN.length ? 'Press a badge to see its labs. The grey ones are being built. Each opens when every lab in it has been played and tested.' : 'Press a badge to see its labs. Start at the top left: each module builds on the ones before it.'), wall());
  const hero = head(h('img', { src: 'badges/foundations.svg', width: 300, height: 300, alt: '' }), 'Foundations', 'Computers, Linux, Windows, networks, code, web and cryptography. Every other track builds on it, and it is free.', h('span.tag', {}, 'Open now'), [['Modules', PLAN.length ? `${MODS.length} open` : MODS.length, PLAN.length ? `of ${MODS.length + PLAN.length}, one topic each` : 'all open, one topic each'], ['Labs', ALL.length, doneN ? `${doneN} complete` : 'all hands-on'], ['Study time', about(mins(ALL)), 'in total']], h('a.btn.pri.big', { href: `#/m/${nxt.module}/${nxt.id}` }, fresh ? 'Start the first lab' : doneN === ALL.length ? 'Play a lab again' : `Continue: ${nxt.title}`), h('a.btn.big', { href: U('/account/') }, 'My progress'));
  clear(root).append(nav('home'), h('main.wrap.one', {}, h('p.crumb', {}, h('a', { href: U('/#tracks') }, 'All tracks')), hero, mods), foot()); scrollTo(0, 0);
}
