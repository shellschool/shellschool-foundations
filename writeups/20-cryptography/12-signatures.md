# Signatures: who said it?

Sign a notice so that everybody can check it and nobody can fake it, find a false update, and trust a key for a good reason.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/20-cryptography/12-signatures) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Your own signature

### 1. Sign `notice.txt` with your private key `my.pem`. Save the signature in `notice.sig`

False notices from "the IT team" are a favourite of attackers. A **signature** lets everybody check that this one is yours. You sign with the private key, which only you have.

```
openssl dgst -sha256 -sign my.pem -out notice.sig notice.txt
```

### 2. Verify it as a reader would, with the public key `my.pub`

Now change your chair. You are a reader, and you have the notice, the signature and the public key. No secret is needed. That is the beauty of it: everybody can check.

```
openssl dgst -sha256 -verify my.pub -signature notice.sig notice.txt
```

### 3. Make a changed copy of the notice, `fake.txt`, and verify it with the same signature

Somebody wants the network to go off at another time, and changes one number. The signature stays the same, because they cannot make a new one. Look at what the reader sees.

```
sed 's/18:00/08:00/' notice.txt > fake.txt
openssl dgst -sha256 -verify my.pub -signature notice.sig fake.txt
```

## Who made it?

### 4. Three versions of the update in `update`, one signature. Which file is the real one?

Lily's problem. All three files could be the update. The maker signed only one of them, and Harbourline has had the public key of the maker for a year. So you do not have to guess.

- Go into the folder `update`, and check each file with `maker.pub` and `update.sig`.
- `openssl dgst -sha256 -verify maker.pub -signature update.sig a.run`, then b.run and c.run

**Answer:** `b.run`

### 5. `letter` holds a signed letter and three Ed25519 public keys. Who signed it?

A confession without a name, but with a signature. A signature fits only one key. So you try the public keys of the three suspects. **Ed25519** hashes by itself, therefore the command is a different one.

- The command is in the lesson, under "Ed25519". Use it with each of the three keys.
- `openssl pkeyutl -verify -pubin -inkey letter/lily.pub -rawin -in letter/letter.txt -sigfile letter/letter.sig`

**Answer:** `martin`

## Software from the internet

### 6. Now gpg. Import the public key of the Gantry team from `gantry/release-key.asc`

Many projects sign with **gpg**. It collects public keys on a key ring. Before you can check a signature, you need the key of the one who signed.

```
gpg --import gantry/release-key.asc
```

### 7. Show its fingerprint, and compare it with `gantry/website.txt`. What are its last four characters?

You have a key with a nice name. Anybody could have made it. The **fingerprint** is what counts, and you compare it with a second source. Compare all of it in real life. Here, the end is enough as an answer.

- `gpg --fingerprint` shows it for every key on your ring.
- Then `cat gantry/website.txt`. All ten groups must be the same.

**Answer:** `7A00`

### 8. Verify `gantry-7.1.tar.gz` with its signature

Now check version 7.1. First comes the signature, then the file. gpg gives two answers: whether the file fits the key, and what it thinks about the key.

```
gpg --verify gantry/gantry-7.1.tar.gz.asc gantry/gantry-7.1.tar.gz
```

### 9. Verify version 7.2 in the same way. What kind of signature does gpg report?

And the newest version, which somebody put on the server two days ago. The name is right, the signature file is genuine. Read what gpg says about the two together.

- The same command, with 7.2 in both names.
- `gpg --verify gantry/gantry-7.2.tar.gz.asc gantry/gantry-7.2.tar.gz`

**Answer:** `bad`

### 10. Make your own gpg key. Use your name and an address at `harbourline.lab`

To tell gpg what you believe, you need a key of your own. It has a name, an address and a passphrase. The passphrase protects the private key if somebody steals the file.

```
gpg --quick-generate-key "Sam Learner <sam@harbourline.lab>"
```

### 11. You compared the fingerprint, so tell gpg: sign the Gantry key locally with yours. The warning disappears

You compared the fingerprint with the website. So you may say: this key is genuine. You sign it with your own key, only for this computer. gpg remembers it, and stops warning you.

```
gpg --lsign-key release@gantry.example
```

## Pass it on

### 12. Sign `statement.txt` as a readable text, so that everybody sees the words and the signature in one file

The crane team will read your statement in an email. They should see the words at once, and the signature below. This is a **clear-signed** text. You have probably seen such messages from security teams.

```
gpg --clear-sign statement.txt
```

### 13. In `iso`, only the list of checksums is signed. Verify the list, and then the two images with the list

Two large images, and only one signature. It belongs to the list of checksums. First you prove that the list is genuine, then the list proves the images. If you skip the first step, the second one is worth nothing.

```
cd iso
gpg --verify SHA256SUMS.asc SHA256SUMS
sha256sum -c SHA256SUMS
cd ..
```
