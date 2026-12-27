# A pipeline that says stop

Three small programs read every change of the shop and look for keys, dangerous code and old parts. Repair what they find, tell them what is harmless, and let the server stop everything else.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/10-pipeline) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Keys

### 1. In `~/chandlery`, search the files for secrets: `gullwatch dir -v .` Which file contains a key?

Begin on your own computer. The same program will later run on the server. It reads every file and looks for shapes: a live key of a payment service always begins in the same way. The report says where it is, and the last line says how many there are.

- Type `gullwatch dir -v .` The dot means: this folder. With `-v` you see the details.
- The report has a line `File:`.

**Answer:** `shop/pay.py`

### 2. Now the whole history: `gullwatch git -v .` It finds a second key, in a file that does not exist any more. How is this file called?

Jason has removed a file ten weeks ago, and he meant well. But Git forgets nothing. Everybody who has ever copied the repository has the old commit, too. Look at the author and the date in the report: such things happen in a hurry, not by bad will.

- Type `gullwatch git -v .` It goes through every commit.
- Two findings. One is the file that you know already.

**Answer:** `deploy.env`

### 3. Make a branch `gate`. Change `shop/pay.py`, so that it reads the key from the environment variable `TIDEPAY_KEY`. Commit it

The program still needs a key. But it gets it from outside, when it starts. Then the code can be shown to everybody, and the test system can use another key than the real shop. `os` is already imported at the top of the file.

```
git switch -c gate
sed -i 's/^TIDEPAY_KEY = .*/TIDEPAY_KEY = os.environ["TIDEPAY_KEY"]/' shop/pay.py
git commit -am "Read the key from the environment"
```

### 4. Martin has replaced both old keys at the services. They stay in the history, and are worth nothing now. Write their two fingerprints into `.gullwatchignore`, until `gullwatch git .` finds no leak

Both keys have been replaced, so the old ones open nothing. But the program will report them for ever, and in a list that is always red nobody sees a new line. The fingerprint is exact: this commit, this file, this line. Everything else is still reported.

```
gullwatch git -v . | grep Fingerprint | cut -d' ' -f2 > .gullwatchignore
gullwatch git .
```

## Code

### 5. Second program: `reefscan scan shop/`. How many findings does it have in the code?

This program does not run the shop. It reads it, like a teacher with a red pen, and knows some typical mistakes. Each finding names a rule and explains what can happen. Read all of them before you repair the first one.

- `reefscan scan shop/`
- The number stands in the frame at the top, and again in the last line.

**Answer:** `4`

### 6. The search builds a database command from text. Repair `search()` in `shop/orders.py` with a parameter

This is the search field from the attack tree, the way for 300 pounds. The words of the visitor become a part of the command. With a parameter they stay what they are: words. The first function of the same file does it right already.

```
printf '%s\n' 'def order_of(db, number, customer):' '    return db.execute("SELECT * FROM orders WHERE number = ? AND customer = ?", (number, customer)).fetchone()' '' '' 'def search(db, words):' '    return db.execute("SELECT name, price FROM articles WHERE name LIKE ?", ("%" + words + "%",)).fetchall()' > shop/orders.py
```

### 7. Repair `shop/signin.py`: a slow hash for passwords, and codes that nobody can predict

Two mistakes in one small file. MD5 is fast, and for passwords that is bad: the thief is fast, too. And the six digits come from a module for games. Both repairs are in the lesson. You do not have to invent them, and you should not.

```
printf '%s\n' 'import hashlib' 'import secrets' '' '' 'def store(password):' '    """What we write into the database instead of the password"""' '    salt = secrets.token_bytes(16)' '    return salt.hex() + ":" + hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1).hex()' '' '' 'def reset_code():' '    """Six digits that we send to somebody who has forgotten the password"""' '    return "".join(secrets.choice("0123456789") for _ in range(6))' > shop/signin.py
```

### 8. One finding is left, in `shop/thumbs.py`. Read the code: is it dangerous there? Mark the line as checked, with the name of the rule and a reason

The same rule, the same MD5, and this time it does not matter: the result is the name of a small picture. Whoever changes good code only to please a scanner wastes time. But you write down that somebody has looked, and why it is fine.

```
sed -i 's/ + ".jpg"$/&  # noreef: weak-password-hash, only a file name/' shop/thumbs.py
```

## Parts and the gate

### 9. Third program: `cargocheck fs .` Which part has a **critical** hole?

Nora and Jason have written about fifty lines. The six parts in `requirements.txt` have many thousands. Their mistakes are your mistakes, too. This program does not read their code. It compares names and versions with a list.

- `cargocheck fs .`
- The table is sorted. The worst one stands at the top.

**Answer:** `htmlwash`

### 10. Raise the versions in `requirements.txt` so that no **high** or **critical** hole is left for which a repair exists

For two of the serious holes there is a repaired version, and the table names it. Take the smallest step that repairs it. Then fewer other things change. After that, the tests must still pass: a new version of a part is a change like any other.

```
sed -i 's/htmlwash==3.2.1/htmlwash==3.2.4/; s/tideframe==5.1.2/tideframe==5.2.0/' requirements.txt
```

### 11. For `imagekeel` there is no repair yet. Paige accepts this until the end of the year. Write its number into `.cargocheckignore`, with a date on which it expires

Sometimes there is no repair, and you cannot do without the part. Then somebody who may decide it accepts the risk, for a limited time. When the date has passed, the program reports it again, and somebody must look once more.

```
echo "LAB-2026-0598 exp:2026-12-31" > .cargocheckignore
```

### 12. Now the server. Add three steps to `.boatyard/workflows/check.yml`, one for each program, so that each of them can stop the run. Commit everything on `gate`, push it, and wait for green

Three programs, and two of them end with 0 even when they find something. Read the table in the lesson: which option makes them stop? The new steps stand below `Tests`, with exactly the same distance from the left.

```
printf '%s\n' '      - name: Secrets' '        run: gullwatch git -v --redact .' '      - name: Code' '        run: reefscan scan --error .' '      - name: Parts' '        run: cargocheck fs --severity HIGH,CRITICAL --exit-code 1 .' >> .boatyard/workflows/check.yml
git add -A
git commit -m "Check secrets, code and parts"
git push -u origin gate
```

### 13. Does it really stop something? On a new branch `try-bad`, add a line with `eval(` to `shop/prices.py`, commit and push. The run must become red

Green says little: perhaps nothing is wrong, and perhaps nothing is checked. Only red proves that the gate can close. So you do something bad on purpose, on a branch that nobody will ever merge.

```
git switch -c try-bad
echo 'x = eval("1")' >> shop/prices.py
git commit -am "Try the gate"
git push -u origin try-bad
```

### 14. The gate works. Open a pull request on Boatyard from `gate` to `main`, and merge it

The rule for `main` demands a pull request and a green check. From now on, this check contains your three programs, for everybody and for every change. The branch `try-bad` may stay red. Nobody will merge it, and now you know that nobody can.

- `Create pull request`, then `Merge pull request`.
