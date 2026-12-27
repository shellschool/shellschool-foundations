# Counting, sums and groups

Nobody reads ten million log lines. People ask: how many? How many for each account? Which one is not like the others? **Aggregate functions** turn many rows into one number, and `GROUP BY` does it for each group. Dashboards, alarms and invoices all work like this.

## What you'll learn
- The five most used aggregate functions
- How to calculate per group
- The difference between `WHERE` and `HAVING`
- How NULL and joins make numbers wrong

## One number for all rows
| Function | Result |
|---|---|
| `count(*)` | number of rows |
| `count(ship_id)` | number of rows where `ship_id` has a value |
| `count(DISTINCT ship_id)` | number of different values |
| `sum(price)` | total |
| `avg(price)` | average |
| `min(price)`, `max(price)` | smallest and largest. Works for dates and texts too |

```sql
SELECT count(*), min(booked_on), max(booked_on) FROM shipments;
```
All aggregates except `count(*)` **leave NULL out**. The average of 10, NULL and 20 is 15. And the `sum` of no rows at all is not 0, it is NULL. `coalesce(sum(price), 0)` turns that into a zero.

`avg` gives many places after the dot. `round(avg(price), 2)` cuts them down.

## One number for each group
```sql
SELECT status, count(*)
FROM shipments
GROUP BY status;
```
```
  status   | count 
-----------+-------
 delivered |   131
 cancelled |     7
 ...
```
The server sorts the rows into heaps with the same `status`, and calculates once per heap. The result has one row per heap.

**The rule:** every column in the `SELECT` list must either stand in `GROUP BY`, or be inside an aggregate. If you ask for `origin` while you group by `cargo`, each heap has many origins, and the server refuses: *column "shipments.origin" must appear in the GROUP BY clause or be used in an aggregate function*.

You can group by several columns: `GROUP BY origin, destination` makes one heap for each route. You can also group by a calculation:

| Per | Expression |
|---|---|
| month | `to_char(booked_on, 'YYYY-MM')` or `date_trunc('month', booked_on)` |
| year | `extract(year FROM booked_on)` |
| domain of an address | `split_part(email, '@', 2)` |

`GROUP BY 1` means: by the first column of the `SELECT` list. That is handy when it is a long expression.

## Filtering groups
| | Works on | Runs |
|---|---|---|
| `WHERE` | single rows | before the grouping |
| `HAVING` | whole groups | after the grouping |

```sql
SELECT origin, count(*)
FROM shipments
WHERE weight_kg > 5000        -- first: only heavy ones
GROUP BY origin
HAVING count(*) >= 10         -- then: only large groups
ORDER BY count(*) DESC;
```
`WHERE count(*) > 10` is an error, because at that moment nothing has been counted yet.

This pattern is the heart of many alarms: take the failed logins of the last hour, group them by address, keep the groups with more than 20. That is password guessing.

## Groups and joins
Join first, then group. To get the total per customer, group by the **id** and the name. Two customers can have the same name, and then grouping by the name alone would add them up.

Two traps:
- **Zeros disappear.** An inner join leaves out customers without a shipment. With `LEFT JOIN` they stay, but then `count(*)` says 1, because their row is there. Count a column of the right table: `count(s.id)`.
- **Totals grow.** If a row finds two partners, it is counted twice. Joining customers with shipments **and** with something else that has many rows multiplies them. When a sum looks too high, look at the rows without the `sum`.

## Can this number be right?
Before you hand a number over:
1. Does the sum of all groups fit the total? `131 + 7 + ...` must be 150.
2. How many rows have no value in that column? Compare `count(*)` with `count(column)`.
3. Is one huge value pulling the average up? Look at `min` and `max`, or at the middle value: `percentile_cont(0.5) WITHIN GROUP (ORDER BY price)`.

An average hides the exception, and in security the exception is what you are looking for.

## Walkthrough
1. `SELECT min(price), max(price) FROM shipments;`
2. `sum(weight_kg)` with a condition on the status.
3. `round(avg(price), 2)`
4. `GROUP BY status`
5. Read the name of the column in the error.
6. Join with `customers`, group, sort by the sum, limit.
7. Group by `to_char(booked_on, 'YYYY-MM')`.
8. `HAVING count(*) > 12`
9. `WHERE` for the weight, `HAVING` for the number.
10. `count(*)`, `count(ship_id)` and `count(DISTINCT ship_id)` side by side.
11. `LEFT JOIN`, and count the id of the shipment.
12. `sum(amount)` with two conditions.

## Further reading
- [Aggregate functions](https://www.postgresql.org/docs/16/functions-aggregate.html)
- [GROUP BY and HAVING](https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-GROUP)
- [NIST SP 800-92, about working with logs](https://csrc.nist.gov/pubs/sp/800/92/final)
