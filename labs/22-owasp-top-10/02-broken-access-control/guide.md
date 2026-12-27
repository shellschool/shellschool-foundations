# See the mistake
## mine > Who you are, and what you may do
Begin like a normal customer. The portal asks for a name and a password, and then it knows who you are. This part works well. Look at the address of an invoice: it ends with a number.
? The page is `https://parcels.harbourline.lab/login`. Tidebrowser shows it already.
? Name `tyler`, password `Copper-Gull-4`. Then click the number of an invoice.
? Open invoice `1041` or `1044`.
~ if sentLike(/browser\S* POST \S+login 401/): The password was wrong. It is `Copper-Gull-4`, with capital C and G.
~ if sentLike(/browser\S* POST \S+login 302/): You are signed in. Now click `1041` in the list.
## other > A number in the address
This is the whole attack: a visitor changes a number. No tool, no password. The portal looks up invoice 1042 and shows it, because nobody ever told it to compare the customer with the visitor. This mistake has an old name, **IDOR**, insecure direct object reference.
? Click into the address bar, change `1041` to `1042`, and press Enter.
? Read the line `For:`.
? The invoice belongs to **owen**.
~ ans tyler: That is your own invoice. Look at number 1042.
~ ans 1042: That is the number. Which customer is it for?
## hidden > A hidden link is not a lock
Mary works here, and her menu has a link `Customers`. Your menu does not have it. The developers thought that this is enough. But a page does not need a link: whoever knows or guesses the address can ask for it.
? Type `https://parcels.harbourline.lab/staff/customers` into the address bar.
? You must be signed in as `tyler`.
? With curl: sign in with a cookie jar (`-c j`), then ask for the page with `-b j`.
! curl -s -c j -o /dev/null -d 'user=tyler&password=Copper-Gull-4' https://parcels.harbourline.lab/login
! curl -s -b j https://parcels.harbourline.lab/staff/customers
~ if sentLike(/GET \S+staff\/customers 302/): You were sent to the sign-in page. Sign in as `tyler` first.
~ prog curl
# Find it in the code and in the log
## routes > Read the code
From now on you are the developer. A Flask application is a list of addresses, and each one belongs to a function. This list is the best start for a review: you go through it line by line and ask who may do this.
? Go to the terminal. You are already in the folder `~/parcels`.
? `flask --app app routes`. `app` is the file `app.py`.
? The first column says **invoice**.
~ ans invoices: Nearly. Read the first column, letter by letter.
~ ans home: This one answers `/`. Look for the line with `/invoices/`.
~ prog flask
## guard > Read the code
A **decorator** is a line with `@` above a function. It wraps the function, and here it checks something before the function runs. Open `app.py` and look at the lines above `def customers`. The check is there, but it is the wrong question.
? Open `app.py` in the Code Editor, or type `grep -n -B3 "def customers" app.py`.
? `@app.get(...)` gives the address. The other line is the guard.
? It is **login_required**. Every customer passes it.
~ ans app.get: This one only gives the address. Which one checks the visitor?
~ ans wraps: That is a helper inside of the guard. How is the guard called?
## count > The trace in the log
Before you repair a hole, find out who else has used it. A person reads two or three invoices. A program walks through the numbers: 1001, 1002, 1003. That is easy to see, once you look at one address alone.
? `grep '^203.0.113.90 ' /var/log/nginx/parcels.access.log | less` shows all its requests.
? Count only the invoices: `grep '^203.0.113.90 ' FILE | grep -c 'GET /invoices/'`.
? There are **46** requests, one every two seconds.
~ ans 48: These are all requests of this address. Count only the ones for `/invoices/`.
~ ans 47: One of them was not an invoice. Search for `GET /invoices/`.
~ prog grep
## leak > The trace in the log
A `404` told the stranger only that this number does not exist. A `200` gave him a name and an address. These people must be told, and this is why the number of leaked records is the first question of every manager.
? The status stands behind the request, for example `HTTP/2.0" 200`.
? Add one more filter: `| grep -c '" 200 '`.
? It is **4**: the invoices 1041 to 1044.
~ ans 5: One of them was the list of customers. Count only the invoices.
~ ans 42: These are the ones with 404. Count the ones with 200.
~ prog grep
# Repair it
## own > Ask: is it yours?
The function finds the invoice and shows it. Between these two steps one question is missing. The answer for a foreign invoice shall be the same as for a missing one, so that nobody can learn which numbers exist. Mary, the staff member, uses other pages, so she needs no exception here.
? In `invoice()`, the visitor is `session["user"]`, and the owner is `found["customer"]`.
? Change the line `if found is None:` to `if found is None or found["customer"] != session["user"]:`
? Save the file, then `sudo systemctl restart parcels`. Without the restart, the old program goes on.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -76,3 +76,3 @@
!      found = invoices.get(str(number))
! -    if found is None:
! +    if found is None or found["customer"] != session["user"]:
!          abort(404)
! EOF
! sudo systemctl restart parcels
~ if srcLike(parcels, app.py, /found\["customer"\]\s*!=\s*session\["user"\]/) && open(parcels, F1): The line looks right. Did you restart the service? `sudo systemctl restart parcels`
~ if srcLike(parcels, app.py, /found\["customer"\]\s*==\s*session\["user"\]:\s*\n\s*abort/): This refuses the owner and lets the strangers in. You need `!=`.
~ cmd /systemctl restart parcels/: Restarted. If the task stays open, `retest parcels F1` says which case fails, and `journalctl -u parcels -n 20` shows errors of the program.
## again > Prove the repair
Believe nothing that you have not seen. Do exactly what the attacker did, and look at the answer. Later you will let a program do this for you, after every change.
? In Tidebrowser: open `/invoices/1042` again as `tyler`. The restart did not sign you out, because the session is in your cookie.
? With curl: `curl -i -b j https://parcels.harbourline.lab/invoices/1042`
? The first line of the answer says `404`.
! curl -s -c j -o /dev/null -d 'user=tyler&password=Copper-Gull-4' https://parcels.harbourline.lab/login
! curl -i -b j https://parcels.harbourline.lab/invoices/1042
~ if sinceLike(own, /invoices\/1042 302/): You were not signed in, so this proves nothing. Sign in as `tyler` first.
~ prog curl
## role > Ask: which role?
The guard `login_required` answers "is somebody signed in?". The page of the staff needs another question: "does this person work here?". Write it once, as a second decorator, and use it for every page under `/staff`. One place to check is one place to repair.
? The role stands in `users[session["user"]]["role"]`. It is `staff` or `customer`.
? Write `staff_required` like `login_required`. If the role is not `staff`, call `abort(403)`. Then put `@staff_required` under `@login_required`, above `def customers()`.
? The shortest way: as first line in `customers()`: `if users[session["user"]]["role"] != "staff": abort(403)`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -38,2 +38,13 @@
!  
! +def staff_required(view):
! +    """Lets only the staff pass. Use it below login_required."""
! +    @wraps(view)
! +    def wrapper(*args, **kwargs):
! +        if users[session["user"]]["role"] != "staff":
! +            log.warning("denied user=%s path=%s ip=%s", session["user"], request.path, request.remote_addr)
! +            abort(403)
! +        return view(*args, **kwargs)
! +    return wrapper
! +
! +
!  @app.context_processor
! @@ -84,2 +95,3 @@
!  @login_required
! +@staff_required
!  def customers():
! EOF
! sudo systemctl restart parcels
~ if srcLike(parcels, app.py, /request\.(args|form|headers|cookies)[^\n]*(role|staff|admin)/) && open(parcels, F2): The role comes from the visitor here, and he can write what he likes. Look it up in `users`, with the name from the session.
~ if srcLike(parcels, app.py, /@staff_required\n@login_required/): The order is wrong. The upper decorator runs first: `@login_required` must stand above `@staff_required`.
~ if srcLike(parcels, app.py, /"staff"/) && open(parcels, F2): Run `retest parcels F2`. It says which visitor gets the wrong answer.
~ if !srcLike(parcels, templates/base.html, /staff/): The link in the menu may stay. The check belongs into `app.py`.
## inside > When the server walks for you
The customer cannot reach port 9000 of the server. The firewall stops him. But the server can reach itself. If the customer decides which address the server fetches, he stands inside. This is **SSRF**, server-side request forgery. In the edition of 2025 it belongs to broken access control.
? Open `Label` in the menu, type `http://127.0.0.1:9000/status`, and press `Fetch`.
? `127.0.0.1` is the server itself, seen from the server.
? The answer of the inner service holds the key **gull-7741**.
~ ans gull.svg: That is the picture. Fetch `http://127.0.0.1:9000/status`.
~ if sentLike(/POST \S+label 400/): The server could not reach this address. Check the port and the path: `:9000/status`.
## allow > When the server walks for you
A list of forbidden addresses is always too short: `127.0.0.1`, `localhost`, `[::1]`, `127.1`, and a name of the attacker that points to `127.0.0.1`. So turn it round. Say what is allowed, and refuse the rest. Do not compare pieces of text, take the address apart first.
? `urlsplit(address)` is already imported. It gives `.scheme` and `.hostname`.
? Allow it only if `.scheme` is `http` or `https`, and `.hostname` is exactly `pictures.harbourline.lab`.
? Before the `try:`, add: `parts = urlsplit(address)` and `if parts.scheme not in ("http", "https") or parts.hostname != "pictures.harbourline.lab":` and below it `return render_template("label.html", error="We take pictures only from pictures.harbourline.lab."), 400`
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -108,4 +108,7 @@
!      log.info("fetch user=%s address=%r", session["user"], address)
! +    parts = urlsplit(address)
! +    if parts.scheme not in ("http", "https") or parts.hostname != "pictures.harbourline.lab":
! +        return render_template("label.html", error="We take pictures only from pictures.harbourline.lab."), 400
!      try:
! -        answer = requests.get(address, timeout=5)
! +        answer = requests.get(address, timeout=5, allow_redirects=False)
!      except requests.RequestException:
! EOF
! sudo systemctl restart parcels
~ if srcLike(parcels, app.py, /endswith\(/) && open(parcels, F3): `files01.harbourline.lab` ends like this too, and so does `evil-harbourline.lab`. Compare the whole name: `hostname == "pictures.harbourline.lab"`.
~ if srcLike(parcels, app.py, /address\.startswith\(|in address/): A check of the text is not enough: `http://pictures.harbourline.lab@127.0.0.1:9000/` begins like a good address. Use `urlsplit(address).hostname`.
~ if srcLike(parcels, app.py, /["'](127\.0\.0\.1|localhost)["']/): A list of bad addresses never ends. Say which host is allowed, and refuse everything else.
~ if srcLike(parcels, app.py, /\.netloc/): `netloc` still holds the user name and the port. Compare `.hostname`.
## retest > Prove the repair
A repair has two halves. The attack must fail, and the customers must still be able to work. A portal that refuses everybody is safe, and useless. This list checks both halves, against a copy of your running program.
? Type `retest`.
? If a line says `FAIL`, the line below it says what was expected.
? For one finding only: `retest parcels F2`.
! retest
~ if retested(parcels) && open(parcels, F1): F1 fails. Look at `invoice()` again.
~ if retested(parcels) && open(parcels, F2): F2 fails. Look at `customers()` again.
~ if retested(parcels) && open(parcels, F3): F3 fails. Look at `label()` again.
