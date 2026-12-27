# Bytes and hashes

## What you'll learn
- The difference between text and bytes
- Hex, Base64 and XOR, and why none of them protects a secret
- How to recognise a file by its first bytes
- How to use hashes for files, and how to use them for passwords

## Text and bytes
A **byte** is a number from 0 to 255. Files, networks and disks know only bytes. Text is something that people agreed on: this number means that letter.

```
>>> "Zoë".encode()
b'Zo\xc3\xab'
>>> b'Zo\xc3\xab'.decode()
'Zoë'
```

| You write | Does |
|---|---|
| `text.encode()` | Text to bytes, in UTF-8 |
| `data.decode()` | Bytes to text |
| `b"ship"` | Bytes, written directly. Only plain ASCII letters |
| `data[0]` | One byte, as a **number**: `b"ship"[0]` is `115` |
| `data[:4]` | A piece, as bytes |
| `bytes([72, 105])` | Bytes from numbers: `b'Hi'` |
| `ord("A")`, `chr(65)` | Letter to number and back |

In UTF-8, a plain letter needs one byte, ä or ë two, and an emoji four. So `len("Zoë")` is 3, and `len("Zoë".encode())` is 4.

Python shows bytes that are no letters as `\x` and two hex digits. Text and bytes never mix: `"a" + b"b"` is a `TypeError`.

## Hex
**Hexadecimal** writes one byte with two digits, from `00` to `ff`. You see it in every tool that shows raw data.

```
>>> b"Zoo".hex()
'5a6f6f'
>>> bytes.fromhex("5a 6f 6f")
b'Zoo'
```

## Base64
**Base64** writes any bytes with 64 harmless characters: letters, digits, `+` and `/`. It is used where only text is allowed: in mail, in web pages, in headers. You recognise it by the `=` at the end, which fills up the last group. The result is a third longer.

```python
import base64
base64.b64encode(b"Hello")          # b'SGVsbG8='
base64.b64decode("SGVsbG8=")        # b'Hello'
```

Base64 is **not encryption**. There is no key. Everybody can turn it back. The web login "Basic" sends `name:password` in Base64, so it is only safe inside of HTTPS. Attackers use Base64 to hide commands from people who only look briefly, often several times over.

## Know a file by its first bytes
The end of a name, like `.pdf`, is only a hint for people. Most formats begin with fixed bytes, the **magic number**:

| First bytes | Type |
|---|---|
| `%PDF-` | PDF document |
| `\x89PNG` | PNG picture |
| `\xff\xd8\xff` | JPEG picture |
| `PK\x03\x04` | ZIP, and also docx, xlsx, jar and apk |
| `\x7fELF` | Program for Linux |
| `MZ` | Program for Windows |

Read them with mode `"rb"`, which gives you bytes and changes nothing:

```python
with open("photo.jpg", "rb") as f:
    start = f.read(8)
start.startswith(b"\xff\xd8\xff")
```

A program with the name of a document is an old trick. MITRE ATT&CK calls it Masquerading, T1036. An upload form that only looks at the name lets it in.

## XOR
**XOR**, in Python `^`, combines two numbers bit by bit: equal bits give 0, different bits give 1. The beautiful thing: doing it twice with the same key gives the first number back.

```
>>> 115 ^ 42
89
>>> 89 ^ 42
115
```

`bytes(b ^ 42 for b in data)` does it with every byte. As a cipher with a key of one byte it is a toy, because there are only 256 keys: a loop tries them all, and you look for a word that must be in the text. Simple malware uses it all the same, to hide addresses from a quick look. Real ciphers like AES use XOR as one of many steps.

## Hashes
A **hash function** turns data of any length into a short, fixed row of bytes: a fingerprint.

```python
import hashlib
hashlib.sha256(b"ship").hexdigest()     # 64 hex digits
```

- The same data always gives the same hash.
- One changed bit gives a completely different one.
- You cannot calculate backwards, only guess and compare.

| Function | Digits in hex | Use it? |
|---|---|---|
| MD5 | 32 | Not for security. Two files with the same hash can be made in seconds |
| SHA-1 | 40 | Not any more. Broken in 2017 |
| SHA-256 | 64 | Yes, for files and signatures |

`Path("ship.bin").read_bytes()` reads a small file as bytes in one step. For a big file, feed it in pieces: `digest = hashlib.sha256()`, then `digest.update(piece)` for each one. The line `while piece := f.read(65536):` reads until nothing is left. The sign `:=` stores a value and uses it at the same time.

**Integrity check**: write down the hashes of important files while all is well. Later, compare. Keep the list somewhere else, or the attacker changes it too.

## Passwords
A server must not store passwords, because servers get robbed. It stores a hash and compares hashes. But a plain SHA-256 is not enough:

| Problem | Solution |
|---|---|
| The thief hashes a word list and compares. A graphics card does billions per second | A **slow** function: 100,000 rounds and more |
| The same password gives the same hash. Ready-made tables exist | A **salt**: some random bytes for each account, stored next to the hash |
| Comparing stops at the first difference, and the time betrays how far it got | `hmac.compare_digest(a, b)` |

```python
salt = os.urandom(16)
digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 100_000)
```

Store the salt and the hash together, for example `salt.hex() + "$" + digest.hex()`. To check, take the salt out again and calculate once more.

For new systems, OWASP recommends Argon2id, or PBKDF2 with 600,000 rounds. `hashlib` also has `scrypt`, but this simulation does not. Even better than your own code is a well-known library, and best is a login without passwords.

Guess passwords only for accounts that belong to you, or with written permission. The account in this lab was made for training.

## Walkthrough
1. `len("Müller".encode())` is 7
2. `bytes.fromhex("48 61 ...").decode()`: Harbour ShipSync
3. `base64.b64decode("cHJp...")`: `printer:paper-jam-88`
4. Three times `base64.b64decode`: green-flash
5. `magic.py`: `open(..., "rb")`, `read(8)`, `startswith`
6. `python3 magic.py downloads/invoice.pdf`: ELF
7. `xor.py`: `bytes(byte ^ key for byte in data)`
8. `for key in range(256):` and `if b"crane" in text`: crane 2
9. `sum.py`: `hashlib.sha256()` and `hexdigest()`
10. `verify.py`: compare, print, `sys.exit(1)`
11. `release/shipsync.py` was changed
12. A loop over the words: petrel
13. `store.py`: `os.urandom(16)`, `pbkdf2_hmac`, `compare_digest`

## Further reading
- [hashlib, with a section about passwords](https://docs.python.org/3.12/library/hashlib.html)
- [Unicode HOWTO: text and bytes](https://docs.python.org/3.12/howto/unicode.html)
- [OWASP: how to store passwords](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
