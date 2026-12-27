# A shared secret, made in public

## What you'll learn
- How two people make a secret while others listen
- The same with small numbers and with real keys
- Why this alone does not tell you who is on the other side
- What forward secrecy is

## The puzzle
Mira and Priya have never met. Everything they say can be heard. Can they agree on a secret that the listener does not have?

It sounds impossible. In 1976, Whitfield Diffie and Martin Hellman showed how, building on an idea of Ralph Merkle. Your browser does it at the start of every visit to a website.

## With colours
1. Both agree on a common colour, in public: yellow.
2. Each chooses a secret colour, and tells nobody.
3. Each mixes the secret colour with yellow, and sends the mix.
4. Each adds the own secret colour to the mix that arrived.

Both now have yellow, the secret of Mira and the secret of Priya in the same pot: the same colour. The listener saw yellow and two mixes. To get the final colour, the listener would have to take a mix apart again. With paint, nobody can do that.

## With numbers
The mix is now a power with a remainder. p is a prime number and g is a base. Both are public.

| | Mira | Priya |
|---|---|---|
| Secret | a = 6 | b = 15 |
| Sends | A = 5^6 mod 23 = 8 | B = 5^15 mod 23 = 19 |
| Calculates | 19^6 mod 23 = 2 | 8^15 mod 23 = 2 |

Both arrive at 5^(6 × 15) mod 23. The listener knows 23, 5, 8 and 19, and would need the 6 or the 15.

Going forwards is easy: a computer calculates such a power in a moment, even for huge numbers. Going back, from 8 to the 6, is called the **discrete logarithm**. For large primes, nobody knows a fast way.

With p = 23, you simply try all possibilities. So the size matters, as in RSA: at least 2048 bits for this kind of exchange.

## Real keys with X25519
Today, most exchanges use a curve instead of a prime with thousands of bits. The idea is the same, and the next lab explains the curves. **X25519** is the usual choice: fast, and with keys of only 32 bytes.

```
openssl genpkey -algorithm X25519 -out my.pem
openssl pkey -in my.pem -pubout -out my.pub
openssl pkeyutl -derive -inkey my.pem -peerkey priya.pub -out shared.bin
```

`-derive` calculates the shared secret from **your private** key and **their public** key. Priya does the same with her private key and your public one, and gets the same 32 bytes.

## From a secret to a key
The shared secret is not used directly. A **key derivation function** makes clean keys from it. The usual one is **HKDF**. It also takes an info text that says what the key is for. So you get different keys for different purposes from one secret.

```
openssl kdf -keylen 32 -kdfopt digest:SHA256 -kdfopt hexkey:$(xxd -p -c64 shared.bin) -kdfopt info:depot-line HKDF
```

This is not the same as PBKDF2 from lab 7. PBKDF2 is slow on purpose, because passwords are weak. HKDF is fast, because the secret is strong already.

## Somebody in the middle
The exchange protects against people who listen. It does not protect against people who can **change** what is sent.

Mallory sits on the line. When Mira sends A, Mallory keeps it and sends her own number to Priya. The same in the other direction. Now Mallory shares one secret with Mira and another one with Priya. She opens every message, reads it, and locks it again. This is a **man-in-the-middle attack**.

The two agreed on a secret, but not with each other. So each side must check **who** sent the public key:

| Way | Where you meet it |
|---|---|
| Compare a **fingerprint** on another way, for example on the phone or on paper | SSH at the first connection, security numbers in chat apps |
| The number is **signed** | TLS, with a certificate, labs 12 to 14 |

A fingerprint is the hash of the public key:

```
openssl pkey -pubin -in mira-1.pub -outform DER | sha256sum
```

`-outform DER` writes the raw bytes of the key, without the Base64 around it.

## Forward secrecy
Imagine somebody records your encrypted traffic for years, and one day steals the private key of the server. Can they open all the old recordings?

If the session keys were sent with RSA, yes. If each connection made new temporary keys with Diffie-Hellman and threw them away, no. There is nothing left to steal. This is **forward secrecy**. In names of ciphers you see it as **DHE** or **ECDHE**, where the last E stands for ephemeral, which means short-lived.

## Walkthrough
1. Colours: Send the mixed colours
2. Numbers: 23, 5, 6, 15: Mira sends 8
3. The secret is 2
4. Be the listener
5. Use a longer prime, secret of Mira 876543210987, attack again
6. In the middle: Put Mallory in the middle, Compare the fingerprints
7. `openssl genpkey -algorithm X25519 -out my.pem`
8. `openssl pkey -in my.pem -pubout -out my.pub`
9. `openssl pkeyutl -derive -inkey my.pem -peerkey priya.pub -out shared.bin`
10. `ls -l shared.bin`: 32 bytes
11. In depot: derive for both sides, then `cmp north.bin south.bin`
12. The HKDF command, with `> session.key`
13. Compare the fingerprints: mira-2.pub

## Further reading
- [RFC 7748, X25519](https://www.rfc-editor.org/rfc/rfc7748)
- [RFC 5869, HKDF](https://www.rfc-editor.org/rfc/rfc5869)
- [New Directions in Cryptography, the paper of 1976](https://ee.stanford.edu/~hellman/publications/24.pdf)
