# Set-Cookie: where and how long

## What you'll learn
- How a `Set-Cookie` line is built
- How long a cookie lives: session, `Max-Age`, `Expires`
- Which pages and which hosts get it: `Path` and `Domain`
- How to see why a browser refused a cookie
- How to delete a cookie from the server

## One line, many rules

```
Set-Cookie: sign=open; Domain=bakery.harbourline.lab; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Lax
```

First the name, a `=`, and the value. Behind it, separated by semicolons, the **attributes**. Their order does not matter, and big or small letters do not matter either. The browser ignores a word that it does not know. So a spelling mistake makes no noise. It only makes your rule disappear.

| Attribute | Question | Lab |
|---|---|---|
| `Max-Age`, `Expires` | How long? | This one |
| `Path` | Which pages? | This one |
| `Domain` | Which hosts? | This one |
| `Secure`, `HttpOnly`, `SameSite` | Who may see it, and when? | The next one |
| `Partitioned` | A separate jar for every site around it | "Third-party cookies" |

A name may not contain spaces, `=`, `;` or `,`. A value should not contain spaces, commas, semicolons, quotes or letters such as "é". Programs encode such values, for example with percent signs.

## How long does it live?
| In the line | The cookie ends |
|---|---|
| Nothing | When the browser is closed. The DevTools say `Session` |
| `Max-Age=3600` | After 3600 seconds |
| `Max-Age=0` | At once |
| `Expires=Wed, 18 Nov 2026 12:00:00 GMT` | At this moment, always in GMT |
| Both | **`Max-Age` wins** |

`Max-Age` is easier, because you do not have to calculate a date, and it does not matter if the clock of the visitor is wrong.

There is an upper limit: **400 days**. If you ask for more, the browser cuts it down. The new standard recommends this limit, and Chrome has had it since 2022. Safari is stricter with cookies that a script sets: seven days. At each visit a site may set the cookie again, and then the time begins from the start.

"Session cookie" is a word with two meanings. Here it means: a cookie without an end date. Later you will meet the cookie that holds the number of your session. That one can have an end date or not.

## Which pages get it?
`Path=/oven` means: the page `/oven`, and everything under `/oven/`.

| Address | Does it get the cookie? |
|---|---|
| `/oven` | Yes |
| `/oven/show` | Yes |
| `/ovenware/show` | No. It must continue with a slash |
| `/show` | No |

Without `Path`, the browser takes the folder of the page that set the cookie. If `/oven/bake` sets it, the path is `/oven`. This surprises many people: the cookie seems to be lost on the start page. So write `Path=/`, unless you have a reason.

`Path` is **no protection**. Pages of the same site can still get at the cookies of each other. It only saves traffic and keeps things tidy.

## Which hosts get it?
| In the line, sent by `bakery.harbourline.lab` | Who gets it |
|---|---|
| No `Domain` | Only `bakery.harbourline.lab`, exactly this host |
| `Domain=bakery.harbourline.lab` | This host, and all hosts below it, such as `window.bakery.harbourline.lab` |
| `Domain=harbourline.lab` | All hosts of the company |
| `Domain=window.bakery.harbourline.lab` | Refused. A host may name itself or a parent, not a child |
| `Domain=sea-kitchen.example` | Refused. This belongs to somebody else |
| `Domain=lab` | Refused. This is an ending that many owners share |

Look at the first two lines. Writing the own name into `Domain` makes the cookie **wider**, not narrower. In the DevTools you see it at the dot in front: `.bakery.harbourline.lab`.

For the last line the browsers have a list, the **Public Suffix List**. It knows that `co.uk`, `com.au` or `github.io` are not one owner.

A wide cookie is a risk. Every host under this name can read it and overwrite it, also the forgotten test server of the marketing team. Leave `Domain` out if you can.

Cookies do not care about the port. `https://bakery.harbourline.lab:8443` gets the same cookies.

## When the browser says no
The server never hears whether its cookie was accepted. Look on the side of the browser:

1. `DevTools`, `Network`. Click the request that brought the cookie.
2. The tab `Cookies` shows each `Set-Cookie` line. A refused one has the reason next to it.

In Chrome, the reason is a small yellow triangle in the same tab. In Firefox, it is a message in the console.

## Deleting a cookie
There is no command for it. The server sends the same cookie once more, with an end in the past:

```
Set-Cookie: sign=; Domain=bakery.harbourline.lab; Path=/; Max-Age=0
```

A cookie is known by three things together: **name, domain and path**. If one of them is different, the browser sees another cookie. Then you have two of the same name, and both are sent. This is one of the most common mistakes when a sign-out does not work.

## Walkthrough
1. Write `colour=blue; Path=/` into the field, and press `Bake it`.
2. `DevTools`, `Storage`, `Cookies`. Read the column `Expires / Max-Age`.
3. Menu of Tidebrowser, `Close and reopen the browser`.
4. `theme=dark; Path=/; Max-Age=3600`
5. In `Storage`, press `+1 hour`, or `+10 min` more than six times.
6. Bake the line from the task. Read the date in `Expires / Max-Age`.
7. `forever=1; Path=/; Max-Age=315360000`. Compare the date with today.
8. `oven=hot; Path=/oven`. Then follow the links at the bottom of the page.
9. Open `https://bakery.harbourline.lab/oven/`. Bake `tray=2`. Read the column `Path`.
10. `sign=open; Path=/; Domain=bakery.harbourline.lab`. Then open the page of the window.
11. `x=1; Domain=sea-kitchen.example`. Then `Network`, the request `bake`, `Cookies`.
12. `x=1; Domain=lab`
13. `sign=; Path=/; Domain=bakery.harbourline.lab; Max-Age=0`

## Further reading
- [Set-Cookie, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
- [6265bis, the draft of the new cookie standard](https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/)
- [The Public Suffix List](https://publicsuffix.org/)
