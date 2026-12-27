# Caching: copies that make trouble

The shop became very fast on Monday. Since then customers see old prices, and one of them saw the account of somebody else. Learn who keeps copies, and who may.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/14-http/08-caching) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Old copies in the browser

### 1. Open `https://shop.harbourline.lab/products/3` in Tidebrowser. Then ask the server with curl. What does the mug really cost?

This browser was in the shop three days ago, like the browser of the customer. It shows one price, and the server knows another one. curl has no cache, so curl always tells you what the server says now.

- The browser says £11.00. That is not the answer.
- `curl -s https://shop.harbourline.lab/products/3`, and look for the price.

**Answer:** `9.50`

### 2. Reload nothing yet. Open the DevTools, click into the address bar and press Enter. What stands in the column `Size` for the page?

Was there a request at all? The DevTools show where every file came from. If a copy is still fresh, the browser takes it and does not say a word to the server.

- Press F12, click into the address bar, and press Enter. Do not use the button for reloading.
- Find the line of the page, its name is `3`, and look at the column `Size`. On a narrow window, close the details first.

**Answer:** `(cache)`

### 3. For how many seconds may a browser keep this page, says the server?

Who allowed that? The server did. With every page it sends the time for which a copy may be used. Calculate how many days that is, and think about how often prices change.

- `curl -I https://shop.harbourline.lab/products/3`
- In the line `cache-control`, after `max-age=`.

**Answer:** `2592000`

### 4. Get the page past the cache: reload **without cache**

You can tell your own browser to forget its copy. That helps you, and nobody else. All customers who were here since Monday still have the old price. That is the real damage of a wrong header.

- The price jumps to £9.50.

### 5. Ask politely if a file has changed: send the `ETag` of `/static/app.css` back with `If-None-Match`, and get the answer **304**

A server can give every version of a file a name, the ETag. You send this name back and ask: do you have something newer? If not, the answer is only a few lines long. Watch the size.

```
curl -i -H "If-None-Match: $(curl -sI https://shop.harbourline.lab/static/app.css | tr -d '\r' | grep -i '^etag' | cut -d' ' -f2)" https://shop.harbourline.lab/static/app.css
```

## One cache for everybody

### 6. Now the fast copy, `https://edge.harbourline.lab/products`. Ask twice with `curl -I`. Which header says that the second answer came from its cache?

The edge stands in front of the shop. The first visitor waits, because the edge must fetch the page. Everybody after him gets the copy. Look at the headers that only the second answer has.

- Send the same command two times: `curl -I https://edge.harbourline.lab/products`
- Compare the two answers. One header has changed its value, and one is new.

**Answer:** `x-cache`

### 7. Be the customer: sign in at `https://edge.harbourline.lab/login` in Tidebrowser as `mary` with `Lantern-Quay-7`

Mary is a customer like all others. She comes through the edge, signs in and looks at her account. Nothing strange so far. You do it for her, so that you know what the cache has seen.

- After the sign-in you must see the page with `Mary Oakley`.

### 8. Be the stranger: ask for `https://edge.harbourline.lab/account` with curl, without any cookie. Whose account do you see?

curl has no cookie and has never signed in. The shop would send it to the sign-in page. But the shop is not asked: the edge has a copy under this address, and it was told to keep it for 30 days.

- `curl https://edge.harbourline.lab/account`
- Look at the heading of the page, between `<h1>` and `</h1>`.

**Answer:** `Mary Oakley`

## Repair it

### 9. Repair `/etc/nginx/sites-available/shop`: only `/static/` may be kept, and only for one hour. Then `/cart` must say `no-store` again

The line `expires 30d;` counts for everything, and it replaces what the application says about its own pages. It must go to the place where the files are that everybody may see. One hour is enough for them.

```
sudo sed -i -e '/expires 30d;/d' -e 's#location /static/ {#&\n        expires 1h;#' /etc/nginx/sites-available/shop
sudo nginx -t && sudo systemctl reload nginx
curl -I https://shop.harbourline.lab/cart
curl -I https://shop.harbourline.lab/static/app.css
```

### 10. The stranger's copy still lies in the cache of `edge`. Delete it with the method `PURGE`

The server is right again, but the edge does not know. It would show Mary's page to strangers for 30 more days. Caches have a way to throw things out. In real life this is a button in the console of the CDN, or a command.

```
curl -X PURGE https://edge.harbourline.lab/account
```

### 11. Ask as a stranger once more. With which status does the edge send you away now?

Test the repair from the outside, as a stranger. The edge has no copy any more, so it asks the shop. The shop sees no cookie. And this time its answer says `no-store` for the real account, so nothing private is kept.

- `curl -I https://edge.harbourline.lab/account`
- Read the first line, and the header `location`.

**Answer:** `302`

### 12. Reload the shop without cache once, let one hour pass on the lab clock, and open a page of the shop. The style sheet is checked with a **304**

Now see the good side. The browser keeps the style sheet for one hour. After that it does not load it again, it asks. The answer 304 costs almost nothing.

- Then click a link in the shop, for example `Products`, and look for `app.css` in the panel Network.
