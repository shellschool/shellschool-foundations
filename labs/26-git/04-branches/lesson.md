# Branches

So far, all commits stood in one line. In a real project, several things happen at once: a new feature, a quick repair, an experiment. A **branch** gives each of them its own line. When a line is finished, you join it with the others.

## What you'll learn
- What a branch really is
- Create, switch, rename and delete branches
- Merge by fast-forward and with a merge commit
- Visit old versions, and start a repair from there
- Work in two folders at the same time

## What a branch is
A branch is only a **name that points to a commit**. When you commit, the name moves on to the new commit. **HEAD** points to the branch on which you are.

```
A---B---C          main
         \
          D---E    add-berth-7   <- HEAD
```

The branch `add-berth-7` costs 41 bytes: a small file with one hash. So use branches freely, one for each task. Many teams never commit to `main` directly.

| Name | Common meaning |
|------|----------------|
| `main` (older: `master`) | the version that counts |
| `feature/dark-theme` | a new function |
| `fix/berth-7` or `fix-typos` | a repair |
| `hotfix-1.0` | an urgent repair of a version that is in use |
| `release/2.0` | getting a version ready |

## Create and switch
```bash
git branch                    # list, the current one has a star
git switch -c add-berth-7     # create and go there
git switch main               # go back
git switch -                  # to the branch before, like cd -
```

When you switch, Git changes the files in your folder to the version of that branch. Changes that are not committed travel with you if they do not collide. If they do, Git refuses: commit or stash them first.

`git checkout` is the older command. `git checkout -b name` is the same as `git switch -c name`. You will see it in many instructions.

## Merge
To bring a branch into `main`, you stand on `main` and merge the other one:

```bash
git switch main
git merge add-berth-7
```

There are two cases.

**Fast-forward.** `main` has nothing new since the branch began. Git only moves the name forward. There is no new commit.

```
before:  A---B---C main                after:  A---B---C---D---E main, add-berth-7
                  \
                   D---E add-berth-7
```

**Merge commit.** Both sides have new commits. Git joins them with a commit that has **two parents**. An editor opens for its message; the suggestion `Merge branch 'fix-typos'` is usually fine. Save and close it (in nano: Ctrl+O, Enter, Ctrl+X), or avoid it with `--no-edit`.

```
A---B---C---F---M main
         \     /
          D---E fix-typos
```

| Option | Effect |
|--------|--------|
| `--no-ff` | makes a merge commit even if fast-forward is possible |
| `--ff-only` | refuses if a merge commit would be needed |
| `--no-edit` | takes the suggested message |

If both sides changed the same lines, there is a **conflict**. That is the whole of lab 5.

## What is in a branch?
Two dots between two names mean: in the second one, but not in the first one.

```bash
git log --oneline main..fix-typos     # what would the merge bring?
git diff main...fix-typos             # the change since the branch began (three dots)
git branch --merged main              # which branches are completely in main?
git branch --no-merged main           # which still have work of their own?
```

Always look before you merge. In a security review, `main..branch` is exactly the list of what you have to read.

## Tidy up
```bash
git branch -d add-berth-7             # delete, only if it is merged
git branch -D experiment              # delete in any case
git branch -m old-name new-name       # rename
```

Deleting removes only the **name**. The commits of a merged branch stay, because `main` contains them. Old branches that nobody tidies up are a risk: somebody can start work from outdated code, and forgotten branches often contain forgotten passwords.

## Visit an old version
You can also go to a commit or a tag. Then HEAD points to no branch. Git calls that **detached HEAD** and prints a long note about it. It is not an error.

```bash
git switch --detach v1.0        # look around, run tests
git switch main                 # and back
git switch -c hotfix-1.0 v1.0   # start a branch at that version
```

Commits that you make while detached belong to no branch. When you leave, Git warns you and tells you how to give them a name.

## Two folders at once
Switching back and forth is annoying when a long test runs in the folder. A **worktree** is a second folder with its own branch that shares the same repository:

```bash
git worktree add ~/hotfix hotfix-1.0
git worktree list
git worktree remove ~/hotfix
```

A branch can be open in only one worktree at a time.

## In the simulation
The Repo Graph draws the lines while you work. The branch where you stand has a small triangle, and HEAD has its own label.

## Walkthrough
1. List the branches.
2. Create `add-berth-7`.
3. Add the line and commit it.
4. Go back to `main` and look at the file.
5. Merge. It is a fast-forward.
6. Delete the branch.
7. Look at what `fix-typos` would bring.
8. Merge it. Now there is a merge commit.
9. Delete the merged branches.
10. Rename a branch.
11. Visit `v1.0`.
12. Start a branch there.
13. Open it in a second folder.

## Further reading
- [Pro Git: Branches in a Nutshell](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [Pro Git: Basic Branching and Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
- [The manual of git worktree](https://git-scm.com/docs/git-worktree)
