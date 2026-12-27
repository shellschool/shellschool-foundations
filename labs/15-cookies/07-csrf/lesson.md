# CSRF: a click for somebody else

## What you'll learn
- Why a foreign page can send requests in your name
- What such a request looks like in the DevTools and in the log
- Four defences, and what each of them does not stop
- Why a GET may never change anything

## How a forged request works
**CSRF** is short for *cross-site request forgery*. Many people say "sea surf".

1. Mary is signed in to the portal. Her browser has the cookie.
2. In another tab, she opens a page of a stranger.
3. This page contains a form that is sent **to the portal**. A click on a nice button is enough, or no click at all, if a script sends the form.
4. The browser sends the request, and adds the cookie of the portal. It does this for every request to the portal, no matter who started it.
5. The portal sees a valid session, and does what the request says.

The stranger does not steal the cookie, and he does not see the answer. He only gives an order, and it is carried out with the rights of Mary. So CSRF is only good for **changes**: a new email address, a transfer, a new user. But a new email address is often enough. The stranger asks for a new password, and it is sent to him.

This is not theory. In 2007, a hole of this kind in Gmail let foreign pages add a filter to a mailbox, which passed mails on. The designer David Airey lost the domain of his business like this for some time.

The whole attack on the page with the boat is a few lines long:

```
<form method="post" action="https://bridge.harbourline.lab/profile/email">
  <input type="hidden" name="email" value="captain@win-a-boat.example">
  <button>Claim my boat</button>
</form>
```

With GET it is even shorter. A picture is enough, and the browser fetches it at once:

```
<img src="https://bridge.harbourline.lab/leave/cancel?id=312">
```

## How to see it
A browser tells the server where a request comes from. A script of a stranger cannot change these headers:

| Header | Says | Example |
|---|---|---|
| `Origin` | The page behind a POST | `https://win-a-boat.example` |
| `Referer` | The page before, sometimes shortened or missing | `https://win-a-boat.example/` |
| `Sec-Fetch-Site` | How near the page is | `same-origin`, `same-site`, `cross-site`, `none` |

`none` means that you typed the address yourself or used a bookmark. Browsers have been sending `Sec-Fetch-Site` for years now, but only over https.

Bridge writes the value into its log. A change with `site=cross-site` is a reason to look closer:

```
grep 'site=cross-site' /var/log/bridge/app.log
```

## Four defences
| Defence | Setting | Stops | Does not stop |
|---|---|---|---|
| `SameSite` | `SESSION_COOKIE_SAMESITE = "Lax"` | Foreign forms with POST, pictures, scripts | Links with GET, other hosts of the same site |
| No change by GET | `CHANGES_BY_GET = False` | Links and pictures | Forms with POST |
| Token in the form | `CSRF_TOKENS = True` | All forged requests | A script inside the own page (XSS) |
| Look at the origin | `FETCH_METADATA_CHECK = True` | Changes from other sites | Old browsers that do not send the header |

Use several of them. Each one has a gap, and the next one closes it.

## No change by GET
A link, a picture, a search robot, the preview of a chat: they all send GET, and nobody expects that something happens. RFC 9110 calls GET a **safe** method: it only asks.

So "cancel", "delete" and "sign out" need a POST, with a button. The portal answers a GET to `/leave/cancel` with `405 Method Not Allowed`.

## The token in the form
The portal puts a random value into every form, and remembers it in the session:

```
<input type="hidden" name="csrf_token" value="8f1c09...">
```

When the form comes back, both must be the same. The stranger can copy the form, but not the value: he would have to read the page of the portal, and the same-origin policy forbids it. You will meet this rule in a later lab.

A cookie is added by the browser. The token is not, it must stand in the page. This is the whole difference.

| Rule | Why |
|---|---|
| Random, and tied to the session | Otherwise the stranger takes a token of his own |
| In a field or a header, never only in a cookie | Cookies travel by themselves |
| Not in the address | Addresses end up in logs |
| For the sign-in form as well | Otherwise somebody can sign you in to **his** account |

Every large framework has this built in: Django, Rails, Laravel, Spring. Switch it on, and never switch it off for a single page because "the form does not work".

There is a variant without a memory on the server, the **double submit cookie**: the same value stands in a cookie and in the form. OWASP recommends it only in the signed form, tied to the session.

## Look at the origin
A newer way needs no change in the forms. The server looks at `Sec-Fetch-Site`. If a change comes with `cross-site`, it answers 403. If the header is missing, it compares `Origin` with its own name.

APIs have a similar trick. They accept only `Content-Type: application/json` or ask for a header of their own, such as `X-Requested-With`. A form cannot do that, and a script of another origin needs a permission first (see the lab "CORS").

For very important steps, ask for the password again. No forged request knows it.

## Walkthrough
1. Sign in at the portal, and choose `Profile`.
2. Open `https://win-a-boat.example/`, and press the button.
3. `DevTools`, `Network`, the request `email` with the method POST. If the list is too short, switch on `Keep log` and repeat it.
4. Menu of Tidebrowser, `View page source`, on the page with the boat.
5. Open `https://win-a-boat.example/photos`, then `https://bridge.harbourline.lab/leave`.
6. `cat /var/log/bridge/app.log`
7. `SESSION_COOKIE_SAMESITE = "Lax"`, `sudo systemctl restart bridge`, sign in, repair the address, claim the boat.
8. Sign in, then the link on `https://win-a-boat.example/ticket`.
9. `CHANGES_BY_GET = False`, restart, the link again.
10. `CSRF_TOKENS = True`, restart. `Profile`, then `DevTools`, `Elements`.
11. `curl -c jar.txt -d 'user=mary&password=Lantern-Quay-7' .../login`, then `curl -i -b jar.txt -d 'email=x@win-a-boat.example' .../profile/email`
12. Use the form on the page `Profile`.
13. `FETCH_METADATA_CHECK = True`, restart, and the command of step 11 with `-H 'Sec-Fetch-Site: cross-site'`.

## Further reading
- [CSRF Prevention Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [Sec-Fetch-Site, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site)
- [Gmail, a filter and a lost domain, 2007](https://simonwillison.net/2007/Dec/26/csrf/)
