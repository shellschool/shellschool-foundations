# First call: the wrong name
## again > An order that works
The most urgent one first: data of a customer is shown to others, perhaps at this very moment. Owen was not at fault, he only opened his account. Can you repeat it?
? Sign in as Nora: `curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login`
? Open her page: `curl -s -b jar.txt https://moorings.harbourline.lab/account`
? Then like a stranger: `curl -s https://moorings.harbourline.lab/account`
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
! curl -s -b jar.txt https://moorings.harbourline.lab/account
! curl -s https://moorings.harbourline.lab/account
~ cmd /curl.*-b.*account/: That is Nora herself. Now ask once more without `-b jar.txt`.
~ prog curl
## layer > Three calls, one system
You can repeat it, so it is half solved. Now the layer. If Moorings had made this page, it would have looked for a cookie. Did it?
? Open the newest trace of `GET /account` in Wake.
? It has only one line. The tag `cache` explains why.
? **nginx** gave out a copy. Moorings was never asked.
~ ans moorings: Is Moorings in this trace? Look at the newest one, the request without a cookie.
## rule > An order that works
Moorings does it right. It writes `private, no-store` into the header of this page, and every cache should obey. This one has been told not to listen. Look for a comment with yesterday's date.
? `cat /etc/nginx/sites-available/moorings`, and read `location /`.
? One line names the headers that nginx shall not look at.
? The directive is **proxy_ignore_headers**.
~ ans proxy_cache: This one switches the cache on. That alone would be harmless. Which one makes nginx deaf?
~ ans proxy_cache_valid: This time counts only if the application says nothing. Which line makes nginx ignore what it says?
## close > An order that works
Take out the cause, and nothing else. Then think of the copies that were made before. You know this trap from the lab about caches.
? Delete the line with `proxy_ignore_headers`. Test, reload.
? `sudo sed -i '/proxy_ignore_headers/d' /etc/nginx/sites-available/moorings`, then `sudo nginx -t && sudo systemctl reload nginx`
? `sudo find /var/cache/nginx -type f -delete`, then `curl -I https://moorings.harbourline.lab/account`
! sudo sed -i '/proxy_ignore_headers/d' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! sudo find /var/cache/nginx -type f -delete
! curl -I https://moorings.harbourline.lab/account
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line.
~ if !has(/etc/nginx/sites-available/moorings, /^[^#]*proxy_ignore_headers/m) && !notcached(/account): The settings are right, or almost. But the old copy is still there. Reload nginx, and delete the files below `/var/cache/nginx`.
~ if notcached(/account): The copy is gone. Now ask for `/account` without a cookie.
~ prog nginx
## keep > An order that works
You could have switched off the whole cache. Then Tyler would call again, because everything is slow. So check that the good part still works: pages for everybody still come from the cache.
? The list of ports is the same for everybody. Ask for it twice.
? `curl -I https://moorings.harbourline.lab/api/v1/ports`. The second time it must say `HIT`.
! curl -I https://moorings.harbourline.lab/api/v1/ports
! curl -I https://moorings.harbourline.lab/api/v1/ports
~ if !has(/etc/nginx/sites-available/moorings, /^\s*proxy_cache\s+moorings/m): The cache is switched off completely. Put the line `proxy_cache moorings;` back.
~ prog curl
# Second call: it stumbles
## dead > Three calls, one system
Errors all the time, and still nobody gets an error page. That sounds like one of several servers. nginx writes down each time it could not connect.
? `tail /var/log/nginx/moorings.error.log`. If the file does not exist, load some pages first.
? Look behind `upstream:`. It is always the same address.
? The port is **8003**.
~ ans 8001: This one answers. Which port stands in the lines of the error log?
~ ans 443: That is nginx itself. Look behind the word `upstream:`.
## remove > An order that works
Martin added a third server for busy days, but never started it. `sudo ss -tlnp` shows nobody at this port. Each time nginx knocks at a dead door first, and writes an error.
? Delete the line with 8003 in the block `upstream`.
? `sudo sed -i '/127.0.0.1:8003/d' /etc/nginx/sites-available/moorings`, test, reload, then load the start page.
! sudo sed -i '/127.0.0.1:8003/d' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://moorings.harbourline.lab/
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line.
~ if !has(/etc/nginx/sites-available/moorings, /^[^#]*:8003/m): The line is gone. Reload nginx, then load the start page.
~ prog nginx
# Third call: 14 tons of scrap
## booking > Reading the traces of a visitor
The last call sounds like a mistake of the customer. But look at the facts first. The booking has a time, and a time is a thread that you can pull.
? `psql harbour -c "SELECT id, customer_id, cargo, weight_kg, note, created_at FROM bookings ORDER BY created_at"`
? Look for `scrap metal`. The note is strange, too.
? It was made at **02:14**, when nobody at Baltic Timber was working.
~ prog psql
## address > Reading the traces of a visitor
Now go to the outermost layer with this time. nginx writes the address of every visitor. A new booking over the API is a `POST` with the status 201.
? `grep '02:14' /var/log/nginx/moorings.access.log`
? The address stands at the beginning of the line.
? It is **203.0.113.77**.
~ ans 192.0.2.18: This is the robot of Baltic Timber. It got a 422 in the morning. Look at the line of 02:14.
~ prog grep
## key > Keys that nobody remembers
The API lets nobody book without a key. nginx does not know which one it was. Moorings does. The status and the time lead you to the right line.
? `journalctl -u moorings-1 -u moorings-2 --since '2026-11-18 02:00' --until '2026-11-18 03:00'`
? Look for `POST /api/v1/bookings 201`. Behind `user=` stands the name of the key.
? It is the **old test key**.
~ ans timber robot: That is the key of the customer, used at 06:40. Look at the line of 02:14.
~ ans mk_test_000001: That is the key itself. What is its name in the journal?
~ prog journalctl
## found > Reading the traces of a visitor
Nobody guesses a key. So he read it somewhere. Follow the address back in time: what did it ask for, and what did it get?
? `grep 203.0.113.77 /var/log/nginx/moorings.access.log`
? Five minutes earlier it tried a list of names. Most of them are 404. One old file is 200.
? It was **/static/app.js.old**. Read the file, the key stands in it.
~ ans /static/app.js: This one is normal, every visitor loads it. Look for the one with a strange ending.
~ ans /.env: That was a try, with the status 404. Which one was a hit?
# Clean up
## off > Keys that nobody remembers
First close the door: the key must stop working. Do not delete the row, because its name explains the lines in the log. Then try the key, as he would.
? `psql harbour -c "UPDATE api_keys SET active = false WHERE name = 'old test key'"`
? `curl -i -H 'Authorization: Bearer mk_test_000001' https://moorings.harbourline.lab/api/v1/bookings`
! psql harbour -c "UPDATE api_keys SET active = false WHERE name = 'old test key'"
! curl -i -H 'Authorization: Bearer mk_test_000001' https://moorings.harbourline.lab/api/v1/bookings
~ if sql(SELECT count(*) > 1 FROM api_keys WHERE NOT active): You switched off more than one key! The customers cannot work now. Switch the others on again.
~ if rawLike(/mk_test_000001[\s\S]*=>\nHTTP\/\S+ 200[\s\S]*x-cache-status: HIT/i): This answer came from the cache. Delete its files, then try again.
~ if sql(SELECT count(*) = 1 FROM api_keys WHERE NOT active): It is off. Now try to use it.
~ prog psql
## file > Keys that nobody remembers
The place where the key was found must go, too. Somebody else may be reading it at the moment. And look at the folder: is there anything else that ends in `.old` or `.bak`?
? `ls /srv/www/moorings/static`
? `sudo rm /srv/www/moorings/static/app.js.old`, then ask for it with `curl -I`.
! sudo rm /srv/www/moorings/static/app.js.old
! curl -I https://moorings.harbourline.lab/static/app.js.old
~ if gone(/srv/www/moorings/static/app.js.old): It is gone. Now prove it from outside.
~ prog rm
## undo > After the repair
The booking blocks 14 tons on a ship that others could use. You have written down its facts, so it may go now. Look with `SELECT` first, then replace the word by `DELETE`.
? `psql harbour -c "SELECT id, cargo FROM bookings WHERE cargo = 'scrap metal'"`
? `psql harbour -c "DELETE FROM bookings WHERE cargo = 'scrap metal'"`
! psql harbour -c "DELETE FROM bookings WHERE cargo = 'scrap metal'"
~ if sql(SELECT count(*) < 6 FROM bookings): Too many are gone! The `WHERE` was missing or wrong. Press Reset.
~ prog psql
