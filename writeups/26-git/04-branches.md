# Branches

Work on several things at once without mixing them, join them again, and tidy up what is finished.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/04-branches) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A branch of your own

### 1. How many branches does this repository have?

Before you make a branch, look at those that exist. The star marks the one where you are. The Repo Graph shows the same names in green.

- The command that lists branches needs no option.
- `git branch`, and count the lines.

**Answer:** `4`

### 2. Make a branch called `add-berth-7` and switch to it

A branch keeps your work apart from `main`. The hall display uses `main`, so it will not see the new berth before you merge. Creating a branch changes no file.

```
git switch -c add-berth-7
```

### 3. On this branch, add the line `7,free,` to `berths.csv` and commit it

The commit goes to the branch where you stand. Watch the graph: the green label moves on, and `main` stays behind.

```
echo "7,free," >> berths.csv
git commit -am "Add berth 7"
```

### 4. Switch back to `main` and look at `berths.csv`. How many berths does the file list here?

Switching changes the files in your folder. The seventh berth is not lost, it lives on the other branch. The hall display still sees the old list.

- `git switch main`, then print the file.
- `cat berths.csv`. The first line is the heading, not a berth.

**Answer:** `6`

## Bring it together

### 5. The seventh berth is open. Merge `add-berth-7` into `main`

You stand on the branch that receives, and name the one that gives. Since `main` has nothing new, Git only moves the label forward. It says Fast-forward.

```
git switch main
git merge add-berth-7
```

### 6. The branch `add-berth-7` has done its job. Delete it

The commit is now in `main`. The name of the branch is not needed any more. With a small `-d`, Git checks that nothing gets lost.

```
git branch -d add-berth-7
```

### 7. Martin asks you to take his branch `fix-typos`. How many commits does it have that `main` does not?

Before you merge the work of somebody else, look at what it brings. Two dots mean: everything in the second name that is not in the first one.

- `git log --oneline` with `main..fix-typos`.
- `git log --oneline main..fix-typos`, and count the lines.

**Answer:** `2`

### 8. Merge `fix-typos` into `main`. This time both sides have new commits

Now both sides have new commits, so the label cannot move forward. Git makes a commit with two parents. An editor opens for the message; the suggestion is fine.

```
git merge --no-edit fix-typos
```

## Order

### 9. Delete every branch that is completely merged into `main`. The unfinished `night-mode` must stay

Forgotten branches confuse people, and sometimes they keep old secrets alive. Git can tell you which ones are completely contained in `main`. Those can go without a loss.

```
git branch --merged
git branch -d fix-typos old-colours
```

### 10. Lily wants a better name for her branch. Rename `night-mode` to `feature/dark-theme`

With a slash you can sort branches into groups. Many teams use feature/ and fix/ at the start. The commits do not change when you rename, only the label.

```
git branch -m night-mode feature/dark-theme
```

### 11. Visit the version `v1.0`, without making a branch

HEAD can point to a commit in place of a branch. That is good for looking around, for example to check whether an old version has a security hole. The long note explains it and is not an error.

```
git switch --detach v1.0
```

### 12. The harbour office still uses `v1.0`. Start a branch `hotfix-1.0` at that version

If an old version is still in use, repairs must start there, not at the newest state. So the branch begins at the tag.

```
git switch -c hotfix-1.0
```

### 13. Go back to `main`. Then open `hotfix-1.0` in a second folder, `~/hotfix`, so that you have both at the same time

With a worktree you do not have to switch at all. Both folders share one history: what you commit in one is known in the other. A branch can be open only once, so leave it here first.

```
git switch main
git worktree add ~/hotfix hotfix-1.0
```
