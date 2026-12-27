# How bad is it?
## look > Why this one cookie matters
Begin with a look at the line that the portal sends today. The value is long and random, which is good. But behind it, there is almost nothing. Each missing word is a door that stands open.
? Run the command from the task. The line begins with `set-cookie`.
? Behind the long value stands a semicolon, and then one single attribute.
? It is **Path**. No Secure, no HttpOnly, no SameSite.
~ ans bridge_sid: This is the name of the cookie. What stands behind the semicolon?
~ ans httponly: It should be there, but it is not. Read the line again.
~ ans secure: That would be nice. Look at the end of the line.
## plain > Secure: only over https
One letter less in the address, and your cookie crosses the network in plain text. The person at the next table in the cafe could read it. The portal cannot prevent it. The cookie must carry the rule.
? First sign in at `https://bridge.harbourline.lab/login`: `mary`, `Lantern-Quay-7`.
? Then type `http://bridge.harbourline.lab/` into the address bar.
? In `DevTools`, `Network`, you see the cookie in the request over http.
~ if cook(bridge_sid): You have the cookie. Now open `http://bridge.harbourline.lab/`, without the s.
~ if sentLike(/POST https?:\/\/bridge\S+\/login 401/): The password was wrong. It is `Lantern-Quay-7`, with big letters and hyphens.
## script > HttpOnly: not for scripts
The console runs JavaScript inside the page. So it can do exactly what a script of an attacker could do. A script would not show the cookie. It would send it home.
? `DevTools`, `Console`. The line for typing is at the bottom.
? Type `document.cookie` and press Enter.
? You must be on a page of the portal, and signed in.
~ if console.ran ~ /document\.cookie/: The answer has no `bridge_sid`. Are you on a page of the portal, and signed in?
~ if dev.con: Good, this is the console. Type `document.cookie`.
# Only over https, not for scripts
## secure > Changing the settings of the portal
The settings stand in one file. The service reads it only when it starts. So a change without a restart does nothing, and this has cost many people an evening.
? `sudo nano /srv/bridge/settings.py`. Change `False` into `True` in the line `SESSION_COOKIE_SECURE`.
? Save with Ctrl+O and Enter, leave with Ctrl+X. Then `sudo systemctl restart bridge`.
? Or in one line: `sudo sed -i 's/^SESSION_COOKIE_SECURE.*/SESSION_COOKIE_SECURE = True/' /srv/bridge/settings.py`
! sudo sed -i 's/^SESSION_COOKIE_SECURE.*/SESSION_COOKIE_SECURE = True/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if has(/srv/bridge/settings.py, /^SESSION_COOKIE_SECURE\s*=\s*(true|TRUE|yes|on|1|"True")/m): Python writes it `True`, with one big letter and without quotes.
~ if has(/srv/bridge/settings.py, /^SESSION_COOKIE_SECURE\s*=\s*True/m): The file is right. Now restart the service: `sudo systemctl restart bridge`.
~ prog systemctl
## safe > Secure: only over https
The old cookie still has the old rules. You need a new one, and you must get it over https, because a page over http cannot set it. Then try the unencrypted address again.
? Open `https://bridge.harbourline.lab/login`, with the s, and sign in.
? In `Storage`, the column `Secure` has a tick now.
? Then open `http://bridge.harbourline.lab/`. The portal does not know you there. This is what we want.
~ if refusedLike(/bridge_sid.*Secure/i): You signed in over http, so the browser refused the cookie. Use `https://bridge.harbourline.lab/login`.
~ if cook(bridge_sid, secure == true): The new cookie is safe. Now open the address with `http://`.
~ if cook(bridge_sid): This is still the old cookie. Sign in again over https.
## httponly > HttpOnly: not for scripts
The same three steps once more: change, restart, sign in. After this, the browser still sends the cookie with each request, but it does not show it to any script.
? The setting is `SESSION_COOKIE_HTTPONLY`.
? `sudo sed -i 's/^SESSION_COOKIE_HTTPONLY.*/SESSION_COOKIE_HTTPONLY = True/' /srv/bridge/settings.py`, then `sudo systemctl restart bridge`.
? Then sign in again at `https://bridge.harbourline.lab/login`.
! sudo sed -i 's/^SESSION_COOKIE_HTTPONLY.*/SESSION_COOKIE_HTTPONLY = True/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if setting(bridge, SESSION_COOKIE_HTTPONLY == True): The service is ready. Now sign in again, so that you get a cookie with the new rule.
~ if has(/srv/bridge/settings.py, /^SESSION_COOKIE_HTTPONLY\s*=\s*True/m): The file is right. Restart the service.
## blind > HttpOnly: not for scripts
Ask the same question as before. The cookie is there, the table in `Storage` shows it. But the script gets an empty text.
? You must be on a page of the portal, and signed in.
? Console: `document.cookie`
? The answer is `""`, two quotes with nothing between them.
~ if console.result ~ /bridge_sid/: It is still readable. Is the tick in the column `HttpOnly`? If not, sign in again.
# Requests from other sites
## default > SameSite: who started the request?
Now a page of a stranger. It contains a picture that comes from our portal. Your browser loads it, and the portal would put your name on it, if your cookie came along. The browser holds it back, although nobody told it to.
? Open `https://gifts.example/`. The badge says `nobody`.
? `DevTools`, `Network`, click `badge.svg`, then the tab `Cookies`. Read the part `Not sent`.
? A cookie without SameSite counts as **Lax**.
~ ans none: That would send it. Read the reason under `Not sent`.
~ ans strict: Near. There is a value between None and Strict.
## none > SameSite: who started the request?
Some old settings files say None, because a payment page needed it once. See what it means: the stranger's page shows your name. It could also send forms, and the portal would think that they come from you.
? `SESSION_COOKIE_SAMESITE = "None"`, with quotes. Then restart.
? Sign in again at `https://bridge.harbourline.lab/login`.
? Then open `https://gifts.example/`. The badge has your name.
! sudo sed -i 's/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "None"/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if has(/srv/bridge/settings.py, /^SESSION_COOKIE_SAMESITE\s*=\s*None/m): Without quotes it means: write nothing. You need `"None"`.
~ if cook(bridge_sid, sameSite == None): The cookie is ready. Now open `https://gifts.example/`.
~ if setting(bridge, SESSION_COOKIE_SAMESITE == None): The service is ready. Sign in again to get the new cookie.
## strict > SameSite: who started the request?
Strict is the other end. The cookie is sent only if the request begins on our own site. Even a normal link from outside counts as foreign. The visitor lands on the sign-in page, although he is signed in.
? `SESSION_COOKIE_SAMESITE = "Strict"`, restart, sign in.
? Open `https://gifts.example/`, and click the link `Open your staff portal`.
? In `Network`, click the first request, then `Cookies`: it was held back.
! sudo sed -i 's/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "Strict"/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if cook(bridge_sid, sameSite == Strict): The cookie is ready. Go to `https://gifts.example/` and click its link. If you type the address of the portal yourself, it does not count as foreign.
~ if setting(bridge, SESSION_COOKIE_SAMESITE == Strict): Now sign in again.
## lax > SameSite: who started the request?
Lax lets you travel. If you click a link, the address bar changes, and you see where you are. So the cookie may come along. A picture or a hidden form of a stranger still gets nothing.
? `SESSION_COOKIE_SAMESITE = "Lax"`, restart, sign in.
? Open `https://gifts.example/` again, and click the link.
? You are in the portal, with your name. And the badge on the page of the stranger said `nobody`.
! sudo sed -i 's/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "Lax"/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if cook(bridge_sid, sameSite == Lax): Ready. Now click the link on `https://gifts.example/`.
~ if setting(bridge, SESSION_COOKIE_SAMESITE == Lax): Now sign in again.
# A name that is a promise
## prefix > Names that are a promise
The server never sees the rules of a cookie, only its name. With this prefix, the name itself proves the rules, because the browser refuses every cookie that does not keep them.
? The setting is `SESSION_COOKIE_NAME`. Two underscores in front, and a big H.
? `SESSION_COOKIE_NAME = "__Host-bridge_sid"`, restart, sign in.
? It works, because you already have `Secure` and `Path=/`, and no `Domain`.
! sudo sed -i 's/^SESSION_COOKIE_NAME.*/SESSION_COOKIE_NAME = "__Host-bridge_sid"/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if refusedLike(/__Host-/): The browser refused it. Read the reason in `Network`, tab `Cookies` of the request `login`.
~ if setting(bridge, SESSION_COOKIE_NAME == __Host-bridge_sid): The service uses the new name. Now sign in again.
## broken > Names that are a promise
One day a colleague wants to share the session with another host, and writes a domain into the settings. With a normal name, nobody would notice that the cookie is now open for the whole company. This name does not allow it.
? `SESSION_COOKIE_DOMAIN = "harbourline.lab"`, restart, sign in.
? You land on the sign-in page again and again, because no cookie is stored.
? In `Network`, click the request `login` with the method POST, tab `Cookies`. Switch on `Keep log` if the list is empty.
! sudo sed -i 's/^SESSION_COOKIE_DOMAIN.*/SESSION_COOKIE_DOMAIN = "harbourline.lab"/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if setting(bridge, SESSION_COOKIE_DOMAIN == harbourline.lab): The setting is active. Now try to sign in.
## back > Changing the settings of the portal
Now put it right again. Compare the result with the best line in the lesson: prefix, Path, Secure, HttpOnly, SameSite. This is what you should find in every portal that you look after.
? `None` without quotes means: no domain.
? `SESSION_COOKIE_DOMAIN = None`, restart, sign in.
? With `curl -i` and the command of the first task, you see the whole line once more.
! sudo sed -i 's/^SESSION_COOKIE_DOMAIN.*/SESSION_COOKIE_DOMAIN = None/' /srv/bridge/settings.py
! sudo systemctl restart bridge
~ if has(/srv/bridge/settings.py, /^SESSION_COOKIE_DOMAIN\s*=\s*"None"/m): With quotes, this is a domain with the name None. Take the quotes away.
~ if setting(bridge, SESSION_COOKIE_DOMAIN == None): The setting is right. Sign in once more.
