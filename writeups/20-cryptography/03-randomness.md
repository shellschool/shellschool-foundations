# Good and bad randomness

Make keys that nobody can guess, measure how random a file is, and predict a secret that was made from the clock.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/03-randomness) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Take from the right source

### 1. Make a random key of 16 bytes in hex, and save it in `key.hex`

A key is nothing but random bytes. 16 bytes are 128 bits, enough that nobody will ever guess it. `openssl rand` asks the safe generator of the system.

```
openssl rand -hex 16 > key.hex
```

### 2. Take 1000 raw bytes from `/dev/urandom` and save them in `noise.bin`

The kernel collects noise from the hardware and offers it as `/dev/urandom`. It looks like a file, but it has no end. So always say how much you want.

```
head -c 1000 /dev/urandom > noise.bin
```

## Measure it

### 3. Measure `report.txt` with `ent`. How many bits of entropy does a byte of normal text have? One digit after the point

**Entropy** says how much surprise is in a byte: 0 is none, 8 is the most. Text has little, because some letters are common and most byte values never appear. That is also why text can be compressed so well.

- The program is called `ent`. It takes the name of a file.
- Read the first line of `ent report.txt`.

**Answer:** `4.3`

### 4. Measure the three files in `samples`. Which one gets exactly 8.000000, the perfect result?

Now three files that claim to be random. Encrypted data reaches nearly 8. A perfect 8.000000 sounds even better, but should make you suspicious: real chance is never that tidy.

- Measure each one: `ent samples/a.bin`, and then b and c.
- Compare the first lines. Two are a little below 8.

**Answer:** `b.bin`

### 5. Look at that perfect file in the Noise Viewer, as a picture

Numbers can lie, and a picture helps. In the **Noise Viewer** every byte is a dot between black and white. Real random data looks like snow on an old television.

- You see stripes from black to white.
- The file only counts 0, 1, 2, 3... up to 255, again and again.

### 6. Compare `a.bin` and `c.bin` in the view **Pairs**. Which one is really random?

Two files are left. In the view **Pairs**, each byte and its neighbour make one dot. If the next byte depends on the one before, the dots lie on lines. That is the mark of a simple generator, good for games and bad for keys.

- Choose a.bin on the left and c.bin on the right. Then press **Pairs**.
- In one of the squares the dots form lines. That one can be predicted.

**Answer:** `a.bin`

## The reset link

### 7. Read `token.sh` and `reset.log`. Which token did the script make for Lily?

The answer to Mary's question. The script takes the time, makes a hash, and cuts it. The log says when. So an attacker can do the same at home. In real life the exact second is often unknown, but trying 3600 of them takes no time.

- Read both files with `cat`. The script takes `date +%s`, the seconds since 1970. You need the seconds for 08:12:30.
- `date -d "2026-11-18 08:12:30" +%s` gives the number. Send it through the same steps as the script: `sha256sum`, then `cut -c1-12`. No new line after the number, so use `printf %s`.

**Answer:** `f1e673813366`

### 8. Repair `token.sh`: the token must have 16 random bytes or more, and must not depend on the time

Do not try to improve it with more hashing or milliseconds. Throw the clock out. One command gives a token with 128 random bits.

```
printf '#!/bin/bash\n# Makes the secret part of a reset link\nopenssl rand -hex 16\n' > token.sh
./token.sh
```

### 9. Every number in `nonces.log` must be used only once. One was used twice. Which one? Its first six characters are enough

A **nonce** is a number that may be used only once. It does not have to be secret. But if it comes twice with the same key, some ciphers break completely. So one double line in this log is an incident.

- You know this from Linux 101: sort first, then ask `uniq`.
- `uniq` has an option that shows only the lines that come more than once.

**Answer:** `e88e94`

## How strong is it?

### 10. Make a passphrase: six random words from `/usr/share/dict/dice.txt`, saved in `phrase.txt`

A person cannot invent something random. Our heads repeat themselves. So let chance choose, from a long list of words. The result is strong, and you can still remember it.

```
shuf -n 6 /usr/share/dict/dice.txt > phrase.txt
```

### 11. How many bits is such a passphrase worth? The Guess Calculator knows

Each word is one of 7776. That is 12.9 bits for each of them. The attacker may know your list and the number of words. It does not help them, because the strength is in the dice.

- Open the Guess Calculator. "The secret is": **Random words**.
- Move the slider to 6 and read the box Entropy.

**Answer:** `77.5`

### 12. And a PIN with four digits?

And now the other end. A PIN is only safe because the card is locked after three wrong tries. Without that limit, a computer goes through all of them before you can blink.

- Choose **Random characters**, length 4. Which boxes have to be on?
- Only `0-9`. Switch `a-z` off.

**Answer:** `13.3`

### 13. RSA needs random prime numbers. Make one with 256 bits, and save it in `prime.txt`

For RSA, in lab 9, random is not enough. The numbers must also be prime, and nobody else may ever choose the same ones. The computer takes a random number and tests it, until it finds a prime.

```
openssl prime -generate -bits 256 > prime.txt
```
