# A10: Mishandling of exceptional conditions

## What you'll learn
- Why a check that cannot be made must answer no
- How a transaction keeps several steps together
- How to give back connections and files in every case
- What belongs on an error page, and what into the log

## A program has two lives
On a good day, every service answers, every name exists, every number is a number. Programmers test this day. But there are others: the network is down, the disk is full, somebody types `abc`, a step fails in the middle of the work. Such things are called **exceptional conditions**.

**Mishandling of exceptional conditions** is the new category of the OWASP Top 10 in 2025, number 10. The program does not prevent the strange situation, does not notice it, or does the wrong thing after it.

| Mistake | What happens | CWE |
|---|---|---|
| The check fails, and the answer is yes | open doors (**fail open**) | CWE-636 |
| An error in the middle, and nothing is undone | lost money, broken data | CWE-460 |
| Something borrowed is not given back | the program runs dry | CWE-772 |
| The error text goes to the visitor | a tour through the program | CWE-209 |
| An error is caught and forgotten | nobody knows | CWE-390 |
| Strange input is not expected | crash | CWE-755 |

True story: in 2012, the trading company Knight Capital put a new version on eight servers, but forgot one of them. Old code woke up there. Warnings came by mail before the market opened, and nobody read them. In 45 minutes the company lost about 460 million dollars.

## Fail open, fail closed
```python
try:
    return ask_the_directory(name) == "admin"
except Exception:
    return True          # fail open: the directory is down, so everybody is an administrator
```
An attacker does not need a password here. He waits for a bad day, or he makes one. **When a check cannot be made, the answer is no.** This is **fail closed**:
```python
except (requests.RequestException, KeyError, ValueError):
    app.logger.warning("the directory does not answer")
    return False
```
The normal work goes on: Lily still sees her card. Only the dangerous part waits.

A question for every check in a program: what happens if it cannot answer? Look for `except` followed by `return True`, by `pass` or by `continue`. In JavaScript, look for an empty `catch {}`, and for a missing `await`. `if (isAdmin(name))` without `await` is always true there, because a promise is an object.

## Half a transfer
Two steps belong together: take 5.00 from Lily, give 5.00 to Owen. If the program falls over between them, the money is gone. A **transaction** makes one step of both:
```python
with db.transaction():
    db.execute("UPDATE cards SET credit = credit - %s WHERE name = %s", [amount, me])
    other = db.execute("UPDATE cards SET credit = credit + %s WHERE name = %s RETURNING name", [amount, to]).fetchone()
    if other is None:
        abort(404)
```
If the block ends normally, the database saves everything (**commit**). If it ends with an exception, everything goes back (**rollback**). `abort` is an exception, too. That is why the question "did we find somebody?" stands **inside** of the block.

Do not repair it by hand with a third step that gives the money back. This step can fail as well.

Rules in the database are the last line: `CHECK (credit >= 0)` refuses a negative credit, whatever the program does.

## What was borrowed must come back
Connections, files and locks are borrowed. There are only so many. `finally` gives them back in every case:
```python
db = pool.get()
try:
    ...
finally:
    pool.put(db)
```
Even shorter is `with`: `with open(path) as file:` closes the file, whatever happens. In JavaScript there is `finally`, too.

If you forget it, nothing happens at first. After some errors the pool is empty, and the whole program stands still. An attacker needs no more than a few wrong requests to stop your service.

## Error pages that talk
| For the visitor | For you, in the log |
|---|---|
| "Something went wrong." | the kind of error, the traceback |
| the right status: 400, 404, 500 | time, address, user |
| perhaps a number | the same number |

One function at the top catches what nobody else has caught:
```python
@app.errorhandler(Exception)
def problem(error):
    if isinstance(error, HTTPException):
        return error                      # 404 and friends are answers, not accidents
    app.logger.error("problem on %s", request.path, exc_info=error)
    return render_template("error.html"), 500
```
In Express, it is a middleware with four parameters, as the last one: `app.use((err, req, res, next) => { console.error(err); res.status(500).send('Something went wrong'); });`

**Catch late, and catch little.** In the middle of the program, catch only the errors that you expect and where you know what to do. `except Exception: pass` makes errors invisible. The program goes on with wrong values, and falls over much later, at a place where nobody finds the reason.

## Refuse before the work begins
The best exception is the one that never happens. Check the input before you borrow, calculate or save:
```python
try:
    amount = Decimal(request.form.get("amount", ""))
except InvalidOperation:
    abort(400, "Please write a number.")
if not amount.is_finite() or not 0 < amount <= 100:
    abort(400, "You can give between 0.01 and 100.")
```
A trap in Python: `float("nan")` is allowed. `nan` means "not a number", and every comparison with it is false. So `if amount <= 0: abort(400)` lets it pass. `Decimal("nan")` is allowed as well, and stops with an error when you compare it. So ask `is_finite()` first, and always say which values are **right**.

`Decimal` calculates with money exactly. With `float`, `0.1 + 0.2` is `0.30000000000000004`.

## A program for bad days
Go through your program, and ask at each line that can fail:

1. What if the other side does not answer? Is there a time limit? (`timeout=2`)
2. What is saved already when it fails here?
3. What have I borrowed?
4. What does the visitor see? What do I see?
5. Can somebody cause this on purpose, a thousand times?

Then make such a day on purpose: stop the database, fill the disk, pull the plug of a service. On a test system, of course.

## Walkthrough
1. Sign in as `lily`, open `/admin`.
2. Read `is_admin()`.
3. `grep 'GET /admin' /var/log/nginx/mealcard.access.log`
4. Give 5 to `nobody`, look at the card.
5. Give 1000 to `owen`, read the traceback.
6. Five failed transfers, then the start page.
7. `return False`, and only the errors that you expect.
8. `with db.transaction():`, and the question for `other` inside.
9. `try`, `finally: pool.put(db)`.
10. A short page for the visitor, `exc_info=error` for the log.
11. `Decimal`, `is_finite()`, `0 < amount <= 100`.
12. Give 5 to `nobody` once more.
13. `retest`

## Further reading
- [OWASP Top 10:2025, A10 Mishandling of Exceptional Conditions](https://owasp.org/Top10/2025/A10_2025-Mishandling_of_Exceptional_Conditions/)
- [OWASP Cheat Sheet: Error Handling](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)
- [Psycopg: transactions](https://www.psycopg.org/psycopg3/docs/basic/transactions.html)
- [SEC: the case Knight Capital](https://www.sec.gov/newsroom/press-releases/2013-222)
