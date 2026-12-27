# Case file: the discount nobody gave

Everything from this module comes together in one case. There is no new syntax. The skill is new: to go from "something is wrong with the numbers" to a proven story, step by step, without breaking anything on the way.

## What you'll learn
- How to find changed data without knowing what was changed
- How to follow a change through two different logs
- How to repair without undoing correct work
- What belongs into a short report

## Start with the data
You do not know what was changed. So look for places where **the same fact exists twice**. The amount of an invoice is the price of its shipment. If the two differ, somebody has touched one of them.

```sql
SELECT ...
FROM invoices i JOIN shipments s ON s.id = i.shipment_id
WHERE i.amount <> s.price;
```
Other pairs that people compare: the stock on paper and in the store, the staff list and the list of accounts, yesterday's backup and today's table.

A difference is not yet a crime. Look for a **reason** before you call it an attack. The company keeps a history of changes in the table `change_log`: when, who, old value, new value, and a reason.

## Follow the change
| Source | Tells you | Does not tell you |
|---|---|---|
| `change_log` | time, role, old and new amount | how the role was used |
| server log of PostgreSQL | the complete statement | who sat in front of the web page |
| `/var/log/web/access.log` | the address of the visitor, the request | what the database did |

The link between them is the **time**. The database sees only the web server, because that is its client. The web server sees the visitor. Both write the second.

The log of a web server has one line for each request: address, time, request, status, size. In an address, special characters are written with a percent sign and a number: `%27` is a single quote, `%20` is a space, `%3B` is a semicolon.

**How to read the statement.** The page built it from a fixed part and from the text of the visitor, as you have seen in the lab on injection. First comes what the program wanted. Then a quote and a semicolon end it, and a **second statement** begins. At the end, `--` hides the rest. Some ways of talking to a database allow several statements at once, and then this works. With parameters, it does not.

## Stop, then repair
The order counts:
1. **Close the way in.** If you repair first, the attacker does it again. The code of the page is not on this server, but its rights are. `REVOKE ALL ... FROM webreport`, then give back the one right that it needs.
2. **Test it.** `SET ROLE` needs the superuser here: `sudo -u postgres psql harbour`.
3. **Repair**, in a transaction, with a look before and after. The right values stand in `change_log` as well as in `shipments`. An `UPDATE` can read them from there:

```sql
UPDATE ships s
SET capacity = l.old_capacity
FROM ship_log l
WHERE l.ship_id = s.id AND l.who = 'somebody';
```
4. **Keep the evidence.** The customer that the attacker added is a trace. Switch it off, do not delete it. Somebody may ask for it, for example the police.
5. **Save** the clean state.

`ALL TABLES IN SCHEMA public` in a `GRANT` or `REVOKE` means every table that is there now. Convenient, and the reason why the page had far too many rights.

## The report
Short, and only facts that you can prove:
- What happened, and when?
- What is the damage?
- How was it possible?
- What have we done, and what is still to do?

## Walkthrough
1. Join `invoices` with `shipments`, and look for differences.
2. `SELECT * FROM change_log;`
3. The same table, column `who`.
4. `sum(old_amount - new_amount)`
5. `grep 'UPDATE invoices' /var/log/postgresql/postgresql-16-main.log`
6. `grep '23:47:12' /var/log/web/access.log`
7. The next line in the server log, or the customer with the highest `id`.
8. `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM webreport;`, then one `GRANT`.
9. As `postgres`: `SET ROLE webreport;`, then an `UPDATE`.
10. `BEGIN;`, `UPDATE ... FROM change_log ...`, check, `COMMIT;`
11. `UPDATE customers SET credit_limit = 0, active = false WHERE ...`
12. `pg_dump -Fc`, then `chmod 600`
13. Open the report on the desktop.

## Further reading
- [UPDATE with FROM](https://www.postgresql.org/docs/16/sql-update.html)
- [NIST SP 800-61, handling computer security incidents](https://csrc.nist.gov/pubs/sp/800/61/r2/final)
- [MITRE ATT&CK T1565.001: stored data manipulation](https://attack.mitre.org/techniques/T1565/001/)
