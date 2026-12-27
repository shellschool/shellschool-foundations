# Questions inside questions

Some questions need two steps. Which ships are larger than the average? You must know the average first. Who has a badge but no job? You need two lists. SQL can use the result of one query as a part of another one, so one statement can do several steps.

## What you'll learn
- Subqueries: a query inside a query
- How to compare two lists
- `WITH`, for queries that people can still read
- Window functions: ranks and running totals
- Recursive queries, for trees and chains

## Subqueries
A **subquery** stands in brackets. What it returns decides where it may stand.

| Returns | Use it like | Example |
|---|---|---|
| one value | a number or text | `WHERE capacity > (SELECT avg(capacity) FROM ships)` |
| one column | a list | `WHERE id IN (SELECT customer_id FROM shipments)` |
| rows | a table | `FROM (SELECT ...) AS x` |
| anything or nothing | a yes or no | `WHERE EXISTS (SELECT 1 FROM ...)` |

`WHERE capacity > avg(capacity)` is not allowed, because `WHERE` looks at one row at a time. The subquery works out the average first.

`IN` with a subquery gives every customer once, no matter how many shipments fit. A join would repeat the customer for each one.

## EXISTS, and the trap in NOT IN
```sql
SELECT name FROM customers c
WHERE EXISTS (SELECT 1 FROM shipments s WHERE s.customer_id = c.id);
```
`EXISTS` is true as soon as the inner query finds one row. The inner query uses `c.id` from the outer one, so it asks again for each customer. What stands in its `SELECT` list does not matter, so people write `1`.

For "is not there", use **`NOT EXISTS`**. `NOT IN` has a trap: if the list contains a single **NULL**, the server can never be sure that a value is not in it. The answer is unknown for every row, and you get **nothing**, without an error. A check for forgotten accounts that reports "nothing found" for this reason is worse than no check.

## Comparing two lists
| Word | Gives |
|---|---|
| `UNION` | rows of both queries, duplicates removed |
| `UNION ALL` | rows of both queries, all of them. Faster |
| `INTERSECT` | rows that are in both |
| `EXCEPT` | rows of the first one that are **not** in the second |

Both queries need the same number of columns, with types that fit. The names come from the first one. `ORDER BY` stands once, at the very end.

Compare lists in **both directions**. "Has a badge, but does not work here" is a risk: somebody can still get in. "Works here, but has no badge" is only a nuisance, but it may also mean that this person walks in with somebody else. Such a comparison is called an **access review**, and rules like ISO 27001 ask for it on a regular basis.

## WITH: one step after the other
```sql
WITH totals AS (
  SELECT customer_id, sum(price) AS total
  FROM shipments
  GROUP BY customer_id
)
SELECT c.name, t.total
FROM totals t
JOIN customers c ON c.id = t.customer_id
WHERE t.total > 14000;
```
`WITH` gives a subquery a name, before the main query starts. The name is valid in this one statement. The official term is **common table expression**, short CTE. You can write several, with commas between them, and each one can use those before it. Long queries become a list of small steps, and you can test each step alone.

## Window functions
`GROUP BY` melts many rows into one. A **window function** keeps every row and adds a number that depends on its neighbours.

```sql
SELECT first_name, team, salary,
       rank() OVER (PARTITION BY team ORDER BY salary DESC) AS place
FROM staff;
```
| Part | Meaning |
|---|---|
| `OVER ( )` | makes it a window function |
| `PARTITION BY team` | start again for each team |
| `ORDER BY salary DESC` | the order inside the window |

| Function | Gives |
|---|---|
| `row_number()` | 1, 2, 3, 4 |
| `rank()` | 1, 2, 2, 4: equal values share a place |
| `lag(x)`, `lead(x)` | the value in the row before, or after |
| `sum(x) OVER (ORDER BY id)` | a running total |

`lag` finds gaps in a log: the time of this line minus the time of the line before.

`WHERE` cannot use the new column, because it does not exist yet at that moment. Put the query into a subquery or a `WITH`, and filter outside.

## Recursive queries
A boss has people, and they have people. How many joins do you need? You do not know. A **recursive** query repeats a step until nothing new comes.

```sql
WITH RECURSIVE below AS (
  SELECT id, first_name FROM staff WHERE manager_id = 2       -- the start
  UNION
  SELECT s.id, s.first_name                                   -- the step
  FROM staff s JOIN below b ON s.manager_id = b.id
)
SELECT first_name FROM below;
```
First the start, then the step again and again, each time with the rows that were just found. The same form follows a chain of processes, folders inside folders, or groups inside groups. In a company with nested groups, that is how you find out who is an administrator in the end.

With `UNION ALL` and a circle in the data, it would run for ever. `UNION` stops, because it does not take a row twice.

## Walkthrough
1. Compare `capacity` with a subquery in brackets.
2. `WHERE id IN (SELECT customer_id FROM shipments WHERE cargo = 'tea')`
3. Run the query with `NOT IN` and count.
4. Use `NOT EXISTS`, or a left join.
5. Two queries with `EXCEPT` between them. Join the names of the staff to one text.
6. Swap the two sides.
7. `UNION ALL`
8. `WITH t AS (...) SELECT ...`
9. `rank() OVER (PARTITION BY team ORDER BY salary DESC)`
10. Put it into a subquery, and keep rank 1.
11. `sum(price) OVER (ORDER BY id)`
12. `WITH RECURSIVE`, with the start `manager_id = 5`.

## Further reading
- [Subquery expressions](https://www.postgresql.org/docs/16/functions-subquery.html)
- [WITH queries](https://www.postgresql.org/docs/16/queries-with.html)
- [Window functions, a tutorial](https://www.postgresql.org/docs/16/tutorial-window.html)
