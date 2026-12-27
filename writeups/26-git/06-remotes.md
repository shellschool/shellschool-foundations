# Remotes, push and pull

Connect your repository with a hosting site, exchange commits with colleagues, and get past the famous message "rejected".

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/06-remotes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Get your copy

### 1. Open the repository `harbourline/berth-board` on Boatyard. Who made the newest commit?

A hosting site shows the same history as your terminal, but in the browser, for the whole team. The line above the list of files is the newest commit, with its author.

- The window Tidebrowser is open at the right page already. Its address is `boatyard.example/harbourline/berth-board`.
- Look at the grey line on top of the files: a picture, a name, and the message Add opening hours.

**Answer:** `Lily Bright`

### 2. Make a personal access token on Boatyard: only for `harbourline/berth-board`, contents read and write, with an end date

Git will ask for a password, but the site does not accept your real one there. A token is a password for one purpose. Choose only this repository, only the contents, and an end date. Then a thief gets very little.

- Open `boatyard.example/settings/tokens/new`.
- Type a name such as dev01.
- Leave 30 days, and Only select repositories.
- Tick `harbourline/berth-board`.
- Set Contents to Read and write.
- Click Generate token.
- The token is shown once, so leave that page open for the next task.

### 3. Clone the repository over HTTPS into your home folder. Git asks for your name `learner`, and for the password: that is the token

Now the terminal. Git asks two questions. The user name is your login on the site. The password is the token: use the small terminal button next to it, or copy and paste. You see nothing while it goes in. That is normal.

- Type `git clone https://boatyard.example/harbourline/berth-board.git`.
- Then type `learner`.
- Then paste the token and press Enter.

### 4. Under which short name does your copy remember the address?

A clone remembers where it came from. The address is long, so it gets a short name. You could choose another one, but nearly everybody keeps the standard.

- Go into the new folder and ask for the remotes.
- `cd ~/berth-board`, then `git remote -v`.

**Answer:** `origin`

## Give and take

### 5. In `~/berth-board`, add the line `7,free,` to `berths.csv`, commit it, and push it to Boatyard

A commit is only on your computer until you push it. After the push, reload the page on Boatyard: your commit is there, with your name.

```
cd ~/berth-board
echo "7,free," >> berths.csv
git commit -am "Add berth 7"
git push
```

### 6. The ship `Kestrel` arrives at berth 3. Write that into the file, commit it, and push again. It is rejected

While you were working, Paige pushed a commit. The server would lose it if it accepted your version of `main`. So it says no. This is protection, not a problem with your work.

```
sed -i 's/^3,free,/3,Kestrel,2026-11-18/' berths.csv
git commit -am "Move Kestrel to berth 3"
git push
```

### 7. Somebody was faster. Fetch the news without changing your files. Which ship did Paige add?

Fetch downloads the commits and moves only the note `origin/main`. Your files stay as they are. So you can look at the news in peace before you take them.

- `git fetch`, then compare `main` with `origin/main`.
- `git log --oneline main..origin/main` shows what is new there. `git show origin/main` shows the change.

**Answer:** `Tern`

### 8. Bring her commit in, with yours on top of it, without a merge commit. Then push

Both sides have one new commit. With rebase, Git takes hers first and then puts yours on top. The history stays one straight line, and the push is accepted.

```
git pull --rebase
git push
```

## Branches on the server

### 9. Make a branch `notes/tides` with a new file `tides.md`, and push it so that it remembers its partner on the server

The server does not know your new branch yet. With `-u` you create it there and tie the two together. From then on, a plain `git push` is enough on this branch.

```
git switch -c notes/tides
echo "# Tides" > tides.md
git add tides.md
git commit -m "Start notes about tides"
git push -u origin notes/tides
```

### 10. Martin has deleted the branch `old-map` on the server. Your copy still lists it. Fetch in a way that removes it

Your copy keeps its notes about the server until you tell it to clean them. After some months, such a list is full of branches that do not exist any more, and nobody knows which ones are real.

```
git fetch --prune
```

## A better key

### 11. Change to SSH: make a key, give the public half to Boatyard, set the new address, and fetch once

With SSH, no secret travels to the site at all. Your private key stays on this computer and only proves that it is there. Compare the fingerprint of the server once, then your computer remembers it.

- Run `ssh-keygen -t ed25519`.
- On Boatyard, open Settings, then SSH and signing keys, and add the file that ends in `.pub`.
- Run `git remote set-url origin git@boatyard.example:harbourline/berth-board.git`.
- Run `git fetch`, compare the fingerprint with `cat ~/boatyard-host-key.txt`, and answer `yes`.

### 12. The token is not needed any more. Revoke it on Boatyard, or delete the file in which Git has stored it

A secret that nobody uses is only a risk. If you used the helper `store`, look into `~/.git-credentials`: your token stands there in plain text. Programs that steal passwords look exactly there.

```
rm ~/.git-credentials
```
