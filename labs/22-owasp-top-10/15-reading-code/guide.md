# Read
## map > Begin at the doors
You do not have to read everything, and not from the top. Every attack comes in through a door. In Flask, a door is a line `@app.get`, `@app.post` or `@app.route` above a function. The list of the doors is your map for the next hour.
? Search for `@app.` in `app.py`.
? `grep -c '^@app' app.py`, or `flask --app app routes`. That list has one more line for the files in `static`.
? **7**: login, home, count, remove, sheet, price and changes.
~ ans 8: One of them is `static`, which Flask adds by itself. Count only the functions in `app.py`.
~ prog grep
## door > Begin at the doors
Now one question for each door: who may come in, and where is that checked? In this program the check is the line `@login_required`. A missing line is hard to see, because there is nothing to see. That is why you go through the list one by one.
? Look for functions with `@app.` above them, but without `@login_required`.
? There are two. One is `login`, and it must be open.
? **remove**. Everybody who knows the address can empty the list.
~ ans login: Nobody could sign in if this page asked for a sign-in. Look for the other one.
~ ans count: `count` has `@login_required`. Look at the function after it.
## input > Follow an input
The second question: what comes from outside, and where does it go? In Flask, inputs begin with `request.`, or they are arguments of the function. Follow each one to its end. It may end in a page, in a file, in a command, in a query, or in a path.
? Search for `request.args` and `request.form`.
? One of them stands behind a `/` that joins two parts of a path.
? **sheet**. With `?name=../users.json`, it shows the passwords file.
~ ans count: There the text goes into `eval`, not into a path. That is bad too, and it comes later.
~ ans price: There, the text goes into the address of a foreign server. Look for a path on the disk.
# Let a tool read
## scan > What a static scanner does
bandit reads the code without running it. It looks for calls that are often dangerous. Each finding has a number, a **severity** (how bad can it be?) and a **confidence** (how sure is the tool?). `-ll` shows only Medium and High, `-lll` only High.
? `bandit -r .` in `~/stockroom`.
? The summary at the end counts them: "Total issues (by severity)".
? **2**: B324 (md5) and B201 (debug mode).
~ ans 9: That is the number of all findings. How many have "Severity: High"?
~ ans 4: This is Medium and High together. Use `-lll`.
~ prog bandit
## triage > Sort the findings
To sort findings is called **triage**. For each one, ask: where does the value come from, and can a stranger choose it? The text for `date +%V` is fixed, so nobody can change it. The md5 only marks a sheet. But one line takes a text from a form and lets Python run it.
? Look for `request.` in the lines that bandit shows.
? It is in the function `count()`, with the word `eval`.
? **B307**
~ ans B602: `shell=True` is often bad. But here the command is a fixed text, and nobody can put something into it.
~ ans B324: Is this mark a password or a signature? It only shows whether the sheet has changed.
~ ans B201: This block runs only with `python3 app.py`. The service starts the program with gunicorn.
~ ans B113: There, the supplier can keep you waiting. No foreign text is run.
~ prog bandit
# Repair
## number > The real one
`eval` does not calculate. It runs any Python text, with all rights of the program. Say what you want instead: a number, and perhaps a second one after a star. Bandit recommends `ast.literal_eval`, but this function does not know `12 * 4`.
? A pattern for the whole text: `re.fullmatch(r"\d{1,4}( ?\* ?\d{1,4})?", text)`. If it does not fit, `abort(400)`.
? Then split at the star, and multiply the parts with `int(...)`.
? Restart with `sudo systemctl restart stockroom`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -4,2 +4,3 @@
!  import random
! +import re
!  import subprocess
! @@ -62,2 +63,12 @@
!  
! +def number_of(text):
! +    """12 or 12 * 4. Everything else is refused."""
! +    if not re.fullmatch(r"\d{1,4}( ?\* ?\d{1,4})?", text):
! +        abort(400, "Please write 12, or 12 * 4.")
! +    total = 1
! +    for part in text.split("*"):
! +        total *= int(part)
! +    return total
! +
! +
!  @app.post("/count")
! @@ -70,3 +81,3 @@
!          abort(404)
! -    part["number"] = eval(request.form.get("number", ""))
! +    part["number"] = number_of(request.form.get("number", "").strip())
!      save("parts.json", parts)
! EOF
! sudo systemctl restart stockroom
~ if srcLike(stockroom, app.py, /literal_eval/) && open(stockroom, F1): `literal_eval` is safe, but it does not multiply, and a wrong text gives an error 500. Check the form of the text first.
~ if srcLike(stockroom, app.py, /__builtins__/): There are known ways around this. Do not try to lock `eval` in. Do without it.
~ if srcLike(stockroom, app.py, /re\.match\(/) && open(stockroom, F1): `re.match` looks only at the beginning. `re.fullmatch` wants the whole text.
## sheet > What the scanner did not see
For bandit, opening a file is normal work. It cannot know that the name comes from a visitor. The safest repair turns the question around: which files are there? Only a name from this list is opened. Then `../` and `/etc/passwd` are simply unknown names.
? The list: `{f.name for f in SHEETS.glob("*.txt")}`.
? `if name not in ...: abort(404)`, and only after that `(SHEETS / name).read_text()`.
? This works too: `file = (SHEETS / name).resolve()`, and then `if not file.is_relative_to(SHEETS): abort(404)`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -102,5 +102,6 @@
!      """Shows the data sheet of a part."""
! -    file = SHEETS / request.args.get("name", "")
! -    if not file.is_file():
! +    name = request.args.get("name", "")
! +    if name not in {f.name for f in SHEETS.glob("*.txt")}:  # only files that are really there
!          abort(404)
! +    file = SHEETS / name
!      text = file.read_text()
! EOF
! sudo systemctl restart stockroom
~ if srcLike(stockroom, app.py, /replace\("\.\.\/?"/): `....//` becomes `../` after your repair, and an absolute path has no dots at all. Do not clean the name. Compare it with a list.
~ if srcLike(stockroom, app.py, /startswith\(str\(SHEETS/) && !srcLike(stockroom, app.py, /resolve\(\)/): The path begins with the folder, and leaves it afterwards with `../`. Call `resolve()` first.
## lock > What the scanner did not see
One line is enough. Its place matters: `@app.post` comes first, and `@login_required` directly above the function. If you change the order, Flask registers the function without the lock, and everything looks right.
? Add `@login_required` between `@app.post(...)` and `def remove(key):`.
? Then restart.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -88,2 +88,3 @@
!  @app.post("/parts/<key>/remove")
! +@login_required
!  def remove(key):
! EOF
! sudo systemctl restart stockroom
~ if srcLike(stockroom, app.py, /@login_required\n@app\.post\("\/parts/): The order is wrong. Flask gets the function without the lock. `@app.post` must be the first line.
## page > What the scanner did not see
Every tool has its languages, and says nothing about the rest. An empty report does not mean "clean", it means "I have found nothing in what I have read". The names of the parts come from people, and this script writes them with `innerHTML`.
? Build each line with `document.createElement('li')`, and set the text with `textContent`.
? For the bold name: an element `b` of its own. `line.append(who, ' ' + change.what)` takes the text as text.
? Then restart, so that `retest` looks again.
! patch -p0 <<'EOF'
! --- static/stock.js
! +++ static/stock.js
! @@ -5,3 +5,7 @@
!    for (const change of changes.reverse()) {
! -    list.innerHTML += '<li><b>' + change.who + '</b> ' + change.what + '</li>';
! +    const line = document.createElement('li');
! +    const who = document.createElement('b');
! +    who.textContent = change.who;
! +    line.append(who, ' ' + change.what); // text, never HTML
! +    list.append(line);
!    }
! EOF
! sudo systemctl restart stockroom
~ if srcLike(stockroom, static/stock.js, /innerHTML/) && open(stockroom, F4): There is still an `innerHTML`.
## small > Repair or explain
Small findings are often cheap to repair, and then nobody has to think about them again. Two are not mistakes at all. Tell this to the tool **in the code**, with the number and a reason. If the reason is not true any more one day, the next reader will see it.
? `requests.get(..., timeout=5)`. `except requests.RequestException as error:` with `app.logger.warning(...)`. The week without a shell: `date.today().isocalendar().week`, with `from datetime import date`. Take the last block with `debug=True` out.
? `hashlib.md5(text.encode(), usedforsecurity=False)` says that this is only a mark.
? For the tip, at the end of its line: `# nosec B311 # a tip, no secret`. If `subprocess` is not used any more, remove its import.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -5,3 +5,3 @@
!  import re
! -import subprocess
! +from datetime import date
!  from functools import wraps
! @@ -59,4 +59,5 @@
!  def home():
! -    week = subprocess.run("date +%V", shell=True, capture_output=True, text=True).stdout
! -    return render_template("home.html", parts=load("parts.json"), tip=random.choice(TIPS), week=week)
! +    week = date.today().isocalendar().week
! +    tip = random.choice(TIPS)  # nosec B311 # a tip, no secret
! +    return render_template("home.html", parts=load("parts.json"), tip=tip, week=week)
!  
! @@ -108,3 +109,3 @@
!      text = file.read_text()
! -    mark = hashlib.md5(text.encode()).hexdigest()  # has the sheet changed?
! +    mark = hashlib.md5(text.encode(), usedforsecurity=False).hexdigest()  # has the sheet changed?
!      return render_template("sheet.html", name=file.name, text=text, mark=mark)
! @@ -118,5 +119,6 @@
!      try:
! -        cost = requests.get(f"https://parts.anchor-supply.example/price/{key}").json()["price"]
! -    except Exception:
! -        pass
! +        answer = requests.get(f"https://parts.anchor-supply.example/price/{key}", timeout=5)
! +        cost = answer.json()["price"]
! +    except (requests.RequestException, KeyError, ValueError) as error:
! +        app.logger.warning("no price for %s: %s", key, error)
!      return render_template("price.html", part=load("parts.json").get(key) or abort(404), cost=cost)
! @@ -128,5 +130 @@
!      return jsonify(load("changes.json"))
! -
! -
! -if __name__ == "__main__":
! -    app.run(debug=True)
! EOF
! sudo systemctl restart stockroom
! bandit -r . -q
~ if srcLike(stockroom, app.py, /nosec\s*(\n|$)/): `# nosec` alone silences **everything** in this line, also what you add next year. Write the number after it.
~ if srcLike(stockroom, app.py, /timeout=None/): `None` means: wait for ever. Give a number of seconds.
~ if srcLike(stockroom, app.py, /secrets\.choice/): That works too. For a tip of the day it is not needed, but it does no harm.
~ if holds(stockroom, F1) && holds(stockroom, F2) && open(stockroom, F5): `retest stockroom F5` names what is missing.
~ prog bandit
# A scanner of your own
## own > Rules of your own house
`@login_required` is a rule of this house, and no tool from outside knows it. A scanner can be very small. It goes through the lines, remembers the last `@app.`, and looks whether a lock follows before the `def`. Twenty lines, and nobody forgets a lock any more.
? The new rule in the table: `(".js", r"\.innerHTML\s*\+?=", "use textContent")`.
? `doors()`: remember the number of the line with `@app.`. If a line `@login_required` follows, there is a lock. At `def`: no lock, and the name is not in `OPEN`? Then `yield number, message`, with the name of the function.
? Test it on an older version: put `@login_required` of `remove` in a comment, and run `python3 tools/scan.py`.
! patch -p0 <<'EOF'
! --- tools/scan.py
! +++ tools/scan.py
! @@ -12,2 +12,3 @@
!      (".py", r"verify\s*=\s*False", "the certificate is not checked"),
! +    (".js", r"\.innerHTML\s*\+?=", "a text becomes HTML, use textContent"),
!  ]
! @@ -27,3 +28,13 @@
!      """Finds addresses without @login_required."""
! -    return []  # not written yet
! +    door, lock = None, False
! +    for number, line in enumerate(path.read_text().splitlines(), 1):
! +        if line.startswith("@app."):
! +            door, lock = number, False
! +        elif line.startswith("@login_required"):
! +            lock = True
! +        elif line.startswith("def "):
! +            name = line[4:].split("(")[0]
! +            if door and not lock and name not in OPEN:
! +                yield door, f"{name} has no @login_required"
! +            door, lock = None, False
!  
! EOF
! python3 tools/scan.py
! sudo systemctl restart stockroom
~ if srcLike(stockroom, tools/scan.py, /OPEN = \{[^}]*remove/): You have opened the door for your own scanner. `remove` needs a lock.
~ if srcLike(stockroom, tools/scan.py, /innerHTML/) && open(stockroom, F6): The rule is there. Is `doors()` ready? It must report the **name** of the function. `retest stockroom F6` tries it with small examples.
~ prog python3
## done > What each reader is good for
You have used three readers. The tool never gets tired and knows many dangerous words. Your own scanner knows your house. And you know what the program is for. The next lab lets the first two run by themselves, so that you have time for the third.
? `bandit -r .`, then `python3 tools/scan.py`, then `retest`.
? For one finding: `retest stockroom F5`.
! bandit -r . -q
! python3 tools/scan.py
! retest
~ if retested(stockroom) && open(stockroom, F5): F5 is about the findings of bandit. Run `bandit -r .` and look what is left.
~ if retested(stockroom): The list has run. Look at the lines with FAIL.
