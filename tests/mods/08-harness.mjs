// Runs a network lab without a browser: the real simulator, the real shell and the real conditions. Used by 08-networking.test.mjs, and handy for trying things out:
//   node tests/mods/08-harness.mjs labs/08-networking/09-arp/lab.yaml "ip n" "[sw1] show mac-table"
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'; import yaml from 'js-yaml'; import '../../src/core/commands-text.js'; import '../../src/core/commands-sys.js';
import { Shell, Incomplete, SyntaxErr } from '../../src/core/shell.js'; import { cmds, withHelp } from '../../src/core/commands.js'; import { MAN, readMan } from '../../src/core/man.js';
globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const G = new URL('../../src/gen/', import.meta.url); if (!existsSync(new URL('kits.js', G))) { mkdirSync(G, { recursive: true }); writeFileSync(new URL('kits.js', G), 'export const ICONS = {}, BOOKS = {}, TITLES = {};\n'); } if (!existsSync(new URL('load.js', G))) writeFileSync(new URL('load.js', G), 'export const MODULES = {}, KITS = {};\n');
const { build, linuxMachine, isLinux, happen } = await import('../../src/kits/net/machines.js'); const { atoms } = await import('../../src/kits/net/atoms.js'); const { commands } = await import('../../src/kits/net/commands.js'); const { ufw } = await import('../../src/kits/net/machines.js'); const { winLang, devLang } = await import('../../src/kits/net/consoles.js'); const { cliLang, isCli } = await import('../../src/kits/net/cli.js'); const manText = (await import('../../src/kits/net/mantext.js')).default;
Object.assign(cmds, commands, { ufw }); Object.assign(MAN, readMan(manText)); withHelp(); const { LabState } = await import('../../src/core/labstate.js');
export { atoms, readFileSync, yaml, happen };
const strip = (s) => s.replace(/\x1b\[[\d;]*m/g, ''); const texts = (x) => (typeof x === 'string' ? x : [x].flat(9).map((y) => (typeof y === 'string' ? y : y?.textContent ?? '')).join(''));
export function lab(desktop, L = { checks: [] }) {
  const m = build(desktop); const net = m.netsim, st = new LabState(L, m); const T = {}; const answers = [];
  st.atom = ((old) => function atom(a) { if (a[0] === '!') return !this.atom(a.slice(1).trim()); const q = /^(\w+)\((.*)\)$/s.exec(a); return q && atoms[q[1]] ? !!atoms[q[1]](m, q[2], this) : old.call(this, a); })(LabState.prototype.atom);
  const term = (add) => ({ cols: 100, write: (s) => add(texts(s)), clear() {}, ask: async (p) => { add(texts(p)); return answers.shift() ?? 'shellschool'; }, pager: async (t) => add(texts(t)), nano: async () => {} });
  const linux = (mm) => { const sh = new Shell({ ...mm, user: mm.user, cmds, missing: mm.missing ?? [] }); sh.note = (...a) => st.note(...a); return sh; };
  const run = async (line, app = 'terminal') => { await net.ready; let out = ''; const add = (s) => { out += s; }; let s = T[app]; const n = app === 'terminal' ? m.netme : net.node(app); if (!n) throw new Error(`no device ${app}`);
    if (!s) { if (isLinux(n)) { if (!n.machine) linuxMachine(net, n, { banner: false, ...(net.cfg.devices?.[app]?.linux ?? {}) }); s = T[app] = linux(app === 'terminal' ? m : n.machine()); s.linux = true; } else s = T[app] = (n.os === 'windows' ? winLang(n) : isCli(n) ? cliLang(n) : devLang(n)).start(term(add), (...a) => st.note(...a)); } s.term = term(add); if (app === 'terminal') m.sh = s;
    try { await s.run(line); } catch (e) { if (e instanceof SyntaxErr) add('bash: ' + e.message + '\n'); else if (e instanceof Incomplete) add('<more>'); else throw e; } st.note('line', line, s.code, strip(out)); await 0; return strip(out); };
  return { m, net, st, run, answers, idle: (us = 3e6) => net.sim.run(net.sim.now + us, 3e5) };
}
export const load = (f) => { const L = { checks: [], ...yaml.load(readFileSync(f, 'utf8')) }; return { ...lab(L.desktop, L), L }; };
if (process.argv[1].endsWith('08-harness.mjs')) { const l = load(process.argv[2]); l.idle(); for (const x of process.argv.slice(3)) { const w = /^\[([\w-]+)\] ([\s\S]*)$/.exec(x); if (x.startsWith('? ')) { console.log(x, '=>', l.st.test(x.slice(2))); continue; } console.log(`${w ? w[1] : '$'}> ${w ? w[2] : x}`); const t0 = performance.now(); console.log(await l.run(w ? w[2] : x, w?.[1])); if (process.env.TIME) console.log(`(${Math.round(performance.now() - t0)} ms, sim ${(l.net.sim.now / 1e6).toFixed(3)} s)`); } }
