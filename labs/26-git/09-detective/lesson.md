# Detective work

Something is broken, and nobody knows since when. Or a secret has leaked, and you want to know through whose hands it went. A repository is an excellent witness: it has seen every change. You need to ask the right questions.

## What you'll learn
- Find the commit that broke something, in very few steps
- Let a script do the work
- Search contents and messages of all commits
- The difference between author and committer
- Treat a repository as evidence

## Bisect: halve the problem
You know one version that works (**good**) and one that does not (**bad**). Between them are 47 commits. You do not try them all. You try the middle one. If it is good, the culprit is in the newer half, otherwise in the older half. Six tests are enough.

```bash
git bisect start
git bisect bad              # the current version is broken
git bisect good v1.0        # this one worked
```

Git checks out a commit in the middle and says how much is left:

```
Bisecting: 23 revisions left to test after this (roughly 5 steps)
[3f2a1b0...] Add the log of the evening shift, day 5
```

Test this version. Then say what you saw, and only that: `git bisect good` or `git bisect bad`. Git offers the next one. At the end:

```
8c1d2e3... is the first bad commit
```

`git bisect reset` brings you back to your branch. Do not forget it, or you keep working on an old version.

| Command | Meaning |
|---------|---------|
| `git bisect start BAD GOOD` | everything in one line, for example `start main v1.0` |
| `git bisect skip` | this version cannot be tested |
| `git bisect log` | what you have said so far |
| `git bisect reset` | finish |

| Commits | Tests |
|---------|-------|
| 50 | about 6 |
| 1,000 | about 10 |
| 100,000 | about 17 |

## Let a script do it
If a command can tell good from bad, Git runs the whole search alone:

```bash
git bisect start main v1.0
git bisect run ~/test-gate.sh
```

The script answers with its **exit code**:

| Exit code | Means |
|-----------|-------|
| 0 | good |
| 1 to 127, except 125 | bad |
| 125 | cannot be tested, skip |

A small example. `grep -q` finds the word or not, and its exit code is the answer:

```bash
#!/usr/bin/env bash
./gate.sh 905 | grep -q closed
```

Keep the script **outside** of the repository. Otherwise it changes or disappears when Git goes to older versions.

## Search the history
Sometimes you know a text and want its story.

| Question | Command |
|----------|---------|
| When did this text appear or disappear? | `git log -S 'text' --oneline` |
| When was a line changed that looks like this? | `git log -G 'MAX_DEPTH' --oneline` |
| The same, with the changes | add `-p` |
| In all branches, also old ones | add `--all` |
| What happened to these lines? | `git log -L 1,5:limits.conf` |
| Who touched this file, and when? | `git log --stat -- limits.conf` |
| Which message mentions it? | `git log --grep='depth' -i` |

The difference between `-S` and `-G`: `-S` counts how often the text appears and shows commits where the number changes. `-G` shows every commit in which a **changed line** matches. If a line is only moved, `-S` stays silent and `-G` reports it.

Both find secrets that were deleted long ago. Tools that search repositories for leaked keys do the same, for thousands of patterns.

## Author and committer
Each commit has two persons and two dates:

```bash
git show --format=fuller 8c1d2e3
```

```
Author:     Marcus Oduya <marcus@harbourline.lab>
AuthorDate: Sat Oct 3 21:14:06 2026 +0000
Commit:     Harbourline Ops <ops@harbourline.lab>
CommitDate: Sat Oct 3 21:14:06 2026 +0000
```

The **author** wrote the change. The **committer** put it into this history: by a rebase, a cherry-pick, a patch from an email, or the merge button of a website. Different names are normal.

All four fields are only text and can be faked. Better evidence:

- a valid **signature** (lab 11),
- the **logs of the hosting site**: who pushed what, from which address, at which time (lab 14),
- other people's copies. Their `origin/main` in the reflog shows what the server had, and when.

## A repository as evidence
1. Copy the whole folder first, with `cp -a` or as an archive. The reflog and lost commits are only there.
2. Work in the copy. Never run `git gc` or `git prune` in the original.
3. Write down the full hashes. A hash is a fingerprint of the content and of all history before it.
4. `git fsck --lost-found` lists commits that no name reaches any more.
5. Write down facts and guesses separately. *The commit changes 820 to 8200* is a fact. *He mixed up cm and mm* is a guess.

And stay friendly. The purpose is to understand how a mistake could pass, not to find somebody to blame.

## In the simulation
The report window belongs to the lab. In real life this is a ticket, or a document called **post-mortem**.

## Walkthrough
1. See the bug with your own eyes.
2. Check that `v1.0` was right.
3. Count the commits.
4. Start the bisect.
5. Test and answer until it is found.
6. Reset.
7. Write a test script.
8. Let `git bisect run` do it all again.
9. Look at author and committer.
10. Find the same commit with `git log -G`.
11. Find the key that was there for some hours.
12. Fill in the report.

## Further reading
- [Pro Git: Debugging with Git](https://git-scm.com/book/en/v2/Git-Tools-Debugging-with-Git)
- [The manual of git bisect](https://git-scm.com/docs/git-bisect)
- [NIST SP 800-86, Guide to Integrating Forensic Techniques into Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final)
