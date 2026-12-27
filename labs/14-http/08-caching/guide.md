# Old copies in the browser
## old > Why keep copies?
This browser was in the shop three days ago, like the browser of the customer. It shows one price, and the server knows another one. curl has no cache, so curl always tells you what the server says now.
? The browser says £11.00. That is not the answer.
? `curl -s https://shop.harbourline.lab/products/3`, and look for the price.
? With `| grep price` you see only this line. The mug costs **9.50**.
~ ans 11.00: That is what Tidebrowser shows. Ask the server itself, with curl.
~ ans £11.00: That is what Tidebrowser shows. Ask the server itself, with curl.
~ prog curl
## from > Fresh or stale
Was there a request at all? The DevTools show where every file came from. If a copy is still fresh, the browser takes it and does not say a word to the server.
? Press F12, click into the address bar, and press Enter. Do not use the button for reloading.
? Find the line of the page, its name is `3`, and look at the column `Size`. On a narrow window, close the details first.
? It says **(cache)**: nothing was sent.
~ ans 304: Then you reloaded, and the browser asked the server. Go to the address again with Enter.
## life > Fresh or stale
Who allowed that? The server did. With every page it sends the time for which a copy may be used. Calculate how many days that is, and think about how often prices change.
? `curl -I https://shop.harbourline.lab/products/3`
? In the line `cache-control`, after `max-age=`.
? **2592000** seconds are 30 days.
~ ans 30: Thirty days is right. The task asks for the seconds, as they stand in the header.
~ ans 3600: That is one hour. Read the header of the page `/products/3`.
## hard > Reloading
You can tell your own browser to forget its copy. That helps you, and nobody else. All customers who were here since Monday still have the old price. That is the real damage of a wrong header.
? The page must be open in Tidebrowser.
? Menu with the three dots, `Reload everything (without cache)`, or Ctrl+F5.
? The price jumps to £9.50.
~ if tide.reloads >= 1: That was a normal reload. It asks the server, which is good too. The task wants the one without cache: Ctrl+F5, or the menu.
## etag > Has it changed?
A server can give every version of a file a name, the ETag. You send this name back and ask: do you have something newer? If not, the answer is only a few lines long. Watch the size.
? First read the ETag: `curl -I https://shop.harbourline.lab/static/app.css`.
? Then send it back: `curl -i -H 'If-None-Match: "..."' https://shop.harbourline.lab/static/app.css`, with the ETag in place of the dots.
? The double quotes belong to the ETag, the single quotes are for the shell. You can also let the shell copy it, as in the full answer.
! curl -i -H "If-None-Match: $(curl -sI https://shop.harbourline.lab/static/app.css | tr -d '\r' | grep -i '^etag' | cut -d' ' -f2)" https://shop.harbourline.lab/static/app.css
~ if handLike(/\nif-none-match: ?[^"W][\s\S]*=>\nHTTP\/\S+ 200/i): The double quotes are a part of the ETag. Without them, it does not match.
~ if handLike(/\nif-none-match: ?[\s\S]*=>\nHTTP\/\S+ 200/i): The server sent the whole file, so the name did not match. Copy the ETag exactly.
~ prog curl
# One cache for everybody
## edge > The shared cache
The edge stands in front of the shop. The first visitor waits, because the edge must fetch the page. Everybody after him gets the copy. Look at the headers that only the second answer has.
? Send the same command two times: `curl -I https://edge.harbourline.lab/products`
? Compare the two answers. One header has changed its value, and one is new.
? The header **x-cache** changes from MISS to HIT.
~ ans age: Good find: it says how old the copy is. But which header says HIT?
~ prog curl
## sign > The shared cache
Mary is a customer like all others. She comes through the edge, signs in and looks at her account. Nothing strange so far. You do it for her, so that you know what the cache has seen.
? Open `https://edge.harbourline.lab/login` in Tidebrowser.
? Name `mary`, password `Lantern-Quay-7`.
? After the sign-in you must see the page with `Mary Oakley`.
~ if sentLike(/^browser POST https:\/\/edge\S+\/login 401/): The name or the password is wrong. The password is `Lantern-Quay-7`.
~ if sentLike(/^browser GET https:\/\/shop\S+\/account 200/): That was the shop itself. This time go through `edge.harbourline.lab`.
## leak > The shared cache
curl has no cookie and has never signed in. The shop would send it to the sign-in page. But the shop is not asked: the edge has a copy under this address, and it was told to keep it for 30 days.
? `curl https://edge.harbourline.lab/account`
? Look at the heading of the page, between `<h1>` and `</h1>`.
? You see the account of **Mary Oakley**, without any password.
~ ans paige: Sign in as mary first, in the browser, through the edge. Then ask with curl.
~ prog curl
# Repair it
## fix > Caching in nginx
The line `expires 30d;` counts for everything, and it replaces what the application says about its own pages. It must go to the place where the files are that everybody may see. One hour is enough for them.
? `sudo nano /etc/nginx/sites-available/shop`. Cut the line `expires 30d;` out of the block `server`, and write `expires 1h;` into the block `location /static/`.
? `sudo nginx -t`, then `sudo systemctl reload nginx`.
? Then `curl -I https://shop.harbourline.lab/cart` and `curl -I https://shop.harbourline.lab/static/app.css`.
! sudo sed -i -e '/expires 30d;/d' -e 's#location /static/ {#&\n        expires 1h;#' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://shop.harbourline.lab/cart
! curl -I https://shop.harbourline.lab/static/app.css
~ if has(/etc/nginx/sites-available/shop, /expires\s+(1h|3600s?|60m)\s*;/) && !has(/etc/nginx/sites-available/shop, /expires\s+30d/): The file looks right. Reload nginx, and then ask with `curl -I` for `/cart` and for `/static/app.css`.
~ if has(/etc/nginx/sites-available/shop, /expires\s+30d/): There is still a line `expires 30d;` in the file. It must not stand in the block `server`.
~ if nginx-test == bad: `nginx -t` found a mistake. Read which line it names.
~ prog nginx
## purge > The shared cache
The server is right again, but the edge does not know. It would show Mary's page to strangers for 30 more days. Caches have a way to throw things out. In real life this is a button in the console of the CDN, or a command.
? It is a method, so you need `-X`.
? `curl -X PURGE https://edge.harbourline.lab/account`
! curl -X PURGE https://edge.harbourline.lab/account
~ if sentLike(/ PURGE https:\/\/shop/): The shop has no cache. Ask the `edge`.
~ prog curl
## safe > The shared cache
Test the repair from the outside, as a stranger. The edge has no copy any more, so it asks the shop. The shop sees no cookie. And this time its answer says `no-store` for the real account, so nothing private is kept.
? `curl -I https://edge.harbourline.lab/account`
? Read the first line, and the header `location`.
? You get **302**, on the way to `/login`.
~ ans 200: Then the copy is still there, or you repaired it in the wrong order. Repair the shop first, then send the PURGE again.
## again > Has it changed?
Now see the good side. The browser keeps the style sheet for one hour. After that it does not load it again, it asks. The answer 304 costs almost nothing.
? First Ctrl+F5 on a page of the shop, so that the new headers arrive in the browser.
? DevTools, `Storage`, `HTTP cache`, and press `+1 hour`. The state of `app.css` changes from fresh to stale.
? Then click a link in the shop, for example `Products`, and look for `app.css` in the panel Network.
~ if clock.skip >= 3600: The hour is over. Open a page of `shop.harbourline.lab`, and look at `app.css`. If it still comes from the cache, press Ctrl+F5 once, and then `+1 hour` again.
