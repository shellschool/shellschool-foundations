# Reverse proxies and load balancers

## What you'll learn
- What a reverse proxy changes in a request, and which facts it must pass on
- How a load balancer shares requests among several copies of an application
- What happens when one copy fails or is taken out for work
- Why sessions get lost behind a load balancer, and two ways to cure it

## Reverse and forward
A **proxy** stands in the middle and speaks for somebody else. For whom, that is the difference:

| | Stands in front of | Speaks for | Example |
|---|---|---|---|
| Forward proxy | the people | the client | the proxy of a company, through which all staff go out |
| **Reverse proxy** | the servers | the server | nginx in front of Moorings |

With a reverse proxy, the visitor does not know what is behind it. That is useful: you can move, split and double the servers without telling anybody. The proxy also has a good place for things that all servers need: encryption (this is called **TLS termination**), limits, compression, one common log.

## What gets lost on the way
There are two connections now: visitor to nginx, and nginx to the application. The application only sees the second one. So it believes that nginx is the visitor. Three facts get lost, and nginx must write them into headers:

| Fact | Without help the application sees | The usual header |
|---|---|---|
| Which name did the visitor type? | `Host: 127.0.0.1:8001` | `Host` |
| From which address did he come? | `127.0.0.1` | `X-Forwarded-For` |
| http or https? | `http` | `X-Forwarded-Proto` |

```
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
```

What goes wrong without them: links in mails lead to `127.0.0.1`. The log names the same address for all visitors, so you cannot find an attacker. An application that insists on https sends the visitor to https, sees http again, and sends him round and round (*too many redirects*).

`$proxy_add_x_forwarded_for` adds the address of the visitor at the end of a list that may exist already. With several proxies in a row, the list grows: `client, proxy1, proxy2`. There is also an official header for all of this, `Forwarded` (RFC 7239). It is used less often.

The application must be told to believe these headers. In Moorings the setting is `TRUST_PROXY`. That is safe only when nobody can reach the application without the proxy.

## Sharing the work
A **load balancer** is a reverse proxy with several servers behind it. In nginx, an `upstream` block names them. It stands outside of `server`:

```
upstream moorings_app {
    server 127.0.0.1:8001;
    server 127.0.0.1:8002;
    server 127.0.0.1:8003;
}
```

Then `proxy_pass http://moorings_app;`. Real copies usually run on different computers. Then the failure of one computer hurts nobody.

| Method | Line in `upstream` | The next request goes to |
|---|---|---|
| Round robin | (nothing, this is normal) | the next one in the row |
| Weighted | `server ... weight=2;` | the next one, but a strong server gets more turns |
| Least connections | `least_conn;` | the server with the fewest open requests |
| By address | `ip_hash;` | always the same one for the same visitor |

With one single visitor, `least_conn` looks exactly like round robin, because nobody else is waiting.

More copies are called **horizontal scaling**. A larger computer is called **vertical scaling**. The second is simpler, but it ends at the largest computer that you can buy, and that computer is still a single one.

## When one copy fails
nginx learns from failures. If it cannot connect, it tries the next server, and the visitor waits a few milliseconds longer. After `max_fails` failures (normally 1) within `fail_timeout` (normally 10 seconds), it leaves this server out for 10 seconds, then tries it again. This is a **passive** health check: it needs a real request to notice the problem. Large load balancers also ask a special page of each server every few seconds. This is an **active** health check.

A request that may have been worked on already is a special case. If a `POST` runs into a timeout, nginx does not repeat it elsewhere. Otherwise a customer could book twice.

| Word behind `server` | Meaning |
|---|---|
| `down` | out of service. Good for planned work |
| `backup` | used only when all others are gone. Not together with `ip_hash` |
| `weight=N` | gets N turns |
| `max_fails=N fail_timeout=Ns` | when a server counts as dead, and for how long |

With this, you can update a portal in the middle of the day: take out one copy, update it, put it back, then the next. This is called a **rolling update**.

## The lost session
Somebody signs in. The application writes "this cookie belongs to Nora" into its **memory**. The next request goes to another copy, and this one has never heard of Nora. It asks her to sign in again.

| Cure | How | Weak point |
|---|---|---|
| Sticky sessions | `ip_hash`, or a cookie of the load balancer | when this copy stops, its sessions are gone. All people behind one company address land on the same copy |
| **Shared store** | all copies keep sessions in one database or a fast store such as Redis | one more thing that has to run |
| Token | the client carries everything, signed (you know JWT) | hard to end before its time |

A copy that keeps nothing for the next request is called **stateless**. Stateless copies are all equal. You can start and stop them as you like. This is the most important rule for applications that shall grow.

In Moorings, a setting decides: `SESSION_STORE=memory` or `SESSION_STORE=database`.

## Walkthrough
1. `curl -s https://moorings.harbourline.lab/debug/request`. Read the part `headers`.
2. The line `client_address_in_the_log`.
3. Add the three `proxy_set_header` lines below `proxy_pass`. Test, reload, look again.
4. Write the `upstream` block at the top of the file. Change `proxy_pass` to its name. Then ask a few times.
5. A loop: `for i in 1 2 3 4 5 6; do curl -s https://moorings.harbourline.lab/debug/request | jq -r .answered_by; done`
6. Write `weight=2` behind the first server. Reload, and run the loop again.
7. `sudo systemctl stop moorings-2`, then the loop with the start page.
8. In Wake, open the trace with the red mark. Lines with `try` show each server.
9. Start the copy. Sign in with `-c jar.txt`, then ask with `-b jar.txt` and `-I`, several times.
10. Read the settings, with `sudo`.
11. Write `ip_hash;` as the first line of the upstream block. Reload. Test it if you like.
12. Change the setting, restart all three, take `ip_hash;` out, reload.
13. Sign in once more, then ask several times.

## Further reading
- [nginx: HTTP load balancing](https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/)
- [nginx: the upstream module](https://nginx.org/en/docs/http/ngx_http_upstream_module.html)
- [MDN: X-Forwarded-For](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For)
- [The Twelve-Factor App: Processes](https://12factor.net/processes)
