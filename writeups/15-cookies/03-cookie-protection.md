# Secure, HttpOnly and SameSite

The cookie of the staff portal travels in plain text, every script can read it, and nobody has thought about other sites. Change one setting after the other, and watch each time what the browser does differently.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/03-cookie-protection) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How bad is it?

### 1. Sign in with curl, and look at the headers: `curl -i -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login`. Which is the only attribute of the cookie?

Begin with a look at the line that the portal sends today. The value is long and random, which is good. But behind it, there is almost nothing. Each missing word is a door that stands open.

- Run the command from the task. The line begins with `set-cookie`.
- Behind the long value stands a semicolon, and then one single attribute.

**Answer:** `Path`

### 2. Sign in as mary in Tidebrowser. Then open the portal with `http://` instead of `https://`. The cookie travels **unencrypted**

One letter less in the address, and your cookie crosses the network in plain text. The person at the next table in the cafe could read it. The portal cannot prevent it. The cookie must carry the rule.

- In `DevTools`, `Network`, you see the cookie in the request over http.

### 3. Type `document.cookie` into the console of the DevTools. Every script on this page could do the same

The console runs JavaScript inside the page. So it can do exactly what a script of an attacker could do. A script would not show the cookie. It would send it home.

- You must be on a page of the portal, and signed in.

## Only over https, not for scripts

### 4. First repair, in `/srv/bridge/settings.py`: the cookie goes only over https. Restart the service `bridge`

The settings stand in one file. The service reads it only when it starts. So a change without a restart does nothing, and this has cost many people an evening.

```
sudo sed -i 's/^SESSION_COOKIE_SECURE.*/SESSION_COOKIE_SECURE = True/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 5. Open `https://bridge.harbourline.lab/login` and sign in again, so that you get a new cookie. Then open the portal with `http://` once more: this time the cookie stays at home

The old cookie still has the old rules. You need a new one, and you must get it over https, because a page over http cannot set it. Then try the unencrypted address again.

- Then open `http://bridge.harbourline.lab/`.
- The portal does not know you there.
- This is what we want.

### 6. Second repair: scripts must not read it. Change the setting, restart, and sign in again over https

The same three steps once more: change, restart, sign in. After this, the browser still sends the cookie with each request, but it does not show it to any script.

```
sudo sed -i 's/^SESSION_COOKIE_HTTPONLY.*/SESSION_COOKIE_HTTPONLY = True/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 7. Ask for `document.cookie` in the console again

Ask the same question as before. The cookie is there, the table in `Storage` shows it. But the script gets an empty text.

- The answer is `""`, two quotes with nothing between them.

## Requests from other sites

### 8. Open `https://gifts.example/`, the page of a stranger. It asks our portal for your badge. In `Network`, look at the `Cookies` of `badge.svg`. The cookie has no SameSite. As which value does the browser treat it?

Now a page of a stranger. It contains a picture that comes from our portal. Your browser loads it, and the portal would put your name on it, if your cookie came along. The browser holds it back, although nobody told it to.

- Open `https://gifts.example/`. The badge says `nobody`.
- `DevTools`, `Network`, click `badge.svg`, then the tab `Cookies`. Read the part `Not sent`.

**Answer:** `Lax`

### 9. See why this is good: set `SESSION_COOKIE_SAMESITE` to `"None"`, restart, sign in again. Then open the page of the stranger

Some old settings files say None, because a payment page needed it once. See what it means: the stranger's page shows your name. It could also send forms, and the portal would think that they come from you.

```
sudo sed -i 's/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "None"/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 10. Now the other extreme, `"Strict"`. Restart, sign in, open `https://gifts.example/`, and use its link to the portal. You are not signed in there

Strict is the other end. The cookie is sent only if the request begins on our own site. Even a normal link from outside counts as foreign. The visitor lands on the sign-in page, although he is signed in.

```
sudo sed -i 's/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "Strict"/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 11. The golden middle: `"Lax"`. Restart, sign in, and use the link of the stranger again. Now it works, and the picture still knows nothing

Lax lets you travel. If you click a link, the address bar changes, and you see where you are. So the cookie may come along. A picture or a hidden form of a stranger still gets nothing.

```
sudo sed -i 's/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "Lax"/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

## A name that is a promise

### 12. Give the cookie a name that is a promise: `__Host-bridge_sid`. Restart, and sign in

The server never sees the rules of a cookie, only its name. With this prefix, the name itself proves the rules, because the browser refuses every cookie that does not keep them.

```
sudo sed -i 's/^SESSION_COOKIE_NAME.*/SESSION_COOKIE_NAME = "__Host-bridge_sid"/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 13. Test the promise: set `SESSION_COOKIE_DOMAIN` to `"harbourline.lab"`, restart, and try to sign in. The browser refuses the cookie

One day a colleague wants to share the session with another host, and writes a domain into the settings. With a normal name, nobody would notice that the cookie is now open for the whole company. This name does not allow it.

```
sudo sed -i 's/^SESSION_COOKIE_DOMAIN.*/SESSION_COOKIE_DOMAIN = "harbourline.lab"/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 14. Set the domain back to `None`, restart, and sign in. The portal works, and its cookie is as safe as it can be

Now put it right again. Compare the result with the best line in the lesson: prefix, Path, Secure, HttpOnly, SameSite. This is what you should find in every portal that you look after.

```
sudo sed -i 's/^SESSION_COOKIE_DOMAIN.*/SESSION_COOKIE_DOMAIN = None/' /srv/bridge/settings.py
sudo systemctl restart bridge
```
