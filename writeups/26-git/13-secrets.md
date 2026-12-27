# Secrets in the history

A cloud key and a private key were pushed, and somebody has already used one of them. Stop the damage first, then clean the history, then make sure that it cannot happen again.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/13-secrets) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Stop the damage

### 1. Look at the alerts on Boatyard. In which file is the Gantry Cloud access key?

The scanner reads every commit, also the old ones. An alert shows the kind of secret, the file, the line and the commit. Two alerts are open here.

- The page with the alerts is open already. Click the one about Gantry Cloud.
- Look at the list Found in.

**Answer:** `deploy.env`

### 2. Has somebody used this key? Ask the service: `gantryctl keys list`, then the log of the key. Which foreign address do you see?

Now you find out whether this is a mistake or an attack. The repository was public for two weeks. The log of the service shows who has used the key. Your own computers have addresses that begin with 10.20.4.

- `gantryctl keys list` shows the keys of the company. Compare the first eight characters.
- The key is k2: `gantryctl keys log k2`.

**Answer:** `198.51.100.77`

### 3. First things first: revoke this key at the service. Not the other one, the backup needs it

A stranger is using the key. Every minute counts, so you do not wait until the history is clean. After this command, all copies of the key in the world are worthless.

```
gantryctl keys revoke k2
```

### 4. The private key `id_deploy` belongs to the deploy key of the server. Delete that deploy key on Boatyard

The second secret is the private half of an SSH key. The matching public half is a deploy key on Boatyard: whoever has the private one can read the repository. It is dead as soon as the public half is deleted. The server gets a new pair later.

- Open `boatyard.example/harbourline/berth-board/settings/keys`.
- Click Delete.

## Now and before

### 5. `deploy.env` should stay on your disk, but Git must forget it, now and in future. Commit that

`git rm` would also delete the file from your disk, and the script needs it. With `--cached`, only Git forgets it. The line in `.gitignore` prevents that the next `git add .` brings it back.

```
git rm --cached deploy.env
echo deploy.env >> .gitignore
git add .gitignore
git commit -m "Stop tracking deploy.env"
```

### 6. Push that. Then prove that the key is still in the history

Many people stop here and feel safe. The file list on the website looks clean. But one command shows everything, and an attacker knows this command.

```
git push
git log -p --all -S GTKAH4V6
```

## Clean the past

### 7. Make a fresh clone in `~/clean` for the big cleaning

The next tool rewrites everything and throws away the old commits at once, also the reflog. In a fresh copy, a mistake costs nothing.

```
git clone git@boatyard.example:harbourline/berth-board.git ~/clean
```

### 8. In `~/clean`, remove the files `deploy.env` and `id_deploy` from every commit, with `git filter-repo`

Both files have no other purpose, so they can go completely. `--path` names them, `--invert-paths` says: everything except these. The tool walks through all commits and writes them again.

```
cd ~/clean
git filter-repo --invert-paths --path deploy.env --path id_deploy
git log -p --all -S GTKA
```

### 9. Push the clean history over the old one: all branches and all tags

The server still has the old history. Your new one shares nearly no commit with it, so a normal push is impossible. This is one of the rare cases for force. The tag `v1.0` points to an old commit too, so it must be replaced as well.

```
git remote add origin git@boatyard.example:harbourline/berth-board.git
git push --force --all origin
git push --force --tags origin
```

## Prevent

### 10. Close both alerts on Boatyard, with the reason that is true

An alert is closed with a reason, so that others understand later what was done. Both secrets are dead now: the key at the service, the other one at Boatyard.

- Open `boatyard.example/harbourline/berth-board/security/secret-scanning/1`.
- Open the menu Close as and choose Revoked.
- Do the same for number 2.

### 11. Switch on push protection, so that the next secret does not even arrive

Scanning finds a secret after it has arrived. Then it is already too late to be calm. Push protection looks into the push and refuses it. The secret stays on your computer, and you can repair the commit.

- Open `boatyard.example/harbourline/berth-board/settings/security`.
- Tick Push protection.

### 12. Test it: in `~/clean`, commit a copy of `~/canary.txt` and try to push it

You test a smoke detector with a little smoke. The dummy key has the right form, but opens nothing. Read the answer of the server: it names the commit, the file and the line.

```
cd ~/clean
cp ~/canary.txt .
git add canary.txt
git commit -m "Test the protection"
git push origin main
git reset --hard HEAD~1
```
