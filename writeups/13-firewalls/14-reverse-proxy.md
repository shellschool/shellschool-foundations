# Reverse proxies and load balancers

Customers see one address, but behind it work three servers, and one of them is ill. Build the front door of the company with HAProxy, share the work, keep liars and scanners out, and repair a server without anybody noticing.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/13-firewalls/14-reverse-proxy) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Three servers

### 1. Add `app2` and `app3` to the backend `app` in `/etc/haproxy/haproxy.cfg` on `lb01`, check the file, and reload. Then ask several times: `curl http://www.harbourline.example/`

The file knows only `app1`. Copy its line for the two new servers. The addresses are in `~/moorings.txt`.

```
[lb01] printf '    server app2 10.20.8.22:8000\n    server app3 10.20.8.23:8000\n' | sudo tee -a /etc/haproxy/haproxy.cfg
[lb01] sudo haproxy -c -f /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
curl http://www.harbourline.example/
curl http://www.harbourline.example/
curl http://www.harbourline.example/
```

### 2. One of the servers answers only with errors. Look into `/var/log/haproxy.log` on `lb01`: behind which **server** name stands the code `500`?

Every third answer is an error. The visitor only sees "sometimes it works". The log knows which server it was.

- `sudo grep ' 500 ' /var/log/haproxy.log`. If there is nothing, fetch the page some more times.
- Behind the name of the frontend stands `backend/server`.

**Answer:** `app2`

### 3. Its port is open, so HAProxy believes in it. Let it ask for `/health` and use only servers that answer well. Customers must never see `app2` again

Teach HAProxy to ask the right question. The portal has a page for it: `/health` says 200 only if the database is there, too.

```
[lb01] sudo sed -i 's/^    balance roundrobin/&\n    option httpchk GET \/health/; s/^\(    server app.*:8000\)$/\1 check/' /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
```

### 4. Ask the running program: `echo "show stat" | sudo socat stdio /run/haproxy/admin.sock | cut -d, -f1,2,18`. Which **status** does `app2` have?

HAProxy has a socket for administrators. You send a question and get a table, separated by commas. Column 1 is the backend, 2 the server, 18 the status.

- `echo "show stat" | sudo socat stdio /run/haproxy/admin.sock | cut -d, -f1,2,18`
- Look at the line `app,app2`.

**Answer:** `down`

## Who is there?

### 5. The portal says `Visitor 203.0.113.20` to everybody. That is `lb01` itself! Pass on the address of the **real** visitor

The portal wants to know from where somebody comes. For it, every request comes from `lb01`. One line in the backend helps.

```
[lb01] sudo sed -i 's/^    balance roundrobin/&\n    option forwardfor/' /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
curl http://www.harbourline.example/
```

### 6. On `out1`, try `curl -H 'X-Forwarded-For: 10.20.4.21' http://www.harbourline.example/admin`. The portal believes it! Throw away this header when it comes from outside, before you write your own

The portal reads the first `X-Forwarded-For` that it finds. HAProxy adds its own at the end. So the lie of the visitor comes first.

```
[out1] curl -H 'X-Forwarded-For: 10.20.4.21' http://www.harbourline.example/admin
[lb01] sudo sed -i 's/^    bind :80/&\n    http-request del-header X-Forwarded-For/' /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
```

### 7. Open port 443 with the certificate `/etc/haproxy/certs/www.pem`, and send everybody who comes with http to https

Until now, passwords travel in clear text through the internet. The certificate is ready. Two lines are needed: a second door, and a sign at the first one.

```
[lb01] sudo sed -i 's/^    bind :80/&\n    bind :443 ssl crt \/etc\/haproxy\/certs\/www.pem\n    http-request redirect scheme https unless { ssl_fc }/' /etc/haproxy/haproxy.cfg
[lb01] sudo haproxy -c -f /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
curl -I http://www.harbourline.example/
```

### 8. Between `lb01` and the servers, the traffic is not encrypted. Prove it with `sudo timeout 8 tcpdump -n -A -i eth0 port 8000` on `lb01`, while a page is fetched. Which **protocol and version** stands behind `GET /`?

Outside there is TLS. Now stand between the front door and the rooms, and listen.

- On `lb01`: `sudo timeout 8 tcpdump -n -A -i eth0 port 8000`. The health checks bring packets by themselves. For a page, fetch one on `pc1` in the meantime.
- Look for the line that begins with `GET /`. Behind the path stands the protocol.

**Answer:** `http/1.1`

## Visitors, wanted and unwanted

### 9. Sign in with `/login?user=paige`, then open `/cart`: often it says `Please sign in`, because the other server does not know you. Let HAProxy keep each visitor on **one** server, with a cookie

Try it: `curl -c jar -b jar 'https://www.harbourline.example/login?user=paige'`, then `/cart` some times. Give each server a short name, and let HAProxy put it into a cookie.

```
[lb01] sudo sed -i 's/^    balance roundrobin/&\n    cookie SRV insert indirect nocache/; s/^\(    server app\([123]\).* check\)$/\1 cookie a\2/' /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
```

### 10. Strangers should not even see `/admin`. Answer them with 403 on `lb01` already. The office still gets in

The portal refuses strangers itself. But what does not reach the portal cannot find a hole in it. A second lock costs one line.

```
[lb01] sudo sed -i 's/^    default_backend app/    http-request deny if { path_beg \/admin } !{ src 10.20.0.0\/16 }\n&/' /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
```

### 11. Attackers send pieces of SQL in the search, such as `q=1 union select`. Deny requests whose query contains `union` followed by `select`, also in capital letters and with `%20`. But customers may search for `credit union`

Look at what an attacker can change: capital letters, `%20` or `+` for a space, `%6F` for an o. Decode first, then compare. And think of the customers who look for a bank.

```
[lb01] sudo sed -i 's/^    default_backend app/    http-request deny if { query,url_dec -m reg -i union.*select }\n&/' /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
```

### 12. `~/haproxy.log.1` is the log of yesterday. One visitor has asked for hundreds of pages that do not exist, within minutes. Which **address**?

A normal visitor clicks on links, and links lead to pages that exist. A program that guesses names gets one 404 after the other.

- First only the lines with 404: `grep ' 404 ' ~/haproxy.log.1 | less`.
- The visitor is column 4, with the port behind a colon. Count: `... | awk '{split($4, a, ":"); print a[1]}' | sort | uniq -c | sort -n`.

**Answer:** `192.0.2.201`

### 13. Slow such visitors down: whoever sends more than **20** requests in 10 seconds gets the code **429**. Normal visitors must not notice anything

Nobody clicks twenty times in ten seconds. HAProxy needs a table to remember, a line that counts, and a line that decides.

```
[lb01] sudo sed -i 's/^    default_backend app/    stick-table type ip size 100k expire 30s store http_req_rate(10s)\n    http-request track-sc0 src\n    http-request deny deny_status 429 if { sc_http_req_rate(0) gt 20 }\n&/' /etc/haproxy/haproxy.cfg
[lb01] sudo haproxy -c -f /etc/haproxy/haproxy.cfg
[lb01] sudo systemctl reload haproxy
```

### 14. Martin wants to update `app1`. Take it out through the admin socket, without changing the file. The portal stays online

Now everything pays off. One server goes out for its update, and no customer notices.

```
[lb01] echo "set server app/app1 state maint" | sudo socat stdio /run/haproxy/admin.sock
curl https://www.harbourline.example/
```
