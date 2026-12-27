# Three servers
## share > The front door
The file knows only `app1`. Copy its line for the two new servers. The addresses are in `~/moorings.txt`.
! [lb01] printf '    server app2 10.20.8.22:8000\n    server app3 10.20.8.23:8000\n' | sudo tee -a /etc/haproxy/haproxy.cfg
! [lb01] sudo haproxy -c -f /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
! curl http://www.harbourline.example/
! curl http://www.harbourline.example/
! curl http://www.harbourline.example/
? `sudo nano /etc/haproxy/haproxy.cfg` in the window `lb01`. The new lines belong under `backend app`.
? `server app2 10.20.8.22:8000` and `server app3 10.20.8.23:8000`.
? Then `sudo haproxy -c -f /etc/haproxy/haproxy.cfg` and `sudo systemctl reload haproxy`
~ if haproxy-check == bad: The file has a mistake. The message names the line. The old configuration is still working.
~ if fileLike(lb01:/etc/haproxy/haproxy.cfg, /10\.20\.8\.23/) && spread(out1, http://www.harbourline.example/, app1): The file is right, but the running program does not know it yet: `sudo systemctl reload haproxy`.
## ill > Reading the log
Every third answer is an error. The visitor only sees "sometimes it works". The log knows which server it was.
! [lb01] sudo grep ' 500 ' /var/log/haproxy.log
? `sudo grep ' 500 ' /var/log/haproxy.log`. If there is nothing, fetch the page some more times.
? Behind the name of the frontend stands `backend/server`.
? It is **app2**
~ ans app: This is the name of the backend. Which server in it?
~ ans web: This is the frontend. The next word names the server.
## health > Is it healthy?
Teach HAProxy to ask the right question. The portal has a page for it: `/health` says 200 only if the database is there, too.
! [lb01] sudo sed -i 's/^    balance roundrobin/&\n    option httpchk GET \/health/; s/^\(    server app.*:8000\)$/\1 check/' /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
? You need two things in the backend: `option httpchk GET /health`, and the word `check` at the end of each `server` line.
? `server app1 10.20.8.21:8000 check`, and the same for the others.
? Then reload. After some seconds, `app2` is out
~ if fileLike(lb01:/etc/haproxy/haproxy.cfg, /:8000 +check/) && !fileLike(lb01:/etc/haproxy/haproxy.cfg, /httpchk/): With `check` alone, only the port is tested, and the port of `app2` is open. Add `option httpchk GET /health`.
~ if fileLike(lb01:/etc/haproxy/haproxy.cfg, /httpchk/) && !fileLike(lb01:/etc/haproxy/haproxy.cfg, /:8000.* check/): You have said how to ask, but not whom. Write `check` behind each server.
~ if spread(out1, http://www.harbourline.example/, app1): Now only `app1` is left. Is `app3` still in the file, and healthy?
## down > Is it healthy?
HAProxy has a socket for administrators. You send a question and get a table, separated by commas. Column 1 is the backend, 2 the server, 18 the status.
! [lb01] echo "show stat" | sudo socat stdio /run/haproxy/admin.sock | cut -d, -f1,2,18
? `echo "show stat" | sudo socat stdio /run/haproxy/admin.sock | cut -d, -f1,2,18`
? Look at the line `app,app2`.
? It is **DOWN**
~ ans up: This is the status of the healthy ones. Look at the line `app,app2`.
# Who is there?
## visitor > Who is the visitor?
The portal wants to know from where somebody comes. For it, every request comes from `lb01`. One line in the backend helps.
! [lb01] sudo sed -i 's/^    balance roundrobin/&\n    option forwardfor/' /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
! curl http://www.harbourline.example/
? The header is called `X-Forwarded-For`. HAProxy has an option for it.
? `option forwardfor` in the backend (or in `defaults`).
? Reload, and `curl http://www.harbourline.example/` shows your own address
~ if fileLike(lb01:/etc/haproxy/haproxy.cfg, /forwardfor/) && noweb(out1, http://www.harbourline.example/, /Visitor 203\.0\.113\.130/): The line is there. Have you reloaded HAProxy?
## liar > Who is the visitor?
The portal reads the first `X-Forwarded-For` that it finds. HAProxy adds its own at the end. So the lie of the visitor comes first.
! [out1] curl -H 'X-Forwarded-For: 10.20.4.21' http://www.harbourline.example/admin
! [lb01] sudo sed -i 's/^    bind :80/&\n    http-request del-header X-Forwarded-For/' /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
? `http-request` can change headers: `set-header`, `add-header`, `del-header`.
? In the frontend: `http-request del-header X-Forwarded-For`. HAProxy does this first, and adds the right one later.
? Then reload. The office must still see `/admin`
~ if noweb(pc1, http://www.harbourline.example/admin, /Admin area/): Now the office does not get in either. The portal needs the true address: keep `option forwardfor`.
~ if fileLike(lb01:/etc/haproxy/haproxy.cfg, /add-header +X-Forwarded-For/i): `add-header` puts another one behind the lie. Delete the old header first.
## tls > TLS at the door
Until now, passwords travel in clear text through the internet. The certificate is ready. Two lines are needed: a second door, and a sign at the first one.
! [lb01] sudo sed -i 's/^    bind :80/&\n    bind :443 ssl crt \/etc\/haproxy\/certs\/www.pem\n    http-request redirect scheme https unless { ssl_fc }/' /etc/haproxy/haproxy.cfg
! [lb01] sudo haproxy -c -f /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
! curl -I http://www.harbourline.example/
? In the frontend: `bind :443 ssl crt /etc/haproxy/certs/www.pem`.
? For the visitors with http: `http-request redirect scheme https unless { ssl_fc }`. The spaces inside the braces are important.
? Then check and reload. `curl -I http://www.harbourline.example/` shows `302` and `location: https://...`
~ if haproxy-check == bad: Read the message. `no SSL certificate specified` means that `crt` and the file are missing.
~ if web(out1, https://www.harbourline.example/, /Moorings/) && web(out1, http://www.harbourline.example/, /Moorings/): Port 443 works, but whoever comes with http stays there. The `redirect` is missing.
~ if web(out1, https://www.harbourline.example/, /^HTTP\S+ 30/): Now https is redirected to https, again and again. Add `unless { ssl_fc }`.
## clear > TLS at the door
Outside there is TLS. Now stand between the front door and the rooms, and listen.
! [lb01] (sleep 1; curl -s http://10.20.8.21:8000/ > /dev/null) & sudo timeout 4 tcpdump -n -A -i eth0 port 8000
? On `lb01`: `sudo timeout 8 tcpdump -n -A -i eth0 port 8000`. The health checks bring packets by themselves. For a page, fetch one on `pc1` in the meantime.
? Look for the line that begins with `GET /`. Behind the path stands the protocol.
? For your page it says **HTTP/1.1**, readable for everybody
~ ans http/1.0: This is the health check, `GET /health`. The page of a visitor is `GET /`.
# Visitors, wanted and unwanted
## sticky > Staying on one server
Try it: `curl -c jar -b jar 'https://www.harbourline.example/login?user=paige'`, then `/cart` some times. Give each server a short name, and let HAProxy put it into a cookie.
! [lb01] sudo sed -i 's/^    balance roundrobin/&\n    cookie SRV insert indirect nocache/; s/^\(    server app\([123]\).* check\)$/\1 cookie a\2/' /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
? In the backend: `cookie SRV insert indirect nocache`.
? And at the end of each server line a value: `cookie a1`, `cookie a2`, `cookie a3`.
? Three server lines, each with its own value, then reload
~ if fileLike(lb01:/etc/haproxy/haproxy.cfg, /cookie +SRV/) && !fileLike(lb01:/etc/haproxy/haproxy.cfg, /server .*cookie/): HAProxy sets a cookie, but the servers have no values. Add `cookie a1` and so on.
~ if fileLike(lb01:/etc/haproxy/haproxy.cfg, /balance +source/): `balance source` keeps an address on one server. But a whole company behind one address would then sit on one server. Use a cookie.
## admin > Saying no
The portal refuses strangers itself. But what does not reach the portal cannot find a hole in it. A second lock costs one line.
! [lb01] sudo sed -i 's/^    default_backend app/    http-request deny if { path_beg \/admin } !{ src 10.20.0.0\/16 }\n&/' /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
? The path begins with `/admin`: `{ path_beg /admin }`. The address is not from the office: `!{ src 10.20.0.0/16 }`.
? Both in one line mean AND.
? `http-request deny if { path_beg /admin } !{ src 10.20.0.0/16 }` in the frontend
~ if noweb(pc1, https://www.harbourline.example/admin, /Admin area/): The office is locked out, too. The `!` in front of the address test is missing, or the network is wrong.
~ if web(out1, https://www.harbourline.example/admin, /403/) && noweb(out1, https://www.harbourline.example/admin/users, /administrative rules/): `/admin` is closed, but `/admin/users` is not. Use `path_beg`, not `path`.
## waf > Saying no
Look at what an attacker can change: capital letters, `%20` or `+` for a space, `%6F` for an o. Decode first, then compare. And think of the customers who look for a bank.
! [lb01] sudo sed -i 's/^    default_backend app/    http-request deny if { query,url_dec -m reg -i union.*select }\n&/' /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
? The part behind the `?` is called `query`. `query,url_dec` decodes it. `-m reg` compares with a pattern, `-i` ignores capitals.
? The pattern: `union`, then anything, then `select`.
? `http-request deny if { query,url_dec -m reg -i union.*select }`
~ if web(out1, https://www.harbourline.example/search?q=credit%20union, /403/): Somebody who looks for `credit union` is stopped, too. Both words must be there.
~ if web(out1, https://www.harbourline.example/search?q=1%20union%20select%202, /403/) && noweb(out1, https://www.harbourline.example/search?q=1+UNION+SELECT+2, /403/): Capital letters get through. Add `-i`.
~ if web(out1, https://www.harbourline.example/search?q=1%20union%20select%202, /403/) && noweb(out1, https://www.harbourline.example/search?q=1%20uni%6Fn%20SeLect%202, /403/): `uni%6Fn` gets through. Decode first: `query,url_dec`.
## scanner > Reading the log
A normal visitor clicks on links, and links lead to pages that exist. A program that guesses names gets one 404 after the other.
! grep -c ' 404 ' ~/haproxy.log.1
! grep ' 404 ' ~/haproxy.log.1 | awk '{split($4, a, ":"); print a[1]}' | sort | uniq -c | sort -n
? First only the lines with 404: `grep ' 404 ' ~/haproxy.log.1 | less`.
? The visitor is column 4, with the port behind a colon. Count: `... | awk '{split($4, a, ":"); print a[1]}' | sort | uniq -c | sort -n`.
? It is **192.0.2.201**, with 240 names within a few minutes, at three in the morning
~ ans 203.0.113.61: This is a good customer with an old bookmark. Count the lines with 404 for each address.
~ ans 198.51.100.9: This one looks for `/robots.txt` twice an hour. It is a search engine.
## rate > Saying no
Nobody clicks twenty times in ten seconds. HAProxy needs a table to remember, a line that counts, and a line that decides.
! [lb01] sudo sed -i 's/^    default_backend app/    stick-table type ip size 100k expire 30s store http_req_rate(10s)\n    http-request track-sc0 src\n    http-request deny deny_status 429 if { sc_http_req_rate(0) gt 20 }\n&/' /etc/haproxy/haproxy.cfg
! [lb01] sudo haproxy -c -f /etc/haproxy/haproxy.cfg
! [lb01] sudo systemctl reload haproxy
? Three lines in the frontend. The first: `stick-table type ip size 100k expire 30s store http_req_rate(10s)`.
? The second counts: `http-request track-sc0 src`.
? The third: `http-request deny deny_status 429 if { sc_http_req_rate(0) gt 20 }`
~ if flood(out1, https://www.harbourline.example/, 429) && !calm(out1, https://www.harbourline.example/, 10): Ten requests are already too many for your rule. The limit is 20 in 10 seconds.
~ if flood(out1, https://www.harbourline.example/, 403): Floods are stopped, but with the code 403. `deny_status 429` tells the visitor the reason.
~ if fileLike(lb01:/etc/haproxy/haproxy.cfg, /gt 20/) && !flood(out1, https://www.harbourline.example/, 429): The limit is there, but nothing is counted. Is `http-request track-sc0 src` above it, and is the file loaded?
## maintain > Repairing without a break
Now everything pays off. One server goes out for its update, and no customer notices.
! [lb01] echo "set server app/app1 state maint" | sudo socat stdio /run/haproxy/admin.sock
! curl https://www.harbourline.example/
? The socket is `/run/haproxy/admin.sock`, as with `show stat`. The server is called `app/app1`.
? `set server app/app1 state drain` or `... state maint`.
? `echo "set server app/app1 state maint" | sudo socat stdio /run/haproxy/admin.sock`
~ if hastate(lb01, app/app3, MAINT|DRAIN): You have taken out `app3`. Bring it back with `state ready`.
~ if hastate(lb01, app/app1, MAINT|DRAIN) && noweb(out1, https://www.harbourline.example/, /app3/): `app1` is out, and nobody is left. Is `app3` healthy?
