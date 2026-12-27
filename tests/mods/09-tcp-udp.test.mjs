// Plays every lab of the module in Node: the commands of the guide, every condition, every "verify". Then odd input for all consoles, filters and formats.
//   node tests/mods/09-tcp-udp.test.mjs [text]      only labs whose name contains the text
import { readdirSync, readFileSync, existsSync } from 'node:fs'; import { load, yaml, happen } from './08-harness.mjs'; import { overload } from '../../src/kits/net/events.js'; import { NODE, SEE, see } from './09-hands.mjs';
const D = new URL('../../labs/09-tcp-udp/', import.meta.url).pathname, only = process.argv[2] ?? ''; let bad = 0, n = 0; const fail = (t) => { bad++; console.log('FAIL ' + t); };
const guideOf = (f) => { const G = {}; let c = null; for (const l of readFileSync(f, 'utf8').split('\n')) { const m = /^## (\S+) > /.exec(l); if (m) G[(c = m[1])] = []; else if (l.startsWith('! ')) G[c].push(l.slice(2)); } return G; };
for (const d of readdirSync(D).filter((x) => /^\d/.test(x) && x.includes(only) && existsSync(D + x + '/lab.yaml'))) {
  const l = load(`${D}${d}/lab.yaml`), G = guideOf(`${D}${d}/guide.md`); l.see = see(l); l.idle(); const t0 = performance.now(); let k = 0; const say = [];
  for (const c of l.L.checks) { n++; const cid = `${d}/${c.id}`; const sim = c.type === 'simulated_state'; if (sim) { let early = false; try { early = l.st.test(c.condition); } catch (e) { fail(`${cid}: ${e.message}`); } if (early && !/^same$/.test(NODE[cid] ?? '')) fail(`${cid} is true before anything was done: ${c.condition}`); }
    if (SEE[cid]) { l.idle(1e6); const o = String(await SEE[cid](l)).trim(); if (!l.st.answer({ ...c, id: 's' + c.id }, o)) fail(`${cid}: the simulator says "${o}", accepted: ${c.accept.join(' | ')}`); }
    if (c.verify) { const o = (await l.run(c.verify)).trim(); if (!l.st.answer({ ...c, id: 'x' + c.id }, o)) fail(`${cid}: verify prints "${o}", accepted: ${c.accept.join(' | ')}`); }
    for (const x of G[c.id] ?? []) { const w = /^\[([\w-]+)\] ([\s\S]*)$/.exec(x); const o = await l.run(w ? w[2] : x, w?.[1]); say.push(`${w?.[1] ?? '$'}> ${w ? w[2] : x}\n${o}`); if (l.st.lines.at(-1).code && !/^(for|ping|traceroute|curl|nc|systemctl status|tracert|sudo arping|ssh) /.test((w ? w[2] : x).replace(/^sudo /, ''))) fail(`${cid}: "${x}" failed: ${o.slice(0, 300)}`); }
    if (typeof NODE[cid] === 'function') await NODE[cid](l); l.idle(2.5e6); if (sim) { let ok = false; try { ok = l.st.test(c.condition); } catch (e) { fail(`${cid}: ${e.message}`); } if (!ok) fail(`${cid} not reached: ${c.condition}`); } if (l.st.lab) l.st.done[c.id] = 1; overload(l.net, c.id); l.idle(l.net.cfg.floods || l.net.cfg.holds ? 6e6 : 1); for (const e of l.net.cfg.events ?? []) if (e.after === c.id) { happen(l.net, e); l.idle(3e6); } for (const a of l.net.cfg.attacks ?? []) if (a.after === c.id) { l.net.node(a.node).startSpoof(a.a, a.b); l.idle(1e6); } if (process.env.SHOW) { console.log(say.splice(0).join('\n')); } k++; }
  console.log(`${d}: ${k} tasks, ${Math.round(performance.now() - t0)} ms`);
}
if (!only || only === "tools") { const { tools } = await import("./09-tools.mjs"); bad += await tools(); }
console.log(`${n} tasks played, ${bad} wrong`); void yaml; process.exit(bad ? 1 : 0);
