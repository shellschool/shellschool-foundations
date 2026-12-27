# The proxy that stops everything

## What you'll learn
- How an intercepting proxy works, also with https
- To hold, change, drop and repeat requests
- Which mistakes you find with it in a few minutes
- Why a server can never trust the browser

## Permission first
You can use everything in this lab on real systems, too. So read this first.

**Test only what belongs to you, or what the owner has allowed you in writing.** The permission says which systems, what kind of tests, and when. If you find something, you stop, write down what is needed to understand it, and report it. You do not look at the data of real people more than you must.

Here, Priya gave you the permission for one server.

## A place in the middle
A **proxy** passes messages on. Many companies have one at the door of their network. An **intercepting proxy** runs on your own computer. It shows you every message, and it lets you change it.

```
Tidebrowser  ->  Sluice (127.0.0.1:8118)  ->  quote.harbourline.lab
             <-                           <-
```

**Sluice** is an invented tool, built like the ones that testers use every day. Well-known real ones are Burp Suite, ZAP and mitmproxy. They all have the same four parts:

| Part in Sluice | What for | In other tools |
|---|---|---|
| **Intercept** | Hold a message, change it, let it pass or drop it | Intercept, Break |
| **History** | Everything that has passed | HTTP history |
| **Repeater** | Send one request again and again, with changes | Repeater, Requester |
| **Settings** | Address, certificate, what is held | Proxy settings, Options |

A program must be told to use the proxy. In Sluice, press `Connect Tidebrowser`. For curl there is an option:

```
curl -k -x http://127.0.0.1:8118 https://quote.harbourline.lab/
```

## Reading https
https is made to stop exactly this. So how can the proxy read it? It does not break anything. It makes **two** connections:

1. From the browser to the proxy, with a certificate that the proxy has just made for this name.
2. From the proxy to the real server, with the real certificate.

The browser would refuse the false certificate, if it did not trust the authority that signed it: the **Sluice Interception CA**. You (or somebody with control of your computer) must put it into the list of trust. Look at the lock while the proxy is on, and you see the other issuer.

So the lock is only as good as the list of authorities on your computer. Remove such an authority when you do not need it any more, and never give its secret key away.

curl does not know this authority. That is why it needs `-k` or `--cacert` here.

## Holding and changing
When the gate is closed, every request waits in Sluice. The browser shows that it is loading. You can:

- **Forward:** let it pass, as it is or changed.
- **Drop:** throw it away. The browser gets an error.
- **Copy to the repeater:** keep it for later.

Change what you like: the address, the headers, the body. If you change the body, Sluice corrects `Content-Length` for you.

Close the gate only for the one moment when you need it. Otherwise pages seem to hang, and the reason is you.

Answers can be held as well, with a switch in the settings. Then you can change what your own browser sees, for example switch on a button that is grey. This shows again: what happens in the browser is no protection.

## What the browser may not decide
A form has rules: a longest text, a list to choose from, a number from 1 to 2000. All of them are only kindness to the user. The request that arrives can contain **anything**.

Look for values that the server should know by itself:

| In the request | What a cheater does |
|---|---|
| `price=481` | Writes 1, or -50 |
| `role=customer` | Writes `admin` |
| `user=mira`, `/booking/501` | Writes another name or number |
| `discount=0` | Writes 100 |

The third one has a name: **IDOR**, insecure direct object reference. The server shows you a thing, and does not ask if it is yours.

The repair is always the same: **the server decides.** It takes only the choice of the visitor (port and weight), and calculates the price itself. It checks for every single thing if this visitor may see it. A hidden field, a grey button and a check in JavaScript are not security.

## Using the Repeater
Good testing means: change **one** thing, look at the answer, change the next thing.

1. Send the request unchanged, and remember the answer.
2. Try the edges: 0, a negative number, a very large one, a text, nothing.
3. Compare the status and the size. A difference tells you that the server does something with this value.

Each Send is a real request. A booking is stored every time. On a real system, talk with the owner about test data before.

## Walkthrough
1. Sluice, `Connect Tidebrowser`.
2. Reload the page in Tidebrowser. In Sluice, tab `History`, click a line.
3. Click the lock in Tidebrowser.
4. Sluice, tab `Intercept`, switch on `Hold requests`. In Tidebrowser, `Show the price`. In Sluice, `Forward`.
5. In Tidebrowser, `Book it`. Read the last line of the request.
6. Change `price=` to `1`, then `Forward`.
7. Switch `Hold requests` off. History, click the line with `/book`, `Copy to the repeater`, `Send`.
8. Change the price to `-50`, `Send`.
9. Change `kg=` to `999999`, `Send`.
10. `curl https://quote.harbourline.lab/booking/498`
11. `curl -k -x http://127.0.0.1:8118 https://quote.harbourline.lab/`
12. `nano ~/quote/settings.ini`, and write `check_price = on`.
13. Repeater, with `kg=400` and `price=1`, `Send`.
14. In Sluice, `Stop that`.

The second mistake, the bookings of other people, cannot be repaired in the settings. Somebody has to change the program. Write it into your report.

## Further reading
- [Web Security Testing Guide, OWASP](https://owasp.org/www-project-web-security-testing-guide/)
- [CWE-602, Client-Side Enforcement of Server-Side Security](https://cwe.mitre.org/data/definitions/602.html)
- [How mitmproxy works](https://docs.mitmproxy.org/stable/concepts/how-mitmproxy-works/)
