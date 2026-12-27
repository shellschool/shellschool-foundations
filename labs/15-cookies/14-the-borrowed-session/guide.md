# What the log knows
## when > The picture of a stolen session
Begin with the alarm. The portal writes a line each time a session goes on at another address. There are two such lines. One of them is harmless. Take the one of Lily.
? `grep new-address /var/log/bridge/app.log`
? The second word of a line is the time.
? The line with `user=lily` is from **21:37:12**.
~ ans 16:44:30: That is Martin, with his phone, on the way home. Take the line of Lily.
~ ans 16:44: That is Martin, with his phone, on the way home. Take the line of Lily.
## from > The picture of a stolen session
The line shows two addresses. One is the computer in the office, where the session was born. The other one is new.
? `was=` is the old address, `ip=` the new one.
? The old one begins with `10.20.4.`
? The stranger has the address **203.0.113.140**.
~ ans 10.20.4.58: This is the computer of Lily in the office. The new address stands at `ip=`.
~ ans 192.0.2.61: This is the phone of Martin. Take the line of Lily.
## login > The picture of a stolen session
Did somebody know her password? Then there must be a sign-in from this address, or at least a few wrong tries. Count them. Sometimes the most important finding is that something is not there.
? `grep 'event=login'` finds both kinds, `login` and `login-failed`.
? `grep 'event=login' /var/log/bridge/app.log | grep -c 203.0.113.140`
? There are **0**. He has never typed a password.
~ ans 1: Look at the address in the line. Is it really 203.0.113.140?
~ ans 4: That is the number of all lines of Lily or of the address. Count only `event=login`.
## signout > The picture of a stolen session
Lily is sure that she signed out. The log can confirm it. This is good for Lily, and bad for the portal: look at the times.
? `grep 'event=logout user=lily' /var/log/bridge/app.log`
? Take the line from 17 November.
? She signed out at **17:02:40**. More than four hours later, the same session was used again.
~ ans 21:37:12: This is the stranger. Look for the line with `event=logout`.
~ cmd /grep logout/: Add the name, so that you see only her lines: `grep 'event=logout user=lily'`.
## changed > First stop, then repair
What did he do inside? He was there for only a few minutes, but he knew what he wanted. The first change is the dangerous one. All mails about a new password go to the new address.
? `grep 203.0.113.140 /var/log/bridge/app.log`
? Look at the line with `event=email-changed`, field `to`.
? It is **lily@mail-harbour.example**.
~ ans lily@harbourline.lab: This is her real address. What stands at `to=`?
# How it got outside
## mail > Where session ids escape
The log holds only a hash of the session id. So he cannot have it from there. Paige has given you two files. Begin with the mail.
? `cat ~/evidence/mail.txt`
? Look at the line `To:`.
? She sent a file to help@**fix-it-fast.example**, a company for support.
~ ans harbourline.lab: That is where the mail comes from. Where did it go?
## har > Where session ids escape
A HAR file is a complete recording of a browser. Lily only wanted to show a page that looked strange. She did not know what else is in there. It is a text file, so you can look.
? `less ~/evidence/lily-problem.har`. Leave it with `q`.
? Look for `bridge_sid`. `grep -B1 bridge_sid ~/evidence/lily-problem.har` also shows the line above it.
? The header is called **Cookie**.
~ ans set-cookie: This header would come from the server. The file shows the requests of the browser.
~ ans bridge_sid: This is the name of the cookie. In which header does it stand?
## replay > Where session ids escape
A suspicion becomes a fact when you can repeat it. Do what the stranger did, with the file as your only tool. You are allowed to, for this case. Then you also know that the danger is not over.
? Take the value out of the file: `grep -o 'bridge_sid=[0-9a-f]*' ~/evidence/lily-problem.har | head -1`
? Send it with `curl -b`, and ask for `/me`.
? `curl -b "$(grep -o 'bridge_sid=[0-9a-f]*' ~/evidence/lily-problem.har | head -1)" https://bridge.harbourline.lab/me`
! curl -s -b "$(grep -o 'bridge_sid=[0-9a-f]*' ~/evidence/lily-problem.har | head -1)" https://bridge.harbourline.lab/me
~ if handLike(/^GET \/me [\s\S]*=>\nHTTP\/\S+ 401/): The portal does not know this session. Copy the whole value, 32 signs.
~ prog curl
# Stop and repair
## end > First stop, then repair
Do not repair first. The stranger could come back in this minute. The sessions lie on the server as files, so you can end them at once. Lily has two: the stolen one, and the one from this morning.
? The files are in `/var/lib/bridge/sessions`. `sudo grep -l lily /var/lib/bridge/sessions/*` shows hers.
? `sudo rm`, and then this list.
? `sudo rm $(sudo grep -l lily /var/lib/bridge/sessions/*)`
! sudo rm $(sudo grep -l lily /var/lib/bridge/sessions/*)
~ cmd /^rm /: The files belong to the service. Use `sudo rm`.
~ if sess(bridge, lily >= 1): There is still a session of Lily. Look with `sudo grep -l lily /var/lib/bridge/sessions/*`.
## proxy > The proxy as a witness
Now look at the portal with the eyes of a tester. The proxy shows you each message exactly as it was sent. You look for the line in which the session is born.
? Open Sluice, and press `Connect Tidebrowser`. Then sign in as mary in Tidebrowser.
? `History` in Sluice: click `POST /login`, and read the answer. The line begins with `set-cookie`.
? `Path`, `Secure` and `HttpOnly` are there. The attribute **SameSite** is missing.
~ ans httponly: This one is there. Compare the line with the best one in the lesson.
~ ans domain: It is good that this one is missing. Then only this host gets the cookie.
~ ans max-age: Without it, the cookie ends with the browser. That is fine. Compare with the best line in the lesson.
## settings > First stop, then repair
Four lines in one file. You know each of them from the labs before. The first one is the real cause of this case. The others make the next case smaller.
? `sudo nano /srv/bridge/settings.py`
? `SESSION_DELETE_AT_LOGOUT = True`, `SESSION_COOKIE_SAMESITE = "Lax"`, `SESSION_IDLE_SECONDS = 1800`, `SESSION_MAX_SECONDS = 28800`
? Then `sudo systemctl restart bridge`.
! sudo sed -i 's/^SESSION_DELETE_AT_LOGOUT.*/SESSION_DELETE_AT_LOGOUT = True/; s/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "Lax"/' /srv/bridge/settings.py
! sudo sed -i 's/^SESSION_IDLE_SECONDS.*/SESSION_IDLE_SECONDS = 1800/; s/^SESSION_MAX_SECONDS.*/SESSION_MAX_SECONDS = 28800/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if setting(bridge, SESSION_DELETE_AT_LOGOUT == True) && setting(bridge, SESSION_COOKIE_SAMESITE == False): The sign-out is repaired. `SESSION_COOKIE_SAMESITE` needs a value, for example `"Lax"`.
~ if setting(bridge, SESSION_IDLE_SECONDS == 30): These are seconds. 30 minutes are 1800.
~ if setting(bridge, SESSION_DELETE_AT_LOGOUT == True): Look at all four settings once more. The limits are 1800 and 28800 seconds.
~ prog systemctl
## proof > First stop, then repair
Play the whole case once more, in one minute, with the account of Mary. The copy of the jar is the HAR file. After the sign-out, it must be worthless.
? Four commands: sign in with `-c jar.txt`, `cp jar.txt copy.txt`, sign out, and `/me` with the copy.
? The sign-out needs the token of the form now: `C=$(curl -s -b jar.txt https://bridge.harbourline.lab/ | grep -o 'value="[0-9a-f]*"' | cut -d'"' -f2)`, then `curl -b jar.txt -d "csrf_token=$C" https://bridge.harbourline.lab/logout`
? Then `curl -b copy.txt https://bridge.harbourline.lab/me`. The answer is 401.
! curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
! cp jar.txt copy.txt
! C=$(curl -s -b jar.txt https://bridge.harbourline.lab/ | grep -o 'value="[0-9a-f]*"' | cut -d'"' -f2)
! curl -s -b jar.txt -d "csrf_token=$C" https://bridge.harbourline.lab/logout
! curl -s -b copy.txt https://bridge.harbourline.lab/me
~ if rawLike(/^POST \/logout [\s\S]*=>\nHTTP\/\S+ 403/): The sign-out was refused, because the CSRF token is missing. The second hint shows how to get it.
~ if ghost(200): The copy still worked. Is `SESSION_DELETE_AT_LOGOUT` set to `True`, and the service restarted?
~ prog curl
# The end of the case
## clean > Taking a secret out of a file
The session is dead, so the value cannot do any harm. But make it a habit. Files like this one are copied into tickets, chats and backups, and the next one may hold a living session.
? `sed -i 's/old/new/g'` replaces in a file.
? The old text is `bridge_sid=[0-9a-f]*`, the new one `bridge_sid=REMOVED`.
? `sed -i 's/bridge_sid=[0-9a-f]*/bridge_sid=REMOVED/g' ~/evidence/lily-problem.har`
! sed -i 's/bridge_sid=[0-9a-f]*/bridge_sid=REMOVED/g' ~/evidence/lily-problem.har
! grep bridge_sid ~/evidence/lily-problem.har
~ if gone(/home/learner/evidence/lily-problem.har): The file is evidence. Do not delete it. Reset the lab if you need it back.
~ prog sed
## rep > First stop, then repair
Without a report, your work is lost tomorrow. Open the app Incident Report. Every answer is in the log or in the evidence. If a field turns red, it tells you where to look again.
? Open `Incident Report` in the bar at the bottom.
? The user is lily, the address 203.0.113.140, the time 21:37.
? Way in: the id of a session that was still alive, from the recording for the support. Setting: the sign-out did not end the session. Changed: the email address and a holiday. Next: check her email address, and get a new password.
~ if app(report): Fill in every field, and press `Submit report`. Wrong fields get a hint.
