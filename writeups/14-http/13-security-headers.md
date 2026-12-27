# Security headers

A stranger's page shows your shop in a frame, reads what customers search for, and runs a script on every page. Six lines on the server put an end to it. Add them, and avoid the trap that catches almost everybody.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/13-security-headers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## See the holes

### 1. Read the headers of `https://shop.harbourline.lab/`. Which value has the `Referrer-Policy`?

Begin with a look at what the server says today. There is only one header about security, and it was changed by hand. Its value has a warning in its own name.

- `curl -I https://shop.harbourline.lab/`
- Look for `referrer-policy`.

**Answer:** `unsafe-url`

### 2. Search for something in the shop, in Tidebrowser. Then open `https://prizes.example/seen`: this is what the stranger has written down

Every page of the shop loads a small counter from the stranger. With this request, the browser also sends the address of the page. Your search words are a part of that address.

- You see a list with complete addresses.
- Your words are behind `?q=`.

### 3. The search writes your words into the page without care. Search for `<script>alert(1)</script>`

The search shows your words again: "0 results for ...". It does not encode them, so the browser takes them as a part of the page. A real attacker would not say hello. He would put the script into a link, and send it to a customer.

- `https://shop.harbourline.lab/search?q=<script>alert(1)</script>`.
- A small window with a 1 appears.

### 4. Open `https://prizes.example/`. Your shop sits in the middle of a stranger's page. Which page of the shop is it?

The stranger's page loads your shop into a frame. Here you can see the border. A bad page would make the frame invisible, and put it exactly over its own button.

- Open `https://prizes.example/` and look into the box in the middle.
- It is a page of the shop with the menu of Quayside. Read its large heading.

**Answer:** `Sign in`

## Close them

### 5. First repair, in `/etc/nginx/sites-available/shop`: change the `Referrer-Policy` to `strict-origin-when-cross-origin`, and reload nginx

This one line gave everything away. The good value sends only the name of the site to strangers, and the complete address only to your own pages. Three steps: change, test, reload.

```
sudo sed -i 's/Referrer-Policy unsafe-url;/Referrer-Policy strict-origin-when-cross-origin always;/' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
curl -I https://shop.harbourline.lab/
```

### 6. Second repair: forbid every other site to show the shop in a frame, with `X-Frame-Options`

Tell the browsers that nobody may put this shop into a frame. The answer is a header with one word. It has been understood by all browsers for more than ten years.

```
sudo sed -i '/add_header Referrer-Policy/a\    add_header X-Frame-Options DENY always;' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
curl -I https://shop.harbourline.lab/
```

### 7. Third repair: a `Content-Security-Policy` that allows only our own files. Reload the shop in Tidebrowser, and see the counter of the stranger **blocked**

Now the strongest of them. Only files of our own site are allowed. The counter of the stranger stops, and a script that somebody writes into the page stops as well. Try the search with the script again afterwards.

```
sudo sed -i "/add_header Referrer-Policy/a\    add_header Content-Security-Policy \"default-src 'self'; frame-ancestors 'none'\" always;" /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
curl -I https://shop.harbourline.lab/
```

### 8. Fourth repair: tell browsers never to guess the type of a file

The shortest of all. It has only one possible value. With it, a browser believes the `Content-Type` and does not look into the file to guess something else.

```
sudo sed -i '/add_header Referrer-Policy/a\    add_header X-Content-Type-Options nosniff always;' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
curl -I https://shop.harbourline.lab/
```

## The trap

### 9. Now look at `https://shop.harbourline.lab/static/app.css`. All your headers are missing there! Which directive inside `location /static/` switches the others off?

You did everything right, and still one part of the site has no protection. Nothing warned you. Look at the block `location /static/`. It has something that the block `location /` does not have.

- `curl -I https://shop.harbourline.lab/static/app.css`, and compare with the start page.
- `cat /etc/nginx/sites-available/shop`. Which kind of line did you write yourself all the time, and stands there once more?

**Answer:** `add_header`

### 10. Repair it, so that `/static/app.css` has **all** your headers, too

Who needs to know which server sent the file? Nobody. So the easiest repair is to delete this line. If you really need a header there, you have to repeat all the others next to it.

```
sudo sed -i '/X-Served-By/d' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
curl -I https://shop.harbourline.lab/static/app.css
```

### 11. Ask for a page that does not exist. An error page must have the headers as well. Make it so

Error pages are pages, too. Some of them even show the address that you typed. nginx adds headers to a 404 only if you say so, with one word at the end of the line.

```
curl -I https://shop.harbourline.lab/nothing
```

## The finish

### 12. Fifth: let browsers use only https with this site, for one year

You know this header from the last lab. Now you switch it on yourself. One year is a usual time. In real life, begin with five minutes, and make it longer when everything works.

```
sudo sed -i '/add_header Referrer-Policy/a\    add_header Strict-Transport-Security "max-age=31536000" always;' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
curl -I https://shop.harbourline.lab/
```

### 13. Last: the header `Server` tells the exact version. Take the number away

The number of the version helps nobody but somebody who looks for old servers. This does not make nginx safer. Updates do. But it costs one line, and it is not an `add_header`.

```
sudo sed -i 's/^ *listen 443 ssl;/&\n    server_tokens off;/' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
curl -I https://shop.harbourline.lab/
```
