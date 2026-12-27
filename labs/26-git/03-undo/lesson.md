# Undo almost anything

Everybody makes a mess sometimes. With Git, almost everything can be taken back, if you choose the right command. Two of them can really destroy work, and you will know which.

## What you'll learn
- Which command fits which kind of undo
- Correct or split the newest commit
- Undo a commit that others already have
- Find commits that seem to be lost
- Put unfinished work aside

## Which undo?
First ask: **where is the mistake?** Then: **does anybody else have it?**

| The mistake is ... | Command | Safe? |
|--------------------|---------|-------|
| in a file, not staged | `git restore file` | **no**, the change is gone |
| in the staging area | `git restore --staged file` | yes, the file stays |
| in the newest commit, not pushed | `git commit --amend` | yes |
| in several commits, not pushed | `git reset` | depends on the option |
| in a commit that others have | `git revert commit` | yes, always |
| new files that nobody needs | `git clean` | **no**, they are gone |

Older instructions use `git checkout -- file` in place of `git restore file`, and `git reset HEAD file` in place of `git restore --staged file`. They do the same.

## Files and staging area
```bash
git restore berths.csv                     # throw away my changes since the last git add
git restore --staged notes.txt             # not part of the next commit, file stays
git restore --source=HEAD~2 tides.csv      # the file as it was two commits ago
```

`--source` accepts any name of a commit. If a file was deleted, find the commit that did it with `git log -- file`, and take the version **before** it. The character `~` or `^` after a hash means its parent:

```bash
git log --oneline -- tides.csv
git restore --source=1a2b3c4~ tides.csv
```

In the short form this restores the file in your folder. You still have to add and commit it.

## Amend: correct the newest commit
```bash
git commit --amend -m "Fix berth 4"       # a new message
git add show.sh                            # forgotten file
git commit --amend --no-edit               # same message, now with the file
```

Amend does not change the old commit. It makes a **new** one with a new hash and forgets the old one. So do it only while the commit is still yours alone. If it is pushed already, others would keep the old one.

## Reset: move the branch back
`git reset` moves your branch to another commit. The option decides what happens to the changes in between:

| Command | Branch | Staging area | Files |
|---------|--------|--------------|-------|
| `git reset --soft HEAD~1` | back | keeps the changes | keep the changes |
| `git reset HEAD~1` (mixed) | back | empty | keep the changes |
| `git reset --hard HEAD~1` | back | empty | **changes are gone** |

Splitting a commit that mixes two things is a typical use: reset, then stage and commit part by part. With `git add -p` you can even choose single changes inside one file.

## Revert: undo in public
`git revert commit` makes a new commit with the opposite change. Nothing is deleted, nobody has to repair anything. The message is written for you: `Revert "Set the timeout to 3 seconds"`. Add the reason. An editor opens for that; with `--no-edit` it does not.

If later commits changed the same lines, a conflict can appear. Lab 5 shows how to solve one. For a merge you also need `-m 1`.

## Clean: files that Git does not know
```bash
git clean -n          # only say what would be deleted
git clean -nd         # folders too
git clean -fd         # do it
git clean -fd -- '*.tmp'   # only these
```

Git refuses without `-f`, because there is no way back: Git never had these files. Always run it with `-n` first. Ignored files stay, unless you add `-x`. With `-i` it asks you, and with `-e pattern` you make an exception.

## The reflog: your safety net
Each time HEAD moves, Git writes a line into the **reflog**:

```
9d1c3aa HEAD@{0}: reset: moving to HEAD~3
51f0b7e HEAD@{1}: commit: Try bigger numbers
c08a4d2 HEAD@{2}: commit: Calculate the depth at the gate
```

A commit that no branch reaches is not deleted at once. It waits, normally for at least two weeks, often much longer. As long as you find its hash, you can bring it back:

| You want | Command |
|----------|---------|
| everything as before the reset | `git reset --hard HEAD@{1}` |
| only one of the commits | `git cherry-pick c08a4d2` |
| only one file | `git restore --source=c08a4d2 depth.sh` |
| to keep it for later | `git branch rescue c08a4d2` |

Two limits: the reflog exists only on **your** computer, and it knows only what was committed. The same fact has a dark side. A secret in a commit that you "deleted" with a reset is still in your folder `.git`.

## Stash: put work aside
You are in the middle of something, and something urgent comes in. `git stash` puts your changes on a pile and gives you a clean folder:

| Command | Effect |
|---------|--------|
| `git stash push -m "half a line"` | put aside, with a note |
| `git stash -u` | also new files |
| `git stash list` | what is on the pile |
| `git stash show -p` | what is in the newest |
| `git stash pop` | bring back the newest and take it off the pile |
| `git stash apply` | bring it back and keep it on the pile |
| `git stash drop` | throw it away |

Do not collect stashes for weeks. For everything longer than a day, a branch is better.

## In the simulation
Lost commits appear in the Repo Graph when you tick **Show lost commits**. Real graphical programs can show the reflog too, but it is usually not on by default.

## Walkthrough
1. Restore the damaged file.
2. Unstage the private note.
3. Amend the message.
4. Find the commit that deleted the tide table.
5. Bring the table back and commit it.
6. Revert the timeout.
7. Look with `git clean -nd`, then clean.
8. Split the commit in `~/crane-plan`.
9. Reset `~/tide-table` by three commits.
10. Find the lost commit in the reflog and save it.
11. Stash a change.
12. Bring it back.

## Further reading
- [Pro Git: Undoing Things](https://git-scm.com/book/en/v2/Git-Basics-Undoing-Things)
- [Pro Git: Reset Demystified](https://git-scm.com/book/en/v2/Git-Tools-Reset-Demystified)
- [The manual of git reflog](https://git-scm.com/docs/git-reflog)
