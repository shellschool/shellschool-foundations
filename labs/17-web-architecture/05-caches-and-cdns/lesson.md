# Caches and CDNs

## What you'll learn
- Where copies of an answer can be kept, and who decides about it
- How to set up a cache in nginx, and how to read `HIT` and `MISS`
- Why caches give out old data, and how to empty them
- How a cache can show private pages to strangers, and how to prevent it

## The same work, again and again
A thousand visitors ask for the list of ports. A thousand times the application asks the database, and a thousand times the same list comes out. A **cache** keeps the answer and gives it out again. You know the cache of the browser from the module about HTTP. There are more of them on the way:

```
browser --> CDN --> nginx --> application --> database
 [copy]    [copy]   [copy]      [copy]         [copy]
```

| Cache | Copies for | Good for |
|---|---|---|
| Browser | one person | files of this site |
| **CDN** | everybody in a region | files, public pages |
| Reverse proxy (nginx) | everybody | public answers of the application |
| Application (often Redis or Memcached) | everybody | results of slow calculations |
| Database | everybody | rows that are read often |

A cache for one person is called **private**. A cache for many people is called **shared**. This difference is the most important one in this lab.

## Hit and miss
- **MISS**: no copy. The question goes on to the application, and the answer is stored.
- **HIT**: there is a copy, and it is still fresh. Nobody else is asked.
- **EXPIRED**: there was a copy, but its time is over. The application is asked again.
- **BYPASS**: a rule says: do not use the copy this time.

The time is called **TTL** (time to live). The application sets it with the header `Cache-Control`:

| Value | Meaning |
|---|---|
| `public, max-age=3600` | every cache may keep it for one hour |
| `private, max-age=300` | only the browser of this visitor, for five minutes |
| `no-cache` | keep it, but ask each time whether it is still right |
| `no-store` | nobody may keep it at all |
| `s-maxage=60` | another time for shared caches |

## A cache in nginx
Two parts are needed. First a place for the copies. This line stands outside of `server`, at the top of the file:

```
proxy_cache_path /var/cache/nginx/moorings levels=1:2 keys_zone=moorings:10m max_size=200m inactive=60m;
```

| Part | Meaning |
|---|---|
| the path | the folder for the copies |
| `levels=1:2` | two levels of subfolders, because one folder with a million files is slow |
| `keys_zone=moorings:10m` | the name of this cache, and 10 MB of memory for its list |
| `max_size`, `inactive` | when old copies are thrown away |

Then the rule where to use it:

```
    location /api/v1/ {
        proxy_pass http://moorings_app;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache moorings;
        proxy_cache_valid 200 30s;
        add_header X-Cache-Status $upstream_cache_status;
    }
```

`proxy_cache_valid` counts only if the application says nothing about the time. If it sends `Cache-Control`, this wins. nginx never stores answers with `private`, `no-cache`, `no-store` or a `Set-Cookie`.

The header `X-Cache-Status` is an own invention, but a usual one. It lets you see from outside what happened.

## The key
How does the cache know that two requests want the same thing? It makes a **key** out of the request. Without other orders, nginx makes it from the target of `proxy_pass` and the address with its parameters, for example `http://moorings_app/api/v1/ports`. With `proxy_cache_key` you choose it yourself, for example `$scheme$proxy_host$request_uri`. The same key gives the same copy.

Everything that changes the answer must be part of the key. If a page exists in two languages and the language is not in the key, visitors get the language of whoever came first. The header `Vary` names request headers that belong to the key.

nginx stores each copy in a file. Its name is a checksum of the key (MD5), and the key itself stands in the first lines of the file. `sudo grep -ra '^KEY' /var/cache/nginx` lists all of them.

## Old data
A copy does not notice that the original has changed. There are three ways to live with that:

1. **Short times.** Ten seconds of cache already keep most of the work away from a busy application.
2. **Emptying.** After a change, you delete the copy. This is called a **purge**. A CDN has a button or a request for it, often with the method `PURGE`. In the free nginx you delete the files: `sudo find /var/cache/nginx -type f -delete`.
3. **New names.** `app.css?v=8` or `app.3f9a.css`. A new name is a new key, so nobody gets the old file. Most sites do this for style sheets and scripts, and then keep them for a year.

## The CDN
A **CDN** (content delivery network) is a company with servers in many cities. The name of your site leads to the nearest one. It has copies of your files, and asks your server only when it has none. Your own server is then called the **origin**.

```
$ curl -I https://www.moorings.example/static/app.css
via: 1.1 edge-london
age: 41
x-cache: HIT
```

`Age` says how many seconds old the copy is. `Via` names the proxies on the way. A CDN also takes the first blow when somebody floods the site with requests. But it can only protect an origin that cannot be reached directly by everybody.

It also reads everything: the encryption ends at the CDN. You must trust this company.

## When a cache gives away secrets
The page "My account" shows the bookings of Nora. If a shared cache keeps it under the key `/account`, the next visitor gets the bookings of Nora. This has happened to large companies, mostly after a small change of settings on a busy day. On 25 December 2015, for about an hour and a half, customers of the game shop Steam saw account pages of other people. The company explained that a wrong setting for its caches was the reason, made in a hurry because of an attack.

Rules that prevent it:

- Pages for one person get `Cache-Control: private, no-store`.
- `public` is a permission for the whole world. Write it only for things that you would print on a poster.
- After a mistake, repair the setting **and** delete the copies.
- Test it: sign in, open the page, then ask for the same address without a cookie.

## Walkthrough
1. `curl -I` shows `Cache-Control`.
2. Write the two parts from this lesson into `/etc/nginx/sites-available/moorings`. Test, reload, ask.
3. Ask for the ports twice.
4. In Wake, the line says `nginx (1)`. The tag is `cache`.
5. `sudo grep -ra '^KEY' /var/cache/nginx`
6. `UPDATE ports SET name = 'Port of Le Havre' WHERE code = 'FRLEH';`
7. Delete the files, then ask again.
8. `curl -I https://www.moorings.example/static/app.css`
9. The same once more.
10. Sign in at `https://www.moorings.example/login` with `curl -c jar.txt -d ...`. Then `/account` with `-b jar.txt`, then without.
11. `curl -I` the page, or read the settings.
12. `private, no-store`, then restart the application.
13. `curl -X PURGE https://www.moorings.example/account`, then ask without a cookie.

## Further reading
- [nginx: Content caching](https://docs.nginx.com/nginx/admin-guide/content-cache/content-caching/)
- [RFC 9111: HTTP caching](https://www.rfc-editor.org/rfc/rfc9111)
- [MDN: Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)
- [Valve: Update on Christmas issues](https://store.steampowered.com/news/19852/)
