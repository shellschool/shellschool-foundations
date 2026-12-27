# Ask the web
## code > Ask and answer
What a browser shows as a page is for Python an object with parts: code, headers, text. The code comes first, because it says what the rest means. Read `targets.txt` to see what you may ask today.
? `python3`, then `import requests`.
? `requests.get("http://web01/old-admin", timeout=5)` gives you the answer. Which attribute has the number?
? With `.status_code` at the end you get **403**: the page is there, and you may not see it.
~ ans 404: That would be "not here". Look at the code again.
~ ans 200: That is the start page. Ask for `/old-admin`.
## server > Ask and answer
Many servers write into each answer what they are. For an inventory that is a gift: you find services that nobody remembers. For attackers it is a gift as well, so careful owners switch it off.
? The port stands behind the name in the address: `http://web01:8080/`.
? `answer.headers` works like a dictionary.
? `requests.get("http://web01:8080/", timeout=5).headers["Server"]` gives **ShipSync/2.8.1**.
~ ans nginx: That is the website on port 80. Ask port 8080.
~ ans nginx/1.24.0: That is the website on port 80. Ask port 8080.
~ ans nginx/1.24.0 (Ubuntu): That is the website on port 80. Ask port 8080.
## json > Ask and answer
An **API** answers with data and not with a page. `answer.json()` turns it into dictionaries and lists, which you know well by now. One call, and you have the state of all depots.
? `requests.get("http://api/v2/status", timeout=5).json()`.
? Look at the value of the key `depots`.
? north and south are up. **east** is degraded.
~ ans degraded: That is its state. Which depot is it?
## status > What can go wrong
A network fails in more ways than a file. Your tool should say in one sentence what happened. A 404 is no failure of the network: the server has answered, and this answer is what the person wants to know.
? Put only the request into the `try`. Which two exceptions does the lesson name?
? `requests.get(url, timeout=3)` raises `requests.Timeout` or `requests.ConnectionError`.
? `except requests.Timeout: sys.exit("no answer in time")`, `except requests.ConnectionError: sys.exit("cannot connect")`, then `print(answer.status_code, answer.reason)`.
! cat > status.py << 'EOF'
! import sys
! 
! import requests
! 
! try:
!     answer = requests.get(sys.argv[1], timeout=3)
! except requests.Timeout:
!     sys.exit("no answer in time")
! except requests.ConnectionError:
!     sys.exit("cannot connect")
! print(answer.status_code, answer.reason)
! EOF
! python3 status.py http://web01/schedule
! python3 status.py http://web01/slow
! python3 status.py http://web01:81/
~ if failed(status, a slow page) && !pyLike(status.py, /timeout/): Without `timeout=3`, your program waits as long as the server likes.
~ if failed(status, a page that is missing) && pyLike(status.py, /raise_for_status/): 404 is a good answer for this tool. Leave out `raise_for_status()`.
~ if failed(status, a closed port) && pyLike(status.py, /except ConnectionError/): There are two with this name. Python's own is another one: write `requests.ConnectionError`.
# Look around
## links > Links in a page
Search engines, testers and attackers begin in the same way: read a page and collect its links. A link like `/contact` is only complete together with the address of its page. `urljoin` puts them together.
? Get the page, find everything between `href="` and `"`, make it complete, print it.
? `re.findall(r'href="([^"]+)"', page.text)` gives the targets.
? In the loop: `print(urljoin(page.url, target))`, with `from urllib.parse import urljoin`.
! cat > links.py << 'EOF'
! import re
! import sys
! from urllib.parse import urljoin
! 
! import requests
! 
! page = requests.get(sys.argv[1], timeout=5)
! page.raise_for_status()
! for target in re.findall(r'href="([^"]+)"', page.text):
!     print(urljoin(page.url, target))
! EOF
! python3 links.py http://web01/
~ if failed(links, links without a slash) && !failed(links, the start page): Gluing works for `/contact`, but not for `more` or `../crew`. Let `urljoin(page.url, target)` do it.
~ if failed(links, the start page) && pyLike(links.py, /http:\/\/web01["'] ?\+/): One of the links is complete already. `urljoin` notices that.
## robots > Links in a page
`robots.txt` asks search engines to stay away from some paths. People often write down there what they want to hide, and so it is a map. Reading it is allowed for everybody. What you do with the paths needs permission.
? Get `http://HOST/robots.txt` and go through its lines.
? A line looks like `Disallow: /reports`. Cut it at the colon and strip the parts. Skip those without a path.
? `if name.strip().lower() == "disallow" and path.strip():`, then ask for the path and print path and `status_code`.
! cat > robots.py << 'EOF'
! import sys
! 
! import requests
! 
! base = f"http://{sys.argv[1]}"
! text = requests.get(base + "/robots.txt", timeout=5).text
! for line in text.splitlines():
!     name, _, path = line.partition(":")
!     if name.strip().lower() == "disallow" and path.strip():
!         answer = requests.get(base + path.strip(), timeout=5)
!         print(path.strip(), answer.status_code)
! EOF
! python3 robots.py web01
~ if failed(robots, another site) && !failed(robots, web01): An empty `Disallow:` means that everything is allowed. Skip it. `Allow:` does not count either.
~ if pyLike(robots.py, /raise_for_status/) && failed(robots): 403 and 404 are the interesting answers here. Print them, do not stop.
# Who are you?
## role > Tokens
Without a token, the API says 401: I do not know you. The token goes into a **header**, with the word Bearer in front: "whoever carries this". So everybody who gets hold of it is you, as far as the API can tell.
? `cat token.txt`. Then at the prompt: a dictionary with the header, and `headers=` in the call.
? `headers = {"Authorization": "Bearer lab-token-5531"}`, then `requests.get("http://api/v2/whoami", headers=headers, timeout=5).json()`.
? The answer says `'role': 'read-only'`, so it is **read-only**.
~ ans learner: That is your name. What is your role?
~ ans 401: The API does not know you yet. The word Bearer and a space belong in front of the token.
## whoami > Tokens
Now without the token in the code. The **environment** is a place outside of the program: everybody who runs it brings a token of his own. And when it is missing, the program says what it needs instead of failing somewhere later.
? `os.environ.get("SHIP_TOKEN")` gives the value, or None.
? Two ways to fail: no variable, and status 401. For both, `sys.exit("...")`.
? Run it with `SHIP_TOKEN=$(cat token.txt) python3 whoami.py`. Print `me["user"], me["role"]` with `me = answer.json()`.
! cat > whoami.py << 'EOF'
! import os
! import sys
! 
! import requests
! 
! token = os.environ.get("SHIP_TOKEN")
! if not token:
!     sys.exit("Please set SHIP_TOKEN")
! 
! answer = requests.get(
!     "http://api/v2/whoami",
!     headers={"Authorization": f"Bearer {token}"},
!     timeout=5,
! )
! if answer.status_code == 401:
!     sys.exit("The token is not valid")
! me = answer.json()
! print(me["user"], me["role"])
! EOF
! SHIP_TOKEN=$(cat token.txt) python3 whoami.py
~ if passes(whoami) && pyLike(whoami.py, /lab-token/): It works, but the token is in the program. Remove it, also from comments.
~ if failed(whoami, without a token) && pyerrLike(/KeyError: 'SHIP_TOKEN'/): `os.environ["..."]` insists. Use `.get(...)` and say in one sentence what is missing.
~ if failed(whoami, with a wrong token) && !failed(whoami, with the right token): With a wrong token there is no key `user`. Look at the status code before you use the answer.
~ if passes(whoami) && !pyoutLike(/learner read-only/): The tests pass. Now for real: `SHIP_TOKEN=$(cat token.txt) python3 whoami.py`.
## ticket > Send something
Your tools can write tickets by themselves: a scanner that finds an open database can report it at once. With `json=` you hand over a dictionary. The module makes correct JSON of it, with every quote in the right place.
? The method is `requests.post`. The title comes from `sys.argv[1]`.
? `requests.post("http://api/v2/tickets", json={"title": sys.argv[1]}, timeout=5)`.
? The answer is JSON again: `ticket = answer.json()`, then `print(ticket["id"], ticket["title"])`.
! cat > ticket.py << 'EOF'
! import sys
! 
! import requests
! 
! answer = requests.post(
!     "http://api/v2/tickets",
!     json={"title": sys.argv[1]},
!     timeout=5,
! )
! answer.raise_for_status()
! ticket = answer.json()
! print(ticket["id"], ticket["title"])
! EOF
! python3 ticket.py "Close port 5432 on web01"
~ if pyLike(ticket.py, /data=/) && failed(ticket): `data=` sends a form. This API wants JSON: `json=`.
~ if pyLike(ticket.py, /requests\.get\(/) && failed(ticket): GET only asks. To send something new, use `requests.post`.
## crew > Stay logged in
The server recognises you by a **cookie** after the login. In a Session, Python keeps it and sends it along. Check whether the login worked before you go on, or your tool will search for the crew on an error page.
? `with requests.Session() as web:`, and then both requests with `web.` in front.
? `web.post("http://web01/login", data={"user": ..., "password": ...}, timeout=5)`. If `not answer.ok`, stop with `login failed`.
? Then `page = web.get("http://web01/crew", timeout=5)` and `print(page.text)`. If you like, remove the tags with `re.sub(r"<[^>]+>", "", page.text)`.
! cat > crew.py << 'EOF'
! import re
! import sys
! 
! import requests
! 
! with requests.Session() as web:
!     answer = web.post(
!         "http://web01/login",
!         data={"user": sys.argv[1], "password": sys.argv[2]},
!         timeout=5,
!     )
!     if not answer.ok:
!         sys.exit("login failed")
!     page = web.get("http://web01/crew", timeout=5)
! print(re.sub(r"<[^>]+>", "", page.text).strip())
! EOF
! python3 crew.py learner harbour-tour
~ if failed(crew, with the training account) && !pyLike(crew.py, /Session\(/): The second request does not know about the login. Use one `requests.Session()` for both.
~ if pyLike(crew.py, /json=/) && failed(crew): A form on a page wants `data=`, not `json=`.
~ if failed(crew, with a wrong password): With a wrong password the server says 401. Look at `answer.ok` and stop with `sys.exit("login failed")`.
# Check a site
## headers > Headers that protect
With a few words in its answer, a server can switch on protection in every browser. This check is in all web scanners, and now in yours. Names of headers may come in small or capital letters, and `answer.headers` does not mind.
? A list with the four names, a loop, one question.
? `if name not in answer.headers:` with `print("missing:", name)`.
? Get the page with `answer = requests.get(sys.argv[1], timeout=5)`, and copy the names from the task, in this order.
! cat > headers.py << 'EOF'
! import sys
! 
! import requests
! 
! WANTED = [
!     "Strict-Transport-Security",
!     "Content-Security-Policy",
!     "X-Content-Type-Options",
!     "Referrer-Policy",
! ]
! 
! answer = requests.get(sys.argv[1], timeout=5)
! for name in WANTED:
!     if name not in answer.headers:
!         print("missing:", name)
! EOF
! python3 headers.py http://web01/
~ if failed(headers, small letters) && !failed(headers, a page with none): Did you turn the headers into a normal dictionary? `answer.headers` ignores capitals, `dict(...)` does not.
## how > Headers that protect
A finding is only useful with an explanation. For each missing header, say what it would prevent, and how serious that is here. For a page without login and without private data, it is a small one.
? Run your tool with the address of the start page.
? Count the lines.
? Only X-Content-Type-Options is there, so **3** are missing.
~ ans 4: That is the API. Check the start page of web01, `http://web01/`.
~ ans 1: One is there. How many are missing?
