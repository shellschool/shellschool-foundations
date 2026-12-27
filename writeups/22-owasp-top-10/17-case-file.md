# Case file: the golden watch

A golden watch is gone, together with its entry in the list. Mary was asleep, but the log says that she was there. Follow the trace through two logs and the code, close five holes and one more that nobody has used yet, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/17-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What happened?

### 1. Begin with the watch. In `/var/log/lostfound/app.log`, who has claimed number 9? Give the address

You know one thing: number 9 was claimed. So begin there, and not at the first line of the log. Each fact gives you a new word to search for: a number leads to an address, the address leads to a time, and the time leads to the next log.

- `grep number=9 /var/log/lostfound/app.log`
- There are two lines from the same address. The second one says `claim ok`.

**Answer:** `203.0.113.58`

### 2. Now follow this address in the access log. He has read two files that are no photos. The second one contains a secret. What is its name?

The log of the program shows what the program has understood. The access log shows what was really asked. The page `/photo` is made for pictures. With `../` in the name, it leaves its folder. First he read the program, and so he knew what to read next.

- `grep 203.0.113.58 /var/log/nginx/lostfound.access.log`
- Look at the requests with `photo?name=../`.

**Answer:** `settings.py`

### 3. He never signed in. But the log has a name for him on the staff page. Whose?

The program writes the name that stands in the session. The session is a cookie, and the signature proves that the program itself has written it. Whoever has the key can write one too. So the log is not wrong, but it does not prove that Mary was there.

- `grep 'staff page' /var/log/lostfound/app.log`
- Look at the line with the foreign address.

**Answer:** `mary`

### 4. Between the two, he called `/api/finds/1`, `/api/finds/2` and so on. How many finds did he read?

This question decides who must be told. Each answer contained the name and the phone number of a person who had been so kind to hand something in. Count exactly. "Some data" is no answer for the people whom it concerns.

- Search for the address and `/api/finds/` with a number behind it.
- `grep 203.0.113.58 /var/log/nginx/lostfound.access.log | grep -c 'finds/'`

**Answer:** `12`

## Contain, then repair

### 5. Close the way in: `photo()` shows only files from the folder `photos`

As long as this hole is open, a new key helps nothing: he would read the new one, too. Flask has a function for this work. `send_from_directory` joins the folder and the name, and answers 404 if the result is outside.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -7,3 +7,3 @@
 
-from flask import Flask, Response, abort, flash, redirect, render_template, request, send_from_directory, session, url_for
+from flask import Flask, abort, flash, redirect, render_template, request, send_from_directory, session, url_for
 from werkzeug.middleware.proxy_fix import ProxyFix
@@ -62,6 +62,3 @@
 def photo():
-    file = PHOTOS / request.args.get("name", "")
-    if not file.is_file():
-        abort(404)
-    return Response(file.read_text(), mimetype="image/svg+xml")
+    return send_from_directory(PHOTOS, request.args.get("name", ""))
 
EOF
sudo systemctl restart lostfound
```

### 6. Throw him out: a new, random key, outside of the project. The old one must sign nothing any more

A new key makes all sessions worthless, his and those of the colleagues. They sign in once more, and that is a small price. The old key was in a file of the project, so the new one goes to another place, as in lab 14.

```
NEW=$(python3 -c 'import secrets; print(secrets.token_hex(32))')
echo "SECRET_KEY=$NEW" | sudo tee /etc/lostfound.env > /dev/null
sudo chmod 600 /etc/lostfound.env
sudo sed -i '/^\[Service\]/a EnvironmentFile=/etc/lostfound.env' /etc/systemd/system/lostfound.service
patch -p0 <<'EOF'
--- settings.py
+++ settings.py
@@ -1,2 +1,4 @@
-# signs the sessions of the staff
-SECRET_KEY = "found-under-the-pier-88"
+import os
+
+# signs the sessions of the staff. The key stands in /etc/lostfound.env
+SECRET_KEY = os.environ["SECRET_KEY"]
EOF
sudo systemctl daemon-reload
sudo systemctl restart lostfound
```

### 7. `/api/finds/<number>` tells everybody who found a thing, and his phone number. Give out only what the page needs

The page uses three fields: what, where, state. The program sends the whole entry, because that was the shortest line. In a browser nobody sees the rest, but it is there. Choose the fields by name. Then a new field stays inside, until somebody decides otherwise.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -57,3 +57,4 @@
     """All about one find, for the page"""
-    return load().get(str(number)) or abort(404)
+    f = load().get(str(number)) or abort(404)
+    return {"number": number, "what": f["what"], "where": f["where"], "state": f["state"]}
 
EOF
sudo systemctl restart lostfound
```

