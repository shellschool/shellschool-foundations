// node scripts/labs.mjs <built labs> <folder of the login server>
// The lab texts are served by the login server, never by the public site. The files of the version before stay for one more release,
// so a page that is still open, or that is updated a minute earlier than the server, finds what it asks for.
import { readdirSync, mkdirSync, renameSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'; import { join } from 'node:path';
const [, , from, to] = process.argv; mkdirSync(to, { recursive: true }); const now = readdirSync(from), list = join(to, 'current.txt'), before = existsSync(list) ? readFileSync(list, 'utf8').split('\n').filter(Boolean) : [], same = before.length === now.length && before.every((f) => now.includes(f));
for (const f of now) renameSync(join(from, f), join(to, f)); rmSync(from, { recursive: true }); if (!same) { for (const f of readdirSync(to)) if (f.endsWith('.json') && !now.includes(f) && !before.includes(f)) rmSync(join(to, f)); writeFileSync(list, now.sort().join('\n') + '\n'); } console.log(`${now.length} lab files for the login server`);
