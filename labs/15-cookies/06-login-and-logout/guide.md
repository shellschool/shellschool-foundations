# A stranger in the account
## devices > The life of a session
Mary is right to ask. The portal has a page that shows every open session of a person, with the address and the program. Two of them are hers at most. Look for the one that does not fit.
? Sign in at `https://bridge.harbourline.lab/login`: `mary`, `Lantern-Quay-7`. Then click `Devices`.
? Addresses of this company begin with `10.20.4.`
? The other one is **198.51.100.23**, and its program is curl, not a browser.
~ ans 10.20.4.60: This is you, on the server bridge01. Look for an address that does not begin with 10.
~ ans 10.20.4.58: That is Lily, and she should not even be on this page. Look at the first line again.
## kick > The life of a session
A session on the server can be ended at any time. This is what the button does: it deletes the session of the other device. The cookie of the stranger is still there, but it opens nothing any more.
? The page `Devices` has a button at the end of the line.
? Press `Sign out` in the line with the address 198.51.100.23.
~ if tide.url ~ /\/devices/: You are on the right page. Press the button `Sign out` at the end of the line of the stranger.
# Planted
## plant > Fixation: you have his id
Now you find out how it began. The link in the email was a real link to the real portal. Only the end was special. The portal takes the session id out of the address, and writes it into the cookie.
? Copy the whole address from the task into the address bar.
? `DevTools`, `Storage`, `Cookies`: look at the value of `bridge_sid`.
? It is `planted-by-a-stranger`. Mary does not see anything strange. She sees the normal sign-in page.
~ if tide.url ~ /[?]sid=/: The portal took the id. If the value is another one, write `planted-by-a-stranger` exactly like this.
## take > Fixation: you have his id
Mary types her correct password into the correct page. The portal connects her name with the session that is already there. And the stranger knows its id, because he thought of it himself.
? First sign in as mary in the same tab, with the planted cookie.
? Then in the terminal: `curl -b 'bridge_sid=planted-by-a-stranger'`, and the address with `/me`.
? `curl -b 'bridge_sid=planted-by-a-stranger' https://bridge.harbourline.lab/me`
~ if handLike(/^GET \/me [\s\S]*planted[\s\S]*401/i): The session exists, but nobody has signed in with it yet. Let Mary sign in first, in Tidebrowser.
~ if rawLike(/^POST \/login [\s\S]*planted[\s\S]*=>\nHTTP\/\S+ 303/i): Mary is in. Now ask for `/me` in the terminal, with the planted session.
## renew > Fixation: you have his id
One rule makes the whole trick useless. At the moment of the sign-in, the portal throws the old session away and makes a new id. Only the browser of Mary gets it.
? `sudo nano /srv/bridge/settings.py`. The line is `SESSION_NEW_ID_AT_LOGIN`.
? Write `True`, save, then `sudo systemctl restart bridge`.
? `sudo sed -i 's/^SESSION_NEW_ID_AT_LOGIN.*/SESSION_NEW_ID_AT_LOGIN = True/' /srv/bridge/settings.py`, then the restart.
! sudo sed -i 's/^SESSION_NEW_ID_AT_LOGIN.*/SESSION_NEW_ID_AT_LOGIN = True/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if has(/srv/bridge/settings.py, /^SESSION_NEW_ID_AT_LOGIN\s*=\s*True/m): The file is right. Restart the service, so that it reads the file.
~ if has(/srv/bridge/settings.py, /^SESSION_NEW_ID_AT_LOGIN\s*=\s*true/m): Python writes it with a big letter: `True`.
## proof > Fixation: you have his id
Test the repair with the attack itself. The link still plants the id, that has not changed. But look at the cookie after the sign-in: it has a new value.
? Open `https://bridge.harbourline.lab/login?sid=planted-by-a-stranger` again, and sign in as mary.
? Then `curl -b 'bridge_sid=planted-by-a-stranger' https://bridge.harbourline.lab/me`
? The answer is: not signed in.
~ if sinceRawLike(renew, /^POST \/login [\s\S]*planted[\s\S]*=>\nHTTP\/\S+ 303/i): Mary is in, with a new id. Now the stranger tries the planted one in the terminal.
~ if setting(bridge, SESSION_NEW_ID_AT_LOGIN == True): First open the planted link in Tidebrowser and sign in, then use curl.
## doors > Fixation: you have his id
The lock is good now. But why leave the doors open? Nobody needs a session id in the address. And an id that the portal did not make itself can only come from a mistake or from an attack.
? Two lines in the same file, and one restart.
? `SESSION_ID_FROM_URL = False` and `SESSION_ACCEPT_UNKNOWN_ID = False`
? `sudo sed -i 's/^\(SESSION_ID_FROM_URL\|SESSION_ACCEPT_UNKNOWN_ID\) = .*/\1 = False/' /srv/bridge/settings.py`, then the restart. Or change the lines with nano.
! sudo sed -i 's/^SESSION_ID_FROM_URL.*/SESSION_ID_FROM_URL = False/; s/^SESSION_ACCEPT_UNKNOWN_ID.*/SESSION_ACCEPT_UNKNOWN_ID = False/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if setting(bridge, SESSION_ID_FROM_URL == False): One door is closed. The other one is `SESSION_ACCEPT_UNKNOWN_ID`.
~ if setting(bridge, SESSION_ACCEPT_UNKNOWN_ID == False): One door is closed. The other one is `SESSION_ID_FROM_URL`.
# Signed out?
## logout > The sign-out
Mary signed out, she is sure. The portal said so, too. Test what that means. A copy of the cookie jar plays the thief, who took the cookie before the sign-out.
? Sign in: `curl -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login`. Then `cp jar.txt copy.txt`.
? Sign out: `curl -b jar.txt -c jar.txt -d '' https://bridge.harbourline.lab/logout`
? The thief: `curl -b copy.txt https://bridge.harbourline.lab/me`. The name of Mary appears.
! curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
! cp jar.txt copy.txt
! curl -s -b jar.txt -c jar.txt -d '' https://bridge.harbourline.lab/logout
! curl -s -b copy.txt https://bridge.harbourline.lab/me
~ if sentLike(/^curl GET https:\/\/bridge\S+\/logout 405/): Signing out is a POST. Add `-d ''`.
~ if sentLike(/^curl POST https:\/\/bridge\S+\/logout 303/): You are signed out. Now ask for `/me` with the copy that you made before: `-b copy.txt`.
~ prog curl
## out > The sign-out
Two things must happen at a sign-out: the browser throws the cookie away, and the server throws the session away. The second one is the important one, and it is missing.
? The setting is `SESSION_DELETE_AT_LOGOUT`. Then restart.
? Repeat the four commands: sign in, copy, sign out, `/me` with the copy.
? This time the answer is 401, `unknown-session`.
! sudo sed -i 's/^SESSION_DELETE_AT_LOGOUT.*/SESSION_DELETE_AT_LOGOUT = True/' /srv/bridge/settings.py
! sudo systemctl restart bridge
! curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
! cp jar.txt copy.txt
! curl -s -b jar.txt -c jar.txt -d '' https://bridge.harbourline.lab/logout
! curl -s -b copy.txt https://bridge.harbourline.lab/me
~ if setting(bridge, SESSION_DELETE_AT_LOGOUT == True): The setting is active. Repeat the test from the beginning: sign in, copy, sign out, ask with the copy.
~ if has(/srv/bridge/settings.py, /^SESSION_DELETE_AT_LOGOUT\s*=\s*True/m): The file is right. Restart the service.
# Too old
## forever > Two limits
And if somebody never signs out? Most people only close the window. Then the session lies on the server and waits. See for how long.
? Sign in with `-c jar.txt`, and ask for `/me` with `-b jar.txt`.
? Then `labclock +3d`. This moves the clock of the lab by three days.
? Ask for `/me` again, with the same file.
! curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
! curl -s -b jar.txt https://bridge.harbourline.lab/me
! labclock +3d
! curl -s -b jar.txt https://bridge.harbourline.lab/me
~ if labclock >= 172800: The clock has moved. Ask with the cookie that you got **before** the trip.
~ cmd /^sleep/: That would take long. Use `labclock +3d`.
## limits > Two limits
A session needs an end that does not depend on the user. Two numbers, both in seconds. You may write a small calculation, Python understands it.
? 15 minutes are `15 * 60`, and 8 hours are `8 * 60 * 60`.
? `SESSION_IDLE_SECONDS = 900` and `SESSION_MAX_SECONDS = 28800`, then restart.
? `sudo sed -i 's/^SESSION_IDLE_SECONDS.*/SESSION_IDLE_SECONDS = 15 * 60/; s/^SESSION_MAX_SECONDS.*/SESSION_MAX_SECONDS = 8 * 60 * 60/' /srv/bridge/settings.py`
! sudo sed -i 's/^SESSION_IDLE_SECONDS.*/SESSION_IDLE_SECONDS = 15 * 60/; s/^SESSION_MAX_SECONDS.*/SESSION_MAX_SECONDS = 8 * 60 * 60/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if setting(bridge, SESSION_IDLE_SECONDS == 15): These are seconds. 15 minutes are 900.
~ if setting(bridge, SESSION_IDLE_SECONDS == 900): The first limit is right. 8 hours are 28800 seconds.
~ if has(/srv/bridge/settings.py, /^SESSION_IDLE_SECONDS\s*=\s*(900|15 \* 60)/m): The file looks good. Restart the service.
## idle > Two limits
Mary goes to lunch, and her browser stays open. After 15 minutes without a request, the portal does not know her any more. The answer even says why.
? Sign in with `-c jar.txt`, then `labclock +20m`.
? `curl -b jar.txt https://bridge.harbourline.lab/me`, and read the field `reason`.
? The reason is **idle**.
~ ans too-old: That is the other limit. Sign in again, and wait only 20 minutes.
~ ans unknown-session: This session was ended before. Sign in again with `-c jar.txt`.
## max > Two limits
A thief does not go to lunch. A small script sends a request every ten minutes, and the idle limit never strikes. Only the second limit stops him. Write the script, it is one line.
? Sign in first. Then a loop: `labclock +10m`, and `curl` for `/me`, fifty times.
? `for i in $(seq 50); do labclock +10m; curl -s -b jar.txt https://bridge.harbourline.lab/me; done`
? After 8 hours the reason changes from nothing to `too-old`.
! curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
! for i in $(seq 50); do labclock +10m; curl -s -b jar.txt https://bridge.harbourline.lab/me | grep reason; done
~ if rawLike(/"reason": "idle"/): It ended because of the idle limit. Your steps must be shorter than 15 minutes, and you must sign in right before.
~ if rawLike(/"reason": "unknown-session"/): The session was over already. Sign in again directly before the loop.
