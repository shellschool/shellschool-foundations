# CORS: doors in the wall

Our own office page may not read our own prices. The browser wants a permission from the server first. Open exactly the right doors, watch the browser ask before it sends, and see how one lazy line gives everything to a stranger.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/15-cookies/13-cors) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The first door

### 1. Open `https://office.harbourline.lab/`, and press `Show the prices of today`. Read the console. Which header is missing in the answer?

You know this error from the last lab. The server has answered, but the browser does not show it to the script. This time read the message to the end. It names exactly what it was looking for.

- Press the first button. Then `DevTools`, `Console`.
- The red line ends with: the answer has no ... header.

**Answer:** `Access-Control-Allow-Origin`

### 2. In `/srv/rates/settings.py`, allow the origin `https://office.harbourline.lab`, and restart the service `rates`. Press the button again: the prices are there

The page belongs to us, and the prices belong to us. So the prices may say: this one origin is allowed. Write the full origin, with https and without a slash at the end.

```
sudo sed -i 's|^CORS_ALLOWED_ORIGINS.*|CORS_ALLOWED_ORIGINS = ["https://office.harbourline.lab"]|' /srv/rates/settings.py
sudo systemctl restart rates
curl -si -H 'Origin: https://office.harbourline.lab' https://rates.harbourline.lab/today
```

### 3. Our partner at `https://partner.example` may read the public prices, too. Allow this origin as well, without losing the first one. You can test it with curl and the header `Origin`

A second name goes into the same list, with a comma. In the answer there is still only one, the one that has asked. The header `Vary` tells the caches that the answer depends on it.

```
sudo sed -i 's|^CORS_ALLOWED_ORIGINS.*|CORS_ALLOWED_ORIGINS = ["https://office.harbourline.lab", "https://partner.example"]|' /srv/rates/settings.py
sudo systemctl restart rates
curl -si -H 'Origin: https://partner.example' https://rates.harbourline.lab/today
```

## With cookies, and with PUT

### 4. Sign in at `https://rates.harbourline.lab/login` as mary. Then press `Show my quotes` on the office page. The request carries your cookie, and the browser blocks the answer again. Which header does it want this time?

Prices are for everybody. Your quotes are not. So the script asks the browser to send the cookie along. Now the browser is stricter: a simple yes is not enough for private data.

- Sign in at `https://rates.harbourline.lab/login`, with `mary` and `Lantern-Quay-7`. Then open the office page.
- Press `Show my quotes`, and read the newest red line in the console.

**Answer:** `Access-Control-Allow-Credentials`

### 5. Allow requests with cookies, and restart. Now the office page shows your quotes

Think before you write `True`. From now on, every origin on your list can read private data of the people who are signed in. Is the partner on the list a good idea then? For this lab it may stay. In real life, put public and private data on two services.

```
sudo sed -i 's/^CORS_ALLOW_CREDENTIALS.*/CORS_ALLOW_CREDENTIALS = True/' /srv/rates/settings.py
sudo systemctl restart rates
```

### 6. Press `Set the price for Leith to 355`. In `Network` you see that the browser asks first, with another method. Which one?

Until now, the request was sent at once, and only the answer was checked. For a change with PUT, that would be too late. So the browser sends a question first. Look at it in the list.

- Press `Set the price for Leith to 355`.
- `DevTools`, `Network`. The newest line has the type `preflight`. Look at the column `Method`.

**Answer:** `OPTIONS`

### 7. Allow the method `PUT` and the header `content-type`, restart, and press the button again. The price must be 355

The question has two parts: may I use the method PUT? And may I send the header `Content-Type` with JSON? The server must say yes to both of them. Add them to the two lists.

```
sudo sed -i 's/^CORS_ALLOW_METHODS.*/CORS_ALLOW_METHODS = ["GET", "POST", "PUT", "OPTIONS"]/; s/^CORS_ALLOW_HEADERS.*/CORS_ALLOW_HEADERS = ["accept", "content-type"]/' /srv/rates/settings.py
sudo systemctl restart rates
```

### 8. Press `How many prices are there?`. The script sees `null`, although the header `X-Total-Count` is there. Let the browser show it to scripts

One small thing is left. The number of prices stands in a header of its own. You see it in `Network`, but the script gets `null`. The browser shows a script only the harmless headers, unless the server names more.

```
sudo sed -i 's/^CORS_EXPOSE_HEADERS.*/CORS_EXPOSE_HEADERS = ["X-Total-Count"]/' /srv/rates/settings.py
sudo systemctl restart rates
curl -si -H 'Origin: https://office.harbourline.lab' https://rates.harbourline.lab/today
```

## One lazy line

### 9. Now follow the bad advice, to see what it does: `CORS_ALLOW_ALL_ORIGINS = True`. Restart, open `https://nosy.example/`, and press `Read your quotes`. The stranger has them

This is the advice that Tyler has found. It makes every error disappear, and it feels great. Now go to the page of a stranger, with the browser in which you are signed in.

```
sudo sed -i 's/^CORS_ALLOW_ALL_ORIGINS.*/CORS_ALLOW_ALL_ORIGINS = True/' /srv/rates/settings.py
sudo systemctl restart rates
```

### 10. Take it back, and prove it: the button of the stranger must fail again

Close it at once. Your list with the two names is still there, and it is enough. Then test the attack again. A repair without a test is only a hope.

```
sudo sed -i 's/^CORS_ALLOW_ALL_ORIGINS.*/CORS_ALLOW_ALL_ORIGINS = False/' /srv/rates/settings.py
sudo systemctl restart rates
curl -si -H 'Origin: https://nosy.example' https://rates.harbourline.lab/quotes
```

### 11. All hosts of `harbourline.lab` shall be allowed over https. Write a pattern into `CORS_ALLOWED_ORIGIN_REGEXES` that lets in `https://wiki.harbourline.lab`, but not `https://harbourline.lab.nosy.example`

Twenty hosts, and each month a new one: a pattern is tempting. It is easy to write one that lets in too much. Nail down both ends, and remember that a dot in a pattern means any sign.

```
sudo sed -i 's|^CORS_ALLOWED_ORIGIN_REGEXES.*|CORS_ALLOWED_ORIGIN_REGEXES = [r"^https://\\w+\\.harbourline\\.lab$"]|' /srv/rates/settings.py
sudo systemctl restart rates
curl -si -H 'Origin: https://harbourline.lab.nosy.example' https://rates.harbourline.lab/today
```

### 12. Look into `/var/log/rates/app.log`. Which word stands in the field `allowed` in the lines about the stranger, now that the door is closed?

The service writes down each request from another origin. If a name appears there again and again that nobody knows, somebody is testing your doors. Compare the lines from before and after your repair.

- `grep nosy /var/log/rates/app.log`
- Look at the last line, field `allowed`.

**Answer:** `no`
