# Keys
## leak > Keys in the code
Begin on your own computer. The same program will later run on the server. It reads every file and looks for shapes: a live key of a payment service always begins in the same way. The report says where it is, and the last line says how many there are.
? Type `gullwatch dir -v .` The dot means: this folder. With `-v` you see the details.
? The report has a line `File:`.
? The key is in **shop/pay.py**.
~ ans tp_live_hK3v9QmZ7xWb2LrT5yNc8PdA: This is the key itself. In which file does it stand?
~ cmd /^gullwatch\s*$/: It needs to know where to look: `gullwatch dir .` for the files, `gullwatch git .` for the history.
~ cmd /^gullwatch dir \.?$/: It has found something, but it tells you no details. Add `-v`, for verbose: `gullwatch dir -v .`
~ prog gullwatch
## past > Keys in the code
Jason has removed a file ten weeks ago, and he meant well. But Git forgets nothing. Everybody who has ever copied the repository has the old commit, too. Look at the author and the date in the report: such things happen in a hurry, not by bad will.
? Type `gullwatch git -v .` It goes through every commit.
? Two findings. One is the file that you know already.
? The other one is **deploy.env**.
~ ans shop/pay.py: This one you know. The second finding has another file name.
~ prog gullwatch
## env > Keys in the code
The program still needs a key. But it gets it from outside, when it starts. Then the code can be shown to everybody, and the test system can use another key than the real shop. `os` is already imported at the top of the file.
? First the branch: `git switch -c gate`. Then change the line with `TIDEPAY_KEY =`.
? `TIDEPAY_KEY = os.environ["TIDEPAY_KEY"]`
? Then `git commit -am "Read the key from the environment"`.
! git switch -c gate
! sed -i 's/^TIDEPAY_KEY = .*/TIDEPAY_KEY = os.environ["TIDEPAY_KEY"]/' shop/pay.py
! git commit -am "Read the key from the environment"
~ if scanok(secrets, /home/learner/chandlery/shop/pay.py) && !branch(/home/learner/chandlery, gate): The file is right. Make the branch now: `git switch -c gate`. Your change comes along.
~ if scanok(secrets, /home/learner/chandlery/shop/pay.py) && branch(/home/learner/chandlery, gate): The file is right. Is it committed on `gate`? `git status` tells you.
## known > Keys in the code
Both keys have been replaced, so the old ones open nothing. But the program will report them for ever, and in a list that is always red nobody sees a new line. The fingerprint is exact: this commit, this file, this line. Everything else is still reported.
? `gullwatch git -v .` shows a line `Fingerprint:` for each finding.
? Copy both values into the file `.gullwatchignore`, one for each line. Then run the program again.
? `gullwatch git -v . | grep Fingerprint | cut -d' ' -f2 > .gullwatchignore`, and then `gullwatch git .`
! gullwatch git -v . | grep Fingerprint | cut -d' ' -f2 > .gullwatchignore
! gullwatch git .
~ if has(/home/learner/chandlery/.gullwatchignore, /Fingerprint/): Only the value belongs into the file, without the word `Fingerprint:`.
~ if has(/home/learner/chandlery/.gullwatchignore, /[0-9a-f]{40}:/): The file is there. Run `gullwatch git .` once more. It should say: no leaks found.
# Code
## code > What a static scan sees
This program does not run the shop. It reads it, like a teacher with a red pen, and knows some typical mistakes. Each finding names a rule and explains what can happen. Read all of them before you repair the first one.
? `reefscan scan shop/`
? The number stands in the frame at the top, and again in the last line.
? **4** findings, in three files.
~ ans 3: These are the files. How many findings are there altogether?
~ ans 9: This is the number of the rules that were tried.
~ prog reefscan
## sql > What a static scan sees
This is the search field from the attack tree, the way for 300 pounds. The words of the visitor become a part of the command. With a parameter they stay what they are: words. The first function of the same file does it right already.
? Compare `search()` with `order_of()` above it. What stands there instead of the value?
? The command contains `LIKE ?`. The value comes behind it, in brackets with a comma: `("%" + words + "%",)`.
? The whole line: `return db.execute("SELECT name, price FROM articles WHERE name LIKE ?", ("%" + words + "%",)).fetchall()`
! printf '%s\n' 'def order_of(db, number, customer):' '    return db.execute("SELECT * FROM orders WHERE number = ? AND customer = ?", (number, customer)).fetchone()' '' '' 'def search(db, words):' '    return db.execute("SELECT name, price FROM articles WHERE name LIKE ?", ("%" + words + "%",)).fetchall()' > shop/orders.py
~ if scanok(code, /home/learner/chandlery/shop/orders.py): The scan is quiet. Does `search()` still use `LIKE ?` and hand over the words as a parameter?
~ if has(/home/learner/chandlery/shop/orders.py, /noreef/): Do not silence this one. It is real. Repair it with a parameter.
## pass > What a static scan sees
Two mistakes in one small file. MD5 is fast, and for passwords that is bad: the thief is fast, too. And the six digits come from a module for games. Both repairs are in the lesson. You do not have to invent them, and you should not.
? Open `shop/signin.py` in the editor. The lesson, part "What a static scan sees", has both functions.
? `import random` becomes `import secrets`. `random.choice` becomes `secrets.choice`.
? `store()` uses `hashlib.scrypt` with a salt from `secrets.token_bytes(16)`. Copy the example from the lesson.
! printf '%s\n' 'import hashlib' 'import secrets' '' '' 'def store(password):' '    """What we write into the database instead of the password"""' '    salt = secrets.token_bytes(16)' '    return salt.hex() + ":" + hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1).hex()' '' '' 'def reset_code():' '    """Six digits that we send to somebody who has forgotten the password"""' '    return "".join(secrets.choice("0123456789") for _ in range(6))' > shop/signin.py
~ if has(/home/learner/chandlery/shop/signin.py, /secrets\.choice/) && has(/home/learner/chandlery/shop/signin.py, /md5/): The codes are good now. The password still goes through MD5.
~ if has(/home/learner/chandlery/shop/signin.py, /sha256\(/): Better than MD5, but also very fast. For passwords, take a slow one such as scrypt.
~ if has(/home/learner/chandlery/shop/signin.py, /scrypt/) && has(/home/learner/chandlery/shop/signin.py, /random\.choice/): The password is good now. The codes still come from `random`.
## harmless > What a static scan sees
The same rule, the same MD5, and this time it does not matter: the result is the name of a small picture. Whoever changes good code only to please a scanner wastes time. But you write down that somebody has looked, and why it is fine.
? Read the comment in the function. What would an attacker win?
? At the end of the line: `# noreef: `, then the name of the rule, then your reason.
? `return hashlib.md5(picture).hexdigest() + ".jpg"  # noreef: weak-password-hash, only a file name`
! sed -i 's/ + ".jpg"$/&  # noreef: weak-password-hash, only a file name/' shop/thumbs.py
~ if has(/home/learner/chandlery/shop/thumbs.py, /noreef\s*$/m): This hides everything on this line, also mistakes of tomorrow. Name the rule and give a reason.
~ if !has(/home/learner/chandlery/shop/thumbs.py, /md5/): That works too, but it was not needed. Here the lesson is to mark a harmless finding. `git checkout shop/thumbs.py` brings the line back.
# Parts and the gate
## parts > Parts of other people
Nora and Jason have written about fifty lines. The six parts in `requirements.txt` have many thousands. Their mistakes are your mistakes, too. This program does not read their code. It compares names and versions with a list.
? `cargocheck fs .`
? The table is sorted. The worst one stands at the top.
? **htmlwash** 3.2.1, repaired in 3.2.4.
~ ans tideframe: This one is `HIGH`. The critical one stands above it.
~ ans LAB-2026-0587: This is the number of the hole. Which part has it?
~ prog cargocheck
## update > Parts of other people
For two of the serious holes there is a repaired version, and the table names it. Take the smallest step that repairs it. Then fewer other things change. After that, the tests must still pass: a new version of a part is a change like any other.
? The column `Fixed Version` says which one you need.
? Two lines of `requirements.txt` change: `htmlwash` and `tideframe`.
? `sed -i 's/htmlwash==3.2.1/htmlwash==3.2.4/; s/tideframe==5.1.2/tideframe==5.2.0/' requirements.txt`
! sed -i 's/htmlwash==3.2.1/htmlwash==3.2.4/; s/tideframe==5.1.2/tideframe==5.2.0/' requirements.txt
~ if has(/home/learner/chandlery/requirements.txt, /^htmlwash==3\.2\.[4-9]/m): The critical one is repaired. Now the part with `HIGH` that has a repair.
~ if has(/home/learner/chandlery/requirements.txt, /^tideframe==5\.[2-9]/m): One is repaired. The critical one is still there.
## open > Parts of other people
Sometimes there is no repair, and you cannot do without the part. Then somebody who may decide it accepts the risk, for a limited time. When the date has passed, the program reports it again, and somebody must look once more.
? The number of the hole stands in the table of `cargocheck fs .`, in the line of `imagekeel`.
? One line: the number, a space, and `exp:` with the date.
? `echo "LAB-2026-0598 exp:2026-12-31" > .cargocheckignore`
! echo "LAB-2026-0598 exp:2026-12-31" > .cargocheckignore
~ if has(/home/learner/chandlery/.cargocheckignore, /LAB-2026-0598\s*$/m): This would be accepted for ever. Add the date: `exp:2026-12-31`.
~ if has(/home/learner/chandlery/.cargocheckignore, /exp:202[7-9]/): Paige has accepted it only until the end of this year.
## gate > The gate
Three programs, and two of them end with 0 even when they find something. Read the table in the lesson: which option makes them stop? The new steps stand below `Tests`, with exactly the same distance from the left.
? Each step has two lines: `- name:` and `run:`. The lesson shows all three.
? The options: nothing for gullwatch, `--error` for reefscan, `--exit-code 1` for cargocheck.
? Then `git add -A`, `git commit -m "Check secrets, code and parts"`, `git push -u origin gate`. Look at the run on Boatyard, under Actions.
! printf '%s\n' '      - name: Secrets' '        run: gullwatch git -v --redact .' '      - name: Code' '        run: reefscan scan --error .' '      - name: Parts' '        run: cargocheck fs --severity HIGH,CRITICAL --exit-code 1 .' >> .boatyard/workflows/check.yml
! git add -A
! git commit -m "Check secrets, code and parts"
! git push -u origin gate
~ if run(harbourline/chandlery, .boatyard/workflows/check.yml, failure): Boatyard cannot read the file. Compare the distance from the left with the step `Tests`.
~ if run(harbourline/chandlery, gate, failure): The run is red. Open it on Boatyard and read the step that failed. Are all of your repairs committed?
~ if fileLike(hub:harbourline/chandlery, gate, .boatyard/workflows/check.yml, /cargocheck/) && !fileLike(hub:harbourline/chandlery, gate, .boatyard/workflows/check.yml, /exit-code/): Without `--exit-code 1`, cargocheck reports holes and ends with 0. It would never stop anything.
~ if fileLike(hub:harbourline/chandlery, gate, .boatyard/workflows/check.yml, /reefscan/) && !fileLike(hub:harbourline/chandlery, gate, .boatyard/workflows/check.yml, /--error|reefscan ci/): Without `--error`, reefscan reports findings and ends with 0.
## prove > The gate
Green says little: perhaps nothing is wrong, and perhaps nothing is checked. Only red proves that the gate can close. So you do something bad on purpose, on a branch that nobody will ever merge.
? `git switch -c try-bad`. Then add one line with `eval(` to `shop/prices.py`.
? `echo 'x = eval("1")' >> shop/prices.py`, then commit.
? `git commit -am "Try the gate"`, `git push -u origin try-bad`. The run on Boatyard becomes red in the step for the code.
! git switch -c try-bad
! echo 'x = eval("1")' >> shop/prices.py
! git commit -am "Try the gate"
! git push -u origin try-bad
~ if run(harbourline/chandlery, try-bad, success): It is green, so the gate is open. Was `try-bad` made from `gate`, and does the step for the code have `--error`?
~ if branch(/home/learner/chandlery, try-bad) && !branch(hub:harbourline/chandlery, try-bad): The branch is only on your computer. Push it.
## merge > The gate
The rule for `main` demands a pull request and a green check. From now on, this check contains your three programs, for everybody and for every change. The branch `try-bad` may stay red. Nobody will merge it, and now you know that nobody can.
? On Boatyard, open the repository. It offers `Compare & pull request` for a new branch, or go to Pull requests, New.
? From `gate` into `main`. Wait until the check is green.
? `Create pull request`, then `Merge pull request`.
~ if pullLike(harbourline/chandlery, mine, base, /main/): The pull request is open. When the check is green, press `Merge pull request`.
