# Hashes: fingerprints of data

## What you'll learn
- What a hash function promises, and what it does not
- How to check files and downloads
- What a collision is, and why MD5 and SHA-1 are finished
- Why the hash of a small secret is no protection

## What a hash is
A **hash function** reads data of any size and gives back a short, fixed number of bits. The result is called hash, digest, checksum or fingerprint.

```
$ echo -n ship | sha256sum
```

A good one, such as SHA-256, promises four things:

| Promise | Means |
|---|---|
| Always the same | The same data gives the same hash, on every computer |
| Fixed length | One letter or a whole film: always 256 bits, which are 64 hex digits |
| **One-way** | From the hash, nobody can calculate the data |
| **Collision resistant** | Nobody can find two different files with the same hash |

There is no key. Everybody can calculate the hash of everything. A hash is not encryption, and you cannot "decrypt" it.

## One bit changes everything
Change one single bit of the data, and about half of the bits of the hash change, in no order. This is the **avalanche effect**. So two similar files never have similar hashes. It also means that you cannot come closer to an answer step by step. A guess is right, or completely wrong.

The **Hash Viewer** shows this. Click a bit of the message, and watch the orange dots.

Do not forget the invisible new line: `echo ship` and `echo -n ship` have completely different hashes.

## The commands
| Command | Hash | Digits | Today |
|---|---|---|---|
| `md5sum` | MD5 (1992) | 32 | Broken since 2004 |
| `sha1sum` | SHA-1 (1995) | 40 | Broken since 2017 |
| `sha256sum` | SHA-256 (2001) | 64 | The normal choice |
| `sha512sum` | SHA-512 (2001) | 128 | Good |
| `b2sum` | BLAKE2 (2012) | 128 | Good and fast |
| `openssl dgst -sha3-256` | SHA-3 (2015) | 64 | Good, built in a completely different way |

## Check a list of files
`sha256sum` can write a list, and check it later.

```
sha256sum *.txt > SHA256SUMS
sha256sum -c SHA256SUMS
```

Each line of the list has the hash, two spaces, and the name. `-c` reads the list, calculates every hash again, and says `OK` or `FAILED`. With `--quiet`, it shows only the bad ones.

A trap: `sha256sum * > SHA256SUMS` puts the list itself into the list, because the shell creates the file before the command starts. Its hash can never be right. Choose the files with a pattern such as `*.txt`.

Security tools work like this too. A program for **file integrity monitoring** remembers the hashes of all system files, and gives an alarm when one changes. Virus scanners share the hashes of known malware.

## Find equal files
Equal content, equal hash, whatever the names are. Sort the list, and the equal ones stand side by side:

```
sha256sum *.txt | sort | uniq -w64 -D
```

`-w64` compares only the first 64 characters, the hash. `-D` shows all lines that have a twin.

## Check a download
Many projects show the hash of a program next to the download. After the download, calculate it yourself and compare the whole number, not only the first digits:

```
echo "THE-HASH  file.run" | sha256sum -c
```

This finds files that were damaged or exchanged on the way, for example on a mirror server. But if the attacker controls the page itself, they change the file and the hash. Then you need a **signature**, which comes in lab 12.

## Collisions
There are endlessly many files, but only 2^256 hashes. So somewhere, two files have the same one. That is a **collision**. The promise is only that nobody can find it.

For MD5, this promise is broken. In 2004, Xiaoyun Wang and her team showed two different blocks of data with the same MD5 hash. You have them in this lab. Today a normal computer makes such pairs in seconds. For SHA-1, it happened in 2017. An attacker can prepare two contracts, a good one and a bad one, with the same hash. You check the good one, and get the other.

Can you use MD5 to notice a damaged file? Yes, against accidents. Against people, no.

## The birthday problem
How long does it take to find any two equal hashes? In a room with 23 people, the chance that two share a birthday is already over 50%. Not with you, but any two of them. There are many more pairs than people.

For a hash of n bits it is the same:

| Search | Tries needed |
|---|---|
| Any two messages with the same hash | about 2^(n/2) |
| A message for one given hash | about 2^n |

So SHA-256 has 256 bits, but only 128 bits of protection against collisions. That is why hashes are twice as long as keys.

## Small secrets do not hide
A hash is one-way. But if there are only 1000 possible codes, you hash all 1000 of them and compare. This is called a **guessing** or dictionary attack:

```
for c in $(seq -w 0 999); do printf %s $c | sha256sum; done
```

So the hash of a PIN, a phone number or a date of birth hides nothing. Passwords have the same problem. The next lab is about that.

## Walkthrough
1. `sha256sum letter.txt`: b8e8aa71...
2. `echo a | sha256sum`: 64 digits, always
3. Hash Viewer: click five different bits
4. About 128 of 256, a half
5. `cd shipping`, `sha256sum -c SHA256SUMS`: rates.csv
6. `cd ../archive`, `sha256sum *.txt > SHA256SUMS`
7. `sha256sum *.txt | sort | uniq -w64 -D`: 2022-05.txt
8. Compare `sha256sum download/*/*.run` with `download/website.txt`: mirror-b
9. `md5sum contract-a.bin contract-b.bin`: 790540...
10. `sha256sum contract-a.bin contract-b.bin`: different
11. Hash Viewer, Short hashes, 24 bits, Find any two
12. 16 bits, Find one that fits
13. Try all codes from 000 to 999: 472

## Further reading
- [FIPS 180-4, the Secure Hash Standard](https://csrc.nist.gov/pubs/fips/180-4/upd1/final)
- [FIPS 202, SHA-3](https://csrc.nist.gov/pubs/fips/202/final)
- [NIST retires SHA-1](https://www.nist.gov/news-events/news/2022/12/nist-retires-sha-1-cryptographic-algorithm)
