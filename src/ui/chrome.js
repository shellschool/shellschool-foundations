// Bits shared by every page: brand, theme, sound and lab ordering.
import { h } from './dom.js';
import { line } from './icons.js';
import { soundOn, setSound } from './sound.js';
import MODS from '../gen/index.json' with { type: 'json' };
import { LABS } from '../gen/load.js';
export { MODS }; // titles and numbers only. loadModule brings the lessons, tasks and quizzes
// On shellschool.net the data comes through the login server. Without a login it answers 401 or 403 with a reason, and e.need carries it to the page.
const DATA = location.pathname.startsWith('/tracks/') ? '/labs/foundations/' : 'labs/', full = {};
async function fetchLabs(id) { const r = await fetch(DATA + LABS[id], { credentials: 'same-origin' }); if (r.ok) return r.json(); const e = new Error(`labs: ${r.status}`); if (r.status === 401 || r.status === 403) e.need = (await r.json().catch(() => ({}))).error ?? 'out'; throw e; }
export const loadModule = (id) => (full[id] ??= fetchLabs(id).catch((e) => { delete full[id]; throw e; }));
export const labKey = (l) => `${l.module}/${l.id}`;
export const findLab = (m, l) => { const M = MODS.find((x) => x.id === m); return M && [M, M.labs.find((x) => x.id === l)]; };
export const nextLab = (mod, lab) => mod.labs[mod.labs.indexOf(lab) + 1] ?? MODS[MODS.findIndex((m) => m.id === mod.id) + 1]?.labs[0] ?? null;
// A lab has three parts: the lesson is read, every task is done, every quiz question is answered. Only all three together are 100%.
export const parts = (l, r) => { const n = Object.keys(r?.done ?? {}).filter((k) => l.checks.some((c) => c.id === k)).length; const m = r?.solved ? 1 : n / l.checks.length; return { read: !!r?.read, n, mission: m, quiz: !!r?.quiz, pct: Math.floor((r?.read ? 20 : 0) + m * 60 + (r?.quiz ? 20 : 0)), full: !!(r?.read && m === 1 && r?.quiz) }; };
const svg = { sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>', moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>' };
export function themeButton() { const g = () => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${document.documentElement.dataset.theme === 'light' ? svg.sun : svg.moon}</svg>`; const b = h('button.ib', { type: 'button', ariaLabel: 'Switch between dark and light', title: 'Dark or light', html: g(), onClick: () => { const n = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; document.documentElement.dataset.theme = n; try { localStorage.setItem('ss-theme', n); } catch { /* fine */ } b.innerHTML = g(); } }); return b; }
export function soundButton() { const b = h('button.ib', { type: 'button', ariaLabel: 'Sound', title: 'Sound on or off', onClick: () => { setSound(!soundOn()); dispatchEvent(new Event('ss-sound')); } }); const d = () => b.replaceChildren(line(soundOn() ? 'sound' : 'mute', 18)); d(); addEventListener('ss-sound', d); return b; }
export const brand = (href = 'https://shellschool.net/') => h('a.brand', { href }, h('span.glyph', {}, '>_'), h('span.bt', {}, 'Shell', h('span.school', {}, 'School')));
