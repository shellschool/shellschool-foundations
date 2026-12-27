# Case file: the wrong account

Wednesday morning, three calls at once. A customer sees the bills of another one, the portal stumbles again and again, and a booking has appeared that nobody made. Find the three causes in the three layers, and put everything right.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/17-web-architecture/15-the-wrong-account) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## First call: the wrong name

### 1. **First call.** Repeat what happened to Owen: sign in as `nora` and open `/account`. Then ask for it **without a cookie**, and get her page

The most urgent one first: data of a customer is shown to others, perhaps at this very moment. Owen was not at fault, he only opened his account. Can you repeat it?

```
curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
curl -s -b jar.txt https://moorings.harbourline.lab/account
curl -s https://moorings.harbourline.lab/account
```

### 2. Open the trace of this second request. Which service alone gave the page to a stranger?

You can repeat it, so it is half solved. Now the layer. If Moorings had made this page, it would have looked for a cookie. Did it?

- Open the newest trace of `GET /account` in Wake.
- It has only one line. The tag `cache` explains why.

**Answer:** `nginx`

### 3. Moorings says `private, no-store` for this page. One directive in the settings of nginx makes it deaf. Which one?

Moorings does it right. It writes `private, no-store` into the header of this page, and every cache should obey. This one has been told not to listen. Look for a comment with yesterday's date.

- `cat /etc/nginx/sites-available/moorings`, and read `location /`.
- One line names the headers that nginx shall not look at.

**Answer:** `proxy_ignore_headers`

### 4. Repair it: a stranger is sent to the sign-in page again. Do not forget the copies that exist already

Take out the cause, and nothing else. Then think of the copies that were made before. You know this trap from the lab about caches.

```
sudo sed -i '/proxy_ignore_headers/d' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
sudo find /var/cache/nginx -type f -delete
curl -I https://moorings.harbourline.lab/account
```

### 5. The cache itself is a good idea. Show that `/api/v1/ports` still comes from it

You could have switched off the whole cache. Then Tyler would call again, because everything is slow. So check that the good part still works: pages for everybody still come from the cache.

```
curl -I https://moorings.harbourline.lab/api/v1/ports
curl -I https://moorings.harbourline.lab/api/v1/ports
```

## Second call: it stumbles

### 6. **Second call.** Read the error log of nginx: `/var/log/nginx/moorings.error.log`. One of the servers behind it never answers. Which port?

Errors all the time, and still nobody gets an error page. That sounds like one of several servers. nginx writes down each time it could not connect.

- `tail /var/log/nginx/moorings.error.log`. If the file does not exist, load some pages first.
- Look behind `upstream:`. It is always the same address.

**Answer:** `8003`

### 7. Nothing is running there. Take this server out, and see that the start page works

Martin added a third server for busy days, but never started it. `sudo ss -tlnp` shows nobody at this port. Each time nginx knocks at a dead door first, and writes an error.

```
sudo sed -i '/127.0.0.1:8003/d' /etc/nginx/sites-available/moorings
sudo nginx -t && sudo systemctl reload nginx
curl -I https://moorings.harbourline.lab/
```

## Third call: 14 tons of scrap

### 8. **Third call.** Find the booking with the scrap metal in the table `bookings`. At what time tonight was it made? Hours and minutes

The last call sounds like a mistake of the customer. But look at the facts first. The booking has a time, and a time is a thread that you can pull.

- `psql harbour -c "SELECT id, customer_id, cargo, weight_kg, note, created_at FROM bookings ORDER BY created_at"`
- Look for `scrap metal`. The note is strange, too.

**Answer:** `02:14`

### 9. Look for this minute in the access log of nginx. From which address did the booking come?

Now go to the outermost layer with this time. nginx writes the address of every visitor. A new booking over the API is a `POST` with the status 201.

- `grep '02:14' /var/log/nginx/moorings.access.log`
- The address stands at the beginning of the line.

**Answer:** `203.0.113.77`

### 10. The journal of the two copies knows with which key he came in. What is the **name** of the key?

The API lets nobody book without a key. nginx does not know which one it was. Moorings does. The status and the time lead you to the right line.

- `journalctl -u moorings-1 -u moorings-2 --since '2026-11-18 02:00' --until '2026-11-18 03:00'`
- Look for `POST /api/v1/bookings 201`. Behind `user=` stands the name of the key.

**Answer:** `old test key`

### 11. Where did he find it? Look at what else this address asked for, some minutes before. Which path gave it away?

Nobody guesses a key. So he read it somewhere. Follow the address back in time: what did it ask for, and what did it get?

- `grep 203.0.113.77 /var/log/nginx/moorings.access.log`
- Five minutes earlier it tried a list of names. Most of them are 404. One old file is 200.

**Answer:** `/static/app.js.old`

## Clean up

### 12. Switch this key off: table `api_keys`, column `active`. Then try it: `mk_test_000001` must get a 401

First close the door: the key must stop working. Do not delete the row, because its name explains the lines in the log. Then try the key, as he would.

```
psql harbour -c "UPDATE api_keys SET active = false WHERE name = 'old test key'"
curl -i -H 'Authorization: Bearer mk_test_000001' https://moorings.harbourline.lab/api/v1/bookings
```

### 13. Take the file out of the web root, and prove that it is gone

The place where the key was found must go, too. Somebody else may be reading it at the moment. And look at the folder: is there anything else that ends in `.old` or `.bak`?

```
sudo rm /srv/www/moorings/static/app.js.old
curl -I https://moorings.harbourline.lab/static/app.js.old
```

### 14. Delete the booking that nobody made. Only this one

The booking blocks 14 tons on a ship that others could use. You have written down its facts, so it may go now. Look with `SELECT` first, then replace the word by `DELETE`.

```
psql harbour -c "DELETE FROM bookings WHERE cargo = 'scrap metal'"
```
