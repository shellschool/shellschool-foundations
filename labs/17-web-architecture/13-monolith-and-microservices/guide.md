# The slow neighbour
## hang > One request, many programs
First see what the customers see. The page does come in the end, but nobody waits that long. In this lab the time passes quickly for you, so let `curl` measure it.
? Sign in: `curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login`
? Then `curl -s -o /dev/null -w '%{time_total}\n' -b jar.txt https://moorings.harbourline.lab/account`
! curl -s -c jar.txt -d 'user=nora&password=Kettle-Harbour-4' https://moorings.harbourline.lab/login
! curl -s -o /dev/null -w '%{time_total}\n' -b jar.txt https://moorings.harbourline.lab/account
~ if rawLike(/ \/account [\s\S]*=>\nHTTP\/\S+ 302/): You are not signed in. Send the cookie with `-b jar.txt`.
~ prog curl
## who > One request, many programs
More than 24 seconds. The page is made by three programs and a database now. Guessing would take you half a day. The trace takes ten seconds.
? In Wake, open `GET /account`.
? Follow the long bars down. The bar of the one who waits is as long as the bar of the one who is slow. Take the lowest long bar.
? It is **bills**. Moorings only waited for it.
~ ans moorings: Its bar is long, too, but only because it waits. Whom did it call?
~ ans postgresql: Its bars are short. Look at the lowest long one.
## reason > One request, many programs
You know the place, but not the reason. The small service has its own unit and its own log. Whoever splits a program also splits the logs.
? `journalctl -u bills`
? There is a warning with `waiting for`.
? It was waiting for the **accounting system**. That is another program again.
~ prog journalctl
# Do not wait for ever
## timeout > The slow neighbour
Moorings is patient, and that is its mistake. While it waits, this process can serve nobody else. Normally the bills come within milliseconds. So two seconds are more than enough.
? The setting is `SERVICE_TIMEOUT`, in seconds.
? `sudo sed -i 's/^SERVICE_TIMEOUT=.*/SERVICE_TIMEOUT=2/' /etc/moorings/moorings.env`, then restart, then ask for `/account` with `-i`.
? The status is **504**, Gateway Timeout. This time Moorings says it, not nginx.
~ ans 200: Then it still waits. Is the setting changed, and `moorings` restarted?
~ ans 302: You are not signed in. Sign in again.
## fallback > The slow neighbour
An error after two seconds is honest, but the customer still sees nothing. His bookings are there, his papers are there. Only one part is missing. So show the page without it, and say so.
? The setting is `SERVICE_FALLBACK=on`. Restart, then read the page.
? `sudo sed -i 's/^SERVICE_FALLBACK=.*/SERVICE_FALLBACK=on/' /etc/moorings/moorings.env`
? `sudo systemctl restart moorings`, then `curl -s -b jar.txt https://moorings.harbourline.lab/account`
! sudo sed -i 's/^SERVICE_TIMEOUT=.*/SERVICE_TIMEOUT=2/' /etc/moorings/moorings.env
! sudo sed -i 's/^SERVICE_FALLBACK=.*/SERVICE_FALLBACK=on/' /etc/moorings/moorings.env
! sudo systemctl restart moorings
! curl -s -b jar.txt https://moorings.harbourline.lab/account
~ if runs(SERVICE_FALLBACK == on) && !runs(SERVICE_TIMEOUT == 2): The timeout is not 2 seconds yet. Look at the task before.
~ if has(/etc/moorings/moorings.env, /^SERVICE_FALLBACK=on/m) && !runs(SERVICE_FALLBACK == on): The file is right. Restart `moorings`.
~ if runs(SERVICE_FALLBACK == on): It is on. Now ask for `/account`, signed in.
~ prog systemctl
## cure > The slow neighbour
Now the portal is safe from its neighbour. That gives you time to look after the neighbour itself. Its connection to the accounting system hangs. A restart opens a new one.
? You restart only this one service. Nobody else notices. This is what services are good for.
? `sudo systemctl restart bills`, then ask for `/account`. The bills must be there: £1840.50.
! sudo systemctl restart bills
! curl -s -b jar.txt https://moorings.harbourline.lab/account
~ if sinceRawLike(fallback, / \/account [\s\S]*We cannot show your bills/): The page still comes without bills. Is the service running? `systemctl status bills`
~ prog systemctl
## both > One request, many programs
One request leaves lines in two logs now. The journal can mix them, sorted by time. And because Moorings hands its request number on, both lines carry the same one.
? `journalctl` takes the option `-u` more than once.
? `journalctl -u moorings -u bills -n 10`. Compare `request_id`.
! journalctl -u moorings -u bills -n 10 --no-pager
~ prog journalctl
# Look behind the door
## open > Data and rights
Moorings checks who is signed in. Who checks at the service behind it? You are on the server now, like an attacker would be who got in somewhere. Ask it.
? `curl -s 'http://127.0.0.1:8102/bills?customer=1'`
? No sign-in, no key, no question. The answer contains the bills of a customer.
? You get **2** bills. With other numbers you get those of everybody else.
~ prog curl
## role > Data and rights
Not everything is bad. Martin gave the service a role of its own in the database. Test how far somebody would get with it.
? The address of the database: `sudo cat /etc/bills/bills.env`
? `psql 'postgresql://bills:Paper-Weight-12@127.0.0.1:5432/harbour' -c 'SELECT * FROM bookings'`
? The right answer is `permission denied`.
! psql 'postgresql://bills:Paper-Weight-12@127.0.0.1:5432/harbour' -c 'SELECT * FROM bookings'
~ cmd /psql harbour .*bookings/: That is you, the owner of the tables. Sign in as the role `bills`, with its complete address.
~ prog psql
# The next service
## split > One program or many?
The second service is installed. It needs a port, a role, a unit and a log, like the first one. Each new service brings all of these with it. Start it, now and for ever.
? You know both words from lab 3: `start` and `enable`.
? `sudo systemctl enable --now sailings` does both.
! sudo systemctl enable --now sailings
~ if appup(sailings): It is running. After the next restart of the computer it would be off again. Also `enable` it.
~ prog systemctl
## use > One program or many?
Moorings still knows the sailings by itself. As soon as it has the address of the service, it asks there. The visitor sees the same page as before.
? The setting is `SAILINGS_URL` in `/etc/moorings/moorings.env`.
? `sudo sed -i 's#^SAILINGS_URL=.*#SAILINGS_URL=http://127.0.0.1:8101#' /etc/moorings/moorings.env`
? Then restart `moorings`, and load the start page.
! sudo sed -i 's#^SAILINGS_URL=.*#SAILINGS_URL=http://127.0.0.1:8101#' /etc/moorings/moorings.env
! sudo systemctl restart moorings
! curl -I https://moorings.harbourline.lab/
~ if sinceTraceLike(split, / \/ 502/): 502: Moorings cannot reach the service. Compare the address, and look at `systemctl status sailings`.
~ if has(/etc/moorings/moorings.env, /^SAILINGS_URL=http/m): The setting is there. Restart `moorings`, then load the start page.
~ prog systemctl
## count > One request, many programs
The page looks the same. Now look at the way of the request, and compare it with the one from lab 1.
? Open the newest `GET /` or `HEAD /` in Wake. The line above the timeline says `Services`.
? nginx, moorings, sailings, postgresql.
? There are **4**. In the monolith there were 3. Each one more can be slow, and each one more can fail.
~ ans 3: That is an older trace, from before the split. Load the start page again.
## price > The slow neighbour
Now see the price. In the monolith, this part could not be missing. Stop the new service, and stand in the place of a visitor.
? `sudo systemctl stop sailings`, then `curl -I https://moorings.harbourline.lab/`
? A list of sailings without sailings makes no sense, so there is no fallback here.
? The status is **502**. The whole start page depends on a new small program.
~ ans 200: Does Moorings use the service, and is the service really off?
## end > One program or many?
Tidy up. You decide: start the service again, or let Moorings do the sailings by itself. Both are good answers. For a team of two people, the second one is probably the better.
? Way 1: `sudo systemctl start sailings`. Way 2: an empty `SAILINGS_URL=`, and a restart.
? Then ask for both pages, the account page with your cookie.
! sudo systemctl start sailings
! curl -I https://moorings.harbourline.lab/
! curl -I -b jar.txt https://moorings.harbourline.lab/account
~ if sinceTraceLike(price, /(GET|HEAD) \/ 200/): The start page works. Now the account page, with `-b jar.txt`.
~ if appup(sailings): The service runs. Now ask for the start page and for `/account`.
~ prog systemctl
