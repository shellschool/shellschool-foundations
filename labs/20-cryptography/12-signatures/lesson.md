# Signatures: who said it?

## What you'll learn
- How a signature is made and checked
- What it proves, and what it does not
- How to check software before you install it
- When you may trust a public key

## The other direction
In lab 9, everybody could lock with the public key, and only the owner could open with the private key. A **digital signature** turns this around: only the owner can sign, and everybody can check.

| | Encrypting | Signing |
|---|---|---|
| First step | with the public key of the **receiver** | with the private key of the **sender** |
| Second step | the receiver uses the private key | everybody uses the public key |
| Gives you | secrecy | proof of who wrote it, and that nobody changed it |

A signature does not hide anything. The message stays readable.

How is it different from the HMAC in lab 6? There, both sides share one key, so each of them could have made the tag. A signature comes from one person only. You can show it to a judge.

## How it works
1. The sender hashes the message.
2. The sender calculates the signature from the hash and the private key.
3. The receiver hashes the message too, and checks the signature with the public key.

If one bit of the message is different, the hash is different, and the check fails. The usual methods are **ECDSA** (on P-256), **Ed25519** and RSA.

## Sign and verify with openssl
```
openssl dgst -sha256 -sign my.pem -out notice.sig notice.txt
openssl dgst -sha256 -verify my.pub -signature notice.sig notice.txt
```

| Result | Means |
|---|---|
| `Verified OK` | The file and the signature fit this public key |
| `Verification failure` | The file, the signature or the key is not the right one |

The signature is a small binary file. You send it together with the document. This is called a **detached** signature.

Ed25519 does the hashing itself, so it needs another command:

```
openssl pkeyutl -sign -inkey sign.pem -rawin -in letter.txt -out letter.sig
openssl pkeyutl -verify -pubin -inkey sign.pub -rawin -in letter.txt -sigfile letter.sig
```

## Check software with gpg
**gpg** (GNU Privacy Guard) uses the open standard OpenPGP. Many projects sign their releases with it. Such a signature is a file with the ending `.asc` or `.sig`.

| Command | Does |
|---|---|
| `gpg --import key.asc` | Puts a public key on your key ring |
| `gpg --show-keys key.asc` | Shows a key file without importing it |
| `gpg --list-keys` | All keys that you have |
| `gpg --fingerprint NAME` | The fingerprint of a key |
| `gpg --verify file.asc file` | Checks a signature. The signature comes first |

Read the answer carefully:

| gpg says | Means |
|---|---|
| `Good signature from ...` | The file fits this key |
| `BAD signature from ...` | The file was changed, or it is another one. **Do not use it** |
| `Can't check signature: No public key` | You do not have the key yet |
| `WARNING: This key is not certified with a trusted signature!` | The file fits the key. But is it really the key of this person? |

## When do you trust a key?
Anybody can make a key with the name "Gantry Release Team". The name in a key proves nothing. An attacker who controls the website can exchange the file, the signature and the key, all three.

So compare the **fingerprint** with another source: a printed manual, another website, a colleague who has had the key for years. Compare all of it, not only the end. Attackers can make keys whose last characters are the same.

When you are sure, tell gpg. You sign their key with your own key, only for yourself:

```
gpg --full-generate-key                      # once, your own key
gpg --lsign-key release@gantry.example       # l for local
```

After that, the warning is gone. You need to do this only once for each key. If one day another key appears, gpg will complain, and you should ask why.

Your computer does the same all the time. `apt` has the keys of Ubuntu on board since the installation, and it refuses packages that are not signed by them.

## Readable and signed
For a text, one file is more practical. `--clear-sign` keeps the text readable and puts the signature under it:

```
gpg --clear-sign statement.txt
gpg --verify statement.txt.asc
```

## One signature for many files
Large projects sign only one small file: the list of checksums. Then the way of trust goes like this:

1. The signature proves that the list is genuine.
2. The list proves that each file is genuine.

```
gpg --verify SHA256SUMS.asc SHA256SUMS
sha256sum -c SHA256SUMS
```

You must do both steps. The checksums alone prove nothing against an attacker, as you saw in lab 6.

## What a signature does not say
A good signature says: this key signed these bytes. It does not say that the program is harmless, that it is the newest version, or that the private key was not stolen. In 2020, attackers got into the build system of a software company. Their changed update was signed by the company itself, and 18,000 customers received it.

So protect a signing key like nothing else: on a hardware token, or on a computer that is not on the internet.

## Walkthrough
1. `openssl dgst -sha256 -sign my.pem -out notice.sig notice.txt`
2. `openssl dgst -sha256 -verify my.pub -signature notice.sig notice.txt`
3. `sed 's/18:00/08:00/' notice.txt > fake.txt`, verify again: Verification failure
4. Verify a.run, b.run and c.run with maker.pub: b.run
5. `openssl pkeyutl -verify -rawin` with each of the three keys: marble
6. `gpg --import gantry/release-key.asc`
7. `gpg --fingerprint gantry`: 7A00
8. `gpg --verify gantry/gantry-7.1.tar.gz.asc gantry/gantry-7.1.tar.gz`: Good
9. The same for 7.2: BAD
10. `gpg --quick-generate-key "Pixel Learner <pixel@harbourline.lab>"`
11. `gpg --lsign-key release@gantry.example`
12. `gpg --clear-sign statement.txt`
13. In iso: `gpg --verify SHA256SUMS.asc SHA256SUMS`, then `sha256sum -c SHA256SUMS`

## Further reading
- [FIPS 186-5, the Digital Signature Standard](https://csrc.nist.gov/pubs/fips/186-5/final)
- [The GNU Privacy Handbook](https://www.gnupg.org/gph/en/manual.html)
- [RFC 9580, OpenPGP](https://www.rfc-editor.org/rfc/rfc9580)
