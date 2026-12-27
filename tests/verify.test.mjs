// Runs the command behind every answer in the Linux labs and checks that the lab accepts what it prints.
import { existsSync, readFileSync, readdirSync } from 'node:fs'; import yaml from 'js-yaml'; import { make } from './shell.test.mjs'; 
let n = 0, bad = 0;
for (const mod of readdirSync(new URL('../labs/', import.meta.url)).filter((x) => /^\d/.test(x) && x !== '01-how-computers-work')) { const D = new URL(`../labs/${mod}/`, import.meta.url);
  for (const l of readdirSync(D).filter((x) => /^\d/.test(x) && existsSync(new URL(x + '/lab.yaml', D)))) { const lab = yaml.load(readFileSync(new URL(l + '/lab.yaml', D), 'utf8')); if (lab.desktop.machine !== 'linux' || lab.desktop.kits?.length) continue; /* a lab with a kit has its own test in tests/mods */ const { run, w, sh } = make({ desktop: lab.desktop }); await w.ready; sh.sudoUntil = 9e15;
    for (const c of lab.checks) if (c.verify) { n++; let out = ''; for (const x of [].concat(c.verify)) out = await run(x); out = out.trim(); const v = out.toLowerCase(); const ok = c.accept.some((a) => (/^\/.*\/$/.test(a) && a.length > 9 && /[\\^$]/.test(a) ? new RegExp(a.slice(1, -1), 'i').test(v) : a.toLowerCase() === v)); if (!ok) { bad++; console.log(`${l}/${c.id}: "${out}" is not in ${JSON.stringify(c.accept)}`); } } } }
console.log(`${n} answers checked against the simulated server, ${bad} wrong`); process.exit(bad ? 1 : 0);
