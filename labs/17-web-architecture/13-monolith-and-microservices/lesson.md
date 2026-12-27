# Monolith and microservices

## What you'll learn
- What a monolith is, and why many good systems are one
- What a company wins and pays when it splits a program into services
- How one slow service can stop all others, and how timeouts and fallbacks prevent it
- Why an inner service must also ask who is calling

## One program or many?
Until yesterday, Moorings was one program: sailings, bookings, papers, bills. Such a program is called a **monolith**. All functions live in one process, and call each other directly.

With **microservices**, each function is a program of its own. It has its own port, its own settings, its own data, and it talks to the others over the network, usually with an API like the one from lab 6.

```
Monolith                       Services

nginx                          nginx
  |                              |
Moorings                       Moorings ----> bills     ----> tables of bills
 (sailings, bookings,            |     \----> sailings  ----> tables of sailings
  bills, papers)                 |
  |                              v
database                       tables of bookings
```

| | Monolith | Microservices |
|---|---|---|
| Start and update | all at once | each part alone |
| A call to another part | a function, some nanoseconds | a request, about a millisecond, and it can fail |
| One change over several parts | one commit | several teams, several versions |
| Find a mistake | one log | many logs, you need traces |
| One transaction over everything | easy | hard |
| Grow | copy everything | copy only the busy part |
| Works well for | small teams, new products | many teams, large products |

Neither of them is modern or old. A good rule: begin with a well-ordered monolith. Split off a part when you have a reason, for example a team of its own, or a part that needs much more power than the rest. A program that was split without a plan has the disadvantages of both worlds.

In between stand many real systems: one large program with three or four services around it. Moorings is on its way there.

## One request, many programs
A page is now made by several services. The number that you know from the last lab, the request ID, travels with every call. A trace shows the chain:

```
nginx     GET /account
 moorings  GET /account
  postgresql  SELECT ... FROM bookings
  bills       GET /bills
   postgresql   SELECT ... FROM bills
```

`journalctl -u moorings -u bills` shows the logs of both, sorted by time.

At the edge there is often an **API gateway**. It is a reverse proxy that knows all services: it looks at the path, sends the request to the right one, checks the key, and counts. For the visitor it still looks like one address.

## The slow neighbour
A function in the same program answers, or the whole program dies. A service on the network has a third state, and it is the worst: it does not answer, and it does not say no.

If Moorings waits 30 seconds for the bills, one of its processes is blocked for 30 seconds. A few customers press reload, and all processes are waiting. Now the start page does not work either, although it needs no bills. The failure climbs from a small service up to the whole portal. This is a **cascading failure**.

| Tool | What it does | In Moorings |
|---|---|---|
| **Timeout** | wait only so long, then give up | `SERVICE_TIMEOUT` |
| **Fallback** | go on without this part, or with an older answer | `SERVICE_FALLBACK` |
| **Circuit breaker** | after some failures, do not even ask for a while, and give the other side time to recover | not built in |
| **Bulkhead** | allow only a part of the processes to wait for one service | not built in |

A page that is missing a part is better than no page. This is called **graceful degradation**. But somebody has to think about it for each part: an account page without bills is fine, a payment without a check of the money is not.

How long should a timeout be? Look at how long the service usually takes, and add a good margin. For something that takes 10 milliseconds, two seconds are generous.

## Data and rights
In a clean split, each service owns its data, and nobody else touches its tables. If all services write into the same tables, you have split the program, but not the problem. A first step is a role for each service, which can only see its own tables. In this lab, `bills` may read the table `bills` and nothing else. Whoever breaks into this service does not get the bookings.

That is a real advantage for security: a smaller program, with fewer rights. But there is a disadvantage, too: more doors. Each service listens at a port. The calls between them are often not encrypted, and often nobody asks who is calling. "It is only reachable from inside" is a weak protection. Attackers who get into one server look around exactly there.

Better: services show each other a key or a certificate (mutual TLS, *mTLS*), and the service checks again whether this user may see these bills. Never trust a request only because of the place where it comes from. This is the idea behind **zero trust**.

## Walkthrough
1. `curl -c jar.txt -d ... /login`, then `/account` with `-b jar.txt` and `-w`. This lab does not let you wait for real.
2. Compare the bars. Follow them down to the last one.
3. `journalctl -u bills`
4. Change the setting, restart, ask again.
5. The same with `SERVICE_FALLBACK=on`. Read the page.
6. `sudo systemctl restart bills`
7. Use `-u` twice.
8. `curl -s 'http://127.0.0.1:8102/bills?customer=1'`
9. `sudo cat /etc/bills/bills.env`, then `psql 'postgresql://bills:...' -c 'SELECT * FROM bookings'`
10. `sudo systemctl enable --now sailings`
11. The setting is in `/etc/moorings/moorings.env`.
12. Count the different names on the left.
13. `sudo systemctl stop sailings`, then `curl -I`.
14. Start it again, or let Moorings do the sailings by itself: an empty `SAILINGS_URL=`.

## Further reading
- [Martin Fowler: Microservices](https://martinfowler.com/articles/microservices.html)
- [Martin Fowler: Monolith first](https://martinfowler.com/bliki/MonolithFirst.html)
- [NIST SP 800-204: Security strategies for microservices](https://csrc.nist.gov/pubs/sp/800/204/final)
- [Martin Fowler: Circuit breaker](https://martinfowler.com/bliki/CircuitBreaker.html)
