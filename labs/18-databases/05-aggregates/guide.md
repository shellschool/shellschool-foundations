# The whole table
## basic > One number for all rows
An aggregate function reads all rows and returns one value. You can have several of them in one query, and you still get one row. `min` and `max` are the quickest check for nonsense: a price of zero or of a million stands out at once.
? The functions are called `min` and `max`.
? Put the column into the brackets of each one, with a comma between the two.
? `SELECT min(price), max(price) FROM shipments;`
! psql harbour
! SELECT min(price), max(price) FROM shipments;
~ cmd /order by price/i: That works too, but it needs two queries. Try `min(price)` and `max(price)` in one.
## sum > One number for all rows
`sum` adds up a column. The condition in `WHERE` runs first, so only the delivered shipments reach the sum. If no row fits, the answer is not 0 but NULL, an empty place.
? The function is `sum`, the column is `weight_kg`.
? Add a condition: `status = 'delivered'`.
? `SELECT sum(weight_kg) FROM shipments WHERE status = 'delivered';` shows **837200**.
! SELECT sum(weight_kg) FROM shipments WHERE status = 'delivered';
~ ans 131: That is the number of delivered shipments. You need the sum of their weights.
~ cmd /count\s*\(\s*weight_kg/i: `count` counts the rows. `sum` adds the values up.
## avg > One number for all rows
The average is the sum divided by the number of rows that have a value. The result is long, so round it. Keep in mind that an average can be a value that no single shipment has.
? The function is called `avg`.
? Put it into `round( , 2)`.
? `SELECT round(avg(price), 2) FROM shipments;`
! SELECT round(avg(price), 2) FROM shipments;
~ cmd /select avg\(price\) from/i: Right number, too many places. Put `round(..., 2)` around it.
~ cmd /average\(/i: The name is short: `avg`.
# Heaps
## grp > One number for each group
`GROUP BY` sorts the rows into heaps with the same value and calculates once per heap. The column of the heap also stands in the `SELECT` list, so that you know which number belongs to what.
? Two columns come out: the status, and a count.
? After the table comes `GROUP BY status`.
? `SELECT status, count(*) FROM shipments GROUP BY status;`
! SELECT status, count(*) FROM shipments GROUP BY status;
~ cmd /select count\(\*\) from shipments group by status/i: The numbers are right, but nobody can see what they stand for. Add `status` in front.
~ cmd /select distinct status/i: That shows the kinds. Now count them with `GROUP BY`.
## err > One number for each group
All tea is in one heap, but the tea comes from many ports. Which one should be shown? The server refuses to choose. The message is long, but it names the column, and it tells you the two ways out.
? Type the statement exactly like that, and read the first line of the answer.
? The name stands in double quotes, right after the word column.
? The server complains about **origin** (it writes `shipments.origin`).
! SELECT cargo, origin, count(*) FROM shipments GROUP BY cargo;
~ ans cargo: `cargo` stands in the `GROUP BY`, so it is fine. The other column is the problem.
## best > Groups and joins
Join first, then make the heaps. Now there is one heap per customer, and the total can be sorted like any other column. Group by the id as well, because two customers could have the same name.
? Start with the join of shipments and customers, then group by the customer.
? `sum(s.price)`, `GROUP BY c.id, c.name`, then sort by the sum downwards and limit to 5.
? `SELECT c.name, sum(s.price) FROM shipments s JOIN customers c ON c.id = s.customer_id GROUP BY c.id, c.name ORDER BY sum(s.price) DESC LIMIT 5;`
! SELECT c.name, sum(s.price) AS total FROM shipments s JOIN customers c ON c.id = s.customer_id
! GROUP BY c.id, c.name ORDER BY total DESC LIMIT 5;
~ cmd /group by s\.price/i: Then every price is its own heap. Group by the customer.
~ cmd /order by \w+(\([^)]*\))?\s+limit/i: That shows the smallest ones. Add `DESC`.
## month > One number for each group
You can group by something calculated. Turn each date into its month, and all days of that month fall into one heap. This is how every chart with a time axis is made, also the one with logins per hour in a security tool.
? You need the month of each date. Both `to_char` and `date_trunc` can give it to you.
? `to_char(booked_on, 'YYYY-MM')` turns a date into a text such as 2026-03. Use it in the `SELECT` list and in `GROUP BY`.
? `SELECT to_char(booked_on, 'YYYY-MM'), count(*) FROM shipments GROUP BY 1 ORDER BY 1;`
! SELECT to_char(booked_on, 'YYYY-MM') AS month, count(*) FROM shipments GROUP BY 1 ORDER BY 1;
~ cmd /group by booked_on/i: That makes one heap per **day**. Turn the date into a month first.
~ cmd /'mm'|'yyyy-mm'/: Fine for the server. Now check that the same expression stands in `GROUP BY`.
# Choose the groups
## having > Filtering groups
`HAVING` is a `WHERE` for heaps. It runs after the counting, so it can use `count(*)`. Think of it as the alarm level: show me only those that are above it.
? A condition on `count(*)` cannot stand in `WHERE`.
? `HAVING count(*) > 12` comes after `GROUP BY cargo`.
? `SELECT cargo, count(*) FROM shipments GROUP BY cargo HAVING count(*) > 12;`
! SELECT cargo, count(*) FROM shipments GROUP BY cargo HAVING count(*) > 12;
~ cmd /where\s+count/i: When `WHERE` runs, nothing has been counted yet. Use `HAVING` after the `GROUP BY`.
~ cmd /having\s+count\(\*\)\s*>=\s*12/i: More than 12 does not include 12.
## both > Filtering groups
Both filters in one query. First `WHERE` throws the light shipments away, then the rest is grouped, then `HAVING` throws the small heaps away. Say it aloud in that order, and the statement writes itself.
? Which condition is about a single shipment, and which one is about a whole heap?
? `WHERE weight_kg > 5000`, then `GROUP BY origin`, then `HAVING count(*) >= 10`.
? `SELECT origin, count(*) FROM shipments WHERE weight_kg > 5000 GROUP BY origin HAVING count(*) >= 10;`
! SELECT origin, count(*) FROM shipments WHERE weight_kg > 5000 GROUP BY origin HAVING count(*) >= 10;
~ cmd /having\s+weight_kg/i: The weight belongs to a single shipment, so it goes into `WHERE`.
~ cmd /group by.*where/i: `WHERE` stands before `GROUP BY`.
# Honest numbers
## cols > One number for all rows
Three counts, three meanings: all rows, rows with a value, different values. The gap between the first two tells you how many are empty. That is worth a look for every column that a report depends on.
? Put all three into one query, with commas between them.
? `count(*)`, `count(ship_id)` and `count(DISTINCT ship_id)`
? `SELECT count(*), count(ship_id), count(DISTINCT ship_id) FROM shipments;` The last number is **8**.
! SELECT count(*), count(ship_id), count(DISTINCT ship_id) FROM shipments;
~ ans 138: That is how many shipments have a ship. How many **different** ships are there?
~ ans 9: That is the number of rows in `ships`. One of them, the Merlin, has never carried anything.
## zero > Groups and joins
A list that leaves out the zeros hides exactly the customers that sales should call. `LEFT JOIN` keeps them. But their row exists, so `count(*)` gives them a 1. Count something that is really missing: the id of the shipment.
? You need all customers, so start with them and use `LEFT JOIN`.
? Do not count the rows. Count `s.id`.
? `SELECT c.name, count(s.id) FROM customers c LEFT JOIN shipments s ON s.customer_id = c.id GROUP BY c.id, c.name;`
! SELECT c.name, count(s.id) FROM customers c LEFT JOIN shipments s ON s.customer_id = c.id GROUP BY c.id, c.name;
~ cmd /left join[^;]*;/i: Look at Blue Lagoon Spa. If it shows 1, you counted rows. Count `s.id` instead of `*`.
~ cmd /count\(s\.id\)[^;]*\s+shipments\s+s\s+join/i: Now the zeros are missing. Use a left join that starts at `customers`.
## open > One number for all rows
An unpaid invoice has no date in `paid_on`. Late means that the day in `due_on` is over. This is the number that the bank wants to see, so think about each condition twice before you send it.
? The table is `invoices`. Add up `amount` with two conditions.
? Not paid is `paid_on IS NULL`. Late is `due_on < '2026-11-18'`.
? `SELECT sum(amount) FROM invoices WHERE paid_on IS NULL AND due_on < '2026-11-18';` shows **9744.30**.
! SELECT sum(amount) FROM invoices WHERE paid_on IS NULL AND due_on < '2026-11-18';
~ ans 23476.01: That is everything that is not paid. Some of it is not due yet. Add the second condition.
~ ans 7: That is the number of late invoices. The bank wants the amount.
