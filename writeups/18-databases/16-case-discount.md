# Case file: the discount nobody gave

Three invoices became smaller overnight, and a customer appeared that nobody knows. Follow the numbers from the table to the log and to the hole in the web page, repair the data, and close the case.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/16-case-discount) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What was changed?

### 1. Every invoice should have the `price` of its shipment. Show `id`, `amount` and `price` where the two differ

Lily's feeling is not a proof. But the agreed price stands in a second table, and the attacker may not have thought of it. Compare the two for **all** customers, not only for the one that she named.

```
psql harbour
SELECT i.id, i.amount, s.price FROM invoices i JOIN shipments s ON s.id = i.shipment_id WHERE i.amount <> s.price;
```

### 2. One of the four differences is all right. Which invoice? The table `change_log` knows why

Four invoices differ. Before you call that an attack, look for reasons. Companies change prices for good reasons every day. The history says who did it, when and why. An empty reason is a hint as well.

- `SELECT * FROM change_log;`
- One of the recent changes has a reason, and it was made by a person.

**Answer:** `133`

### 3. Which role changed the other three?

Three rows, the same second, no reason. No person changes three invoices within one second. The name in the column `who` is the database role, and this one belongs to a program: the page where customers follow their shipments.

- The column `who` in the same table.
- Look at the rows without a reason.

**Answer:** `webreport`

### 4. How much smaller are these three together?

The history has the old and the new amount, so you can calculate the damage exactly. An exact number is worth a lot in a report. Leave out the discount of Lily, because it is no damage.

- The difference is `old_amount - new_amount`. Add it up for one role.
- `sum(old_amount - new_amount)` with a condition on `who`.

**Answer:** `2448.04`

## How did they do it?

### 5. Find the statement in the server log. The program wanted to run a harmless `SELECT`. On which table?

The server writes down statements that change data. Read the line slowly. First comes what the program wanted to ask. Then a quote and a semicolon end it, and a second statement follows. You have seen this in the lab on injection.

- The log is `/var/log/postgresql/postgresql-16-main.log`. Leave psql, or use a second look with `\!`.
- `grep 'UPDATE invoices SET amount'` in that file. What stands before the first semicolon?

**Answer:** `shipments`

### 6. The web server wrote `/var/log/web/access.log`. From which address came the request at that second?

The database knows only the web server. The web server knows the visitor. The time is the link between the two logs. `%27` in the request is the quote, `%3B` is the semicolon. The visitor had tested the page a few minutes before.

- Search in `/var/log/web/access.log` for the time of the change.
- `grep '23:47:12' /var/log/web/access.log`. The address stands at the start of the line.

**Answer:** `203.0.113.142`

### 7. Five minutes later, they added a customer. What is the name?

Whoever is inside once often leaves something behind. A customer with a high credit limit could order for weeks. The date in `since` is false: it says 2024, so that the row looks old. But the `id` counts up, and it gives the lie away.

- Look at the next lines of the server log, or at the newest `id` in `customers`.
- `grep 'INSERT INTO customers'` in the server log.

**Answer:** `Nordlicht Handel`

## Close it

### 8. The tracking page only has to read `shipments`. Give the role `webreport` exactly this right, and take away all others

First close the way in, or everything that you repair can be changed again tonight. The page has rights on every table. It needs one. You own the tables, so you can do this without the superuser.

```
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM webreport;
GRANT SELECT ON shipments TO webreport;
```

### 9. Test it: become `webreport`, and try to change an invoice. The server must refuse

Do what the attacker did, with the same role. Only when the server says no, the door is closed. To become another role you need the superuser, so do this one step as `postgres`, and leave again.

```
\q
sudo -u postgres psql harbour
SET ROLE webreport;
UPDATE invoices SET amount = 1 WHERE id = 129;
\q
```

### 10. Give the three invoices their right `amount` back. The invoice with the agreed discount stays as it is

The right amounts stand in the history. An `UPDATE` with `FROM` takes them from there, and the condition on `who` leaves Lily's discount alone. Work in a transaction, and read the number: it must be 3.

```
psql harbour
BEGIN;
UPDATE invoices i SET amount = l.old_amount FROM change_log l WHERE l.invoice_id = i.id AND l.who = 'webreport';
COMMIT;
```

### 11. The false customer is evidence. Do not delete it: set its credit limit to 0 and switch it off

It is tempting to delete the false customer. But the row is a trace, with an address in it that can be followed. Make it harmless and leave it there. Write into the report that it exists.

```
UPDATE customers SET credit_limit = 0, active = false WHERE name = 'Nordlicht Handel';
```

### 12. Save the repaired database as `case.dump` in the custom format. Only you may read the file

This is the state that you can prove: repaired, checked, with the evidence in it. If something happens tonight, you do not have to begin again. The file contains everything, so nobody else may read it.

```
\q
pg_dump -Fc -f case.dump harbour
chmod 600 case.dump
```

### 13. Open the **report** and answer its questions

Mary does not want to read logs. She wants to know what happened, how bad it is, and whether it can happen again. You have proved every answer. The last question is about what you could not do from here.

- 3, 2448.04, webreport, 23:47, 203.0.113.142, SQL injection in the tracking page, its role had rights on every table, repair the code of the page with parameters.
