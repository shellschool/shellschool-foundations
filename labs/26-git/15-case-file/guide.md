# Look
## names > Names are not facts
Everybody in this team signs. So a commit without a signature is a question. Your computer already has the list of the keys, from lab 11.
? The format of `git log` has a code for signatures. It is in the lesson.
? `git log --format='%h %G? %an %s'`, and count the letter N.
? There are **2**: one with the name of Mira, one with the name of Priya.
! git log --format='%h %G? %an %s'
~ ans 6: Those are the good ones. Count the lines with N.
## who > Names are not facts
Now you compare. Git says Mira. The site knows which account was signed in when the commit arrived. Both can be true at the same time, because the name in a commit is only text.
? On Boatyard: the icon with the two people at the top, then Audit log.
? Search for `action:git.push`, and look at the time 01:24.
? The account is **marcus**.
~ ans mira: That is the name in the commit. Which account does the audit log show?
~ ans lena: She pushed this morning, and her commit is signed. Look at 01:24.
## from > Names are not facts
The computers of Harbourline have addresses that begin with 10.20.4. In the same log you also see where Marcus works during the day.
? The address stands on the right side of each row.
? Look at the rows of 01:24.
? It is **203.0.113.66**.
~ ans 10.20.4.66: That is the desk of Marcus, on the afternoon before. Look at the rows of the night.
~ ans 10.20.4.58: That is the desk of Lena. Look at the rows of the night.
## leak > Find every door
The log says that the token called laptop was used, not a password. How does a stranger get it? People copy tokens into files, and files into repositories. Marcus even noticed his mistake. But you know what deleting is worth.
? His public repository is on `boatyard.example/marcus/dotfiles`. Look at its history.
? Tokens of Boatyard begin with `byp_`. Clone it to another folder and search: `git log -p -S byp_`.
? The commit Add everything from my home folder contains **.bash_history**, with the token in the middle of an address.
! git clone https://boatyard.example/marcus/dotfiles.git ~/dotfiles
! git -C ~/dotfiles log -p -S byp_
~ ans .gitconfig: That one has only his name and address. Search for `byp_`.
~ cmd /^git grep/: That searches only the files of today. The token is in the history: `git log -p -S byp_`.
## door > Read a suspicious change
The title speaks of spaces. In a browser window, the change looks harmless, because the important part stands far to the right. In the terminal, the line wraps, and you see everything.
? `git show` with the hash of the commit, or `git show ':/^Fix the spaces'`.
? Look at the added lines. One of them starts with very many spaces and then has a `curl`.
? It sends **~/.ssh/id_ed25519**, the private key of whoever runs the script.
! git show ':/^Fix the spaces'
~ ans berths.csv: That is what the script should show. Look further to the right, behind the many spaces.
~ ans show.sh: That is the changed file itself. What does its new line send away?
## log > Read a suspicious change
The workflow can read the secret, and a harmless step called Warm up the cache prints it. The site replaces secrets with stars, but only in their original form. In base64, it looks like a technical number.
? On Boatyard: Actions, the run of last night, then the step Warm up the cache.
? Copy the text after cache key, and decode it: `echo TEXT | base64 -d`.
? Decoded, it is **tp_live_hK3v9QmZ7xWb2LrT5yNc8PdA**, the value of BOARD_KEY.
! echo dHBfbGl2ZV9oSzN2OVFtWjd4V2IyTHJUNXlOYzhQZEEK | base64 -d
~ ans BOARD_KEY: That is the name of the secret. Decode the text in the log, then you have its value.
# Contain
## stop > Find every door
As long as the token is valid, the stranger can come back. Only Marcus can revoke his own token, and he is on his way. You can make it worthless at once: with the role read, nobody can push with it any more.
? Settings of the repository, Collaborators.
? Change the role of marcus from admin to read.
? Open `boatyard.example/harbourline/berth-board/settings/access`. Choose `read` in the menu next to Marcus Oduya.
~ if hub-role ~ /^marcus=(write|maintain|triage)/: With `write`, the token can still push. Choose `read`.
~ if role(harbourline/berth-board, lena, none) || role(harbourline/berth-board, priya, none): You removed the wrong person. Add her again, with Add people, and give her the role write.
## key > Find every door
At 01:37, something was created that does not depend on Marcus at all. With it, the stranger could push even after a new password and a new token. That is why you look for all changes of the night, and not only for commits.
? Look at the audit log again: which action follows the two pushes?
? `public_key.create`, called ci-cache. It is a deploy key.
? Open `boatyard.example/harbourline/berth-board/settings/keys`. Click Delete next to ci-cache.
~ if hub-deploykey-deleted == board server: That was the key of the display in the hall. It was old and read only. The bad one is called ci-cache. For the task, use Reset.
## sec > Find every door
The value stood in a log, readable for everybody who can see the repository. You cannot know who has read it. The new value makes the old one useless. In real life, you would create it at the service first.
? Settings of the repository, Secrets.
? Type the same name, `BOARD_KEY`, and a new value. It replaces the old one.
? Open `boatyard.example/harbourline/berth-board/settings/secrets`. Type the name `BOARD_KEY` and a new value. Click Add secret.
~ if hub-secret-removed: The secret is gone, but the workflow needs it. Add it again with a new value.
# Repair
## fix > Repair
Two commits have to go, in between and after them is honest work. A revert for each of them leaves everything else as it is. Your Git signs by itself, so later everybody can see who did it.
? `git revert` takes several commits. Begin with the newer one.
? `git revert --no-edit ':/^Speed up the test' ':/^Fix the spaces'`
? Then `git push`. Look at the files again: `cat show.sh`.
! git revert --no-edit ':/^Speed up the test' ':/^Fix the spaces'
! git push
~ if !fileLike(/home/learner/berth-board, main, show.sh, /203\.0\.113/) && fileLike(/home/learner/berth-board, main, .boatyard/workflows/test.yml, /base64/): One is undone. The workflow still prints the secret: revert Speed up the test too.
~ if fileLike(/home/learner/berth-board, main, show.sh, /203\.0\.113/) && !fileLike(/home/learner/berth-board, main, .boatyard/workflows/test.yml, /base64/): One is undone. `show.sh` still sends the key: revert Fix the spaces too.
~ if !fileLike(/home/learner/berth-board, main, show.sh, /203\.0\.113/) && !fileLike(/home/learner/berth-board, main, .boatyard/workflows/test.yml, /base64/): Repaired on your computer. Now `git push`.
~ cmd /^git reset --hard/: Then the commit of Lena from this morning would be lost, and the evidence too. Use `git revert`.
## rule > Learn
The token was allowed to push straight to `main`, and nobody had to look. With this rule, the same token would have been worth very little. A signed commit is something that the stranger could not have made.
? Settings, Branches, Add rule, pattern `main`.
? Tick the pull request with 1 approval, signed commits, and no bypassing.
? Open `boatyard.example/harbourline/berth-board/settings/branches/new`. Type the pattern `main`. Tick Require a pull request before merging, Require signed commits, and Do not allow bypassing the above settings. Click Create.
~ if rule(harbourline/berth-board, main, pr, admins) && !rule(harbourline/berth-board, main, signed): One is missing: Require signed commits.
~ if rule(harbourline/berth-board, main, pr) && !rule(harbourline/berth-board, main, admins): The account of last night was an administrator. The rule must count for administrators too.
## rep > Learn
Mira needs facts, not guesses, and not a novel. Everything that she has to know is in your notes: the token, the time, the names, the copies, the key.
? Open the Incident Report on the desktop. Look up what you do not remember.
? The token was added 12 days ago. In the same night, harbourline/payroll was cloned too.
? In this order: token of Marcus in a public repository, 12, names are only text, harbourline/payroll, everybody who has run show.sh, the rule for main.
~ if report: Look at the fields with a red border. Each has a hint below it.
