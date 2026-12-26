# Module 26, Git and GitHub: progress

Removed before publishing. Update with every commit. Never add `docs/` (the build rewrites it): commit with explicit paths.

## Plan
Kit `src/kits/git`: `bytes.js` (UTF-8, SHA-1, zlib), `diff.js` (xdiff port, merge3, renames), `repo.js` (objects, index, refs, reflog, config, ignore, revisions, packs), `work.js` (status, checkout, commit, tree merge), `cmd-*.js` (the command line), `net.js` (clone, fetch, push), `hub.js` (Quayside, the code hosting server), `hubui.js` (its website), `qs.js` (its command line tool), `graph.js` (window with the live commit graph), `auth.js` (authenticator window), `seed.js` (builds repositories from lab.yaml).
Invented product: **Quayside** (`quayside.example`), workflows in `.quayside/workflows`, command line tool `qs` (not `quay`: Quay is a real container registry; not Slipway: module 07 uses that name).

Rule of the owner (26 December): like the original. Git output, hints and errors exactly as the real 2.43. Quayside is organised like the common code hosting sites (tabs Code, Issues, Pull requests, Actions, Security, Settings; the same steps for a review, a branch rule, a token). Own: logos, icons, colours, long texts. The lessons say what the simulation leaves out.

## Labs planned (15)
01 first commits, 02 history, 03 undo, 04 branches, 05 merging, 06 remotes, 07 pull requests, 08 rewriting, 09 detective, 10 inside .git, 11 releases and signing, 12 hooks and workflows, 13 secrets, 14 securing a repository, 15 case file

## Done
- bytes.js, diff.js: equal to the real git in 1700 random cases (diff, merge, diff3, zdiff3)
- repo.js, work.js, show.js, cmd.js written, NOT yet compared with the real git

## Next
flow.js (branch, merge, stash, rebase, tag, worktree), then hist.js, plumb.js, net.js, then a scenario comparison with the real git in /tmp/m26
