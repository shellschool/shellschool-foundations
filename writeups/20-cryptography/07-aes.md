# AES: one key for both sides

Lock files with a password, look inside the most used cipher in the world, and see one changed bit spread over a whole block.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/07-aes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Lock and unlock a file

### 1. Encrypt `offer.txt` with AES-256 in CBC mode and a password of your choice. Call the result `offer.enc`

**Symmetric** means one key for both directions. openssl makes the key from a password. Choose any password you like, but remember it for the next tasks. It asks twice, and shows nothing while you type.

```
openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out offer.enc
```

### 2. Look at the first bytes of `offer.enc`. Which word does openssl write at the start?

Encrypted data looks like noise, but the first bytes of this file do not. openssl leaves a note for itself there. It is not secret, and it tells every investigator which program made the file.

- Look at the beginning with `xxd`.
- `xxd offer.enc | head -1`, or `head -c 8 offer.enc`.

**Answer:** `salted__`

### 3. Open `old-offer.enc`. The password is in Mary's message. What was the price?

Now the other direction, with a file from last year. You need the same method, the same options and the right password. The file does not remember any of them.

- The option `-d` stands for decrypt.
- `openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc`. Without `-out`, you read it on the screen.

**Answer:** `412,000`

### 4. Try to open it with a wrong password, and read the error

What does it look like when it goes wrong? You will see this message often in your life, so meet it now, when nothing is at stake. openssl does not know which mistake it was.

```
openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc -pass pass:wrong
openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc -pass pass:wrong2
```

## What the outside shows

### 5. Encrypt `offer.txt` once more with the same password, as `offer2.enc`. Check that the two files are different

Same file, same password. If the result were the same as well, an observer would know that you sent the same document again. The random **salt** prevents that.

```
openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out offer2.enc
cmp offer.enc offer2.enc
```

### 6. `cargo.bin` has 100 bytes. Encrypt it in the same way. How many bytes does the result have?

AES works in blocks of 16 bytes. The last one is filled up, which is called **padding**. So the size of an encrypted file tells you nearly exactly how large the original was. Encryption hides the content, not the length.

- Encrypt `cargo.bin` as `cargo.enc`, and look at the size with `ls -l`.
- `openssl enc -aes-256-cbc -pbkdf2 -in cargo.bin -out cargo.enc`, then `ls -l cargo.enc`

**Answer:** `128`

## Inside the block

### 7. AES Viewer, tab **S-box**: which byte replaces the byte `53`?

Open the engine. The first of the four steps replaces each byte with the help of a table, the **S-box**. It is printed in the standard, for everybody to read. The secret is only in the key.

- Open the **AES Viewer** with the violet icon, tab S-box.
- Row 5, column 3. Or type 53 into the box.

**Answer:** `ed`

### 8. Tab **Rounds**: compare with one changed bit. After which round do all 16 bytes differ for the first time?

Turn on the second block, where one single bit is different at the start. Go forwards step by step. The orange fields are the bytes that are not the same any more. Good ciphers spread every change over the whole block.

- Tab **Rounds**. Switch on "Compare with one changed bit", then press "Next step" again and again.
- After round 1, four bytes differ. Go on until it says 16 of 16.

**Answer:** `2`

### 9. Take a random key with 256 bits. How many rounds does AES do now?

A longer key gives more possible keys. It also gives more rounds, so that all of the key is mixed in. The size of the block stays the same: 16 bytes.

- There is a button for a random key with 256 bits.
- The title shows "Round 1 of ..." when you go one step forwards.

**Answer:** `14`

### 10. `block.bin` is the block from the viewer. Encrypt it with openssl and the key `2b7e151628aed2a6abf7158809cf4f3c`. First 8 hex digits?

The viewer and openssl must agree, or one of them is wrong. Give openssl the same block and the same key. This time there is no password: `-K` takes the key itself, in hex. The block is full, so it needs no padding.

- Method `-aes-128-ecb`, key `-K 2b7e151628aed2a6abf7158809cf4f3c`, then `-nopad -in block.bin`.
- The result is raw bytes. Send it to `xxd -p`.

**Answer:** `3925841d`

## Passwords and scripts

### 11. Make guessing slower: encrypt `offer.txt` as `strong.enc` with 600000 iterations

Whoever steals the file can try passwords at home. Each try must first turn the password into a key. The more work that is, the slower the attack. 10,000 repeats were a good number many years ago.

```
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -in offer.txt -out strong.enc
```

### 12. Put a random password into `secret.pass`, readable only for you, and encrypt `offer.txt` as `auto.enc` with that file

A backup at night cannot ask you for a password. Many scripts then have it in plain sight. Put it into its own file, make it random, and let nobody else read it.

```
openssl rand -base64 24 > secret.pass
chmod 600 secret.pass
openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out auto.enc -pass file:secret.pass
```

### 13. Prove that you can open `auto.enc` again, and then delete the readable `offer.txt`

Encryption helps little when the readable file still lies beside it. But first test the way back. People have lost years of photos because they skipped this step.

```
openssl enc -d -aes-256-cbc -pbkdf2 -in auto.enc -pass file:secret.pass
rm offer.txt
```
