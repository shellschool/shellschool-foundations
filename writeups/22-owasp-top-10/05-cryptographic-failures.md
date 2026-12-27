# A04: Cryptographic failures

The crewroom protects its passwords with MD5, its reset codes with the clock, and its pages with nothing. See how little that is worth, and give each secret the protection that it needs.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/05-cryptographic-failures) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How the secrets are kept

### 1. Look at a password in `data/users.json`: 32 signs, only 0 to 9 and a to f. Which function in `app.py` made it? `hashlib.` ...

Begin with the most valuable file. The passwords are not there in plain text, and that looks safe. But the form tells you a lot: 32 signs of hex are 128 bits, and one old function makes exactly that.

- `cat data/users.json`, or `jq '.mary' data/users.json`.
- Search in the program: `grep -n hashlib app.py`.

**Answer:** `md5`

### 2. Without cracking anything: who has **the same** password as `tyler`?

The same input gives the same hash, always. So whoever reads this file sees at once which people have the same password, before a single guess. A **salt**, some random signs for each user, would hide it.

- Compare the lines `password` in `data/users.json`.
- `jq -r '.[] | .password + " " + .name' data/users.json | sort` puts equal ones next to each other.

**Answer:** `owen`

### 3. Check how good our passwords are: `python3 -m tools.guess` tries a small list of words on our own file. What is the password of `lily`?

Nobody calculates a hash backwards. You try words forwards, and compare. This little tool does it with our own file and 56 words. A real list has billions of words, and a graphics card tries billions of MD5 values per second.

- `python3 -m tools.guess`
- It needs less than a second for everything.

**Answer:** `sunshine1`

### 4. Martin needed no guess. In `/var/log/nginx/crewroom.access.log`, somebody asked for a reset code and used one **two seconds later**. Nobody reads a mail so fast. From which address?

Martin has a strong password, and nobody found it in the list. Still, somebody has set a new one for him. The normal way is slow: ask for a code, open the mailbox, copy the code. One visitor on 17 November was much too fast for that.

- `grep reset /var/log/nginx/crewroom.access.log`
- Compare the seconds. One visitor needed two minutes, another one two seconds.

**Answer:** `203.0.113.60`

### 5. Read `make_code()`. With what is the random generator started (its **seed**)? With the ...

The module `random` is made for games. It begins with a number, the seed, and everything after it is arithmetic. The same seed gives the same "random" numbers on every computer in the world. So the question is only: can a stranger know the seed?

- `grep -n -A3 'def make_code' app.py`
- Look at the brackets of `random.seed(...)`.

**Answer:** `time`

### 6. Prove it on our own server. Ask for a reset for `martin`, then calculate the code: `python3 -c "from app import make_code; print(make_code())"`. Set a new password for him, without looking into the mail

Now do what the stranger did, with our own test server. You never open the mailbox. You run the same three lines at the same minute. This is why a random number for security must come from another source.

```
curl -s -o /dev/null -d user=martin https://crewroom.harbourline.lab/reset
C=$(python3 -c "from app import make_code; print(make_code())")
curl -i -d "user=martin&code=$C&new=Grey-Heron-8" https://crewroom.harbourline.lab/reset/confirm
```

### 7. Ask for the sign-in page without encryption: `curl -i http://crewroom.harbourline.lab/login`. The site answers as if nothing was wrong

Between the browser and the server lie other people's networks: a café, a hotel, a provider. Without TLS, each of them can read the password. The site has a certificate, but nobody is forced to use it. One old link with `http://` is enough.

```
curl -i http://crewroom.harbourline.lab/login
```

## Repair

### 8. Repair `make_hash()` and `is_right()` with `generate_password_hash` and `check_password_hash`. Old MD5 hashes must still work once, and be replaced at the sign-in

Werkzeug, a part of Flask, has both functions ready. `generate_password_hash` uses scrypt, takes a new salt each time, and writes method, salt and hash into one text. The hard part is the old data: you cannot turn MD5 into scrypt, because you do not know the passwords. But at each sign-in, the user brings his password. That is the moment.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -9,2 +9,3 @@
 from werkzeug.middleware.proxy_fix import ProxyFix
