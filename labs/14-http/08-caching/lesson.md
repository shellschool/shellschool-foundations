# Caching: copies that make trouble

## What you'll learn
- Where copies of a page are kept, and who may see them
- How a server says for how long, with `Cache-Control`
- How `ETag` and **304** check a copy
- Why one careless line can show a private page to strangers

## Why keep copies?
The fastest request is the one that is never sent. A **cache** keeps answers and uses them again. A logo that is on every page needs to travel only once.

There are two kinds, and the difference is important:

| Kind | Where | Who gets the copies |
|---|---|---|
| **Private cache** | In your browser | Only you |
| **Shared cache** | In a proxy or a **CDN** | Everybody who asks |

A **CDN** (content delivery network) is a company with servers all over the world. They stand in front of a website, close to the visitors, and answer from their copies. Our `edge.harbourline.lab` is a small one, with one server.

## Fresh or stale
A copy is **fresh** as long as its time is not over. Then the cache uses it without asking anybody. After that it is **stale**, and the cache should ask the server first.

The server sets the time:

```
Cache-Control: max-age=3600        fresh for 3600 seconds, one hour
Expires: Wed, 18 Nov 2026 10:14:06 GMT      the old way, a fixed date
```

If both are there, `max-age` wins. And if there is neither? Then the cache may **guess**. Usually it takes 10 percent of the time since `Last-Modified`. A file that was not touched for 100 days is kept for 10 days. Do not leave it to the guess.

Useful numbers: 3600 is an hour, 86400 a day, 2592000 are 30 days, 31536000 is a year.

## The words of Cache-Control

| Word | Meaning |
|---|---|
| `max-age=N` | Fresh for N seconds |
| `s-maxage=N` | The same, only for shared caches |
| `no-cache` | You may keep it, but **ask before every use** |
| `no-store` | Do **not keep** it at all |
| `private` | Only the browser may keep it, no shared cache |
| `public` | Everybody may keep it |
| `must-revalidate` | When it is stale, never use it without asking |
| `immutable` | It will never change, do not even ask at a reload |

`no-cache` does not mean "no cache". This is the most frequent mistake.

A good plan for a website:

| What | Line |
|---|---|
| Pages for everybody | `no-cache` |
| Pages for one person | `private, no-store` |
| Files with a version in the name, such as `app.4f1c.css` | `max-age=31536000, immutable` |
| Files without a version | A short time, for example `max-age=3600` |

The version in the name is a good trick: when the file changes, its address changes. So nobody ever has an old copy under the new name.

## Has it changed?
A stale copy is not lost. The browser can ask if it is still good. For this the server gives every version a name, the **ETag**:

```
HTTP/1.1 200 OK
ETag: "3f9a01"
Last-Modified: Sun, 01 Nov 2026 03:00:00 GMT
```

The browser sends it back. If nothing has changed, the server answers without a body:

```
GET /static/app.css HTTP/1.1          HTTP/1.1 304 Not Modified
If-None-Match: "3f9a01"               ETag: "3f9a01"
```

The copy is fresh again, and only a few bytes were sent. Without an ETag, the browser uses the date: `If-Modified-Since`. If the ETag begins with `W/`, it is **weak**: the content means the same, but the bytes may differ, for example because of compression.

With curl:

```
curl -I https://shop.harbourline.lab/static/app.css
curl -i -H 'If-None-Match: "3f9a01"' https://shop.harbourline.lab/static/app.css
```

The quotes belong to the ETag. So put single quotes around the whole header.

## Reloading

| You do | The browser does |
|---|---|
| Click a link, or Enter in the address bar | Uses fresh copies without asking |
| Reload (F5) | Asks for the page, with `If-None-Match` or `max-age=0` |
| Reload without cache (Ctrl+F5) | Forgets the copies, and loads everything again |
| Tick `No cache` in the DevTools | The same, as long as the DevTools are open |

If a page looks wrong only on your computer, try the third line first.

## The shared cache
A shared cache looks at the method and the address. It does **not** look at who you are. Watch what happens if a private page gets in:

1. Miso opens `/account`. The cache does not know it, asks the shop, and gets Miso's page.
2. The answer says `max-age=2592000`. The cache keeps it, as it was told.
3. A stranger opens `/account`. The cache has a copy, and gives it to him.

The shop is not even asked. No password was stolen, nothing was broken into. This has happened to large companies. The protection is one line: `Cache-Control: private, no-store`.

Most CDNs say what they did, in a header such as `X-Cache: HIT` or `MISS`, or `CF-Cache-Status`. `Age` says how many seconds old the copy is. A tester signs in, opens a private page, and then asks for the same address without a cookie.

**Deleting from the cache.** After a repair, the wrong copies are still there. Every CDN has a button or a command to delete them. Ours understands an extra method, as many caches do: `curl -X PURGE https://edge.harbourline.lab/account`. Only computers of our own network may use it. The copies in the browsers of the visitors cannot be deleted by anybody but them.

## Caching in nginx

```
server {
    location / {
        proxy_pass http://127.0.0.1:3000;
    }
    location /static/ {
        expires 1h;
        proxy_pass http://127.0.0.1:3000;
    }
}
```

`expires 1h;` writes `Expires` and `Cache-Control: max-age=3600`. It **replaces** the `Cache-Control` that the application sent. If it stands directly in `server`, it counts for every page, also for the ones that said `no-store`. That is what Marble did.

After a change: `sudo nginx -t`, then `sudo systemctl reload nginx`.

## Walkthrough
1. Open the page in Tidebrowser, then `curl -s https://shop.harbourline.lab/products/3 | grep price`.
2. DevTools, panel Network. Click into the address bar, press Enter.
3. `curl -I https://shop.harbourline.lab/products/3`
4. Menu with the three dots, `Reload everything (without cache)`.
5. Read the ETag with `curl -I`, then send it with `If-None-Match`.
6. `curl -I https://edge.harbourline.lab/products`, twice.
7. Sign in at the edge, in the browser.
8. `curl https://edge.harbourline.lab/account`
9. Move the line `expires` into `location /static/`, and change it to `1h`. Test, reload, `curl -I` for both addresses.
10. `curl -X PURGE https://edge.harbourline.lab/account`
11. `curl -I https://edge.harbourline.lab/account`
12. DevTools, Storage, HTTP cache: `+1 hour`. Then open the shop again.

## Further reading
- [HTTP caching, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
- [RFC 9111, HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111)
- [expires, in the manual of nginx](https://nginx.org/en/docs/http/ngx_http_headers_module.html)
