# A05: Injection

A captain's hat breaks the shop. Behind this apostrophe stands one mistake in four forms, in SQL, in the name of a column, in a shell command and in a template. Input becomes an order. Repair each one with the tool that keeps the two apart.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/22-owasp-top-10/06-injection) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One mistake, four forms

### 1. In the shop, search for `rope`, and then for `captain's`. Which **status** has the second answer?

The first sign is often an innocent customer. A word with an apostrophe is normal English. If it breaks a page, the word has reached a place where it is read as code. Take every error with an apostrophe seriously.

- Use the search field on `https://chandlery.harbourline.lab/`.
- `rope` finds two goods. `captain's` shows an error page.

**Answer:** `500`

### 2. What does the database say about it? Read `journalctl -u chandlery -n 12`. Complete the name: `psycopg.errors.` ...

The visitor sees nothing, and that is right. You can see everything in the journal: the traceback, the line of your program, and at the end the words of the database, with a sign under the place where it stopped understanding.

- `journalctl -u chandlery -n 12`
- Look at the line that begins with `psycopg.errors.`

**Answer:** `syntaxerror`

### 3. Now a text that the database understands as an order: search for `%' OR hidden = true --`. What costs the prototype of the radar, which is not for sale?

If a wrong text breaks the order, a clever text can change it. The apostrophe ends the word, `OR hidden = true` adds a condition, and `--` turns the rest into a comment. The shop has two goods that nobody should see. This is our own test shop, so you may look.

- Put `%' OR hidden = true --` into the search field, exactly like this.
- The list is longer now. Look for the prototype.

**Answer:** `4200`

### 4. The page `Lookup` starts a program on the server. Give it the name `files01; whoami`. As which user does the shop run?

The page starts the program `host` with a name that the visitor types. The whole line goes to a shell, and for a shell the `;` means: here begins the next command. So the visitor writes commands for your server.

- Open `Lookup`, type `files01; whoami`, and press the button.
- The first line of the answer comes from `host`. The second one comes from `whoami`.

**Answer:** `learner`

### 5. The greeting card: open `/card?name={{ 7 * 7 }}`. Which number does the card greet?

A template engine is an interpreter, too. It looks for `{{ }}` and calculates what stands between them. Here the name of the visitor is glued into the template before the engine reads it. If the card can calculate, it can also show your settings: try `{{ config.SECRET_KEY }}`.

- Open `https://chandlery.harbourline.lab/card?name={{ 7 * 7 }}` in Tidebrowser.
- With curl: `curl -s -G --data-urlencode 'name={{ 7 * 7 }}' https://chandlery.harbourline.lab/card`

**Answer:** `49`

### 6. In the access log, an apostrophe is written as `%27`. How many requests of `198.51.100.77` have one?

In an address, special signs are written with `%` and two hex digits. `%27` is the apostrophe, `%20` or `+` a space. In a search for goods, one `%27` can be a customer. Five of them in two minutes, with `UNION` and `--`, are not.

- `grep '^198.51.100.77 ' /var/log/nginx/chandlery.access.log`
- Count the ones with `%27`: add `| grep -c '%27'`.

**Answer:** `5`

## Repair: data and orders apart

### 7. Repair `search()`: the text goes to the database as a **value**, separate from the SQL. `query()` can take values already

Do not repair the input, repair the way it travels. With a parameter, the database first gets the order with a gap, and then the value for this gap. The value is never read as SQL. So the hat works, too: an apostrophe is an apostrophe.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -27,3 +27,3 @@
     q = request.args.get("q", "")
-    rows = query(f"SELECT name, price, stock FROM goods WHERE hidden = false AND name ILIKE '%{q}%' ORDER BY name")
+    rows = query("SELECT name, price, stock FROM goods WHERE hidden = false AND name ILIKE %s ORDER BY name", [f"%{q}%"])
     return render_template("goods.html", rows=rows, q=q)
EOF
sudo systemctl restart chandlery
```

### 8. Search for `captain's` once more. The hat is there

This is the difference between a cure and a filter. A filter that throws the apostrophe away would also stop the attack, but the customer would never find his hat. A good repair makes the program more correct, not less.

```
curl -s -G --data-urlencode "q=captain's" https://chandlery.harbourline.lab/search
```

### 9. The name of a column cannot be a value. Repair `goods()` with a list of allowed columns

`%s` stands for values only. The name of a table or a column is a part of the order. So the visitor may choose, but he may not write: you compare his word with a short list, and take the word from **your** list.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -20,2 +20,4 @@
     sort = request.args.get("sort", "name")
+    if sort not in ("name", "price"):  # a column is no value, so only words from this list
+        sort = "name"
     rows = query(f"SELECT name, price, stock FROM goods WHERE hidden = false ORDER BY {sort}")
EOF
sudo systemctl restart chandlery
```

### 10. Repair `lookup()`: start `host` without a shell, with a list of arguments, and accept only names that look like names

Often the best repair is not to start a program at all: Python can look up a name with `socket.gethostbyname`. If you need the program, start it directly, with a list. Then there is no shell that could read a `;`. And check the form of the name before, because a name that begins with `-` would be an option.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -1,2 +1,3 @@
 """Harbourline Chandlery: rope, lamps and paint for ships."""
+import re
 import subprocess
@@ -39,3 +40,5 @@
         name = request.form.get("name", "")
-        done = subprocess.run(f"host {name}", shell=True, capture_output=True, text=True)
+        if not re.fullmatch(r"[a-z0-9][a-z0-9.-]{0,62}", name, re.IGNORECASE):
+            return render_template("lookup.html", result="This is not the name of a computer."), 400
+        done = subprocess.run(["host", name], capture_output=True, text=True)
         result = done.stdout + done.stderr
EOF
sudo systemctl restart chandlery
```

### 11. Repair `card()`: the name goes into the template as data. The template itself never contains input

A template is code, and you write it. The visitor's text comes in through a door of its own, as a variable. Then Jinja shows `{{ 7 * 7 }}` as these signs, and it also encodes `<` and `>`, so that a tag is only text.

```
patch -p0 <<'EOF'
--- app.py
+++ app.py
@@ -51,3 +51,3 @@
     name = request.args.get("name", "sailor")
-    page = "{% extends 'base.html' %}{% block main %}<h1>Dear " + name + ",</h1><p>fair winds from the harbour!</p>{% endblock %}"
-    return render_template_string(page)
+    page = "{% extends 'base.html' %}{% block main %}<h1>Dear {{ name }},</h1><p>fair winds from the harbour!</p>{% endblock %}"
+    return render_template_string(page, name=name)
EOF
sudo systemctl restart chandlery
```

### 12. A second wall: the shop only reads, but its role `chandler` may delete everything. Take it `INSERT, UPDATE, DELETE, TRUNCATE` on `goods`, for example with `psql chandlery`

Everybody forgets a line one day. Then the rights of the role decide how bad the day becomes. A shop window reads goods. It does not delete them. This is the principle of **least privilege**, and it costs one command.

```
psql chandlery -c "REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON goods FROM chandler"
```

### 13. Run `retest`. All 17 cases must pass

Four forms, one idea: keep data and orders apart. For each interpreter there is a right tool. When you meet a new one, a search language, a mail system, a document format, ask the same question: where does the input become a part of an order?

```
retest
```
