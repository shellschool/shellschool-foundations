# The first conflict
## hit > Read a conflict
Both you and Priya have changed berth 4 since her branch began. Git cannot know who is right, so it stops in the middle of the merge and leaves the decision to you.
? You are on `main`. Merge the branch as in the last lab.
? `git merge priya/times`
! git merge priya/times
~ if !onbranch(/home/learner/berth-board, main): Go to `main` first: `git switch main`.
## which > Read a conflict
In the middle of a merge, `git status` is your map. It lists what is already joined, and what still needs you.
? `git status`, and look at Unmerged paths.
? The file is marked as both modified.
? The file is **berths.csv**.
! git status
! cat berths.csv
~ ans priya/times: That is the branch. Which file is listed under Unmerged paths?
## abort > Solve it
There is no pressure. You can leave a merge at any time, and your branch is exactly as before. Do that whenever you do not understand one of the two sides.
? `git status` names the command, in brackets.
? `git merge --abort`
! git merge --abort
~ if merging(/home/learner/berth-board): The merge is still open. `git merge --abort` ends it.
## style > Read a conflict
By default you see two versions, but not what was there before both changes. With `zdiff3`, the old line appears in the middle. Then you can see what each side wanted.
? It is a setting for all repositories, so `--global`.
? The name is `merge.conflictStyle`, the value `zdiff3`.
? `git config --global merge.conflictStyle zdiff3`
! git config --global merge.conflictStyle zdiff3
~ if gitconfLike(/home/learner/berth-board, merge.conflictstyle, /diff3/) && !gitconfLike(global, merge.conflictstyle, /diff3/): Now it is set for this repository only. Add `--global`.
## solve > Solve it
In the middle you see the old line: the berth was free. You put a ship there, Priya knew a better time. The right result is a line that neither of you wrote. Git could not have found it.
? `git merge priya/times`, then open `berths.csv` in the editor.
? Remove every line with markers and all versions of berth 4. Write one line: `4,Cormorant,14:45`.
? After saving: `git add berths.csv`, then `git commit --no-edit`.
! git merge priya/times
! sed -i -e '/^<<<<<<</,/^>>>>>>>/c\4,Cormorant,14:45' berths.csv
! git diff
! git add berths.csv
! git commit --no-edit
~ if fileLike(/home/learner/berth-board, main, berths.csv, /^(<<<<<<<|=======|>>>>>>>|\|\|\|)/m): You committed the markers too. That happens to everybody once. Remove them, `git add berths.csv`, and `git commit --amend --no-edit`.
~ if merging(/home/learner/berth-board) && has(/home/learner/berth-board/berths.csv, /^(<<<<<<<|=======|>>>>>>>|\|\|\|)/m): There are still marker lines in the file. All of them must go, also the one with `|||||||`.
~ if merging(/home/learner/berth-board) && has(/home/learner/berth-board/berths.csv, /^4,Cormorant,14:45$/m): The file is right. Now `git add berths.csv` and `git commit --no-edit`.
~ if merging(/home/learner/berth-board) && has(/home/learner/berth-board/berths.csv, /Heron/): The ship is Cormorant. Only the time comes from Priya.
~ if contains(/home/learner/berth-board, main, priya/times): Merged, but berth 4 is not right yet. It should read `4,Cormorant,14:45`. Correct it and commit.
# Whole files
## logo > One side as a whole
Two people replaced the same picture. Git cannot mix pictures, so it keeps yours in the folder and asks. Theirs means the branch that comes in, here Lena.
? Merge first: `git merge lena/logo`. Then choose a side.
? `git checkout --theirs logo.png` takes the incoming version.
? `git merge lena/logo`, `git checkout --theirs logo.png`, `git add logo.png`, `git commit --no-edit`.
! git merge lena/logo
! git checkout --theirs logo.png
! git add logo.png
! git commit --no-edit
~ if contains(/home/learner/berth-board, main, lena/logo): Merged, but with the wrong picture. Take hers and amend: `git restore --source=lena/logo logo.png`, `git add logo.png`, `git commit --amend --no-edit`.
~ cmd /--ours/: Ours is the branch where you stand. You want `--theirs`.
~ if merging(/home/learner/berth-board): Choose with `git checkout --theirs logo.png`, then `git add logo.png` and `git commit --no-edit`.
## gone > Deleted here, changed there
One side deleted the file, the other improved it. Which one is right is a question for people, not for Git. Mira has answered it: the file goes.
? `git merge marcus/tidy`, and read the message. The file is still in your folder.
? Deleting and telling Git about it is one command: `git rm`.
? `git merge marcus/tidy`, `git rm contact.txt`, `git commit --no-edit`.
! git merge marcus/tidy
! git rm contact.txt
! git commit --no-edit
~ if contains(/home/learner/berth-board, main, marcus/tidy): You kept the file. Remove it now: `git rm contact.txt`, then `git commit -m "Remove contact.txt"`.
~ if merging(/home/learner/berth-board): Now decide about the file. `git rm contact.txt`, then `git commit --no-edit`.
# What Git cannot see
## silent > No conflict is not no mistake
Ops renamed a function and changed every place that used it. At the same time, Priya added a new script with the old name. No line was changed twice, so the merge goes through. That is why teams run tests after each merge.
? `git merge --no-edit ops/rename`, then `./test.sh`.
? Read the lines that start with ok and FAIL.
? The test says FAIL **report.sh**.
! git merge --no-edit ops/rename
! ./test.sh
~ ans free.sh: That one is ok. Which one has FAIL in front of it?
~ ans lib.sh: The function lives there, and it is fine. Which script fails when it is run?
## fix > No conflict is not no mistake
Now you know both sides: the function is called `free_berths` now, and `report.sh` still asks for `count_free`. One word repairs it. Test again before you commit.
? Look for the old name: `git grep count_free`.
? Replace it in `report.sh` with `free_berths`, with an editor or with sed.
? `sed -i 's/count_free/free_berths/' report.sh`, `./test.sh`, then `git commit -am "Use the new name of the function in the report"`.
! git merge --no-edit ops/rename
! git grep count_free
! sed -i 's/count_free/free_berths/' report.sh
! ./test.sh
! git commit -am "Use the new name of the function in the report"
~ if has(/home/learner/berth-board/report.sh, /free_berths/) && changed(/home/learner/berth-board, report.sh): Repaired. Run `./test.sh`, then commit.
~ if fileLike(/home/learner/berth-board, main, report.sh, /free_berths/): Committed. Run `./test.sh` once more, to be sure.
~ if fileLike(/home/learner/berth-board, main, lib.sh, /count_free/): You changed the function back. Ops wanted the new name. Change `report.sh`, not `lib.sh`.
# One commit, one step back
## squash > Many small commits: squash
Nobody needs wip and typo in the history of `main`. A squash takes the result of the branch and lets you write one good commit. The branch itself does not change.
? `git merge` has an option `--squash`.
? After `git merge --squash lena/words` the change is staged. Then you commit it with a real message.
? `git merge --squash lena/words`, then `git commit -m "Say how often the board is updated"`.
! git merge --squash lena/words
! git commit -m "Say how often the board is updated"
~ if anymsgLike(/home/learner/berth-board, main, /^wip\n/): That was a normal merge, and wip is in the history now. Go back with `git reset --hard ORIG_HEAD`, and use `--squash`.
~ if staged(/home/learner/berth-board, README.md): The change is staged, and Git waits for you. Commit it with a good message.
## undo > Undo a merge
The merge is history already, so you undo it with a new commit. A merge has two parents, and Git must know which side you want to keep. The first parent is always the branch where you stood: `main`.
? Find the merge commit: `git log --oneline --merges`.
? `git revert` needs `-m 1` for a merge.
? `git revert -m 1 --no-edit` and the hash. Or by its message: `git revert -m 1 --no-edit ":/^Merge branch 'lena/logo'"`.
! git log --oneline --merges
! git revert -m 1 --no-edit ":/^Merge branch 'lena/logo'"
~ cmd /^git revert(?!.*-m)/: Git says that this is a merge, but no `-m` option was given. Add `-m 1`: keep the side of `main`.
~ cmd /^git reset/: Later commits would be lost too. Use `git revert -m 1`.
