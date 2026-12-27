# A query in brackets
## avg > Subqueries
`WHERE` sees one row at a time, so it cannot know an average. A **subquery** in brackets works it out first, and gives back one number. The rest of the statement uses it as if you had typed the number yourself.
? First write a query for the average alone. Then put it into brackets behind the sign.
? `capacity > (SELECT avg(capacity) FROM ships)`
? `SELECT name FROM ships WHERE capacity > (SELECT avg(capacity) FROM ships);`
! psql harbour
! SELECT name FROM ships WHERE capacity > (SELECT avg(capacity) FROM ships);
~ cmd /where\s+capacity\s*>\s*avg/i: An aggregate is not allowed in `WHERE`. Put a whole query in brackets there.
~ cmd /capacity\s*>\s*\d{4,}/: You typed the number yourself. Tomorrow there is a new ship, and it is wrong. Let the server work it out.
## inn > Subqueries
A subquery with one column works as a list for `IN`. Each customer is checked once, so nobody appears twice. A join would show a customer again for every shipment of tea.
? Which numbers stand in `customer_id` for shipments with tea? That is the inner query.
? `WHERE id IN (SELECT customer_id FROM shipments WHERE cargo = 'tea')`
? `SELECT name FROM customers WHERE id IN (SELECT customer_id FROM shipments WHERE cargo = 'tea');`
! SELECT name FROM customers WHERE id IN (SELECT customer_id FROM shipments WHERE cargo = 'tea');
~ cmd /join\s+shipments/i: The join repeats customers with several shipments of tea. Use `IN`, or add `DISTINCT`.
~ cmd /in\s*\(select\s+id\s/i: The inner query must return numbers of customers: `customer_id`.
## trap > EXISTS, and the trap in NOT IN
Some shipments have no ship, so the inner list contains NULL. Is 9 in a list with an unknown value? Nobody can say no. So the answer is unknown for every ship, and nothing comes back. There is no warning.
? Type the statement as it is, and look at the last line of the answer.
? The last line says how many rows were found.
? It finds **0** rows, although the Merlin should be there.
! SELECT name FROM ships WHERE id NOT IN (SELECT ship_id FROM shipments);
~ ans 1: That is what it should find. Run it and see what it really finds.
## exists > EXISTS, and the trap in NOT IN
`NOT EXISTS` asks a question with a clear yes or no: is there a shipment with this ship? NULL cannot confuse it. Make it a habit for every "is not there". Your report on forgotten accounts depends on it.
? For each ship, ask if there is a shipment that belongs to it.
? `WHERE NOT EXISTS (SELECT 1 FROM shipments s WHERE s.ship_id = x.id)`, and call the ships `x`.
? `SELECT name FROM ships x WHERE NOT EXISTS (SELECT 1 FROM shipments s WHERE s.ship_id = x.id);`
! SELECT name FROM ships x WHERE NOT EXISTS (SELECT 1 FROM shipments s WHERE s.ship_id = x.id);
~ cmd /not exists\s*\(\s*select[^)]*from shipments\s*\w*\s*\)/i: The inner query always finds something. Connect it with the outer one: `WHERE s.ship_id = x.id`.
~ cmd /where\s+name\s*=\s*'Merlin'/i: You already knew the answer. Let the query find it.
# Two lists
## except > Comparing two lists
`EXCEPT` takes the first list and removes everything that is also in the second. The names must look the same on both sides, so join first and last name of the staff to one text. What is left is a list of people who can open a door and should not.
? The first query lists the active holders. The second lists the staff as full names.
? `SELECT holder FROM badges WHERE active EXCEPT SELECT ... FROM staff`
? `SELECT holder FROM badges WHERE active EXCEPT SELECT first_name || ' ' || last_name FROM staff;`
! SELECT holder FROM badges WHERE active EXCEPT SELECT first_name || ' ' || last_name FROM staff;
~ cmd /from badges\s+except/i: Jonas Rehn is in the list, but his badge is off already. Look only at active badges.
~ cmd /except\s+select\s+first_name\s*,/i: Both sides need the same number of columns. Join the two names to one text.
## other > Comparing two lists
Always look in both directions. Somebody who works here without a badge has to come in somehow, perhaps right behind a colleague. That is called tailgating, and it is how strangers get in as well.
? Swap the two queries.
? The staff comes first now, then `EXCEPT`, then the holders.
? `SELECT first_name || ' ' || last_name FROM staff EXCEPT SELECT holder FROM badges;` shows **Nora Quist**.
! SELECT first_name || ' ' || last_name FROM staff EXCEPT SELECT holder FROM badges;
~ ans Petra Vogt: She has a badge and does not work here. Now you need somebody who works here and has no badge.
## union > Comparing two lists
`UNION ALL` puts one result under the other. `UNION` does the same, but it removes rows that are there twice, which costs time and sometimes hides something. If you want all rows, say `ALL`.
? Two short queries, and two words between them.
? `SELECT name FROM ships`, then `UNION ALL`, then the same for the customers.
? `SELECT name FROM ships UNION ALL SELECT name FROM customers;`
! SELECT name FROM ships UNION ALL SELECT name FROM customers;
~ cmd /from ships\s*,\s*customers/i: A comma combines every ship with every customer. Use `UNION ALL` between two queries.
# Step by step
## cte > WITH: one step after the other
`WITH` gives the first step a name. The main query reads it like a table. You can run the inner part alone to check it, and the whole thing reads from top to bottom, like a recipe.
? First step: the sum per `customer_id`. Second step: join the names, and filter.
? `WITH totals AS (SELECT customer_id, sum(price) AS total FROM shipments GROUP BY customer_id)` and then a normal `SELECT` from `totals`.
? `WITH t AS (SELECT customer_id, sum(price) AS total FROM shipments GROUP BY customer_id) SELECT c.name, t.total FROM t JOIN customers c ON c.id = t.customer_id WHERE t.total > 14000;`
! WITH t AS (SELECT customer_id, sum(price) AS total FROM shipments GROUP BY customer_id)
! SELECT c.name, t.total FROM t JOIN customers c ON c.id = t.customer_id WHERE t.total > 14000;
~ cmd /having\s+sum/i: That works without steps. Now write it with `WITH`, and use `WHERE` in the second part.
~ cmd /^with[^;]*\)\s*;/i: After the bracket the main query must follow. Do not close with a semicolon yet.
## rank > Window functions
A window function gives every row a number that depends on its neighbours. `PARTITION BY` starts again for each team, `ORDER BY` says what counts as first. No row disappears, unlike with `GROUP BY`.
? The function is `rank()`, and then comes the word `OVER` with brackets.
? `rank() OVER (PARTITION BY team ORDER BY salary DESC)`
? `SELECT first_name, team, rank() OVER (PARTITION BY team ORDER BY salary DESC) FROM staff;`
! SELECT first_name, team, rank() OVER (PARTITION BY team ORDER BY salary DESC) FROM staff;
~ cmd /over\s*\(\s*order by salary desc\s*\)/i: That is one ranking for the whole company. Add `PARTITION BY team`.
~ cmd /partition by team order by salary\s*\)/i: Now the lowest salary has rank 1. Add `DESC`.
## one > Window functions
The rank does not exist yet when `WHERE` runs. So put the query with the rank into brackets, or into a `WITH`, and filter from outside. "The newest entry of each group" is solved the same way, and it is asked all the time.
? Make the last query a table of its own, and give the rank a name.
? `FROM (SELECT first_name, team, rank() OVER (...) AS r FROM staff) x WHERE r = 1`
? `SELECT first_name, team FROM (SELECT first_name, team, rank() OVER (PARTITION BY team ORDER BY salary DESC) AS r FROM staff) x WHERE r = 1;`
! SELECT first_name, team FROM (SELECT first_name, team, rank() OVER (PARTITION BY team ORDER BY salary DESC) AS r FROM staff) x WHERE r = 1;
~ cmd /where\s+rank\s*\(/i: A window function is not allowed in `WHERE`. Put the query in brackets first, and filter outside.
~ cmd /select\s+first_name\s*,\s*team\s*,\s*max/i: With `max` you lose the name that belongs to it. Use the rank.
## run > Window functions
`sum` with `OVER (ORDER BY id)` adds up from the first row to the present one. That is a running total. Filter it from outside, and take the first row that is above the limit.
? `sum(price) OVER (ORDER BY id)` is the running total. Give it a name.
? Put it into brackets, keep the rows with a total above 100000, and take the first one.
? `SELECT ref, total FROM (SELECT id, ref, sum(price) OVER (ORDER BY id) AS total FROM shipments) x WHERE total > 100000 ORDER BY id LIMIT 1;` shows **HB-26-0095**.
! SELECT ref, total FROM (SELECT id, ref, sum(price) OVER (ORDER BY id) AS total FROM shipments) x WHERE total > 100000 ORDER BY id LIMIT 1;
~ ans HB-26-0150: That is the last shipment. Look for the first row where the total is above 100000.
## tree > Recursive queries
You do not know how deep the tree is, so a fixed number of joins does not help. A recursive query starts with the people right below Tomas, and then looks for the people below those, until a round finds nobody.
? The start is `WHERE manager_id = 5`. The step joins `staff` with what was found so far.
? `WITH RECURSIVE below AS (start UNION step) SELECT first_name FROM below;` The step is `SELECT s.id, s.first_name FROM staff s JOIN below b ON s.manager_id = b.id`.
? `WITH RECURSIVE below AS (SELECT id, first_name FROM staff WHERE manager_id = 5 UNION SELECT s.id, s.first_name FROM staff s JOIN below b ON s.manager_id = b.id) SELECT first_name FROM below;`
! WITH RECURSIVE below AS (SELECT id, first_name FROM staff WHERE manager_id = 5
! UNION SELECT s.id, s.first_name FROM staff s JOIN below b ON s.manager_id = b.id)
! SELECT first_name FROM below;
~ cmd /where\s+id\s*=\s*5/i: Then Tomas himself is in the list. Start with `manager_id = 5`.
~ cmd /^with\s+below/i: A query that uses itself needs the word `RECURSIVE` after `WITH`.
