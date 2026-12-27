# How do they come in?
## names > What the door tells strangers
A friendly message can be too friendly. The page says exactly what is wrong, and with it, which names are real. A stranger tries a list of first names in a few seconds, and keeps the ones that exist.
? Try both names in the browser, with any password, and compare the red lines.
? For eight names, let the shell do it: `for n in $(cat tools/names.txt); do echo "$n"; curl -s -d "user=$n&password=x" https://gatehouse.harbourline.lab/login | grep 'class="bad"'; done`
? The password is wrong for mary, paige and martin. So **3** names exist.
~ ans 4: There are four accounts, but Lily does not stand in this list. Count the names of `tools/names.txt`.
~ ans 5: These are the names that do **not** exist.
~ prog curl
## guesses > Guessing without an end
A program can try thousands of passwords in a night, if nobody stops it. It leaves a clear picture in the log: the same name, the same address, once every second. And at the end one line that says `login`.
? `grep '203.0.113.7' /var/log/gatehouse/app.log | tail -3` shows the end of the story.
? Count the failures: `grep 'login failed' /var/log/gatehouse/app.log | grep -c '203.0.113.7'`
? There were **137** wrong tries, and then the right one.
~ ans 138: The last line is the sign-in that worked. Count only the failures.
~ prog grep
## way > A second key
Martin's case is different. There is no guess before it. Only one line, in the middle of the night, from outside. It differs from the other lines in one word. Good logs write **how** somebody came in, not only that he did.
? `grep 'user=martin' /var/log/gatehouse/app.log`
? Compare the end of the lines.
? All others say `way=password`. This one says `way=support`.
~ ans password: That is the normal way. Look at the line of 17 November, 02:31.
~ prog grep
## door > A second key
Somebody wanted to help. With one password for all accounts, the support can look at any page of any user. But everybody who has ever seen the code has this key, too: old colleagues, the agency, whoever finds the repository. This is called a **hard-coded password**, or a back door.
? `grep -n -B1 support app.py`
? Look at the line with `if password ==`.
? It is **anchor-support-2019**. For seven years, nobody has changed it.
~ ans support: This is the word in the log. Which password leads there?
~ prog grep
## copy > The end of a session
You sign out, and the page is gone. But is the **session** gone? Flask puts the whole session into the cookie, signed by the server. Nobody can change it. But a copy stays correct, and the server has no list on which it could cross it out.
? `curl -s -c jar.txt -d 'user=paige&password=Anchor-Tide-9' https://gatehouse.harbourline.lab/login`, then `cp jar.txt copy.txt`
? `curl -s -b jar.txt -c jar.txt -X POST https://gatehouse.harbourline.lab/logout`
? `curl -i -b copy.txt https://gatehouse.harbourline.lab/me` still answers with 200 and her name.
! curl -s -o /dev/null -c jar.txt -d 'user=paige&password=Anchor-Tide-9' https://gatehouse.harbourline.lab/login
! cp jar.txt copy.txt
! curl -s -o /dev/null -b jar.txt -c jar.txt -X POST https://gatehouse.harbourline.lab/logout
! curl -i -b copy.txt https://gatehouse.harbourline.lab/me
~ if sentLike(/GET \S+\/me 401/) && !ghostLike(/^GET \S+\/me 200/): You asked with the jar after the sign-out. Ask with the copy that you made before it: `-b copy.txt`.
~ if sentLike(/GET \S+\/logout 405/): The sign-out is a POST: add `-X POST`.
~ prog curl
# Close the door
## same > What the door tells strangers
The visitor needs one sentence: name or password is wrong. An honest person knows what he has typed. For you the difference is still interesting, so it goes into the log, where the stranger cannot read it.
? Make one check out of two: get the user with `users.get(name)`. If there is none, **or** the password is wrong, log it and show the same text.
? `if user is None or not check_password_hash(user["password"], password):`
? In the log, write the name with `%r`. Then strange signs in it cannot make a second line.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -40,4 +40,3 @@
!      password = request.form.get("password", "")
! -    if name not in users:
! -        return render_template("login.html", error=f"There is no user called {name}."), 401
! +    user = users.get(name)
!      way = "password"
! @@ -45,5 +44,5 @@
!          way = "support"
! -    elif not check_password_hash(users[name]["password"], password):
! -        log.warning("login failed user=%s ip=%s", name, request.remote_addr)
! -        return render_template("login.html", error="The password is wrong."), 401
! +    elif user is None or not check_password_hash(user["password"], password):
! +        log.warning("login failed user=%r ip=%s", name, request.remote_addr)
! +        return render_template("login.html", error="Name or password is wrong."), 401
!      session.clear()
! EOF
! sudo systemctl restart gatehouse
~ if srcLike(gatehouse, app.py, /There is no user/): The old sentence is still in the program.
~ if srcLike(gatehouse, app.py, /or password is wrong/i) && open(gatehouse, F1): `retest gatehouse F1` says what is still different. Perhaps the status, or the log line for unknown names.
## limit > Guessing without an end
Remember the time of each failure for each name. If there are 5 in the last 15 minutes, refuse, **before** you look at the password. After 15 minutes the old failures do not count any more, and the door opens by itself. A lock without an end would let any stranger lock Mary out.
? A dictionary `failures = {}` with lists of times. In `login()`, first: `recent = [t for t in failures.get(name, []) if t > time.time() - 900]`
? `if len(recent) >= 5: return render_template("login.html", error="Too many tries. Please wait 15 minutes."), 429`
? After a wrong password: `failures[name] = recent + [time.time()]`. After a right one: `failures.pop(name, None)`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -20,2 +20,3 @@
!  
! +failures = {}  # name -> times of the wrong tries
!  USERS = Path(__file__).parent / "data" / "users.json"
! @@ -41,2 +42,6 @@
!      user = users.get(name)
! +    recent = [t for t in failures.get(name, []) if t > time.time() - 900]
! +    if len(recent) >= 5:
! +        log.warning("login blocked user=%r ip=%s", name, request.remote_addr)
! +        return render_template("login.html", error="Too many tries. Please wait 15 minutes."), 429
!      way = "password"
! @@ -45,4 +50,6 @@
!      elif user is None or not check_password_hash(user["password"], password):
! +        failures[name] = recent + [time.time()]
!          log.warning("login failed user=%r ip=%s", name, request.remote_addr)
!          return render_template("login.html", error="Name or password is wrong."), 401
! +    failures.pop(name, None)
!      session.clear()
! EOF
! sudo systemctl restart gatehouse
~ if srcLike(gatehouse, app.py, /session\[["'](tries|failures|count)/): The session belongs to the visitor. He throws the cookie away and begins at zero. Count on the server, for each name.
~ if srcLike(gatehouse, app.py, /failures/) && open(gatehouse, F2): `retest gatehouse F2` names the case. Often the limit stands after the check of the password. It must come before.
~ if srcLike(gatehouse, app.py, /time\.sleep/): To wait a little helps a bit, but it also keeps your server busy. Count, and refuse.
## feel > Guessing without an end
Try it like the visitor of that night. After a few tries the server does not even look at the password any more. He had 137 tries in a little more than two minutes. Now he has 5 in 15 minutes, and that makes 480 in a day.
? Send the same wrong request several times.
? `for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -d "user=lily&password=guess$i" https://gatehouse.harbourline.lab/login; done`
? The last line says `429`, Too Many Requests.
! for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w '%{http_code}\n' -d "user=lily&password=guess$i" https://gatehouse.harbourline.lab/login; done
~ if sinceLike(limit, / POST \S+\/login 401/): 401 means that the server has still looked at the password. Go on, until it says 429.
~ prog curl
## strong > Rules for new passwords
Rules like "one capital letter and one digit" lead to `Password1`. Two things really help: length, and a list of passwords that everybody uses. The list of this lab is short. Real ones hold many thousands, and some services check against passwords that have leaked.
? Read the list once: `COMMON = set((Path(__file__).parent / "data" / "common-passwords.txt").read_text().split("\n"))`
? In `password()`: `if len(new) < 15 or new.lower() in COMMON:` and a friendly text that says what is expected.
? `new.lower()` catches `PasswordPassword`, too. Allow spaces and all signs.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -23,2 +23,3 @@
!  users = json.loads(USERS.read_text())
! +COMMON = set((USERS.parent / "common-passwords.txt").read_text().split("\n"))
!  
! @@ -86,4 +87,6 @@
!      new = request.form.get("new", "")
! -    if len(new) < 4:
! -        return render_template("home.html", user=users[current_user()], error="Take 4 signs or more."), 400
! +    if len(new) < 15:
! +        return render_template("home.html", user=users[current_user()], error="Take 15 signs or more. Three or four words are easy to remember."), 400
! +    if new.lower() in COMMON:
! +        return render_template("home.html", user=users[current_user()], error="Too many people use this password. Take another one."), 400
!      users[current_user()]["password"] = generate_password_hash(new)
! EOF
! sudo systemctl restart gatehouse
~ if srcLike(gatehouse, app.py, /isdigit|isupper|re\.(search|match)\(r?["'][^"']*A-Z/): No rules about capital letters and digits. They make passwords harder for people, and not for machines.
~ if srcLike(gatehouse, app.py, /len\(new\) < 15/) && open(gatehouse, F3): The length is right. Now compare `new.lower()` with the list, and split the list at the line ends.
## key > A second key
Out with it. A program must not know any password of its own. If the support has to see a page of a user, there are clean ways: a role with a right of its own, with a name in the log, and with the knowledge of the user.
? Delete the lines `if password == "anchor-support-2019":` and `way = "support"`.
? The `elif` below becomes an `if`.
? The log line can stay. `way` is always `password` now.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -48,5 +48,3 @@
!      way = "password"
! -    if password == "anchor-support-2019":  # so that the support can help people
! -        way = "support"
! -    elif user is None or not check_password_hash(user["password"], password):
! +    if user is None or not check_password_hash(user["password"], password):
!          failures[name] = recent + [time.time()]
! EOF
! sudo systemctl restart gatehouse
~ if srcLike(gatehouse, app.py, /password == /) && open(gatehouse, F4): A new password in the same place is a new second key. Everybody who reads the code has it. Take the whole block out. For the support, make an account with a name.
~ if srcLike(gatehouse, app.py, /compare_digest\(/) && open(gatehouse, F4): The comparison is better, the key is the same. Take the whole block out.
~ if srcLike(gatehouse, app.py, /#[^\n]*anchor-support/): As a comment, the password can still be read. Delete the line.
~ if srcLike(gatehouse, settings.py, /anchor-support/): In the settings it is the same key in another pocket. It has to go.
## end > The end of a session
Keep a list on the server. At the sign-in, a random number goes into the cookie **and** into the list. A session counts only if its number is in the list. The sign-out takes the number out. Then it does not matter who has a copy of the cookie.
? `import secrets`, and a set `open_sessions = set()`.
? At the sign-in: `session["sid"] = secrets.token_urlsafe(24)`, then `open_sessions.add(session["sid"])`. At the sign-out, before `session.clear()`: `open_sessions.discard(session.get("sid"))`.
? In `current_user()`: `return session.get("user") if session.get("sid") in open_sessions else None`
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -3,2 +3,3 @@
!  import logging
! +import secrets
!  import time
! @@ -26,4 +27,9 @@
!  
! +open_sessions = set()
! +
! +
!  def current_user():
!      """The name of the person who is signed in, or None."""
! +    if session.get("sid") not in open_sessions:
! +        return None
!      return session.get("user")
! @@ -55,2 +61,4 @@
!      session["user"] = name
! +    session["sid"] = secrets.token_urlsafe(24)
! +    open_sessions.add(session["sid"])
!      log.info("login user=%s ip=%s way=%s", name, request.remote_addr, way)
! @@ -61,2 +69,3 @@
!  def logout():
! +    open_sessions.discard(session.get("sid"))
!      session.clear()
! EOF
! sudo systemctl restart gatehouse
~ if srcLike(gatehouse, app.py, /delete_cookie/): This deletes the cookie in one browser. The copy of a thief is somewhere else.
~ if srcLike(gatehouse, app.py, /open_sessions/) && open(gatehouse, F5): Three places belong together: `add` at the sign-in, the question in `current_user()`, and `discard` at the sign-out, before `session.clear()`.
~ if srcLike(gatehouse, app.py, /(discard|remove|pop)\([^)]*["']user["']/): If you delete by the name of the user, all his devices are signed out. Take a number for each session.
# Prove it
## again > The end of a session
The same four steps as before. The copy is still a correct cookie with a correct signature. But the server looks into its list, finds nothing, and says no.
? Sign in with `-c jar.txt`, `cp jar.txt copy.txt`, then the POST to `/logout` with `-b jar.txt`.
? Then `curl -i -b copy.txt https://gatehouse.harbourline.lab/me`.
? The answer is `401`. If the sign-in says 429, you have guessed too often for this name. Take `paige`.
! curl -s -o /dev/null -c jar.txt -d 'user=paige&password=Anchor-Tide-9' https://gatehouse.harbourline.lab/login
! cp jar.txt copy.txt
! curl -s -o /dev/null -b jar.txt -c jar.txt -X POST https://gatehouse.harbourline.lab/logout
! curl -i -b copy.txt https://gatehouse.harbourline.lab/me
~ prog curl
## retest > Prove it
Look at the good cases in the list, too. Two typing errors are forgiven. Martin can work while somebody guesses at Mary's door. A second device stays signed in. Security that people do not notice is the best one.
? Type `retest`.
? For one finding: `retest gatehouse F2`.
! retest
~ if retested(gatehouse) && open(gatehouse, F2): F2 fails. Look at the limit in `login()`.
~ if retested(gatehouse) && open(gatehouse, F3): F3 fails. Look at `password()`.
~ if retested(gatehouse) && open(gatehouse, F5): F5 fails. Look at `current_user()` and `logout()`.
