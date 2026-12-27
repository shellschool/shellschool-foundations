# Add
## ins > Adding rows
`INSERT INTO` names the table and the columns, `VALUES` gives the values in the same order. What you leave out gets its default. The `id` comes from a counter, so never type it yourself.
? First the list of columns in brackets, then the values in the same order.
? The columns are `name, city, country, since`. All four values are in single quotes.
? `INSERT INTO customers (name, city, country, since) VALUES ('Harbour Lab Cafe', 'Hamburg', 'Germany', '2026-11-18');`
! psql harbour
! INSERT INTO customers (name, city, country, since) VALUES ('Harbour Lab Cafe', 'Hamburg', 'Germany', '2026-11-18');
~ cmd /insert into customers\s+values/i: Without a list of columns the first value goes into `id`. Name the four columns.
~ if failedLike(/null value in column "since"/): The column `since` must have a value. Add it to both lists.
~ if sql(SELECT count(*) > 1 FROM customers WHERE name = 'Harbour Lab Cafe'): The cafe is there twice now. Delete one of the two by its `id`.
## multi > Adding rows
One `INSERT` can bring many rows, each in its own brackets. They arrive together or not at all, and the server has less work. If one of them breaks a rule, none is added.
? After the first pair of brackets comes a comma, and then the next pair.
? `VALUES ('PLGDN', 'Gdansk', 'Poland'), ('FIHEL', ...)`
? `INSERT INTO ports (code, name, country) VALUES ('PLGDN', 'Gdansk', 'Poland'), ('FIHEL', 'Helsinki', 'Finland');`
! INSERT INTO ports (code, name, country) VALUES ('PLGDN', 'Gdansk', 'Poland'), ('FIHEL', 'Helsinki', 'Finland');
~ if failedLike(/ports_pkey/): One of the two is in the table already. Delete it first, then add both with one statement.
~ cmd /insert into ports.*'PLGDN'[^)]*\)\s*;/i: That adds one. The task wants both in a single statement.
## ret > Adding rows
A program that adds a row often needs its number right away. Asking for the largest id is wrong, because somebody else may have added a row in the meantime. `RETURNING` gives you the number of **your** row.
? A normal `INSERT`, with one more word and a column at the end.
? The columns are `name, kind, capacity`. The end is `RETURNING id`.
? `INSERT INTO ships (name, kind, capacity) VALUES ('Puffin', 'ferry', 4100) RETURNING id;`
! INSERT INTO ships (name, kind, capacity) VALUES ('Puffin', 'ferry', 4100) RETURNING id;
~ if failedLike(/ships_name_key/): The Puffin is in the table already. Delete it, then add it again with `RETURNING id`.
~ cmd /insert into ships(?!.*returning)/i: The ship is added, but you do not see its number. Delete it and try again with `RETURNING id` at the end.
# Change
## upd > Changing and removing
Look first, then change. A `SELECT` with the same condition shows you what will be hit. The best condition for one row is its primary key, because it can never fit two rows.
? Find the row of Porto Cork first and note its `id`.
? `UPDATE customers SET email = '...' WHERE id = 5;`
? `UPDATE customers SET email = 'rolha@portocork.example' WHERE id = 5;`
! SELECT id, name, email FROM customers WHERE name = 'Porto Cork';
! UPDATE customers SET email = 'rolha@portocork.example' WHERE id = 5;
~ cmd /update customers set email\s*=\s*'[^']*'\s*;/i: Without a `WHERE`, **every** customer has this address now. Press Reset at the top of the lab to start over with fresh data.
~ cmd /^\s*update[^;]*"rolha/i: The address is a text, so it needs single quotes.
~ cmd /set email\s+=?\s*rolha/i: Put the address into single quotes.
## calc > Changing and removing
The new value may use the old one. This statement is not repeatable: run it twice, and it is 21 percent. So read the answer of the server before you press the arrow key and Enter again.
? Ten percent more is the old value times 1.1.
? `SET credit_limit = credit_limit * 1.1`, with a condition on the country.
? `UPDATE customers SET credit_limit = credit_limit * 1.1 WHERE country = 'Germany';`
! UPDATE customers SET credit_limit = credit_limit * 1.1 WHERE country = 'Germany';
~ if sql(SELECT credit_limit > 16500 FROM customers WHERE id = 3): The limit is too high now. Did it run twice? Hansa Glass must have 16500. You can divide by 1.1, or set the two values by hand.
~ if sql(SELECT credit_limit > 45000 FROM customers WHERE id = 2): Customers outside Germany were changed too. Divide the others by 1.1 again, with `WHERE country <> 'Germany'`.
~ cmd /\*\s*0\.1/: Times 0.1 is a tenth. Ten percent more is times 1.1.
## oops > The habit that saves you
Between `BEGIN` and `COMMIT`, only you see your changes. That gives you time to be shocked, and to take it all back. Try it now while it is a game, so that your fingers know it on the day when it is not.
? Three steps: open a transaction, make the mistake, take it back.
? `BEGIN;`, then `UPDATE customers SET active = false;`. Count the active customers. Then one word brings them back.
? `BEGIN;` then `UPDATE customers SET active = false;` then `SELECT count(*) FROM customers WHERE active;` then `ROLLBACK;`
! BEGIN;
! UPDATE customers SET active = false;
! SELECT count(*) FROM customers WHERE active;
! ROLLBACK;
~ if sql(SELECT count(*) = 0 FROM customers WHERE active): All customers are switched off for good, because there was no transaction, or it ended with `COMMIT`. Press Reset at the top of the lab, and start with `BEGIN;`.
~ if ranLike(/^\s*update\s+customers\s+set\s+active/i): You see the damage. Nobody else does, until you say `COMMIT`. Type `ROLLBACK;` now.
~ if ranLike(/^\s*begin/i): The star in the prompt says that a transaction is open. Now make the mistake: `UPDATE customers SET active = false;`
## from > Changing and removing
Several columns can change in one go, with commas between them. The condition is checked against the **old** values. So it does not matter that you change the same column that you search for.
? Two columns behind `SET`, and one condition.
? `SET ship_id = 9, status = 'loading'`
? `UPDATE shipments SET ship_id = 9, status = 'loading' WHERE status = 'booked';`
! UPDATE shipments SET ship_id = 9, status = 'loading' WHERE status = 'booked';
~ cmd /set ship_id\s*=\s*9\s+and\s+status/i: Between two changes stands a comma, not `AND`. With `AND` the server reads one long comparison.
~ if sql(SELECT count(*) > 100 FROM shipments WHERE status = 'loading'): All shipments are loading now. The condition was missing. Press Reset at the top of the lab to start over.
~ cmd /update shipments set status = 'loading' where status = 'booked'/i: Now the shipments are no longer `booked`, so you cannot find them that way. Look for `ship_id IS NULL AND status = 'loading'`, and mind HB-26-0147, which was there before.
# Remove
## del > Changing and removing
Look, note the `id`, delete by the `id`. Test data in a real system is more than untidy. A test account often has a weak password and nobody who watches it.
? Find the `id` with a `SELECT` first.
? `DELETE FROM customers WHERE id = 19;`
? `SELECT id, name FROM customers WHERE name LIKE 'Test%';`, then `DELETE FROM customers WHERE id = 19;`
! SELECT id, name FROM customers WHERE name LIKE 'Test%';
! DELETE FROM customers WHERE id = 19;
~ cmd /delete \* from/i: `DELETE` removes whole rows, so there is no star: `DELETE FROM customers WHERE ...`.
~ cmd /delete from customers\s*;/i: That means everybody. It fails here only because other tables need the rows. Add a `WHERE`.
## fk > Changing and removing
Customer 4 has shipments. If the row disappeared, their `customer_id` would point to nothing. The foreign key does not allow that. It is a seat belt that somebody put in when the table was made.
? Try it. It is safe, because the server will refuse.
? `DELETE FROM customers WHERE id = 4;`, then read the line `DETAIL`.
? The key is still referenced from table **shipments**.
! DELETE FROM customers WHERE id = 4;
~ ans customers: That is the table in which you want to delete. Which one still needs the row? Read the line `DETAIL`.
~ ans shipments_customer_id_fkey: That is the name of the rule. The table is `shipments`.
## ups > Insert or update
Is the port in the table or not? With `ON CONFLICT` you do not have to know. The server tries to insert, and when the key is taken, it updates instead. Both happen in one step, so no other program can get in between.
? Write a normal `INSERT` first. It fails, because `DEHAM` is there. What should happen then?
? `ON CONFLICT (port) DO UPDATE SET eur = excluded.eur, noted_on = excluded.noted_on`
? `INSERT INTO fuel_prices (port, eur, noted_on) VALUES ('DEHAM', 612.50, '2026-11-18') ON CONFLICT (port) DO UPDATE SET eur = excluded.eur, noted_on = excluded.noted_on;`
! INSERT INTO fuel_prices (port, eur, noted_on) VALUES ('DEHAM', 612.50, '2026-11-18')
! ON CONFLICT (port) DO UPDATE SET eur = excluded.eur, noted_on = excluded.noted_on;
~ cmd /^update fuel_prices/i: That gives the right price. Now do it with an `INSERT` that also works for a port that is not in the table yet.
~ cmd /do nothing/i: `DO NOTHING` keeps the old price. You need `DO UPDATE SET ...`.
~ if ranLike(/on\s+conflict/i): The statement ran. Check the row of DEHAM: is the date changed as well?
# A file from outside
## bad > Importing a file
`\copy` reads a file from your computer and sends it to the table. One bad value stops everything, and no row is added. The line `CONTEXT` tells you exactly where. The first line of the file, with the names, counts too.
? `\copy customers (...) FROM 'new_customers.csv' CSV HEADER`. The columns must be in the order of the file.
? The columns are `name, city, country, email, since`. Read the last line of the error.
? `\copy customers (name, city, country, email, since) FROM 'new_customers.csv' CSV HEADER` fails in line **4**.
! \copy customers (name, city, country, email, since) FROM 'new_customers.csv' CSV HEADER
~ ans 3: The line with the names counts as line 1. Look at the number in the line `CONTEXT`.
~ ans 5: The server stopped before that line. Look at the number in the line `CONTEXT`.
~ if failedLike(/invalid input syntax for type integer/): The values went into the wrong columns. Name the five columns in brackets after `customers`.
## imp > Importing a file
November has 30 days, so somebody typed that date by hand. Ask before you guess, in real life. Here the right day is the 13th. Correct the file and run the same import again. Nothing was added before, so there will be no duplicates.
? The file can be changed with the editor on the desktop, with `nano`, or with `sed`. Inside psql, `\!` runs one command of the shell.
? `\! sed -i 's/31.11.2026/2026-11-13/' new_customers.csv` corrects the date.
? Correct the date in the file, then run the `\copy` of before again.
! \! sed -i 's/31.11.2026/2026-11-13/' new_customers.csv
! \copy customers (name, city, country, email, since) FROM 'new_customers.csv' CSV HEADER
~ if has(/home/learner/new_customers.csv, /2026-11-13/): The file is fine now. Run the `\copy` again.
~ if sql(SELECT count(*) > 4 FROM customers WHERE since BETWEEN '2026-11-10' AND '2026-11-16'): Some of them are there twice now. Look for the extra rows and delete them by `id`.
