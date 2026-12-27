# Case file: the borrowed session

Lily signed out at five. At half past nine she was in the portal again, but it was not Lily. No password was used, and nothing was broken. Follow the session through the log, the evidence and the proxy, stop it, repair the portal and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/14-the-borrowed-session) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What the log knows

### 1. `new-address` in `/var/log/bridge/app.log` means: a session goes on at another address. At what time did this happen to **Lily**?

Begin with the alarm. The portal writes a line each time a session goes on at another address. There are two such lines. One of them is harmless. Take the one of Lily.

- `grep new-address /var/log/bridge/app.log`
- The second word of a line is the time.

**Answer:** `21:37:12`

### 2. Which address went on with her session?

The line shows two addresses. One is the computer in the office, where the session was born. The other one is new.

- `was=` is the old address, `ip=` the new one.
- The old one begins with `10.20.4.`

**Answer:** `203.0.113.140`

### 3. How often did this address **sign in**, with a name and a password?

Did somebody know her password? Then there must be a sign-in from this address, or at least a few wrong tries. Count them. Sometimes the most important finding is that something is not there.

- `grep 'event=login'` finds both kinds, `login` and `login-failed`.
- `grep 'event=login' /var/log/bridge/app.log | grep -c 203.0.113.140`

**Answer:** `0`

### 4. Lily did sign out. When? Look for `event=logout`

Lily is sure that she signed out. The log can confirm it. This is good for Lily, and bad for the portal: look at the times.

- `grep 'event=logout user=lily' /var/log/bridge/app.log`
- Take the line from 17 November.

**Answer:** `17:02:40`

### 5. What is the new email address that the stranger has written into her profile?

What did he do inside? He was there for only a few minutes, but he knew what he wanted. The first change is the dangerous one. All mails about a new password go to the new address.

- `grep 203.0.113.140 /var/log/bridge/app.log`
- Look at the line with `event=email-changed`, field `to`.

**Answer:** `lily@mail-harbour.example`

## How it got outside

### 6. So he used a session that should have been over. But how did he get the id? Read `~/evidence/mail.txt`. To which **domain** did Lily send a file?

The log holds only a hash of the session id. So he cannot have it from there. Paige has given you two files. Begin with the mail.

- `cat ~/evidence/mail.txt`
- Look at the line `To:`.

**Answer:** `fix-it-fast.example`

### 7. Look into the file `~/evidence/lily-problem.har`. It holds all requests of her browser. Which header gives her session away?

A HAR file is a complete recording of a browser. Lily only wanted to show a page that looked strange. She did not know what else is in there. It is a text file, so you can look.

- `less ~/evidence/lily-problem.har`. Leave it with `q`.
- Look for `bridge_sid`. `grep -B1 bridge_sid ~/evidence/lily-problem.har` also shows the line above it.

**Answer:** `Cookie`

### 8. Prove that this is enough: ask the portal for `/me`, with the session from the file. It still works, a day after her sign-out

A suspicion becomes a fact when you can repeat it. Do what the stranger did, with the file as your only tool. You are allowed to, for this case. Then you also know that the danger is not over.

```
curl -s -b "$(grep -o 'bridge_sid=[0-9a-f]*' ~/evidence/lily-problem.har | head -1)" https://bridge.harbourline.lab/me
```

## Stop and repair

### 9. Stop it now: end **all** sessions of Lily on the server

Do not repair first. The stranger could come back in this minute. The sessions lie on the server as files, so you can end them at once. Lily has two: the stolen one, and the one from this morning.

```
sudo rm $(sudo grep -l lily /var/lib/bridge/sessions/*)
```

### 10. Now the portal itself. Connect Tidebrowser with **Sluice**, sign in as mary, and look at the answer to `POST /login` in the `History`. Which protection of the cookie is missing?

Now look at the portal with the eyes of a tester. The proxy shows you each message exactly as it was sent. You look for the line in which the session is born.

- Open Sluice, and press `Connect Tidebrowser`. Then sign in as mary in Tidebrowser.
- `History` in Sluice: click `POST /login`, and read the answer. The line begins with `set-cookie`.

**Answer:** `SameSite`

### 11. Repair `/srv/bridge/settings.py`: the sign-out deletes the session, the cookie gets `SameSite`, 30 minutes without a click and 8 hours in total are the limits. Restart the service

Four lines in one file. You know each of them from the labs before. The first one is the real cause of this case. The others make the next case smaller.

```
sudo sed -i 's/^SESSION_DELETE_AT_LOGOUT.*/SESSION_DELETE_AT_LOGOUT = True/; s/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "Lax"/' /srv/bridge/settings.py
sudo sed -i 's/^SESSION_IDLE_SECONDS.*/SESSION_IDLE_SECONDS = 1800/; s/^SESSION_MAX_SECONDS.*/SESSION_MAX_SECONDS = 28800/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 12. Test it like the stranger: sign in as mary with curl, copy the cookie jar, sign out, and use the copy. The portal must answer with 401

Play the whole case once more, in one minute, with the account of Mary. The copy of the jar is the HAR file. After the sign-out, it must be worthless.

```
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
cp jar.txt copy.txt
C=$(curl -s -b jar.txt https://bridge.harbourline.lab/ | grep -o 'value="[0-9a-f]*"' | cut -d'"' -f2)
curl -s -b jar.txt -d "csrf_token=$C" https://bridge.harbourline.lab/logout
curl -s -b copy.txt https://bridge.harbourline.lab/me
```

## The end of the case

### 13. The file is evidence, but it must not hold a session. Replace the value of `bridge_sid` in the file with `REMOVED`, in all places

The session is dead, so the value cannot do any harm. But make it a habit. Files like this one are copied into tickets, chats and backups, and the next one may hold a living session.

```
sed -i 's/bridge_sid=[0-9a-f]*/bridge_sid=REMOVED/g' ~/evidence/lily-problem.har
grep bridge_sid ~/evidence/lily-problem.har
```

### 14. Fill in the **Incident Report**

Without a report, your work is lost tomorrow. Open the app Incident Report. Every answer is in the log or in the evidence. If a field turns red, it tells you where to look again.

- Way in: the id of a session that was still alive, from the recording for the support.
- Setting: the sign-out did not end the session.
- Changed: the email address and a holiday.
- Next: check her email address, and get a new password.
