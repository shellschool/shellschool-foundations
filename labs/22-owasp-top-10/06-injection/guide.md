# One mistake, four forms
## hat > Input becomes an order
The first sign is often an innocent customer. A word with an apostrophe is normal English. If it breaks a page, the word has reached a place where it is read as code. Take every error with an apostrophe seriously.
? Use the search field on `https://chandlery.harbourline.lab/`.
? `rope` finds two goods. `captain's` shows an error page.
? The status is **500**, Internal Server Error.
~ ans 404: The page exists. Look at the headline, or at the status in DevTools.
~ ans 200: That is the answer for `rope`. Search for `captain's`, with the apostrophe.
## error > Input becomes an order
The visitor sees nothing, and that is right. You can see everything in the journal: the traceback, the line of your program, and at the end the words of the database, with a sign under the place where it stopped understanding.
? `journalctl -u chandlery -n 12`
? Look at the line that begins with `psycopg.errors.`
? It is a **SyntaxError**. The database read the `s` as a part of the order.
~ ans programmingerror: That is the family. Which name stands in the journal after `psycopg.errors.`?
~ if !sentLike(/captain/): First search for `captain's`. Then the error stands in the journal.
~ prog journalctl
## hidden > Input becomes an order
If a wrong text breaks the order, a clever text can change it. The apostrophe ends the word, `OR hidden = true` adds a condition, and `--` turns the rest into a comment. The shop has two goods that nobody should see. This is our own test shop, so you may look.
? Put `%' OR hidden = true --` into the search field, exactly like this.
? The list is longer now. Look for the prototype.
? It costs **4200.00**.
~ ans 950: Those are the fireworks. How much is the radar?
~ if sentLike(/search\?q=[^ ]*hidden[^ ]* 500/): Look at the signs: a percent sign, an apostrophe, a space, `OR hidden = true`, a space, two hyphens.
## shell > The same in the shell
The page starts the program `host` with a name that the visitor types. The whole line goes to a shell, and for a shell the `;` means: here begins the next command. So the visitor writes commands for your server.
? Open `Lookup`, type `files01; whoami`, and press the button.
? The first line of the answer comes from `host`. The second one comes from `whoami`.
? It is **learner**. Everything that this user may read and write, a visitor may read and write.
~ ans files01: That is the name of the computer. Which user does `whoami` print?
~ ans root: Luckily not. Read the last line of the answer.
## card > The same in a template
A template engine is an interpreter, too. It looks for `{{ }}` and calculates what stands between them. Here the name of the visitor is glued into the template before the engine reads it. If the card can calculate, it can also show your settings: try `{{ config.SECRET_KEY }}`.
? Open `https://chandlery.harbourline.lab/card?name={{ 7 * 7 }}` in Tidebrowser.
? With curl: `curl -s -G --data-urlencode 'name={{ 7 * 7 }}' https://chandlery.harbourline.lab/card`
? The card says: Dear **49**.
~ ans 7 * 7: Then it was not calculated. Do not forget the two brackets on each side.
~ prog curl
## trace > The trace in the log
In an address, special signs are written with `%` and two hex digits. `%27` is the apostrophe, `%20` or `+` a space. In a search for goods, one `%27` can be a customer. Five of them in two minutes, with `UNION` and `--`, are not.
? `grep '^198.51.100.77 ' /var/log/nginx/chandlery.access.log`
? Count the ones with `%27`: add `| grep -c '%27'`.
? There are **5**.
~ ans 6: One of the lines with `%27` belongs to another visitor, who looked for the hat. Count only `198.51.100.77`.
~ prog grep
# Repair: data and orders apart
## search > Parameters
Do not repair the input, repair the way it travels. With a parameter, the database first gets the order with a gap, and then the value for this gap. The value is never read as SQL. So the hat works, too: an apostrophe is an apostrophe.
? In the SQL, write `ILIKE %s` in place of `ILIKE '%{q}%'`, without quotes and without the `f` before the text.
? The value comes as second argument, in a list: `query("... ILIKE %s ORDER BY name", [f"%{q}%"])`
? The percent signs for "anything before and after" belong to the value now, not to the SQL.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -27,3 +27,3 @@
!      q = request.args.get("q", "")
! -    rows = query(f"SELECT name, price, stock FROM goods WHERE hidden = false AND name ILIKE '%{q}%' ORDER BY name")
! +    rows = query("SELECT name, price, stock FROM goods WHERE hidden = false AND name ILIKE %s ORDER BY name", [f"%{q}%"])
!      return render_template("goods.html", rows=rows, q=q)
! EOF
! sudo systemctl restart chandlery
~ if srcLike(chandlery, app.py, /f"[^"\n]*ILIKE/) && srcLike(chandlery, app.py, /replace\(/): The text still travels inside of the SQL. Take the `f` and the name `{q}` out, write `%s`, and give the value as a second argument.
~ if srcLike(chandlery, app.py, /ILIKE '%s'/): No quotes around `%s`. The database puts the value in its place by itself.
~ if srcLike(chandlery, app.py, /\.replace\("'"/): To change the apostrophes by hand is a patch with holes. Send the value separately, with `%s`.
~ if srcLike(chandlery, app.py, /ILIKE %s[^\n]*, q\)/): The values must be a list or a tuple: `[f"%{q}%"]`.
~ if srcLike(chandlery, app.py, /ILIKE %s[^\n]*\[q\]/) && open(chandlery, F1): Nearly. Without percent signs, the search finds only goods with exactly this name. Take `[f"%{q}%"]`.
## hatok > Parameters
This is the difference between a cure and a filter. A filter that throws the apostrophe away would also stop the attack, but the customer would never find his hat. A good repair makes the program more correct, not less.
? Search for `captain's` in the shop.
? The answer has the status 200, and shows Captain's hat.
! curl -s -G --data-urlencode "q=captain's" https://chandlery.harbourline.lab/search
~ if sinceLike(search, /search\?q=captain 200/): That works, but you have searched without the apostrophe. Try `captain's`.
~ prog curl
## sort > Names need a list
`%s` stands for values only. The name of a table or a column is a part of the order. So the visitor may choose, but he may not write: you compare his word with a short list, and take the word from **your** list.
? `ORDER = {"name": "name", "price": "price"}` above the function.
? In `goods()`: `sort = ORDER.get(request.args.get("sort"), "name")`. An unknown word gives the normal order.
? Or: `if sort not in ("name", "price"): sort = "name"`
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -20,2 +20,4 @@
!      sort = request.args.get("sort", "name")
! +    if sort not in ("name", "price"):  # a column is no value, so only words from this list
! +        sort = "name"
!      rows = query(f"SELECT name, price, stock FROM goods WHERE hidden = false ORDER BY {sort}")
! EOF
! sudo systemctl restart chandlery
~ if srcLike(chandlery, app.py, /ORDER BY %s/): Now the database sorts by a fixed text, and that changes nothing. A column cannot be a parameter. Use a list of allowed names.
## noshell > Programs without a shell
Often the best repair is not to start a program at all: Python can look up a name with `socket.gethostbyname`. If you need the program, start it directly, with a list. Then there is no shell that could read a `;`. And check the form of the name before, because a name that begins with `-` would be an option.
? `subprocess.run(["host", name], capture_output=True, text=True)`: a list, and no `shell=True`.
? Before it, check the name with a pattern: `re.fullmatch(r"[a-z0-9][a-z0-9.-]{0,62}", name, re.IGNORECASE)`. If it does not fit, answer with a short text and the status 400.
? Do not forget `import re`. A second way is `["host", "--", name]`: after `--`, nothing is an option any more.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -1,2 +1,3 @@
!  """Harbourline Chandlery: rope, lamps and paint for ships."""
! +import re
!  import subprocess
! @@ -39,3 +40,5 @@
!          name = request.form.get("name", "")
! -        done = subprocess.run(f"host {name}", shell=True, capture_output=True, text=True)
! +        if not re.fullmatch(r"[a-z0-9][a-z0-9.-]{0,62}", name, re.IGNORECASE):
! +            return render_template("lookup.html", result="This is not the name of a computer."), 400
! +        done = subprocess.run(["host", name], capture_output=True, text=True)
!          result = done.stdout + done.stderr
! EOF
! sudo systemctl restart chandlery
~ if srcLike(chandlery, app.py, /\["host", name\]/) && !srcLike(chandlery, app.py, /fullmatch/): The shell is gone. But the name `-V` is still read as an option of `host`. Check the form of the name first.
~ if srcLike(chandlery, app.py, /shlex/): `shlex.quote` keeps the shell quiet. A name like `-V` is still an option, and you need no shell here at all. Take a list, and check the form of the name.
~ if srcLike(chandlery, app.py, /shell=True/): The shell is still there. Give `subprocess.run` a list, and take `shell=True` away.
~ if srcLike(chandlery, app.py, /re\.(match|search)\(/) && open(chandlery, F3): `re.match` looks only at the beginning. Take `re.fullmatch`: the whole name must fit.
~ if srcLike(chandlery, app.py, /\["host \{?name/): Each argument is a field of its own: `["host", name]`.
## template > Templates get data
A template is code, and you write it. The visitor's text comes in through a door of its own, as a variable. Then Jinja shows `{{ 7 * 7 }}` as these signs, and it also encodes `<` and `>`, so that a tag is only text.
? The template stays fixed: `<h1>Dear {{ name }},</h1>`. The value comes as an argument: `render_template_string(page, name=name)`.
? Cleaner: put the page into `templates/card.html`, and use `render_template("card.html", name=name)`.
? In the string, replace `" + name + "` with `{{ name }}`.
! patch -p0 <<'EOF'
! --- app.py
! +++ app.py
! @@ -51,3 +51,3 @@
!      name = request.args.get("name", "sailor")
! -    page = "{% extends 'base.html' %}{% block main %}<h1>Dear " + name + ",</h1><p>fair winds from the harbour!</p>{% endblock %}"
! -    return render_template_string(page)
! +    page = "{% extends 'base.html' %}{% block main %}<h1>Dear {{ name }},</h1><p>fair winds from the harbour!</p>{% endblock %}"
! +    return render_template_string(page, name=name)
! EOF
! sudo systemctl restart chandlery
~ if srcLike(chandlery, app.py, /name\s*\|\s*safe/): `|safe` turns the encoding off. Leave it away.
~ if srcLike(chandlery, app.py, /replace\("\{\{"/): There are more signs than these, for example `{% %}`. Give the name as a variable.
~ if srcLike(chandlery, app.py, /f"\{% extends/): In an f-string, `{{` becomes `{`. Take a normal string.
## rights > A second wall
Everybody forgets a line one day. Then the rights of the role decide how bad the day becomes. A shop window reads goods. It does not delete them. This is the principle of **least privilege**, and it costs one command.
? You are the owner of the table, so `psql chandlery` is enough.
? The command is `REVOKE ... ON goods FROM chandler;`
? `psql chandlery -c "REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON goods FROM chandler"`
! psql chandlery -c "REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON goods FROM chandler"
~ if sqlin(chandlery: SELECT NOT has_table_privilege('chandler','goods','SELECT')): Now the shop cannot read any more. Give it back: `GRANT SELECT ON goods TO chandler;`
~ prog psql
## retest > A second wall
Four forms, one idea: keep data and orders apart. For each interpreter there is a right tool. When you meet a new one, a search language, a mail system, a document format, ask the same question: where does the input become a part of an order?
? Type `retest`.
? For one finding: `retest chandlery F3`.
! retest
~ if retested(chandlery) && open(chandlery, F1): F1 fails. Look at `search()`.
~ if retested(chandlery) && open(chandlery, F2): F2 fails. Look at `goods()`.
~ if retested(chandlery) && open(chandlery, F3): F3 fails. Look at `lookup()`.
~ if retested(chandlery) && open(chandlery, F4): F4 fails. Look at `card()`.
