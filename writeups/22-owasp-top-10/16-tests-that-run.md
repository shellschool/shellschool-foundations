# Security tests that run alone

You have repaired a hole. In March somebody will open it again, because nobody remembers. Write tests that remember for you, collect all checks in one command, and let the server run it before each change.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/16-tests-that-run) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From red to green

### 1. Run the tests that exist: `python3 -m unittest -v`. All are green. Read their names: how many of them try something **forbidden**?

Read the names: home, own booking, new booking, cancel. Each test does something that is permitted, and is happy when it works. Nobody asks what happens if a stranger does it. Such a list can be green for years, and the door is open.

- `python3 -m unittest -v`, in `~/boathire`.
- For each test, ask: does it expect a "no"?

**Answer:** `0`

### 2. Owen can read booking 1 of Mary. Write a test in `tests/test_security.py` that shows this. It must **fail** now. Then `retest boathire F1`

A test that is written after the repair is green from the beginning. Then you never know whether it sees the hole. So write it first. It says what **should** happen: Owen gets 404. Today he gets 200, and the test is red. That is a success.

```
patch -p0 <<'EOF'
--- /dev/null
+++ tests/test_security.py
@@ -0,0 +1,8 @@
+"""What must not work. Each test here expects a no."""
+from tests.test_app import Base
+
+
+class Forbidden(Base):
+    def test_foreign_booking(self):
+        answer = self.visitor("owen").get("/bookings/1")
+        self.assertEqual(answer.status_code, 404)
EOF
python3 -m unittest -v
retest boathire F1
```

### 3. Now repair `booking()` in `app.py`, until all your tests are green

Now the repair is easy. The line is the same as in `cancel()`: is it there, and is it mine? The answer is 404 in both cases, so nobody learns which numbers exist. When everything is green, you know two things: the hole is closed, and nothing else is broken.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -59,3 +59,3 @@
     booking = load().get(str(number))
-    if booking is None:
+    if booking is None or booking["who"] != session["user"]:
         abort(404)
EOF
python3 -m unittest
sudo systemctl restart boathire
```

## Many cases, little work

### 4. One test for **all** addresses: without a sign-in, nobody comes in. It must also find an address that somebody adds next year

Flask knows all its addresses, in `app.url_map`. Go through this list, visit each one without a sign-in, and expect a redirect to the sign-in page. The few open doors stand in a list with names. So whoever opens a new one must write it down, and somebody will read that.

```
patch -p0 <<'EOF'
--- tests/test_security.py
+++ tests/test_security.py
@@ -1,6 +1,20 @@
 """What must not work. Each test here expects a no."""
+from app import app
 from tests.test_app import Base
 
+OPEN = {"login", "static"}  # these need no sign-in
+
 
 class Forbidden(Base):
+    def test_every_door(self):
+        for rule in app.url_map.iter_rules():
+            if rule.endpoint in OPEN:
+                continue
+            path = rule.rule.replace("<int:number>", "1")
+            method = "GET" if "GET" in rule.methods else "POST"
+            with self.subTest(rule.endpoint):
+                answer = self.visitor().open(path, method=method)
+                self.assertEqual(answer.status_code, 302)
+                self.assertEqual(answer.location, "/login")
+
     def test_foreign_booking(self):
EOF
python3 -m unittest -v
retest boathire F3
```

### 5. One test for bad numbers of hours: 0, 9, a word, nothing. The answer is always 400

For numbers, the edges are interesting: the last bad one and the first bad one on each side. Then a word, and nothing at all. A program often falls over in just these cases. Put the values into a list, and one test does the work of five.

```
patch -p0 <<'EOF'
--- tests/test_security.py
+++ tests/test_security.py
@@ -19,2 +19,8 @@
 
+    def test_bad_hours(self):
+        for hours in ("0", "9", "-1", "two", "2.5", ""):
+            with self.subTest(hours=hours):
+                answer = self.visitor("mary").post("/bookings", data={"boat": "Tern", "hours": hours})
+                self.assertEqual(answer.status_code, 400)
+
     def test_foreign_booking(self):
