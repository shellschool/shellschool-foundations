# Reading code

A hundred lines of code, a checklist and a scanner. The scanner complains nine times, but its loudest alarms are harmless, and it does not see the two worst mistakes. Read, sort, repair, and write a small scanner of your own.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/15-reading-code) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read

### 1. Read `checklist.md`. Its first question is about doors. How many functions of `app.py` have a line `@app...` above them?

You do not have to read everything, and not from the top. Every attack comes in through a door. In Flask, a door is a line `@app.get`, `@app.post` or `@app.route` above a function. The list of the doors is your map for the next hour.

- Search for `@app.` in `app.py`.
- `grep -c '^@app' app.py`, or `flask --app app routes`. That list has one more line for the files in `static`.

**Answer:** `7`

### 2. Six of these doors are right: a lock, or the sign-in itself. Which function changes data, and asks nobody who he is?

Now one question for each door: who may come in, and where is that checked? In this program the check is the line `@login_required`. A missing line is hard to see, because there is nothing to see. That is why you go through the list one by one.

- Look for functions with `@app.` above them, but without `@login_required`.
- There are two. One is `login`, and it must be open.

**Answer:** `remove`

### 3. Follow the inputs. In which function does a text from the address become part of a **path** on the disk?

The second question: what comes from outside, and where does it go? In Flask, inputs begin with `request.`, or they are arguments of the function. Follow each one to its end. It may end in a page, in a file, in a command, in a query, or in a path.

- Search for `request.args` and `request.form`.
- One of them stands behind a `/` that joins two parts of a path.

**Answer:** `sheet`

## Let a tool read

### 4. Now let a scanner read: `bandit -r .`. It reports 9 findings. How many have the severity **High**?

bandit reads the code without running it. It looks for calls that are often dangerous. Each finding has a number, a **severity** (how bad can it be?) and a **confidence** (how sure is the tool?). `-ll` shows only Medium and High, `-lll` only High.

- `bandit -r .` in `~/stockroom`.
- The summary at the end counts them: "Total issues (by severity)".

**Answer:** `2`

### 5. Go through all 9, and look at the lines. In only one of them, a text from a visitor is run as a program. Which test number does it have?

To sort findings is called **triage**. For each one, ask: where does the value come from, and can a stranger choose it? The text for `date +%V` is fixed, so nobody can change it. The md5 only marks a sheet. But one line takes a text from a form and lets Python run it.

- Look for `request.` in the lines that bandit shows.
- It is in the function `count()`, with the word `eval`.

**Answer:** `B307`

## Repair

### 6. Repair `count()`: 12 and 12 * 4 are numbers, and everything else is refused with 400. No `eval`

`eval` does not calculate. It runs any Python text, with all rights of the program. Say what you want instead: a number, and perhaps a second one after a star. Bandit recommends `ast.literal_eval`, but this function does not know `12 * 4`.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -4,2 +4,3 @@
 import random
+import re
 import subprocess
@@ -62,2 +63,12 @@
 
+def number_of(text):
+    """12 or 12 * 4. Everything else is refused."""
+    if not re.fullmatch(r"\d{1,4}( ?\* ?\d{1,4})?", text):
+        abort(400, "Please write 12, or 12 * 4.")
+    total = 1
+    for part in text.split("*"):
+        total *= int(part)
+    return total
+
+
 @app.post("/count")
@@ -70,3 +81,3 @@
         abort(404)
-    part["number"] = eval(request.form.get("number", ""))
+    part["number"] = number_of(request.form.get("number", "").strip())
     save("parts.json", parts)
EOF
sudo systemctl restart stockroom
```

### 7. Repair `sheet()`: only files from the folder `data/sheets`

For bandit, opening a file is normal work. It cannot know that the name comes from a visitor. The safest repair turns the question around: which files are there? Only a name from this list is opened. Then `../` and `/etc/passwd` are simply unknown names.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -102,5 +102,6 @@
     """Shows the data sheet of a part."""
-    file = SHEETS / request.args.get("name", "")
-    if not file.is_file():
+    name = request.args.get("name", "")
+    if name not in {f.name for f in SHEETS.glob("*.txt")}:  # only files that are really there
         abort(404)
+    file = SHEETS / name
     text = file.read_text()
EOF
sudo systemctl restart stockroom
```

### 8. Repair the open door

One line is enough. Its place matters: `@app.post` comes first, and `@login_required` directly above the function. If you change the order, Flask registers the function without the lock, and everything looks right.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -88,2 +88,3 @@
 @app.post("/parts/<key>/remove")
