# Undo almost anything

Take back a wrong change, a wrong commit and a wrong undo, and know which commands can really destroy work.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/03-undo) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Small undos

### 1. `berths.csv` was damaged on Friday, and the damage is not committed. Bring back the committed version

The damage is only in your folder. The last commit still has the good version. Look at `git diff` before you restore: these changes will be gone for good.

```
git diff berths.csv
git restore berths.csv
```

### 2. `private-notes.txt` is staged. Take it out of the staging area, but keep the file on the disk

The note has a door code in it. It was staged with a careless `git add .`, and the next commit would have published it. Unstaging does not touch the file itself.

```
git restore --staged private-notes.txt
```

### 3. The newest commit says Fix brth 4. Correct the message, without an extra commit

The commit is only on your computer, so you may replace it. Amend makes a new commit in its place. Look at the hash before and after: it is different.

```
git commit --amend -m "Fix berth 4"
```

## Files from the past

### 4. The tide table `tides.csv` is missing. In which commit was it deleted? Give the short hash

A deleted file still has a history. `git log` with the path shows all commits that touched it. The newest of them is the one that deleted it.

- `git log --oneline` with the path. Two dashes in front of the path tell Git that you mean a file.
- `git log --oneline -- tides.csv`. The first line is the deletion.

**Answer:** `395639c`

### 5. Bring `tides.csv` back from the commit before that, and commit it

In the commit that deleted the file, the file is not there any more. You need the version one step before. A `~` after the hash means exactly that: its parent.

```
git restore --source=395639c~ tides.csv
git add tides.csv
git commit -m "Bring back the tide table"
```

### 6. Everybody already has the commit Set the timeout to 3 seconds, and it was a mistake. Undo it with a new commit

The timeout of 3 seconds makes the display go black. The commit is on every computer of the team, so you must not rewrite it. Revert adds a commit that does the opposite.

```
git revert --no-edit ':/^Set the timeout'
```

### 7. Delete the `.tmp` files and the folder `try` with Git. Look first, and keep `private-notes.txt`

`git clean` deletes files that Git has never seen, so nothing can bring them back. That is why it refuses without `-f`, and why you run it with `-n` first. The private note is also unknown to Git, so be careful.

```
git clean -nd
git clean -fd -e private-notes.txt
```

## Big undos

### 8. In `~/crane-plan`, the commit Update mixes two things. Take it back, keep the changes, and make two commits: one for the cranes, one for the shifts

Update says nothing, and it mixes cranes with shifts. If one of them turns out wrong, you could not undo it alone. A reset takes the commit apart, and nothing is lost.

```
cd ~/crane-plan
git reset HEAD~1
git add cranes.csv
git commit -m "Move crane B to berth 4"
git commit -am "Give the late shift to Paige"
```

### 9. In `~/tide-table`, throw away the newest three commits completely

This is the strong version. The branch moves, and the files too. Use it only when you are sure, and when nobody else has these commits.

```
cd ~/tide-table
git reset --hard HEAD~3
```

### 10. Oh no. One of them was `depth.sh`, and Mary needs it. Find the lost commit, and bring that file back into a commit on `main`

No branch knows the commit any more, but the commit still exists. The reflog has its hash. In the Repo Graph, tick Show lost commits to see it. Then you decide what you want back: all, one commit, or one file.

```
git reflog
git cherry-pick 'HEAD@{2}'
```

### 11. Add a line to `~/berth-board/berths.csv`. Before you finish, something urgent comes in: put the change aside, so that the working tree is clean

Half finished work should not go into a commit, and it should not be in the way either. The stash is a pile beside your branch. A note helps, because a week later nobody knows what stash@{0} was.

```
cd ~/berth-board
echo "5,free," >> berths.csv
git stash push -m "berth 5"
```

### 12. The urgent thing is done. Bring your change back

`pop` takes the newest entry from the pile and puts it back into your folder. Look at `git stash list` before and after.

```
git stash pop
```
