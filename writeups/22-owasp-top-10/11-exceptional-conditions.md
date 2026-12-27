# A10: Exceptional conditions

The canteen card works, as long as everything goes well. When a service is down, the door opens for everybody. When a name is wrong, money disappears. After five errors nobody can work any more. Learn what a program should do on a bad day.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/11-exceptional-conditions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A bad day

### 1. Sign in as `lily`. She is a guest, but open `/admin` anyway. How much credit has **Mary**?

Lily is a guest. The administration belongs to Mary. The program does ask who is an administrator. But today the service that knows the answer is down. A lock without power can stay locked, or fall open. This one falls open.

- Sign in with `lily`, `Paper-Boat-3`.
- Then open `https://mealcard.harbourline.lab/admin`.

**Answer:** `34.50`

### 2. Read `is_admin()`. The directory with the roles is down. What does the function **return** then?

Somebody had a good reason: the directory was often down, and Mary wanted to work. So he caught every error, and answered with the word that causes no trouble. No trouble for anybody, also not for a thief. Look for such lines in every program: `except`, and then a yes.

- `grep -A9 "def is_admin" app.py`
- Which line belongs to `except Exception:`?

**Answer:** `true`

### 3. In the evening of 17 November somebody used this. Which address opened `/admin` after 21:00?

The log of the web server does not know that the directory was down. But it knows the times. Mary opens the page at eleven in the morning, after she has made the lunch. Who opens it in the evening?

- `grep 'GET /admin' /var/log/nginx/mealcard.access.log`
- Look at the date `17/Nov/2026`, and at the hour.

**Answer:** `10.20.4.77`

### 4. As `lily`, give 5 to `nobody`. This name does not exist. Then look at your card. How much credit is left of the 20.00?

A transfer has two steps: take from one, give to the other. The first step worked. Then the program found nobody with this name, and fell over. Nobody has the 5.00 now. They are gone, like a letter that has left one house and never reached the other.

- On the page `My card`: To `nobody`, Amount `5`, and press `Give`.
- You see an error. Go back to `My card`.

**Answer:** `15.00`

### 5. Now try to give 1000 to `owen`. The error page tells a lot. Which **rule of the database** (constraint) stopped you?

The page for the visitor shows what only the developer should see: paths, lines of the program, the name of the database, a table, a rule. An attacker tries wrong values on purpose, and collects such pages. It is a free tour through your program.

- To `owen`, Amount `1000`.
- Read the last lines of the traceback. It speaks of a check constraint.

**Answer:** `credit_not_below_zero`

### 6. Go on with such transfers until even the start page is broken for a signed-in user (`500`). Every error has taken something that never came back

The program has a pool of five connections to the database. Each page takes one, works, and puts it back. But after an error the line with "put it back" is never reached. Five errors, and the pool is empty. One customer with a typing error can stop the canteen.

```
curl -s -o /dev/null -c j -d 'user=lily&password=Paper-Boat-3' https://mealcard.harbourline.lab/login
for i in 1 2 3 4 5; do curl -s -o /dev/null -b j -d 'to=nobody&amount=1' https://mealcard.harbourline.lab/transfer; done
curl -s -b j https://mealcard.harbourline.lab/ | grep Error
```

## A program for bad days

### 7. Repair 1: when the directory does not answer, nobody is an administrator. Restart the service, that also brings the page back

If you cannot find out whether somebody is allowed, he is not. It is inconvenient for Mary, and she will complain. That is good, because now somebody repairs the directory. Catch only what you expect, a network error or a strange answer, and write it down.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -26,4 +26,5 @@
         return answer.json()["role"] == "admin"
-    except Exception:
-        return True  # the directory is down very often, and the canteen must go on
+    except (requests.RequestException, KeyError, ValueError):
+        app.logger.warning("the directory does not answer, so %s is no admin", name)
+        return False
 
