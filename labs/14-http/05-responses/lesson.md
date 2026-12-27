# Responses and status codes

## What you'll learn
- The five classes of status codes, and the 20 codes that you really meet
- Who has to act: you, the server, or somebody behind it
- The headers that belong to certain codes
- How to find the cause of a 500 in the logs

## The shape of an answer
```
HTTP/1.1 404 Not Found                 <- status line: version, number, reason
Server: nginx/1.24.0 (Ubuntu)          <- headers
Content-Type: text/html
Content-Length: 153
                                       <- empty line
<html> ...                             <- body
```

The **status code** is a number with three digits. Programs read the number. The words after it, such as `Not Found`, are for people, and nobody may depend on them. They also differ: older servers say `Request Entity Too Large` for 413, and `Moved Temporarily` for 302. HTTP/2 and HTTP/3 do not even send them. That is why curl shows `HTTP/2 404` and then nothing.

The body can say anything. A page with the text "Sorry, we have a problem" and the status 200 looks fine to every monitoring program.

## The five classes

| Class | Meaning | Whose turn is it? |
|---|---|---|
| **1xx** | Go on, I am listening | Nobody's. The real answer follows |
| **2xx** | It worked | Nobody's |
| **3xx** | Look somewhere else, or use your copy | The browser does it by itself |
| **4xx** | Something about **your request** is wrong | The client has to change something |
| **5xx** | I failed, although your request looks fine | The people who run the server |

If you meet a number that you do not know, read its first digit. 499 is some mistake of the client, 599 some mistake of the server.

## Codes that say yes

| Code | Name | When |
|---|---|---|
| 200 | OK | Here it is |
| 201 | Created | Something new exists. `Location` says where |
| 202 | Accepted | I will do it later |
| 204 | No Content | Done, and there is nothing to show. The browser stays on the page |
| 206 | Partial Content | Here is the piece that you asked for |

## Codes that send you away

| Code | Name | When |
|---|---|---|
| 301, 308 | Moved Permanently, Permanent Redirect | For ever. Update your bookmark |
| 302, 303, 307 | Found, See Other, Temporary Redirect | Only this time |
| 304 | Not Modified | Your stored copy is still good |

They need a header `Location` (not the 304). There is a whole lab about them later.

## Codes that say: your turn

| Code | Name | When |
|---|---|---|
| 400 | Bad Request | I cannot read this |
| 401 | Unauthorized | I do not know **who** you are. Sign in |
| 403 | Forbidden | I understood you, and you **may not** |
| 404 | Not Found | Nothing here, or I will not tell you |
| 405 | Method Not Allowed | Not with this method. See `Allow` |
| 409 | Conflict | It does not fit the state of the thing |
| 410 | Gone | It was here, and it will never come back |
| 413 | Content Too Large | Your body is too big |
| 415 | Unsupported Media Type | I cannot read this kind of data |
| 422 | Unprocessable Content | I can read it, but it makes no sense |
| 429 | Too Many Requests | Slow down. See `Retry-After` |

The name of 401 is an old mistake. "Unauthorized" should be "not **authenticated**": the server does not know who you are. The answer has a header `WWW-Authenticate` that says how to sign in. `Basic realm="Harbourline staff"` means: send a name and a password in the header `Authorization`. The browser shows a window for that, curl has the option `-u name:password`.

**403 or 404?** If a secret page answers 403, a stranger learns that it exists. Some sites answer 404 instead. A tester compares the two: an address that says 403 is more interesting than one that says 404.

## Codes that say: our fault

| Code | Name | When |
|---|---|---|
| 500 | Internal Server Error | The program crashed |
| 502 | Bad Gateway | The server **behind** me gave a broken answer |
| 503 | Service Unavailable | Too busy, or under repair. `Retry-After` may say how long |
| 504 | Gateway Timeout | The server behind me did not answer in time |

502 and 504 come from a **gateway**: a server that stands in front of others and passes requests on. So ask: which server is behind it, and is it running?

A 500 must not explain itself to the visitor. File names, versions and database errors help an attacker. The details go into a log.

## Finding the cause in the logs
nginx writes two files. The **access log** has one line for each request:

```
10.20.4.44 - - [18/Nov/2026:09:00:19 +0000] "GET /report HTTP/2.0" 500 251 "-" "Mozilla/5.0 ..."
   address    who       time                      request          status size from  program
```

With spaces between the fields, the status is field number 9:

```
awk '$9 == 404' desk.access.log                 all lines with 404
awk '{print $9}' desk.access.log | sort | uniq -c    how often each status
awk '$9 ~ /^5/' desk.access.log | wc -l         count the 5xx
```

The **error log** has the reasons. Take the time from the access log, and search near it in the error log.

## Asking with curl
```
curl -i https://desk.harbourline.lab/inbox                       headers and body
curl -s -o /dev/null -w '%{http_code}\n' https://...             only the number
curl -u mary:PASSWORD https://desk.harbourline.lab/inbox         sign in with Basic
curl -f https://...                                              fail (exit code 22) at 400 and above
```

Without `-f`, curl is content with every answer, also with a 500. A script must look at the status by itself.

`Basic` only packs name and password as base64. That is no encryption, everybody can unpack it. Use it only over https.

## Walkthrough
1. Open the DevTools, click `/rota`, read the column `Status`.
2. Click `/old-rota` on the start page, and then the first line in the list. Read the response headers.
3. Click `/print`, and look at the list.
4. `curl -i https://desk.harbourline.lab/inbox`
5. Click `/inbox` in the browser, or use `curl -u mary:Lantern-Quay-7`.
6. The same for `/wages`.
7. `curl -i` for `/summer-party-2019` and for `/nothing-here`.
8. `curl -i -d 'text=Buy coffee' https://desk.harbourline.lab/notes`
9. `cat /var/log/nginx/desk.error.log`
10. `curl -i https://desk.harbourline.lab/tides`
11. `curl -I https://desk.harbourline.lab/stock`
12. Repeat the request for `/lookup?name=Lily` six times.
13. `awk '$9 ~ /^5/' /var/log/nginx/desk.access.log | wc -l`

## Further reading
- [Status codes, in RFC 9110](https://www.rfc-editor.org/rfc/rfc9110#name-status-codes)
- [The official list of all codes, IANA](https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml)
- [Response status codes, MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