+@login_required
 def remove(key):
EOF
sudo systemctl restart stockroom
```

### 9. The scanner has not read a single line of JavaScript. Read `static/stock.js` yourself, and repair it

Every tool has its languages, and says nothing about the rest. An empty report does not mean "clean", it means "I have found nothing in what I have read". The names of the parts come from people, and this script writes them with `innerHTML`.

```
patch -p0 <<'EOF'
--- static/stock.js
+++ static/stock.js
@@ -5,3 +5,7 @@
   for (const change of changes.reverse()) {
-    list.innerHTML += '<li><b>' + change.who + '</b> ' + change.what + '</li>';
+    const line = document.createElement('li');
+    const who = document.createElement('b');
+    who.textContent = change.who;
+    line.append(who, ' ' + change.what); // text, never HTML
+    list.append(line);
   }
EOF
sudo systemctl restart stockroom
```

### 10. Repair or explain the rest: timeout, `pass`, shell, debug, md5 and random. In the end, `bandit` is silent, and each exception has a reason

Small findings are often cheap to repair, and then nobody has to think about them again. Two are not mistakes at all. Tell this to the tool **in the code**, with the number and a reason. If the reason is not true any more one day, the next reader will see it.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -5,3 +5,3 @@
 import re
-import subprocess
+from datetime import date
 from functools import wraps
@@ -59,4 +59,5 @@
 def home():
-    week = subprocess.run("date +%V", shell=True, capture_output=True, text=True).stdout
-    return render_template("home.html", parts=load("parts.json"), tip=random.choice(TIPS), week=week)
+    week = date.today().isocalendar().week
+    tip = random.choice(TIPS)  # nosec B311 # a tip, no secret
+    return render_template("home.html", parts=load("parts.json"), tip=tip, week=week)
 
@@ -108,3 +109,3 @@
     text = file.read_text()
-    mark = hashlib.md5(text.encode()).hexdigest()  # has the sheet changed?
+    mark = hashlib.md5(text.encode(), usedforsecurity=False).hexdigest()  # has the sheet changed?
     return render_template("sheet.html", name=file.name, text=text, mark=mark)
@@ -118,5 +119,6 @@
     try:
-        cost = requests.get(f"https://parts.anchor-supply.example/price/{key}").json()["price"]
-    except Exception:
-        pass
+        answer = requests.get(f"https://parts.anchor-supply.example/price/{key}", timeout=5)
+        cost = answer.json()["price"]
+    except (requests.RequestException, KeyError, ValueError) as error:
+        app.logger.warning("no price for %s: %s", key, error)
     return render_template("price.html", part=load("parts.json").get(key) or abort(404), cost=cost)
@@ -128,5 +130 @@
     return jsonify(load("changes.json"))
-
-
-if __name__ == "__main__":
-    app.run(debug=True)
EOF
sudo systemctl restart stockroom
bandit -r . -q
```

## A scanner of your own

### 11. No scanner knows your `@login_required`. Finish `tools/scan.py`: the function `doors()` finds addresses without it, and a new rule finds `innerHTML`

`@login_required` is a rule of this house, and no tool from outside knows it. A scanner can be very small. It goes through the lines, remembers the last `@app.`, and looks whether a lock follows before the `def`. Twenty lines, and nobody forgets a lock any more.

```
patch -p0 <<'EOF'
--- tools/scan.py
+++ tools/scan.py
@@ -12,2 +12,3 @@
     (".py", r"verify\s*=\s*False", "the certificate is not checked"),
+    (".js", r"\.innerHTML\s*\+?=", "a text becomes HTML, use textContent"),
 ]
@@ -27,3 +28,13 @@
     """Finds addresses without @login_required."""
-    return []  # not written yet
+    door, lock = None, False
+    for number, line in enumerate(path.read_text().splitlines(), 1):
+        if line.startswith("@app."):
+            door, lock = number, False
+        elif line.startswith("@login_required"):
+            lock = True
+        elif line.startswith("def "):
+            name = line[4:].split("(")[0]
+            if door and not lock and name not in OPEN:
+                yield door, f"{name} has no @login_required"
+            door, lock = None, False
 
EOF
python3 tools/scan.py
sudo systemctl restart stockroom
```

### 12. Run all three: `bandit -r .`, `python3 tools/scan.py` and `retest`. All 21 cases must pass

You have used three readers. The tool never gets tired and knows many dangerous words. Your own scanner knows your house. And you know what the program is for. The next lab lets the first two run by themselves, so that you have time for the third.

```
bandit -r . -q
python3 tools/scan.py
retest
```
