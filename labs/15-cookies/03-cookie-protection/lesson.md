# Secure, HttpOnly and SameSite

## What you'll learn
- What `Secure`, `HttpOnly` and `SameSite` do, and against whom
- The difference between `Strict`, `Lax` and `None`
- What the prefixes `__Host-` and `__Secure-` promise
- How to change the settings of a service, and how to prove that it worked

## Why this one cookie matters
After you sign in, the portal gives you a cookie with a long random number. From now on, this number **is** you. The portal asks for no password any more. Whoever has the number is signed in as you.

So three questions decide how safe you are: who can read it on the way, who can read it in the browser, and who can make your browser send it?

| Danger | Attribute |
|---|---|
| Somebody listens in the Wi-Fi | `Secure` |
| A foreign script runs on the page | `HttpOnly` |
| Another site sends requests with your cookie | `SameSite` |
| A neighbour host overwrites the cookie | Prefix `__Host-` |

## Secure: only over https
Without `Secure`, the browser adds the cookie also to `http://` requests. One old link, or one address typed without `https://`, is enough. An attacker in the same network can even cause such a request.

With `Secure`, the cookie goes only over https. And a page over http cannot set such a cookie, or overwrite it.

`Secure` does not encrypt the cookie on your computer. It only chooses the way. Use it together with the redirect to https and with HSTS, from the module "HTTP in depth".

## HttpOnly: not for scripts
JavaScript can read cookies with `document.cookie`, and set them, too. That is useful for a language setting. For the session it is a danger: if somebody manages to put a script into your page (**cross-site scripting**, XSS), one line sends the cookie to a stranger.

With `HttpOnly`, the browser hides the cookie from all scripts. It still sends it with each request. A script also cannot overwrite it.

Microsoft brought this word into Internet Explorer 6 with Service Pack 1, in September 2002, and the other browsers followed. One of its fathers, Michael Howard, wrote at once that it does not solve the problem. It only makes some attacks harder. The script still runs, and can still press buttons in your name. But it cannot carry your session home and use it for days.

## SameSite: who started the request?
A page can contain things from other places. A page of a stranger may contain a picture from your portal, or a form that is sent to your portal. By the old rules, your browser added your cookie each time. `SameSite` changes this.

A **site** is the part of the name that one owner has registered, together with `https`. `bridge.harbourline.lab` and `shop.harbourline.lab` are the same site. `gifts.example` is another one. More about it in the lab "The same-origin policy".

| The request comes from | `Strict` | `Lax` | `None` |
|---|---|---|---|
| The own site | Sent | Sent | Sent |
| A link on another site (you travel there, GET) | **Not sent** | Sent | Sent |
| A form on another site, POST | Not sent | **Not sent** | Sent |
| A picture, a frame, a script request on another site | Not sent | **Not sent** | Sent |

- **`Lax`** is a good value for a session. Links from emails and from the search work.
- **`Strict`** is the safest. But after a click on a link from outside, you seem to be signed out, until you click once more inside the site. Good for a bank or an admin page.
- **`None`** switches the protection off. It is needed only if your page must work inside the pages of others, for example a chat window or a payment. It is valid only together with `Secure`.

If nothing is written, Chrome and the browsers built on it use `Lax`. There is a small gap: a cookie that is younger than two minutes is sent with a foreign POST, so that old sign-in services do not break. Firefox and Safari have not made this their default. So never rely on it. Write it down.

`SameSite` is one layer against **CSRF**, forged requests. A later lab is only about this.

## Names that are a promise
The server gets only `Cookie: id=7`. It cannot see who set this cookie, or with which rules. A forgotten test host next door could have set it with `Domain=harbourline.lab`.

So there are names with a rule inside. The browser checks them when the cookie is set:

| Prefix | The browser accepts it only if |
|---|---|
| `__Secure-` | It has `Secure`, and came over https |
| `__Host-` | The same, and `Path=/`, and **no** `Domain` |

If the server receives `__Host-bridge_sid`, it knows: exactly this host has set it, over https. The two underscores and the big letters belong to the name.

The best line for a session cookie today:

```
Set-Cookie: __Host-id=4f1c...; Path=/; Secure; HttpOnly; SameSite=Lax
```

## Changing the settings of the portal
Nobody writes these lines by hand. The framework does it, and you find switches in its settings. Bridge uses a Python file with the names of the framework **Django**:

| Setting | Values |
|---|---|
| `SESSION_COOKIE_NAME` | `"bridge_sid"` |
| `SESSION_COOKIE_SECURE` | `True` or `False` |
| `SESSION_COOKIE_HTTPONLY` | `True` or `False` |
| `SESSION_COOKIE_SAMESITE` | `"Strict"`, `"Lax"`, `"None"`, or `False` for nothing |
| `SESSION_COOKIE_DOMAIN` | `None`, or `"harbourline.lab"` |
| `SESSION_COOKIE_AGE` | Seconds, for example `28800` |

Careful with the spelling: `True`, `False` and `None` begin with a big letter. `"None"` with quotes is the SameSite value, `None` without quotes means "nothing".

Three steps, each time:

1. `sudo nano /srv/bridge/settings.py`
2. `sudo systemctl restart bridge`
3. **Sign in again.** The rules come with a new cookie. The old one keeps the old rules.

If the portal answers with 502 afterwards, there is a mistake in the file. `systemctl status bridge` and `journalctl -u bridge -n 20` show the line.

Other frameworks have the same switches: `session.cookie_secure` in the `php.ini` of PHP, or `cookie: { secure: true }` in Express for Node.js.

## Walkthrough
1. Run the command from the task. Read the line `set-cookie`.
2. Sign in at `https://bridge.harbourline.lab/login`. Then open `http://bridge.harbourline.lab/`.
3. `DevTools`, `Console`: `document.cookie`
4. `SESSION_COOKIE_SECURE = True`, then `sudo systemctl restart bridge`.
5. Sign in over https, then open the http address.
6. `SESSION_COOKIE_HTTPONLY = True`, restart, sign in.
7. Console: `document.cookie`
8. Open `https://gifts.example/`. `Network`, `badge.svg`, `Cookies`.
9. `SESSION_COOKIE_SAMESITE = "None"`, restart, sign in, open the page of the stranger.
10. The same with `"Strict"`. Then click the link of the stranger.
11. The same with `"Lax"`.
12. `SESSION_COOKIE_NAME = "__Host-bridge_sid"`, restart, sign in.
13. `SESSION_COOKIE_DOMAIN = "harbourline.lab"`, restart, sign in.
14. `SESSION_COOKIE_DOMAIN = None`, restart, sign in.

## Further reading
- [Session Management Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [Set-Cookie, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
- [Michael Howard on HttpOnly, October 2002](https://learn.microsoft.com/en-us/previous-versions/ms972826%28v=msdn.10%29)
- [The session settings of Django](https://docs.djangoproject.com/en/stable/ref/settings/#sessions)
