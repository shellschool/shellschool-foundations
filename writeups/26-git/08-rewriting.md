# Rewriting your commits

Turn a messy branch into a clear story before others read it, copy single commits, and force-push without hurting anybody.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/08-rewriting) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A new base

### 1. How many commits does the branch `weather` have that `main` does not?

Six commits for one small function. Three of them say nothing useful. Look at the list first, so that you know what you want to keep.

- Two dots between the names: what is in the second, but not in the first?
- `git log --oneline main..weather`, and count.

**Answer:** `6`

### 2. Before you rewrite anything: mark the state of `weather` with a second branch, `weather-backup`

A branch is only a name, so a backup takes no time. If the rebase goes wrong, you put `weather` back to this name and nothing has happened.

```
git branch weather-backup
```

### 3. Put the branch on top of the newest `main`, with a rebase. It stops with a conflict in `board.conf`: keep the 20 seconds and the weather

Git goes to the newest `main` and applies your six commits there, one after the other. One of them does not fit, because Lily changed the line next to yours. HEAD is `main` this time, and your own commit is the incoming one.

```
git switch weather
git rebase main
printf 'title="Berth board"\nrefresh=20\nweather=on\n' > board.conf
git add board.conf
GIT_EDITOR=true git rebase --continue
```

### 4. The first commit of the branch is still called Add a script for the weather. Does it have the same hash as before the rebase?

The change is the same, the author is the same, even the date. But the parent is another one, and the parent is part of the hash. So it is a different commit, and the old one still exists in your backup branch.

- Compare the lists of the two branches.
- `git log --oneline main..weather` and `git log --oneline -6 weather-backup`.

**Answer:** `no`

## Edit the list

### 5. Start an interactive rebase onto `main`, and drop the commit with the debug output

Debug files do not belong in the history. Now nobody else has seen the commit, so you can make it disappear completely. A revert would only add noise.

```
GIT_SEQUENCE_EDITOR="sed -i '/debug output/d'" git rebase -i main
```

### 6. Melt wip and oops into the commit Add a script for the weather, so that their messages disappear

Three commits, one topic. After this, a reviewer sees one finished step. `fixup` keeps the change and forgets the message, and that is right for wip and oops.

```
GIT_SEQUENCE_EDITOR="sed -i -e 's/^pick \(.* wip\)/fixup \1/' -e 's/^pick \(.* oops\)/fixup \1/'" git rebase -i main
```

### 7. Correct the typo in the message Descirbe the weather in the readme

The typo is in the message of the newest commit. For the newest one, you know a shorter way from lab 3. For an older one, you would write `reword` in the list.

```
git commit --amend -m "Describe the weather in the readme"
```

### 8. You find one more mistake: `wind.txt` must say `5 Bft SW`. Make it a fixup commit for the first commit of the branch, and let autosquash put it there

You will often find a mistake that belongs into an older commit. A fixup commit says to which one, and autosquash does the sorting. So the story stays clean, and you do not have to search in the list.

```
echo "5 Bft SW" > wind.txt
git add wind.txt
git commit --fixup ':/^Add a script for the weather'
GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash main
```

## Share it

### 9. The server still has the old commits. Push your new version, with the option that protects the work of others

A normal push is rejected, because the server has the six old commits. You know that nobody else uses this branch. With lease, Git checks that this is really so: it refuses if the server has something that you have not seen.

```
git push --force-with-lease
```

### 10. The office still uses `release/1.0`. Copy only the commit Escape ship names in the output to that branch

The office runs version 1.0 and needs the security repair of Paige, but not the new berth list. Copying a repair to an older version is called a backport. Every serious project does this for its security fixes.

```
git switch release/1.0
git cherry-pick -x ':/^Escape ship names'
```

### 11. Push `release/1.0`. A normal push is enough. Why does it work without force? Which word does Git use for a branch that only moved forward?

You added one commit on top of what the server has. Nothing is replaced, so no force is needed. Git has a word for a branch that only moves forward. You saw it in lab 4, when a merge had nothing to join.

- `git push`, and look at the line with the arrow. There are two dots between the hashes, not three, and no plus sign.
- It is the word that `git merge` prints when it only moves the name.

**Answer:** `fast-forward`

### 12. Everything is safe on the server. Delete `weather-backup`

The new version is on the server, and the review can start. The old commits are not needed any more. Git will refuse the small `-d`, because these commits are in no other branch. This time that is exactly what you want to throw away.

```
git switch release/1.0
git push
git branch -D weather-backup
```
