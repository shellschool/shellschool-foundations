# CSRF: a click for somebody else

Mary wanted a boat, and got a new email address. A foreign page can send requests in your name, because your browser adds your cookie. See three ways to do it to our own portal, and build the four defences that stop them.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/07-csrf) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Three forged requests

### 1. Sign in as mary in Tidebrowser, and open the page `Profile`. Remember the email address

Begin like Mary on that morning: signed in to the portal, with everything in order. The address on this page is important. Links for a new password are sent there.

- It says: New passwords are sent to mary@harbourline.lab.

### 2. Now be Mary: open `https://win-a-boat.example/`, and claim your boat

Now the page of the stranger. It looks silly and harmless. Press the button, and watch where you land. This is our own test page against our own portal.

- You land in your own profile.
- Read the email address.

### 3. Find the request `email` in the panel `Network`. What stands in its header `Origin`?

The portal could have known it. The browser wrote into the request which page was behind it, and no script can change this line. Nobody looked at it.

- `DevTools`, `Network`. The first requests are `email` (POST) and `profile`. Click `email`.
- Tab `Headers`, part `Request headers`, line `Origin`. If the list is empty, switch on `Keep log`, and claim the boat again.

**Answer:** `https://win-a-boat.example`

### 4. Look at the source of the page with the boat. Which name has its **hidden** field?

Look behind the curtain. There is no magic and no virus on this page, only a normal form. Its destination is not the page with the boat, but our portal.

- Open the page with the boat, then the menu of Tidebrowser: `View page source`. Or use curl.
- Look for `type="hidden"`.

**Answer:** `email`

### 5. It works even without a click. Open `/photos` on the same page of the stranger, and then your `Leave` in the portal

A click was needed for the form. For a GET, nothing is needed: the page asks for a "picture", and the address of this picture is an order to our portal. The picture stays broken, but the order is carried out.

- Holiday number 312 is cancelled.

### 6. How do you notice it? The log `/var/log/bridge/app.log` has a field `site` in each change. Which value has it, when a foreign page was behind it?

Every change stands in the log of the portal, with the header that the browser sent. In normal life all changes come from the portal itself: `same-origin`. These ones look different.

- `grep leave-cancelled /var/log/bridge/app.log`, or the same with `email-changed`.
- Read the last field of the line, `site=`.

**Answer:** `cross-site`

## The first two defences

### 7. First defence: `SESSION_COOKIE_SAMESITE = "Lax"`. Restart, sign in, set your email address right again, and claim the boat once more. The browser holds the cookie back

The cookie came along because its rule says `None`. With `Lax`, the browser keeps it back when a foreign page sends a form. The portal gets the order, but does not know from whom.

```
sudo sed -i 's/^SESSION_COOKIE_SAMESITE.*/SESSION_COOKIE_SAMESITE = "Lax"/' /srv/bridge/settings.py
sudo systemctl restart bridge
```

### 8. Is that enough? Sign in again, and use the link on `https://win-a-boat.example/ticket`. Your other holiday is gone

Lax lets links pass, because people want to come from a search and be signed in. The stranger knows this, too. So he uses a link, and the order stands in its address.

- You land on the page `Leave`.
- Number 311 is cancelled.

### 9. Second defence: links must never change anything. Set `CHANGES_BY_GET` to `False`, restart, and try the link again. The answer is **405**

The real mistake is on our side. A GET shall only ask, never change. With this setting, the portal has a button with POST instead of the link, and refuses the old address.

```
sudo sed -i 's/^CHANGES_BY_GET.*/CHANGES_BY_GET = False/' /srv/bridge/settings.py
sudo systemctl restart bridge
curl -i 'https://bridge.harbourline.lab/leave/cancel?id=311'
```

## Token and origin

### 10. Third defence: set `CSRF_TOKENS` to `True`, and restart. Open your profile and look at the form in `Elements`. What is the name of the new hidden field?

SameSite looks only at the name of the site. A bad page on another host of our own company would still get through. So each form gets a secret value, which only the pages of the portal contain.

- `CSRF_TOKENS = True`, restart. Then open `Profile` in Tidebrowser.
- `DevTools`, `Elements`: open `main` and `form`. Or use `View page source`.

**Answer:** `csrf_token`

### 11. Forge a request with curl: sign in with a cookie jar, and send a new email address **without** the token. The portal refuses it

Now you are the attacker with better tools. You even have a valid session, but you send the form without the secret value. This is what the stranger's page would do, because it cannot read the token.

```
curl -s -c jar.txt -d 'user=mary&password=Lantern-Quay-7' https://bridge.harbourline.lab/login
curl -i -b jar.txt -d 'email=x@win-a-boat.example' https://bridge.harbourline.lab/profile/email
```

### 12. Does the real form still work? Change your email address on the page `Profile`, in Tidebrowser

A defence that also stops the real users will be switched off by Friday. So test the good case, too. The page contains the token, and the form sends it along. Mary notices nothing.

- It says: Saved.
- In `Network`, tab `Payload`, you see the field `csrf_token`.

### 13. Fourth defence: set `FETCH_METADATA_CHECK` to `True`, and restart. Test it with curl: play a browser that says `Sec-Fetch-Site: cross-site`

The last one is the simplest. The browser says how near the sender is, and the server refuses changes from far away. With curl you can write this header yourself. It proves nothing about curl, but it shows how the portal reacts.

```
sudo sed -i 's/^FETCH_METADATA_CHECK.*/FETCH_METADATA_CHECK = True/' /srv/bridge/settings.py
sudo systemctl restart bridge
curl -i -b jar.txt -H 'Sec-Fetch-Site: cross-site' -d 'email=x@win-a-boat.example' https://bridge.harbourline.lab/profile/email
```
