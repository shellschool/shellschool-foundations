# SQL injection and its cure

**SQL injection** has been known since 1998, and it is still found every week. It is not a mistake of the database. A program glues a text from a stranger into a statement, and the database obeys the result. In this lab you see it from the side of the database. After that, the cure will seem obvious.

**Only on this shop.** It is simulated, it belongs to the lab, and you have permission. On any other system you need the written permission of the owner.

## What you'll learn
- Why a single quote can break a page
- What an attacker can do with it
- How it looks in the code and in the log
- The cure: statement and values travel separately
- Why few rights are the second net

## Data becomes command
The shop builds its statement like this:
```python
sql = "SELECT name, price FROM products WHERE hidden = false AND name ILIKE '%" + term + "%'"
```
| The visitor types | The database receives |
|---|---|
| `mug` | `... name ILIKE '%mug%'` |
| `captain's` | `... name ILIKE '%captain's%'` |

In the second line, the text ends after `captain`. The rest, `s%'`, makes no sense, and the server reports an *unterminated quoted string*. An honest customer has just found a hole.

An error like that is a signal: **my input is read as SQL**. If a stranger can break the statement, he can also build it further.

## What an attacker does with it
Three things from the SQL that you know are enough:

| Piece | Effect |
|---|---|
| `'` | ends the text. What follows is SQL |
| `OR 1=1` | a condition that is always true, so every row fits |
| `--` | starts a comment. The rest of the original statement is ignored |

**More rows.** With `' OR 1=1 --`, the condition becomes: name fits, **or** 1 is 1. `AND` binds more strongly than `OR`, as you know, so the rule `hidden = false` has no effect any more.

**Signing in without a password.** The name `shopadmin' --` turns the check of the password into a comment:
```sql
SELECT login, role FROM accounts WHERE login = 'shopadmin' --' AND pass_hash = '...'
```

**Other tables.** `UNION` puts the rows of a second query under the first one. Both need the same number of columns, with types that fit.

Whatever the program may do in the database, the attacker may do now. That is why the rights of the shop matter so much.

**A number is no better.** `WHERE id = {number}` has no quote to break out of, so the attacker does not even need one: `4 OR 1=1`.

## How it looks in the log
With `log_statement = all`, the complete statements stand in the server log. Signs of an attack:
- syntax errors from a program that never made any before
- `OR 1=1`, `UNION SELECT`, `--` in the middle of a statement
- questions about `information_schema` or `pg_catalog` from a shop

## The cure: parameters
Send the statement and the values **separately**:
```python
sql = "SELECT name FROM ships WHERE kind = %s AND name ILIKE %s"
return db.execute(sql, (kind, "%" + name + "%"))
```
- `%s` is a **placeholder**. It stands alone, without quotes around it.
- The values come as the second argument of `execute`, in brackets, with commas. A single value needs a comma as well: `(number,)`.
- The signs `%` for `ILIKE` belong to the **value**, not to the statement.

The database first reads the statement with its gaps, `... WHERE kind = $1`, and understands what it has to do. Only then do the values arrive. They fill the gaps and can never become a command, whatever is in them. `captain's` works, and `' OR 1=1 --` is only a strange name that no product has.

This is called a **parameterised query**, or prepared statement. Every language has it. In psql you can see it with bare hands:
```sql
PREPARE by_kind(text) AS SELECT name FROM ships WHERE kind = $1;
EXECUTE by_kind('ferry');
```

In Python code, watch out for the small difference:

| Dangerous | Safe |
|---|---|
| `"... = '%s'" % (name,)` | `execute("... = %s", (name,))` |
| `f"... = {number}"` | `execute("... = %s", (number,))` |
| `"... = '" + name + "'"` | `execute("... = %s", (name,))` |

## What does not cure it
- **Lists of bad words.** Attackers know a hundred ways to write the same thing, and Mr. O'Hara cannot order any more.
- **Doubling the quotes by hand.** It works for texts, not for numbers, and one day somebody forgets it.
- **Hiding the error messages.** Good, but the hole stays. The attacker asks yes or no questions instead. This is called **blind** injection.
- **A web application firewall.** It stops the simple attempts. Take it as an extra, not as a cure.

Names of tables and columns cannot be parameters. If the visitor may choose the sorting, compare the wish with a fixed list.

## The second net
Everybody makes mistakes. So plan for the day when one query was forgotten:
- The shop has a role of its own, with the few rights that it needs. A shop that only reads must not be able to `UPDATE` or `DELETE`.
- Passwords are stored only as slow hashes, so that a stolen table is not yet a stolen password.
- The log shows it, and somebody looks at the log.

## Walkthrough
1. Type `mug` in the shop and press Search.
2. Search for `captain's`, and read the answer of the database.
3. `' OR 1=1 --`
4. Sign in with the name `shopadmin' --` and any password.
5. `zz' UNION SELECT email, 0 FROM accounts --`
6. Search the log for `accounts`.
7. `PREPARE`, then `EXECUTE`. Double the quote there, because now you write SQL yourself.
8. The tab **Code** shows the file. Change it and press Save.
9. The same for `product`, with a comma after the single value.
10. The same for `login`, with two values.
11. The trick with `--` again.
12. `REVOKE`, or first take all and then give `SELECT`.

The shop understands a small part of Python: functions, variables, `if`, strings, and `db.execute`. That is enough for this file.

## Further reading
- [OWASP: SQL injection prevention](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [CWE-89: SQL injection](https://cwe.mitre.org/data/definitions/89.html)
- [psycopg: passing parameters to queries](https://www.psycopg.org/psycopg3/docs/basic/params.html)
- [PREPARE in PostgreSQL](https://www.postgresql.org/docs/16/sql-prepare.html)
