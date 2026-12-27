# Web server and application server

## What you'll learn
- Why there are two servers behind one address, and what each of them is good at
- How an application becomes a service, and how to read why it does not start
- What the errors 502, 503 and 504 tell you
- How to give one page more time, and how to show a friendly error page

## Two servers, two jobs
A **web server** such as nginx is a master of connections. It speaks with thousands of browsers at once, does the encryption, and gives out files. But it cannot run your Python program.

An **application server** does that. It starts the program a few times, keeps these **processes** (or *workers*) ready, and gives each request to a free one.

| | Web server | Application server |
|---|---|---|
| Examples | nginx, Apache, Caddy, IIS | gunicorn, uWSGI (Python), Puma (Ruby), Tomcat (Java), PHP-FPM, Node.js |
| Speaks with | the whole world | only the web server |
| Good at | many slow connections, TLS, files, limits | running the code |
| Port here | 80 and 443 | 8001 |

Why not let everybody speak to the application directly? Because a process can do only one thing at a time. A visitor with a slow phone would block it for seconds. nginx takes the slow part: it collects the request, asks the application, takes the answer in one go, and hands it out at the speed of the visitor.

nginx passes a request on with **proxy_pass**. The name `moorings_app` stands for a group of servers, the **upstream**. Here it has one member:

```
upstream moorings_app {
    server 127.0.0.1:8001;
}
...
    location / {
        proxy_pass http://moorings_app;
```

## The application as a service
You know services from the module about Linux administration. `systemctl cat moorings` shows the unit file:

```
[Service]
User=www-data
WorkingDirectory=/srv/moorings
EnvironmentFile=/etc/moorings/moorings.env
ExecStart=/srv/moorings/venv/bin/gunicorn --bind ${BIND}:8001 moorings.wsgi
Restart=on-failure
```

| Line | Meaning |
|---|---|
| `User` | The program runs as `www-data`, a user with few rights. Never as root |
| `EnvironmentFile` | The settings stand in this file, one `NAME=value` in each line |
| `ExecStart` | What is started, and at which address it listens |
| `Restart=on-failure` | After a crash, systemd starts it again |

The file belongs to root, and other users cannot read it, because it contains secrets. So you need `sudo` even for `cat`.

Settings are read **once**, at the start. After a change: `sudo systemctl restart moorings`.

Four commands answer most questions:

```
systemctl status moorings              is it running, and since when?
journalctl -u moorings -n 20           what did it say?
sudo ss -tlnp                          who listens at which port?
curl -I http://127.0.0.1:8001/         does it answer without nginx?
```

The last one is worth a lot. If the application answers directly, but not through nginx, the problem lies in between. If it does not answer directly either, you can leave nginx alone.

When a Python program dies, it prints a **traceback**. Read the last line first. It says what happened: the kind of the error and the reason. The lines above say where.

`start` and `enable` are two different things. `start` starts the program now. `enable` starts it whenever the computer starts.

## The errors with a 5
| Status | Who says it | Meaning | Look at |
|---|---|---|---|
| 500 | the application | the program made a mistake | the log of the application |
| 502 Bad Gateway | nginx | I could not connect, or the answer was nonsense | is the application running? |
| 503 Service Unavailable | the application or nginx | not now: too busy, or something behind me is missing | the database, limits |
| 504 Gateway Timeout | nginx | I waited, and nothing came in time | what is slow? |

nginx is honest in its error log. For each 502 and 504 it writes whom it asked and what went wrong:

```
[error] connect() failed (111: Connection refused) while connecting to upstream,
  client: 10.20.4.31, ..., upstream: "http://127.0.0.1:8001/"
[error] upstream timed out (110: Connection timed out) while reading response header from upstream
```

**Connection refused** means: the computer is there, but nobody listens at this port.

## How long to wait?
`proxy_read_timeout` says how long nginx waits for the application. The normal value is 60 seconds. For one slow page you can write another value into a `location` of its own:

```
    location = /report {
        proxy_pass http://moorings_app;
        proxy_set_header Host $host;
        proxy_read_timeout 120s;
    }
```

Do not raise it for the whole site. While a process works on a slow page, it is blocked for all others. A few impatient visitors who press reload are then enough to stop the portal. The better answer to slow work comes in the lab about queues.

## A friendly error page
A naked `502 Bad Gateway` frightens customers, and it names your web server. With **error_page**, nginx shows a page of yours instead:

```
    error_page 502 503 504 /sorry.html;
    location = /sorry.html {
        root /srv/www/moorings;
        internal;
    }
```

These lines stand in the block `server`. `internal` means: visitors cannot ask for this address, only nginx itself can use it. The status stays 502. That is right, because search engines and monitoring must see that something is wrong. The page must be a file. An error page that needs the application would be of no use.

nginx uses `error_page` for its own errors. If the application itself sends a 503, its page goes through, unless you switch on `proxy_intercept_errors`.

## Walkthrough
1. `curl -I https://moorings.harbourline.lab/`, or look into the browser.
2. `tail /var/log/nginx/moorings.error.log`. The end of the line begins with `upstream:`.
3. `sudo systemctl start moorings`, then `systemctl status moorings`.
4. `journalctl -u moorings -n 20`. Read the last line of the traceback.
5. Correct `DB_POOL`, then start the unit.
6. `curl -I http://127.0.0.1:8001/`. This is http, not https.
7. The same with `/static/app.css`.
8. Try the outer address, then read the settings: which one contains `127.0.0.1` and nothing else?
9. Kill it, wait a moment, then read the journal.
10. `systemctl is-enabled moorings`.
11. `curl -I https://moorings.harbourline.lab/report`. This lab does not let you wait for a real minute.
12. Write the `location` for `/report` above `location /`.
13. Write the lines for `error_page`, reload, stop the application, ask for a page.
14. Start the application, and check the start page.

## Further reading
- [nginx: Reverse proxy](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)
- [Gunicorn: Deploying behind nginx](https://gunicorn.org/deploy/)
- [RFC 9110, section 15.6: Server errors](https://www.rfc-editor.org/rfc/rfc9110#section-15.6)
