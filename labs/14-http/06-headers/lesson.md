# Headers, the small print

## What you'll learn
- The most important headers of requests and answers
- How a browser and a server agree on language and format
- What your browser tells every site about you
- Why no header from a client can be trusted, and what that means for `X-Forwarded-For`

## What a header is
A header is one line: a name, a colon, a value.

```
Content-Type: text/html; charset=utf-8
```

- Upper and lower case do not matter in the **name**. HTTP/2 and HTTP/3 send all names in small letters.
- Many values have a main part and **parameters** behind a semicolon.
- Some headers hold a list, separated by commas. They may also appear on several lines, with the same meaning. The exception is `Set-Cookie`: every cookie has its own line.
- Unknown headers are ignored. So anybody can invent one. In the past, invented names began with `X-`. This rule was given up in 2012 (RFC 6648), but the old names are still here.

With curl:

```
curl -H 'X-Berth: 5' https://echo.harbourline.lab/headers     add one
curl -H 'Accept: application/json' https://...               replace one that curl sends
curl -H 'User-Agent:' https://...                            send without it
curl -I https://...                                           see only the headers of the answer
```

## Headers of the request

| Header | Says |
|---|---|
| `Host` | Which site do I want? |
| `User-Agent` | Which program am I? |
| `Accept` | Which formats can I read? |
| `Accept-Language` | Which languages do I like? |
| `Accept-Encoding` | Which compression can I unpack? |
| `Referer` | From which page do I come? |
| `Authorization`, `Cookie` | Who am I? |
| `Content-Type`, `Content-Length` | What is in my body, and how long is it? |

`Referer` is spelled wrong. The correct word is referrer. The mistake was in the standard, and nobody could repair it later.

With these lines your browser tells a lot: your language, your system, and the page before. If the address of that page contains something secret, the next site can read it. Modern browsers therefore send only the name of the site to strangers, not the whole address.

## Headers of the answer

| Header | Says |
|---|---|
| `Content-Type` | What kind of data is this? |
| `Content-Length` | How many bytes? |
| `Content-Language`, `Content-Encoding` | In which language, how compressed? |
| `Date`, `Last-Modified` | When was it sent, when was it changed? Always in GMT |
| `Location` | Go there |
| `Set-Cookie` | Keep this, and send it back |
| `Cache-Control`, `ETag`, `Vary` | How long may you keep it? |
| `Server`, `X-Powered-By` | Which programs work here? |

The last two are gifts for an attacker. `X-Powered-By: PHP/8.1.2` saves him the search for the right list of known holes. Hiding it does not make an old version safe. It makes the search slower.

## Asking for a version
One address can have several versions, for example a page in English and in German. The client says what it likes, and the server chooses. This is called **content negotiation**.

```
Accept-Language: it, en;q=0.5, fr;q=0.8
```

The letter **q** is a weight from 0 to 1. Without a q, it is 1. This visitor likes Italian best, then French, then English. The order in the line does not matter.

If nothing fits, a server may send its standard version, or answer **406 Not Acceptable**.

A cache between you and the server must know that one address has several versions. Otherwise a visitor from France gets the German page of the visitor before. The header `Vary` lists the request headers that the answer depends on:

```
Vary: Accept, Accept-Language
```

## Headers can lie
**Everything in a request was written by the client.** HTTPS makes sure that nobody changes it on the way. It does not make sure that it is true.

- `User-Agent: Dockhand/1.3` costs a few letters.
- `Referer` can be any address, or missing.
- `X-Forwarded-For` needs a closer look.

## The address of the visitor
A program behind a proxy has a problem. All connections come from the proxy, so all visitors seem to have the same address. The proxy helps, and writes the real address into a header:

```
visitor 10.20.4.44  ->  nginx  ->  application
                        X-Forwarded-For: 10.20.4.44
```

If there are several proxies, each adds an address at the **end** of the list. `X-Forwarded-For` is a habit, not a standard. The standard is called `Forwarded` (RFC 7239), and it is used less.

Now think like a tester. What happens if the visitor sends this header himself?

```
curl -H 'X-Forwarded-For: 10.20.4.5' https://port.harbourline.lab/control
```

nginx passes unknown headers on without looking. If the application believes the first address in the list, the visitor can be anybody. He passes filters, he blames others in the log, and he gets around a limit of tries per address.

**The repair.** The first proxy that belongs to you must overwrite the header with what it really sees:

```
location / {
    proxy_pass http://127.0.0.1:9000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
}
```

In many guides you find `$proxy_add_x_forwarded_for` instead. This variable **keeps** what the client sent, and adds the real address at the end. It is right only if the application reads the list from the end, and knows how many proxies are yours.

And an address alone is a weak key. The control room should also need a password.

## Changing nginx
1. Edit the file: `sudo nano /etc/nginx/sites-available/port`. Save with Ctrl+O and Enter, leave with Ctrl+X.
2. Test it: `sudo nginx -t`
3. Let nginx read it again: `sudo systemctl reload nginx`

Without step 3, nothing changes. Helpful lines for headers:

| Line | Effect |
|---|---|
| `proxy_set_header Name value;` | Changes the **request** on its way to the application |
| `proxy_hide_header Name;` | Removes a header from the **answer** |
| `add_header Name value;` | Adds one to the answer |

One trap: if a `location` has a `proxy_set_header` of its own, it forgets all those of the `server` around it.

## Walkthrough
1. `curl -I https://port.harbourline.lab/`
2. `curl -H 'X-Berth: 5' https://echo.harbourline.lab/headers`
3. `curl -H 'Accept: application/json' https://port.harbourline.lab/notice`
4. Add `-H 'Accept-Language: de'`.
5. The same with the line from the task.
6. `curl -I https://port.harbourline.lab/notice`
7. Click in Tidebrowser, and read the request headers in the DevTools.
8. `curl -A 'Dockhand/1.3' https://port.harbourline.lab/berths`
9. `curl https://port.harbourline.lab/control`
10. `curl -H 'X-Forwarded-For: 10.20.4.5' https://port.harbourline.lab/control`
11. Add the line with `proxy_set_header`, test, reload.
12. Repeat number 10.
13. Add `proxy_hide_header X-Powered-By;`, reload, and look with `curl -I`.

## Further reading
- [HTTP headers, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers)
- [X-Forwarded-For, with its dangers, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For)
- [ngx_http_proxy_module, nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)
