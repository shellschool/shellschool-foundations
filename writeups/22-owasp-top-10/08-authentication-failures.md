# A07: Authentication failures

The door of the staff talks to strangers, lets them guess for ever, takes any password, has a second key for the support, and does not close behind you. Five repairs, each one in a few lines.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/08-authentication-failures) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How do they come in?

### 1. Try to sign in with a wrong password, once as `paige` and once as `sophie`. The answers are different. With this difference: how many of the 8 names in `tools/names.txt` have an account?

A friendly message can be too friendly. The page says exactly what is wrong, and with it, which names are real. A stranger tries a list of first names in a few seconds, and keeps the ones that exist.

- Try both names in the browser, with any password, and compare the red lines.
- For eight names, let the shell do it: `for n in $(cat tools/names.txt); do echo "$n"; curl -s -d "user=$n&password=x" https://gatehouse.harbourline.lab/login | grep 'class="bad"'; done`

**Answer:** `3`

### 2. Now Lily's night. In `/var/log/gatehouse/app.log`, how many times did `203.0.113.7` guess wrong before the door opened?

A program can try thousands of passwords in a night, if nobody stops it. It leaves a clear picture in the log: the same name, the same address, once every second. And at the end one line that says `login`.

- `grep '203.0.113.7' /var/log/gatehouse/app.log | tail -3` shows the end of the story.
- Count the failures: `grep 'login failed' /var/log/gatehouse/app.log | grep -c '203.0.113.7'`

**Answer:** `137`

### 3. Nobody guessed at Martin's door. The log line of his sign-in at 02:31 has another word after `way=`. Which one?

Martin's case is different. There is no guess before it. Only one line, in the middle of the night, from outside. It differs from the other lines in one word. Good logs write **how** somebody came in, not only that he did.

- `grep 'user=martin' /var/log/gatehouse/app.log`
- Compare the end of the lines.

**Answer:** `support`

### 4. Find this word in `app.py`. Which password opens **every** account?

Somebody wanted to help. With one password for all accounts, the support can look at any page of any user. But everybody who has ever seen the code has this key, too: old colleagues, the agency, whoever finds the repository. This is called a **hard-coded password**, or a back door.

- `grep -n -B1 support app.py`
- Look at the line with `if password ==`.

**Answer:** `anchor-support-2019`

### 5. Sign in as `paige` with curl and `-c jar.txt`, make a copy with `cp jar.txt copy.txt`, sign out, and ask for `/me` with the copy. Does the session still live?

You sign out, and the page is gone. But is the **session** gone? Flask puts the whole session into the cookie, signed by the server. Nobody can change it. But a copy stays correct, and the server has no list on which it could cross it out.

```
curl -s -o /dev/null -c jar.txt -d 'user=paige&password=Anchor-Tide-9' https://gatehouse.harbourline.lab/login
cp jar.txt copy.txt
curl -s -o /dev/null -b jar.txt -c jar.txt -X POST https://gatehouse.harbourline.lab/logout
curl -i -b copy.txt https://gatehouse.harbourline.lab/me
```

## Close the door

### 6. Repair 1: a wrong password and an unknown name get the same answer, and both stand in the log

The visitor needs one sentence: name or password is wrong. An honest person knows what he has typed. For you the difference is still interesting, so it goes into the log, where the stranger cannot read it.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -40,4 +40,3 @@
     password = request.form.get("password", "")
-    if name not in users:
-        return render_template("login.html", error=f"There is no user called {name}."), 401
+    user = users.get(name)
     way = "password"
@@ -45,5 +44,5 @@
         way = "support"
-    elif not check_password_hash(users[name]["password"], password):
-        log.warning("login failed user=%s ip=%s", name, request.remote_addr)
-        return render_template("login.html", error="The password is wrong."), 401
+    elif user is None or not check_password_hash(user["password"], password):
+        log.warning("login failed user=%r ip=%s", name, request.remote_addr)
+        return render_template("login.html", error="Name or password is wrong."), 401
     session.clear()
