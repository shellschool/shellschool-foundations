# A new base
## count > Rebase: a new base
Six commits for one small function. Three of them say nothing useful. Look at the list first, so that you know what you want to keep.
? Two dots between the names: what is in the second, but not in the first?
? `git log --oneline main..weather`, and count.
? There are **6** commits.
! git log --oneline main..weather
~ cmd /weather\.\.main/: That is the other direction. You want `main..weather`.
## safe > The golden rule
A branch is only a name, so a backup takes no time. If the rebase goes wrong, you put `weather` back to this name and nothing has happened.
? Make a branch, but do not switch to it.
? `git branch weather-backup`
! git branch weather-backup
~ if onbranch(/home/learner/berth-board, weather-backup): The backup is there, but now you stand on it. Go back: `git switch weather`.
## base > Rebase: a new base
Git goes to the newest `main` and applies your six commits there, one after the other. One of them does not fit, because Lena changed the line next to yours. HEAD is `main` this time, and your own commit is the incoming one.
? `git rebase main`. When it stops, open `board.conf`.
? The result needs both: `refresh=20` from `main`, and below it `weather=on` from you. Remove all markers.
? Then `git add board.conf` and `git rebase --continue`. In the editor, accept the message.
! git switch weather
! git rebase main
! printf 'title="Berth board"\nrefresh=20\nweather=on\n' > board.conf
! git add board.conf
! GIT_EDITOR=true git rebase --continue
~ if onbranch(/home/learner/berth-board, main): You are on `main`. That branch must not change. `git switch weather`, then `git rebase main`.
~ if !notbusy(/home/learner/berth-board) && has(/home/learner/berth-board/board.conf, /<<<<|====|>>>>/): There are still markers in `board.conf`. The file needs three lines: the title, `refresh=20` and `weather=on`.
~ if !notbusy(/home/learner/berth-board): The rebase is waiting for you. `git add board.conf`, then `git rebase --continue`.
~ cmd /^git merge main/: That joins the lines with a merge commit. Undo it with `git reset --hard weather-backup`, and use `git rebase main`.
~ if contains(/home/learner/berth-board, weather, main) && linear(/home/learner/berth-board, weather): The base is right, but `board.conf` is not. It needs `refresh=20` and `weather=on`. Correct it and commit, or start again from the backup.
## hash > The golden rule
The change is the same, the author is the same, even the date. But the parent is another one, and the parent is part of the hash. So it is a different commit, and the old one still exists in your backup branch.
? Compare the lists of the two branches.
? `git log --oneline main..weather` and `git log --oneline -6 weather-backup`.
? The hashes are different, so the answer is **no**.
! git log --oneline -8 weather
! git log --oneline -6 weather-backup
~ ans yes: Look at the seven characters in front of both. They are different.
# Edit the list
## drop > Interactive rebase: edit the list
Debug files do not belong in the history. Now nobody else has seen the commit, so you can make it disappear completely. A revert would only add noise.
? `git rebase -i main` opens the list. The oldest commit is on top.
? In the line debug output, replace `pick` with `drop`, or delete the line. Save and close.
? In nano: change the word, Ctrl+O, Enter, Ctrl+X. Without an editor: `GIT_SEQUENCE_EDITOR="sed -i '/debug output/d'" git rebase -i main`.
! GIT_SEQUENCE_EDITOR="sed -i '/debug output/d'" git rebase -i main
~ if exists(/home/learner/berth-board/debug.txt) && !anymsgLike(/home/learner/berth-board, weather, /^debug output/): The commit was melted into another one, so the file is still there. Go back with `git reset --hard ORIG_HEAD`, and use `drop`.
~ cmd /^git rm debug.txt/: That makes one more commit, and the file stays in the history. Undo it with `git restore --staged --worktree debug.txt`, and use `git rebase -i main`.
~ if !notbusy(/home/learner/berth-board): The rebase has stopped. `git status` says what it wants. `git rebase --abort` takes you back.
## squash > Interactive rebase: edit the list
Three commits, one topic. After this, a reviewer sees one finished step. `fixup` keeps the change and forgets the message, and that is right for wip and oops.
? `git rebase -i main` again. Change the words in front of wip and oops.
? Put `fixup` (or `f`) in front of both. They melt into the line above.
? Without an editor: `GIT_SEQUENCE_EDITOR="sed -i -e 's/^pick \(.* wip\)/fixup \1/' -e 's/^pick \(.* oops\)/fixup \1/'" git rebase -i main`.
! GIT_SEQUENCE_EDITOR="sed -i -e 's/^pick \(.* wip\)/fixup \1/' -e 's/^pick \(.* oops\)/fixup \1/'" git rebase -i main
~ if anymsgLike(/home/learner/berth-board, weather, /\n(wip|oops)/): You used `squash`, so the old messages are still in the text. Clean it: `git rebase -i main` with `reword` in front of the first commit.
~ if nointree(/home/learner/berth-board, weather, waves.txt): The change of wip is gone, that was `drop`. Go back with `git reset --hard ORIG_HEAD`, and use `fixup`.
## word > Interactive rebase: edit the list
The typo is in the message of the newest commit. For the newest one, you know a shorter way from lab 3. For an older one, you would write `reword` in the list.
? The newest commit can be corrected with `git commit` and one option.
? `git commit --amend -m "Describe the weather in the readme"`
! git commit --amend -m "Describe the weather in the readme"
~ if msgLike(/home/learner/berth-board, weather~1, /Descirbe/): You made a new commit on top. Take it away with `git reset --hard HEAD~1`, and use `--amend`.
## fix > Fixup commits
You will often find a mistake that belongs into an older commit. A fixup commit says to which one, and autosquash does the sorting. So the story stays clean, and you do not have to search in the list.
? `echo "5 Bft SW" > wind.txt`, then `git add wind.txt`. Find the first commit of the branch in `git log --oneline main..`.
? `git commit --fixup` and its hash. After that, `git rebase -i --autosquash main`, and save the list without a change.
? In place of the hash you can write `':/^Add a script for the weather'`. Without an editor: `GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash main`.
! echo "5 Bft SW" > wind.txt
! git add wind.txt
! git commit --fixup ':/^Add a script for the weather'
! GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash main
~ if anymsgLike(/home/learner/berth-board, weather, /^fixup!/): The fixup commit is there. Now `git rebase -i --autosquash main`, and save the list as it is.
~ if changed(/home/learner/berth-board, wind.txt): Changed. Now `git add wind.txt` and `git commit --fixup` with the hash of the first commit of the branch.
~ if fileLike(/home/learner/berth-board, weather, wind.txt, /^5 Bft/) && !ahead(/home/learner/berth-board, main, weather, 3): The branch should have exactly three commits now. Look at `git log --oneline main..`, and melt what is too much.
# Share it
## force > Force-push, carefully
A normal push is rejected, because the server has the six old commits. You know that nobody else uses this branch. With lease, Git checks that this is really so: it refuses if the server has something that you have not seen.
? First try `git push`, and read why it refuses.
? `git push` with the option `--force-with-lease`.
? `git push --force-with-lease`
! git push --force-with-lease
~ if git-push-forced && !typed(/--force-with-lease/): It worked, but `--force` never looks at what it destroys. Get used to `--force-with-lease`. Type it once now, it will say that everything is up to date.
~ if git-push-rejected ~ /non-fast-forward/: As expected. Read the lesson about force-push, then `git push --force-with-lease`.
~ cmd /^git pull/: That would bring all the old commits back. If it happened: `git reset --hard ORIG_HEAD`. Then `git push --force-with-lease`.
## pick > Cherry-pick: copy one commit
The office runs version 1.0 and needs the security repair of Priya, but not the new berth list. Copying a repair to an older version is called a backport. Every serious project does this for its security fixes.
? Switch to `release/1.0`. Git creates it from the branch on the server.
? Find the hash in `git log --oneline main`, then `git cherry-pick -x` and the hash.
? `git switch release/1.0`, then `git cherry-pick -x ':/^Escape ship names'`.
! git switch release/1.0
! git cherry-pick -x ':/^Escape ship names'
~ if onbranch(/home/learner/berth-board, release/1.0) && fileLike(/home/learner/berth-board, release/1.0, berths.csv, /Kestrel/): You brought everything from `main`. Go back with `git reset --hard origin/release/1.0`, and pick only the one commit.
~ if onbranch(/home/learner/berth-board, weather) && intree(/home/learner/berth-board, weather, escape.sh): `weather` has this commit already, from `main`. The copy belongs on `release/1.0`: `git switch release/1.0`.
## rel > Force-push, carefully
You added one commit on top of what the server has. Nothing is replaced, so no force is needed. Git has a word for a branch that only moves forward. You saw it in lab 4, when a merge had nothing to join.
? `git push`, and look at the line with the arrow. There are two dots between the hashes, not three, and no plus sign.
? It is the word that `git merge` prints when it only moves the name.
? The word is **fast-forward**.
! git push
~ ans push: That is the command. Git calls the movement by a word that you know from merging.
## bye > The golden rule
The new version is on the server, and the review can start. The old commits are not needed any more. Git will refuse the small `-d`, because these commits are in no other branch. This time that is exactly what you want to throw away.
? First make sure that `release/1.0` is pushed.
? `git branch -d weather-backup` refuses. Read why.
? `git push`, then `git branch -D weather-backup`.
! git switch release/1.0
! git push
! git branch -D weather-backup
~ if nobranch(/home/learner/berth-board, weather-backup) && !intree(hub:harbourline/berth-board, release/1.0, escape.sh): The backup is gone. `release/1.0` is still only on your computer: `git switch release/1.0`, `git push`.
~ if git-not-merged: Correct, it was never merged. You are sure, so use `-D`.
