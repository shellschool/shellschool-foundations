# Get your copy
## look > Names on the well-known sites
A hosting site shows the same history as your terminal, but in the browser, for the whole team. The line above the list of files is the newest commit, with its author.
? The window Tidebrowser is open at the right page already. Its address is `boatyard.example/harbourline/berth-board`.
? Look at the grey line on top of the files: a picture, a name, and the message Add opening hours.
? The newest commit is by **Lena Brandt**.
~ ans mira: She made the first commit. Look at the line above the list of files.
~ ans priya: Close, she made the one before. Look at the line above the list of files.
## token > Tokens
Git will ask for a password, but the site does not accept your real one there. A token is a password for one purpose. Choose only this repository, only the contents, and an end date. Then a thief gets very little.
? Click your round picture at the top right, then Settings, then Personal access tokens. There is a button Generate new token.
? Choose only one repository, and only what Git needs to push: Contents.
? Open `boatyard.example/settings/tokens/new`. Type a name such as dev01. Leave 30 days, and Only select repositories. Tick `harbourline/berth-board`. Set Contents to Read and write. Click Generate token. The token is shown once, so leave that page open for the next task.
~ if hub-token && !token(harbourline/berth-board, write): Your token does not fit yet. It should open exactly one repository, with Contents: Read and write, and it needs an end date. Revoke it and make a new one.
## clone > Clone
Now the terminal. Git asks two questions. The user name is your login on the site. The password is the token: use the small terminal button next to it, or copy and paste. You see nothing while it goes in. That is normal.
? The command is `git clone` with the HTTPS address. You find it under the green button Code on the page of the repository.
? If you do not want to paste the token each time, first run `git config --global credential.helper store`. The lesson explains what that means.
? Type `git clone https://boatyard.example/harbourline/berth-board.git`. Then type `learner`. Then paste the token and press Enter.
~ if git-auth == password: That was the password of your account. Git needs the token that you made on Boatyard.
~ if git-auth == wrong: Boatyard does not know this token. Copy it again from the page Personal access tokens. If the page is gone, make a new one.
~ if git-auth == expired: This token has expired. Make a new one.
~ cmd /^git clone git@/: That is the SSH address. We come to that in the last tasks. Use the one with `https://`.
## origin > Clone
A clone remembers where it came from. The address is long, so it gets a short name. You could choose another one, but nearly everybody keeps the standard.
? Go into the new folder and ask for the remotes.
? `cd ~/berth-board`, then `git remote -v`.
? The name in the first column is **origin**.
! cd ~/berth-board
! git remote -v
# Give and take
## push > Push
A commit is only on your computer until you push it. After the push, reload the page on Boatyard: your commit is there, with your name.
? Three steps: change the file, commit, push.
? `echo "7,free," >> berths.csv`, then `git commit -am "Add berth 7"`.
? Then `git push`.
! cd ~/berth-board
! echo "7,free," >> berths.csv
! git commit -am "Add berth 7"
! git push
~ if fileLike(/home/learner/berth-board, main, berths.csv, /^7,free/m): Committed on your computer. Now `git push`.
~ if exists(/home/learner/berth-board/berths.csv) && changed(/home/learner/berth-board, berths.csv): Changed, but not committed. `git commit -am "Add berth 7"`.
~ if git-push-rejected ~ /fetch first/: Somebody was faster. `git pull --rebase`, then `git push`.
## rej > Rejected
While you were working, Priya pushed a commit. The server would lose it if it accepted your version of `main`. So it says no. This is protection, not a problem with your work.
? Change berth 3 to `3,Kestrel,2026-11-18`, commit, push.
? `sed -i 's/^3,free,/3,Kestrel,2026-11-18/' berths.csv`, then `git commit -am "Move Kestrel to berth 3"`.
? Then `git push`, and read the hint that Git prints.
! sed -i 's/^3,free,/3,Kestrel,2026-11-18/' berths.csv
! git commit -am "Move Kestrel to berth 3"
! git push
~ if exists(/home/learner/berth-board/berths.csv) && fileLike(/home/learner/berth-board, main, berths.csv, /^3,Kestrel/m): Committed. Now try `git push`, and see what happens.
~ cmd /^git push .*(-f|--force)/: Careful! That overwrites the work of a colleague. Never do this on a shared branch.
## news > Fetch and pull
Fetch downloads the commits and moves only the note `origin/main`. Your files stay as they are. So you can look at the news in peace before you take them.
? `git fetch`, then compare `main` with `origin/main`.
? `git log --oneline main..origin/main` shows what is new there. `git show origin/main` shows the change.
? Priya wrote that **Tern** arrives at berth 5.
! git fetch
! git log --oneline main..origin/main
~ ans Petrel: Petrel was there before. Look at the line with the plus.
~ ans Kestrel: That is your own ship. What did Priya write?
## pull > Rejected
Both sides have one new commit. With rebase, Git takes hers first and then puts yours on top. The history stays one straight line, and the push is accepted.
? `git pull` has an option for this way.
? `git pull --rebase`, then `git push`.
! git pull --rebase
! git push
~ if git-diverged: Git asks you to decide. Choose rebase: `git pull --rebase`.
~ if exists(/home/learner/berth-board/.git) && !linear(/home/learner/berth-board, main): You made a merge commit. That is a valid way too, but the task asks for a straight line. If it is not pushed yet: `git reset --hard HEAD~1`, then `git pull --rebase`.
~ if exists(/home/learner/berth-board/.git) && fileLike(/home/learner/berth-board, main, berths.csv, /^5,Tern/m) && fileLike(/home/learner/berth-board, main, berths.csv, /^3,Kestrel/m): Both commits are in your branch now. `git push`.
# Branches on the server
## up > Push
The server does not know your new branch yet. With `-u` you create it there and tie the two together. From then on, a plain `git push` is enough on this branch.
? `git switch -c notes/tides`, make the file, add and commit it.
? For the first push: `git push -u origin notes/tides`.
? `git switch -c notes/tides`, `echo "# Tides" > tides.md`, `git add tides.md`, `git commit -m "Start notes about tides"`, `git push -u origin notes/tides`.
! git switch -c notes/tides
! echo "# Tides" > tides.md
! git add tides.md
! git commit -m "Start notes about tides"
! git push -u origin notes/tides
~ if intree(hub:harbourline/berth-board, notes/tides, tides.md): It is on the server, but the branch does not know its partner. `git push -u origin notes/tides`.
~ if exists(/home/learner/berth-board/.git) && branch(/home/learner/berth-board, notes/tides): The branch exists here. Commit the file, then push with `-u`: `git push -u origin notes/tides`.
## prune > Tidy up
Your copy keeps its notes about the server until you tell it to clean them. After some months, such a list is full of branches that do not exist any more, and nobody knows which ones are real.
? `git branch -r` still shows `origin/old-map`. `git fetch` has an option that removes such leftovers.
? `git fetch --prune`
! git fetch --prune
~ cmd /^git push .*--delete/: It is gone on the server already. Only your notes are old: `git fetch --prune`.
~ cmd /^git branch -d/: That is for your own branches. For the notes about the server: `git fetch --prune`.
# A better key
## ssh > SSH
With SSH, no secret travels to the site at all. Your private key stays on this computer and only proves that it is there. Compare the fingerprint of the server once, then your computer remembers it.
? There are four steps: a key, Boatyard, the address, a fetch. The lesson has the commands.
? On Boatyard: Settings, SSH and signing keys. There is a button that reads the file from this computer. Take the one with `.pub`.
? Run `ssh-keygen -t ed25519`. On Boatyard, open Settings, then SSH and signing keys, and add the file that ends in `.pub`. Run `git remote set-url origin git@boatyard.example:harbourline/berth-board.git`. Run `git fetch`, compare the fingerprint with `cat ~/boatyard-host-key.txt`, and answer `yes`.
~ if hub-private-pasted && !hub-key: That was the private half. It must stay on your computer. Take the file that ends in `.pub`.
~ if git-auth == no key: Boatyard does not know your key yet. Add the content of `~/.ssh/id_ed25519.pub` under Settings, SSH and signing keys, as an Authentication Key.
~ if hub-key && exists(/home/learner/berth-board/.git) && !remoteLike(/home/learner/berth-board, origin, /git@/): Boatyard knows your key. Now change the address: `git remote set-url origin git@boatyard.example:harbourline/berth-board.git`.
~ if hub-signkey && !hub-key: You added it as a signing key. For the connection, choose the type Authentication Key.
~ if exists(/home/learner/berth-board/.git) && remoteLike(/home/learner/berth-board, origin, /git@/): The address is changed. Test it: `git fetch`.
## gone > Tokens
A secret that nobody uses is only a risk. If you used the helper `store`, look into `~/.git-credentials`: your token stands there in plain text. Programs that steal passwords look exactly there.
? On Boatyard: Settings, Personal access tokens, Revoke. That is the thorough way, because it works for every copy of the token.
? If you have the file, you can also delete it: `rm ~/.git-credentials`.
! rm ~/.git-credentials
~ cmd /^cat .*git-credentials/: There it is, readable for every program of your account. Delete the file, or revoke the token on Boatyard.
