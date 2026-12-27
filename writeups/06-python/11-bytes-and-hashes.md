# Bytes and hashes

Below every text are bytes. Look at files without trusting their names, peel off encodings, break a toy cipher, check files with hashes, and store passwords the way it should be done.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/11-bytes-and-hashes) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Bytes and encodings

### 1. How many bytes does the name `Chloë` need in UTF-8? It has 5 letters

For people, `Chloë` has 5 letters. On the disk it is longer, because UTF-8 needs two bytes for ë. Forms that count letters and databases that count bytes disagree about this, and names get cut off.

- A text has a method that turns it into bytes.
- `"Chloë".encode()` shows them. `len()` counts them.

**Answer:** `6`

### 2. Turn the hex numbers from `notes.txt` into text at the prompt

Two hex digits are one byte. Tools for networks, disks and malware all show data like this. With some practice you will see at a glance that `48 61 72 62` could be text: small letters lie between 61 and 7a.

```
cat notes.txt
python3
bytes.fromhex("48 61 72 62 6f 75 72 20 53 68 69 70 53 79 6e 63").decode()
```

### 3. `notes.txt` also has a header from a web request. Decode the Base64 in it. What is the password of the printer?

The equals sign at the end gives it away: Base64. Many old devices send name and password in this form with every request. Whoever can read the traffic can read the password. This is why such logins need HTTPS.

- Take only the part behind the word Basic.
- `import base64`, then `base64.b64decode("...")` with this part in quotes.

**Answer:** `paper-jam-88`

### 4. `layers.txt` was put into Base64 three times. What is the password of the lighthouse?

Attackers wrap commands several times, so that a simple search does not find them. It helps only against people who stop after the first layer. A loop does not get tired.

- Read the file, then decode the result, then decode that result.
- `data = open("layers.txt").read()`, then `for i in range(3): data = base64.b64decode(data)`.

**Answer:** `green-flash`

## Files are not what they say

### 5. Write `magic.py FILE`: it looks at the first bytes and prints `PDF`, `PNG`, `ZIP`, `ELF` or `unknown`

Names lie, bytes do not. The program `file` on Linux works like this, and every upload form should do so too. Read in mode `"rb"`, because a picture is not text and would give a `UnicodeDecodeError`.

```
exit()
cat > magic.py << 'EOF'
import sys

SIGNS = {
    b"%PDF-": "PDF",
    b"\x89PNG": "PNG",
    b"PK\x03\x04": "ZIP",
    b"\x7fELF": "ELF",
}

with open(sys.argv[1], "rb") as f:
    start = f.read(8)

for sign, name in SIGNS.items():
    if start.startswith(sign):
        print(name)
        break
else:
    print("unknown")
EOF
python3 magic.py downloads/manual.pdf
```

### 6. One file in `downloads` is not what its name says. What is `invoice.pdf` really?

An invoice from an unknown sender, and it is a program. On Linux it would need the permission to run first. On Windows, a double click is often enough. The sample here is harmless: only its first bytes are real.

- Run your program on all files in `downloads`.
- `for f in downloads/*; do python3 magic.py $f; done`

**Answer:** `ELF`

## A toy cipher

### 7. Write `xor.py` with `xor(data, key)`: it takes bytes and a number, and gives back every byte `^` this number

XOR is the smallest building block of encryption. The same function hides a text and shows it again. In Python, the sign is `^`. When you go through bytes in a loop, you get numbers, so you can calculate at once.

```
cat > xor.py << 'EOF'
def xor(data, key):
    return bytes(byte ^ key for byte in data)
EOF
python3 xor.py
```

### 8. `secret.txt` is a message in hex, hidden with `xor` and one key from 0 to 255. Try them all. Which crane is the meeting at?

256 keys are nothing for a computer. The only question is how it recognises the right one. You know a word that must be in the text: this is called a **known plaintext**, and it has broken bigger ciphers than this one.

- First hex to bytes: `data = bytes.fromhex(open("secret.txt").read())`.
- Loop over `range(256)`, call your `xor(data, key)`, and look for `b"crane"` in the result.

**Answer:** `2`

## Hashes

### 9. Write `sum.py FILE`: it prints the SHA-256 of a file and its name, like `sha256sum`

A **hash** is the fingerprint of a file. Projects publish it next to their downloads, and investigators write it into their protocol to prove that evidence was not changed. `sha256sum` does it on every Linux. Now you know how.

```
cat > sum.py << 'EOF'
import hashlib
import sys

digest = hashlib.sha256()
with open(sys.argv[1], "rb") as f:
    while piece := f.read(65536):
        digest.update(piece)
print(digest.hexdigest(), "", sys.argv[1])
EOF
python3 sum.py release/README.txt
sha256sum release/README.txt
```

### 10. Write `verify.py LIST`: for each line of a list like `checksums.txt` it prints `NAME: OK`, `CHANGED` or `MISSING`

This is what programs for **file integrity monitoring** do: they notice when somebody changes a program or a setting. Your tool says what happened and tells a script with its exit code. MISSING is news as well.

```
cat > verify.py << 'EOF'
import hashlib
import sys
from pathlib import Path

bad = 0
for line in Path(sys.argv[1]).read_text().splitlines():
    wanted, name = line.split(maxsplit=1)
    path = Path(name)
    if not path.exists():
        result = "MISSING"
    elif hashlib.sha256(path.read_bytes()).hexdigest() == wanted:
        result = "OK"
    else:
        result = "CHANGED"
    print(f"{name}: {result}")
    if result != "OK":
        bad += 1
sys.exit(1 if bad else 0)
EOF
python3 verify.py checksums.txt
```

### 11. Run it with `checksums.txt`. Which file in `release` was changed?

Only the program was changed, yesterday, and nobody announced it. Compare the inside: the address in it does not belong to Harbourline any more. With such a finding you do not repair first, you report first.

- Run `python3 verify.py checksums.txt`.
- One line does not end with OK.

**Answer:** `shipsync.py`

## Passwords

### 12. `account.txt` has a password as plain SHA-256. Hash every word of `words.txt` until one fits. What is the password?

You cannot calculate a hash backwards. But you can guess: hash each word and compare. That is a **dictionary attack**. It works so well because people choose words, and because SHA-256 is fast. The account belongs to this training.

- The hash is in `account.txt`, the words are in `words.txt`, one per line.
- Each word has a line end: `word.strip()`. Then `hashlib.sha256(word.encode()).hexdigest()`.

**Answer:** `petrel`

### 13. Do it right: write `store.py` with `hash_password(password)` and `check_password(password, stored)`

Three improvements make the attack from the last task useless: a **salt**, so that every account needs its own search, many rounds, so that each guess costs time, and a comparison that does not betray anything. You will find this structure in every good login system.

```
cat > store.py << 'EOF'
import hashlib
import hmac
import os

ROUNDS = 100_000


def slow_hash(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ROUNDS)


def hash_password(password):
    salt = os.urandom(16)
    return salt.hex() + "$" + slow_hash(password, salt).hex()


def check_password(password, stored):
    salt, wanted = stored.split("$")
    return hmac.compare_digest(slow_hash(password, bytes.fromhex(salt)), bytes.fromhex(wanted))
EOF
python3 store.py
```
