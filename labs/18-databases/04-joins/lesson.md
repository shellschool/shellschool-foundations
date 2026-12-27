# Joining tables

A good database writes every fact down once. The name of a customer stands in `customers`, and nowhere else. A shipment only keeps a number that points there. That is tidy, and it means that for almost every real question you have to put tables together again. This is what a **join** does.

## What you'll learn
- How keys connect tables
- How to join two, three and more tables
- Why rows disappear in a join, and how to keep them
- How to find things that have no partner
- How to save a query as a view

## Keys
| Word | Meaning | Example |
|---|---|---|
| **primary key** | the column that identifies a row. No two rows have the same one | `customers.id` |
| **foreign key** | a column that points to a row in another table | `shipments.customer_id` |

`\d shipments` lists the foreign keys at the end. In Tablewright, the button **Diagram** draws them as lines. Before you write a join, look at one of the two. Guessing which columns belong together gives results that look right and are wrong.

## JOIN
```sql
SELECT shipments.ref, customers.name
FROM shipments
JOIN customers ON customers.id = shipments.customer_id;
```
Read it like this: take each shipment, and put the customer next to it **whose id is the number in the shipment**. After that, you can use the columns of both tables everywhere in the query.

Both tables have a column `id`. If you write only `id`, the server does not know which one you mean: *column reference "id" is ambiguous*. Put the name of the table in front, with a dot. Short names make that bearable:

```sql
SELECT s.ref, c.name
FROM shipments s
JOIN customers c ON c.id = s.customer_id
WHERE c.country = 'Norway';
```
`s` and `c` are **aliases**. They are valid in this one query.

## More than two
Each `JOIN` adds one table to what you have so far.
```sql
SELECT s.ref, c.name, x.name AS ship
FROM shipments s
JOIN customers c ON c.id = s.customer_id
JOIN ships x ON x.id = s.ship_id
WHERE s.status = 'at sea';
```
The same table can be there **twice**, with two aliases. A shipment has a port where it starts and a port where it ends, and both are in `ports`:
```sql
JOIN ports o ON o.code = s.origin
JOIN ports d ON d.code = s.destination
```

## Which rows survive
| Join | Keeps |
|---|---|
| `JOIN` (also `INNER JOIN`) | only rows with a partner on both sides |
| `LEFT JOIN` | all rows of the left table. Without a partner, the right side is NULL |
| `RIGHT JOIN` | the same the other way round. Rare, because you can swap the tables |
| `FULL JOIN` | all rows of both sides |
| `CROSS JOIN` | every row with every row. 19 customers and 9 ships give 171 rows |

An **inner join drops rows without a word.** A shipment without a ship in the table has no `ship_id`, so it is missing in a list that joins `ships`. If your total suddenly gets smaller, this is the first thing to check: count before the join and after it.

Two traps with `LEFT JOIN`:
- "Left" is the table that you named first.
- A condition on the right table in `WHERE` throws the empty rows away again. `WHERE x.kind = 'ferry'` is never true for NULL. Such a condition belongs into the `ON`.

`FROM a, b` without a condition is a cross join. With two tables of a million rows, that is a million times a million. It is a classic way to bring a server to its knees by accident.

## Rows without a partner
```sql
SELECT c.name
FROM customers c
LEFT JOIN shipments s ON s.customer_id = c.id
WHERE s.id IS NULL;
```
The left join keeps all customers. Those without a shipment have NULL on the right side, and the condition keeps exactly those. This is called an **anti join**, and you will need it all the time:
- servers in the network that are not in the inventory
- accounts that belong to nobody in the staff list
- machines that never sent a log line

## A table with itself
In `staff`, every row has a `manager_id`. It points to another row **of the same table**. Give the table two names, one for each role that it plays:
```sql
SELECT e.first_name, m.first_name AS manager
FROM staff e
LEFT JOIN staff m ON m.id = e.manager_id;
```

## Saving a query as a view
```sql
CREATE VIEW ferries AS
SELECT name, built FROM ships WHERE kind = 'ferry';

SELECT * FROM ferries;
```
A **view** behaves like a table, but it stores only the query. It is always up to date. Views hide long joins from people who only want to read. They are also a tool for security: you can let somebody read a view with three columns, and not the table with twenty behind it. `\dv` lists views, `\d+ ferries` shows the query, `DROP VIEW ferries;` removes it.

Two columns of a view cannot have the same name. Give one of them an alias.

## Walkthrough
1. Open Tablewright, press **Diagram**, and follow the lines that start at `shipments`.
2. `JOIN customers c ON c.id = s.customer_id`
3. Run the statement and read the error.
4. Join `ships`, and compare its name in `WHERE`.
5. Two joins, one after the other.
6. Join `ports` twice, with two aliases.
7. `SELECT count(*)` over the join of shipments and ships.
8. The same with `LEFT JOIN`.
9. `LEFT JOIN`, then `WHERE s.id IS NULL`.
10. `FROM staff e LEFT JOIN staff m ON m.id = e.manager_id`
11. `SELECT count(*) FROM customers, ships;`
12. `CREATE VIEW open_shipments AS SELECT ...`

## Further reading
- [Joins between tables](https://www.postgresql.org/docs/16/tutorial-join.html)
- [Table expressions, with all kinds of joins](https://www.postgresql.org/docs/16/queries-table-expressions.html)
- [Views](https://www.postgresql.org/docs/16/tutorial-views.html)
