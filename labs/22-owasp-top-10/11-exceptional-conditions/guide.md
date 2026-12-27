# A bad day
## door > Fail open, fail closed
Lily is a guest. The administration belongs to Mary. The program does ask who is an administrator. But today the service that knows the answer is down. A lock without power can stay locked, or fall open. This one falls open.
? Sign in with `lily`, `Paper-Boat-3`.
? Then open `https://mealcard.harbourline.lab/admin`.
? The table shows **34.50** for mary.
~ ans 20.00: That is the credit of Lily. Look at the line of mary.
~ if sentLike(/GET \S+\/admin 401/): You are not signed in. Sign in as `lily` first.
## why > Fail open, fail closed
Somebody had a good reason: the directory was often down, and Mary wanted to work. So he caught every error, and answered with the word that causes no trouble. No trouble for anybody, also not for a thief. Look for such lines in every program: `except`, and then a yes.
? `grep -A9 "def is_admin" app.py`
? Which line belongs to `except Exception:`?
? It returns **True**.
~ ans admin: That is the role that is compared when everything works. What happens after `except`?
~ ans false: That would be the repair. What does the program return now?
~ prog grep
## evening > Fail open, fail closed
The log of the web server does not know that the directory was down. But it knows the times. Mary opens the page at eleven in the morning, after she has made the lunch. Who opens it in the evening?
? `grep 'GET /admin' /var/log/nginx/mealcard.access.log`
? Look at the date `17/Nov/2026`, and at the hour.
? It was **10.20.4.77**, twice.
~ ans 10.20.4.51: That is Mary at 11:04. Look for the evening.
~ prog grep
## lost > Half a transfer
A transfer has two steps: take from one, give to the other. The first step worked. Then the program found nobody with this name, and fell over. Nobody has the 5.00 now. They are gone, like a letter that has left one house and never reached the other.
? On the page `My card`: To `nobody`, Amount `5`, and press `Give`.
? You see an error. Go back to `My card`.
? The credit is **15.00**.
~ ans 20.00: Have you sent the transfer already? Look at the card again after it.
~ if sentLike(/POST \S+\/transfer 401/): You are not signed in. Sign in as `lily` first.
## talk > Error pages that talk
The page for the visitor shows what only the developer should see: paths, lines of the program, the name of the database, a table, a rule. An attacker tries wrong values on purpose, and collects such pages. It is a free tour through your program.
? To `owen`, Amount `1000`.
? Read the last lines of the traceback. It speaks of a check constraint.
? It is **credit_not_below_zero**. This rule in the database is a good thing: it has saved the money here.
~ ans cards: That is the table. What is the name of the rule, the constraint?
~ ans checkviolation: That is the kind of error. Which rule was violated?
## empty > What was borrowed must come back
The program has a pool of five connections to the database. Each page takes one, works, and puts it back. But after an error the line with "put it back" is never reached. Five errors, and the pool is empty. One customer with a typing error can stop the canteen.
? Five failed transfers in total are enough. Then open the start page while you are signed in.
? With curl: `for i in 1 2 3 4 5; do curl -s -o /dev/null -b j -d 'to=nobody&amount=1' https://mealcard.harbourline.lab/transfer; done`, then `curl -s -b j https://mealcard.harbourline.lab/`
? The error says: no free connection, all of them are in use.
! curl -s -o /dev/null -c j -d 'user=lily&password=Paper-Boat-3' https://mealcard.harbourline.lab/login
! for i in 1 2 3 4 5; do curl -s -o /dev/null -b j -d 'to=nobody&amount=1' https://mealcard.harbourline.lab/transfer; done
! curl -s -b j https://mealcard.harbourline.lab/ | grep Error
~ if sentLike(/POST \S+\/transfer 500/): Some connections are lost already. Go on, five in total, and then open the start page.
~ prog curl
# A program for bad days
## closed > Fail open, fail closed
If you cannot find out whether somebody is allowed, he is not. It is inconvenient for Mary, and she will complain. That is good, because now somebody repairs the directory. Catch only what you expect, a network error or a strange answer, and write it down.
? In `is_admin()`, change `return True` in the `except` part to `return False`.
? Better: `except (requests.RequestException, KeyError, ValueError):`, and a line in the log: `app.logger.warning("the directory does not answer")`
? Then `sudo systemctl restart mealcard`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -26,4 +26,5 @@
!          return answer.json()["role"] == "admin"
! -    except Exception:
! -        return True  # the directory is down very often, and the canteen must go on
! +    except (requests.RequestException, KeyError, ValueError):
! +        app.logger.warning("the directory does not answer, so %s is no admin", name)
! +        return False
!  
! EOF
! sudo systemctl restart mealcard
~ if srcLike(mealcard, app.py, /except[^\n]*:\s*\n\s*pass/): With `pass`, the function returns `None`, and that counts as no. It works by accident. Write `return False`, and a line for the log.
~ if srcLike(mealcard, app.py, /return False/) && open(mealcard, F1): Restart the service. If it does not help, `retest mealcard F1` tells you more.
## whole > Half a transfer
The database can do several steps as one. In `with db.transaction():` everything belongs together. If the block ends with an error, also with `abort`, the database goes back to the state before. So look whether the second step has found somebody, and refuse **inside** of the block.
? Put both `UPDATE` lines into `with db.transaction():`, one step further to the right.
? In the block, after them: `if other is None:` and below it `abort(404)`.
? For too much money the rule of the database raises an error by itself, and the transaction is undone, too.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -69,4 +69,7 @@
!      db = pool.get()
! -    db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
! -    other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
! +    with db.transaction():  # both steps, or none
! +        db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
! +        other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
! +        if other is None:
! +            abort(404, "We do not know this name.")
!      app.logger.info("transfer from=%s to=%s amount=%s", session["user"], other["name"], amount)
! EOF
! sudo systemctl restart mealcard
~ if srcLike(mealcard, app.py, /SELECT[^\n]*WHERE name/) && !srcLike(mealcard, app.py, /transaction\(|BEGIN/) && open(mealcard, F2): To ask first is good for a clear message. But the second `UPDATE` can still fail, and then the first one stays. Both belong into `with db.transaction():`.
~ if srcLike(mealcard, app.py, /transaction\(\)/) && open(mealcard, F2): The question "is there somebody with this name?" must stand inside of the block. When the block has ended, the first step is saved already.
~ if srcLike(mealcard, app.py, /credit \+ %s WHERE name = %s", \[amount, session/): To give the money back by hand is a third step, and it can fail, too. Let the database do it with a transaction.
## back > What was borrowed must come back
`try` and `finally` belong together: what stands in `finally` runs in every case, after a success, after an error, and also after `abort`. So the connection is given back at one single place. Files, locks and connections are always borrowed.
? In `transfer()`: directly after `db = pool.get()` comes `try:`. Everything up to the log line moves one step to the right.
? Then `finally:` and below it `pool.put(db)`.
? Delete the old line `pool.put(db)`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -69,9 +69,11 @@
!      db = pool.get()
! -    with db.transaction():  # both steps, or none
! -        db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
! -        other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
! -        if other is None:
! -            abort(404, "We do not know this name.")
! -    app.logger.info("transfer from=%s to=%s amount=%s", session["user"], other["name"], amount)
! -    pool.put(db)
! +    try:
! +        with db.transaction():  # both steps, or none
! +            db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, session["user"]])
! +            other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
! +            if other is None:
! +                abort(404, "We do not know this name.")
! +        app.logger.info("transfer from=%s to=%s amount=%s", session["user"], other["name"], amount)
! +    finally:
! +        pool.put(db)  # in every case
!      return redirect(url_for("home"))
! EOF
! sudo systemctl restart mealcard
~ if srcLike(mealcard, pool.py, /size=(\d{2,}|[6-9])/): A larger pool is empty a little later. The connections must come back.
~ if srcLike(mealcard, app.py, /except[^\n]*:\s*\n\s*pool\.put/): Then you need the line twice, for the good and for the bad case. `finally` does both.
~ if srcLike(mealcard, app.py, /finally:/) && open(mealcard, F3): Is `pool.put(db)` below `finally:`, and nowhere else in this function? Did you restart the service?
## quiet > Error pages that talk
One function in the program catches everything that nobody else has caught. That is right. Only its answer is wrong. The visitor gets one sentence. You get the traceback, in the journal. A number that stands in both helps when somebody calls you.
? In `problem()`: `app.logger.error("problem on %s", request.path, exc_info=error)` writes the traceback into the journal.
? Then `return render_template("error.html"), 500`, without `text`.
? `journalctl -u mealcard -n 30` shows it after the next error.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -3,3 +3,2 @@
!  import logging
! -import traceback
!  from pathlib import Path
! @@ -35,4 +34,4 @@
!          return error
! -    text = "".join(traceback.format_exception(error))
! -    return render_template("error.html", text=text), 500
! +    app.logger.error("problem on %s", request.path, exc_info=error)
! +    return render_template("error.html"), 500
!  
! EOF
! sudo systemctl restart mealcard
~ if srcLike(mealcard, app.py, /text=str\(error\)/): The text of the error alone still names the table and the rule. Give the visitor nothing of it.
~ if !srcLike(mealcard, app.py, /exc_info|logger\.exception|format_exception/) && open(mealcard, F4): The visitor sees nothing, and you see nothing either. Write the traceback into the log.
## input > Refuse before the work begins
Many exceptions need not happen. If you look at the input first, the rest of the program can trust it. Say which values are right: a number above 0, and at most 100. For money take `Decimal`, because `float` cannot hold every cent exactly.
? `from decimal import Decimal, InvalidOperation`. Then `amount = Decimal(request.form.get("amount", ""))` in a `try:`, with `except InvalidOperation: abort(400)`.
? Then `if not amount.is_finite() or not 0 < amount <= 100: abort(400)`. The method `is_finite()` sorts out `nan` and `inf`.
? `to = request.form.get("to", "")`. An empty name is not found, and gives 404. All of this stands **before** `pool.get()`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -3,2 +3,3 @@
!  import logging
! +from decimal import Decimal, InvalidOperation
!  from pathlib import Path
! @@ -65,4 +66,9 @@
!          abort(401)
! -    amount = float(request.form["amount"])
! -    to = request.form["to"]
! +    try:
! +        amount = Decimal(request.form.get("amount", ""))
! +    except InvalidOperation:
! +        abort(400, "Please write a number.")
! +    if not amount.is_finite() or not 0 < amount <= 100:
! +        abort(400, "You can give between 0.01 and 100.")
! +    to = request.form.get("to", "")
!      db = pool.get()
! EOF
! sudo systemctl restart mealcard
~ if srcLike(mealcard, app.py, /amount <= 0/) && srcLike(mealcard, app.py, /float\(/) && open(mealcard, F5): Think of `nan`. Every comparison with it is false, so `amount <= 0` does not catch it. Write `if not 0 < amount <= 100`.
~ if srcLike(mealcard, app.py, /abort\(400/) && open(mealcard, F5): `retest mealcard F5` names the value that still passes.
## again > Half a transfer
Do what Lily did. She made a typing error, and that is allowed. The program now says no in a friendly way, and her money stays where it is.
? Sign in again, if you have to.
? `curl -i -b j -d 'to=nobody&amount=5' https://mealcard.harbourline.lab/transfer`
? The answer has the status 404, or another one that begins with 4.
! curl -s -o /dev/null -c j -d 'user=lily&password=Paper-Boat-3' https://mealcard.harbourline.lab/login
! curl -s -i -b j -d 'to=nobody&amount=5' https://mealcard.harbourline.lab/transfer
~ if sinceLike(whole, /transfer 401/): You are not signed in. The jar needs a new sign-in.
~ if sinceLike(whole, /transfer 500/): Still a crash. Is the question for `other is None` there?
~ prog curl
## retest > A program for bad days
Everything in this list has happened: a service that was down, a wrong name, too much money, strange numbers. The good day was tested by the programmer. The bad days are tested by you, or by somebody who does not ask.
? Type `retest`.
? For one finding: `retest mealcard F5`.
! retest
~ if retested(mealcard) && open(mealcard, F2): F2 fails. Look at the transaction in `transfer()`.
~ if retested(mealcard) && open(mealcard, F3): F3 fails. Look for `finally`.
~ if retested(mealcard) && open(mealcard, F5): F5 fails. Which values are allowed?
