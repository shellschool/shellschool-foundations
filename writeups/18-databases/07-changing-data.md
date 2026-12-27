# Changing data safely

Add, change and remove rows without fear. Build the habits that save you on the day when the WHERE is missing, and import a file that somebody else made.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/07-changing-data) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Add

### 1. Add a customer: name `Harbour Lab Cafe`, city `Hamburg`, country `Germany`, customer since `2026-11-18`

`INSERT INTO` names the table and the columns, `VALUES` gives the values in the same order. What you leave out gets its default. The `id` comes from a counter, so never type it yourself.

```
psql harbour
INSERT INTO customers (name, city, country, since) VALUES ('Harbour Lab Cafe', 'Hamburg', 'Germany', '2026-11-18');
```

### 2. Add two ports with one statement: `PLGDN`, Gdansk, Poland and `FIHEL`, Helsinki, Finland

One `INSERT` can bring many rows, each in its own brackets. They arrive together or not at all, and the server has less work. If one of them breaks a rule, none is added.

```
INSERT INTO ports (code, name, country) VALUES ('PLGDN', 'Gdansk', 'Poland'), ('FIHEL', 'Helsinki', 'Finland');
```

### 3. Add the ship `Puffin`, a `ferry` with a capacity of 4100, and let the same statement tell you the new `id`

A program that adds a row often needs its number right away. Asking for the largest id is wrong, because somebody else may have added a row in the meantime. `RETURNING` gives you the number of **your** row.

```
INSERT INTO ships (name, kind, capacity) VALUES ('Puffin', 'ferry', 4100) RETURNING id;
```

## Change

### 4. `Porto Cork` has a new address: set its email to `rolha@portocork.example`, and nobody else's

Look first, then change. A `SELECT` with the same condition shows you what will be hit. The best condition for one row is its primary key, because it can never fit two rows.

```
SELECT id, name, email FROM customers WHERE name = 'Porto Cork';
UPDATE customers SET email = 'rolha@portocork.example' WHERE id = 5;
```

### 5. Raise the credit limit of the customers in Germany by 10 percent

The new value may use the old one. This statement is not repeatable: run it twice, and it is 21 percent. So read the answer of the server before you press the arrow key and Enter again.

```
UPDATE customers SET credit_limit = credit_limit * 1.1 WHERE country = 'Germany';
```

### 6. Make the famous mistake on purpose: inside a transaction, set `active = false` without a WHERE. Look at the damage, then undo it

Between `BEGIN` and `COMMIT`, only you see your changes. That gives you time to be shocked, and to take it all back. Try it now while it is a game, so that your fingers know it on the day when it is not.

```
BEGIN;
UPDATE customers SET active = false;
SELECT count(*) FROM customers WHERE active;
ROLLBACK;
```

### 7. Put all shipments with the status `booked` on the ship with the id 9, and set them to `loading`, in one statement

Several columns can change in one go, with commas between them. The condition is checked against the **old** values. So it does not matter that you change the same column that you search for.

```
UPDATE shipments SET ship_id = 9, status = 'loading' WHERE status = 'booked';
```

## Remove

### 8. Delete the row of `Test Customer`

Look, note the `id`, delete by the `id`. Test data in a real system is more than untidy. A test account often has a weak password and nobody who watches it.

```
SELECT id, name FROM customers WHERE name LIKE 'Test%';
DELETE FROM customers WHERE id = 19;
```

### 9. Try to delete the customer with the id 4. Which table protects the row?

Customer 4 has shipments. If the row disappeared, their `customer_id` would point to nothing. The foreign key does not allow that. It is a seat belt that somebody put in when the table was made.

- Try it. It is safe, because the server will refuse.
- `DELETE FROM customers WHERE id = 4;`, then read the line `DETAIL`.

**Answer:** `shipments`

### 10. The fuel price in `DEHAM` is 612.50 since `2026-11-18`. Send an INSERT that updates the row when the port is already in the table

Is the port in the table or not? With `ON CONFLICT` you do not have to know. The server tries to insert, and when the key is taken, it updates instead. Both happen in one step, so no other program can get in between.

```
INSERT INTO fuel_prices (port, eur, noted_on) VALUES ('DEHAM', 612.50, '2026-11-18')
ON CONFLICT (port) DO UPDATE SET eur = excluded.eur, noted_on = excluded.noted_on;
```

## A file from outside

### 11. Import `new_customers.csv` with `\copy`. It fails. Which line of the file is broken?

`\copy` reads a file from your computer and sends it to the table. One bad value stops everything, and no row is added. The line `CONTEXT` tells you exactly where. The first line of the file, with the names, counts too.

- `\copy customers (...) FROM 'new_customers.csv' CSV HEADER`. The columns must be in the order of the file.
- The columns are `name, city, country, email, since`. Read the last line of the error.

**Answer:** `4`

### 12. Correct the date to `2026-11-13` in the file, and import all 4 customers

November has 30 days, so somebody typed that date by hand. Ask before you guess, in real life. Here the right day is the 13th. Correct the file and run the same import again. Nothing was added before, so there will be no duplicates.

```
\! sed -i 's/31.11.2026/2026-11-13/' new_customers.csv
\copy customers (name, city, country, email, since) FROM 'new_customers.csv' CSV HEADER
```
