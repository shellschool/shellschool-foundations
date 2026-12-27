# Small undos
## file > Files and staging area
The damage is only in your folder. The last commit still has the good version. Look at `git diff` before you restore: these changes will be gone for good.
? `git status` tells you the command, in brackets.
? The command is `git restore`, with the name of the file.
? `git restore berths.csv`
! git diff berths.csv
! git restore berths.csv
~ cmd /^git restore --staged berths/: That empties the staging area only. Leave out `--staged`.
~ cmd /^git reset --hard/: That works, but it also threw away everything else, also the staged note. `git restore berths.csv` touches one file.
## unst > Files and staging area
The note has a door code in it. It was staged with a careless `git add .`, and the next commit would have published it. Unstaging does not touch the file itself.
? Use the same command as before, with an option for the area.
? The option is `--staged`.
? `git restore --staged private-notes.txt`
! git restore --staged private-notes.txt
~ if gone(/home/learner/berth-board/private-notes.txt): The file is gone from the disk. Make it again: `echo "Door code" > private-notes.txt`.
~ if tracked(/home/learner/berth-board, private-notes.txt) && !staged(/home/learner/berth-board, private-notes.txt): Now it is even committed. Take it out: `git rm --cached private-notes.txt`, then `git commit --amend --no-edit`.
## amend > Amend: correct the newest commit
The commit is only on your computer, so you may replace it. Amend makes a new commit in its place. Look at the hash before and after: it is different.
? `git commit` has an option that replaces the newest commit.
? The option is `--amend`. With `-m` you give the new message.
? `git commit --amend -m "Fix berth 4"`
! git commit --amend -m "Fix berth 4"
~ if msgLike(/home/learner/berth-board, HEAD~1, /brth/): You made an extra commit. Take it back with `git reset --soft HEAD~1`, then use `git commit --amend -m "Fix berth 4"`.
~ if msgLike(/home/learner/berth-board, HEAD, /berth 4/i) && !onlyfiles(/home/learner/berth-board, HEAD, berths.csv): The message is right, but another file slipped in. Take it out with `git rm --cached`, and amend again.
# Files from the past
## find > Files and staging area
A deleted file still has a history. `git log` with the path shows all commits that touched it. The newest of them is the one that deleted it.
? `git log --oneline` with the path. Two dashes in front of the path tell Git that you mean a file.
? `git log --oneline -- tides.csv`. The first line is the deletion.
? The newest line is Remove files that nobody needs, with the hash **395639c**.
! git log --oneline -- tides.csv
~ cmd /^git log --oneline tides.csv/: Git is unsure whether that is a branch or a file, because the file is gone. Put two dashes in front: `git log --oneline -- tides.csv`.
## bring > Files and staging area
In the commit that deleted the file, the file is not there any more. You need the version one step before. A `~` after the hash means exactly that: its parent.
? `git restore` has an option `--source`, which takes a commit.
? The source is the hash of the last task with a `~` behind it.
? `git restore --source=395639c~ tides.csv`, then `git add tides.csv` and `git commit -m "Bring back the tide table"`.
! git restore --source=395639c~ tides.csv
! git add tides.csv
! git commit -m "Bring back the tide table"
~ if exists(/home/learner/berth-board/tides.csv) && nointree(/home/learner/berth-board, HEAD, tides.csv): The file is back in your folder. Add it and commit it.
~ cmd /--source=[0-9a-f]+ /: In that commit, the file is deleted already. Take the commit before it, with a `~` at the end of the hash.
## revert > Revert: undo in public
The timeout of 3 seconds makes the display go black. The commit is on every computer of the team, so you must not rewrite it. Revert adds a commit that does the opposite.
? Find the hash of Set the timeout to 3 seconds in `git log --oneline`.
? The command is `git revert`, with the hash. With `--no-edit`, no editor opens.
? `git revert --no-edit` and the hash. Or let Git find it by its message: `git revert --no-edit ':/^Set the timeout'`.
! git revert --no-edit ':/^Set the timeout'
~ if fileLike(/home/learner/berth-board, HEAD, board.conf, /timeout=30/): The value is right, but it was changed by hand. Then nobody sees that it is an undo. Use `git revert`.
~ cmd /^git reset/: Reset would delete later work, and others have the commit already. Use `git revert`.
## clean > Clean: files that Git does not know
`git clean` deletes files that Git has never seen, so nothing can bring them back. That is why it refuses without `-f`, and why you run it with `-n` first. The private note is also unknown to Git, so be careful.
? `git clean -nd` shows what would go. Is something on the list that you want to keep?
? You can limit it to paths, or make an exception with `-e`.
? `git clean -nd`, then `git clean -fd -e private-notes.txt`.
! git clean -nd
! git clean -fd -e private-notes.txt
~ if gone(/home/learner/berth-board/private-notes.txt): That deleted the private note too, and Git cannot bring it back. Write it again for this task: `echo "Door code" > private-notes.txt`. This is why you look first, with `-n`.
~ if gone(/home/learner/berth-board/copy1.tmp) && !typed(/^git clean .*-\w*n/): Done, but without looking first. Make it a habit: run `git clean -nd` now.
~ if gone(/home/learner/berth-board/copy1.tmp) && exists(/home/learner/berth-board/try/out.tmp): The folder `try` is still there. Folders need the option `-d`.
# Big undos
## soft > Reset: move the branch back
Update says nothing, and it mixes cranes with shifts. If one of them turns out wrong, you could not undo it alone. A reset takes the commit apart, and nothing is lost.
? Go to `~/crane-plan`. Move the branch one commit back, but keep the changes.
? `git reset HEAD~1` leaves both files changed and not staged. Then `git add` one file and commit, then the other.
? `cd ~/crane-plan`, `git reset HEAD~1`, `git add cranes.csv`, `git commit -m "Move crane B to berth 4"`, then `git commit -am "Give the late shift to Paige"`.
! cd ~/crane-plan
! git reset HEAD~1
! git add cranes.csv
! git commit -m "Move crane B to berth 4"
! git commit -am "Give the late shift to Paige"
~ if commits(/home/learner/crane-plan, 1) && cleantree(/home/learner/crane-plan): The changes are gone, that was `--hard`. Bring them back with `git reset --hard HEAD@{1}`, and use `git reset HEAD~1`.
~ if commits(/home/learner/crane-plan, 1): Good, the commit is open again. Now add and commit one file, then the other.
~ if commits(/home/learner/crane-plan, 2): Only one commit so far with something in it? If both files are in it, go back once more: `git reset HEAD~1`. After it, add only one file at a time. After `--soft`, take one out with `git restore --staged shifts.txt`.
## hard > Reset: move the branch back
This is the strong version. The branch moves, and the files too. Use it only when you are sure, and when nobody else has these commits.
? Go to `~/tide-table`, and look at `git log --oneline` first.
? The option is `--hard`. Three commits back is `HEAD~3`.
? `cd ~/tide-table`, then `git reset --hard HEAD~3`.
! cd ~/tide-table
! git reset --hard HEAD~3
~ if commits(/home/learner/tide-table, 1): The branch is back, but the changes are still in your folder. Throw them away: `git reset --hard`.
~ cmd /^git reset HEAD~3/: That keeps the changes in your folder. The task wants them gone: add `--hard`.
## oops > The reflog: your safety net
No branch knows the commit any more, but the commit still exists. The reflog has its hash. In the Repo Graph, tick Show lost commits to see it. Then you decide what you want back: all, one commit, or one file.
? `git reflog` shows where HEAD was. Look for the line with the depth at the gate.
? With that hash you can use `git cherry-pick`, which copies one commit onto your branch.
? `git reflog`, then `git cherry-pick 'HEAD@{2}'`. Or use the hash in front of the line.
! git reflog
! git cherry-pick 'HEAD@{2}'
~ if exists(/home/learner/tide-table/depth.sh) && nointree(/home/learner/tide-table, main, depth.sh): The file is back in your folder. Now add and commit it.
~ cmd /^git (reflog|log -g)/: Find the line Calculate the depth at the gate, and use the hash in front of it: `git cherry-pick` and the hash.
~ if nobranch(/home/learner/tide-table, main): Something happened to the branch `main`. Make it again: `git switch -c main`.
## stash > Stash: put work aside
Half finished work should not go into a commit, and it should not be in the way either. The stash is a pile beside your branch. A note helps, because a week later nobody knows what stash@{0} was.
? Go back to `~/berth-board` and add a line, for example `5,free,`.
? `echo "5,free," >> berths.csv`, then `git stash`.
? `cd ~/berth-board`, `echo "5,free," >> berths.csv`, `git stash push -m "berth 5"`.
! cd ~/berth-board
! echo "5,free," >> berths.csv
! git stash push -m "berth 5"
~ if changed(/home/learner/berth-board, berths.csv): The file is changed. Now put it aside: `git stash`.
~ if stashes(/home/learner/berth-board, 1): The pile has your change, but something else is still changed. Look at `git status`.
~ if !exists(/home/learner/berth-board/.git/refs/stash): Change `berths.csv` first. Without a change, there is nothing to put aside.
## pop > Stash: put work aside
`pop` takes the newest entry from the pile and puts it back into your folder. Look at `git stash list` before and after.
? The opposite of push is `pop`.
? `git stash pop`
! git stash pop
~ if git-stash == drop: Drop threw it away. The hash was printed, so you can still save it: `git stash apply` with that hash.
~ cmd /^git stash$/: That puts something aside again. To bring it back, use `git stash pop`.
