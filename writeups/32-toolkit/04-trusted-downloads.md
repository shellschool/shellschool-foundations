# Downloads that you can trust

Three mirrors, three valid checksums, and only one good file. Find it with signatures, add a package source with its key, and keep the system up to date.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/04-trusted-downloads) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Three mirrors

### 1. Every mirror brought its own list of checksums. Check the archive in each of the three folders. In how many of them does `sha256sum` say OK?

A **checksum** is the fingerprint of a file. `sha256sum -c` reads a list and checks every file on it. Do that in each of the three folders.

- Go into a folder with `cd mirror-a`, and check the list with `sha256sum -c SHA256SUMS`. Then the next one.
- All at once: `for m in mirror-*; do (cd $m && sha256sum -c SHA256SUMS); done`

**Answer:** `3`

### 2. All OK, and yet the files are not the same. How many different archives are there?

Three times the same name, three times OK. Now compare the files with each other, not each one with its own list.

- `sha256sum` can take several files at once.
- `sha256sum mirror-*/anchor-3.2.tar.gz`

**Answer:** `3`

### 3. The maker signs with minisign. Compare the four places in `~/keys` that show the key: `anchor.pub`, the manual, the slide and the forum. Which one shows another key?

The maker signs the list of checksums. To check that, you need the public key, and you must be sure that it is the right one. That is why you compare places that do not depend on each other.

- `cat ~/keys/anchor.pub` shows the key in the last line. Then look at the other three files.
- `grep` with the key as the search text finds the files that contain it. With `-L` it prints the ones that do not.

**Answer:** `forum-post.txt`

### 4. Verify the signature of `SHA256SUMS` in each folder, with `~/keys/anchor.pub`. In which folder is it wrong?

Now the signature. If somebody has changed the list, the signature does not fit any more, because only the maker can make a new one.

- The command is `minisign -Vm FILE -p KEY`.
- Do it for `mirror-a/SHA256SUMS`, `mirror-b/SHA256SUMS` and `mirror-c/SHA256SUMS`, always with `-p ~/keys/anchor.pub`.

**Answer:** `mirror-b`

### 5. Two signatures are valid. But read the trusted comment. Which version is really in `mirror-c`, although the file is called 3.2?

A valid signature says: this came from the maker. It does not say: this is the newest. Read the **trusted comment**, which is signed as well.

- Look at the last output again, at the line "Trusted comment" for mirror-c.
- The file is called anchor-3.2, but what did the maker sign?

**Answer:** `3.1`

### 6. Delete the two folders with the wrong files, so that nobody uses them by mistake

Wrong files that lie around get used, some day, by somebody in a hurry.

```
rm -r mirror-b mirror-c
```

## Unpack and keep

### 7. Look into the good archive first, then unpack it into `~/tools`

List before you unpack. An archive without a folder of its own spreads its files everywhere, and a careless one can even contain paths that lead out of the folder.

```
mkdir -p ~/tools
tar -tzf mirror-a/anchor-3.2.tar.gz
tar -xzf mirror-a/anchor-3.2.tar.gz -C ~/tools
```

### 8. Write the checksum of the good archive into `~/tools/SHA256SUMS`, so that you can check it again next year

In a year, you will find this program on the disk and ask yourself if it is still the one that you have checked. One line answers that.

```
sha256sum mirror-a/anchor-3.2.tar.gz >> ~/tools/SHA256SUMS
```

## Quick ways and package sources

### 9. There is also `install.sh`, the "quick" way. Read it. Which file does it write so that nobody needs a password for `sudo` any more?

The page of the project also offers a script. Many people pipe such a thing straight into a shell. You read it.

- `cat install.sh`. Look for `sudo`.
- One line writes something under `/etc/sudoers.d`. The file decides who may use `sudo`, and how.

**Answer:** `/etc/sudoers.d/99-anchor`

### 10. **Case Desk**: would you install it?

Six ways to get a program, and three answers. Ask yourself each time what you really know about the maker and about the way here.

- Good: apt, and the release with the known key.
- After checking: the tar.gz with a checksum, and the file of a colleague.
- No: the other two.

### 11. Now a whole package source. `sudo apt update` complains that a key is missing: `~/keys/harbour-tools.asc`. But two notices say that this key changes soon, and name two different new ones. Both are signed. Which notice is genuine?

You compare a key with the website as in module 20: `gpg --show-keys`, and `cat ~/keys/website.txt`. Here comes the harder case. A real change of a key is signed with the **old** key, because only its owner can do that.

- Import the key that you know, then verify both notices with it: `gpg --verify SIGNATURE FILE`.
- `gpg --import ~/keys/harbour-tools.asc`, then `gpg --verify ~/keys/notice-1.txt.asc ~/keys/notice-1.txt`, and the same with 2.

**Answer:** `notice-2.txt`

### 12. Put the key into `/etc/apt/keyrings/harbour-tools.gpg`, bind the source in `harbour-tools.list` to it with `signed-by`, and fetch the lists without an error

Two steps: the key goes into a folder that belongs to root, and the source names this key. The key is then good for this source and for nothing else.

```
sudo gpg --dearmor -o /etc/apt/keyrings/harbour-tools.gpg ~/keys/harbour-tools.asc
sudo sed -i 's#^deb http#deb [signed-by=/etc/apt/keyrings/harbour-tools.gpg] http#' /etc/apt/sources.list.d/harbour-tools.list
sudo apt update
```

### 13. Two security updates are waiting. Install them

The lists are fresh now, and two packages have security updates. Do that before an engagement, never in the middle of one.

```
sudo apt upgrade
```
