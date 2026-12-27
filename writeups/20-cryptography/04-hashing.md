# Hashes: fingerprints of data

Give every file a fingerprint, notice the smallest change, check a download, and see why MD5 is finished.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/04-hashing) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Fingerprints

### 1. Make the SHA-256 hash of `letter.txt`. What are its first 8 characters?

A **hash** turns any data into a short number. It is like a fingerprint: small, but it belongs to exactly this file. The same file gives the same hash on every computer in the world.

- The name of the command is the name of the hash, with `sum` at the end.
- `sha256sum letter.txt`

**Answer:** `fa8a5379`

### 2. Hash a single letter, and then a whole file. How many hex digits does a SHA-256 hash always have?

The length says nothing about the data. That is useful: a hash of a film fits on a sticky note. It is also how you recognise a hash. 64 hex digits are probably SHA-256.

- Try something tiny: `echo a | sha256sum`. Compare the length with the last hash.
- Count them by machine: `echo a | sha256sum | cut -d' ' -f1 | tr -d '\n' | wc -c`.

**Answer:** `64`

### 3. In the Hash Viewer, flip five different bits of the message, one after the other

Now look inside. The Hash Viewer shows your message as bits. One click changes a single bit, as small as a change can be. Watch what the hash does.

- Click five different ones, and read the blue line each time.

### 4. How many of the 256 bits of the hash change then, roughly?

It is never one bit, and never all of them. A good hash behaves as if a coin was thrown for each bit. That is why similar files do not have similar hashes.

- Read the blue line for each of your clicks. The numbers are close together.
- A coin for every bit means one half.

**Answer:** `128`

## Check files

### 5. Lily keeps a list of checksums in `shipping`. Check the files against it. Which one was changed?

Lily made a list when the files were right. The command can read this list, calculate every hash again and compare. So you find a change even if the size and the date look the same.

- The files are in `shipping`. Go there first, because the list contains only names.
- The option is `-c`, for check.

**Answer:** `rates.csv`

### 6. Make such a list for the six text files in `archive`. Call it `archive/SHA256SUMS`

Do the same for the archive, before somebody changes it too. Keep such a list in another place. Whoever can change the files can also change a list that lies beside them.

```
cd ~/hashing/archive
sha256sum *.txt > SHA256SUMS
cd ..
```

### 7. Two files in `archive` have the same content. One is `2019-03.txt`. What is the name of the other one?

A copy under another name looks like a different file, but not to a hash. Backup programs use this to save each content only once. Investigators use it to find a known file on a disk with a million files.

- Equal files have equal hashes. Make the list, and put equal ones side by side.
- `sort` does that. You can compare the first column by eye, there are only six.

**Answer:** `2022-05.txt`

### 8. You downloaded a program twice. The maker's website shows the right hash. Which mirror gave you the real file?

A **mirror** is a server that offers copies of downloads. You have to trust it, unless you check. The maker shows the right hash on the website. One of your two files does not match, and you should never start that one.

- Read `download/website.txt`. Then make the hash of both files.
- `sha256sum download/*/*.run` shows both, one under the other.

**Answer:** `mirror-b`

## Broken fingerprints

### 9. Now `contract-a.bin` and `contract-b.bin`. Compare their MD5 hashes. How do both of them start? 6 characters

**MD5** was the standard for years, and you still find it everywhere. In 2004, researchers published two different blocks of data with the same MD5 hash. These are the original ones.

- The command is `md5sum`, and it takes several files.
- `md5sum contract-a.bin contract-b.bin`

**Answer:** `790540`

### 10. Prove that the two contracts are not the same, with `cmp` or with a better hash

Equal MD5, so equal files? No. This pair is a **collision**. Somebody who trusts MD5 would accept the wrong contract. A good hash still tells them apart.

```
sha256sum contract-a.bin contract-b.bin
```

### 11. In the Hash Viewer, tab **Short hashes**: find any two messages with the same 24-bit hash

SHA-256 has no known collision. But you can make it weak: the viewer cuts it after a few bits. Now you see how the length protects. Finding **any** two equal hashes is much easier than you would think.

- 24 bits have 16 million possible values, but the search needs only about 5000 tries.

### 12. Now find a message for one **given** hash, with only 16 bits. Watch how many tries it takes

Now the harder question. The hash is given, and you need a message that fits it. An attacker who wants to replace **your** file has to do this. Compare the number of tries with the last task.

- It takes about 65,000 tries, while any two equal ones need only about 320.
- With 256 bits, neither is possible.

## Small secrets

### 13. `gate.hash` is the SHA-256 hash of the gate code, three digits. Find the code

A guard stored only the hash of the gate code, to be safe. Going backwards is impossible. But there are only 1000 codes, so you go forwards with all of them. This is how leaked password lists are opened too.

- Make the hash of every code from 000 to 999, and compare it with the one in the file. A loop does that.
- `seq -w 0 999` counts with leading zeros. `printf %s` prints a code without a new line. Then let `grep` look for the hash from the file.

**Answer:** `472`
