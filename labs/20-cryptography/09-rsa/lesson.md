# RSA: a public key and a private one

## What you'll learn
- How two people can share a secret without meeting
- How RSA works, with numbers that you can check yourself
- Why the size of the key decides everything
- How RSA and AES work together in practice

## The problem with one key
AES is fast and strong, but both sides need the same key. How does it get to the other side? If you send it over the same line, the listener has it too. For thousands of years, the answer was a messenger with a locked bag.

In the 1970s came a new idea: **two keys** that belong together.

| | Public key | Private key |
|---|---|---|
| Who may have it | Everybody. Put it on your website | Only you |
| Encrypting | Locks a message for you | Opens it |
| Signing (lab 12) | Checks your signature | Makes it |

Think of an open padlock. You give away as many as you like. Anybody can put a letter in a box and snap your lock shut. Only you have the key.

## The mathematics, in small
RSA is named after Rivest, Shamir and Adleman, who published it in 1977. It uses the remainder of a division, written **mod**: 17 mod 5 is 2.

| Step | Example |
|---|---|
| Choose two primes p and q | 61 and 53 |
| n = p × q | 3233 |
| φ = (p - 1) × (q - 1) | 60 × 52 = 3120 |
| Choose e, without a common divisor with φ | 17 |
| Find d, so that e × d mod φ = 1 | 2753 |

The **public key** is n and e. The **private key** is d. The primes must stay secret too, or be thrown away.

- Encrypt a number m: `c = m^e mod n`
- Decrypt it: `m = c^d mod n`

65^17 mod 3233 = 2790, and 2790^2753 mod 3233 = 65. The **RSA Bench** calculates it for you. The message is always a number smaller than n. Text is only a very large number, because it is made of bytes.

## How to break it
n is public. If somebody finds the primes in it, they can calculate φ and then d, the same way as the owner did. For 3233, you need a second. For 2021027, a computer needs less.

Multiplying two primes is easy. Finding them again is hard, and gets harder very fast with the size.

| Size of n | Status |
|---|---|
| 512 bits | Broken in 1999. Today it takes hours |
| 829 bits | The record, from 2020 |
| 1024 bits | Not trusted any more |
| 2048 bits | The minimum today |
| 3072 bits | Recommended for the years after 2030 |

A large quantum computer could find the primes quickly. It does not exist yet. NIST published the first replacements in 2024, for example ML-KEM, which protects many connections already.

## Real keys with openssl
```
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out mine.pem
openssl pkey -in mine.pem -pubout -out mine.pub
openssl pkey -in mine.pem -noout -text
```

The first line makes a private key. The public key is part of it, and the second line takes it out. The files are in the **PEM** format: Base64 between two lines such as `-----BEGIN PRIVATE KEY-----`. If a file says PRIVATE, never send it to anybody.

The public exponent e is nearly always **65537**. It is a prime, and in binary it has only two ones, which makes the calculation fast.

## Encrypt with a public key
```
openssl pkeyutl -encrypt -pubin -inkey miso.pub -in reply.txt -out reply.enc \
  -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256
openssl pkeyutl -decrypt -inkey me.pem -in for-me.enc \
  -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256
```

The `\` at the end of a line means that the command goes on in the next line. You can also write all of it in one line. `-pubin` says that the key file holds a public key.

**Padding.** Plain RSA, as in the small example, is not safe: the same message always gives the same result, so an attacker can encrypt guesses and compare. **OAEP** mixes in random bytes. Both sides must use the same padding and the same hash.

## Too small for a file
RSA can carry only a number smaller than n, and the padding needs space as well. With 2048 bits, OAEP and SHA-256, 190 bytes are left. And RSA is more than a thousand times slower than AES. If you try more, openssl says `data too large for key size`.

## Hybrid: the best of both
So people combine them. This is **hybrid encryption**:

1. Make a new random password or key, only for this message.
2. Lock the file with it, using AES. This is fast.
3. Lock the small password with the RSA key of the receiver.
4. Send both. The receiver opens the password first, then the file.

```
openssl rand -hex 32 > session.key
openssl enc -aes-256-cbc -pbkdf2 -in manifest.csv -out manifest.enc -pass file:session.key
openssl pkeyutl -encrypt -pubin -inkey miso.pub -in session.key -out session.enc \
  -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256
```

Encrypted email works like this. One question stays open: how do you know that `miso.pub` really comes from Miso? The labs about signatures and certificates answer it.

## Walkthrough
1. RSA Bench: p = 61, q = 53, e = 17: n = 3233
2. d = 2753
3. Message 65: 2790
4. Secret number 2183: 1234
5. Find the primes, 2021027: 1009 and 2003
6. Make a key with p = 1009, q = 2003, e = 17, and decrypt 1402548: 1984
7. `openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out mine.pem`
8. `openssl pkey -in mine.pem -pubout -out mine.pub`
9. `openssl pkey -in mine.pem -noout -text`: 65537
10. Decrypt for-me.enc with me.pem: 4471
11. Encrypt reply.txt with miso.pub
12. The same with manifest.csv: data too large for key size
13. The three lines under "Hybrid"
14. Decrypt parcel/key.enc into a file, then parcel/letter.enc with it: the old lighthouse

## Further reading
- [RFC 8017, PKCS #1: RSA](https://www.rfc-editor.org/rfc/rfc8017)
- [openssl pkeyutl manual](https://docs.openssl.org/3.0/man1/openssl-pkeyutl/)
- [NIST SP 800-57, how long keys should be](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final)
