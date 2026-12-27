# Good and bad randomness

## What you'll learn
- Where a computer gets random numbers from, and which ones are safe
- What entropy measures, and what it does not
- Why a secret made from the clock is no secret
- How to count the strength of a key, a PIN or a passphrase in bits

## Why it matters
Every key, every session and every reset link starts with a random number. If an attacker can guess that number, the best cipher in the world does not help. Many famous breaks did not touch the mathematics at all. They only guessed the random numbers.

## Two kinds of generators
A computer does what it is told, so it is bad at being random. There are two kinds of generators.

| | For games and statistics | For secrets |
|---|---|---|
| Called | PRNG | **CSPRNG**, cryptographically secure |
| Starts from | A small number, the **seed**, often the time | Noise from the hardware: the exact time of key presses, disks, network packets, and a generator in the processor |
| If you see some numbers | You can often calculate the next ones | You learn nothing about the next ones |
| bash | `$RANDOM` | `/dev/urandom`, `openssl rand` |
| Python | `random` | `secrets` |
| JavaScript | `Math.random()` | `crypto.getRandomValues()` |
| PHP | `rand()` | `random_bytes()` |

The rule is short: for anything secret, use the right column.

## Random numbers in the terminal
| Command | Gives |
|---|---|
| `openssl rand -hex 16` | 16 bytes, written as 32 hex digits |
| `openssl rand -base64 24` | 24 bytes in Base64 |
| `head -c 1000 /dev/urandom > file` | 1000 raw bytes |
| `shuf -n 6 words.txt` | Six random lines of a file |
| `shuf -i 1-100 -n 1` | One number from 1 to 100 |
| `openssl prime -generate -bits 256` | A random prime number |

`/dev/urandom` is not a real file. The kernel makes new bytes each time somebody reads it. There is also `/dev/random`. On old systems it stopped and waited for more noise. Since Linux 5.6 (2020) both are practically the same.

`shuf` normally uses a generator that is fine for shuffling. For real passphrases, add `--random-source=/dev/urandom`.

## Entropy
**Entropy** measures surprise, in bits. A fair coin has 1 bit. A byte can have 8 bits at most, when all 256 values are equally likely.

`ent file` measures it:

```
Entropy = 4.238983 bits per byte.
```

| Data | Bits per byte |
|---|---|
| Normal text | 4 to 5 |
| Programs | 5 to 7 |
| Compressed or encrypted data, random bytes | nearly 8 |

Analysts use this to find encrypted or packed files. A program that suddenly has 7.9 has probably something hidden in it. A folder where all documents jump to 8.0 has perhaps been encrypted by ransomware. A small file always stays a little below 8, because it cannot contain every byte equally often.

But look out. `ent` only counts how often each byte comes. The file `0, 1, 2, 3, ... 255, 0, 1, 2...` gets the perfect result of 8.000000, and everybody can say what comes next. Statistics can show that data is **bad**. They can never prove that it is good.

The **Noise Viewer** helps the eye. It has three views:

- **Picture**: every byte is a dot. Patterns become stripes.
- **Bars**: how often does each byte come?
- **Pairs**: each byte and the one after it make a dot. If the next byte depends on the last one, you see lines.

## A secret from the clock
Many programs make a "random" token like this:

```
date +%s | sha256sum
```

The result looks wild. But there is nothing secret in it. `date +%s` is the number of seconds since 1 January 1970, and an attacker has a clock too. If the attacker knows the second, there is one possibility. If they know only the hour, there are 3600. A hash mixes well, but it does not add any randomness.

To calculate the second for a time: `date -d "2026-11-18 08:12:30" +%s`.

The repair is one line: `openssl rand -hex 16`.

## How many bits?
The strength of a secret is the number of possibilities. We count it in bits: n bits mean 2^n possibilities.

| Secret | Possibilities | Bits |
|---|---|---|
| Coin | 2 | 1 |
| PIN with 4 digits | 10,000 | 13.3 |
| 8 random small letters | 209 billion | 37.6 |
| 6 random words out of 7776 | 2.2 × 10^23 | 77.5 |
| AES-128 key | 3.4 × 10^38 | 128 |

Every bit doubles the work. This only counts for secrets made by chance. A password that a person thought of has far fewer bits than its length suggests, because people like the same words.

**Dice words** are the easy way to a strong passphrase: five dice choose one of 7776 words, six times. In this lab, `/usr/share/dict/dice.txt` holds 7776 made-up words. The guessing starts to be hopeless at about 80 bits. Keys for encryption have 128 or 256.

## Used only once
Some random numbers do not have to be secret, but they must never come twice.

| Name | Used for |
|---|---|
| **Salt** | Makes equal passwords look different, lab 5 |
| **IV** | The start value of a cipher, lab 8 |
| **Nonce** | A "number used once", for ciphers and protocols |

`sort file | uniq -d` finds the lines that come more than once.

## Walkthrough
1. `openssl rand -hex 16 > key.hex`
2. `head -c 1000 /dev/urandom > noise.bin`
3. `ent report.txt`: 4.2
4. `ent samples/b.bin`: exactly 8.000000
5. Noise Viewer, samples/b.bin: stripes
6. a.bin and c.bin in the view Pairs: c.bin has lines, a.bin is random
7. `printf %s $(date -d "2026-11-18 08:12:30" +%s) | sha256sum | cut -c1-12`
8. In token.sh, replace the last line with `openssl rand -hex 16`
9. `sort nonces.log | uniq -d`
10. `shuf -n 6 /usr/share/dict/dice.txt > phrase.txt`
11. Guess Calculator, Random words, 6: 77.5 bits
12. Four digits: 13.3 bits
13. `openssl prime -generate -bits 256 > prime.txt`

## Further reading
- [random(4), the Linux manual](https://man7.org/linux/man-pages/man4/random.4.html)
- [NIST SP 800-90A, random number generation](https://csrc.nist.gov/pubs/sp/800/90/a/r1/final)
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
