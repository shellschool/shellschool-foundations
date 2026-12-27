# A number, and a file behind it
## sign > What a session is
You begin as a normal user. After the sign-in, the browser has one cookie from the portal. Look at the value. Does it look like a secret to you?
? `https://bridge.harbourline.lab/login`, name `mary`, password `Lantern-Quay-7`.
? Then `DevTools`, `Storage`, `Cookies`.
? The value of `bridge_sid` is a short number with four digits. That is all.
~ if sentLike(/POST https:\/\/bridge\S+\/login 401/): The password was wrong. It is `Lantern-Quay-7`, with big letters and hyphens.
## file > What a session is
This is the other side. The number is the name of a file, and the file holds everything that the portal knows about this visit. Nothing of it is in the cookie. This is why nobody can change it from outside.
? `ls /var/lib/bridge/sessions` shows the numbers of all people who are signed in.
? The files belong to the service. `sudo cat` reads them. The password is `shellschool`.
? `sudo cat /var/lib/bridge/sessions/1040`. The user is **paige**.
~ ans martin: That is number 1036. Open the file `1040`.
~ ans admin: This is the role. Which name stands at `user`?
~ ans mary: This is you. Open the file `1040`, not your own.
## step > What makes a good session id
Two sign-ins, two sessions, two numbers. If you know one, can you say the next one? Compare them. This is the most important question about every session id.
? Run the command from the task, then press the arrow key up, and run it again.
? Compare the numbers behind `bridge_sid=`.
? The second is larger by **1**. It is a counter.
~ ans 2: Did somebody sign in between? Run the command two times directly after each other.
## guess > What makes a good session id
If the numbers are counted, the people who came before you have the numbers before yours. Try one. You need no password and no trick. Do this only here, or where you have written permission.
? The option `-b` of curl sends a cookie.
? `curl -b 'bridge_sid=1040'`, and then the address with `/me`.
? `curl -b 'bridge_sid=1040' https://bridge.harbourline.lab/me`
! curl -b 'bridge_sid=1040' https://bridge.harbourline.lab/me
~ if handLike(/^GET \/me [\s\S]*unknown-session/): The portal does not know this number. Is it exactly `1040`?
~ if handLike(/^GET \/me [\s\S]*401/): You need the cookie: `-b 'bridge_sid=1040'`.
~ prog curl
# Somebody was faster
## who > When somebody guesses
If it was so easy for you, it was easy for others. A visitor with a normal browser never sends a wrong number twice. Somebody who guesses leaves a long trail in the log.
? `grep unknown-session /var/log/bridge/app.log`. Look at the field `ip`.
? Count the addresses: `grep unknown-session /var/log/bridge/app.log | grep -o ' ip=[0-9.]*' | sort | uniq -c`
? One line stands alone. All others come from **203.0.113.50**.
~ ans 10.20.4.70: This address sent one old number, from inside the company. That happens. Who sent dozens?
~ cmd /sudo cat .*app\.log/: You may read the log without sudo. But let `grep` choose the lines.
## tries > When somebody guesses
A number for the report. It also shows how little work it was: less than two minutes. Count only the lines of this address.
? `grep -c` counts lines.
? `grep -c 'unknown-session ip=203.0.113.50 ' /var/log/bridge/app.log`
? There are **47** wrong ones.
~ ans 48: One of these lines is from another address, or it is the number that was right. Count only `unknown-session` from 203.0.113.50.
~ ans 49: Count only the lines of the address 203.0.113.50, and only those with `unknown-session`.
## hit > When somebody guesses
Between all the wrong numbers there is one line of another kind. A session that belonged to a computer in the office went on at an address far away. Now you know why Paige wrote to you.
? Look for `new-address` in the same log.
? `grep new-address /var/log/bridge/app.log`
? The user is **lily**. She had forgotten to sign out in the evening.
~ ans paige: That was you, a moment ago. Look at the line from two in the night.
~ ans mary: Look at the line from two in the night, with the address 203.0.113.50.
# Impossible to guess
## random > What makes a good session id
The portal can do it right. Somebody had only chosen the wrong setting, because short numbers look tidy in the log. One word, and a restart.
? `sudo nano /srv/bridge/settings.py`. The line is `SESSION_ID`.
? `SESSION_ID = "random"`, with quotes. Then `sudo systemctl restart bridge`.
? `sudo sed -i 's/^SESSION_ID = .*/SESSION_ID = "random"/' /srv/bridge/settings.py`, then the restart.
! sudo sed -i 's/^SESSION_ID = .*/SESSION_ID = "random"/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if has(/srv/bridge/settings.py, /^SESSION_ID\s*=\s*random/m): The word needs quotes: `"random"`. Look at `journalctl -u bridge -n 20`.
~ if has(/srv/bridge/settings.py, /^SESSION_ID\s*=\s*"random"/m): The file is right. Now restart the service.
~ prog systemctl
## bits > What makes a good session id
Look what a real session id is like. Each hex sign stands for 4 bits. More bits mean more possible numbers: one bit more doubles them.
? Sign in with the curl command again, and count the signs behind `bridge_sid=`. `echo -n TEXT | wc -c` counts for you.
? There are 32 signs. 32 times 4.
? It has **128** bits.
~ ans 32: These are the signs. Each of them holds 4 bits.
~ ans 16: These are the bytes. Each byte has 8 bits.
~ ans 256: Each hex sign holds 4 bits, not 8.
## old > Ending sessions
The new setting changes only new sessions. Paige, Martin and Jason still have their short numbers, and the stranger can come back. Many repairs fail at exactly this point.
? A session ends when its file is gone. `ls /var/lib/bridge/sessions` shows which ones are short.
? In a file name, `?` stands for exactly one sign. So `????` fits all names with four signs.
? `sudo rm /var/lib/bridge/sessions/????`
! sudo rm /var/lib/bridge/sessions/????
! ls /var/lib/bridge/sessions
~ cmd /^rm /: The files belong to the service. Use `sudo rm`.
~ prog rm
## proof > Ending sessions
Never believe a repair that you have not tested. Use the same command that worked before. This time it has to fail.
? The same command as before, with `1040`.
? `curl -i -b 'bridge_sid=1040' https://bridge.harbourline.lab/me`
! curl -i -b 'bridge_sid=1040' https://bridge.harbourline.lab/me
~ if sess(bridge, weak >= 1): There is still a session with a short number. Delete its file first.
~ prog curl
## end > Ending sessions
Last, the other direction. Imagine that Mary has lost her laptop. You cannot reach the browser of the thief. But you do not have to: the session lies on your side.
? Sign in again as mary, in Tidebrowser. Then find the file: `sudo grep -l mary /var/lib/bridge/sessions/*`
? There may be more than one, from your tests with curl. Delete all of them: `sudo rm $(sudo grep -l mary /var/lib/bridge/sessions/*)`
? Then reload the page in Tidebrowser. You land on the sign-in page, and the cookie is still in `Storage`.
! sudo rm $(sudo grep -l mary /var/lib/bridge/sessions/*)
~ if sess(bridge, mary == 0) && cook(bridge_sid): Her session is gone. Now reload the page in Tidebrowser.
~ if sess(bridge, mary >= 2): Mary has several sessions. Every file with her name must go.
~ if cook(bridge_sid): Now delete her session file on the server.
