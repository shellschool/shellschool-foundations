// Kit "project": an application of the kit "secure" as a project with a Git history, and tools that look at the whole folder.
//   kits: [git, project, python, web, secure]      in this order
//   desktop.project.history: postroom      the folder ~/postroom begins as a repository with the steps of secure/apps/postroom.js
//   desktop.git.hub.repos[].steps: boathire      the same for a repository on Boatyard. The kit "project" must stand before "git" for it
// Commands: gitleaks (leaks.js), bandit (bandit.js)
import { local } from '../git/seed.js'; import { gitleaks } from './leaks.js'; import { banditCmd } from './bandit.js'; import * as POST from '../secure/apps/postroom.js'; import * as BOAT from '../secure/apps/boathire.js';
const HIST = { postroom: POST.STEPS, boathire: BOAT.STEPS }; export const commands = { gitleaks, bandit: banditCmd }; export const apps = {};
export const man = String.raw`
#Security
gitleaks|find secrets in files and in the history|gitleaks dir [folder] [-v] / gitleaks git [folder] [-v] [--staged]|dir~the files as they are now;git~every commit;--staged~only what the next commit will contain;-v~show each finding;--redact~do not print the secret itself;-r FILE~write a report as JSON|gitleaks dir -v~Is there a secret in this folder?;gitleaks git --staged --redact~For a hook that runs before each commit
bandit|read Python code and find dangerous places|bandit [-r] [-l] [-t TESTS] [-s SKIPS] files...|-r~with all subfolders;-ll~only severity Medium and High;-lll~only High;-t B602~only this test;-s B404~without this test;-q~quiet;-f json~for other programs|bandit -r .~Read the whole project;bandit -r . -ll~Only the more serious findings
`;
export function setup(m, d) { for (const r of [...(d.git?.hub?.repos ?? []), ...(d.git?.repos ?? [])]) if (typeof r.steps === 'string') r.steps = HIST[r.steps]; const h = d.project?.history; if (h) { const p = `${m.home ?? '/home/learner'}/${h}`; local(m, { path: p, steps: HIST[h] }, null); const old = (n) => { n.m = m.now() - 12 * 864e5; if (n.t === 'd') for (const [k, x] of n.c) if (k !== '.git') old(x); }; old(m.vfs.tryGet(p)); } for (const n of Object.keys(commands)) m.vfs.put('/usr/bin/' + n, { data: '\x7fELF ' + n, bin: true, mode: 0o755 }); }
