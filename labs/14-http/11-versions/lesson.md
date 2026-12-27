# From HTTP/1.1 to HTTP/3

## What you'll learn
- What all versions have in common
- Why HTTP/1.1 queues, and how HTTP/2 and HTTP/3 solve that
- How a browser and a server choose a version
- Why the best version depends on the line

## A short history

| Version | Year | New |
|---|---|---|
| 0.9 | 1991 | One line for the request, only `GET`, no headers |
| 1.0 | 1996 | Headers, status codes, `POST`. One connection for each file |
| 1.1 | 1997 | `Host` is required, connections stay open, chunks |
| 2 | 2015 | Binary frames, many requests at once on one connection |
| 3 | 2022 | The same idea on **QUIC** instead of TCP |

**The meaning did not change.** `GET`, `404` and `Content-Type` are the same in every version. This is why the standard has one common part (RFC 9110) and one small part for each version. If you can read HTTP/1.1, you understand the others.

## HTTP/1.1: the queue
On one connection, there is only one request at a time. The next one has to wait for the answer of the last one. A page with 24 pictures would take for ever.

So browsers use a trick: they open up to **six connections** to the same site. The first six files start, and the other 18 wait. In the DevTools you see it under `Timing`: "Waiting for a free connection". Every connection costs its own start: one round trip for TCP, and one or two for TLS.

In those years, people glued many pictures into one large file, to save requests. With HTTP/2 this is not needed any more.

## HTTP/2: many streams on one line
HTTP/2 cuts every message into small **frames**. Each frame has the number of its **stream**. So pieces of many answers can be mixed on one connection, and the other side sorts them again. This is called **multiplexing**.

| Frame | Carries |
|---|---|
| `SETTINGS` | The limits of each side |
| `HEADERS` | Method, path, status, all headers |
| `DATA` | The body |
| `WINDOW_UPDATE` | I have room for more |
| `RST_STREAM` | Stop this one stream |
| `GOAWAY` | I will close soon, no new requests please |

Streams of the client have **odd** numbers: 1, 3, 5. Stream 0 is for the connection itself.

What you see differently:

- All names of headers are in **small letters**.
- The first line is gone. Its parts are fields with a colon in front: `:method`, `:scheme`, `:authority`, `:path`, and in the answer `:status`. `:authority` takes the place of `Host`.
- There is no text after the status, only `200`.
- Headers are packed (**HPACK**). What was sent once is sent as a number the next time.
- No `Connection`, no `Transfer-Encoding`.

Browsers speak HTTP/2 only over https.

## HTTP/3: when packets get lost
TCP promises that all bytes arrive in order. If one packet is lost, everything behind it has to wait until it was sent again. On HTTP/2 all files share one connection. So one lost packet stops **all** of them. This is called **head-of-line blocking**.

HTTP/3 leaves TCP. It runs on **QUIC**, a protocol over UDP. QUIC knows the streams. A lost packet stops only the file that it belongs to. And QUIC starts faster, because the greeting and the encryption happen together, in one round trip. When you leave the house and your phone changes from Wi-Fi to mobile, the connection can even live on.

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Runs on | TCP | TCP | QUIC over UDP |
| Encryption | Optional | In browsers always | Always |
| Connections | Up to 6 | 1 | 1 |
| A lost packet stops | 1 of 6 | everything | 1 file |

On a good line, HTTP/2 and HTTP/3 are almost equal. On a bad line, the difference is large.

## How they agree
**HTTP/2: ALPN.** At the start of the TLS connection, the client sends a list of the versions that it knows. The server picks one. This costs no extra time.

```
* ALPN: curl offers h2,http/1.1
* ALPN: server accepted h2
```

`h2` means HTTP/2 over TLS, `http/1.1` is the old one, and `h3` is HTTP/3.

**HTTP/3: Alt-Svc.** A browser cannot know if a server listens on UDP. So it begins with HTTP/2, and the server sends an invitation:

```
alt-svc: h3=":443"; ma=86400
```

It means: I also speak h3 on port 443, and you may remember that for 86400 seconds. The next request goes over HTTP/3. If UDP is blocked, for example by the firewall of a company, the browser goes back to HTTP/2, and you never notice.

With curl you can choose:

```
curl --http1.1 https://...
curl --http2 https://...
curl -s -o /dev/null -w '%{http_version}\n' https://...
```

There is also `--http3`, but the curl of many systems is built without it.

## What it means for security
- Many tools show you HTTP/1.1 text, even when the browser speaks HTTP/2. That is fine, because the meaning is the same.
- Often a proxy in front speaks HTTP/2 with the visitor and HTTP/1.1 with the server behind it. Mistakes in this translation led to new kinds of request smuggling.
- One connection can carry thousands of streams. In 2023, attackers opened streams and cancelled them at once, again and again, and overloaded servers with it. Updated servers count such cancellations.
- A firewall that inspects only TCP is blind for QUIC.

## Walkthrough
1. Open the page and read the sentence at the top.
2. `curl -I https://wall.harbourline.lab/`
3. Press the button for reloading.
4. `curl -v https://wall.harbourline.lab/ -o /dev/null`
5. The same output, the lines with `[HTTP/2]`.
6. `curl -i --http1.1 https://wall.harbourline.lab/`
7. Number 4 with `oldwall`.
8. F12, open the page, scroll down in the list, click `24.svg`, tab `Timing`.
9. Protocol Race, `Start`.
10. Move the second slider to the right, `Start`.
11. Move the third slider to the right, `Start`.
12. `curl -v https://wall.harbourline.lab/tile/1.svg https://wall.harbourline.lab/tile/2.svg -o /dev/null -o /dev/null`
13. The second tab of the Protocol Race.

The race is a small model, not a measurement. Real numbers depend on many more things, but the order is the same.

## Further reading
- [Evolution of HTTP, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP)
- [RFC 9113, HTTP/2](https://www.rfc-editor.org/rfc/rfc9113)
- [RFC 9114, HTTP/3](https://www.rfc-editor.org/rfc/rfc9114)
