# Caches and CDNs

The fastest answer is one that nobody has to make again. Let nginx remember answers, use a CDN, see old data come out of a cache, and then close a hole that shows the account of one customer to everybody.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/05-caches-and-cdns) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A memory for nginx

### 1. The application says how long its answers may be kept. For how many seconds may the list `https://moorings.harbourline.lab/api/v1/ports` be stored?

The application knows best how fast its data gets old. Ports do not move, so their list may be kept for a long time. It says so in a header, and every cache on the way reads it.

- `curl -I https://moorings.harbourline.lab/api/v1/ports`
- Look at the line `cache-control`. The number behind `max-age=` counts seconds.

**Answer:** `3600`

### 2. Set up a cache in nginx for everything under `/api/v1/`. Show its state in a header `X-Cache-Status`

Everybody may keep the list, but nobody does it yet. Set up a cache on web01. It needs a place for the copies, and a rule that says for which addresses it is used.

```
sudo sed -i '1a proxy_cache_path /var/cache/nginx/moorings levels=1:2 keys_zone=moorings:10m max_size=200m inactive=60m;\n' /etc/nginx/sites-available/moorings
sudo sed -i 's#^    \# everything else: the application#    location /api/v1/ {\n        proxy_pass http://moorings_app;\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;\n        proxy_cache moorings;\n        proxy_cache_valid 200 30s;\n        add_header X-Cache-Status $upstream_cache_status;\n    }\n\n&#' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
curl -I https://moorings.harbourline.lab/api/v1/ports
```

### 3. Ask for `/api/v1/ports` until the answer comes from the cache

The first visitor pays the price: his request goes all the way to the database. The second one gets the copy.

```
curl -I https://moorings.harbourline.lab/api/v1/ports
curl -I https://moorings.harbourline.lab/api/v1/ports
```

### 4. Open the trace of this answer in Wake. How many services had to work for it?

A trace shows what a cache is worth. Compare the two traces of the ports: the first one, and the one from the cache.

- Open the newest trace of `/api/v1/ports` in Wake.
- It has one single line. The tag `cache` says HIT.

**Answer:** `1`

### 5. The copies lie below `/var/cache/nginx`. Each file contains a line `KEY:`. How does the key of the ports end, from `/api` on?

Where are the copies, and how does nginx find the right one? Each file carries its key inside. The name of the file is a checksum of this key.

- The folder belongs to `www-data`, so you need `sudo`.
- `sudo grep -ra '^KEY' /var/cache/nginx`

**Answer:** `/api/v1/ports`

## When the copy is old

### 6. In the database, change the name of the port `FRLEH` to `Port of Le Havre`. Then ask the API again. See that it still gives the old name

Somebody corrects a name in the database. Which name do the customers see? You know the answer already from the page that was built into a file.

```
psql harbour -c "UPDATE ports SET name = 'Port of Le Havre' WHERE code = 'FRLEH'"
curl -i https://moorings.harbourline.lab/api/v1/ports
```

### 7. Empty the cache of nginx, and get the new name

One hour is a long time for a customer who is waiting. After an important change you empty the cache. The free nginx has no command for this, but it notices when its files are gone.

```
sudo find /var/cache/nginx -type f -delete
curl -i https://moorings.harbourline.lab/api/v1/ports
```

## Copies all over the world

### 8. Now the CDN: `https://www.moorings.example/static/app.css`. Which name does the CDN give itself in the header `Via`?

The name `www.moorings.example` does not lead to web01. It leads to a CDN, and the CDN asks web01 only when it has to. You see it in the headers.

- `curl -I https://www.moorings.example/static/app.css`
- Look at the line `via`.

**Answer:** `edge-london`

### 9. Get this file from the copy of the CDN, without a question to web01

A visitor in London gets the style sheet from London. web01 does not even notice. For files that never change, this is perfect.

```
curl -I https://www.moorings.example/static/app.css
curl -I https://www.moorings.example/static/app.css
```

## The wrong page in the cache

### 10. Sign in as `nora` through the CDN, and open `/account` there. Then ask for the same address **without any cookie**

Martin wanted the account page to be faster, too. Test it as a customer, and then as a stranger who has never signed in. This is a test that you should do for every site with a CDN.

```
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://www.moorings.example/login
curl -s -b jar.txt https://www.moorings.example/account
curl -s https://www.moorings.example/account
```

### 11. One word in the `Cache-Control` of this page allows every cache on the way to keep it for everybody. Which one?

The CDN did nothing wrong. It asked, and the header said: you may keep this, for everybody. The word sounds harmless, and it stands in many examples on the internet.

- `curl -sI https://www.moorings.example/account`, and read `cache-control`.
- Two parts: one word, and a time. The time alone would not be so bad.

**Answer:** `public`

### 12. Set `ACCOUNT_CACHE` in `/etc/moorings/moorings.env` so that nobody stores this page, and restart the application

The page belongs to one person, so no shared cache may keep it. With bills on it, not even the browser should. The value stands in the settings of Moorings.

```
sudo sed -i 's/^ACCOUNT_CACHE=.*/ACCOUNT_CACHE=private, no-store/' /etc/moorings/moorings.env
sudo systemctl restart moorings
```

### 13. The old copy is still in the CDN! Delete it, and prove that a stranger gets nothing any more

The program is right now, and the stranger still reads the page of Nora. The copy in the CDN lives for ten minutes. In real life it could be a day. Whoever repairs such a hole has to do both.

```
curl -X PURGE https://www.moorings.example/account
curl -sI https://www.moorings.example/account
```