EOF
python3 -m unittest -v
retest boathire F4
```

### 6. The browser has a program too. Add a test for `javascript:alert(1)//https://` to `tests/links.test.js`, see it fail with `node --test`, and repair `static/links.js`

`safeLink` should let only web pages through. It looks whether `https://` stands **somewhere** in the text. A comment at the end is enough to fool it. Node can load the same file and test the function, without a browser.

```
patch -p0 <<'EOF'
--- tests/links.test.js
+++ tests/links.test.js
@@ -8 +8,7 @@
 });
+
+test('everything else is no link', () => {
+  for (const bad of ['javascript:alert(1)//https://', 'http://tern.example/', 'hello', '']) {
+    assert.strictEqual(safeLink(bad), null, bad);
+  }
+});
EOF
node --test
patch -p0 <<'EOF'
--- static/links.js
+++ static/links.js
@@ -3,4 +3,7 @@
   // only web pages, please
-  if (address.includes('https://')) return address;
-  return null;
+  try {
+    return new URL(address).protocol === 'https:' ? address : null;
+  } catch {
+    return null; // this is no address at all
+  }
 }
EOF
node --test
retest boathire F5
```

## Let the machine do it

### 7. Write `check.sh`: both kinds of tests, `bandit`, `gitleaks` and `pip-audit`. If one of them fails, the script ends with an error

You now know five commands for five questions. Nobody types five commands before each change. Put them into one file. The first line that fails must stop the script with an error, because the server looks only at one thing: the **exit code**. 0 means good, everything else means bad.

```
patch -p0 <<'EOF'
--- /dev/null
+++ check.sh
@@ -0,0 +1,11 @@
+#!/usr/bin/env bash
+# Everything that must be right before a change goes to main
+set -e
+
+python3 -m unittest
+node --test
+bandit -q app.py
+gitleaks dir --no-banner --redact
+pip-audit -r requirements.txt
+
+echo "all good"
EOF
bash check.sh
retest boathire F6
```

### 8. Let the server do it. On a branch `tests`, add the workflow `.boatyard/workflows/test.yml` with a job `test` that runs `bash check.sh`. Commit all, and push until the run is green

A **workflow** is a file in the repository. For each push, the server starts a fresh computer, takes the code, and runs your command. It has no old files, no settings of your own, and it never forgets. If it is green there, it is green for everybody.

```
git switch -c tests
mkdir -p .boatyard/workflows
cat > .boatyard/workflows/test.yml <<'EOF'
name: Test
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Check everything
        run: bash check.sh
EOF
git add .
git commit -m "Add security tests, and let the server run them"
git push -u origin tests
```

### 9. Bring the branch into `main` with a pull request on Boatyard

A **pull request** asks: may this go into `main`? It shows the changes, and beside them the result of the check. The reviewer does not have to try whether it works. He can use his time for the question whether it is a good idea.

- Wait until the check is green.
- Then Merge pull request, and Confirm.

### 10. Make a rule for `main`: only with a pull request, and only if the check `test` is green. It counts for everybody

A test that people may ignore is only advice. The rule turns it into a gate. "Do not allow bypassing" is important: without it, the gate does not count for owners, and you are one.

- Open `boatyard.example/harbourline/boathire/settings/branches/new`, type `main`, tick these three, and click Create.

### 11. Now the change of Owen. Get the new `main`, make a branch `owen`, apply `~/owen.diff`, push it, and open a pull request. What does the server say?

Owen means well. His change removes one line and one comparison, and then every stranger can cancel every booking. You do not have to discover this. You put his change into a branch, and the server says no, in half a minute, politely, with the name of the test.

- The check is red, and the button for the merge is blocked.
- In the log of the run stands `test_every_door`, or the name that you gave your test.
