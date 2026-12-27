# Reverse proxies and load balancers

## What you'll learn
- What a reverse proxy does for a server
- To share the work among several servers, and to leave out the ill ones
- To tell the application who the visitor really is
- To end TLS at the front door
- To stop strangers, simple attacks and floods before they reach the application

## The front door
In the last lab, a proxy stood in front of the people. A **reverse proxy** stands in front of the servers. The visitor believes that he talks to the web server. In fact he talks to the proxy, and the proxy asks a server behind it.

```
visitor --- https --->  lb01  --- http --->  app1
                          |--------------->  app2
                          |--------------->  app3
```

What it is good for:

- **Sharing the work**: many servers look like one. Then it is called a **load balancer**.
- **No break**: a server can be repaired while the others work.
- **TLS in one place**: one certificate on one computer.
- **A place to say no**: bad requests stop here.
- **Hiding**: nobody outside learns names and addresses of the servers.

**HAProxy** is a free program that does all this. The file `/etc/haproxy/haproxy.cfg` has two important parts:

```
frontend web                  what comes in
    bind :80
    default_backend app

backend app                   where it goes
    balance roundrobin
    server app1 10.20.8.21:8000
```

Check it, then load it. A reload does not cut the visitors off:

```
sudo haproxy -c -f /etc/haproxy/haproxy.cfg
sudo systemctl reload haproxy
```

## Who gets the next request
| `balance` | Meaning |
|---|---|
| `roundrobin` | one after the other |
| `leastconn` | the one that has the fewest open connections |
| `source` | the same visitor address always gets the same server |

`weight 2` behind a server gives it twice as many requests.

## Is it healthy?
With the word `check`, HAProxy looks after each server every two seconds. Without more, it only tests whether the **port** opens. A program can be alive and still useless, for example without its database. So ask for a page:

```
backend app
    option httpchk GET /health
    server app1 10.20.8.21:8000 check
```

A code of 200 to 399 means healthy. After three bad answers, the server is **DOWN** and gets no more requests. After two good ones, it is back. The state can be asked at any time:

```
echo "show stat" | sudo socat stdio /run/haproxy/admin.sock
```

## Who is the visitor?
For the application, every request comes from the load balancer. Its log becomes useless, and rules for addresses do not work. So the proxy writes the address into a header:

```
backend app
    option forwardfor
```

This adds `X-Forwarded-For: 203.0.113.130`. But a header is only text, and every visitor can send one himself. If the application believes the first one it finds, anybody can say "I am in the office". So first throw away what came from outside:

```
frontend web
    http-request del-header X-Forwarded-For
```

The rule behind it is important for all of security: **never trust something that the other side can write**.

## TLS at the door
```
frontend web
    bind :80
    bind :443 ssl crt /etc/haproxy/certs/www.pem
    http-request redirect scheme https unless { ssl_fc }
```

`{ ssl_fc }` is a test: did this request come encrypted? The file `www.pem` contains the certificate **and** the private key, so only root may read it.

From here on, the proxy sees clear text, and so does everybody who can listen between it and the servers. This is called **TLS termination**.

## Staying on one server
HTTP forgets everything after each request. Many applications keep the session in the memory of one server. If the next request goes to another one, the visitor is a stranger again. There are two solutions. The better one: all servers keep the sessions in a common place. The quick one: a cookie that names the server.

```
backend app
    cookie SRV insert indirect nocache
    server app1 10.20.8.21:8000 check cookie a1
    server app3 10.20.8.23:8000 check cookie a3
```

This is called a **sticky session**. If the server dies, its sessions are lost all the same.

## Saying no
An **acl** gives a name to a test. `http-request` uses it. As always, the order counts.

```
    acl inside src 10.20.0.0/16
    acl is_admin path_beg /admin
    http-request deny if is_admin !inside
```

Several names in a row mean AND, `||` means OR, `!` means NOT.

A **web application firewall**, WAF, does the same with long lists of patterns for attacks. A small one:

```
    http-request deny if { query,url_dec -m reg -i union.*select }
```

`url_dec` translates `%20` back into a space, `-i` ignores capital letters. Without them, each attacker gets around the rule in a minute. Patterns also hit innocent people. Try your rule with real searches before you use it. And repair the application, because a WAF only wins time.

**Too many requests**: a table remembers how many requests each address has sent.

```
    stick-table type ip size 100k expire 30s store http_req_rate(10s)
    http-request track-sc0 src
    http-request deny deny_status 429 if { sc_http_req_rate(0) gt 20 }
```

Choose the number with care. Behind one address, a whole school can sit.

## Repairing without a break
```
echo "set server app/app1 state drain" | sudo socat stdio /run/haproxy/admin.sock
```

`drain` means: no new visitors, but those who are there may finish. `maint` takes it out at once, `ready` brings it back. The file is not changed, so a restart forgets it.

## Reading the log
```
203.0.113.130:41722 [18/Nov/2026:09:31:07.803] web~ app/app1 0/0/1/12/13 200 195 - - --VN ... "GET /cart HTTP/1.1"
```

Visitor and port, time, frontend (`~` means TLS), backend and server, five times in milliseconds, code, bytes. `<NOSRV>` means that no server was asked, because the proxy itself has answered.

## Walkthrough
1. Two more lines `server app2 10.20.8.22:8000` and `server app3 10.20.8.23:8000`, then `sudo systemctl reload haproxy`.
2. `sudo grep ' 500 ' /var/log/haproxy.log`: `app/app2`.
3. `option httpchk GET /health` in the backend, and `check` behind each server.
4. The status of `app2` is `DOWN`.
5. `option forwardfor` in the backend.
6. `http-request del-header X-Forwarded-For` in the frontend.
7. `bind :443 ssl crt /etc/haproxy/certs/www.pem` and `http-request redirect scheme https unless { ssl_fc }`.
8. In the capture you read `GET / HTTP/1.1`.
9. `cookie SRV insert indirect nocache`, and `cookie a1`, `a2`, `a3` behind the servers.
10. `http-request deny if { path_beg /admin } !{ src 10.20.0.0/16 }`.
11. `http-request deny if { query,url_dec -m reg -i union.*select }`.
12. Count the lines with 404 for each address: `192.0.2.201`.
13. The three lines with `stick-table`, `track-sc0` and `deny_status 429`.
14. `echo "set server app/app1 state maint" | sudo socat stdio /run/haproxy/admin.sock`.

## Further reading
- [HAProxy 2.8 Configuration Manual](https://docs.haproxy.org/2.8/configuration.html)
- [RFC 7239: Forwarded HTTP Extension](https://www.rfc-editor.org/rfc/rfc7239)
- [RFC 6585: Additional HTTP Status Codes, 429](https://www.rfc-editor.org/rfc/rfc6585)
- [OWASP: SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
