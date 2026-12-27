# Counting, sums and groups

Turn thousands of rows into a few numbers. Count, add up and average, for the whole table and for each group, and learn where such numbers quietly lie.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/05-aggregates) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The whole table

### 1. Show the lowest and the highest `price` of all shipments in one row

An aggregate function reads all rows and returns one value. You can have several of them in one query, and you still get one row. `min` and `max` are the quickest check for nonsense: a price of zero or of a million stands out at once.

```
psql harbour
SELECT min(price), max(price) FROM shipments;
```

### 2. How many kilograms were `delivered` in total?

`sum` adds up a column. The condition in `WHERE` runs first, so only the delivered shipments reach the sum. If no row fits, the answer is not 0 but NULL, an empty place.

- The function is `sum`, the column is `weight_kg`.
- Add a condition: `status = 'delivered'`.

**Answer:** `837200`

### 3. Show the average price of a shipment, rounded to 2 places

The average is the sum divided by the number of rows that have a value. The result is long, so round it. Keep in mind that an average can be a value that no single shipment has.

```
SELECT round(avg(price), 2) FROM shipments;
```

## Heaps

### 4. Show each `status` with its number of shipments

`GROUP BY` sorts the rows into heaps with the same value and calculates once per heap. The column of the heap also stands in the `SELECT` list, so that you know which number belongs to what.

```
SELECT status, count(*) FROM shipments GROUP BY status;
```

### 5. Run `SELECT cargo, origin, count(*) FROM shipments GROUP BY cargo;`. Which column does the server complain about?

All tea is in one heap, but the tea comes from many ports. Which one should be shown? The server refuses to choose. The message is long, but it names the column, and it tells you the two ways out.

- Type the statement exactly like that, and read the first line of the answer.
- The name stands in double quotes, right after the word column.

**Answer:** `origin`

### 6. Show the 5 customers with the highest total `price`: name and total, the best first

Join first, then make the heaps. Now there is one heap per customer, and the total can be sorted like any other column. Group by the id as well, because two customers could have the same name.

```
SELECT c.name, sum(s.price) AS total FROM shipments s JOIN customers c ON c.id = s.customer_id
GROUP BY c.id, c.name ORDER BY total DESC LIMIT 5;
```

### 7. Show how many shipments were booked in each month of 2026

You can group by something calculated. Turn each date into its month, and all days of that month fall into one heap. This is how every chart with a time axis is made, also the one with logins per hour in a security tool.

```
SELECT to_char(booked_on, 'YYYY-MM') AS month, count(*) FROM shipments GROUP BY 1 ORDER BY 1;
```

## Choose the groups

### 8. Show the kinds of `cargo` with more than 12 shipments, and their number

`HAVING` is a `WHERE` for heaps. It runs after the counting, so it can use `count(*)`. Think of it as the alarm level: show me only those that are above it.

```
SELECT cargo, count(*) FROM shipments GROUP BY cargo HAVING count(*) > 12;
```

### 9. Only shipments heavier than 5000 kg: which `origin` has 10 or more of them? Show the origin and the number

Both filters in one query. First `WHERE` throws the light shipments away, then the rest is grouped, then `HAVING` throws the small heaps away. Say it aloud in that order, and the statement writes itself.

```
SELECT origin, count(*) FROM shipments WHERE weight_kg > 5000 GROUP BY origin HAVING count(*) >= 10;
```

## Honest numbers

### 10. Compare `count(*)` with `count(ship_id)` in `shipments`, then count the **different** ships. How many are in use?

Three counts, three meanings: all rows, rows with a value, different values. The gap between the first two tells you how many are empty. That is worth a look for every column that a report depends on.

- Put all three into one query, with commas between them.
- `count(*)`, `count(ship_id)` and `count(DISTINCT ship_id)`

**Answer:** `8`

### 11. Show every customer with the number of shipments, and a true 0 for those who never sent anything

A list that leaves out the zeros hides exactly the customers that sales should call. `LEFT JOIN` keeps them. But their row exists, so `count(*)` gives them a 1. Count something that is really missing: the id of the shipment.

```
SELECT c.name, count(s.id) FROM customers c LEFT JOIN shipments s ON s.customer_id = c.id GROUP BY c.id, c.name;
```

### 12. For the bank: how much money is in invoices that are not paid and were due before 18 November 2026?

An unpaid invoice has no date in `paid_on`. Late means that the day in `due_on` is over. This is the number that the bank wants to see, so think about each condition twice before you send it.

- The table is `invoices`. Add up `amount` with two conditions.
- Not paid is `paid_on IS NULL`. Late is `due_on < '2026-11-18'`.

**Answer:** `9744.30`