+from werkzeug.security import check_password_hash, generate_password_hash
 
@@ -27,3 +28,7 @@
 def make_hash(password):
-    return hashlib.md5(password.encode()).hexdigest()
+    return generate_password_hash(password)  # scrypt, with a new salt each time
+
+
+def is_old(stored):
+    return "$" not in stored  # MD5, from the time before
 
@@ -31,3 +36,5 @@
 def is_right(stored, password):
-    return stored == hashlib.md5(password.encode()).hexdigest()
+    if is_old(stored):
+        return stored == hashlib.md5(password.encode()).hexdigest()
+    return check_password_hash(stored, password)
 
@@ -43,2 +50,5 @@
         return render_template("login.html", error="Name or password is wrong."), 401
+    if is_old(users[name]["password"]):  # now we know the password: store it well
+        users[name]["password"] = make_hash(password)
+        save("users.json", users)
     session.clear()
EOF
sudo systemctl restart crewroom
```

### 9. Sign in as `mary` with `Lantern-Quay-7`, and look into `data/users.json` again. Her line begins with `scrypt:` now

See the change with your own eyes. The text now holds everything that is needed to check it: the method with its costs, the salt, and the hash. The others keep their old line until they come back. For them you would set a date, and send a reset.

```
curl -s -o /dev/null -d 'user=mary&password=Lantern-Quay-7' https://crewroom.harbourline.lab/login
jq -r '.mary.password' data/users.json
```

### 10. Repair `make_code()` with the module `secrets`. A code needs 20 signs or more, because nobody types it, people copy it

The operating system collects noise from the hardware. The module `secrets` takes its bytes from there. `token_urlsafe(32)` gives 43 signs that can stand in an address. There are more of them than anybody can try, and no clock helps.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -3,3 +3,3 @@
 import json
-import random
+import secrets
 import time
@@ -73,4 +73,3 @@
 def make_code():
-    random.seed(int(time.time()) // 60)  # a new code every minute
-    return f"{random.randrange(1000000):06}"
+    return secrets.token_urlsafe(32)
 
EOF
sudo systemctl restart crewroom
```

### 11. Send every visitor from http to https, tell the browser to remember it (HSTS), and give the cookie `Secure`

Three steps belong together. The redirect catches old links. HSTS makes the browser use https by itself from then on, before the first byte leaves the computer. `Secure` keeps the cookie off unencrypted connections.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -26,2 +26,14 @@
 
+@app.before_request
+def only_https():
+    if not request.is_secure:
+        return redirect(request.url.replace("http://", "https://", 1), 301)
+
+
+@app.after_request
+def remember_https(response):
+    response.headers["Strict-Transport-Security"] = "max-age=31536000"
+    return response
+
+
 # ----- passwords -----
EOF
sed -i 's/^SESSION_COOKIE_SECURE.*/SESSION_COOKIE_SECURE = True/' settings.py
sudo systemctl restart crewroom
```

### 12. `/api/crew` gives the duty planner everything, with hashes and passport numbers. Give it only `name`, `ship` and `duty`, with `Cache-Control: no-store`

The best protection for a secret is not to send it, and often not to have it. The planner needs three fields. The rest was only there because `return load("users.json")` was so short. Choose what goes out, field by field. Then a new field never slips through.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -135,2 +135,4 @@
         abort(401)
-    return load("users.json")
+    fields = ("name", "ship", "duty")
+    people = {n: {f: u[f] for f in fields} for n, u in load("users.json").items()}
+    return people, 200, {"Cache-Control": "no-store"}
EOF
sudo systemctl restart crewroom
```

### 13. Run `retest`. All 20 cases must pass

Four repairs, four kinds of failure: too fast, too easy to calculate, without a cover, and too much of it. Look at the clean cases as well: everybody can still sign in, and the planner has its data.

```
retest
```
