# Sorting and shaping results

Turn raw rows into an answer. Sort them, take the top ones, remove duplicates, calculate new columns, and hand the result over as a file.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/03-sorting) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## In order

### 1. Show `name` and `built` of all ships, the oldest first

A table has no order of its own. If the order matters, you must ask for it with `ORDER BY` and a column. The smallest value comes first, and for a year that is the oldest.

```
psql harbour
SELECT name, built FROM ships ORDER BY built;
```

### 2. Show `ref` and `price` of the 3 most expensive shipments, the highest price first

Sort downwards and stop after a few rows: that is every top list in the world. The largest files, the accounts with most failed logins, the biggest transfers. `LIMIT` always works after the sort.

```
SELECT ref, price FROM shipments ORDER BY price DESC LIMIT 3;
```

### 3. Show `team` and `last_name` of the staff, sorted by team, and by last name inside each team

With two columns after `ORDER BY`, the second one breaks a tie in the first one. All people of one team stand together, and inside the team they are in the order of the alphabet.

```
SELECT team, last_name FROM staff ORDER BY team, last_name;
```

### 4. Show `ref` and `delivered_on` of the 5 latest deliveries, the newest first

PostgreSQL treats a missing value as the largest one. Sorted downwards, the shipments that never arrived stand on top. That surprises everybody once. Filter them out, or send them to the end with `NULLS LAST`.

```
SELECT ref, delivered_on FROM shipments ORDER BY delivered_on DESC NULLS LAST LIMIT 5;
```

### 5. Show `id` and `name` of customers 6 to 10, the second page of a list with 5 on each page, sorted by `id`

`OFFSET` jumps over rows before `LIMIT` starts to count. That is how a web page shows page 2. It only works together with a sort, or else the pages could overlap.

```
SELECT id, name FROM customers ORDER BY id LIMIT 5 OFFSET 5;
```

## New from old

### 6. How many different kinds of `cargo` do the shipments carry?

`DISTINCT` keeps each value once. Inside `count( )` it counts how many different values there are. It is the quickest way to learn what a column can contain, and to find a value that should not be there.

- `count(*)` counts rows. You want to count different values.
- Put `DISTINCT` and the column between the brackets.

**Answer:** `15`

### 7. Which shipment costs the most per kilogram? Divide `price` by `weight_kg`

You can calculate with columns, and you can sort by the result, even if you do not show it. `price` is a `numeric` with cents, so the division keeps its places. Two whole numbers would lose them.

- Sort by the result of a division.
- `ORDER BY price / weight_kg DESC LIMIT 1`

**Answer:** `HB-26-0056`

### 8. Show the full name of the staff as one column called `name`, first name first, with a space between

Two bars join texts. The space between the names is a text of its own, in quotes. With `AS` you give the new column a name. Programs that read your result look for that name.

```
SELECT first_name || ' ' || last_name AS name FROM staff;
```

### 9. Show the email addresses as a column `email`: the first name in small letters, then `@harbourline.lab`

A function takes a value and returns a new one. `lower` makes small letters. Functions and `||` can be mixed as you like. Look at the result: a column that is built the same way for everybody is also easy to guess for a stranger.

```
SELECT lower(first_name) || '@harbourline.lab' AS email FROM staff;
```

## For people

### 10. Show the `first_name` of everybody who was hired more than 10 years ago. Calculate with today's date

Never write today's date into a query that somebody will run again. `current_date` is always right. An `interval` is a length of time, and you can take it away from a date.

```
SELECT first_name FROM staff WHERE hired < current_date - interval '10 years';
```

### 11. Show the `name` of each ship and a column `size`: `large` from a capacity of 15000 on, otherwise `small`

`CASE` chooses a value for each row. The first condition that is true wins, and `ELSE` takes the rest. Close it with `END`, then give the column its name.

```
SELECT name, CASE WHEN capacity >= 15000 THEN 'large' ELSE 'small' END AS size FROM ships;
```

### 12. Save `name` and `email` of all customers in the file `customers.csv` in your home folder, with a line of column names

`\copy` runs a query and writes the rows into a file on your computer. `CSV` is the form with commas, `HEADER` adds the names of the columns. From this moment on, nobody but you protects that list of addresses.

```
\copy (SELECT name, email FROM customers) TO 'customers.csv' CSV HEADER
```
