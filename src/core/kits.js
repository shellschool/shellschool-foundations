// Kits: simulators that only some modules need (a Windows computer, a Python interpreter, a network...).
// Each lives in src/kits/<name>/index.js, is a separate download, and exports any of these:
//   machine(d)            builds the whole computer, for labs with "machine: <name>" in lab.yaml
//   setup(m, d)           adds things to the computer of a lab that has the kit in "kits: [...]"
//   apps                  { id: app }        windows, used like the built-in ones. Icons: src/kits/<name>/icons.js (always loaded, so keep it small)
//   commands              { name: fn }       extra Linux commands. Their manual: "man" in the same format as core/man.js
//   atoms                 { name: (machine, text, state) => true }   conditions for lab.yaml. The text is what stands in the brackets. A name that ends in Like may hold a /regular expression/
//   css                   text for a <style> element
// Everything is taken away again when the learner leaves the lab, so kits cannot disturb each other.
import { KITS } from '../gen/load.js'; import { APPS } from '../apps/index.js'; import { cmds } from './commands.js'; import { MAN, readMan } from './man.js';
let on = [], undo = [];
const put = (o, add) => { for (const [k, v] of Object.entries(add ?? {})) { const had = Object.hasOwn(o, k), old = o[k]; undo.push(() => { if (had) o[k] = old; else delete o[k]; }); o[k] = v; } };
export async function useKits(d) { const names = [...new Set([...(KITS[d.machine] ? [d.machine] : []), ...(d.kits ?? [])])]; const L = await Promise.all(names.map((n) => KITS[n]())); on = names.map((n, i) => ({ name: n, ...L[i] })); for (const k of on) { put(APPS, k.apps); put(cmds, k.commands); if (k.man) put(MAN, readMan(k.man)); if (k.css) { const s = document.createElement('style'); s.textContent = k.css; document.head.append(s); undo.push(() => s.remove()); } } }
export function dropKits() { for (const f of undo.reverse()) f(); undo = []; on = []; }
export const kitMachine = (d) => on.find((k) => k.name === d.machine)?.machine?.(d) ?? null;
export const kitSetup = (m, d) => { for (const k of on) if (k.name !== d.machine) k.setup?.(m, d); };
export const kitAtom = (n) => on.find((k) => k.atoms?.[n])?.atoms[n] ?? null;
