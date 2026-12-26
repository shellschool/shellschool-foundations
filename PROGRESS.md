# Module 26, Git and GitHub: progress

Removed before publishing. Update with every commit. Never add `docs/` (the build rewrites it): commit with explicit paths.

## Plan
Kit `src/kits/git`: `bytes.js` (UTF-8, SHA-1, zlib), `diff.js` (xdiff port, merge3, renames), `repo.js` (objects, index, refs, reflog, config, ignore, revisions, packs), `work.js` (status, checkout, commit, tree merge), `cmd-*.js` (the command line), `net.js` (clone, fetch, push), `hub.js` (Slipway, the code hosting server), `hubui.js` (its website), `slip.js` (its command line tool), `graph.js` (window with the live commit graph), `auth.js` (authenticator window), `seed.js` (builds repositories from lab.yaml).
Invented product: **Slipway** (`slipway.example`), workflows in `.slipway/workflows`, command line tool `slip`.

## Labs planned (15)
01 first commits, 02 history, 03 undo, 04 branches, 05 merging, 06 remotes, 07 pull requests, 08 rewriting, 09 detective, 10 inside .git, 11 releases and signing, 12 hooks and workflows, 13 secrets, 14 securing a repository, 15 case file

## Done
(nothing yet)

## Next
bytes.js, diff.js with a comparison against the real git in /tmp/m26
