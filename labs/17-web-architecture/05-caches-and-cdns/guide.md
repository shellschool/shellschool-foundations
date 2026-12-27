# A memory for nginx
## age > Hit and miss
The application knows best how fast its data gets old. Ports do not move, so their list may be kept for a long time. It says so in a header, and every cache on the way reads it.
? `curl -I https://moorings.harbourline.lab/api/v1/ports`
? Look at the line `cache-control`. The number behind `max-age=` counts seconds.
? It is **3600** seconds, one hour.
~ ans 60: Seconds, not minutes. Copy the number.
~ prog curl
## zone > A cache in nginx
Everybody may keep the list, but nobody does it yet. Set up a cache on web01. It needs a place for the copies, and a rule that says for which addresses it is used.
? The lesson has both parts. The line with `proxy_cache_path` belongs to the top of the file, the `location /api/v1/` into the server block for port 443.
? `sudo nano /etc/nginx/sites-available/moorings`, then `sudo nginx -t` and `sudo systemctl reload nginx`.
? Then `curl -I https://moorings.harbourline.lab/api/v1/ports`. There must be a line `x-cache-status`.
! sudo sed -i '1a proxy_cache_path /var/cache/nginx/moorings levels=1:2 keys_zone=moorings:10m max_size=200m inactive=60m;\n' /etc/nginx/sites-available/moorings
! sudo sed -i 's#^    \# everything else: the application#    location /api/v1/ {\n        proxy_pass http://moorings_app;\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;\n        proxy_cache moorings;\n        proxy_cache_valid 200 30s;\n        add_header X-Cache-Status $upstream_cache_status;\n    }\n\n&#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! curl -I https://moorings.harbourline.lab/api/v1/ports
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line. The name behind `keys_zone=` and behind `proxy_cache` must be the same.
~ if has(/etc/nginx/sites-available/moorings, /proxy_cache\s+\w+;/) && !has(/etc/nginx/sites-available/moorings, /X-Cache-Status/): The cache is there, but you cannot see it. Add the line `add_header X-Cache-Status $upstream_cache_status;`.
~ if has(/etc/nginx/sites-available/moorings, /proxy_cache\s+\w+;/): Test, reload nginx, and ask for something under `/api/v1/`.
~ prog nginx
## hit > Hit and miss
The first visitor pays the price: his request goes all the way to the database. The second one gets the copy.
? Ask for the same address again.
? `curl -I https://moorings.harbourline.lab/api/v1/ports`, and look for `HIT`.
! curl -I https://moorings.harbourline.lab/api/v1/ports
! curl -I https://moorings.harbourline.lab/api/v1/ports
~ prog curl
## spared > Hit and miss
A trace shows what a cache is worth. Compare the two traces of the ports: the first one, and the one from the cache.
? Open the newest trace of `/api/v1/ports` in Wake.
? It has one single line. The tag `cache` says HIT.
? **1** service: only nginx. The application and the database never heard of this request.
~ ans 3: That was the first request, the MISS. Open the newest trace.
## key > The key
Where are the copies, and how does nginx find the right one? Each file carries its key inside. The name of the file is a checksum of this key.
? The folder belongs to `www-data`, so you need `sudo`.
? `sudo grep -ra '^KEY' /var/cache/nginx`
? The end of the key is **/api/v1/ports**. In front of it stand `http://` and the name of the upstream group.
~ cmd /^(grep|ls|find|cat)\b.*cache/: This folder needs `sudo`.
# When the copy is old
## old > Old data
Somebody corrects a name in the database. Which name do the customers see? You know the answer already from the page that was built into a file.
? First the change: `psql harbour -c "UPDATE ports SET name = 'Port of Le Havre' WHERE code = 'FRLEH'"`
? Then ask for the ports with `curl -i`, and look for FRLEH. If it says MISS, the copy was too old. Then you see the new name already.
! psql harbour -c "UPDATE ports SET name = 'Port of Le Havre' WHERE code = 'FRLEH'"
! curl -i https://moorings.harbourline.lab/api/v1/ports
~ if sql(SELECT name = 'Port of Le Havre' FROM ports WHERE code = 'FRLEH'): The database has the new name. Now ask the API with `curl -i https://moorings.harbourline.lab/api/v1/ports`.
~ if sql(SELECT count(*) > 1 FROM ports WHERE name = 'Port of Le Havre'): All ports have this name now! The `WHERE` was missing. Press Reset.
~ prog psql
## empty > Old data
One hour is a long time for a customer who is waiting. After an important change you empty the cache. The free nginx has no command for this, but it notices when its files are gone.
? Delete the files, not the folders.
? `sudo find /var/cache/nginx -type f -delete`, then ask again.
! sudo find /var/cache/nginx -type f -delete
! curl -i https://moorings.harbourline.lab/api/v1/ports
~ cmd /systemctl re(load|start) nginx/: A reload keeps the copies. They are files. Delete them.
~ cmd /find.*delete|rm /: Good. Now ask for `/api/v1/ports` again.
# Copies all over the world
## edge > The CDN
The name `www.moorings.example` does not lead to web01. It leads to a CDN, and the CDN asks web01 only when it has to. You see it in the headers.
? `curl -I https://www.moorings.example/static/app.css`
? Look at the line `via`.
? It calls itself **edge-london**.
~ ans 1.1: That is the version of HTTP. The name comes after it.
~ prog curl
## near > The CDN
A visitor in London gets the style sheet from London. web01 does not even notice. For files that never change, this is perfect.
? Ask for the same file again.
? `curl -I https://www.moorings.example/static/app.css` must say `x-cache: HIT`.
! curl -I https://www.moorings.example/static/app.css
! curl -I https://www.moorings.example/static/app.css
~ prog curl
# The wrong page in the cache
## leak > When a cache gives away secrets
Martin wanted the account page to be faster, too. Test it as a customer, and then as a stranger who has never signed in. This is a test that you should do for every site with a CDN.
? Sign in: `curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://www.moorings.example/login`
? Open the page: `curl -s -b jar.txt https://www.moorings.example/account`
? Now without the cookie: `curl -s https://www.moorings.example/account`. You read the bookings and bills of Nora.
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://www.moorings.example/login
! curl -s -b jar.txt https://www.moorings.example/account
! curl -s https://www.moorings.example/account
~ cmd /curl.*moorings\.harbourline\.lab\/(account|login)/: This goes straight to web01. Use the address of the CDN: `www.moorings.example`.
~ cmd /curl.*-b.*account/: This is Nora with her cookie. Now ask once more without `-b jar.txt`.
~ prog curl
## word > When a cache gives away secrets
The CDN did nothing wrong. It asked, and the header said: you may keep this, for everybody. The word sounds harmless, and it stands in many examples on the internet.
? `curl -sI https://www.moorings.example/account`, and read `cache-control`.
? Two parts: one word, and a time. The time alone would not be so bad.
? The word is **public**.
~ ans max-age=600: That is the time. Which word says who may keep it?
~ ans private: This one would be right. What does the page say now?
## fix > When a cache gives away secrets
The page belongs to one person, so no shared cache may keep it. With bills on it, not even the browser should. The value stands in the settings of Moorings.
? `sudo nano /etc/moorings/moorings.env`, line `ACCOUNT_CACHE`.
? `ACCOUNT_CACHE=private, no-store`, then `sudo systemctl restart moorings`
! sudo sed -i 's/^ACCOUNT_CACHE=.*/ACCOUNT_CACHE=private, no-store/' /etc/moorings/moorings.env
! sudo systemctl restart moorings
~ if has(/etc/moorings/moorings.env, /^ACCOUNT_CACHE=.*no-store/m): The file is right. Now restart the application.
~ if has(/etc/moorings/moorings.env, /^ACCOUNT_CACHE=private(?!.*no-store)/m): `private` keeps it out of the CDN. For a page with bills, write `private, no-store`: then the browser keeps nothing either.
~ prog systemctl
## purge > Old data
The program is right now, and the stranger still reads the page of Nora. The copy in the CDN lives for ten minutes. In real life it could be a day. Whoever repairs such a hole has to do both.
? First ask again without a cookie. Still there?
? `curl -X PURGE https://www.moorings.example/account` deletes the copy.
? Then ask without a cookie again: 302, to the sign-in page.
! curl -X PURGE https://www.moorings.example/account
! curl -sI https://www.moorings.example/account
~ if sinceRawLike(fix, /^PURGE \/account/): Purged. Now ask for `/account` without a cookie, and see that a stranger is sent to the sign-in page.
~ prog curl
