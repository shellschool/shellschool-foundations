# Releases and signatures

Give a version a name, sign it, publish it with checksums, and unmask a commit that only pretends to be from Mary.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/26-git/11-releases) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The next number

### 1. How many commits were made since the newest tag? Ask `git describe`

`git describe` answers the question which version is this? It takes the nearest tag before the current commit, and counts the steps from there.

- Type the command without any option.
- `git describe` prints something like tag, number, hash.

**Answer:** `4`

### 2. One of these commits breaks the programs of others. What is the right number for the next version?

Look at what has changed since the last version. One message contains the word that every user of your program fears. Which of the three numbers stands for that?

- `git log v1.0.1..` shows the commits with their full messages.
- A renamed column breaks programs that read it. That is the first number. The others go back to zero.

**Answer:** `2.0.0`

## Who was it really?

### 3. Tell Git which keys belong to whom: the list is `~/team-keys.txt`. Then show the log with signatures

A signature is only useful if you know whose key it is. The list in `team-keys.txt` was collected by Mary in person. With it, Git can say more than there is a signature: it says from whom.

```
git config --global gpg.ssh.allowedSignersFile ~/team-keys.txt
git log --show-signature -8
```

### 4. Which commit carries the name of Mary, but not her signature? Give its short hash

Mary signs everything. One commit with her name has no signature, and it switches off a check. She was on a boat that day. Somebody typed her name into the configuration, more was not necessary.

- A short list helps: `git log --format='%h %G? %an %s'`. The letter N means no signature.
- Look for the line with N and Mary Oakley.

**Answer:** `dcefe22`

### 5. Set Git up to sign with your SSH key, always

From today, your commits can prove that they are yours. You already have an SSH key, and Git can use it for signatures too. The value for the key is the public file. Git finds the private one next to it.

```
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
```

### 6. Take back the commit that is not from Mary, with a signed commit of your own

The commit is on the server and others have it, so you do not delete it. Revert makes the undo visible, and your signature says who did it. Look at the result with `git log --show-signature -1`.

```
git revert --no-edit dcefe22
```

### 7. Add your key to Boatyard as a signing key, and push. Your commit gets the badge Verified

Boatyard knows your key for the connection already. For signatures it needs a second entry, because the two rights are separate. After the push, look at the list of commits: two rows without a badge remain, and you know both stories.

- Open `boatyard.example/settings/keys`.
- Choose the key type Signing Key.
- Use Read a file of this computer and take `id_ed25519.pub`.
- Click Add SSH key.
- Run `git push` in the terminal.

## Publish

### 8. Make the signed tag `v2.0.0` with a message, and push it

A signed tag covers the whole history below it, because every commit contains the hash of its parent. One signature protects everything. Remember that a normal push leaves tags at home.

```
git tag -s v2.0.0 -m "The column since is now called arrival"
git push origin v2.0.0
```

### 9. Pack exactly this version into `~/release/berth-board-2.0.0.tar.gz`, so that everything lies in a folder `berth-board-2.0.0` inside

The archive comes from the tag, not from your folder. So nothing slips in: no log files, no notes, no half finished work. The folder inside has the version in its name, as people expect it.

```
mkdir -p ~/release
git archive --prefix=berth-board-2.0.0/ -o ~/release/berth-board-2.0.0.tar.gz v2.0.0
```

### 10. Write the SHA-256 checksum of the archive into `~/release/SHA256SUMS`, and test it

With the checksum, everybody can see whether the file arrived in one piece. Go into the folder first, so that the list contains only the name of the file and not your path.

```
cd ~/release
sha256sum berth-board-2.0.0.tar.gz > SHA256SUMS
sha256sum -c SHA256SUMS
```

### 11. Publish the release on Boatyard: tag `v2.0.0`, some notes, and both files

The release page is what other people see. Write for them: what is new, what must they change? The renamed column belongs at the top.

- Open `boatyard.example/harbourline/berth-board/releases/new`.
- Type `v2.0.0` as the tag.
- Write some notes.
- Attach `berth-board-2.0.0.tar.gz` and `SHA256SUMS`.
- Click Publish release.

### 12. Now you are the customer. In `~/Downloads/pump` lies a release of somebody else. Which file is not the one that was published?

Now the other side. Before you start a program from the internet, compare it with the list of its publisher. One command checks all files. A failed line means: do not run it, delete it, and ask.

- `cd ~/Downloads/pump`. There is a list called SHA256SUMS.
- `sha256sum -c SHA256SUMS`

**Answer:** `pump-1.4.0-arm.bin`
