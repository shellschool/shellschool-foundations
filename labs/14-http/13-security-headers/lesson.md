# Security headers

## What you'll learn
- Which attacks a browser can stop, if the server asks for it
- The six headers that every site should send
- How to write a first Content Security Policy
- How to set headers in nginx, and the trap with `add_header`

## The browser as a guard
Some attacks do not touch the server at all. They happen in the browser of the visitor. Only the browser can stop them, but it does not know what is normal for your site. **Security headers** tell it.

They are a second net. They do not repair a mistake in the program. They make sure that a mistake does less harm.

| Header | Good value | Stops |
|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; frame-ancestors 'none'` | Foreign scripts, injected scripts, frames |
| `X-Frame-Options` | `DENY` | Frames, in old browsers |
| `X-Content-Type-Options` | `nosniff` | Guessing the type of a file |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Addresses that leak to strangers |
| `Strict-Transport-Security` | `max-age=31536000` | Visits over http |
| `Permissions-Policy` | `camera=(), microphone=()` | Features that the site does not need |

You will also meet `X-XSS-Protection`. It is dead: browsers have removed the filter, because it caused holes of its own. Do not add it.

## Who sees where you come from?
When a page loads something from a stranger, the browser sends the header `Referer`. How much it says is decided by the `Referrer-Policy`:

| Value | A stranger gets |
|---|---|
| `no-referrer` | Nothing |
| `strict-origin-when-cross-origin` | Only `https://shop.harbourline.lab/`. This is the normal setting of browsers |
| `unsafe-url` | The whole address, with everything behind the `?` |

The last one has its name for a reason. A search for a medicine, or a link for a new password, travels to every advertising firm on the page.

## Your page in a stranger's frame
A page can show another page inside a **frame**, `<iframe src="...">`. A bad page makes the frame invisible and lays it over a button: "Click here, you have won". You click, but really you press "Order now" in your own shop, where you are signed in. This is **clickjacking**.

Two headers stop it:

```
X-Frame-Options: DENY
Content-Security-Policy: frame-ancestors 'none'
```

The second is the modern one, and it wins if both are there. `'self'` allows frames on your own pages.

## The Content Security Policy
The **CSP** is a list of places from which the page may load things.

```
Content-Security-Policy: default-src 'self'; img-src 'self' https://pictures.example; frame-ancestors 'none'
```

| Part | For |
|---|---|
| `default-src` | Everything that has no line of its own |
| `script-src`, `style-src`, `img-src` | Scripts, style sheets, pictures |
| `connect-src` | Requests of scripts (`fetch`) |
| `form-action` | Where forms may be sent |
| `frame-ancestors` | Who may show this page in a frame. Not part of `default-src` |

| Value | Means |
|---|---|
| `'self'` | The own site: same scheme, name and port |
| `https://cdn.example` | This site |
| `'none'` | Nothing |
| `'unsafe-inline'` | Scripts that stand directly in the page. This takes away most of the protection |
| `'nonce-r4nd0m'` | Only scripts that carry this random word, new for every answer |

The most important effect: with `default-src 'self'`, a script **inside** the HTML does not run. If an attacker manages to write `<script>...</script>` into your page, the browser leaves it lying there. Such an injection is called **cross-site scripting** (XSS). The real repair is to encode the text before it goes into the page.

A strict policy can break an old site. So begin with `Content-Security-Policy-Report-Only`. It blocks nothing, it only reports. The console of the DevTools shows each case.

## Never guess
Browsers used to look into a file and guess what it is. A visitor uploads "a picture" that is really HTML with a script, and the browser runs it, on your site. `X-Content-Type-Options: nosniff` says: believe the `Content-Type`, and nothing else.

## Headers in nginx

```
server {
    listen 443 ssl;
    server_tokens off;

    add_header X-Content-Type-Options nosniff always;
    add_header Content-Security-Policy "default-src 'self'; frame-ancestors 'none'" always;
    add_header Strict-Transport-Security "max-age=31536000" always;
    ...
}
```

- A value with spaces needs **double quotes** around it. The single quotes of the CSP stay inside.
- **`always`:** without this word, nginx adds the header only to good answers, not to a 404 or a 500. But error pages can be attacked as well.
- `server_tokens off;` changes `Server: nginx/1.24.0 (Ubuntu)` into `Server: nginx`.

**The trap.** `add_header` lines are inherited from `server` to `location`, but **only if the location has no `add_header` of its own**. One single line there, and all the others are gone for this location. Nothing warns you. So either write no `add_header` in a location, or repeat all of them there.

After every change: `sudo nginx -t`, `sudo systemctl reload nginx`, and then look with `curl -I`. Test a page, a file under `/static/`, and an address that does not exist.

## Walkthrough
1. `curl -I https://shop.harbourline.lab/`
2. `https://shop.harbourline.lab/search`, then `https://prizes.example/seen`.
3. Type the script into the search field.
4. Open `https://prizes.example/`.
5. `sudo nano /etc/nginx/sites-available/shop`. Change the line with `Referrer-Policy`. Then `sudo nginx -t`, `sudo systemctl reload nginx`, `curl -I`.
6. Add `add_header X-Frame-Options DENY always;`.
7. Add the line with the policy. Look at the console of the DevTools.
8. Add `add_header X-Content-Type-Options nosniff always;`.
9. `curl -I https://shop.harbourline.lab/static/app.css`
10. Delete `add_header X-Served-By web01;`.
11. `curl -I https://shop.harbourline.lab/nothing`. If something is missing, add `always`.
12. Add `add_header Strict-Transport-Security "max-age=31536000" always;`.
13. Add `server_tokens off;`.

## Further reading
- [HTTP Headers Cheat Sheet, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
- [Content Security Policy, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [add_header, in the manual of nginx](https://nginx.org/en/docs/http/ngx_http_headers_module.html#add_header)
