# Logs, metrics and health checks

## What you'll learn
- How one number connects the logs of all programs
- How to search logs that are made for programs
- What metrics and health checks are, and how load balancers use them
- What must never stand in a log

## Three ways to see
| | Answers the question | Example |
|---|---|---|
| **Metric** | Is something wrong? | 12 percent of the requests fail |
| **Trace** | Where in the chain? | the span of the database is red |
| **Log** | What exactly happened? | relation "price_list" does not exist |

You need all three. The metric wakes you up, the trace shows the place, the log explains it. Together they are often called **observability**.

## One number for every program
nginx has a log, each copy of Moorings has a log, the database has a log. The same request stands in all of them, but how do you find it? By the time? A busy portal answers a hundred requests in one second.

So the first program in the chain gives the request a number, the **request ID** or *correlation ID*. It sends the number on in a header, and everybody writes it into his log. nginx makes such a number for each request and calls it `$request_id`:

```
        proxy_set_header X-Request-ID $request_id;
```

For its own log, nginx needs a format that contains the number. `log_format` stands outside of `server`, and gets a name. `access_log` uses the name:

```
log_format timed '$remote_addr [$time_local] "$request" $status $body_bytes_sent '
                 'rt=$request_time up=$upstream_addr id=$request_id';

server {
    ...
    access_log /var/log/nginx/moorings.access.log timed;
```

`$request_time` is the time in seconds from the first byte of the visitor to the last byte of the answer. `$upstream_addr` says which copy has answered. Both are missing in the normal format, and you will miss them on the first bad day.

The visitor may see the number, too. It tells an attacker nothing, and it makes every phone call shorter: "Please read me the number on the page."

## Levels
Each line has a level. `journalctl -p err` shows only errors and worse.

| Level | For |
|---|---|
| `debug` | details for the programmer. Off in production |
| `info` | normal events: a request, a sign-in |
| `warning` | strange, but it went on: a slow query, a second try |
| `error` | something did not work, somebody should look |

If everything is an error, nobody reads errors any more.

## Logs for programs
A line for people looks like this:

```
INFO GET /track 200 ms=38 client=192.0.2.18 request_id=5b91b375...
```

The same as one JSON object:

```
{"time":"2026-11-17T06:01:19.046Z","level":"info","method":"GET","path":"/track","status":200,"ms":38,"client":"192.0.2.18",...}
```

This is a **structured log**. One line is one object, so the usual tools still work. With `jq` you ask questions:

```
jq -r 'select(.status >= 500) | .time' FILE           when did errors happen?
jq -r 'select(.path == "/track") | .ms' FILE          how long did this page take?
jq -rs 'max_by(.ms) | .path' FILE                     the slowest one
jq -r 'select(.status == 401) | .client' FILE | sort | uniq -c | sort -rn
```

`-s` reads all lines into one list. You need it for questions about the whole, such as the largest value.

On many servers, a small program sends all logs to a central place. That helps in searching, and it has a second reason: an attacker who controls a server can delete the logs on it, but not the copies somewhere else.

## What must not be in a log
Logs are read by many people, copied, and kept for months. So: no passwords, no keys, no session cookies, no card numbers. The most common mistake is an address: everything behind the question mark ends up in the logs of all programs on the way. That is why keys belong into a header. If it has happened, the key is burnt and has to be replaced.

But *do* write down: sign-ins that worked and that failed, refused access, changes of rights, with time and address. Without them you will never know what an intruder did.

## Metrics
A **metric** is a number that is measured again and again. Many programs show their numbers at `/metrics`, in a format that comes from the tool Prometheus:

```
http_requests_total{method="GET",code="200"} 1843
jobs_waiting 0
```

A monitoring system reads this page every few seconds, draws curves, and calls somebody when a limit is reached. Four numbers are worth watching for each service: how many requests, how many errors, how long they take, and how full the resources are.

Such a page is for your own people. In the lab about trust boundaries you will close it for the rest of the world.

## Alive or ready?
A load balancer and a system that starts programs want to know whether a copy is well. There are two different questions:

| | Liveness | Readiness |
|---|---|---|
| Question | Is the process alive? | Can it do useful work now? |
| Usual address | `/healthz`, `/livez` | `/readyz` |
| Tests | almost nothing: it answers, so it lives | the things it needs: database, storage |
| If the answer is no | start the process again | send no visitors, but leave it alone |

Do not mix them up. If the database is down and the *liveness* check fails, all copies are killed and started again, over and over. That repairs nothing, and it makes the failure longer.

A health page should be cheap, and it should not tell strangers much. The detailed answer belongs to your own network.

## Walkthrough
1. `curl -s https://moorings.harbourline.lab/prices`, then `journalctl -u moorings-1 -u moorings-2 | grep NUMBER`
2. The same journal, with `-p err`.
3. One more `proxy_set_header`. Test, reload, look at `/debug/request`.
4. Write the `log_format` above `server`, and its name at the end of the line `access_log`. Reload, make a request, read the log.
5. `sudo tail -1` the log of nginx, copy the number behind `id=`, then `journalctl ... | grep`.
6. `LOG_FORMAT=json`, then restart both.
7. `select(.status >= 500)`, then `wc -l`.
8. The field `time`.
9. `max_by(.ms)`
10. `sort | uniq -c | sort -rn`
11. `grep key= FILE`, or look for `mk_`.
12. `sudo systemctl stop postgresql`, then `curl -i` for both pages.
13. Start it, and ask `/readyz` again.

## Further reading
- [nginx: log_format](https://nginx.org/en/docs/http/ngx_http_log_module.html#log_format)
- [OWASP: Logging cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)
- [Kubernetes: Liveness, readiness and startup probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/)
- [Google SRE Book: Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/)
