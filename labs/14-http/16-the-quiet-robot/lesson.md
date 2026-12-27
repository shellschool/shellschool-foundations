# Case file: the quiet robot

## What you'll learn
- To read a web log with a handful of short commands
- To tell a real search robot from one that only says so
- To see what a visitor took, and what he guessed
- To slow down guessing, and to write down what happened

This is the last lab of the module. You need everything: methods, status codes, headers, logs and nginx.

## One line, one request
nginx writes this format, it is called **combined**:

```
203.0.113.66 - - [17/Nov/2026:02:05:04 +0000] "GET /products/1 HTTP/1.1" 200 1003 "-" "FindBot/2.1 (+https://search.example/bot)"
```

| Field for awk | Content |
|---|---|
| `$1` | Address |
| `$3` | Name, if the visitor used Basic sign-in |
| `$4` | Date and time, with a bracket in front |
| `$6`, `$7` | Method, with a quote in front (`"GET`), and address |
| `$9`, `$10` | Status, and bytes |

`awk` cuts a line at the spaces. The two texts at the end contain spaces themselves. For them, cut at the quotes: with `awk -F'"'`, field 4 is the `Referer` and field 6 is the `User-Agent`.

**What is not in the log:** the body of a POST, the cookies, the answer. So you see that somebody signed in, but not with which name.

The file with `.1` at the end is from yesterday. Every night the log is put aside, and a new one begins. This is called **rotation**.

## Questions and commands
Almost every question has the same shape: choose lines, cut out a field, count.

```
LOG=/var/log/nginx/shop.access.log.1

wc -l $LOG                                                     how many lines?
awk '{print $1}' $LOG | sort | uniq -c | sort -rn | head       who comes most often?
cut -d: -f2 $LOG | sort | uniq -c                              how many in each hour?
awk '{print $9}' $LOG | sort | uniq -c                         which status codes?
grep '^203.0.113.66 ' $LOG | less                              what did this one do?
grep '^203.0.113.66 ' $LOG | awk '$9 == 200 {print $7}'        what did it get?
```

`sort | uniq -c` counts equal lines, and `sort -rn` puts the largest number first. `uniq` compares only neighbours, that is why `sort` comes first.

`less` shows a long text page by page. The space key goes on, `q` ends it.

## Good robots and bad ones
A large part of all visits on the web comes from programs, not from people. Many are welcome: search engines, monitors, the preview of a chat. A good robot

- says who it is, with an address where you can read more,
- reads **/robots.txt** first, and follows it,
- waits between two requests.

`robots.txt` is a text file with wishes: "please do not visit /cart". It is **no protection**. It only works with polite visitors, and it even tells the others where something interesting may be.

**Who is it really?** Anybody can write the `User-Agent` of a search engine. Many filters let such visitors pass, and that is the reason why attackers do it. Large search engines describe how to check:

1. Ask DNS for the name of the address: `host 198.51.100.7`. This is called a **reverse lookup**.
2. The name must end with the domain of the search engine.
3. Ask for this name, and you must get the same address again. Otherwise somebody only wrote a nice name into his own reverse zone.

## Traces in a log

| You see | It can mean |
|---|---|
| Hundreds of 404 for similar addresses | Somebody is searching, or counting numbers up |
| `/orders/7001`, `/orders/7002`, `/orders/7003` ... | Somebody reads the things of others (**IDOR**) |
| Many `POST /login` with 401 | Somebody is guessing passwords |
| ... and then one 303 | He has found one |
| Exactly the same time between requests | A program, not a person |
| No pictures and no style sheets | A program, not a browser |

A list of names and passwords that was stolen somewhere else and is tried here is called **credential stuffing**. It works because people use one password for many sites.

Here, a wrong sign-in is answered with **401**, and a good one with **303**, on the way to `/account`. Find out how your own site does it before you count.

## First aid with nginx
**Block an address.** Inside the block `server`:

```
deny 203.0.113.66;
```

This visitor now gets 403. It helps for an hour. Tomorrow he comes from another address, so it is no repair.

**Slow down guessing.** One line outside of `server`, and two in the `location`:

```
limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;

server {
    ...
    location = /login {
        limit_req zone=login burst=5 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:3000;
    }
}
```

- `limit_req_zone` remembers each address in a piece of memory called `login`, and allows 5 requests per minute, `5r/m`.
- `burst=5` allows a small rush, because people sometimes mistype twice. `nodelay` answers them at once.
- Everybody above gets **429 Too Many Requests**. Without the third line it would be 503.

Think about the numbers. Our visitor sent one request every 7 seconds, that is about 8 in a minute. A limit of `1r/s` sounds strict, and he would never have noticed it.

Then `sudo nginx -t` and `sudo systemctl reload nginx`.

## What really has to be repaired
First aid is not a repair:

- **The orders:** the program must ask if this order belongs to the visitor. Only then does it show the page.
- **The accounts:** a second factor at the sign-in, and a check against lists of stolen passwords.
- **The people:** the customer whose account was opened, and those whose orders were read, have a right to know. In many countries, for example in the EU under the GDPR, a company has only 72 hours to report a leak of personal data to the authority.
- **The log:** keep a copy. Whoever investigates later needs it unchanged.

## Walkthrough
1. `wc -l /var/log/nginx/shop.access.log.1`
2. Count with `cut -d: -f2`, as shown above.
3. Count with `awk '{print $1}'`.
4. `grep '^203.0.113.66 ' ... | head`
5. `grep FindBot ... | awk '{print $1}' | sort | uniq -c`
6. `grep '^198.51.100.7 ' ... | head`
7. `host 198.51.100.7`, `host 203.0.113.66`
8. Compare the times of the first lines.
9. `grep '^203.0.113.66 ' ... | awk '$7 ~ /^\/orders\// && $9 == 200' | wc -l`
10. `curl https://shop.harbourline.lab/orders/7007`
11. The same as number 9, with `POST /login` and 401.
12. The line with 303.
13. `sudo nano /etc/nginx/sites-available/shop`, `deny`, test, reload.
14. The three lines with `limit_req`, test, reload. Then ask for `/login` ten times.
15. The app Incident Report.

## Further reading
- [RFC 9309, Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309)
- [ngx_http_limit_req_module, nginx](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html)
- [Credential Stuffing Prevention, OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html)