### 8. Repair `code_is_right()`: a letter is not a code

`int("x")` raises an error, and the answer to an error was "yes". Somebody wanted to be nice to people with old receipts. If a check cannot decide, the answer must be no, and a person takes care of the exception.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -68,6 +68,3 @@
     """The code stands on the receipt of the owner."""
-    try:
-        return int(typed) == find["code"]
-    except Exception:
-        return True  # very old receipts have no number
+    return typed.isdecimal() and int(typed) == find["code"]
 
EOF
sudo systemctl restart lostfound
```

### 9. At 01:26 somebody deleted number 9, and `app.log` says nothing about it. Next time it must: who, from where, and which number

You know the time and the address only because nginx has its own log. The program knew more: the name, and the number of the find. Write a line for each action that changes or deletes something: who, from where, what. And keep a copy of the log on another computer.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -115,2 +115,3 @@
     save(all_finds)
+    log.info("find deleted number=%s user=%s ip=%s", number, session["user"], request.remote_addr)
     return redirect(url_for("staff"))
EOF
sudo systemctl restart lostfound
```

### 10. Read on. There is one more hole, which nobody has used yet. The scanner for Python will not find it. Repair it

A report often covers only what the intruder has done. Use the day, and read the rest too. Take the checklist from lab 15: doors, inputs, secrets, mistakes. And think of the files that are not Python.

```
patch -p0 <<'EOF'
--- static/finds.js
+++ static/finds.js
@@ -4,3 +4,8 @@
   for (const find of await (await fetch('/api/finds')).json()) {
-    list.innerHTML += '<li><a href="/claim/' + find.number + '">' + find.what + '</a>, ' + find.where + ' (' + find.state + ')</li>';
+    const line = document.createElement('li');
+    const link = document.createElement('a');
+    link.href = '/claim/' + find.number;
+    link.textContent = find.what;
+    line.append(link, ', ' + find.where + ' (' + find.state + ')');
+    list.append(line);
   }
EOF
sudo systemctl restart lostfound
```

## So that it stays closed

### 11. Write two tests that would have noticed the open `photo()` and the code `x`. They must be green with the good program

Write down the two requests of the stranger as tests. The file `tests/test_app.py` has a class `Base` with a visitor and two finds. The code of number 1 is 4821. In a year, somebody will tidy up `photo()`, and then these ten lines are worth more than the whole report.

```
patch -p0 <<'EOF'
--- /dev/null
+++ tests/test_forbidden.py
@@ -0,0 +1,19 @@
+"""What the stranger of ticket 2718 did. It must not work again."""
+import json
+
+from tests.test_app import Base
+
+
+class Forbidden(Base):
+    def test_photo_stays_in_its_folder(self):
+        for name in ("../settings.py", "../data/finds.json", "/etc/passwd"):
+            with self.subTest(name):
+                answer = self.visitor.get("/photo", query_string={"name": name})
+                self.assertEqual(answer.status_code, 404)
+
+    def test_only_the_right_code(self):
+        for code in ("x", "", "1", "-4821"):
+            with self.subTest(code):
+                answer = self.visitor.post("/claim/1", data={"code": code})
+                self.assertEqual(answer.status_code, 403)
+                self.assertEqual(json.loads(self.file.read_text())["1"]["state"], "here")
EOF
python3 -m unittest -v
retest lostfound F7
```

### 12. Run `retest`. All 17 cases must pass

Seventeen cases, each of them once with good people and once with bad requests. A repair that also locks out Mary would be no repair.

```
retest
```

### 13. Fill in the **Incident Report**

A report is for people who were not there. Say what happened, how it was possible, whom it concerns, and what keeps it from happening again. No guilt, no guesses. If you do not know something, write that you do not know it.

- In this order: He read settings.py through the page for the photos. 01:21.
- He signed a session himself with the key.
- The names and phone numbers of the finders.
- An error in the check was treated as a yes.
- The program wrote no line about a deletion.
- Tests that run before each change.
