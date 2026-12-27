# Block modes, or the ship you can still see

## What you'll learn
- Why AES alone is not enough
- What ECB, CBC, CTR and GCM do with the blocks
- What an IV is, and what happens when it repeats
- Why encrypted data still needs protection against changes

## AES knows only one block
AES encrypts 16 bytes. A file has more. The **mode** says how the blocks are put together. This choice decides about safety as much as the cipher itself. When you read "encrypted with AES-256", always ask: in which mode?

## ECB: every block alone
**ECB**, electronic codebook, is the simplest idea. Each block is encrypted with the key, one after the other.

The problem: the same block always gives the same result. A picture has many equal blocks, such as the blue of the sky. After encryption, they are all equal again, only in another colour. You still see the ship.

You find ECB in files without knowing the key. Print one block on each line, and count:

```
xxd -p -c16 file | sort | uniq -c | sort -rn | head
```

In good encryption, no block comes twice. Never use ECB for data.

## CBC: a chain
**CBC**, cipher block chaining, mixes every block with the encrypted block before it, by XOR, and then encrypts it. Equal blocks now look different, because each one has another history.

And the first block? It has nothing before it. It is mixed with a random start value, the **IV**, initialisation vector.

| About the IV | |
|---|---|
| Secret? | No. It is sent along with the message |
| Length | One block, 16 bytes |
| New for each message? | **Yes, always.** For CBC it must also be random |

If two messages use the same key and the same IV, and begin with the same text, then their encrypted versions begin with the same blocks. An observer sees that, and knows how far they are equal.

## CTR: a stream
**CTR**, counter mode, does not encrypt the message at all. It encrypts a counter: 1, 2, 3, and so on. This gives a long stream of bytes that look random. The message is combined with the stream by XOR.

You know this idea: it is the one-time pad from lab 2, but the pad comes out of AES. So the same rule holds. The same key with the same start value gives the same stream, and a stream used twice is broken.

CTR needs no padding. The result is exactly as long as the message.

## Encryption does not stop changes
Hiding a message and protecting it against changes are two different things. What happens if an attacker changes one bit on the way?

| Mode | After decryption |
|---|---|
| ECB | One block of 16 bytes is rubbish |
| CBC | One block is rubbish, and in the next block exactly the same bit is changed |
| CTR | Only this one bit is changed. Nothing else |

In CTR, an attacker who knows what stands at some place can change it to anything of the same length. They do not need the key. They combine the encrypted byte with the difference between the old and the new letter.

An example. The digit `0` is the byte 0x30, and `9` is 0x39. Their difference is 0x30 XOR 0x39 = 0x09. So combine the encrypted byte with 0x09, and the receiver reads a 9.

```
b=$(xxd -s 4 -l 1 -p payment.ctr)          # read byte 4 as hex
n=$(printf %02x $((0x$b ^ 0x09)))          # XOR with 09
printf "\x$n" | dd of=payment.ctr bs=1 seek=4 conv=notrunc
```

`dd` writes one byte (`bs=1`) at place 4 (`seek=4`), and leaves the rest of the file as it is (`conv=notrunc`).

## GCM: secrecy and a check
**GCM**, Galois/counter mode, is CTR plus a **tag** over the whole message, like the MAC from lab 6. The receiver checks the tag first. If one bit is wrong, nothing is decrypted at all.

This is called **authenticated encryption**, or **AEAD**. Today it is the normal choice. TLS 1.3 allows nothing else. The other common one is **ChaCha20-Poly1305**, which is fast on devices without AES in the processor.

GCM has one strict rule: the start value, here called **nonce**, must never come twice with the same key.

| Mode | Hides patterns | Notices changes | Use it |
|---|---|---|---|
| ECB | no | no | never |
| CBC | yes | no | only in old systems, together with an HMAC |
| CTR | yes | no | only together with a MAC |
| GCM, ChaCha20-Poly1305 | yes | yes | **yes** |

## In the terminal
`openssl enc` knows ECB, CBC and CTR, but not GCM: it could not refuse to show the text before the tag is checked. For files, use a tool that does both. `gpg -c file` locks a file with a passphrase and adds a check. If somebody changes it, gpg says:

```
gpg: WARNING: encrypted message has been manipulated!
```

The real gpg compresses the text before it encrypts it. So a change further to the front can also end with `zlib inflate problem`. In both cases, gpg refuses the file.

## Walkthrough
1. Mode Viewer, ECB: a ship
2. Press CBC, then New IV
3. 0 equal blocks
4. `xxd -p -c16 list.ecb | sort | uniq -c | sort -rn | head`: 31
5. `openssl enc -aes-128-cbc -pbkdf2 -in list.txt -out list.cbc`, then count again
6. Compare the first lines of `xxd -p -c16` for both reports: 2 blocks
7. CBC, click into the picture in the middle
8. CTR, click: 1 wrong byte
9. The three lines from the lesson change the payment to 9100
10. GCM, click: refused
11. `gpg -c contract.txt`
12. `printf X | dd of=contract.txt.gpg bs=1 seek=165 conv=notrunc`, then `gpg -d contract.txt.gpg`
13. In shipsync.conf: `cipher = aes-256-gcm`

## Further reading
- [NIST SP 800-38A, ECB, CBC and CTR](https://csrc.nist.gov/pubs/sp/800/38/a/final)
- [NIST SP 800-38D, GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final)
- [RFC 8439, ChaCha20 and Poly1305](https://www.rfc-editor.org/rfc/rfc8439)
