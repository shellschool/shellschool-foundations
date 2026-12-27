# What was changed?
## diff > Start with the data
Lena's feeling is not a proof. But the agreed price stands in a second table, and the attacker may not have thought of it. Compare the two for **all** customers, not only for the one that she named.
? Join the two tables, and keep the rows where the numbers are not equal.
? `ON s.id = i.shipment_id`, and the condition is `i.amount <> s.price`.
? `SELECT i.id, i.amount, s.price FROM invoices i JOIN shipments s ON s.id = i.shipment_id WHERE i.amount <> s.price;`
! psql harbour
! SELECT i.id, i.amount, s.price FROM invoices i JOIN shipments s ON s.id = i.shipment_id WHERE i.amount <> s.price;
~ cmd /on\s+i\.id\s*=\s*s\.id/i: Those are two different numbers. The invoice points to its shipment with `shipment_id`.
~ cmd /select \* from invoices i join/i: Good rows. Now show only the three columns `id`, `amount` and `price`.
## ok > Start with the data
Four invoices differ. Before you call that an attack, look for reasons. Companies change prices for good reasons every day. The history says who did it, when and why. An empty reason is a hint as well.
? `SELECT * FROM change_log;`
? One of the recent changes has a reason, and it was made by a person.
? Invoice **133** has the note: damaged goods, 10 percent, agreed.
! SELECT * FROM change_log;
~ ans 58: That change was a correction of a typing mistake in May. Its amount fits the price again, so it is not among the four.
~ ans 140: No reason, and changed in the middle of the night. Which one of the four has a reason?
## who > Follow the change
Three rows, the same second, no reason. No person changes three invoices within one second. The name in the column `who` is the database role, and this one belongs to a program: the page where customers follow their shipments.
? The column `who` in the same table.
? Look at the rows without a reason.
? The role is **webreport**.
~ ans lena: Her changes have reasons, and they happened during the day. Look at the rows at 23:47.
## sum > Follow the change
The history has the old and the new amount, so you can calculate the damage exactly. An exact number is worth a lot in a report. Leave out the discount of Lena, because it is no damage.
? The difference is `old_amount - new_amount`. Add it up for one role.
? `sum(old_amount - new_amount)` with a condition on `who`.
? `SELECT sum(old_amount - new_amount) FROM change_log WHERE who = 'webreport';` shows **2448.04**.
! SELECT sum(old_amount - new_amount) FROM change_log WHERE who = 'webreport';
~ ans 2560.23: That includes the discount that Lena agreed to. Only count the role `webreport`.
~ ans 6120.10: That is the sum of the old amounts. How much is **missing**?
# How did they do it?
## page > Follow the change
The server writes down statements that change data. Read the line slowly. First comes what the program wanted to ask. Then a quote and a semicolon end it, and a second statement follows. You have seen this in the lab on injection.
? The log is `/var/log/postgresql/postgresql-16-main.log`. Leave psql, or use a second look with `\!`.
? `grep 'UPDATE invoices SET amount'` in that file. What stands before the first semicolon?
? The page asked: `SELECT ref, status FROM` **shipments** `WHERE ref = ''`. Everything after that came from the visitor.
! \q
! grep 'UPDATE invoices SET amount' /var/log/postgresql/postgresql-16-main.log
~ ans invoices: That is the table of the second statement, the one that the visitor added. What did the page itself want to read?
## addr > Follow the change
The database knows only the web server. The web server knows the visitor. The time is the link between the two logs. `%27` in the request is the quote, `%3B` is the semicolon. The visitor had tested the page a few minutes before.
? Search in `/var/log/web/access.log` for the time of the change.
? `grep '23:47:12' /var/log/web/access.log`. The address stands at the start of the line.
? The request came from **203.0.113.142**.
! grep '23:47:12' /var/log/web/access.log
~ ans 192.0.2.77: That visitor looked at one shipment three minutes earlier. Search for the exact second.
~ ans 10.20.4.20: That is the web server, seen from the database. You want its visitor.
## ghost > Follow the change
Whoever is inside once often leaves something behind. A customer with a high credit limit could order for weeks. The date in `since` is false: it says 2024, so that the row looks old. But the `id` counts up, and it gives the lie away.
? Look at the next lines of the server log, or at the newest `id` in `customers`.
? `grep 'INSERT INTO customers'` in the server log.
? The customer is called **Nordlicht Handel**.
! grep 'INSERT INTO customers' /var/log/postgresql/postgresql-16-main.log
~ ans Tulip Express: That customer has existed for years. Its invoices were changed. Who was **added**?
~ ans Blue Lagoon Spa: That one is new, but honest. Sort by `id`, not by `since`.
# Close it
## rights > Stop, then repair
First close the way in, or everything that you repair can be changed again tonight. The page has rights on every table. It needs one. You own the tables, so you can do this without the superuser.
? Go back into `psql harbour`. Take all away, then give one right back.
? `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM webreport;`
? `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM webreport;` and then `GRANT SELECT ON shipments TO webreport;`
! REVOKE ALL ON ALL TABLES IN SCHEMA public FROM webreport;
! GRANT SELECT ON shipments TO webreport;
~ if sql(SELECT NOT has_table_privilege('webreport', 'shipments', 'SELECT')): Now the page cannot even show a shipment. Give it `SELECT` on `shipments`.
~ if sql(SELECT count(*) > 1 FROM information_schema.role_table_grants WHERE grantee = 'webreport'): There are still other rights. `\dp` shows them. `REVOKE ALL ON ALL TABLES IN SCHEMA public FROM webreport;`
## test > Stop, then repair
Do what the attacker did, with the same role. Only when the server says no, the door is closed. To become another role you need the superuser, so do this one step as `postgres`, and leave again.
? `sudo -u postgres psql harbour`, then change your role.
? `SET ROLE webreport;`, and then an `UPDATE` of an invoice.
? `SET ROLE webreport;` then `UPDATE invoices SET amount = 1 WHERE id = 129;` The answer must be: permission denied.
! \q
! sudo -u postgres psql harbour
! SET ROLE webreport;
! UPDATE invoices SET amount = 1 WHERE id = 129;
! \q
~ if failedLike(/permission denied to set role/): Your own role may not do that. Leave psql and come back with `sudo -u postgres psql harbour`.
~ if ranLike(/update\s+invoices/i): The update worked, so you were still a superuser, or the right is still there. `SET ROLE webreport;` first. Correct the invoice again in the next step.
## repair > Stop, then repair
The right amounts stand in the history. An `UPDATE` with `FROM` takes them from there, and the condition on `who` leaves Lena's discount alone. Work in a transaction, and read the number: it must be 3.
? The old amounts are in `change_log`. The rows belong together by `invoice_id`.
? `UPDATE invoices i SET amount = l.old_amount FROM change_log l WHERE ...`, with two conditions.
? `BEGIN;` then `UPDATE invoices i SET amount = l.old_amount FROM change_log l WHERE l.invoice_id = i.id AND l.who = 'webreport';` then `COMMIT;`
! psql harbour
! BEGIN;
! UPDATE invoices i SET amount = l.old_amount FROM change_log l WHERE l.invoice_id = i.id AND l.who = 'webreport';
! COMMIT;
~ if sql(SELECT count(*) = 0 FROM invoices i JOIN shipments s ON s.id = i.shipment_id WHERE i.amount <> s.price): Now the discount of Harbour Books is gone, too. Set invoice 133 back to 1009.74.
~ if sql(SELECT count(*) > 100 FROM invoices i JOIN shipments s ON s.id = i.shipment_id WHERE i.amount <> s.price): Far too many rows were changed. A condition was missing. `UPDATE invoices i SET amount = s.price FROM shipments s WHERE s.id = i.shipment_id;` puts all of them right, then set invoice 133 to 1009.74.
~ if ranLike(/^\s*begin/i): Is the change finished? Outside of your transaction, nobody sees it before `COMMIT;`.
## freeze > Stop, then repair
It is tempting to delete the false customer. But the row is a trace, with an address in it that can be followed. Make it harmless and leave it there. Write into the report that it exists.
? One `UPDATE`, two columns.
? `SET credit_limit = 0, active = false`, with a condition for this one customer.
? `UPDATE customers SET credit_limit = 0, active = false WHERE name = 'Nordlicht Handel';`
! UPDATE customers SET credit_limit = 0, active = false WHERE name = 'Nordlicht Handel';
~ if sql(SELECT count(*) = 0 FROM customers WHERE name = 'Nordlicht Handel'): The evidence is gone. Add the row again, with credit limit 0 and `active` false, and be honest about it in the report.
~ if sql(SELECT count(*) = 0 FROM customers WHERE active): Now every customer is switched off. The condition was missing. Set `active = true` for all, and then switch off this one and the two that were off before: Copper & Sons and Tulip Express.
## copy > Stop, then repair
This is the state that you can prove: repaired, checked, with the evidence in it. If something happens tonight, you do not have to begin again. The file contains everything, so nobody else may read it.
? The program from the lab on backups, with the custom format.
? `pg_dump -Fc -f case.dump harbour`, and then the mode of the file.
? `pg_dump -Fc -f case.dump harbour`, then `chmod 600 case.dump`
! \q
! pg_dump -Fc -f case.dump harbour
! chmod 600 case.dump
~ if exists(/home/learner/case.dump): The file is there. Is it in the custom format (`-Fc`), and has it the mode 600?
## rep > The report
Mira does not want to read logs. She wants to know what happened, how bad it is, and whether it can happen again. You have proved every answer. The last question is about what you could not do from here.
? Open the **report** from the desktop. Every answer is something that you have found in this lab.
? Three invoices, the sum from the history, the role, the time in the server log, the address in the web log.
? 3, 2448.04, webreport, 23:47, 203.0.113.142, SQL injection in the tracking page, its role had rights on every table, repair the code of the page with parameters.
