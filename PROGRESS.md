# Module 26, Git and GitHub: progress

Removed before publishing. Update with every commit. Never add `docs/` (the build rewrites it): commit with explicit paths.

## State (27 December)
- All 15 labs are written (181 tasks, 45 rabbit holes and one for the module, 75 quiz questions). Every lab passes `node tests/mods/headless.mjs 26-git/NN`.
- Own tests: `node tests/mods/26-git.test.mjs [lines] [seed]`: known answers, zlib, SHA-1, diff and merge against the real git, YAML against js-yaml, Markdown, random git command lines in all labs.
- Quiz: the right option is the longest one in 20% of the questions.
- Browser: see the end of this file.

## Kit `src/kits/git`
`bytes.js` (UTF-8, SHA-1, zlib), `diff.js` (diff, merge3, renames), `repo.js` (objects, index, refs, reflog, config, packs), `work.js`, `show.js`, `cmd.js`, `flow.js` (branch, merge, stash, rebase), `seq.js`, `tags.js`, `hist.js`, `plumb.js`, `sign.js`, `net.js` (clone, fetch, push, SSH, tokens), `seed.js` (makes the repositories of a lab), `hub.js` (Boatyard server), `ci.js` and `yaml.js` (workflows), `site.js`, `sitelib.js`, `sitecss.js`, `pages-*.js` (browser window), `graph.js` (Repo Graph), `atoms.js` (conditions), `gantry.js` (invented cloud), `man.js`, `icons.js`, `index.js` (options are described at its top).

## Decisions
- Git behaves as 2.43. Hashes are real. Seeds use a fixed clock, so hashes are always the same. If the seed of lab 03, 10, 11 or 14 changes, the hashes in lab.yaml and guide.md must be calculated again.
- Boatyard (`boatyard.example`) is invented and organised like the common hosting sites. The lessons name the parts on the well-known sites.
- Signatures are simulated: the format is right, the mathematics is not.

## Known differences from the real git
Progress lines, relative dates, long usage texts, sizes of packs, `log -L` through a rename, `git describe` for a file.

## Changes outside the module (own commits with `core:`)
`src/core/shell.js` (errors and exit codes of `$(...)`, `set -e` inside it) and `tests/mods/headless.mjs`.
