# Merge conflicts

Two people changed the same line. Read the markers, decide, test the result, and learn why a merge without a conflict can still be wrong.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/05-merging) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The first conflict

### 1. Merge the branch `paige/times` into `main`. It stops with a conflict

Both you and Paige have changed berth 4 since her branch began. Git cannot know who is right, so it stops in the middle of the merge and leaves the decision to you.

```
git merge paige/times
```

### 2. Which file is in conflict?

In the middle of a merge, `git status` is your map. It lists what is already joined, and what still needs you.

- `git status`, and look at Unmerged paths.
- The file is marked as both modified.

**Answer:** `berths.csv`

### 3. You want to think first. Stop the merge, so that everything is as before

There is no pressure. You can leave a merge at any time, and your branch is exactly as before. Do that whenever you do not understand one of the two sides.

```
git merge --abort
```

### 4. Ask Git to show the common old version in conflicts too: set `merge.conflictStyle` to `zdiff3` or `diff3`, for all your repositories

By default you see two versions, but not what was there before both changes. With `zdiff3`, the old line appears in the middle. Then you can see what each side wanted.

```
git config --global merge.conflictStyle zdiff3
```

### 5. Merge `paige/times` again. Berth 4 gets your ship `Cormorant` and the time of Paige, `14:45`. Finish the merge

In the middle you see the old line: the berth was free. You put a ship there, Paige knew a better time. The right result is a line that neither of you wrote. Git could not have found it.

```
git merge paige/times
sed -i -e '/^<<<<<<</,/^>>>>>>>/c\4,Cormorant,14:45' berths.csv
git diff
git add berths.csv
git commit --no-edit
```

## Whole files

### 6. Merge `lily/logo`. A picture cannot be mixed line by line. Take the version of Lily as a whole

Two people replaced the same picture. Git cannot mix pictures, so it keeps yours in the folder and asks. Theirs means the branch that comes in, here Lily.

```
git merge lily/logo
git checkout --theirs logo.png
git add logo.png
git commit --no-edit
```

### 7. Merge `martin/tidy`. He deleted `contact.txt`, and Mary changed it. Mary says: the intranet has it, so it can go

One side deleted the file, the other improved it. Which one is right is a question for people, not for Git. Mary has answered it: the file goes.

```
git merge martin/tidy
git rm contact.txt
git commit --no-edit
```

## What Git cannot see

### 8. Merge `ops/rename`. Git finds no conflict. Run `./test.sh` anyway. Which script fails?

Ops renamed a function and changed every place that used it. At the same time, Paige added a new script with the old name. No line was changed twice, so the merge goes through. That is why teams run tests after each merge.

- `git merge --no-edit ops/rename`, then `./test.sh`.
- Read the lines that start with ok and FAIL.

**Answer:** `report.sh`

### 9. Repair that script, run the test until it says all good, and commit

Now you know both sides: the function is called `free_berths` now, and `report.sh` still asks for `count_free`. One word repairs it. Test again before you commit.

```
git merge --no-edit ops/rename
git grep count_free
sed -i 's/count_free/free_berths/' report.sh
./test.sh
git commit -am "Use the new name of the function in the report"
```

## One commit, one step back

### 10. The branch `lily/words` has three tiny commits called wip and typo. Bring its result into `main` as one single commit

Nobody needs wip and typo in the history of `main`. A squash takes the result of the branch and lets you write one good commit. The branch itself does not change.

```
git merge --squash lily/words
git commit -m "Say how often the board is updated"
```

### 11. Lily calls: the old logo was better. Undo the merge of `lily/logo` with a new commit

The merge is history already, so you undo it with a new commit. A merge has two parents, and Git must know which side you want to keep. The first parent is always the branch where you stood: `main`.

```
git log --oneline --merges
git revert -m 1 --no-edit ":/^Merge branch 'lily/logo'"
```
