# From a click to a page

## What you'll learn
- Which programs stand between a click and a finished page
- What a web server, an application and a database do, and what they do not do
- How to follow one request through all of them with a trace and with logs
- How to tell which part is broken from what still works

## One address, many programs
`https://moorings.harbourline.lab/` looks like one thing. It is a row of programs that hand the work to each other:

```
 your computer                      web01, 10.20.4.20
+-------------+   HTTPS   +---------------------------------------------+
| Tidebrowser | --------> | nginx --> Moorings (Python) --> PostgreSQL  |
+-------------+           |   |                                          |
                          |   +--> files: style sheet, logo, about page  |
                          +---------------------------------------------+
```

| Part | Its job | It does not |
|---|---|---|
| **Client** (the browser) | asks, and draws the answer | know how the page was made |
| **Web server** (nginx) | holds the connections, encrypts, gives out files, passes questions on | know what a sailing is |
| **Application** (Moorings) | makes the page for this visitor, applies the rules of the business | store anything for long |
| **Database** (PostgreSQL) | keeps the data and finds it fast | know what a web page is |

How these parts are arranged, and who may talk to whom, is called the **architecture** of a web application. The usual picture has three layers, or **tiers**: presentation (browser and web server), logic (application) and data (database).

A **front end** is the part that the visitor sees. The **back end** is everything behind the web server.

## The way of one click
1. The browser asks **DNS** for the address of the name.
2. It opens a TCP connection to port 443 of this address, and agrees on encryption (TLS).
3. It sends the request `GET /`. nginx receives it.
4. nginx looks into its settings: is this a file, or a question for the application? `/` belongs to the application.
5. nginx sends the request on to `127.0.0.1:8001`. There the application listens.
6. The application sends a **query** to the database: "all sailings, sorted by time".
7. The database gives back rows. The application writes them into HTML.
8. The answer goes back the same way: application, nginx, browser.
9. The browser reads the HTML, finds the addresses of a style sheet, a script and a picture, and asks for them too. For those, nginx needs nobody. It takes the files from the disk.

All this takes a few hundredths of a second. The next labs take one of these steps each and look at it closely.

## Who listens where?
A server program waits at a **port**. `sudo ss -tlnp` lists all waiting programs. The letters mean: `-t` TCP, `-l` listening, `-n` numbers instead of names, `-p` with the program (this needs `sudo`).

```
$ sudo ss -tlnp
State   Local Address:Port   Process
LISTEN        0.0.0.0:443    users:(("nginx",pid=934,fd=6))
LISTEN      127.0.0.1:8001   users:(("gunicorn",pid=4104,fd=6))
LISTEN      127.0.0.1:5432   users:(("postgres",pid=1176,fd=6))
```

The address in front of the port is important. `0.0.0.0` means: everybody who can reach this computer. `127.0.0.1` means: only programs on this computer. So a visitor reaches nginx, and nothing else. `gunicorn` is a program that runs Python applications. You meet it again in lab 3.

## Following one request with a trace
When four programs work on one page, you need a way to see them together. A **trace** is the record of one request. It consists of **spans**. One span is one step in one program, with a start and a length.

**Wake** is the trace viewer of this module. It works like the well-known open source ones:

- On the left you search: by service, by operation, by time, or only traces with errors.
- Each result shows the services that took part and the number of their spans.
- A click opens the timeline. Each line is a span. Spans that stand further to the right were called by the one above.
- A click on a span shows its details, the **tags**: status, number of rows, the text of the query.
- The tab `System Architecture` draws a map from all requests so far.

A trace answers two questions at once: who took part, and where did the time go?

## The same request in the logs
Most servers have no trace viewer. Logs are always there. Every part writes its own:

| Part | Where | Read it with |
|---|---|---|
| nginx | a file, here `/var/log/nginx/moorings.access.log` | `tail -f FILE` |
| Moorings | the journal of the system | `journalctl -u moorings` |
| PostgreSQL | `/var/log/postgresql/` | `sudo tail FILE` |

A line of nginx begins with the address of the visitor, then come the time, the request, the status and the size:

```
10.20.4.31 - - [18/Nov/2026:09:14:06 +0000] "GET / HTTP/2.0" 200 6136 "-" "Mozilla/5.0 ..."
```

The line of the application knows other things: how long it took, how many queries it sent to the database, and who was signed in.

```
INFO GET / 200 ms=7 client=10.20.4.31 request_id=2fa6e85b065a850b queries=1
```

## Which part is broken?
You learn a system fastest when you switch off one part and look at what is left.

| What still works | What does not | Look at |
|---|---|---|
| nothing, the browser says "cannot connect" | everything | nginx, the firewall, the computer |
| nothing, the name is unknown | everything | DNS |
| logo, style sheet, static pages | all pages with data, status 502 | the application is not running |
| logo, static pages | pages with data, status 500 or 503 | the application runs, but something behind it does not |
| everything except one function | one page | the code of this page, or one service behind it |

On a real server that people use, you do not switch things off to see what happens. You have a second one for tests. Here you may.

## Walkthrough
1. Type the address into Tidebrowser. The slash at the end belongs to it.
2. `dig +short NAME` asks DNS.
3. `sudo ss -tlnp` shows all doors. Find 443.
4. Press F12, then reload. The line at the bottom counts the requests.
5. Open Wake. Click the line `nginx: GET /`.
6. Read the names of the services from top to bottom. The bars show the time.
7. Click the line of the database. The tag is called `rows`.
8. Go back to the list, and open the trace of the style sheet.
9. `tail /var/log/nginx/moorings.access.log`. Your browser calls itself Mozilla.
10. Use `curl` for the page. Put the address into quotes, because of the question mark. Then read the journal.
11. `psql harbour`, then a `SELECT` with `WHERE ref = '...'`.
12. Stop the database, then `curl -I` the start page.
13. Ask for the page about Moorings while the database is off.
14. `sudo systemctl start postgresql`, and ask for `/` once more.

## Further reading
- [MDN: How the web works](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)
- [OpenTelemetry: Traces](https://opentelemetry.io/docs/concepts/signals/traces/)
- [nginx: Beginner's Guide](https://nginx.org/en/docs/beginners_guide.html)