EOF
sudo systemctl restart mealcard
```

### 8. Repair 2: both steps of a transfer stand in **one transaction**. If the second fails, the first never happened

The database can do several steps as one. In `with db.transaction():` everything belongs together. If the block ends with an error, also with `abort`, the database goes back to the state before. So look whether the second step has found somebody, and refuse **inside** of the block.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -69,4 +69,7 @@
     db = pool.get()
-    db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
-    other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
+    with db.transaction():  # both steps, or none
+        db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
+        other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
+        if other is None:
+            abort(404, "We do not know this name.")
     app.logger.info("transfer from=%s to=%s amount=%s", session["user"], other["name"], amount)
EOF
sudo systemctl restart mealcard
```

### 9. Repair 3: the connection goes back into the pool in **every** case, also after an error

`try` and `finally` belong together: what stands in `finally` runs in every case, after a success, after an error, and also after `abort`. So the connection is given back at one single place. Files, locks and connections are always borrowed.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -69,9 +69,11 @@
     db = pool.get()
-    with db.transaction():  # both steps, or none
-        db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
-        other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
-        if other is None:
-            abort(404, "We do not know this name.")
-    app.logger.info("transfer from=%s to=%s amount=%s", session["user"], other["name"], amount)
-    pool.put(db)
+    try:
+        with db.transaction():  # both steps, or none
+            db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
+            other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
+            if other is None:
+                abort(404, "We do not know this name.")
+        app.logger.info("transfer from=%s to=%s amount=%s", session["user"], other["name"], amount)
+    finally:
+        pool.put(db)  # in every case
     return redirect(url_for("home"))
EOF
sudo systemctl restart mealcard
```

### 10. Repair 4: the error page says only that something went wrong. The traceback goes to the log

One function in the program catches everything that nobody else has caught. That is right. Only its answer is wrong. The visitor gets one sentence. You get the traceback, in the journal. A number that stands in both helps when somebody calls you.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -3,3 +3,2 @@
 import logging
-import traceback
 from pathlib import Path
@@ -35,4 +34,4 @@
         return error
-    text = "".join(traceback.format_exception(error))
-    return render_template("error.html", text=text), 500
+    app.logger.error("problem on %s", request.path, exc_info=error)
+    return render_template("error.html"), 500
 
EOF
sudo systemctl restart mealcard
```

### 11. Repair 5: refuse a strange `amount` with `400`, before the database is asked: `abc`, `nan`, `0`, `-5`, nothing at all

Many exceptions need not happen. If you look at the input first, the rest of the program can trust it. Say which values are right: a number above 0, and at most 100. For money take `Decimal`, because `float` cannot hold every cent exactly.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -3,2 +3,3 @@
 import logging
+from decimal import Decimal, InvalidOperation
 from pathlib import Path
@@ -65,4 +66,9 @@
         abort(401)
-    amount = float(request.form["amount"])
-    to = request.form["to"]
+    try:
+        amount = Decimal(request.form.get("amount", ""))
+    except InvalidOperation:
+        abort(400, "Please write a number.")
+    if not amount.is_finite() or not 0 < amount <= 100:
+        abort(400, "You can give between 0.01 and 100.")
+    to = request.form.get("to", "")
     db = pool.get()
EOF
sudo systemctl restart mealcard
```

### 12. As `lily`, give 5 to `nobody` once more. The answer is a clean refusal, and the credit stays

Do what Lily did. She made a typing error, and that is allowed. The program now says no in a friendly way, and her money stays where it is.

```
curl -s -o /dev/null -c j -d 'user=lily&password=Paper-Boat-3' https://mealcard.harbourline.lab/login
curl -s -i -b j -d 'to=nobody&amount=5' https://mealcard.harbourline.lab/transfer
```

### 13. Run `retest`. All 17 cases must pass

Everything in this list has happened: a service that was down, a wrong name, too much money, strange numbers. The good day was tested by the programmer. The bad days are tested by you, or by somebody who does not ask.

```
retest
```
