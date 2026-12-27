# Sign in, sign out, stolen

A session has a birth, a life and an end, and the portal makes a mistake at each of them. Plant a session id on Mary, use a session after the sign-out, and let one live for days. Then repair all three.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/06-login-and-logout) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A stranger in the account

### 1. Sign in as mary in Tidebrowser, and open the page `Devices`. One of the sessions is not from this company. What is its address?

Mary is right to ask. The portal has a page that shows every open session of a person, with the address and the program. Two of them are hers at most. Look for the one that does not fit.

- Sign in at `https://bridge.harbourline.lab/login`: `mary`, `Lantern-Quay-7`. Then click `Devices`.
- Addresses of this company begin with `10.20.4.`

**Answer:** `198.51.100.23`

### 2. Throw the stranger out, with the button on the same page

A session on the server can be ended at any time. This is what the button does: it deletes the session of the other device. The cookie of the stranger is still there, but it opens nothing any more.

- Press `Sign out` in the line with the address 198.51.100.23.

## Planted

### 3. How did he get in? Play it through. The stranger sends a link by email, and Mary clicks it: open `https://bridge.harbourline.lab/login?sid=planted-by-a-stranger`. Look at the cookie

Now you find out how it began. The link in the email was a real link to the real portal. Only the end was special. The portal takes the session id out of the address, and writes it into the cookie.

- It is `planted-by-a-stranger`.
- Mary does not see anything strange.
- She sees the normal sign-in page.

### 4. Mary signs in as always: do it. Then be the stranger in the terminal: ask for `/me` with the session `planted-by-a-stranger`

Mary types her correct password into the correct page. The portal connects her name with the session that is already there. And the stranger knows its id, because he thought of it himself.

- `curl -b 'bridge_sid=planted-by-a-stranger' https://bridge.harbourline.lab/me`

### 5. The most important repair: the portal makes a **new** session id at the sign-in

One rule makes the whole trick useless. At the moment of the sign-in, the portal throws the old session away and makes a new id. Only the browser of Mary gets it.

```
sudo sed -i 's/^SESSION_NEW_ID_AT_LOGIN.*/SESSION_NEW_ID_AT_LOGIN = True/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 6. Play it again: open the planted link, sign in as Mary, and try the planted session in the terminal. Now the stranger stays outside

Test the repair with the attack itself. The link still plants the id, that has not changed. But look at the cookie after the sign-in: it has a new value.

- The answer is: not signed in.

### 7. Close the two doors that made it so easy: no session id from the address, and no id that the portal did not make itself

The lock is good now. But why leave the doors open? Nobody needs a session id in the address. And an id that the portal did not make itself can only come from a mistake or from an attack.

```
sudo sed -i 's/^SESSION_ID_FROM_URL.*/SESSION_ID_FROM_URL = False/; s/^SESSION_ACCEPT_UNKNOWN_ID.*/SESSION_ACCEPT_UNKNOWN_ID = False/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

## Signed out?

### 8. Now the sign-out. Sign in with curl and keep the cookie in `jar.txt`. Make a copy of the file, sign out, and ask for `/me` with the **copy**. You are still inside

Mary signed out, she is sure. The portal said so, too. Test what that means. A copy of the cookie jar plays the thief, who took the cookie before the sign-out.

```
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
cp jar.txt copy.txt
curl -s -b jar.txt -c jar.txt -d '' https://bridge.harbourline.lab/logout
curl -s -b copy.txt https://bridge.harbourline.lab/me
```

### 9. Let the portal delete the session itself at the sign-out. Repeat your test: the copy must be worthless

Two things must happen at a sign-out: the browser throws the cookie away, and the server throws the session away. The second one is the important one, and it is missing.

```
sudo sed -i 's/^SESSION_DELETE_AT_LOGOUT.*/SESSION_DELETE_AT_LOGOUT = True/' /srv/bridge/settings.py
sudo systemctl restart bridge
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
cp jar.txt copy.txt
curl -s -b jar.txt -c jar.txt -d '' https://bridge.harbourline.lab/logout
curl -s -b copy.txt https://bridge.harbourline.lab/me
```

## Too old

### 10. Sign in with curl again, and ask for `/me`. Then go on a trip: `labclock +3d`. Ask once more. The session has waited for you

And if somebody never signs out? Most people only close the window. Then the session lies on the server and waits. See for how long.

```
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
curl -s -b jar.txt https://bridge.harbourline.lab/me
labclock +3d
curl -s -b jar.txt https://bridge.harbourline.lab/me
```

### 11. Set both limits: 15 minutes without a click, and 8 hours in total

A session needs an end that does not depend on the user. Two numbers, both in seconds. You may write a small calculation, Python understands it.

```
sudo sed -i 's/^SESSION_IDLE_SECONDS.*/SESSION_IDLE_SECONDS = 15 * 60/; s/^SESSION_MAX_SECONDS.*/SESSION_MAX_SECONDS = 8 * 60 * 60/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 12. Sign in, wait 20 minutes with `labclock +20m`, and ask for `/me`. What does the portal give as the `reason`?

Mary goes to lunch, and her browser stays open. After 15 minutes without a request, the portal does not know her any more. The answer even says why.

- Sign in with `-c jar.txt`, then `labclock +20m`.
- `curl -b jar.txt https://bridge.harbourline.lab/me`, and read the field `reason`.

**Answer:** `idle`

### 13. A thief clicks every ten minutes, so that the first limit never helps. Do it like him, until the second limit ends it

A thief does not go to lunch. A small script sends a request every ten minutes, and the idle limit never strikes. Only the second limit stops him. Write the script, it is one line.

```
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
for i in $(seq 50); do labclock +10m; curl -s -b jar.txt https://bridge.harbourline.lab/me | grep reason; done
```
