# A01: Broken access control

## What you'll learn
- What the difference is between signing in and being allowed
- How a visitor gets the data of others by changing a number or an address
- How a server is made to fetch pages for a stranger (SSRF)
- How to repair all three in Python and in JavaScript, and how to prove it

## Who you are, and what you may do
Two questions stand at the door of every application:

| Question | Name | Example |
|---|---|---|
| Who are you? | **authentication** | name and password, a passkey |
| What may you do? | **authorization**, or access control | read your own invoice, change prices |

The first question is asked once, at the sign-in. The second must be asked **at every single request**, by the server. When it is forgotten, or asked in the wrong place, we speak of **broken access control**.

It is number 1 of the OWASP Top 10, in 2021 and again in 2025. The category is wide. It holds 40 weaknesses of the CWE list. These are the common ones:

| Mistake | How it looks | CWE |
|---|---|---|
| Somebody changes a number in the address | `/invoices/1041` to `/invoices/1042` | CWE-639 |
| A page has no check at all | `/staff/customers`, the link is only hidden | CWE-862, CWE-425 |
| A path leaves its folder | `?file=../../etc/passwd` | CWE-22 |
| The server fetches any address (SSRF) | `address=http://127.0.0.1:9000/` | CWE-918 |
| A foreign page sends orders in your name (CSRF) | module 15 | CWE-352 |

## A number in the address
```python
@app.get("/invoices/<int:number>")
@login_required
def invoice(number):
    found = invoices.get(str(number))
    if found is None:
        abort(404)
    return render_template("invoice.html", invoice=found)
```
The function asks "is somebody signed in?" and "does this invoice exist?". It never asks "does it belong to this visitor?". The attack needs no tool. You change a number in the address bar.

The old name of this mistake is **IDOR**, insecure direct object reference. Programmers of interfaces say **BOLA**, broken object level authorization. It means the same.

Long random numbers instead of 1041 and 1042 make it harder to guess. They are not a cure: addresses are sent by mail, stand in logs and in the history of browsers.

## A hidden link is not a lock
```html
{% if role == 'staff' %}<a href="/staff/customers">Customers</a>{% endif %}
```
This line decides who **sees the link**. It does not decide who **gets the page**. Everything in the browser, HTML, JavaScript, a grey button, belongs to the visitor. He can ask for every address with curl. Only a check on the server counts.

## When the server walks for you
Some functions fetch an address that the visitor types: a picture, a preview of a link, a file from another system. The request then comes **from the server**. The server can reach things that the visitor cannot: programs that listen only on `127.0.0.1`, machines behind the firewall, and in the cloud the address `169.254.169.254`, where a machine finds its own keys.

This is **SSRF**, server-side request forgery. In 2021 it had a category of its own, A10. Since 2025 it is part of A01. True story: in 2019 an attacker read the data of about 100 million customers of the bank Capital One. The first step was a server that fetched addresses for strangers.

## Read the code
For each address of an application, ask the same three questions:

1. Who may call it: everybody, every user, one role?
2. Whose data does it touch, and is the owner compared with the visitor?
3. Where is the check? On the server, before anything is read or changed?

`flask --app app routes` prints all addresses of a Flask application:
```
Endpoint   Methods    Rule
---------  ---------  -----------------------
customers  GET        /staff/customers
invoice    GET        /invoices/<int:number>
```
**Endpoint** is the name of the function. In an Express application, search for `app.get(`, `app.post(` and so on.

A **decorator** is a line with `@` above a function. `@login_required` wraps the function: it runs first, and it may stop the request. Several decorators run from top to bottom.

## The trace in the log
People read what belongs to them. A program counts. In the log of the web server it looks like this:
```
203.0.113.90 - - [17/Nov/2026:23:40:00 +0000] "GET /invoices/1001 HTTP/2.0" 404 ...
203.0.113.90 - - [17/Nov/2026:23:40:02 +0000] "GET /invoices/1002 HTTP/2.0" 404 ...
```
One address, one second after the other, numbers in a row, many `404`. The lines with `200` are the data that got out.

