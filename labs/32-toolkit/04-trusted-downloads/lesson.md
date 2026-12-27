# Downloads that you can trust

A tester installs more strange programs than most people, and runs them on a computer with the keys of clients. That makes testers a popular target: more than once, a "tool" or a "proof of concept" on a code hosting site was written to steal from the people who tried it. So this lab asks three questions about every file: is it complete, is it from the maker, and is it the version that it claims to be?

## What you'll learn

- What a checksum proves, and what it does not
- How to verify a signature with `minisign`
- Why the public key must come from another place than the file
- How to add a package source to apt without giving it power over everything else

## Complete is not the same as genuine

You know hashes and signatures from module 20. Here is what they mean for a download:

| You check | It proves | It does not prove |
|---|---|---|
| Checksum from the same page | the file is complete | who made it. Whoever changes the file changes the list as well |
| Checksum from **another** place | the file is the one that the other place means | that the other place is right |
| Signature, with a key that you trust | the owner of the key signed exactly these bytes | that this is the newest version |
| What was **signed**: version and date | that you did not get an old file under a new name | that the program has no mistakes |

```bash
sha256sum -c SHA256SUMS        # all files of the list
sha256sum -c --ignore-missing SHA256SUMS     # only the ones that you have
```

Makers often sign only the list of checksums. So the chain is: the key signs the list, the list names the file.

## minisign

`minisign` is a small, real program for exactly this job. A public key fits into one line. The signature lies next to the file and ends in `.minisig`.

```bash
minisign -Vm SHA256SUMS -p anchor.pub
minisign -Vm SHA256SUMS -P RWQ...the.key.as.text...
```

`-V` verifies, `-m` names the file, `-p` the file with the public key. The good answer:

```
Signature and comment signature verified
Trusted comment: anchor 3.2, released 2026-10-30
```

Two comments stand in a signature file. The **untrusted comment** can be changed by anybody. The **trusted comment** is signed as well, so you can believe it. Read it! An attacker who cannot make a new signature can still give you an **old** file with its old, valid signature. That is called a **rollback**: you get a version with a hole that was repaired long ago.

Other projects use `gpg` (`file.asc` or `file.sig`), `signify` from OpenBSD, or `cosign`. The questions stay the same.

## Is it the right key?

A signature is only as good as the key with which you check it. If the key stands next to the file on the same server, you have gained nothing. So:

1. Get the key from **two or three places that do not depend on each other**: the website, the manual, the repository, a talk, an earlier version on your own disk.
2. Compare all of it, or the **fingerprint**, not only the last characters.
3. Keep the key. At the next version, it must be the same.
4. "The key has changed, use this one now" is a sentence that an attacker writes, too.

### When a key changes

Keys do change: they expire, or somebody has lost one. An honest maker announces it early, and signs the notice **with the old key**. So the trust goes over from one key to the next, like a relay. Verify the notice with the key that you have:

```bash
gpg --import harbour-tools.asc
gpg --verify notice.txt.asc notice.txt
```

A notice that is signed only with the new key proves nothing: whoever wrote it could make that key a minute ago, with any name. If the old key was **stolen**, its signature is worth nothing either. Then only other ways help: the website, a call, a colleague who has met the people.

## Quick installers

```bash
curl -s https://get.some-tool.example | sudo bash
```

This line gives a stranger all rights on your computer, unseen. The server can even notice that the output goes into a shell, and send something else than it shows in your browser. If a project offers nothing better:

1. `curl -O` the script, and read it.
2. Look for `sudo`, for `rm`, for writing into `/etc`, `~/.bashrc` or `~/.ssh`, and for more downloads.
3. Do by hand the two or three steps that are really needed.

## Package sources

The packages of your distribution are signed, and `apt` checks that by itself. A source of another maker needs its key. Three steps:

```bash
gpg --show-keys harbour-tools.asc                # look at it, compare the fingerprint
sudo gpg --dearmor -o /etc/apt/keyrings/harbour-tools.gpg harbour-tools.asc
```

`--dearmor` turns the readable form into the binary form. Then bind the source to this key, in its file under `/etc/apt/sources.list.d/`:

```
deb [signed-by=/etc/apt/keyrings/harbour-tools.gpg] http://packages.harbourline.lab/tools noble main
```

- `signed-by` means: only this key, and only for this source.
- `apt-key add`, which you still find in old instructions, made a key valid for **all** sources. It is out of date.
- `[trusted=yes]` switches the check off: apt then only warns, and installs whatever comes. Never use it.
- A file that ends in `.gpg` must hold the binary form, and one in readable form must end in `.asc`. Otherwise apt ignores it.

Newer systems also know the form with several lines, in files that end in `.sources`. There the line is called `Signed-By:`.

Every extra source is one more firm that can put programs onto your computer with the rights of root. Few and well known is better than many.

## Stay up to date

The tools of a tester have holes as well. A packet analyser reads data that strangers have made, and it is one of the programs with the most security updates. Update the computer before every engagement, not in the middle of one: a new version may behave differently, and that belongs into your notes.

```bash
sudo apt update && sudo apt upgrade
```

## Walkthrough

1. Check the three lists with `sha256sum -c`.
2. Compare the three hashes with each other.
3. Compare the four places with the public key.
4. `minisign -Vm` in all three folders.
5. Read the trusted comment.
6. Delete the two bad folders.
7. List the good archive with `tar -tzf`, then unpack it into `~/tools`.
8. Keep its checksum.
9. Read `install.sh` and find the dangerous line.
10. Case Desk: six ways to get a program.
11. `gpg --verify` both notices with the old key.
12. Store the key, add `signed-by`, run `apt update`.
13. `apt upgrade`.

## Further reading

- [minisign, documentation of the author](https://jedisct1.github.io/minisign/)
- [apt-secure(8), how apt checks its archives](https://manpages.debian.org/bookworm/apt/apt-secure.8.en.html)
- [sources.list(5), with signed-by](https://manpages.debian.org/bookworm/apt/sources.list.5.en.html)
- [SLSA, levels for the way from source to download](https://slsa.dev/)
