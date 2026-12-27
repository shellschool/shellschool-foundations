# Web requests

Let Python use the web for you. Ask APIs, follow links, log in, keep tokens out of your code, and check whether a website sends the headers that protect its visitors.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/13-web-requests) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Ask the web

### 1. Ask for `http://web01/old-admin` with `requests` at the prompt. Which status code do you get?

What a browser shows as a page is for Python an object with parts: code, headers, text. The code comes first, because it says what the rest means. Read `targets.txt` to see what you may ask today.

- `python3`, then `import requests`.
- `requests.get("http://web01/old-admin", timeout=5)` gives you the answer. Which attribute has the number?

**Answer:** `403`

### 2. What runs on `http://web01:8080/`? The header `Server` of its answer knows

Many servers write into each answer what they are. For an inventory that is a gift: you find services that nobody remembers. For attackers it is a gift as well, so careful owners switch it off.

- The port stands behind the name in the address: `http://web01:8080/`.
- `answer.headers` works like a dictionary.

**Answer:** `ShipSync/2.8.1`

### 3. `http://api/v2/status` answers with JSON. Which depot is not `up`?

An **API** answers with data and not with a page. `answer.json()` turns it into dictionaries and lists, which you know well by now. One call, and you have the state of all depots.

- `requests.get("http://api/v2/status", timeout=5).json()`.
- Look at the value of the key `depots`.

**Answer:** `east`

### 4. Write `status.py URL`: it prints code and reason, like `200 OK`. After 3 seconds it gives up with `no answer in time`, and without a connection it says `cannot connect`

A network fails in more ways than a file. Your tool should say in one sentence what happened. A 404 is no failure of the network: the server has answered, and this answer is what the person wants to know.

```
cat > status.py << 'EOF'
import sys

import requests

try:
    answer = requests.get(sys.argv[1], timeout=3)
except requests.Timeout:
    sys.exit("no answer in time")
except requests.ConnectionError:
    sys.exit("cannot connect")
print(answer.status_code, answer.reason)
EOF
python3 status.py http://web01/schedule
python3 status.py http://web01/slow
python3 status.py http://web01:81/
```

## Look around

### 5. Write `links.py URL`: it prints all links of a page as complete addresses

Search engines, testers and attackers begin in the same way: read a page and collect its links. A link like `/contact` is only complete together with the address of its page. `urljoin` puts them together.

```
cat > links.py << 'EOF'
import re
import sys
from urllib.parse import urljoin

import requests

page = requests.get(sys.argv[1], timeout=5)
page.raise_for_status()
for target in re.findall(r'href="([^"]+)"', page.text):
    print(urljoin(page.url, target))
EOF
python3 links.py http://web01/
```

### 6. Write `robots.py HOST`: it reads `/robots.txt`, asks for every path behind `Disallow:`, and prints path and status, like `/old-admin 403`

`robots.txt` asks search engines to stay away from some paths. People often write down there what they want to hide, and so it is a map. Reading it is allowed for everybody. What you do with the paths needs permission.

```
cat > robots.py << 'EOF'
import sys

import requests

base = f"http://{sys.argv[1]}"
text = requests.get(base + "/robots.txt", timeout=5).text
for line in text.splitlines():
    name, _, path = line.partition(":")
    if name.strip().lower() == "disallow" and path.strip():
        answer = requests.get(base + path.strip(), timeout=5)
        print(path.strip(), answer.status_code)
EOF
python3 robots.py web01
```

## Who are you?

### 7. `http://api/v2/whoami` wants a token. Send the one from `token.txt` in the header `Authorization`. Which role do you have?

Without a token, the API says 401: I do not know you. The token goes into a **header**, with the word Bearer in front: "whoever carries this". So everybody who gets hold of it is you, as far as the API can tell.

- `cat token.txt`. Then at the prompt: a dictionary with the header, and `headers=` in the call.
- `headers = {"Authorization": "Bearer lab-token-5531"}`, then `requests.get("http://api/v2/whoami", headers=headers, timeout=5).json()`.

**Answer:** `read-only`

### 8. Write `whoami.py`: it takes the token from the environment variable `SHIP_TOKEN` and prints user and role

Now without the token in the code. The **environment** is a place outside of the program: everybody who runs it brings a token of his own. And when it is missing, the program says what it needs instead of failing somewhere later.

```
cat > whoami.py << 'EOF'
import os
import sys

import requests

token = os.environ.get("SHIP_TOKEN")
if not token:
    sys.exit("Please set SHIP_TOKEN")

answer = requests.get(
    "http://api/v2/whoami",
    headers={"Authorization": f"Bearer {token}"},
    timeout=5,
)
if answer.status_code == 401:
    sys.exit("The token is not valid")
me = answer.json()
print(me["user"], me["role"])
EOF
SHIP_TOKEN=$(cat token.txt) python3 whoami.py
```

### 9. Write `ticket.py TITLE`: it sends a new ticket as JSON to `http://api/v2/tickets` and prints number and title from the answer

Your tools can write tickets by themselves: a scanner that finds an open database can report it at once. With `json=` you hand over a dictionary. The module makes correct JSON of it, with every quote in the right place.

```
cat > ticket.py << 'EOF'
import sys

import requests

answer = requests.post(
    "http://api/v2/tickets",
    json={"title": sys.argv[1]},
    timeout=5,
)
answer.raise_for_status()
ticket = answer.json()
print(ticket["id"], ticket["title"])
EOF
python3 ticket.py "Close port 5432 on web01"
```

### 10. Write `crew.py USER PASSWORD`: it logs in at `http://web01/login` and prints the text of `http://web01/crew`

The server recognises you by a **cookie** after the login. In a Session, Python keeps it and sends it along. Check whether the login worked before you go on, or your tool will search for the crew on an error page.

```
cat > crew.py << 'EOF'
import re
import sys

import requests

with requests.Session() as web:
    answer = web.post(
        "http://web01/login",
        data={"user": sys.argv[1], "password": sys.argv[2]},
        timeout=5,
    )
    if not answer.ok:
        sys.exit("login failed")
    page = web.get("http://web01/crew", timeout=5)
print(re.sub(r"<[^>]+>", "", page.text).strip())
EOF
python3 crew.py learner harbour-tour
```

## Check a site

### 11. Write `headers.py URL`: it prints `missing: NAME` for each of these headers that the answer does not have

With a few words in its answer, a server can switch on protection in every browser. This check is in all web scanners, and now in yours. Names of headers may come in small or capital letters, and `answer.headers` does not mind.

```
cat > headers.py << 'EOF'
import sys

import requests

WANTED = [
    "Strict-Transport-Security",
    "Content-Security-Policy",
    "X-Content-Type-Options",
    "Referrer-Policy",
]

answer = requests.get(sys.argv[1], timeout=5)
for name in WANTED:
    if name not in answer.headers:
        print("missing:", name)
EOF
python3 headers.py http://web01/
```

### 12. Check the start page `http://web01/`. How many of the four are missing there?

A finding is only useful with an explanation. For each missing header, say what it would prevent, and how serious that is here. For a page without login and without private data, it is a small one.

- Run your tool with the address of the start page.
- Count the lines.

**Answer:** `3`
