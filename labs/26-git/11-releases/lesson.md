# Releases and signatures

At some point, others use your work. Then they need a fixed version with a clear name, and a way to know that it really comes from you. Tags, signatures and checksums are the tools for that.

## What you'll learn
- Name versions so that others can plan
- Lightweight, annotated and signed tags
- Sign commits with your SSH key, and check signatures
- Build a release and publish it with checksums
- Verify what you download

## Version numbers
Most projects use **semantic versioning**: three numbers, `major.minor.patch`.

| Change | Example | Number |
|--------|---------|--------|
| repair, nothing else changes | wrong order of columns | 1.0.0 → 1.0.**1** |
| something new, the old still works | a new option | 1.0.1 → 1.**1**.0 |
| something that worked before does not work any more | a renamed column | 1.1.0 → **2**.0.0 |

After a step, the numbers to the right go back to zero. Test versions get a suffix: `2.0.0-rc.1`, for release candidate. For people who use your software, the first number is the important one: read before you update.

## Tags
A **tag** is a name for a commit that does not move.

| Command | Makes |
|---------|-------|
| `git tag v2.0.0` | a **lightweight** tag: only a name |
| `git tag -a v2.0.0 -m "..."` | an **annotated** tag: an object with author, date and message |
| `git tag -s v2.0.0 -m "..."` | an annotated and **signed** tag. The right one for releases |

```bash
git tag                       # list
git show v2.0.0               # look at one
git push origin v2.0.0        # a normal push does not take tags with it
git describe                  # v1.0.1-4-g7c2d9e1: 4 commits after v1.0.1, at commit 7c2d9e1
```

A published tag is a promise. Do not move or delete it. If something is wrong, publish the next number.

## The problem: names are only text
In lab 1 you typed your own name into the configuration. You could have typed any name:

```bash
git -c user.name="Mira Okafor" -c user.email=mira@harbourline.lab commit ...
```

The log then shows Mira as the author. On a hosting site, even her picture appears. A **signature** ends this game: it is calculated with a private key that only Mira has, and everybody can check it with her public key.

## Sign
Since Git 2.34 (2021), you can sign with the same kind of **SSH key** that you use for the connection:

```bash
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true
git config --global tag.gpgsign true
```

After that, every commit is signed. For a single one, use `git commit -S`. The older way with **GPG** keys works too, but is more work.

The hosting site can show a badge **Verified**. For that, it must know your public key as a **signing key** (Settings, SSH and signing keys). This is a separate entry, even if it is the same key as for the connection. The address in the commit must be that of your account.

## Check
Your own Git needs a list of keys that you trust, one line for each:

```
mira@harbourline.lab ssh-ed25519 AAAAC3Nza...
priya@harbourline.lab ssh-ed25519 AAAAC3Nza...
```

```bash
git config --global gpg.ssh.allowedSignersFile ~/team-keys.txt
git log --show-signature
git verify-commit HEAD
git verify-tag v2.0.0
git log --format='%h %G? %an %s'
```

| `%G?` | Means |
|-------|-------|
| `G` | good signature of a known key |
| `U` | good signature, but the key is not in your list |
| `B` | bad: the content was changed after signing |
| `N` | no signature |

**No signature** does not prove a fake. Perhaps somebody has not set it up. But if a person signs everything, one commit without a signature is a reason to ask. Do it on another channel, for example by phone.

## Build a release
A release is a tag with notes and files. Build the files from the tag, not from your folder, where unfinished work may lie:

```bash
mkdir -p ~/release
git archive --prefix=berth-board-2.0.0/ -o ~/release/berth-board-2.0.0.tar.gz v2.0.0
cd ~/release
sha256sum berth-board-2.0.0.tar.gz > SHA256SUMS
sha256sum -c SHA256SUMS
```

`--prefix` puts everything into one folder, so that unpacking does not scatter files. The history and ignored files are not inside.

On the site: **Releases**, *Draft a new release*, choose the tag, write what is new, what was repaired, and what others must change. Attach the files.

## Verify a download
| Check | Protects against |
|-------|------------------|
| `sha256sum -c SHA256SUMS` | damaged or swapped files, **if** the list itself is right |
| a signature on the list or the tag | also against somebody who controls the download server |

In 2016, attackers changed the download page of a well-known Linux distribution. Its image had a back door, and they had changed the checksum on the page as well. Only people who checked the **signature** could notice.

## In the simulation
The signatures here are simulated: they work, but they are not cryptographically strong. The commands and settings are the real ones.

## Walkthrough
1. Ask `git describe`.
2. Choose the next number.
3. Set the list of trusted keys and look at the log.
4. Find the commit without a signature.
5. Set up signing.
6. Revert the fake commit, signed.
7. Add your signing key on Boatyard and push.
8. Make a signed tag and push it.
9. Build the archive.
10. Write and test the checksum.
11. Publish the release.
12. Check a foreign download.

## Further reading
- [Semantic Versioning 2.0.0](https://semver.org/)
- [Pro Git: Signing Your Work](https://git-scm.com/book/en/v2/Git-Tools-Signing-Your-Work)
- [Displaying verification statuses for commits, GitHub Docs](https://docs.github.com/en/authentication/managing-commit-signature-verification/displaying-verification-statuses-for-all-of-your-commits)
