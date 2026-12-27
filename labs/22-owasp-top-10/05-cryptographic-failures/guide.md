# How the secrets are kept
## which > Passwords that are easy to guess
Begin with the most valuable file. The passwords are not there in plain text, and that looks safe. But the form tells you a lot: 32 signs of hex are 128 bits, and one old function makes exactly that.
? `cat data/users.json`, or `jq '.mary' data/users.json`.
? Search in the program: `grep -n hashlib app.py`.
? It is **MD5**.
~ ans sha1: SHA-1 has 40 signs. Look at `make_hash()`.
~ ans sha256: SHA-256 has 64 signs. Look at `make_hash()`.
~ prog grep
## twin > Passwords that are easy to guess
The same input gives the same hash, always. So whoever reads this file sees at once which people have the same password, before a single guess. A **salt**, some random signs for each user, would hide it.
? Compare the lines `password` in `data/users.json`.
? `jq -r '.[] | .password + " " + .name' data/users.json | sort` puts equal ones next to each other.
? It is **owen**.
~ ans mary: Compare again, sign by sign. Sorting the lines helps.
~ prog jq
## guess > Passwords that are easy to guess
Nobody calculates a hash backwards. You try words forwards, and compare. This little tool does it with our own file and 56 words. A real list has billions of words, and a graphics card tries billions of MD5 values per second.
? `python3 -m tools.guess`
? It needs less than a second for everything.
? The password of lily is **sunshine1**.
~ ans harbour2026: This one belongs to two others. Look at the line of `lily`.
~ cmd /python3 tools\/guess\.py/: Started like this, Python does not find `app.py`. Use `python3 -m tools.guess`, in the folder `~/crewroom`.
~ prog python3
## trace > A code that can be calculated
Martin has a strong password, and nobody found it in the list. Still, somebody has set a new one for him. The normal way is slow: ask for a code, open the mailbox, copy the code. One visitor on 17 November was much too fast for that.
? `grep reset /var/log/nginx/crewroom.access.log`
? Compare the seconds. One visitor needed two minutes, another one two seconds.
? It was **203.0.113.60**. After that, he read the list of the whole crew.
~ ans 192.0.2.77: This visitor needed more than two minutes, like a person who opens a mail.
~ prog grep
## seed > A code that can be calculated
The module `random` is made for games. It begins with a number, the seed, and everything after it is arithmetic. The same seed gives the same "random" numbers on every computer in the world. So the question is only: can a stranger know the seed?
? `grep -n -A3 'def make_code' app.py`
? Look at the brackets of `random.seed(...)`.
? It is the **time**, in whole minutes. The stranger has a clock, too.
~ ans random: That is the name of the module. What stands in the brackets after `seed`?
~ ans 60: This only makes minutes from seconds. What is divided by 60?
~ ans 1000000: This is how many codes exist. Look at the line above.
## predict > A code that can be calculated
Now do what the stranger did, with our own test server. You never open the mailbox. You run the same three lines at the same minute. This is why a random number for security must come from another source.
? `curl -d user=martin https://crewroom.harbourline.lab/reset`
? `C=$(python3 -c "from app import make_code; print(make_code())")`
? `curl -i -d "user=martin&code=$C&new=Grey-Heron-8" https://crewroom.harbourline.lab/reset/confirm`. The status 302 means: it worked.
! curl -s -o /dev/null -d user=martin https://crewroom.harbourline.lab/reset
! C=$(python3 -c "from app import make_code; print(make_code())")
! curl -i -d "user=martin&code=$C&new=Grey-Heron-8" https://crewroom.harbourline.lab/reset/confirm
~ if sentLike(/reset\/confirm 403/): The code was wrong. Perhaps a new minute has begun. Ask for a new code, and calculate again at once.
~ if sentLike(/reset\/confirm 400/): The code was right, but the new password needs 8 signs or more.
~ prog curl
## http > Everything over https
Between the browser and the server lie other people's networks: a café, a hotel, a provider. Without TLS, each of them can read the password. The site has a certificate, but nobody is forced to use it. One old link with `http://` is enough.
? `curl -i http://crewroom.harbourline.lab/login`
? The status is 200, and the form is there. Whoever fills it in sends his password in plain text.
! curl -i http://crewroom.harbourline.lab/login
~ if sentLike(/ GET https:\/\/crewroom\S*login 200/) && !sentLike(/ GET http:\/\/crewroom\S*login/): This was with https. Take the `s` away.
~ prog curl
# Repair
## slow > A slow hash with salt
Werkzeug, a part of Flask, has both functions ready. `generate_password_hash` uses scrypt, takes a new salt each time, and writes method, salt and hash into one text. The hard part is the old data: you cannot turn MD5 into scrypt, because you do not know the passwords. But at each sign-in, the user brings his password. That is the moment.
? Import them: `from werkzeug.security import check_password_hash, generate_password_hash`. `make_hash` returns `generate_password_hash(password)`.
? `is_right`: if the stored text has 32 signs and no `$`, compare the MD5, otherwise return `check_password_hash(stored, password)`.
? In `login()`, after the check: if the old text has no `$`, set `users[name]["password"] = make_hash(password)` and `save("users.json", users)`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -9,2 +9,3 @@
!  from werkzeug.middleware.proxy_fix import ProxyFix
! +from werkzeug.security import check_password_hash, generate_password_hash
!  
! @@ -27,3 +28,7 @@
!  def make_hash(password):
! -    return hashlib.md5(password.encode()).hexdigest()
! +    return generate_password_hash(password)  # scrypt, with a new salt each time
! +
! +
! +def is_old(stored):
! +    return "$" not in stored  # MD5, from the time before
!  
! @@ -31,3 +36,5 @@
!  def is_right(stored, password):
! -    return stored == hashlib.md5(password.encode()).hexdigest()
! +    if is_old(stored):
! +        return stored == hashlib.md5(password.encode()).hexdigest()
! +    return check_password_hash(stored, password)
!  
! @@ -43,2 +50,5 @@
!          return render_template("login.html", error="Name or password is wrong."), 401
! +    if is_old(users[name]["password"]):  # now we know the password: store it well
! +        users[name]["password"] = make_hash(password)
! +        save("users.json", users)
!      session.clear()
! EOF
! sudo systemctl restart crewroom
~ if srcLike(crewroom, app.py, /def make_hash[^@]*sha(1|256|512)\(/): Another fast hash does not help. Take `generate_password_hash`.
~ if srcLike(crewroom, app.py, /generate_password_hash\(/) && open(crewroom, F1): `retest crewroom F1` names the case that fails. Often it is the line in `login()` that replaces the old hash.
~ if srcLike(crewroom, app.py, /generate_password_hash\(password\)\s*==/): Each call takes a new salt, so two results are never equal. Compare with `check_password_hash(stored, password)`.
## moved > A slow hash with salt
See the change with your own eyes. The text now holds everything that is needed to check it: the method with its costs, the salt, and the hash. The others keep their old line until they come back. For them you would set a date, and send a reset.
? Sign in as `mary` in Tidebrowser, or with curl.
? `jq -r '.mary.password' data/users.json`
? It begins with `scrypt:32768:8:1$`.
! curl -s -o /dev/null -d 'user=mary&password=Lantern-Quay-7' https://crewroom.harbourline.lab/login
! jq -r '.mary.password' data/users.json
~ if sinceLike(slow, /POST \S+\/login 401/): The password was not right. It is `Lantern-Quay-7`.
~ prog curl
## code > Real randomness
The operating system collects noise from the hardware. The module `secrets` takes its bytes from there. `token_urlsafe(32)` gives 43 signs that can stand in an address. There are more of them than anybody can try, and no clock helps.
? `import secrets` at the top.
? `make_code()` needs only one line: `return secrets.token_urlsafe(32)`
? Then restart the service.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -3,3 +3,3 @@
!  import json
! -import random
! +import secrets
!  import time
! @@ -73,4 +73,3 @@
!  def make_code():
! -    random.seed(int(time.time()) // 60)  # a new code every minute
! -    return f"{random.randrange(1000000):06}"
! +    return secrets.token_urlsafe(32)
!  
! EOF
! sudo systemctl restart crewroom
~ if srcLike(crewroom, app.py, /def make_code[^@]*\btime/) && open(crewroom, F2): A hash of the clock looks random, but anybody can calculate it: he tries all seconds of the last minute. Take `secrets.token_urlsafe(32)`.
~ if srcLike(crewroom, app.py, /random\.(choice|choices|randrange|randint|random|sample)/) && open(crewroom, F2): Without `seed`, the module `random` still calculates its numbers from the ones before. It is made for games. The module `secrets` takes them from the system.
~ if srcLike(crewroom, app.py, /secrets\.(randbelow|token_hex\([1-9]\))/): Good source, but too short. With 20 signs or more, nobody can try them all.
~ if srcLike(crewroom, app.py, /random\.SystemRandom/): This takes its bytes from the system, too. But the code must be longer.
~ if srcLike(crewroom, app.py, /def make_code[^@]*uuid/): A UUID is made to be unique, not to be secret. Take `secrets.token_urlsafe(32)`.
## tls > Everything over https
Three steps belong together. The redirect catches old links. HSTS makes the browser use https by itself from then on, before the first byte leaves the computer. `Secure` keeps the cookie off unencrypted connections.
? A function with `@app.before_request`: `if not request.is_secure: return redirect(request.url.replace("http://", "https://", 1), 301)`
? A function with `@app.after_request` gets the answer, sets `response.headers["Strict-Transport-Security"] = "max-age=31536000"`, and returns it.
? In `settings.py`: `SESSION_COOKIE_SECURE = True`. Then restart.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -26,2 +26,14 @@
!  
! +@app.before_request
! +def only_https():
! +    if not request.is_secure:
! +        return redirect(request.url.replace("http://", "https://", 1), 301)
! +
! +
! +@app.after_request
! +def remember_https(response):
! +    response.headers["Strict-Transport-Security"] = "max-age=31536000"
! +    return response
! +
! +
!  # ----- passwords -----
! EOF
! sed -i 's/^SESSION_COOKIE_SECURE.*/SESSION_COOKIE_SECURE = True/' settings.py
! sudo systemctl restart crewroom
~ if srcLike(crewroom, app.py, /Strict-Transport-Security/) && !srcLike(crewroom, app.py, /return response|return r\b|return answer/): The function with `after_request` must return the answer at its end.
~ if srcLike(crewroom, app.py, /is_secure/) && open(crewroom, F3): `retest crewroom F3` says which of the three steps is missing.
## less > Data that you do not have
The best protection for a secret is not to send it, and often not to have it. The planner needs three fields. The rest was only there because `return load("users.json")` was so short. Choose what goes out, field by field. Then a new field never slips through.
? Build a new dictionary: `{n: {"name": u["name"], "ship": u["ship"], "duty": u["duty"]} for n, u in load("users.json").items()}`
? `answer = jsonify(...)`, then `answer.headers["Cache-Control"] = "no-store"`, then `return answer`. Import `jsonify` from flask.
? A shorter way: `return {...}, 200, {"Cache-Control": "no-store"}`
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -135,2 +135,4 @@
!          abort(401)
! -    return load("users.json")
! +    fields = ("name", "ship", "duty")
! +    people = {n: {f: u[f] for f in fields} for n, u in load("users.json").items()}
! +    return people, 200, {"Cache-Control": "no-store"}
! EOF
! sudo systemctl restart crewroom
~ if srcLike(crewroom, app.py, /(pop|del)[^\n]*password/): This works today. When somebody adds a field tomorrow, it goes out by itself. Name the fields that may go, not the ones that may not.
~ if srcLike(crewroom, app.py, /no-store/) && open(crewroom, F4): `retest crewroom F4` says what still stands in the answer.
## retest > Data that you do not have
Four repairs, four kinds of failure: too fast, too easy to calculate, without a cover, and too much of it. Look at the clean cases as well: everybody can still sign in, and the planner has its data.
? Type `retest`.
? For one finding: `retest crewroom F2`.
! retest
~ if retested(crewroom) && open(crewroom, F1): F1 fails. Look at `make_hash`, `is_right` and `login`.
~ if retested(crewroom) && open(crewroom, F2): F2 fails. Look at `make_code`.
~ if retested(crewroom) && open(crewroom, F3): F3 fails. Look at the redirect, HSTS and the cookie.
