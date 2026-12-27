# The web forgets you

## What you'll learn
- Why HTTP does not know that two requests come from the same person
- What a cookie is, and which two headers carry it
- How to keep, read, change and delete cookies with curl and in the DevTools
- What a server may believe, and what it may not

## HTTP has no memory
In the module "HTTP in depth" you saw that one request gets one answer. Then it is over. The next request starts from zero. This is called **stateless**: the protocol carries no memory from one request to the next.

This is good for servers. Any server of a big site can answer any request. But it is strange for people: you tell a page your name, and one click later it asks who you are.

You could think of the IP address as a memory. It does not work. A whole office uses one address, and a phone changes its address on the way home.

## What a cookie is
A **cookie** is a small note. The server writes it, the browser keeps it, and the browser shows it again at every visit.

1. The server answers and adds a header: `Set-Cookie: visits=1`
2. The browser stores the name `visits` and the value `1`, together with the name of the server.
3. The next request to this server carries `Cookie: visits=1`.
4. The server reads it, and can answer with `Set-Cookie: visits=2`.

```
HTTP/2 200
set-cookie: visits=1; Path=/
set-cookie: lang=en; Path=/; Max-Age=2592000

GET / HTTP/2
cookie: visits=1; lang=en
```

| Header | Direction | Holds |
|---|---|---|
| `Set-Cookie` | Server to browser | **One** cookie per line, with rules behind it |
| `Cookie` | Browser to server | All fitting cookies in one line, only names and values |

Look at the difference. The rules (`Path`, `Max-Age` and others) go only to the browser. The server never gets them back. The next two labs are about these rules.

The cookie is not a program. It cannot read your files, and it does nothing by itself. It is a text of at most 4096 bytes. The browser sends it only to the site that it came from. Another site never sees it.

## What cookies are good for
| Use | Example |
|---|---|
| Settings | Language, dark colours |
| A shopping cart | The number of the cart |
| Being signed in | The number of your **session**. This is the most important one, see the lab "Sessions on the server" |
| Counting and advertising | A number for your browser, see the lab "Third-party cookies" |

## Cookies with curl
curl forgets everything after each command, unless you tell it to remember.

| Command | Does |
|---|---|
| `curl -i URL` | Shows the headers, and with them every `Set-Cookie` |
| `curl -b 'visits=7' URL` | Sends this cookie |
| `curl -c jar.txt URL` | Writes the cookies that arrive into a file, the **cookie jar** |
| `curl -b jar.txt URL` | Sends the cookies from this file |
| `curl -b jar.txt -c jar.txt URL` | Both: read, send, and store the new ones |

The option `-b` takes a text with a `=` as a cookie. A text without `=` is the name of a file. The file has one line per cookie:

```
bakery.example  FALSE  /  TRUE  1797585246  lang  en
```

These are the host, "also for hosts below it", the path, "only over https", the end as a Unix time (0: a session cookie), the name and the value.

## Cookies in the DevTools
In Tidebrowser, open the `DevTools` and choose `Storage`, then `Cookies`. In Chrome and Edge the panel is called `Application`, in Firefox and Safari `Storage`. You see a table with every cookie and its rules. Click a value to change it. The small cross at the end of the line deletes the cookie.

In the panel `Network`, each request has a tab `Cookies`. It shows what was sent, what came, and what was held back.

The menu of Tidebrowser has `Close and reopen the browser`. Cookies without a date are gone afterwards. This is the original idea. A real browser that opens your last tabs again usually keeps them, too.

## The visitor owns the cookie
The note lies on the computer of the visitor. So the visitor can read it, change it, copy it and delete it. No warning reaches the server.

> A server may never believe a value only because it comes from a cookie.

| Bad | Better |
|---|---|
| `discount=50` | The discount stands in the database of the server |
| `role=customer` | The server looks up the role |
| `user=lily` | A long random number that only the server can translate |

If the value must be in the cookie, the server can add a **seal** (a signature). It is calculated from the value and a secret key. `points=40.Zx8c...`: change the 40, and the seal does not fit any more. Everybody can still read the value. A seal is no envelope.

This mistake has a number in the list of weaknesses: CWE-565, reliance on cookies without validation.

## Walkthrough
1. `curl -d 'name=Lily' https://ferry.harbourline.lab/hello`
2. `curl https://ferry.harbourline.lab/who`
3. `curl -i https://ferry.harbourline.lab/`
4. Count the lines with `set-cookie`.
5. `curl -b 'visits=7' https://ferry.harbourline.lab/`
6. `curl -b jar.txt -c jar.txt https://ferry.harbourline.lab/`, three times.
7. Divide the number behind `Max-Age` by 86400, the seconds of a day.
8. Open the ferry in Tidebrowser and reload.
9. `DevTools`, `Storage`, `Cookies`. Click the value of `visits`. Then reload.
10. Open `/ticket`, change `discount` to 50, reload.
11. Open `/points`, change the value of `points`, reload.
12. Menu of Tidebrowser, `Close and reopen the browser`. Then look at the cookies again.

## Further reading
- [Using HTTP cookies, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies)
- [RFC 6265, HTTP State Management Mechanism](https://www.rfc-editor.org/rfc/rfc6265.html), and its successor, the draft [6265bis](https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/)
- [curl and cookies](https://curl.se/docs/http-cookies.html)
