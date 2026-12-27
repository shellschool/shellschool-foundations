# Web requests

## What you'll learn
- How to ask for web pages and APIs in Python
- What can go wrong on the way, and how your tool should react
- How to send tokens, forms and JSON
- How to check a website for missing protection

## Ask and answer
The web works with questions and answers. A **request** has a method, an address and headers. An **answer** has a status, headers and a body. The module **requests** makes this easy. It is not part of Python, but installed on many systems, also on this one.

```python
import requests

answer = requests.get("http://files01/", timeout=5)
```

| You write | You get |
|---|---|
| `answer.status_code` | `200` |
| `answer.reason` | `'OK'` |
| `answer.ok` | True for codes below 400 |
| `answer.text` | The body as text |
| `answer.content` | The body as bytes, for pictures and downloads |
| `answer.json()` | The body as Python data, when it is JSON |
| `answer.headers["Server"]` | One header. Capitals do not matter |
| `answer.url` | Where you ended up. `requests` follows redirects by itself |

| Codes | Mean |
|---|---|
| 200 to 299 | Fine |
| 300 to 399 | It is somewhere else |
| 400 to 499 | Your request has a problem: 401 who are you, 403 you may not, 404 not here |
| 500 to 599 | The server has a problem |

Methods: `GET` asks for something, `POST` sends something new. There are more, and a module of its own about HTTP will follow.

Python also has `urllib.request` on board. It works without installation, but you have to do more yourself.

## What can go wrong
| Exception | Reason |
|---|---|
| `requests.ConnectionError` | No such name, or the port is closed |
| `requests.Timeout` | The server took too long |
| `requests.HTTPError` | You called `answer.raise_for_status()`, and the code was 400 or more |
| `requests.RequestException` | The parent of all of them |

- Always set `timeout=`. Without it, `requests` waits for ever.
- A 404 is **not** an exception. The connection worked, and the server said no. Look at the code, or call `raise_for_status()`.
- For a tool, turn each exception into one sentence and an exit code.

## Parameters
Do not glue questions into an address yourself. `params=` takes care of spaces and special signs:

```python
requests.get("http://api/v2/search", params={"q": "berth 4"}, timeout=5)
# asks for http://api/v2/search?q=berth+4
```

## Links in a page
A link in HTML looks like `<a href="/tides">`. For simple pages, a pattern finds it. For real pages use a parser: `html.parser` from Python, or the package Beautiful Soup.

Links are often not complete. `urljoin` from `urllib.parse` knows all the rules:

```python
urljoin("http://files01/docs/a", "b")       # http://files01/docs/b
urljoin("http://files01/docs/a", "/b")      # http://files01/b
```

Before the first request, think of your scope. A program that follows links leaves your permission with one step.

The text method `partition` cuts once and always gives three parts, also when the sign is missing: `"Allow: /tides".partition(":")` is `('Allow', ':', ' /tides')`. That is practical for lines like the ones in the next file.

The file `/robots.txt` tells search engines which paths they should leave alone. It is a polite request and not a lock. Testers read it early, because people write into it what they would like to hide.

## Tokens
An **API** is a website for programs. It often wants a **token**, a long secret text in a header:

```python
headers = {"Authorization": "Bearer abc123"}
requests.get(url, headers=headers, timeout=5)
```

Whoever has the token is you. So a token must never stand in a program: programs are copied, shown and uploaded. This is CWE-798, and robots search GitHub for it day and night. Take it from outside:

```python
import os
token = os.environ.get("MAP_TOKEN")
```

In the shell you set it with `export MAP_TOKEN=...`, or for one command only: `MAP_TOKEN=abc123 python3 map.py`. `$(cat file)` fills in the content of a file, and then the token is not in your history. If a token ever gets out, declare it invalid and make a new one.

## Send something
| You write | Sends |
|---|---|
| `requests.post(url, json={"a": 1})` | JSON. Most APIs want this |
| `requests.post(url, data={"a": 1})` | Fields, like a form on a page |

## Stay logged in
After a login, the server gives you a **cookie**: a small text that you show with every further request. A **Session** keeps cookies for you:

```python
with requests.Session() as web:
    web.post("http://files01/login", data={...}, timeout=5)
    page = web.get("http://files01/private", timeout=5)
```

With two separate calls of `requests.post` and `requests.get`, the second one would not know anything about the login.

## Headers that protect
Some headers in an answer switch on protection in the browser. They cost nothing, and they are often missing:

| Header | Protects against |
|---|---|
| `Strict-Transport-Security` | Somebody on the way who turns HTTPS into HTTP. It only counts over HTTPS |
| `Content-Security-Policy` | Foreign scripts in your page |
| `X-Content-Type-Options` | The browser guessing file types |
| `Referrer-Policy` | Addresses with private parts that leak to other sites |

A missing header is a hint, not a hole. Write it into a report with low priority, together with what it is good for.

## Be a good guest
Ask slowly, and only what you need. Say who you are in the header `User-Agent`. Use only services that belong to you, that invite you to use them, or for which you have written permission. In this lab, all addresses are simulated.

## Walkthrough
1. `requests.get("http://web01/old-admin", timeout=5).status_code`: 403
2. `requests.get("http://web01:8080/", timeout=5).headers["Server"]`: ShipSync/2.8.1
3. `requests.get("http://api/v2/status", timeout=5).json()`: east is degraded
4. `status.py`: `except requests.Timeout`, `except requests.ConnectionError`
5. `links.py`: a pattern for `href="..."`, and `urljoin`
6. `robots.py`: split at the colon, ask, print
7. `headers={"Authorization": "Bearer lab-token-5531"}`: read-only
8. `whoami.py`: `os.environ.get("SHIP_TOKEN")`
9. `ticket.py`: `requests.post(url, json={"title": ...})`
10. `crew.py`: `requests.Session()`, first `post`, then `get`
11. `headers.py`: `if name not in answer.headers`
12. `python3 headers.py http://web01/`: 3 are missing

## Further reading
- [Requests: quickstart](https://requests.readthedocs.io/en/latest/user/quickstart/)
- [urllib.request in the standard library](https://docs.python.org/3.12/library/urllib.request.html)
- [HTTP status codes, explained by MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
- [OWASP: secure headers](https://owasp.org/www-project-secure-headers/)
