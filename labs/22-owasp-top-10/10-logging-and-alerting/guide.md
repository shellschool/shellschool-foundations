# What the log knows
## silent > What belongs into a log
The first question after every incident is: what happened, and when? The answer should stand in the log of the application. It alone knows who was signed in, and what he did. Look what this one has to say about the most important change of the month.
? `less /var/log/wages/app.log` shows what there is: only sign-ins, and one call for help.
? `grep -c bank /var/log/wages/app.log` counts the lines.
? The answer is **0**. The program has changed the account, and told nobody.
~ prog grep
## web > What belongs into a log
nginx writes one line for each request, whatever the application does. So you get an address and a time. But the web server does not know whose account it was, and from which old value to which new one. You are lucky that only one person was there at this time.
? `grep 'POST /bank' /var/log/nginx/wages.access.log`
? The first field of the line is the address.
? It was **203.0.113.50**, on 17 November at 23:51.
~ ans 10.20.4.58: That is Lily's own address. She has not changed anything.
~ prog grep
## tries > What belongs into a log
Now go back in time with this address. Before the door opened, it knocked many times. Each knock was a line with `401`. If the application had counted them and called somebody, the wages would have arrived.
? `grep '^203.0.113.50 ' /var/log/nginx/wages.access.log | less`
? Add `| grep -c '" 401 '`.
? There were **64** tries, one each second.
~ ans 65: One of the requests for `/login` worked, with 302. Count only the ones with 401.
~ prog grep
## secret > What must not be in a log
Somebody wanted to be careful, and wrote the whole form into the log. Now the passwords of all people stand in a file that administrators, backups and log servers read. Nobody has to crack a hash. This happens to large companies, too.
? `grep martin /var/log/wages/app.log`
? Look at the end of the line, behind `form=`.
? It is **Grey-Heron-8**.
~ ans martin: That is the name. The password stands behind it.
~ prog grep
## forge > Lines that nobody can forge
The program writes the name as it comes. If the name contains a line end, one event becomes two lines, and the second line is written by the visitor. He can blame Mary, or confuse the person who reads the log. This is called **log injection**.
? In an address or a form, `%0a` is a line end.
? The text behind it should look like a real line: `2026-11-18T09:00:00Z login user=mary ip=10.20.4.51`
? `curl -s -o /dev/null -d 'name=Jason%0a2026-11-18T09:00:00Z login user=mary ip=10.20.4.51' https://wages.harbourline.lab/help`, then `tail -3 /var/log/wages/app.log`
! curl -s -o /dev/null -d 'name=Jason%0a2026-11-18T09:00:00Z login user=mary ip=10.20.4.51' https://wages.harbourline.lab/help
! tail -3 /var/log/wages/app.log
~ if sentLike(/POST \S+\/help 200/) && !has(/var/log/wages/app.log, /\n[^\n]*login user=mary[^\n]*\n?$/): Look at the end of the log. Does your text begin a new line? In the data of curl, the line end is `%0a`.
~ prog curl
# Write it down well
## json > Lines that nobody can forge
JSON solves two problems at once. Every program can read the fields without guessing. And a line end in a text becomes `\n`, two harmless signs, so one event stays one line. Nobody has to think of it in each place: `note()` is the only door to the log.
? Build a dictionary: `{"time": now, "event": event, **fields}`. The two stars put the other fields in.
? `file.write(json.dumps({"time": now, "event": event, **fields}) + "\n")`
? The line with `text = ...` is not needed any more. Then restart the service.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -21,5 +21,4 @@
!      now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
! -    text = " ".join(f"{name}={value}" for name, value in fields.items())
!      with open(LOG, "a") as file:
! -        file.write(f"{now} {event} {text}\n")
! +        file.write(json.dumps({"time": now, "event": event, **fields}) + "\n")
!  
! EOF
! sudo systemctl restart wages
~ if srcLike(wages, app.py, /json\.dumps\([^\n]*indent/): With `indent`, one event becomes many lines. Leave it away.
~ if srcLike(wages, app.py, /\.replace\("\\n"/): This closes one hole. JSON closes it for all signs, and makes the log readable for programs.
~ if srcLike(wages, app.py, /json\.dumps/) && open(wages, F3): `retest wages F3` shows a line that is no JSON. Do not forget `+ "\n"` at the end.
## clean > What must not be in a log
Choose the fields that go into the log, one by one. `form=request.form.to_dict()` takes everything, and with it every secret that somebody types. It is the same mistake as in the lab before, only at another door.
? In `login()`, delete `form=request.form.to_dict()` from the call of `note`.
? `note("login", user=name, ip=request.remote_addr)`
? Restart, and test it with `retest wages F2`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -41,3 +41,3 @@
!      session["user"] = name
! -    note("login", user=name, ip=request.remote_addr, form=request.form.to_dict())
! +    note("login", user=name, ip=request.remote_addr)
!      return redirect(url_for("home"))
! EOF
! sudo systemctl restart wages
~ if srcLike(wages, app.py, /form=\{/): Without the password, this is right. But next year the form has a new field, and it goes into the log too. Name the fields that you want.
~ if srcLike(wages, app.py, /password=("\*+"|'\*+')/): This works, but the field says nothing. Leave it away.
~ if srcLike(wages, app.py, /note\([^\n]*password=/): No password in the log, not as a hash either. Leave the field away.
## old > What must not be in a log
The repair works for tomorrow. Yesterday is still in the file, and in every backup of it. Take the passwords out of the old lines, and keep the rest: you need these lines for the police and for Lily's money. After this, all four people need new passwords.
? The secret part begins with ` form=` and goes to the end of the line.
? `sed -i "s/ form=.*//" /var/log/wages/app.log`
? Look at the result with `head /var/log/wages/app.log`.
! sed -i "s/ form=.*//" /var/log/wages/app.log
! head -3 /var/log/wages/app.log
~ if !has(/var/log/wages/app.log, /user=lily ip=203/): Now the evidence is gone, too. You should only cut the lines, not delete them. Press Reset, or go on with more care the next time.
~ prog sed
## events > What belongs into a log
`LOGGING.md` names the events. Three of them are missing in the program. Write each one at the place where the decision falls: right before the answer goes out. For the bank account, the number itself does not belong into the log. That it was changed, by whom and from where, is enough.
? In `login()`, before the answer with 401: `note("login-failed", user=name, ip=request.remote_addr)`
? In `everybody()`, before `abort(403)`: `note("denied", user=session["user"], ip=request.remote_addr, path=request.path)`
? In `bank()`, after saving: `note("bank-changed", user=session["user"], ip=request.remote_addr)`
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -38,2 +38,3 @@
!      if name not in users or not check_password_hash(users[name]["password"], password):
! +        note("login-failed", user=name, ip=request.remote_addr)
!          return render_template("login.html", error="Name or password is wrong."), 401
! @@ -72,2 +73,3 @@
!      USERS.write_text(json.dumps(users, indent=2) + "\n")
! +    note("bank-changed", user=session["user"], ip=request.remote_addr)
!      return redirect(url_for("home"))
! @@ -81,2 +83,3 @@
!      if users[session["user"]]["role"] != "office":
! +        note("denied", user=session["user"], ip=request.remote_addr, path=request.path)
!          abort(403)
! EOF
! sudo systemctl restart wages
~ if srcLike(wages, app.py, /note\("bank-changed"[^\n]*bank/) && open(wages, F1): The whole number of the account does not belong into the log. Leave it away, or write only the last four signs.
~ if srcLike(wages, app.py, /note\("(login_failed|loginfailed|failed)/): The word must be exactly the one of `LOGGING.md`: `login-failed`. Programs look for it.
~ if srcLike(wages, app.py, /note\([^\n]*bank=request/): The number of the account does not belong into the log. Leave this field away.
~ if srcLike(wages, app.py, /login-failed/) && open(wages, F1): `retest wages F1` says which event is still missing.
# The alarm
## alarm > An alarm that people believe
A log that nobody reads is a diary. Rule 1 counts the failures of each address in the last five minutes. Rule 2 needs no counting. The function gets a list of events, and gives back a list of texts, so it can be tested without waiting for an attacker.
? Go through the events with `for event in events:`. For rule 2: `if event["event"] == "bank-changed" and not event["ip"].startswith("10.20.4."):` then `alerts.append(...)`.
? For rule 1, keep the times of the failures in a dictionary, for each address. Keep only the times of the last 300 seconds: `recent = [t for t in times.get(ip, []) if t > when(event) - 300] + [when(event)]`
? If `len(recent) == 10`, append a text with the address. With `==`, one attack gives one alert, not fifty.
! patch -p0 <<'EOF'
! --- tools/alert.py
! +++ tools/alert.py
! @@ -17,2 +17,12 @@
!      alerts = []
! +    times = {}  # address -> times of its failures in the last 5 minutes
! +    for event in events:
! +        ip = event["ip"]
! +        if event["event"] == "login-failed":
! +            recent = [t for t in times.get(ip, []) if t > when(event) - 300] + [when(event)]
! +            times[ip] = recent
! +            if len(recent) == 10:
! +                alerts.append(f"{event['time']} 10 failed sign-ins in 5 minutes from {ip}")
! +        if event["event"] == "bank-changed" and not ip.startswith("10.20.4."):
! +            alerts.append(f"{event['time']} new bank account for {event['user']} from {ip}")
!      return alerts
! EOF
! retest wages F4
~ if srcLike(wages, tools/alert.py, /alerts\.append/) && open(wages, F4): `retest wages F4` tells which case fails. Do you count for each address separately, and only the last 300 seconds?
~ cmd /python3 tools\/alert\.py/: Start it with `python3 -m tools.alert`, in the folder `~/wages`.
## ring > An alarm that people believe
Test an alarm like a smoke detector: make a little smoke. Ten wrong passwords, then the program that the timer would start. At work, the text would go to a phone or into a channel, to a person who knows what to do next.
? A loop: `for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null -d "user=martin&password=x$i" https://wages.harbourline.lab/login; done`
? Then `python3 -m tools.alert`
? It prints a line with `ALERT`, and writes it into `data/alerts.txt`.
! for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null -d "user=martin&password=x$i" https://wages.harbourline.lab/login; done
! python3 -m tools.alert
~ if sinceLike(alarm, /POST \S+\/login 401/): The tries are in the log. Now start the program: `python3 -m tools.alert`. It needs 10 of them.
~ prog python3
## retest > An alarm that people believe
Think of the night of 17 November once more. With your changes, the tenth try at 23:50:16 would have rung the bell, almost a minute before the door opened. And the new account would have rung it again. Lily's money would be where it belongs.
? Type `retest`.
? For one finding: `retest wages F1`.
! retest
~ if retested(wages) && open(wages, F1): F1 fails. Which event is missing?
~ if retested(wages) && open(wages, F2): F2 fails. Is there still a secret in the log?
~ if retested(wages) && open(wages, F4): F4 fails. Look at `check()` in `tools/alert.py`.
