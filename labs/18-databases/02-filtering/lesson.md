# Filtering rows

A database is only useful when it gives you the few rows that you need and leaves the rest alone. That is the job of `WHERE`. It is also the place where most wrong reports come from, and where attackers put their hands first.

## What you'll learn
- How to compare numbers, texts and dates
- How to combine conditions without a surprise
- How to search inside texts
- What `NULL` is, and why it swallows rows

## Comparing
```sql
SELECT name, capacity
FROM ships
WHERE kind = 'container';
```
The server looks at each row, and keeps it only if the condition is **true**.

| Operator | Meaning |
|---|---|
| `=` | equal. One sign, not two |
| `<>` or `!=` | not equal |
| `<` `<=` `>` `>=` | smaller, larger |
| `BETWEEN 5 AND 9` | from 5 to 9, both ends included |
| `IN ('a', 'b')` | one of a list |
| `LIKE 'pattern'` | fits a pattern |
| `IS NULL` | has no value |

**Quotes matter.** Texts and dates stand in **single** quotes: `'container'`, `'2026-10-01'`. Numbers stand alone. **Double** quotes mean the name of a column or a table, so `WHERE kind = "container"` is an error: *column "container" does not exist*.

Big and small letters matter inside the quotes. `'Container'` finds nothing here.

A single quote inside a text is written **twice**: `'O''Hara Wool'`. That is not two quotes in the text, it is one. Remember this detail. When a program forgets it, a name can become a command. The lab on SQL injection starts exactly here.

## Combining conditions
`AND` needs both sides, `OR` needs at least one, `NOT` turns it around.

`AND` binds more strongly than `OR`, like times binds more strongly than plus. So these two are different questions:

```sql
WHERE origin = 'DEHAM' AND cargo = 'fish' OR cargo = 'wool'
WHERE origin = 'DEHAM' AND (cargo = 'fish' OR cargo = 'wool')
```
The first one finds the fish from Hamburg, **plus all wool from anywhere**. The second one is what people usually mean. When you mix `AND` and `OR`, write the brackets.

For a list of values, `IN` is shorter and has no such trap:
```sql
WHERE origin = 'DEHAM' AND cargo IN ('fish', 'wool')
```

A column of the type `boolean` is already true or false, so it can stand alone: `WHERE active`, `WHERE NOT active`.

## Dates
Write dates as **year-month-day**. That form means the same everywhere in the world.

For a month or a day, use a start that is included and an end that is **not** included:
```sql
WHERE booked_on >= '2026-10-01' AND booked_on < '2026-11-01'
```
You do not need to know how many days the month has. And it stays right when the column also has a time. `BETWEEN '2026-10-01' AND '2026-10-31'` is fine for a pure date, but with a time it stops at midnight, at the **start** of the 31st. In log files that means a whole day is missing.

## Searching in texts
| Pattern | Finds |
|---|---|
| `LIKE 'A%'` | everything that starts with a big A |
| `LIKE '%.example'` | everything that ends in .example |
| `LIKE '%port%'` | everything with port in it |
| `LIKE 'HB-26-00_1'` | one unknown character in that place |
| `ILIKE '%port%'` | the same as LIKE, but big and small letters are equal |

`%` stands for any number of characters, also for none. `_` stands for exactly one. `ILIKE` belongs to PostgreSQL. Elsewhere people write `lower(name) LIKE '%port%'`.

## NULL, the missing value
**NULL** means: there is no value, or nobody knows it. It is not zero, and it is not an empty text. psql shows an empty place for it.

The server cannot say whether an unknown value is equal to something. So the answer of a comparison with NULL is not yes and not no, it is **unknown**. And `WHERE` keeps only rows with a clear yes.

| Condition | Row with `home_port` NULL |
|---|---|
| `home_port = 'DEHAM'` | unknown, not shown |
| `home_port <> 'DEHAM'` | unknown, **also not shown** |
| `home_port = NULL` | unknown, not shown. Never write this |
| `home_port IS NULL` | true, shown |
| `home_port IS NOT NULL` | false |
| `home_port IS DISTINCT FROM 'DEHAM'` | true, shown |

This is a quiet mistake. A rule such as "show all accounts where the last review is not from this year" forgets exactly the accounts that were **never** reviewed. Those were the ones you wanted.

Whenever you write `<>` or `NOT IN`, ask yourself: can this column be empty? `\d ships` tells you. A column with `not null` cannot.

## Walkthrough
1. `psql harbour`, then `SELECT name, capacity FROM ships WHERE kind = 'container';`
2. `SELECT name, built FROM ships WHERE built < 2005;`
3. Two conditions with `AND` between them.
4. Put the two kinds of cargo in brackets, or use `IN`.
5. `WHERE country IN ('Norway', 'Sweden', 'Denmark')`
6. A start that is included, and an end that is not.
7. `WHERE email LIKE '%harbourline.lab'`
8. `WHERE name ILIKE '%co%'`
9. Write the quote inside the name twice.
10. `SELECT count(*) FROM shipments WHERE ship_id IS NULL;`
11. Look at `home_port` of all ships. One place is empty.
12. `WHERE home_port <> 'DEHAM' OR home_port IS NULL`, or `IS DISTINCT FROM`.
13. `WHERE NOT active`

## Further reading
- [Comparison functions and operators](https://www.postgresql.org/docs/16/functions-comparison.html)
- [Pattern matching](https://www.postgresql.org/docs/16/functions-matching.html)
- [Order of operators](https://www.postgresql.org/docs/16/sql-syntax-lexical.html#SQL-PRECEDENCE)
