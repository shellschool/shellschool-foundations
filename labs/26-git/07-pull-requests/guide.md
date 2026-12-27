# Propose a change
## read > The way of a change
An issue is a note about a problem, with a number and a place for questions. Read it to the end before you start. Often the answer to what should happen is already there.
? The browser is open at issue 3 already.
? Read what Lily expects, below the bold words.
? She writes that **Cormorant** is right.
~ ans free: That is the wrong line. Which ship arrived yesterday?
## branch > The way of a change
Your change gets its own branch, so `main` stays as it is until somebody else has looked at it. A slash in the name is only decoration, it groups the branches.
? `git switch -c fix/berth-4`, then remove the line `4,free,` from `berths.csv`.
? Commit, then push the new branch with `-u`.
? `git switch -c fix/berth-4`, `sed -i '/^4,free,/d' berths.csv`, `git commit -am "Remove the second line for berth 4"`, `git push -u origin fix/berth-4`.
! git switch -c fix/berth-4
! sed -i '/^4,free,/d' berths.csv
! git commit -am "Remove the second line for berth 4"
! git push -u origin fix/berth-4
~ if git-push-rejected ~ /protected/: `main` is protected, nobody may push there directly. Make a branch from your commit: `git switch -c fix/berth-4`, then `git push -u origin fix/berth-4`.
~ if onbranch(/home/learner/berth-board, fix/berth-4) && fileLike(/home/learner/berth-board, HEAD, berths.csv, /^4,free/m): You are on the branch. Remove the line `4,free,` from `berths.csv`, and commit.
~ if onbranch(/home/learner/berth-board, fix/berth-4): Committed? Then push it: `git push -u origin fix/berth-4`.
## open > Open a pull request
The push has printed an address that leads directly to the form. The description is for the reviewer: what, why, how tested. With the words Fixes #3, the site connects the two and closes the issue when the change is merged.
? Follow the address, or open the repository on Boatyard: Pull requests, New pull request, and choose your branch.
? Write in the description why the line is wrong, and `Fixes #3`.
? Open `boatyard.example/harbourline/berth-board/pull/new/fix/berth-4`. Write `Fixes #3` into the description. Click Create pull request.
~ if pull(harbourline/berth-board, mine, open): The pull request is open, but it does not mention the issue. Click Edit in its first box, and add `Fixes #3`.
# Checks and reviews
## red > When a check fails
The check runs the same test as `./test.sh` on your computer, but nobody can forget it. A red cross is not a shame. It is cheap to repair now, and expensive later.
? In your pull request, click Details next to the red cross, or the tab Checks.
? The failed step is open. Read the line that starts with FAIL.
? It says: berths.csv has 6 lines, but **board.conf** says lines=7.
! ./test.sh
~ ans berths.csv: The list is right now. Which other file still says 7?
~ ans test.sh: That is the test itself. It compares two files. Which one says 7?
## green > When a check fails
You repair it on the same branch. The pull request notices the new commit by itself, and the check starts again. The reviewer sees both commits.
? In `board.conf`, the number of lines must be 6.
? `sed -i 's/lines=7/lines=6/' board.conf`, then run `./test.sh` before you push.
? `sed -i 's/lines=7/lines=6/' board.conf`, `git commit -am "Set the number of lines to 6"`, `git push`.
! sed -i 's/lines=7/lines=6/' board.conf
! ./test.sh
! git commit -am "Set the number of lines to 6"
! git push
~ if fileLike(/home/learner/berth-board, fix/berth-4, board.conf, /lines=6/): Repaired at home. Now `git push`.
~ if pull(harbourline/berth-board, mine, closed): The pull request is closed. Reopen it, at the bottom of the page.
## answer > The review
A good reviewer does not only look at what you changed, but also at what is missing: a test, so that the mistake cannot come back. Her comment contains the finished line. You can take it with one click.
? Open your pull request on Boatyard. The comment of Paige stands in the conversation, below the code line.
? Below her suggestion is the button Commit suggestion. Or change the line in `test.sh` yourself, commit and push.
? Open `boatyard.example/harbourline/berth-board/pull/6`. Scroll to the comment of Paige. Click Commit suggestion.
~ if pull(harbourline/berth-board, mine, settled) && hub-resolved: Resolving hides the comment, but the change is not made. Click Unresolve conversation, then Commit suggestion.
~ if pull(harbourline/berth-board, mine, red): The check is red again. Read its log first.
## merge > Three ways to merge
Your branch has three small commits for one topic. Squash makes one good commit out of them. The rule for `main` has waited for two things: a green check and one approval.
? At the end of the conversation is the merge box. Next to the green button is a menu for the method.
? Choose Squash and merge in the menu Method, then click the green button. After that, a button Delete branch appears.
? Wait until Paige has approved. Open the menu Method and choose Squash and merge. Click Squash and merge. Click Delete branch.
~ if pull(harbourline/berth-board, mine, merged, squash): Merged. Now click Delete branch in the same box.
~ if pull(harbourline/berth-board, mine, merged) && !pull(harbourline/berth-board, mine, squash): It is merged, but not as one commit. For the practice, use Reset at the top of the lab, or remember it for the next time.
~ if !pull(harbourline/berth-board, mine, approved): Paige has not approved yet. If the check is green and her suggestion is in, ask her again with the round arrow next to her name.
## home > Three ways to merge
The server is clean, but your computer still has the old branch. Git does not know that it was merged, because the squash made a different commit. That is why the small `-d` refuses.
? `git switch main`, then get the news from the server.
? `git pull`, then delete the branch. The small `-d` will refuse. Read why.
? `git switch main`, `git pull`, `git branch -D fix/berth-4`.
! git switch main
! git pull
! git branch -D fix/berth-4
~ if git-not-merged: Git cannot see that the content is in `main`, because of the squash. You know better: `git branch -D fix/berth-4`.
~ if onbranch(/home/learner/berth-board, main) && !fileLike(/home/learner/berth-board, main, test.sh, /uniq -d/): You are on `main`. Now `git pull`.
# The other side
## local > The review
Reading is good, trying is better. The server keeps the newest commit of every pull request under a special name, which a normal fetch does not bring. You ask for it and choose the name of the branch yourself.
? The command is `git fetch origin`, followed by what you want, a colon, and the name of the new branch.
? What you want is `pull/5/head`. The new branch is `pr-5`.
? `git fetch origin pull/5/head:pr-5`
! git fetch origin pull/5/head:pr-5
~ if git-fetch && !branch(/home/learner/berth-board, pr-5): The commits are here, but without a name. Put a colon and `pr-5` at the end: `git fetch origin pull/5/head:pr-5`.
## review > What to look for
The pull request looks harmless and was tested. But after this script has run, every account on the server can change or delete the backups. Somebody who breaks in would thank Martin. Say what is wrong, and what would be better.
? Look at `git diff main...pr-5`, or at the tab Files changed of pull request 5. What do the three digits after `chmod` allow?
? On Files changed, click the blue number of the line with `chmod 777`. Write why it is dangerous, and Start a review.
? Open `boatyard.example/harbourline/berth-board/pull/5/files`. Click the blue line number of the line `chmod 777`. Write a comment, for example that 700 is enough, and click Start a review. Open Review changes, choose Request changes, and click Submit review.
~ if pull(harbourline/berth-board, 5, line:backup.sh): Your comment is there. Now open Review changes, choose Request changes, and submit.
~ if pull(harbourline/berth-board, 5, review:approve): You approved it! Look again at the line with `chmod`. You can still submit another review with Request changes.
~ if pull(harbourline/berth-board, 5, review:changes): Good decision. Say it at the line itself too: click its blue number and add a comment.
## fork > Forks
This is how open source works. Nobody has to trust you with their repository. You work in your own copy, and they decide what they take.
? Open `boatyard.example/tidelines/harbour-clock`. At the top right is a button.
? Click Fork, then Create fork.
? Open `boatyard.example/tidelines/harbour-clock/fork`. Click Create fork.
~ cmd /^git (clone|remote)/: A clone is a copy on your computer. A fork is a copy on the site. Use the button Fork on the page of the project.
## give > Forks
For one word, the website is enough. It makes a branch in your fork, commits there, and leads you to the form. The base is the original project, the compare branch is yours.
? In your fork, open `README.md` and click Edit.
? Change harbor to harbour. Below, choose Create a new branch for this commit. Then Commit changes, and Create pull request.
? Open `boatyard.example/learner/harbour-clock/edit/main/README.md`. Change harbor to harbour. Choose Create a new branch for this commit and start a pull request. Click Commit changes. Click Create pull request.
~ if repo(hub:learner/harbour-clock) && fileLike(hub:learner/harbour-clock, main, README.md, /of every harbour\b/): The word is repaired in your copy. Now offer it: on the page of your fork, click Contribute.
~ if hub-webcommit && !pull(tidelines/harbour-clock, mine, fork): The change is in your fork. The original does not know about it yet. Open a pull request, with `tidelines/harbour-clock` as the base.
