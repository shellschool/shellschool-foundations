# Sorting and shaping results

The right rows are only half of an answer. People want them in an order, without duplicates, with readable names, and often in a file that opens in a spreadsheet. All of that the database can do for you.

## What you'll learn
- How to sort, and how to take the first rows
- How to remove duplicates
- How to calculate new columns and give them a name
- The most useful functions for texts and dates
- How to write a result to a file

## Sorting
```sql
SELECT name, built FROM ships ORDER BY built;         -- smallest first
SELECT name, built FROM ships ORDER BY built DESC;    -- largest first
SELECT team, last_name FROM staff ORDER BY team, last_name;
```
`ORDER BY` stands near the end, after `WHERE`. `ASC` means upwards and is the default. `DESC` means downwards, and it belongs only to the column in front of it. With two columns, the second one decides when the first one is equal.

**Without `ORDER BY` there is no order.** The rows may look sorted today, because they were added in that order. Tomorrow somebody changes one row, and it moves.

**NULL when sorting:** PostgreSQL treats a missing value as larger than all others. With `DESC` the empty ones therefore come **first**. Say what you want: `ORDER BY delivered_on DESC NULLS LAST`, or leave them out with `WHERE delivered_on IS NOT NULL`.

## The first rows
```sql
SELECT ref, price FROM shipments ORDER BY price DESC LIMIT 3;
SELECT id, name FROM customers ORDER BY id LIMIT 5 OFFSET 5;
```
`LIMIT` after a sort gives you a top list. `OFFSET 5` jumps over the first five rows. Web pages show their lists page by page like that. Without `ORDER BY`, page 2 could show rows from page 1 again.

The official words in the SQL standard are `FETCH FIRST 3 ROWS ONLY`. Microsoft SQL Server writes `SELECT TOP 3`.

## Removing duplicates
```sql
SELECT DISTINCT kind FROM ships;
SELECT count(DISTINCT kind) FROM ships;
```
`DISTINCT` looks at the whole row of the result. With two columns, it removes a row only when both values were there before.

## New columns
A `SELECT` can calculate. The result gets a new column, the table does not change.
```sql
SELECT name, capacity / 1000 AS thousands FROM ships;
```
`AS` gives the column a name, called an **alias**. Without it, psql writes `?column?`.

| Sign | Meaning |
|---|---|
| `+` `-` `*` `/` | as usual |
| `%` | the rest of a division |
| `\|\|` | joins texts: `first_name \|\| ' ' \|\| last_name` |

**Whole numbers stay whole.** `7 / 2` is `3`, because both are integers. Write `7 / 2.0`, or `price / weight_kg` where one of them is a `numeric`. `round(x, 2)` rounds to two places.

If any part is NULL, the whole result is NULL. `coalesce(email, 'no address')` takes the first value that is not missing.

The server works in this order: `FROM`, `WHERE`, `SELECT`, `ORDER BY`, `LIMIT`. That is why `WHERE` does not know your new names, and `ORDER BY` does.

## Useful functions
| Function | Example | Result |
|---|---|---|
| `lower`, `upper` | `upper('tea')` | `TEA` |
| `length` | `length('tea')` | `3` |
| `left`, `right` | `left('Osprey', 2)` | `Os` |
| `trim` | `trim('  tea ')` | `tea` |
| `replace` | `replace('a-b', '-', '')` | `ab` |
| `split_part` | `split_part('mary@x.lab', '@', 2)` | `x.lab` |
| `round` | `round(2.567, 1)` | `2.6` |
| `coalesce` | `coalesce(NULL, 'none')` | `none` |

## Calculating with dates
| Expression | Result |
|---|---|
| `current_date` | today |
| `now()` | date and time, to the microsecond |
| `current_date - hired` | number of days |
| `current_date - interval '10 years'` | ten years back |
| `extract(year FROM hired)` | the year as a number |
| `date_trunc('month', booked_on)` | the first of the month |
| `to_char(hired, 'DD Mon YYYY')` | as text, in the form you like |

"Older than 90 days" is one of the most used conditions in security: passwords, accounts without a login, certificates. Do not write a fixed date into such a query. Calculate from today, and it is right tomorrow as well.

## Deciding in a column
```sql
SELECT name,
       CASE WHEN built < 2000 THEN 'old'
            WHEN built < 2015 THEN 'middle'
            ELSE 'new' END AS age
FROM ships;
```
The first `WHEN` that is true wins. `ELSE` is for the rest. Without `ELSE`, the rest becomes NULL.

## Into a file
**CSV** is a text file with commas between the values. Every spreadsheet can open it.

| Where | Command |
|---|---|
| in psql | `\copy (SELECT name, email FROM customers) TO 'customers.csv' CSV HEADER` |
| in the shell | `psql --csv -c "SELECT name, email FROM customers" harbour > customers.csv` |
| in Tablewright | the button **Export CSV** |

`\copy` must stand on one line, and the file appears on **your** computer. The SQL command `COPY ... TO '/path'` without the backslash writes on the **server**, and only privileged users may do that.

An exported file has left the protection of the database. No roles, no log, and it may end up in a mail. Export only the columns that are needed, and delete the file when the work is done. Many data leaks were one forgotten CSV file.

## Walkthrough
1. `psql harbour`, then `SELECT name, built FROM ships ORDER BY built;`
2. Sort by price downwards, and add a limit.
3. Two columns after `ORDER BY`, with a comma.
4. The empty dates come first with `DESC`. Leave them out.
5. `LIMIT 5 OFFSET 5`
6. `SELECT count(DISTINCT cargo) FROM shipments;`
7. Sort by `price / weight_kg`.
8. `first_name || ' ' || last_name AS name`
9. `lower(first_name) || '@harbourline.lab' AS email`
10. `WHERE hired < current_date - interval '10 years'`
11. `CASE WHEN capacity >= 15000 THEN 'large' ELSE 'small' END AS size`
12. `\copy (...) TO 'customers.csv' CSV HEADER`

## Further reading
- [Sorting rows](https://www.postgresql.org/docs/16/queries-order.html)
- [String functions](https://www.postgresql.org/docs/16/functions-string.html)
- [Date and time functions](https://www.postgresql.org/docs/16/functions-datetime.html)
