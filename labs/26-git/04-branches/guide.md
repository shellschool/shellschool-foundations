# A branch of your own
## list > Create and switch
Before you make a branch, look at those that exist. The star marks the one where you are. The Repo Graph shows the same names in green.
? The command that lists branches needs no option.
? `git branch`, and count the lines.
? There are **4**: fix-typos, main, night-mode and old-colours.
! git branch
~ ans 3: Count `main` too.
## new > Create and switch
A branch keeps your work apart from `main`. The hall display uses `main`, so it will not see the new berth before you merge. Creating a branch changes no file.
? `git switch` can create a branch and go there in one step.
? The option is `-c`, for create.
? `git switch -c add-berth-7`
! git switch -c add-berth-7
~ if branch(/home/learner/berth-board, add-berth-7): The branch exists, but you are not on it. `git switch add-berth-7`.
~ cmd /^git switch add-berth-7/: There is no such branch yet. Add `-c` to create it.
## work > What a branch is
The commit goes to the branch where you stand. Watch the graph: the green label moves on, and `main` stays behind.
? Add one line at the end of `berths.csv`, then commit as usual.
? `echo "7,free," >> berths.csv` adds it. Two arrows: one arrow would replace the whole file.
? `echo "7,free," >> berths.csv`, then `git commit -am "Add berth 7"`.
! echo "7,free," >> berths.csv
! git commit -am "Add berth 7"
~ if changed(/home/learner/berth-board, berths.csv): The file is changed. Now commit it: `git commit -am "Add berth 7"`.
~ if fileLike(/home/learner/berth-board, main, berths.csv, /^7,/m): The commit is on `main`. Move it: `git branch -f add-berth-7`, then `git reset --hard HEAD~1`, then `git switch add-berth-7`.
~ if !has(/home/learner/berth-board/berths.csv, /^1,/m): The old lines are gone, that was one arrow instead of two. `git restore berths.csv`, and again with `>>`.
## back > Create and switch
Switching changes the files in your folder. The seventh berth is not lost, it lives on the other branch. The hall display still sees the old list.
? `git switch main`, then print the file.
? `cat berths.csv`. The first line is the heading, not a berth.
? On `main` there are **6** berths.
! git switch main
! cat berths.csv
~ ans 7: That is the other branch. Go to `main` first: `git switch main`.
# Bring it together
## ff > Merge
You stand on the branch that receives, and name the one that gives. Since `main` has nothing new, Git only moves the label forward. It says Fast-forward.
? You must be on `main`. The command is `git merge`.
? `git merge add-berth-7`
! git switch main
! git merge add-berth-7
~ if onbranch(/home/learner/berth-board, add-berth-7): You are on the branch itself. Go to the receiver first: `git switch main`.
## del > Tidy up
The commit is now in `main`. The name of the branch is not needed any more. With a small `-d`, Git checks that nothing gets lost.
? `git branch` has an option for delete.
? `git branch -d add-berth-7`
! git branch -d add-berth-7
~ cmd /^git branch -D/: That worked, but `-D` deletes without asking. Get used to the small `-d`, it protects you.
## range > What is in a branch?
Before you merge the work of somebody else, look at what it brings. Two dots mean: everything in the second name that is not in the first one.
? `git log --oneline` with `main..fix-typos`.
? `git log --oneline main..fix-typos`, and count the lines.
? There are **2** commits.
! git log --oneline main..fix-typos
~ cmd /fix-typos\.\.main/: That is the other direction: what the branch is missing. Swap the names.
~ cmd /^git log( --oneline)? fix-typos/: That lists all commits of the branch, also the old ones. Use `main..fix-typos`.
## merge > Merge
Now both sides have new commits, so the label cannot move forward. Git makes a commit with two parents. An editor opens for the message; the suggestion is fine.
? Stay on `main`, and merge as before.
? `git merge fix-typos`. In nano, press Ctrl+X to accept the message.
? Without the editor: `git merge --no-edit fix-typos`.
! git merge --no-edit fix-typos
~ if merging(/home/learner/berth-board): Git is waiting for the message. Finish with `git commit --no-edit`.
~ if !onbranch(/home/learner/berth-board, main): Go to `main` first: `git switch main`.
# Order
## tidy > Tidy up
Forgotten branches confuse people, and sometimes they keep old secrets alive. Git can tell you which ones are completely contained in `main`. Those can go without a loss.
? `git branch --merged` lists them.
? Delete `fix-typos` and `old-colours` with the small `-d`.
? `git branch -d fix-typos old-colours`
! git branch --merged
! git branch -d fix-typos old-colours
~ if nobranch(/home/learner/berth-board, night-mode) && nobranch(/home/learner/berth-board, feature/dark-theme): `night-mode` was not finished. Bring it back: find its hash with `git reflog` or `git fsck`, then `git branch night-mode` and the hash.
~ if nobranch(/home/learner/berth-board, fix-typos): One is gone. The other merged branch is `old-colours`.
## ren > Tidy up
With a slash you can sort branches into groups. Many teams use feature/ and fix/ at the start. The commits do not change when you rename, only the label.
? The option is `-m`, like mv: first the old name, then the new one.
? `git branch -m night-mode feature/dark-theme`
! git branch -m night-mode feature/dark-theme
~ cmd /^git branch -m \S+$/: With one name, Git renames the branch where you stand. Give both names.
~ if nobranch(/home/learner/berth-board, main): You renamed `main`. Undo it: `git branch -m main`.
## det > Visit an old version
HEAD can point to a commit in place of a branch. That is good for looking around, for example to check whether an old version has a security hole. The long note explains it and is not an error.
? `git switch` wants to be sure that you mean it. It has an option called `--detach`.
? `git switch --detach v1.0`. The older form is `git checkout v1.0`.
! git switch --detach v1.0
~ cmd /^git switch v1.0/: Git refuses, because v1.0 is not a branch. Add `--detach`.
## hot > Visit an old version
If an old version is still in use, repairs must start there, not at the newest state. So the branch begins at the tag.
? You are at v1.0 already, so a new branch starts right here.
? `git switch -c hotfix-1.0`. From anywhere else: `git switch -c hotfix-1.0 v1.0`.
! git switch -c hotfix-1.0
~ if contains(/home/learner/berth-board, hotfix-1.0, main): Your branch starts at `main`. Delete it with `git branch -D hotfix-1.0`, and make it again: `git branch hotfix-1.0 v1.0`.
## wt > Two folders at once
With a worktree you do not have to switch at all. Both folders share one history: what you commit in one is known in the other. A branch can be open only once, so leave it here first.
? First `git switch main`. Then the command is `git worktree add`, with a folder and a branch.
? `git worktree add ~/hotfix hotfix-1.0`
! git switch main
! git worktree add ~/hotfix hotfix-1.0
~ if onbranch(/home/learner/berth-board, hotfix-1.0): The branch is still open here. `git switch main` first.
~ if exists(/home/learner/hotfix/berths.csv) && !has(/home/learner/hotfix/.git, /worktrees/): That is a separate copy, not a worktree. Remove the folder and use `git worktree add ~/hotfix hotfix-1.0`.
