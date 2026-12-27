# Merge conflicts

When two branches change **different** lines, Git joins them by itself. When both change the **same** lines, Git does not guess. It stops and asks you. That is a conflict. It is not an error, and you cannot break anything by looking at it.

## What you'll learn
- How a merge works, and when it stops
- Read the markers and solve a conflict
- Choose one side as a whole
- Why a merge without conflicts still needs a test
- Undo a merge

## How Git merges
Git looks at three versions: yours, theirs, and the **merge base**, the last commit that both have in common. For each part of a file it asks: who changed it since the base?

| Yours | Theirs | Result |
|-------|--------|--------|
| changed | not changed | yours |
| not changed | changed | theirs |
| changed | changed in the same way | that change |
| changed | changed differently | **conflict** |

Lines next to each other count as the same place.

## Read a conflict
```
Auto-merging berths.csv
CONFLICT (content): Merge conflict in berths.csv
Automatic merge failed; fix conflicts and then commit the result.
```

`git status` lists the file under *Unmerged paths*. Inside the file, Git has written both versions:

```
<<<<<<< HEAD
4,Cormorant,14:00
=======
4,Heron,14:45
>>>>>>> paige/times
```

| Part | Meaning |
|------|---------|
| `<<<<<<< HEAD` to `=======` | **ours**: the branch where you stand |
| `=======` to `>>>>>>> paige/times` | **theirs**: the branch that comes in |

Both sides are shown, but not what was there before. That is often the missing piece. This setting adds it, between `|||||||` and `=======`:

```bash
git config --global merge.conflictStyle zdiff3
```

`diff3` is the older variant. With the old version in the middle you see **what each side wanted to do**, and that is what you have to combine.

## Solve it
1. Open the file. Decide what the result must be. It may be one side, the other, or a mixture.
2. Delete **all** markers.
3. `git add file` tells Git that it is solved.
4. `git commit` finishes the merge. The message is ready.

```bash
git merge --abort            # stop, everything as before
git diff                     # shows the conflict with both sides
git diff --name-only --diff-filter=U     # only the names
git diff --check             # are there markers left?
git log --merge -p           # the commits that caused the conflict
```

If you do not understand both changes, do not solve the conflict. Ask the people who made them. Checks for permissions and input have disappeared in hurried merges.

## One side as a whole
Pictures and other binary files cannot be mixed. For some text files, too, one side is simply right:

```bash
git checkout --theirs logo.png     # the incoming version
git checkout --ours logo.png       # my version
git add logo.png
```

## Deleted here, changed there
```
CONFLICT (modify/delete): contact.txt deleted in martin/tidy and modified in HEAD.
```

Git leaves the changed file in your folder. You decide:

| Decision | Command |
|----------|---------|
| it stays | `git add contact.txt` |
| it goes | `git rm contact.txt` |

Then commit.

## No conflict is not no mistake
Git compares lines. It does not know what they mean. The classic example:

- One branch **renames** a function, and changes all places that use it.
- The other branch **adds** a new place with the old name.

No line is changed twice, so there is no conflict. But the program is broken. This is called a **semantic conflict**. Only two things help: run the tests **after** every merge, and read the result. If the merge needs a repair, commit it right away with a clear message, or put it into the merge with `git commit --amend`.

## Many small commits: squash
A branch with commits called `wip` and `typo` does not need all of them in `main`. `--squash` brings the result as **one** staged change, which you commit yourself:

```bash
git merge --squash lily/words
git commit -m "Say how often the board is updated"
```

Git does not remember this as a merge: the new commit has one parent, and `git branch --merged` does not list the branch. On hosting sites you find the same choice as a button.

## Undo a merge
| Situation | Command |
|-----------|---------|
| still in conflict | `git merge --abort` |
| just merged, nobody has it yet | `git reset --hard ORIG_HEAD` |
| others have it already | `git revert -m 1 <merge commit>` |

A merge has two parents. `-m 1` says that the first one, `main`, is the side to return to. A warning: after a reverted merge, Git believes that the commits of the branch are already in. If you want them later, you must first revert the revert.

## In the simulation
You solve conflicts in the Text Editor or in nano. Real code editors show the same markers with buttons such as *Accept current* and *Accept incoming*. Ours and theirs, that is all they do.

## Walkthrough
1. Merge `paige/times`.
2. Read `git status`.
3. Abort.
4. Set the conflict style.
5. Merge again, edit, add, commit.
6. Merge the logo and take their version.
7. Merge `martin/tidy` and remove the file.
8. Merge `ops/rename` and run the test.
9. Repair the script and commit.
10. Squash `lily/words`.
11. Revert the merge of the logo.

## Further reading
- [Pro Git: Advanced Merging](https://git-scm.com/book/en/v2/Git-Tools-Advanced-Merging)
- [The manual of git merge](https://git-scm.com/docs/git-merge)
- [How to revert a faulty merge](https://github.com/git/git/blob/master/Documentation/howto/revert-a-faulty-merge.txt)
