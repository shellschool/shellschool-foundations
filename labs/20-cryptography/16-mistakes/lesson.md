# The mistakes that everybody makes

## What you'll learn
- Where strong cryptography fails in practice
- How to look for these mistakes in files, scripts and keys
- How to repair each of them

## Around, not through
Hardly any attacker breaks AES or SHA-256. They do not have to. They look for the place where somebody used a good tool in a bad way. So a review does not ask only "which method?", but:

1. Is it encryption at all?
2. Where is the key, and who can read it?
3. Where do the random numbers come from?
4. Which mode, and is anything used twice?
5. Does anybody check the other side?
6. How large and how old are the keys?

## Not encrypted at all
Base64, hex and "a little XOR" are not encryption (lab 1). When a file says "encrypted", try to decode it. If it works without a key, it was only written in another way.

A program that needs its database password at the start has a real problem: it must be able to read it. The usual answers are a file with narrow permissions, an environment variable set by the service manager, or a **vault for secrets** that gives the password only to this program.

## Secrets in the code
A key in a script is copied with the script: to colleagues, to backups, into version control, and there it stays in the history forever. Robots search public code for such keys all the time, and use them within minutes.

```
grep -rnEi "key|secret|token|password" scripts
```

To take a key out of a script:

```
( umask 077; echo 'THE-KEY' > ~/.tidebox.key )     # new file, only for you
API_KEY="$(cat ~/.tidebox.key)"                   # this line goes into the script
```

And because the old key was in the script for a long time, it should be **replaced** at the service that gave it out.

## Used twice
A stream cipher or the mode CTR makes a stream of bytes from key and nonce, and combines it with the message by XOR (lab 8). The same key and the same nonce give the same stream S again.

```
C1 = A xor S
C2 = B xor S
C1 xor C2 = A xor B          the stream is gone
C1 xor C2 xor A = B          whoever knows A can read B
```

An attacker often knows one of the two messages, or can guess a part of it. So: a new nonce for each message, always. The salt of `openssl enc` does this job for you. An option such as `-nosalt`, or a fixed `-iv`, takes the protection away.

## Our own cipher
Everybody can invent a cipher that he cannot break himself. That says something about the inventor, and nothing about the cipher. Real methods were attacked by hundreds of experts for years.

Home-made ciphers often have two faults. The method is weak, for example XOR with one single byte. And there is a **known piece of text**, such as a word at the start of each message. XOR the first byte of the message with the first letter that you know, and you hold the key.

## Bad keys
| Mistake | Why it hurts |
|---|---|
| Too small | 512-bit RSA is broken in hours |
| Made without good random numbers | Two devices can end up with the same prime |
| The same key everywhere | One stolen device opens all of them |
| Never replaced | Nobody knows any more who had it |

Shared primes are special. To factor one n is hard. But for **two** numbers that share a prime, the greatest common divisor finds it in a moment, no matter how large they are. In 2012, researchers collected millions of public keys from the internet and could break thousands of them in this way. Most came from small devices that made their keys right after the first start, before they had collected any randomness.

The tab **Shared prime** in the RSA Bench does this calculation.

## Nobody checks the other side
`curl -k`, `verify=False` or "trust all certificates": the certificate made trouble once, and somebody switched the check off. The connection is still encrypted, but perhaps with an attacker in the middle. Such lines carry the comment "will fix later".

The repair is to give the program the right authority:

```
curl --cacert ca.crt https://ldap.harbourline.lab/users.json
```

## A private key in the wrong place
Private keys are found on web servers, in backups, in emails and in tickets. You recognise them by their first line:

```
grep -rl "PRIVATE KEY" www
```

If a private key was public, it is burnt. Deleting is not enough. Make a new one, replace the certificate, and call the old one back.

## Passwords of users
MD5 or a bare SHA-256 is the wrong tool for passwords, because it is fast (lab 5). Use Argon2id, or bcrypt. The old hashes are exchanged when each user logs in the next time.

## A short checklist
| Look for | Good answer |
|---|---|
| Own methods | None. A known library, with its default settings |
| Mode | GCM or ChaCha20-Poly1305 |
| Nonce, IV, salt | New each time, made by the library |
| Keys | From the system's generator, outside the code, replaced from time to time |
| Passwords | Argon2id or bcrypt |
| TLS | 1.2 and 1.3, certificates checked |
| RSA, curves | 2048 bits or more, P-256, X25519, Ed25519 |

## Walkthrough
1. `echo S2VscC1BbmNob3ItMjAyNA== | base64 -d`: Kelp-Anchor-2024
2. `grep -rnEi "key|secret|token" scripts`: deploy.sh
3. Write the key into ~/.tidebox.key, mode 600, and change the line in the script
4. Galley: b.hex, From Hex, XOR with a.hex (Hex), XOR with the text of a.txt (Text): 7719-KELP
5. Galley: message.hex, From Hex, XOR with 5e: Thursday
6. In encrypt.sh, remove `-nosalt`
7. `openssl pkey -pubin -in keys/printer.pub -noout -text`: 512 bits
8. RSA Bench, Shared prime: 1000003
9. In sync.sh: `--cacert` in place of `-k`, then run it
10. `grep -rl "PRIVATE KEY" www`: www/backup/site.key
11. Delete it, and make a new key in `private`
12. `password_hash = argon2id`

## Further reading
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [Mining your Ps and Qs, the study about shared primes](https://factorable.net/)
