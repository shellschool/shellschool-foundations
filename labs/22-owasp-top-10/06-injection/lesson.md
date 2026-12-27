# A05: Injection

## What you'll learn
- What all kinds of injection have in common
- How SQL parameters work, and where they do not help
- How to start a program without a shell
- How to use templates without turning input into code

## Input becomes an order
An **interpreter** is a program that reads text and does what it says: a database reads SQL, a shell reads commands, a browser reads HTML and JavaScript, a template engine reads templates. **Injection** means: input from outside lands in this text, and the interpreter takes it for an order.

Here is how it happens. The program builds one text from two parts:
```python
f"SELECT name, price FROM goods WHERE name ILIKE '%{q}%'"
```
With `rope` this is fine. With `captain's`, the apostrophe ends the word too early:
```sql
... WHERE name ILIKE '%captain's%'
```
The database stops at the `s`. With `%' OR hidden = true --` it does not stop. It finds a correct statement, only not the one that you meant. `--` begins a comment, so the rest is ignored:
```sql
... WHERE hidden = false AND name ILIKE '%%' OR hidden = true --%'
```

Injection was number 1 of the OWASP Top 10 for many years, number 3 in 2021, and is number 5 in 2025. It has more CVE numbers than any other category. Cross-site scripting belongs here too, because the interpreter is the browser of somebody else. It gets its own lab, number 13.

| Interpreter | Name | CWE | The right tool |
|---|---|---|---|
| Database | SQL injection | CWE-89 | parameters |
| Shell | command injection | CWE-78 | a list of arguments, no shell |
| Template engine | template injection | CWE-1336 | variables |
| Browser | cross-site scripting | CWE-79 | encoding, lab 13 |
| LDAP, XPath, NoSQL, mail headers | the same idea | CWE-90, CWE-643, CWE-943, CWE-93 | the safe function of the library |

## Parameters
The cure is not to clean the input. The cure is to send the order and the value **separately**:
```python
query("SELECT name, price FROM goods WHERE name ILIKE %s", [f"%{q}%"])
```
The database reads the order first, with a gap at `%s`. Then the value arrives, and is only a value. It can contain apostrophes, hyphens and whole SQL statements. Nothing of it is read as SQL.

- No quotes around `%s`.
- The percent signs of `ILIKE` belong to the value.
- `f"...{q}..."`, `+` and `.format()` have no place in SQL text.

| Library | Gap |
|---|---|
| Python, psycopg (PostgreSQL) | `%s` |
| Python, sqlite3 | `?` |
| JavaScript, `pg` (PostgreSQL) | `$1`: `db.query('SELECT ... WHERE name ILIKE $1', ['%' + q + '%'])` |
| JavaScript, `mysql2` | `?` with `execute()` |

An **ORM** such as SQLAlchemy uses parameters by itself. It also has a door for raw SQL text, and behind this door the same mistake waits.

What does not cure it: to delete apostrophes, to double them by hand, to forbid the word `SELECT`, to check in the browser. All of these have been passed.

## Names need a list
A parameter can only be a **value**. The name of a table or a column, `ASC` and `DESC` are parts of the order. If the visitor may choose, compare his word with your list:
```python
sort = request.args.get("sort", "name")
if sort not in ("name", "price"):
    sort = "name"
```
This is an **allowlist**: you name what is allowed. The opposite, a list of what is forbidden, is always too short.

## The same in the shell
```python
subprocess.run(f"host {name}", shell=True)
```
With `shell=True`, the whole line goes to `/bin/sh`. There, `;`, `&&`, `|`, `$( )` and backticks have a meaning. `files01; whoami` is two commands, and both run with the rights of your program.

## Programs without a shell
Three steps, best first:

1. **Use a library, not a program.** `socket.gethostbyname(name)` needs no `host`. `shutil.copy` needs no `cp`.
2. **Start the program directly, with a list:**
   ```python
   subprocess.run(["host", name], capture_output=True, text=True)
   ```
   Each part is one argument. There is no shell that could read the `;`.
3. **Check the form before:**
   ```python
   if not re.fullmatch(r"[a-z0-9][a-z0-9.-]{0,62}", name, re.IGNORECASE):
       return "not a name", 400
   ```
   `fullmatch` tests the whole text. The first sign may not be `-`, otherwise the name could be an **option** of the program.

In JavaScript, `execFile('host', [name])` starts a program directly. `exec('host ' + name)` uses a shell.

## The same in a template
```python
page = "<h1>Dear " + name + "</h1>"
render_template_string(page)          # name is a part of the template now
```
With `{{ 7 * 7 }}` as name, the card says "Dear 49". Whoever can calculate in your template can also read `{{ config.SECRET_KEY }}`. In many engines the way leads further, to commands on the server.

## Templates get data
The template is written by you, once. The input comes as a variable:
```python
render_template_string("<h1>Dear {{ name }}</h1>", name=name)
render_template("card.html", name=name)      # better: the template in a file
```
Now `{{ 7 * 7 }}` is shown as these signs. And Jinja encodes `<`, `>`, `&` and quotes, so a tag stays a text.

## The trace in the log
In an address, special signs are written with a percent sign: `%27` is `'`, `%20` and `+` are a space, `%3B` is `;`, `%7B%7B` is `{{`. Search for them:
```bash
grep -c '%27' access.log
grep -iE 'union(\+|%20)select|%3B|%7B%7B' access.log
```
One `%27` can be a customer with a captain's hat. Many of them, from one address, with keywords of SQL, are an attempt. In the journal, a row of syntax errors of the database says the same. Input that is sent with POST is not in the access log. There, only the log of your application helps, see lab 10.

## A second wall
- **Least privilege.** The role of the application gets only what it needs: `GRANT SELECT` for a shop window. No application works as the owner of its tables, or as `postgres`.
- **Errors stay inside.** Text of the database on an error page helps an attacker to find the right words.
- **Checks of the form** (lab 12) stop nonsense early. They come in addition to the right tool, not in its place.
- **A scanner** finds f-strings in SQL and `shell=True` in seconds, see lab 15.

## Walkthrough
1. Search for `rope`, then for `captain's`.
2. `journalctl -u chandlery -n 12`
3. Search for `%' OR hidden = true --`.
4. On `Lookup`: `files01; whoami`.
5. `/card?name={{ 7 * 7 }}`
6. `grep '^198.51.100.77 ' /var/log/nginx/chandlery.access.log | grep -c '%27'`
7. `ILIKE %s`, and the value in a list. Restart.
8. Search for `captain's` again.
9. A list of allowed columns for `sort`.
10. `["host", name]`, no shell, and a pattern with `re.fullmatch`.
11. `{{ name }}` in the template, `name=name` as argument.
12. `REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON goods FROM chandler`
13. `retest`

## Further reading
- [OWASP Top 10:2025, A05 Injection](https://owasp.org/Top10/2025/A05_2025-Injection/)
- [OWASP Cheat Sheet: Query Parameterization](https://cheatsheetseries.owasp.org/cheatsheets/Query_Parameterization_Cheat_Sheet.html)
- [OWASP Cheat Sheet: OS Command Injection Defense](https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html)
- [Psycopg: passing parameters to SQL queries](https://www.psycopg.org/psycopg3/docs/basic/params.html)
