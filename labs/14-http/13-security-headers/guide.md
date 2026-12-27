# See the holes
## policy > Who sees where you come from?
Begin with a look at what the server says today. There is only one header about security, and it was changed by hand. Its value has a warning in its own name.
? `curl -I https://shop.harbourline.lab/`
? Look for `referrer-policy`.
? The value is **unsafe-url**.
~ prog curl
## leak > Who sees where you come from?
Every page of the shop loads a small counter from the stranger. With this request, the browser also sends the address of the page. Your search words are a part of that address.
? Open `https://shop.harbourline.lab/search` in Tidebrowser, type something and press `Search`.
? Then open `https://prizes.example/seen` in the same browser.
? You see a list with complete addresses. Your words are behind `?q=`.
~ if store(prizes, seen ~ /search?q=): They have your words already. Now open `https://prizes.example/seen` and read it.
~ if sentLike(/^browser GET https:\/\/prizes\.example\/seen 200/): There is no search in the list yet. Search for something in the shop first.
## inject > The Content Security Policy
The search shows your words again: "0 results for ...". It does not encode them, so the browser takes them as a part of the page. A real attacker would not say hello. He would put the script into a link, and send it to a customer.
? Type the text into the search field exactly as it stands in the task.
? You can also put it behind `/search?q=` in the address bar.
? `https://shop.harbourline.lab/search?q=<script>alert(1)</script>`. A small window with a 1 appears.
~ if tide.url ~ /search\?q=/: Nothing jumped up? The text must be complete: `<script>alert(1)</script>`, with both brackets at each end.
## frame > Your page in a stranger's frame
The stranger's page loads your shop into a frame. Here you can see the border. A bad page would make the frame invisible, and put it exactly over its own button.
? Open `https://prizes.example/` and look into the box in the middle.
? It is a page of the shop with the menu of Quayside. Read its large heading.
? It is the page **Sign in**.
~ ans You have won a mug: That is the page around it. What does the page inside the frame say?
# Close them
## ref > Who sees where you come from?
This one line gave everything away. The good value sends only the name of the site to strangers, and the complete address only to your own pages. Three steps: change, test, reload.
? `sudo nano /etc/nginx/sites-available/shop`. Change the value in the line with `Referrer-Policy`.
? `add_header Referrer-Policy strict-origin-when-cross-origin;`, then `sudo nginx -t` and `sudo systemctl reload nginx`.
? Then `curl -I https://shop.harbourline.lab/`, to see it with your own eyes.
! sudo sed -i 's/Referrer-Policy unsafe-url;/Referrer-Policy strict-origin-when-cross-origin always;/' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://shop.harbourline.lab/
~ if nginx-test == bad: `nginx -t` found a mistake, and it names the line. Is the semicolon there?
~ if has(/etc/nginx/sites-available/shop, /Referrer-Policy\s+"?strict-origin/): The file is right. Reload nginx, then ask for the page with `curl -I`.
~ prog nginx
## xfo > Your page in a stranger's frame
Tell the browsers that nobody may put this shop into a frame. The answer is a header with one word. It has been understood by all browsers for more than ten years.
? The value is `DENY`. The line goes directly under the one for the `Referrer-Policy`.
? `add_header X-Frame-Options DENY always;`, then test, reload, and look with `curl -I`.
? Open `https://prizes.example/` again afterwards. The frame stays empty.
! sudo sed -i '/add_header Referrer-Policy/a\    add_header X-Frame-Options DENY always;' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://shop.harbourline.lab/
~ if has(/etc/nginx/sites-available/shop, /X-Frame-Options/): The line is in the file. Reload nginx, and look with `curl -I https://shop.harbourline.lab/`.
~ prog nginx
## csp > The Content Security Policy
Now the strongest of them. Only files of our own site are allowed. The counter of the stranger stops, and a script that somebody writes into the page stops as well. Try the search with the script again afterwards.
? The value contains spaces and single quotes, so it needs double quotes around it.
? `add_header Content-Security-Policy "default-src 'self'; frame-ancestors 'none'" always;`, then test and reload nginx.
? Then load `https://shop.harbourline.lab/` in Tidebrowser. The console of the DevTools shows what was blocked.
! sudo sed -i "/add_header Referrer-Policy/a\    add_header Content-Security-Policy \"default-src 'self'; frame-ancestors 'none'\" always;" /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://shop.harbourline.lab/
~ if rawLike(/content-security-policy: ?[^\n]*unsafe-inline/i): `'unsafe-inline'` allows exactly the scripts that you want to stop. Leave it out.
~ if rawLike(/content-security-policy: ?[^\n]*default-src self/i): The word needs single quotes: `'self'`. Without them it is the name of a server.
~ if rawLike(/=>\n[\s\S]*content-security-policy: ?[^\n]*'self'/i): The header is there. Now load a page of the shop in Tidebrowser, and look into the console.
~ if has(/etc/nginx/sites-available/shop, /Content-Security-Policy/): The line is in the file. Run `sudo nginx -t`, then reload.
## sniff > Never guess
The shortest of all. It has only one possible value. With it, a browser believes the `Content-Type` and does not look into the file to guess something else.
? The header is `X-Content-Type-Options`.
? `add_header X-Content-Type-Options nosniff always;`, then test, reload, look.
! sudo sed -i '/add_header Referrer-Policy/a\    add_header X-Content-Type-Options nosniff always;' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://shop.harbourline.lab/
~ if has(/etc/nginx/sites-available/shop, /X-Content-Type-Options/): The line is in the file. Reload nginx, and look with `curl -I https://shop.harbourline.lab/`.
~ prog nginx
# The trap
## trap > Headers in nginx
You did everything right, and still one part of the site has no protection. Nothing warned you. Look at the block `location /static/`. It has something that the block `location /` does not have.
? `curl -I https://shop.harbourline.lab/static/app.css`, and compare with the start page.
? `cat /etc/nginx/sites-available/shop`. Which kind of line did you write yourself all the time, and stands there once more?
? One **add_header** in a location, and all those of the server are forgotten there.
~ ans expires: This one only sets the time for the cache. Look at the line below it.
~ ans proxy_pass: It stands in both locations. What is only in `/static/`?
## static > Headers in nginx
Who needs to know which server sent the file? Nobody. So the easiest repair is to delete this line. If you really need a header there, you have to repeat all the others next to it.
? Delete the line `add_header X-Served-By web01;`.
? Test, reload, and look at the file again.
? `sudo sed -i '/X-Served-By/d' /etc/nginx/sites-available/shop`, `sudo nginx -t`, `sudo systemctl reload nginx`, `curl -I https://shop.harbourline.lab/static/app.css`
! sudo sed -i '/X-Served-By/d' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://shop.harbourline.lab/static/app.css
~ if rawLike(/ \/static\/app\.css [\s\S]*=>\n[\s\S]*\nx-content-type-options: ?nosniff/i): One header is there, but the others are still missing. Repeat all of them in this location, or delete its own `add_header`.
~ if !has(/etc/nginx/sites-available/shop, /X-Served-By/): The line is gone. Reload nginx, and look at `/static/app.css` with `curl -I`.
~ prog nginx
## errors > Headers in nginx
Error pages are pages, too. Some of them even show the address that you typed. nginx adds headers to a 404 only if you say so, with one word at the end of the line.
? `curl -I https://shop.harbourline.lab/nothing`
? If your headers are missing there, write `always` in front of the semicolon.
? `add_header X-Content-Type-Options nosniff always;`, and the same for the others.
! curl -I https://shop.harbourline.lab/nothing
~ if sentLike(/shop\.harbourline\.lab\/\S+ 404/): The 404 came without your headers. Add `always` to each `add_header` line, reload, and ask again.
~ prog curl
# The finish
## hsts > The browser as a guard
You know this header from the last lab. Now you switch it on yourself. One year is a usual time. In real life, begin with five minutes, and make it longer when everything works.
? One year has 31536000 seconds.
? `add_header Strict-Transport-Security "max-age=31536000" always;`, then test, reload, look.
! sudo sed -i '/add_header Referrer-Policy/a\    add_header Strict-Transport-Security "max-age=31536000" always;' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://shop.harbourline.lab/
~ if rawLike(/strict-transport-security: ?max-age=\d{1,7}\b/i): That is shorter than a year. A year has 31536000 seconds.
~ prog nginx
## tokens > Headers in nginx
The number of the version helps nobody but somebody who looks for old servers. This does not make nginx safer. Updates do. But it costs one line, and it is not an `add_header`.
? The directive is called `server_tokens`.
? `server_tokens off;` inside the block `server`, then test, reload, look.
! sudo sed -i 's/^ *listen 443 ssl;/&\n    server_tokens off;/' /etc/nginx/sites-available/shop
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://shop.harbourline.lab/
~ if has(/etc/nginx/sites-available/shop, /proxy_hide_header\s+Server/i): nginx writes this header itself, so it cannot be hidden like that. Use `server_tokens off;`.
~ if has(/etc/nginx/sites-available/shop, /server_tokens\s+off/): The line is there. Reload nginx, and look at the header `server`.
~ prog nginx
