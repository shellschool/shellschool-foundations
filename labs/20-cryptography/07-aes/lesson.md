# AES: one key for both sides

## What you'll learn
- How to lock and unlock a file with openssl
- What happens inside AES, step by step
- How a password becomes a key
- How to keep the password out of sight

## The idea
**Symmetric encryption** uses one key for both directions. Whoever can lock can also unlock. It is fast, and it does nearly all the work in the world: your disk, your Wi-Fi, every web page and every chat.

The standard is **AES**, the Advanced Encryption Standard. It was chosen in 2000 after an open competition, and published in 2001. The winner came from two Belgians, Joan Daemen and Vincent Rijmen. The method is completely public. After more than 20 years, nobody knows a practical attack on AES itself.

AES comes in three sizes, named after the key:

| | Key | Block | Rounds |
|---|---|---|---|
| AES-128 | 16 bytes | 16 bytes | 10 |
| AES-192 | 24 bytes | 16 bytes | 12 |
| AES-256 | 32 bytes | 16 bytes | 14 |

All three are safe. AES-256 is often a rule for secret documents.

## Encrypt a file
```
openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out offer.enc
openssl enc -d -aes-256-cbc -pbkdf2 -in offer.enc -out offer.txt
```

| Option | Means |
|---|---|
| `-aes-256-cbc` | Method, key size and mode. The mode is the subject of the next lab |
| `-d` | Decrypt |
| `-in`, `-out` | Files. Without `-out`, the result goes to the screen |
| `-pbkdf2` | Turn the password into a key in a modern way |
| `-iter 600000` | How often the work is repeated |
| `-a` | Write or read Base64 |
| `-pass pass:WORD` | Password on the command line. Only for tests |
| `-pass file:NAME` | Password from the first line of a file |

You must use the same options in both directions. The file does not say how it was made. A wrong password, a missing `-pbkdf2` or another `-iter` all give the same message: `bad decrypt`.

## The start of the file
The first 16 bytes are not secret:

```
53 61 6c 74 65 64 5f 5f   Salted__
7e 91 50 24 2e 05 a5 9f   the salt, 8 random bytes
```

The **salt** is new each time. That is why the same file with the same password gives a completely different result. An observer cannot see that you sent the same document twice.

## From a password to a key
AES needs 32 bytes, and your password is a word. A **key derivation function** makes the key from the password and the salt. **PBKDF2** is the one in openssl. It repeats a hash many times, so that every guess of an attacker costs time.

The default of openssl is 10,000 repeats. That is little today. OWASP recommends 600,000 for PBKDF2 with SHA-256. Without `-pbkdf2`, openssl uses an old method with one single round, and warns you.

If you have a real random key, you do not need any of this. `-K` takes the key in hex, and `-iv` the start value.

## Inside a block
AES cuts the data into blocks of 16 bytes and writes each one into a square of 4 × 4. Then it repeats four small steps. One pass is a **round**.

| Step | What it does | Why |
|---|---|---|
| **SubBytes** | Replaces every byte with the help of a fixed table, the S-box | Breaks up simple patterns |
| **ShiftRows** | Moves the rows sideways | Spreads the bytes over the columns |
| **MixColumns** | Mixes the four bytes of each column | Every byte now depends on four others |
| **AddRoundKey** | Combines each byte with the round key, by XOR | Brings in the secret |

Do you recognise substitution and transposition from lab 2? Alone, they are weak. Together, repeated ten times or more, they are strong.

The **AES Viewer** shows every step with the example of the official standard. Turn on "Compare with one changed bit", and watch the difference grow. After one round it has reached 4 bytes, and after two rounds all 16. The remaining rounds are the safety distance.

## Filling up the last block
A file is seldom a multiple of 16 bytes. So the last block is filled up. This is called **padding**. If 12 bytes are missing, 12 bytes with the value 12 are added. If nothing is missing, a whole new block is added, so that the receiver always knows what to remove.

For a file of 100 bytes: 100 + 12 = 112. With the 16 bytes at the start, the result has 128.

When you decrypt with a wrong key, the padding at the end is nonsense. This is how openssl notices.

## Keep the password out of sight
A password on the command line lands in the history, and other users can see it in the output of `ps`. In a script, it lies in every backup. Better:

```
openssl rand -base64 24 > secret.pass
chmod 600 secret.pass
openssl enc -aes-256-cbc -pbkdf2 -in a.txt -out a.enc -pass file:secret.pass
```

And before you delete the original, always test that you can open the encrypted file. Encryption without a tested key is a very thorough way to lose data.

## Walkthrough
1. `openssl enc -aes-256-cbc -pbkdf2 -in offer.txt -out offer.enc`
2. `xxd offer.enc | head -1`: Salted__
3. `openssl enc -d -aes-256-cbc -pbkdf2 -in old-offer.enc`, password Lantern-Pier-9: 412,000
4. The same with a wrong password: bad decrypt
5. Encrypt again as offer2.enc, then `cmp offer.enc offer2.enc`
6. Encrypt cargo.bin, `ls -l`: 128 bytes
7. AES Viewer, S-box, 53: ed
8. Rounds, with one changed bit: all 16 after round 2
9. Button "256 bits": 14 rounds
10. `openssl enc -aes-128-ecb -K 2b7e... -nopad -in block.bin | xxd -p`: 3925841d
11. Add `-iter 600000`, output strong.enc
12. Password file with mode 600, `-pass file:secret.pass`, output auto.enc
13. Decrypt auto.enc, then `rm offer.txt`

## Further reading
- [FIPS 197, the AES standard](https://csrc.nist.gov/pubs/fips/197/final)
- [openssl enc manual](https://docs.openssl.org/3.0/man1/openssl-enc/)
- [RFC 8018, PBKDF2](https://www.rfc-editor.org/rfc/rfc8018)
