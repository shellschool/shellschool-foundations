# A09: Security logging and alerting

Lily's wages went to a foreign account, and the log of the portal knows nothing about it. But it knows her password. Write down what matters, keep out what must not be there, and build an alarm that rings at the right time.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/10-logging-and-alerting) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What the log knows

### 1. The bank account was changed on the page `/bank`. How many lines in `/var/log/wages/app.log` contain the word `bank`?

The first question after every incident is: what happened, and when? The answer should stand in the log of the application. It alone knows who was signed in, and what he did. Look what this one has to say about the most important change of the month.

- `less /var/log/wages/app.log` shows what there is: only sign-ins, and one call for help.
- `grep -c bank /var/log/wages/app.log` counts the lines.

**Answer:** `0`

### 2. The log of nginx knows a little more. Which address sent a `POST` to `/bank`, in `/var/log/nginx/wages.access.log`?

nginx writes one line for each request, whatever the application does. So you get an address and a time. But the web server does not know whose account it was, and from which old value to which new one. You are lucky that only one person was there at this time.

- `grep 'POST /bank' /var/log/nginx/wages.access.log`
- The first field of the line is the address.

**Answer:** `203.0.113.50`

### 3. How many wrong sign-ins (`401`) did the same address have before? Our own log is silent about them

Now go back in time with this address. Before the door opened, it knocked many times. Each knock was a line with `401`. If the application had counted them and called somebody, the wages would have arrived.

- `grep '^203.0.113.50 ' /var/log/nginx/wages.access.log | less`
- Add `| grep -c '" 401 '`.

**Answer:** `64`

### 4. What the log does have is worse. Read the line of `martin`. What is his password?

Somebody wanted to be careful, and wrote the whole form into the log. Now the passwords of all people stand in a file that administrators, backups and log servers read. Nobody has to crack a hash. This happens to large companies, too.

- `grep martin /var/log/wages/app.log`
- Look at the end of the line, behind `form=`.

**Answer:** `grey-heron-8`

### 5. On the sign-in page, people can leave their name to be called back. Leave a name with a **line end** in it (`%0a` in curl), so that the log gets a second line, one that claims a `login` of `mary`

The program writes the name as it comes. If the name contains a line end, one event becomes two lines, and the second line is written by the visitor. He can blame Mary, or confuse the person who reads the log. This is called **log injection**.

```
curl -s -o /dev/null -d 'name=Jason%0a2026-11-18T09:00:00Z login user=mary ip=10.20.4.51' https://wages.harbourline.lab/help
tail -3 /var/log/wages/app.log
```

## Write it down well

### 6. Repair 1: `note()` writes each event as **one line of JSON**, with the fields of `LOGGING.md`

JSON solves two problems at once. Every program can read the fields without guessing. And a line end in a text becomes `\n`, two harmless signs, so one event stays one line. Nobody has to think of it in each place: `note()` is the only door to the log.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -21,5 +21,4 @@
     now = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
-    text = " ".join(f"{name}={value}" for name, value in fields.items())
     with open(LOG, "a") as file:
-        file.write(f"{now} {event} {text}\n")
+        file.write(json.dumps({"time": now, "event": event, **fields}) + "\n")
 
EOF
sudo systemctl restart wages
```

### 7. Repair 2: no password goes into the log any more, no matter whether it was right or wrong

Choose the fields that go into the log, one by one. `form=request.form.to_dict()` takes everything, and with it every secret that somebody types. It is the same mistake as in the lab before, only at another door.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -41,3 +41,3 @@
     session["user"] = name
-    note("login", user=name, ip=request.remote_addr, form=request.form.to_dict())
+    note("login", user=name, ip=request.remote_addr)
     return redirect(url_for("home"))
EOF
sudo systemctl restart wages
```

### 8. The old lines still hold the passwords. Take them out of `/var/log/wages/app.log`, and keep the rest of the lines

The repair works for tomorrow. Yesterday is still in the file, and in every backup of it. Take the passwords out of the old lines, and keep the rest: you need these lines for the police and for Lily's money. After this, all four people need new passwords.

```
sed -i "s/ form=.*//" /var/log/wages/app.log
head -3 /var/log/wages/app.log
```

### 9. Repair 3: write down the three events that are missing: `login-failed`, `denied` and `bank-changed`

`LOGGING.md` names the events. Three of them are missing in the program. Write each one at the place where the decision falls: right before the answer goes out. For the bank account, the number itself does not belong into the log. That it was changed, by whom and from where, is enough.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -38,2 +38,3 @@
     if name not in users or not check_password_hash(users[name]["password"], password):
+        note("login-failed", user=name, ip=request.remote_addr)
         return render_template("login.html", error="Name or password is wrong."), 401
@@ -72,2 +73,3 @@
     USERS.write_text(json.dumps(users, indent=2) + "\n")
+    note("bank-changed", user=session["user"], ip=request.remote_addr)
     return redirect(url_for("home"))
@@ -81,2 +83,3 @@
     if users[session["user"]]["role"] != "office":
+        note("denied", user=session["user"], ip=request.remote_addr, path=request.path)
         abort(403)
EOF
sudo systemctl restart wages
```

## The alarm

### 10. Repair 4: fill `check()` in `tools/alert.py` with the two rules of `LOGGING.md`. `retest wages F4` tests it

A log that nobody reads is a diary. Rule 1 counts the failures of each address in the last five minutes. Rule 2 needs no counting. The function gets a list of events, and gives back a list of texts, so it can be tested without waiting for an attacker.

```
patch -p0 <<'EOF'
--- tools/alert.py
+++ tools/alert.py
@@ -17,2 +17,12 @@
     alerts = []
+    times = {}  # address -> times of its failures in the last 5 minutes
+    for event in events:
+        ip = event["ip"]
+        if event["event"] == "login-failed":
+            recent = [t for t in times.get(ip, []) if t > when(event) - 300] + [when(event)]
+            times[ip] = recent
+            if len(recent) == 10:
+                alerts.append(f"{event['time']} 10 failed sign-ins in 5 minutes from {ip}")
+        if event["event"] == "bank-changed" and not ip.startswith("10.20.4."):
+            alerts.append(f"{event['time']} new bank account for {event['user']} from {ip}")
     return alerts
EOF
retest wages F4
```

### 11. Hear it ring: send 10 wrong sign-ins with curl, then start `python3 -m tools.alert`

Test an alarm like a smoke detector: make a little smoke. Ten wrong passwords, then the program that the timer would start. At work, the text would go to a phone or into a channel, to a person who knows what to do next.

```
for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null -d "user=martin&password=x$i" https://wages.harbourline.lab/login; done
python3 -m tools.alert
```

### 12. Run `retest`. All 19 cases must pass

Think of the night of 17 November once more. With your changes, the tenth try at 23:50:16 would have rung the bell, almost a minute before the door opened. And the new account would have rung it again. Lily's money would be where it belongs.

```
retest
```
