# Stop the damage
## alert > The order
The scanner reads every commit, also the old ones. An alert shows the kind of secret, the file, the line and the commit. Two alerts are open here.
? The page with the alerts is open already. Click the one about Gantry Cloud.
? Look at the list Found in.
? The file is **deploy.env**.
! git log -p --all -G GTKA -- deploy.env
~ ans id_deploy: That is the other alert, the private key. Where is the Gantry Cloud key?
~ ans upload.sh: This script reads the key, but the value stands in another file.
## used > The order
Now you find out whether this is a mistake or an attack. The repository was public for two weeks. The log of the service shows who has used the key. Your own computers have addresses that begin with 10.20.4.
? `gantryctl keys list` shows the keys of the company. Compare the first eight characters.
? The key is k2: `gantryctl keys log k2`.
? The address that is not yours is **198.51.100.77**. It asked who am I, listed the storage, fetched something and started a computer.
! gantryctl keys list
! gantryctl keys log k2
~ ans 10.20.4.31: That is this computer, dev01. Look for an address from outside.
~ ans 10.20.4.60: That is our backup server. Look at the other key.
## revoke > The order
A stranger is using the key. Every minute counts, so you do not wait until the history is clean. After this command, all copies of the key in the world are worthless.
? The tool has a command for it. Take care with the ID.
? `gantryctl keys revoke k2`
! gantryctl keys revoke k2
~ if revoked(k1): You have switched off the key of the backup. In real life, the phone would ring now. Use Reset to repair the lab, and look at the list before you type.
## dkey > The order
The second secret is the private half of an SSH key. The matching public half is a deploy key on Boatyard: whoever has the private one can read the repository. It is dead as soon as the public half is deleted. The server gets a new pair later.
? On Boatyard: the repository, Settings, Deploy keys.
? Click Delete next to board server.
? Open `boatyard.example/harbourline/berth-board/settings/keys`. Click Delete.
~ if hub-key-deleted: That was a key of your own account. The deploy key is in the settings of the repository.
# Now and before
## untrack > Deleting does not help
`git rm` would also delete the file from your disk, and the script needs it. With `--cached`, only Git forgets it. The line in `.gitignore` prevents that the next `git add .` brings it back.
? `git rm --cached deploy.env`, then add the name to `.gitignore`.
? `echo deploy.env >> .gitignore`, then add and commit.
? `git rm --cached deploy.env`, `echo deploy.env >> .gitignore`, `git add .gitignore`, `git commit -m "Stop tracking deploy.env"`.
! git rm --cached deploy.env
! echo deploy.env >> .gitignore
! git add .gitignore
! git commit -m "Stop tracking deploy.env"
~ if gone(/home/learner/berth-board/deploy.env): The file is gone from the disk. Bring it back: `git show HEAD~1:deploy.env > deploy.env` (or `HEAD:` if you have not committed yet). `--cached` avoids that.
~ if tracked(/home/learner/berth-board, deploy.env) && ignored(/home/learner/berth-board, deploy.env): `.gitignore` does not work for files that Git already tracks. `git rm --cached deploy.env`.
~ if untracked(/home/learner/berth-board, deploy.env) && !ignored(/home/learner/berth-board, deploy.env): Git forgets it now, but nothing prevents the next accident. Add `deploy.env` to `.gitignore`.
## still > Deleting does not help
Many people stop here and feel safe. The file list on the website looks clean. But one command shows everything, and an attacker knows this command.
? `git push`, then search all commits for the key.
? `git log -p --all -S GTKAH4V6`
! git push
! git log -p --all -S GTKAH4V6
~ if nointree(/home/learner/berth-board, HEAD, deploy.env) && intree(hub:harbourline/berth-board, main, deploy.env): Not pushed yet: `git push`.
~ cmd /^git log -S/: That lists the commits. Add `-p`, so that the lines appear too.
# Clean the past
## fresh > Rewrite the whole history
The next tool rewrites everything and throws away the old commits at once, also the reflog. In a fresh copy, a mistake costs nothing.
? `git clone` with a second word: the name of the new folder.
? `git clone git@boatyard.example:harbourline/berth-board.git ~/clean`
! git clone git@boatyard.example:harbourline/berth-board.git ~/clean
~ cmd /^cp -/: A copy of the folder is not a fresh clone, and the tool will refuse. Use `git clone`.
## files > Rewrite the whole history
Both files have no other purpose, so they can go completely. `--path` names them, `--invert-paths` says: everything except these. The tool walks through all commits and writes them again.
? `cd ~/clean`. The options are `--invert-paths` and two times `--path`.
? `git filter-repo --invert-paths --path deploy.env --path id_deploy`
? Then check with `git log -p --all -S GTKA`. It must stay silent.
! cd ~/clean
! git filter-repo --invert-paths --path deploy.env --path id_deploy
! git log -p --all -S GTKA
~ if git-filter-refused && !git-filter-repo: The tool wants a fresh clone. Go to `~/clean`. Do not use `--force` in your working copy.
~ if git-filter-repo && histLike(/home/learner/clean, /PRIVATE KEY/): One of the two is still there. Run it again with both files, or only with the missing one.
~ if git-filter-repo && !histLike(/home/learner/clean, /Cormorant/): Without `--invert-paths`, the tool keeps only these files and deletes the rest. Remove the folder and start again with a fresh clone.
## force > Rewrite the whole history
The server still has the old history. Your new one shares nearly no commit with it, so a normal push is impossible. This is one of the rare cases for force. The tag `v1.0` points to an old commit too, so it must be replaced as well.
? First add the remote again: `git remote add origin git@boatyard.example:harbourline/berth-board.git`.
? Then two pushes: one with `--all`, one with `--tags`, both with `--force`.
? `git push --force --all origin`, `git push --force --tags origin`.
! git remote add origin git@boatyard.example:harbourline/berth-board.git
! git push --force --all origin
! git push --force --tags origin
~ if git-filter-repo && noremote(/home/learner/clean, origin): The tool has removed `origin`. Add it again: `git remote add origin git@boatyard.example:harbourline/berth-board.git`.
~ if git-push-forced && ref(hub:harbourline/berth-board, refs/tags/v1.0): The branch is clean. The tag still holds the old commits: `git push --force --tags origin`.
~ if git-push-rejected: Git protects the old history. This time you really want to replace it: `--force`.
# Prevent
## closed > The order
An alert is closed with a reason, so that others understand later what was done. Both secrets are dead now: the key at the service, the other one at Boatyard.
? Open each alert and choose Close as.
? The true reason is Revoked, for both.
? Open `boatyard.example/harbourline/berth-board/security/secret-scanning/1`. Open the menu Close as and choose Revoked. Do the same for number 2.
~ if hub-alert-closed && !alerts(harbourline/berth-board, 0): One is still open. Do the same with the other alert.
~ if hub-alert-closed != revoked && alerts(harbourline/berth-board, 0): Both are closed, but the reason is wrong. They were real, and now they are revoked. That difference matters to the next person who looks for real incidents.
## prot > Prevent the next one
Scanning finds a secret after it has arrived. Then it is already too late to be calm. Push protection looks into the push and refuses it. The secret stays on your computer, and you can simply repair the commit.
? It is a setting of the repository.
? Settings, Code security, Push protection.
? Open `boatyard.example/harbourline/berth-board/settings/security`. Tick Push protection.
## test > Prevent the next one
You test a smoke detector with a little smoke. The dummy key has the right form, but opens nothing. Read the answer of the server: it names the commit, the file and the line.
? Copy the file into `~/clean`, add it, commit it, push.
? `cp ~/canary.txt .`, `git add canary.txt`, `git commit -m "Test the protection"`, `git push origin main`.
? After that, take the commit away: `git reset --hard HEAD~1`.
! cd ~/clean
! cp ~/canary.txt .
! git add canary.txt
! git commit -m "Test the protection"
! git push origin main
! git reset --hard HEAD~1
~ if intree(hub:harbourline/berth-board, main, canary.txt): The push went through, so the protection was not on yet. Switch it on, and try with a second copy of the file under another name and another commit.
~ if setting(harbourline/berth-board, push) && exists(/home/learner/clean/canary.txt): Commit it and push. It should be refused.
