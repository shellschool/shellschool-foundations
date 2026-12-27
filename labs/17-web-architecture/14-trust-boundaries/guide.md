# The view from outside
## doors > How an attacker looks at it
Before you think about clever tricks, count the doors. A door that nobody knows about is the best one for a thief. The list of listening programs is honest.
? `sudo ss -tlnp`
? Look at the column with the local address. `127.0.0.1` is only for this computer. `0.0.0.0` is for everybody.
? Besides 22, 80 and 443 there is **8001**, the application itself.
~ ans 5432: The database listens on `127.0.0.1` only. That is right.
~ ans 8712: This one listens on `127.0.0.1` only. Look for `0.0.0.0`.
## round > How an attacker looks at it
Is it really open, or does something else protect it? You find out only from outside. The computer `probe` stands outside of your network. For this test, the router lets it through to web01.
? `ssh probe COMMAND` runs a command there and shows the result here.
? `ssh probe curl -s http://10.20.4.20:8001/healthz`
! ssh probe curl -s http://10.20.4.20:8001/healthz
~ cmd /^curl .*8001/: That is from inside. Put `ssh probe` in front.
~ prog ssh
## staff > Everything in a request is only text
This page shows all bookings of all customers. It has no sign-in, because "it can only be reached from our own network". Such sentences are worth a test.
? `ssh probe curl -s https://moorings.harbourline.lab/staff`
? The page refuses, and it tells you why.
? It names **203.0.113.50**, the address of `probe`.
~ ans 10.20.4.20: That is web01. Ask from `probe`.
## lie > Everything in a request is only text
The connection to Moorings comes from nginx. So Moorings can know the address of the visitor only from the header `X-Forwarded-For`. And headers are text that anybody can write.
? Which address would the page like? One that begins with `10.20.4.`
? `ssh probe "curl -s -H 'X-Forwarded-For: 10.20.4.5' https://moorings.harbourline.lab/staff"`
? The double quotes are needed, or the shell on the other side cuts the header at the space.
! ssh probe "curl -s -H 'X-Forwarded-For: 10.20.4.5' https://moorings.harbourline.lab/staff"
~ cmd /^curl .*staff/: From web01 you are inside already. Do it from `probe`.
~ cmd /ssh probe curl .*-H/: The quotes get lost on the way. Put the complete command for `probe` into double quotes.
~ prog ssh
## foreign > A map with lines
There is also a line between two customers. Nora is signed in, and that is right. But a sign-in only says who she is. It does not say that booking 3 is hers.
? `curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login`
? `curl -s -b jar.txt https://moorings.harbourline.lab/bookings/3`
? It belongs to **Northwind Tea**. She could go through all numbers.
~ ans Baltic Timber: That is Nora's own company. Look at booking 3.
# Close the doors
## bind > Closing doors, in layers
Begin with the largest hole. With a direct way to the application, everything that nginx does would be useless. You know this setting from lab 3.
? `BIND=127.0.0.1` in `/etc/moorings/moorings.env`, then restart.
? `sudo sed -i 's/^BIND=.*/BIND=127.0.0.1/' /etc/moorings/moorings.env`, then `sudo systemctl restart moorings`
! sudo sed -i 's/^BIND=.*/BIND=127.0.0.1/' /etc/moorings/moorings.env
! sudo systemctl restart moorings
~ if has(/etc/moorings/moorings.env, /^BIND=127\.0\.0\.1/m): The file is right. The program reads it only when it starts.
~ prog systemctl
## wall > Closing doors, in layers
Somebody will change this setting again one day, for a quick test. Then a second layer should hold. The firewall does not care about settings of programs.
? First allow what is needed: 22 for you, 80 and 443 for the visitors.
? `sudo ufw allow 22/tcp`, `sudo ufw allow 80/tcp`, `sudo ufw allow 443/tcp`, then `sudo ufw enable`
! sudo ufw allow 22/tcp
! sudo ufw allow 80/tcp
! sudo ufw allow 443/tcp
! sudo ufw --force enable
~ if fwon() && firewall(22 == closed): Port 22 is closed! On a real server you would have locked yourself out. Quickly: `sudo ufw allow 22/tcp`.
~ if fwon() && firewall(443 == closed): The visitors cannot reach port 443 any more. Allow it.
~ if fwon() && firewall(80 == closed): Port 80 is needed, too. It sends visitors to https.
~ if firewall(8001 == open) && fwon(): Something still lets port 8001 through. Look at `sudo ufw status`.
~ prog ufw
## believe > Everything in a request is only text
Now the lie. nginx knows the truth, because it holds the connection. It should not pass on what the visitor claims. One word changes in one line.
? In `/etc/nginx/sites-available/moorings`, `$proxy_add_x_forwarded_for` becomes `$remote_addr`.
? `sudo sed -i 's/\$proxy_add_x_forwarded_for/$remote_addr/' /etc/nginx/sites-available/moorings`, test, reload.
? Then repeat your command from `probe`. It must be refused now.
! sudo sed -i 's/\$proxy_add_x_forwarded_for/$remote_addr/' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! ssh probe "curl -s -H 'X-Forwarded-For: 10.20.4.5' https://moorings.harbourline.lab/staff"
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line.
~ if reloaded(X-Forwarded-For $remote_addr): nginx tells the truth now. Try the trick again from `probe`.
~ if has(/etc/nginx/sites-available/moorings, /X-Forwarded-For\s+\$remote_addr/): The line is right. Reload nginx.
~ prog nginx
## owner > A map with lines
The line between two customers can only be guarded by the application. nginx and the firewall see a normal request for a normal page.
? The setting is `CHECK_OWNER`.
? `sudo sed -i 's/^CHECK_OWNER=.*/CHECK_OWNER=on/' /etc/moorings/moorings.env`, restart, then ask for `/bookings/3` with the cookie of Nora.
! sudo sed -i 's/^CHECK_OWNER=.*/CHECK_OWNER=on/' /etc/moorings/moorings.env
! sudo systemctl restart moorings
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
! curl -i -b jar.txt https://moorings.harbourline.lab/bookings/3
~ if runs(CHECK_OWNER == on): The check is on. Now ask for `/bookings/3` as Nora.
~ if has(/etc/moorings/moorings.env, /^CHECK_OWNER=on/m): The file is right. Restart the application.
~ prog systemctl
## own > Closing doors, in layers
Half of the test is done: the wrong one is kept out. The other half is forgotten often: the right one must still come in.
? Booking 2 belongs to Baltic Timber.
? `curl -s -b jar.txt https://moorings.harbourline.lab/bookings/2`
! curl -s -b jar.txt https://moorings.harbourline.lab/bookings/2
~ prog curl
## inner > Closing doors, in layers
These two pages tell nothing secret, but they help to draw the map. For your own people they are useful. So they stay, but only for your own network.
? The lesson has the complete `location`. Put it above `location / {`.
? Test and reload. Then `curl -s https://moorings.harbourline.lab/metrics` from here: 200.
? And `ssh probe curl -i https://moorings.harbourline.lab/metrics`: 403.
! sudo sed -i 's#^    \# everything else: the application#    location ~ ^/(metrics|debug/) {\n        allow 10.20.4.0/24;\n        deny  all;\n        proxy_pass http://moorings_app;\n        proxy_set_header Host $host;\n        proxy_set_header X-Forwarded-For $remote_addr;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n\n&#' /etc/nginx/sites-available/moorings
! sudo nginx -t && sudo systemctl reload nginx
! curl -s https://moorings.harbourline.lab/metrics
! ssh probe curl -i https://moorings.harbourline.lab/metrics
~ if nginx-test == bad: `sudo nginx -t` found a mistake, and it names the line.
~ if sincefromLike(foreign, /^10\.20\.4\.\d+ (GET|HEAD) \S*\/metrics 403/): You have locked out your own network. The line `allow` must stand above `deny all`.
~ if has(/etc/nginx/sites-available/moorings, /deny\s+all/): The rule is written. Reload nginx, then try `/metrics` from here and from `probe`.
~ prog nginx
## count > How an attacker looks at it
At the end you do what you did at the beginning, and compare. This is the page that belongs into the report for Paige: before and after.
? `ssh probe nc -zv -w 2 10.20.4.20 443`, and the same with the other ports.
? In one go: `for p in 22 80 443 5432 8001; do ssh probe nc -zv -w 2 10.20.4.20 $p; done`
? **3** are open: 22, 80 and 443. The other two do not answer at all.
~ ans 4: Is 8001 still open? Look at the tasks before.
~ ans 5: From `probe`, not from web01. And is the firewall on?