EOF
sudo systemctl restart gatehouse
```

### 7. Repair 2: after 10 wrong tries at most, this account gets the status `429` for a while. The other accounts are not touched

Remember the time of each failure for each name. If there are 5 in the last 15 minutes, refuse, **before** you look at the password. After 15 minutes the old failures do not count any more, and the door opens by itself. A lock without an end would let any stranger lock Mary out.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -20,2 +20,3 @@
 
+failures = {}  # name -> times of the wrong tries
 USERS = Path(__file__).parent / "data" / "users.json"
@@ -41,2 +42,6 @@
     user = users.get(name)
+    recent = [t for t in failures.get(name, []) if t > time.time() - 900]
+    if len(recent) >= 5:
+        log.warning("login blocked user=%r ip=%s", name, request.remote_addr)
+        return render_template("login.html", error="Too many tries. Please wait 15 minutes."), 429
     way = "password"
@@ -45,4 +50,6 @@
     elif user is None or not check_password_hash(user["password"], password):
+        failures[name] = recent + [time.time()]
         log.warning("login failed user=%r ip=%s", name, request.remote_addr)
         return render_template("login.html", error="Name or password is wrong."), 401
+    failures.pop(name, None)
     session.clear()
EOF
sudo systemctl restart gatehouse
```

### 8. Feel the limit yourself: guess for `lily` until the server says `429`

Try it like the visitor of that night. After a few tries the server does not even look at the password any more. He had 137 tries in a little more than two minutes. Now he has 5 in 15 minutes, and that makes 480 in a day.

```
for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -d "user=lily&password=guess$i" https://gatehouse.harbourline.lab/login; done
```

### 9. Repair 3: a new password needs 15 signs, and may not stand in `data/common-passwords.txt`. No other rules

Rules like "one capital letter and one digit" lead to `Password1`. Two things really help: length, and a list of passwords that everybody uses. The list of this lab is short. Real ones hold many thousands, and some services check against passwords that have leaked.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -23,2 +23,3 @@
 users = json.loads(USERS.read_text())
+COMMON = set((USERS.parent / "common-passwords.txt").read_text().split("\n"))
 
@@ -86,4 +87,6 @@
     new = request.form.get("new", "")
-    if len(new) < 4:
-        return render_template("home.html", user=users[current_user()], error="Take 4 signs or more."), 400
+    if len(new) < 15:
+        return render_template("home.html", user=users[current_user()], error="Take 15 signs or more. Three or four words are easy to remember."), 400
+    if new.lower() in COMMON:
+        return render_template("home.html", user=users[current_user()], error="Too many people use this password. Take another one."), 400
     users[current_user()]["password"] = generate_password_hash(new)
EOF
sudo systemctl restart gatehouse
```

### 10. Repair 4: take the second key out of `app.py`. The support can send a reset like for everybody else

Out with it. A program must not know any password of its own. If the support has to see a page of a user, there are clean ways: a role with a right of its own, with a name in the log, and with the knowledge of the user.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -48,5 +48,3 @@
     way = "password"
-    if password == "anchor-support-2019":  # so that the support can help people
-        way = "support"
-    elif user is None or not check_password_hash(user["password"], password):
+    if user is None or not check_password_hash(user["password"], password):
         failures[name] = recent + [time.time()]
EOF
sudo systemctl restart gatehouse
```

### 11. Repair 5: the server keeps a list of open sessions, and the sign-out deletes the session from it. A copy of the cookie is worth nothing then

Keep a list on the server. At the sign-in, a random number goes into the cookie **and** into the list. A session counts only if its number is in the list. The sign-out takes the number out. Then it does not matter who has a copy of the cookie.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -3,2 +3,3 @@
 import logging
+import secrets
 import time
@@ -26,4 +27,9 @@
 
+open_sessions = set()
+
+
 def current_user():
     """The name of the person who is signed in, or None."""
+    if session.get("sid") not in open_sessions:
+        return None
     return session.get("user")
@@ -55,2 +61,4 @@
     session["user"] = name
+    session["sid"] = secrets.token_urlsafe(24)
+    open_sessions.add(session["sid"])
     log.info("login user=%s ip=%s way=%s", name, request.remote_addr, way)
@@ -61,2 +69,3 @@
 def logout():
+    open_sessions.discard(session.get("sid"))
     session.clear()
EOF
sudo systemctl restart gatehouse
```

## Prove it

### 12. Repeat the test with the copy of the cookie: sign in, copy the jar, sign out, ask for `/me` with the copy. The answer is `401`

The same four steps as before. The copy is still a correct cookie with a correct signature. But the server looks into its list, finds nothing, and says no.

```
curl -s -o /dev/null -c jar.txt -d 'user=paige&password=Anchor-Tide-9' https://gatehouse.harbourline.lab/login
cp jar.txt copy.txt
curl -s -o /dev/null -b jar.txt -c jar.txt -X POST https://gatehouse.harbourline.lab/logout
curl -i -b copy.txt https://gatehouse.harbourline.lab/me
```

### 13. Run `retest`. All 21 cases must pass

Look at the good cases in the list, too. Two typing errors are forgiven. Martin can work while somebody guesses at Mary's door. A second device stays signed in. Security that people do not notice is the best one.

```
retest
```
