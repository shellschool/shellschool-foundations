# A01: Broken access control

Tyler is a customer, and he can read the invoices of Owen. Find the line that never asks "is this yours?", see who has used it before you, and repair three places where the portal trusts everybody who is signed in.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/02-broken-access-control) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## See the mistake

### 1. Sign in as `tyler` with `Copper-Gull-4` in Tidebrowser, and open one of **your** invoices

Begin like a normal customer. The portal asks for a name and a password, and then it knows who you are. This part works well. Look at the address of an invoice: it ends with a number.

- Open invoice `1041` or `1044`.

### 2. Now change the number in the address to `1042`. Who is the customer on this invoice?

This is the whole attack: a visitor changes a number. No tool, no password. The portal looks up invoice 1042 and shows it, because nobody ever told it to compare the customer with the visitor. This mistake has an old name, **IDOR**, insecure direct object reference.

- Click into the address bar, change `1041` to `1042`, and press Enter.
- Read the line `For:`.

**Answer:** `owen`

### 3. The menu of a customer has no link to the page of the staff. Open `/staff/customers` as `tyler` anyway

Mary works here, and her menu has a link `Customers`. Your menu does not have it. The developers thought that this is enough. But a page does not need a link: whoever knows or guesses the address can ask for it.

```
curl -s -c j -o /dev/null -d 'user=tyler&password=Copper-Gull-4' https://parcels.harbourline.lab/login
curl -s -b j https://parcels.harbourline.lab/staff/customers
```

## Find it in the code and in the log

### 4. Now the code. In the terminal: `flask --app app routes`. Which function (endpoint) answers `/invoices/<int:number>`?

From now on you are the developer. A Flask application is a list of addresses, and each one belongs to a function. This list is the best start for a review: you go through it line by line and ask who may do this.

- Go to the terminal. You are already in the folder `~/parcels`.
- `flask --app app routes`. `app` is the file `app.py`.

**Answer:** `invoice`

### 5. Read `customers()` in `app.py`. Which decorator stands in front of it? It only asks whether somebody is signed in

A **decorator** is a line with `@` above a function. It wraps the function, and here it checks something before the function runs. Open `app.py` and look at the lines above `def customers`. The check is there, but it is the wrong question.

- Open `app.py` in the Code Editor, or type `grep -n -B3 "def customers" app.py`.
- `@app.get(...)` gives the address. The other line is the guard.

**Answer:** `login_required`

### 6. Was somebody here before us? How many invoices did the address `203.0.113.90` ask for, according to `/var/log/nginx/parcels.access.log`?

Before you repair a hole, find out who else has used it. A person reads two or three invoices. A program walks through the numbers: 1001, 1002, 1003. That is easy to see, once you look at one address alone.

- `grep '^203.0.113.90 ' /var/log/nginx/parcels.access.log | less` shows all its requests.
- Count only the invoices: `grep '^203.0.113.90 ' FILE | grep -c 'GET /invoices/'`.

**Answer:** `46`

### 7. And how many of these requests were answered with `200`? These invoices are known to a stranger now

A `404` told the stranger only that this number does not exist. A `200` gave him a name and an address. These people must be told, and this is why the number of leaked records is the first question of every manager.

- The status stands behind the request, for example `HTTP/2.0" 200`.
- Add one more filter: `| grep -c '" 200 '`.

**Answer:** `4`

## Repair it

### 8. Repair `invoice()`: an invoice of somebody else must not be shown. Restart the service with `sudo systemctl restart parcels`

The function finds the invoice and shows it. Between these two steps one question is missing. The answer for a foreign invoice shall be the same as for a missing one, so that nobody can learn which numbers exist. Mary, the staff member, uses other pages, so she needs no exception here.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -76,3 +76,3 @@
     found = invoices.get(str(number))
-    if found is None:
+    if found is None or found["customer"] != session["user"]:
         abort(404)
EOF
sudo systemctl restart parcels
```

### 9. Prove it by hand: ask for `/invoices/1042` as `tyler` once more. The portal refuses it now

Believe nothing that you have not seen. Do exactly what the attacker did, and look at the answer. Later you will let a program do this for you, after every change.

```
curl -s -c j -o /dev/null -d 'user=tyler&password=Copper-Gull-4' https://parcels.harbourline.lab/login
curl -i -b j https://parcels.harbourline.lab/invoices/1042
```

### 10. Repair the page of the staff: only a user whose role is `staff` may see it. Hiding the link is not enough

The guard `login_required` answers "is somebody signed in?". The page of the staff needs another question: "does this person work here?". Write it once, as a second decorator, and use it for every page under `/staff`. One place to check is one place to repair.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -38,2 +38,13 @@
 
+def staff_required(view):
+    """Lets only the staff pass. Use it below login_required."""
+    @wraps(view)
+    def wrapper(*args, **kwargs):
+        if users[session["user"]]["role"] != "staff":
+            log.warning("denied user=%s path=%s ip=%s", session["user"], request.path, request.remote_addr)
+            abort(403)
+        return view(*args, **kwargs)
+    return wrapper
+
+
 @app.context_processor
@@ -84,2 +95,3 @@
 @login_required
+@staff_required
 def customers():
EOF
sudo systemctl restart parcels
```

### 11. The page `Label` fetches any address, with the eyes of the server. Let it fetch `http://127.0.0.1:9000/status`. What is the `berth-key`?

The customer cannot reach port 9000 of the server. The firewall stops him. But the server can reach itself. If the customer decides which address the server fetches, he stands inside. This is **SSRF**, server-side request forgery. In the edition of 2025 it belongs to broken access control.

- Open `Label` in the menu, type `http://127.0.0.1:9000/status`, and press `Fetch`.
- `127.0.0.1` is the server itself, seen from the server.

**Answer:** `gull-7741`

### 12. Repair `label()`: the server fetches pictures only from the host `pictures.harbourline.lab`, over http or https

A list of forbidden addresses is always too short: `127.0.0.1`, `localhost`, `[::1]`, `127.1`, and a name of the attacker that points to `127.0.0.1`. So turn it round. Say what is allowed, and refuse the rest. Do not compare pieces of text, take the address apart first.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -108,4 +108,7 @@
     log.info("fetch user=%s address=%r", session["user"], address)
+    parts = urlsplit(address)
+    if parts.scheme not in ("http", "https") or parts.hostname != "pictures.harbourline.lab":
+        return render_template("label.html", error="We take pictures only from pictures.harbourline.lab."), 400
     try:
-        answer = requests.get(address, timeout=5)
+        answer = requests.get(address, timeout=5, allow_redirects=False)
     except requests.RequestException:
EOF
sudo systemctl restart parcels
```

### 13. The last word has the list: run `retest`. All 18 cases must pass, the forbidden ones and the normal work

A repair has two halves. The attack must fail, and the customers must still be able to work. A portal that refuses everybody is safe, and useless. This list checks both halves, against a copy of your running program.

```
retest
```
