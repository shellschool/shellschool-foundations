# Questions inside questions

Use the answer of one query in the next one. Compare two lists to find people who should no longer have a badge, rank rows, and climb a tree of managers.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/06-subqueries) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A query in brackets

### 1. Show the `name` of the ships whose `capacity` is above the average, in one statement

`WHERE` sees one row at a time, so it cannot know an average. A **subquery** in brackets works it out first, and gives back one number. The rest of the statement uses it as if you had typed the number yourself.

```
psql harbour
SELECT name FROM ships WHERE capacity > (SELECT avg(capacity) FROM ships);
```

### 2. Show the `name` of the customers who have ever sent `tea`, each one once

A subquery with one column works as a list for `IN`. Each customer is checked once, so nobody appears twice. A join would show a customer again for every shipment of tea.

```
SELECT name FROM customers WHERE id IN (SELECT customer_id FROM shipments WHERE cargo = 'tea');
```

### 3. The Merlin has never carried anything. How many rows does `SELECT name FROM ships WHERE id NOT IN (SELECT ship_id FROM shipments);` find?

Some shipments have no ship, so the inner list contains NULL. Is 9 in a list with an unknown value? Nobody can say no. So the answer is unknown for every ship, and nothing comes back. There is no warning.

- Type the statement as it is, and look at the last line of the answer.
- The last line says how many rows were found.

**Answer:** `0`

### 4. Write it so that it works: show the `name` of the ships without any shipment

`NOT EXISTS` asks a question with a clear yes or no: is there a shipment with this ship? NULL cannot confuse it. Make it a habit for every "is not there". Your report on forgotten accounts depends on it.

```
SELECT name FROM ships x WHERE NOT EXISTS (SELECT 1 FROM shipments s WHERE s.ship_id = x.id);
```

## Two lists

### 5. Who has an active badge, but is not in the staff table? Show the names

`EXCEPT` takes the first list and removes everything that is also in the second. The names must look the same on both sides, so join first and last name of the staff to one text. What is left is a list of people who can open a door and should not.

```
SELECT holder FROM badges WHERE active EXCEPT SELECT first_name || ' ' || last_name FROM staff;
```

### 6. Now the other way round: who works here, but has no badge at all?

Always look in both directions. Somebody who works here without a badge has to come in somehow, perhaps right behind a colleague. That is called tailgating, and it is how strangers get in as well.

- Swap the two queries.
- The staff comes first now, then `EXCEPT`, then the holders.

**Answer:** `Nell Quinn`

### 7. Make one list from two tables: the name of every ship and of every customer, 28 rows

`UNION ALL` puts one result under the other. `UNION` does the same, but it removes rows that are there twice, which costs time and sometimes hides something. If you want all rows, say `ALL`.

```
SELECT name FROM ships UNION ALL SELECT name FROM customers;
```

## Step by step

### 8. Use `WITH` to add up the `price` per customer first. Then show the name and the total of those above 14000

`WITH` gives the first step a name. The main query reads it like a table. You can run the inner part alone to check it, and the whole thing reads from top to bottom, like a recipe.

```
WITH t AS (SELECT customer_id, sum(price) AS total FROM shipments GROUP BY customer_id)
SELECT c.name, t.total FROM t JOIN customers c ON c.id = t.customer_id WHERE t.total > 14000;
```

### 9. Show `first_name`, `team` and the rank by `salary` inside the team, the best paid with 1

A window function gives every row a number that depends on its neighbours. `PARTITION BY` starts again for each team, `ORDER BY` says what counts as first. No row disappears, unlike with `GROUP BY`.

```
SELECT first_name, team, rank() OVER (PARTITION BY team ORDER BY salary DESC) FROM staff;
```

### 10. Show only the `first_name` and the `team` of the best paid person of each team

The rank does not exist yet when `WHERE` runs. So put the query with the rank into brackets, or into a `WITH`, and filter from outside. "The newest entry of each group" is solved the same way, and it is asked all the time.

```
SELECT first_name, team FROM (SELECT first_name, team, rank() OVER (PARTITION BY team ORDER BY salary DESC) AS r FROM staff) x WHERE r = 1;
```

### 11. Add up the `price` of the shipments in the order of their `id`. With which `ref` does the running total pass 100000?

`sum` with `OVER (ORDER BY id)` adds up from the first row to the present one. That is a running total. Filter it from outside, and take the first row that is above the limit.

- `sum(price) OVER (ORDER BY id)` is the running total. Give it a name.
- Put it into brackets, keep the rows with a total above 100000, and take the first one.

**Answer:** `HB-26-0095`

### 12. Show the `first_name` of everybody who works under Tyler (id 5), directly or further down

You do not know how deep the tree is, so a fixed number of joins does not help. A recursive query starts with the people right below Tyler, and then looks for the people below those, until a round finds nobody.

```
WITH RECURSIVE below AS (SELECT id, first_name FROM staff WHERE manager_id = 5
UNION SELECT s.id, s.first_name FROM staff s JOIN below b ON s.manager_id = b.id)
SELECT first_name FROM below;
```