A good application helps you. It writes a line each time it refuses somebody: who, what, from where. Ten refusals in a minute are worth an alarm.

## Ask: is it yours?
Compare the owner with the visitor, right after you have found the record:
```python
    if found is None or found["customer"] != session["user"]:
        abort(404)
```
The same in JavaScript, with Express:
```js
app.get('/invoices/:number', loginRequired, (req, res) => {
  const found = invoices[req.params.number];
  if (!found || found.customer !== req.session.user) return res.sendStatus(404);
  res.render('invoice', { invoice: found });
});
```
Even better: ask the database only for records of this visitor. Then a foreign record cannot slip through:
```sql
SELECT * FROM invoices WHERE number = %s AND customer = %s
```
**403 or 404?** Both are correct. 403 says "it exists, but not for you". 404 gives away less. Take one of them, and use it everywhere.

The name of the visitor comes from the **session**, never from the request. An application that believes `?user=tyler` or a hidden field `role=staff` has no access control.

## Ask: which role?
Write the check once, and use it for every page of the staff:
```python
def staff_required(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        if users[session["user"]]["role"] != "staff":
            log.warning("denied user=%s path=%s", session["user"], request.path)
            abort(403)
        return view(*args, **kwargs)
    return wrapper

@app.get("/staff/customers")
@login_required
@staff_required
def customers():
```
Still better is **deny by default**: a function with `@app.before_request` checks every request, and only a short list of pages (`login`, `static`) is open. Who forgets the rule for a new page gets a closed page, not an open one.

## The right way to allow addresses
Do not list what is forbidden. `127.0.0.1` has many names: `localhost`, `127.1`, `[::1]`, and any name of a stranger that points to it. List what is allowed:
```python
parts = urlsplit(address)
if parts.scheme not in ("http", "https") or parts.hostname != "pictures.harbourline.lab":
    return "not allowed", 400
```
| Address | `.hostname` |
|---|---|
| `http://pictures.harbourline.lab/gull.svg` | `pictures.harbourline.lab` |
| `http://pictures.harbourline.lab@127.0.0.1:9000/` | `127.0.0.1` |
| `http://pictures.harbourline.lab.nosy.example/` | `pictures.harbourline.lab.nosy.example` |

A test with `startswith` lets the last two pass. Two things more: the allowed host could answer with a redirect to an inner address, so use `allow_redirects=False`. And a firewall rule on the server that forbids it to reach inner services is a good second wall. In JavaScript, `new URL(address).hostname` does the same.

## Prove the repair
1. **The bad case fails.** Repeat the attack exactly as before.
2. **The good case works.** Tyler reads his invoice, Mary sees the customers.
3. **The neighbours are checked.** The same mistake is seldom alone. Look at every address of the list.

In this module the command `retest` does it: it runs a list of good and bad cases against a copy of the running application. It exists only here. In lab 16 you write such tests yourself.

You may do this only with applications that are yours, or with a written permission. To change a number in the address of somebody else's website is already an attack.

## Walkthrough
1. Sign in as `tyler`, open invoice `1041`.
2. Change the number in the address to `1042`, read the customer.
3. Open `/staff/customers` as `tyler`.
4. `flask --app app routes`, and find the line with `/invoices/`.
5. Look at the decorators above `def customers`.
6. `grep '^203.0.113.90 ' /var/log/nginx/parcels.access.log | grep -c 'GET /invoices/'`
7. The same, with `grep -c '" 200 '` at the end.
8. Compare `found["customer"]` with `session["user"]`, then `sudo systemctl restart parcels`.
9. Ask for `/invoices/1042` again.
10. Write `staff_required`, and put it above `customers()`.
11. On the page `Label`, fetch `http://127.0.0.1:9000/status`.
12. Check scheme and host name with `urlsplit`.
13. `retest`

## Further reading
- [OWASP Top 10:2025, A01 Broken Access Control](https://owasp.org/Top10/2025/A01_2025-Broken_Access_Control/)
- [OWASP Cheat Sheet: Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
- [OWASP Cheat Sheet: Server-Side Request Forgery Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [Capital One: facts about the incident of 2019](https://www.capitalone.com/digital/facts2019/)
