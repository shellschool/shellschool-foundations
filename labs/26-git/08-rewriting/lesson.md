# Rewriting your commits

While you work, you commit often and carelessly: *wip*, *oops*, *typo*. That is fine. Before others read your branch, you make a clear story out of it. Git has a tool for this, and one golden rule.

## What you'll learn
- Move a branch to a new base
- Drop, melt, reorder and rename commits
- Copy a single commit to another branch
- When rewriting is forbidden
- Force-push without destroying the work of others

## The golden rule
**Do not rewrite commits that other people already use.**

A commit's hash is calculated from its content, its message and its parent. Change anything, and it is a **new** commit. If others have built on the old one, both versions exist now, and somebody has to clean that up. So: your own branch, yes. `main`, never.

A safety net costs nothing. Before you start, put a second name on the old state:

```bash
git branch weather-backup
```

If something goes wrong: `git reset --hard weather-backup`. Without a backup, `ORIG_HEAD` and the reflog help too.

## Rebase: a new base
Your branch began a week ago. Since then, `main` has moved on.

```
before:  A---B---C---D   main            after:  A---B---C---D   main
          \                                                   \
           X---Y---Z     weather                               X'--Y'--Z'   weather
```

```bash
git switch weather
git rebase main
```

Git goes to `D` and applies your changes there, one after the other. `X'` has the same change as `X`, but a new hash. The result is one straight line, as if you had started today.

| | `git merge main` | `git rebase main` |
|--|------------------|-------------------|
| Your commits | stay as they are | are made new |
| History | shows both lines and a merge commit | one line |
| On shared branches | fine | forbidden |

### A conflict during a rebase
It stops at the commit that does not fit:

```
CONFLICT (content): Merge conflict in board.conf
error: could not apply 1a2b3c4... Show the weather in the settings
```

1. Edit the file, remove the markers.
2. `git add board.conf`
3. `git rebase --continue`

Not `git commit`. If you want to stop: `git rebase --abort` brings back everything. One trap: *ours* and *theirs* are the other way round here. HEAD is the new base, and your own commit is the incoming one.

## Interactive rebase: edit the list
```bash
git rebase -i main
```

An editor opens with a list. The **oldest** commit is on top:

```
pick 1a2b3c4 Add a script for the weather
pick 2b3c4d5 wip
pick 3c4d5e6 oops, forgot the unit
pick 4d5e6f7 Show the weather in the settings
pick 5e6f7a8 debug output, remove later
pick 6f7a8b9 Descirbe the weather in the readme
```

You change the words in front, save and close:

| Word | Short | Effect |
|------|-------|--------|
| `pick` | `p` | take the commit as it is |
| `reword` | `r` | take it, but edit the message |
| `edit` | `e` | stop here, so that you can change the commit |
| `squash` | `s` | melt it into the one above, keep both messages |
| `fixup` | `f` | melt it into the one above, forget its message |
| `drop` | `d` | leave it out. Deleting the line does the same |

You can also move lines. If the rebase stops, `git status` says what to do next. You do not have to do everything at once: several small rebases are easier than one big one.

In nano, change the words, then Ctrl+O, Enter, Ctrl+X.

## Fixup commits
You find a mistake in an older commit of your branch. Repair it, and tell Git to which commit it belongs:

```bash
git add wind.txt
git commit --fixup 1a2b3c4
git rebase -i --autosquash main
```

The first command makes a commit called `fixup! Add a script for the weather`. With `--autosquash`, Git sorts it to the right place in the list by itself. You only save.

## Force-push, carefully
After a rebase, the server still has the old commits. A normal push is rejected, because your branch did not only move forward.

| Command | What it does |
|---------|--------------|
| `git push --force` | overwrites the branch on the server. Always |
| `git push --force-with-lease` | overwrites it only if the server still has what you saw last |

Use the second one. If a colleague has pushed a commit to your branch, it says `stale info` and refuses. Then fetch and look. Protected branches refuse both.

If your push moves the branch only forward, it is a **fast-forward**, and no force is needed. That is the case for all normal work.

## Cherry-pick: copy one commit
An old version is still in use and needs one repair, but not everything else from `main`:

```bash
git switch release/1.0
git cherry-pick 7a8b9c0
```

This applies the change of that commit as a new one. With `-x`, Git adds a line to the message that says where it came from. That is the normal way to bring **security fixes** into older versions. It is called a **backport**.

## In the simulation
Rebase, autosquash and cherry-pick write the same files in `.git` as the real ones. You can look at the list during a stop with `cat .git/rebase-merge/git-rebase-todo`.

## Walkthrough
1. Count the commits.
2. Make a backup branch.
3. Rebase onto `main`, solve the conflict.
4. Compare the hashes.
5. Drop the debug commit.
6. Melt wip and oops into the first commit.
7. Reword the last one.
8. Make a fixup commit and autosquash.
9. Force-push with lease.
10. Cherry-pick the security fix to `release/1.0`.
11. Push it normally.
12. Delete the backup.

## Further reading
- [Pro Git: Rebasing](https://git-scm.com/book/en/v2/Git-Branching-Rebasing)
- [Pro Git: Rewriting History](https://git-scm.com/book/en/v2/Git-Tools-Rewriting-History)
- [The manual of git rebase](https://git-scm.com/docs/git-rebase)
