# Bytes and encodings
## count > Text and bytes
For people, `Blümpf` has 6 letters. On the disk it is longer, because UTF-8 needs two bytes for ü. Forms that count letters and databases that count bytes disagree about this, and names get cut off.
? A text has a method that turns it into bytes.
? `"Blümpf".encode()` shows them. `len()` counts them.
? `len("Blümpf".encode())` is **7**: five plain letters and two bytes for ü. You can type ü as `\u00fc` if your keyboard has none.
~ ans 6: These are the letters. How many bytes? Use `encode()`.
~ ans 12: That would be two bytes for every letter. UTF-8 needs two only for ü.
## hex > Hex
Two hex digits are one byte. Tools for networks, disks and malware all show data like this. With some practice you will see at a glance that `48 61 72 62` could be text: small letters lie between 61 and 7a.
? `cat notes.txt` shows the numbers. In Python, `bytes` has a function for them.
? It is `bytes.fromhex("...")`. Spaces between the numbers are allowed.
? Type `bytes.fromhex("48 61 72 62 6f 75 72 20 53 68 69 70 53 79 6e 63").decode()`.
! cat notes.txt
! python3
! bytes.fromhex("48 61 72 62 6f 75 72 20 53 68 69 70 53 79 6e 63").decode()
~ cmd /^hex\(/: `hex()` turns a number into hex digits. You need the other way: `bytes.fromhex("...")`.
## basic > Base64
The equals sign at the end gives it away: Base64. Many old devices send name and password in this form with every request. Whoever can read the traffic can read the password. This is why such logins need HTTPS.
? Take only the part behind the word Basic.
? `import base64`, then `base64.b64decode("...")` with this part in quotes.
? You get `b'printer:paper-jam-88'`. The password is **paper-jam-88**.
~ ans printer: That is the name of the account. The password stands behind the colon.
~ ans printer:paper-jam-88: Both parts are in it. Only the password, please: what stands behind the colon.
## layers > Base64
Attackers wrap commands several times, so that a simple search does not find them. It helps only against people who stop after the first layer. A loop does not get tired.
? Read the file, then decode the result, then decode that result.
? `data = open("layers.txt").read()`, then `for i in range(3): data = base64.b64decode(data)`.
? After three times you read a sentence. The password is **green-flash**.
~ cmd /b64decode\(open/: One layer is off. Store the result and decode it again, two times more.
# Files are not what they say
## magic > Know a file by its first bytes
Names lie, bytes do not. The program `file` on Linux works like this, and every upload form should do so too. Read in mode `"rb"`, because a picture is not text and would give a `UnicodeDecodeError`.
? You need only the first bytes: `f.read(8)`.
? A dictionary fits well: the magic number as key, the name of the type as value. `start.startswith(sign)` compares.
? `SIGNS = {b"%PDF-": "PDF", b"\x89PNG": "PNG", b"PK\x03\x04": "ZIP", b"\x7fELF": "ELF"}`, then a loop with `startswith`, `print` and `break`, and `else:` with `print("unknown")`.
! exit()
! cat > magic.py << 'EOF'
! import sys
! 
! SIGNS = {
!     b"%PDF-": "PDF",
!     b"\x89PNG": "PNG",
!     b"PK\x03\x04": "ZIP",
!     b"\x7fELF": "ELF",
! }
! 
! with open(sys.argv[1], "rb") as f:
!     start = f.read(8)
! 
! for sign, name in SIGNS.items():
!     if start.startswith(sign):
!         print(name)
!         break
! else:
!     print("unknown")
! EOF
! python3 magic.py downloads/manual.pdf
~ if pyerrLike(/UnicodeDecodeError/) && failed(magic): Python tries to read a picture as text. Open it with `open(name, "rb")`.
~ if pyerrLike(/startswith first arg must be/) && failed(magic): In mode rb you get bytes. Compare with bytes: `b"%PDF-"`, with a b in front.
~ if failed(magic, something else) && !failed(magic, a ZIP): When nothing fits, print `unknown`. An `else` after the loop is made for that.
## fake > Know a file by its first bytes
An invoice from an unknown sender, and it is a program. On Linux it would need the permission to run first. On Windows, a double click is often enough. The sample here is harmless: only its first bytes are real.
? Run your program on all files in `downloads`.
? `for f in downloads/*; do python3 magic.py $f; done`
? `python3 magic.py downloads/invoice.pdf` says **ELF**: a program for Linux.
~ ans PDF: That is what its name says. What do the first bytes say?
~ ans ZIP: That is `ships.zip`, and it is honest. Look at `invoice.pdf`.
# A toy cipher
## xor > XOR
XOR is the smallest building block of encryption. The same function hides a text and shows it again. In Python, the sign is `^`. When you go through bytes in a loop, you get numbers, so you can calculate at once.
? Go through the bytes, calculate, and make bytes again of the results.
? `for byte in data` gives numbers. `bytes(...)` turns a row of numbers into bytes.
? `return bytes(byte ^ key for byte in data)`.
! cat > xor.py << 'EOF'
! def xor(data, key):
!     return bytes(byte ^ key for byte in data)
! EOF
! python3 xor.py
~ if pyLike(xor.py, /return \[/): That is a list of numbers. Put `bytes( )` around it.
~ if pyLike(xor.py, /str\(|\.decode\(/): Stay with bytes. The result is not always readable text.
## crack > XOR
256 keys are nothing for a computer. The only question is how it recognises the right one. You know a word that must be in the text: this is called a **known plaintext**, and it has broken bigger ciphers than this one.
? First hex to bytes: `data = bytes.fromhex(open("secret.txt").read())`.
? Loop over `range(256)`, call your `xor(data, key)`, and look for `b"crane"` in the result.
? `for key in range(256):`, `text = xor(data, key)`, `if b"crane" in text: print(key, text)`. The key is 90, and they meet at crane **2**.
~ ans 90: That is the key. Well done! Now read the message: which crane?
# Hashes
## sum > Hashes
A **hash** is the fingerprint of a file. Projects publish it next to their downloads, and investigators write it into their protocol to prove that evidence was not changed. `sha256sum` does it on every Linux. Now you know how.
? `import hashlib`. Read the file as bytes, mode `"rb"`.
? `hashlib.sha256(data).hexdigest()` gives the 64 digits. For big files, feed it in pieces with `update()`.
? `print(digest.hexdigest(), "", sys.argv[1])` puts two spaces in between, as `sha256sum` does.
! cat > sum.py << 'EOF'
! import hashlib
! import sys
! 
! digest = hashlib.sha256()
! with open(sys.argv[1], "rb") as f:
!     while piece := f.read(65536):
!         digest.update(piece)
! print(digest.hexdigest(), "", sys.argv[1])
! EOF
! python3 sum.py release/README.txt
! sha256sum release/README.txt
~ if pyerrLike(/Strings must be encoded before hashing/) && failed(sum): A hash works on bytes. Open the file with `"rb"`.
~ if pyLike(sum.py, /\.digest\(\)/): `digest()` gives raw bytes. For the digits use `hexdigest()`.
## verify > Hashes
This is what programs for **file integrity monitoring** do: they notice when somebody changes a program or a setting. Your tool says what happened and tells a script with its exit code. MISSING is news as well.
? Each line has a hash and a name. `line.split(maxsplit=1)` cuts it once, however many spaces there are.
? Three cases: the file does not exist, the hash is the same, the hash is different.
? `hashlib.sha256(path.read_bytes()).hexdigest() == wanted`. Count what is not OK, and end with `sys.exit(1)` when there is something.
! cat > verify.py << 'EOF'
! import hashlib
! import sys
! from pathlib import Path
! 
! bad = 0
! for line in Path(sys.argv[1]).read_text().splitlines():
!     wanted, name = line.split(maxsplit=1)
!     path = Path(name)
!     if not path.exists():
!         result = "MISSING"
!     elif hashlib.sha256(path.read_bytes()).hexdigest() == wanted:
!         result = "OK"
!     else:
!         result = "CHANGED"
!     print(f"{name}: {result}")
!     if result != "OK":
!         bad += 1
! sys.exit(1 if bad else 0)
! EOF
! python3 verify.py checksums.txt
~ if failed(verify, changed and missing) && pyerrLike(/FileNotFoundError/): A missing file must not stop the check. Ask `path.exists()` first.
~ if failed(verify, changed and missing) && !failed(verify, all is well): Are the words exactly CHANGED and MISSING? And is the exit code 1? Use `sys.exit(1)` after the loop.
## changed > Hashes
Only the program was changed, yesterday, and nobody announced it. Compare the inside: the address in it does not belong to Harbourline any more. With such a finding you do not repair first, you report first.
? Run `python3 verify.py checksums.txt`.
? One line does not end with OK.
? `release/shipsync.py: CHANGED`, so it is **shipsync.py**.
~ ans README.txt: This one is OK. Look for the line with CHANGED.
~ ans checksums.txt: That is the list itself. It names three files.
# Passwords
## words > Passwords
You cannot calculate a hash backwards. But you can guess: hash each word and compare. That is a **dictionary attack**. It works so well because people choose words, and because SHA-256 is fast. The account belongs to this training.
? The hash is in `account.txt`, the words are in `words.txt`, one per line.
? Each word has a line end: `word.strip()`. Then `hashlib.sha256(word.encode()).hexdigest()`.
? `for word in open("words.txt"):`, `word = word.strip()`, `if hashlib.sha256(word.encode()).hexdigest() == wanted: print(word)`. It is **petrel**.
~ ans dockhand: That is the name of the account. Look for its password.
## store > Passwords
Three improvements make the attack from the last task useless: a **salt**, so that every account needs its own search, many rounds, so that each guess costs time, and a comparison that does not betray anything. You will find this structure in every good login system.
? The salt comes from `os.urandom(16)`. It is stored together with the hash.
? `hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 100_000)` gives bytes. `.hex()` makes text, and a `$` can stand between salt and hash.
? To check: `salt, wanted = stored.split("$")`, calculate again with `bytes.fromhex(salt)`, and compare with `hmac.compare_digest(...)`.
! cat > store.py << 'EOF'
! import hashlib
! import hmac
! import os
! 
! ROUNDS = 100_000
! 
! 
! def slow_hash(password, salt):
!     return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ROUNDS)
! 
! 
! def hash_password(password):
!     salt = os.urandom(16)
!     return salt.hex() + "$" + slow_hash(password, salt).hex()
! 
! 
! def check_password(password, stored):
!     salt, wanted = stored.split("$")
!     return hmac.compare_digest(slow_hash(password, bytes.fromhex(salt)), bytes.fromhex(wanted))
! EOF
! python3 store.py
~ if failed(store, a new salt each time): The same password gives the same text twice. Make a new salt with `os.urandom(16)` inside of `hash_password`.
~ if failed(store, the right password) && !failed(store, a wrong password): `check_password` always says no. Does it take the salt from `stored`, or does it make a new one?
~ if passes(store) && !pyLike(store.py, /pbkdf2_hmac/): It works, but one round of a fast hash is quickly guessed. Use `hashlib.pbkdf2_hmac` with 100,000 rounds.
