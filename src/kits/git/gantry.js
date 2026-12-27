// gantryctl: the command line tool of an invented cloud service, for the labs about leaked keys.
// desktop.git.gantry: {keys: [{id, name, value, days, log: [[days, ip, what], ...]}]}
import { NOW } from '../../core/world-linux.js'; const day = (d) => new Date(NOW - d * 864e5).toISOString().slice(0, 16).replace('T', ' '); const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const newKey = () => 'GTKA' + Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => A[x % 32]).join('');
export const setupGantry = (m, d) => { m.gantry = { keys: (d.keys ?? []).map((k) => ({ state: 'active', log: [], ...k })) }; };
const USE = 'Usage: gantryctl keys <command>\n\nCommands:\n  list             show all access keys of this account\n  log ID           show from where a key was used\n  create NAME      make a new key, and print it once\n  revoke ID        switch a key off for ever\n';
export const gantryctl = (c) => {
  const g = c.vfs.gantryOf?.() ?? null; const [a, b, id] = c.args; if (!g) { c.err('gantryctl: not signed in\n'); return 1; } if (!a || a === '--help' || a === 'help') { c.out(USE); return 0; } if (a === '--version') { c.out('gantryctl 5.2.0\n'); return 0; } if (a !== 'keys') { c.err(`gantryctl: unknown command "${a}"\n${USE}`); return 2; }
  const find = () => { if (!id) { c.err(`gantryctl: keys ${b} needs an ID. See: gantryctl keys list\n`); return null; } const k = g.keys.find((x) => x.id === id || x.value === id || x.name === id); if (!k) c.err(`gantryctl: there is no key "${id}"\n`); return k; };
  if (!b || b === 'list') { c.out('ID     NAME               KEY           STATE     CREATED            LAST USED\n' + g.keys.map((k) => `${k.id.padEnd(6)} ${k.name.padEnd(18)} ${k.value.slice(0, 8)}****  ${k.state.padEnd(8)}  ${day(k.days ?? 0).padEnd(17)}  ${k.log.length ? `${day(k.log.at(-1)[0])} from ${k.log.at(-1)[1]}` : 'never'}\n`).join('')); c.sh.note('gantry', 'list'); return 0; }
  if (b === 'log') { const k = find(); if (!k) return 1; c.out(k.log.length ? k.log.map(([d, ip, w]) => `${day(d)}  ${ip.padEnd(15)}  ${w}\n`).join('') : 'This key was never used.\n'); c.sh.note('gantry', 'log'); return 0; }
  if (b === 'revoke') { const k = find(); if (!k) return 1; if (k.state === 'revoked') { c.out(`Key ${k.id} is revoked already.\n`); return 0; } k.state = 'revoked'; c.out(`Key ${k.id} (${k.name}) is revoked. Programs that use it stop working now.\n`); c.sh.note('gantry-revoked', k.id); return 0; }
  if (b === 'create') { if (!id) { c.err('gantryctl: keys create needs a name\n'); return 1; } const k = { id: 'k' + (g.keys.length + 1), name: id, value: newKey(), state: 'active', days: 0, log: [] }; g.keys.push(k); c.out(`Created key ${k.id} (${id}):\n\n  ${k.value}\n\nThis is the only time it is shown. Keep it in a secret store, not in a repository.\n`); c.sh.note('gantry-created', id); return 0; }
  c.err(`gantryctl: unknown command "keys ${b}"\n${USE}`); return 2;
};
