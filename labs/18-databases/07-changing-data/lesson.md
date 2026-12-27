# Changing data safely

Reading cannot hurt. Changing can, and a database does what you say, at once and for all rows that fit. Professionals are not people who never make mistakes. They are people with habits that catch the mistake before it counts.

## What you'll learn
- How to add rows with `INSERT`
- How to change and remove rows with `UPDATE` and `DELETE`
- How to test a change and take it back
- How to insert or update in one step
- How to import a file

## Adding rows
```sql
INSERT INTO ports (code, name, country)
VALUES ('PLGDN', 'Gdansk', 'Poland');
```
The server answers `INSERT 0 1`. The last number is the number of rows. (The 0 is a leftover from old times.)

- Name the columns. Without the list, the values must be in the order of the table, and the statement breaks when somebody adds a column.
- Columns that you leave out get their **default**, or NULL. The `id` counts up by itself, so leave it out.
- Several rows: `VALUES (...), (...), (...)`. That is one statement, much faster than many.
- Rows from a query: `INSERT INTO archive SELECT * FROM shipments WHERE ...`

`RETURNING id` at the end shows the number that the new row got. It works with `UPDATE` and `DELETE` as well.

## Changing and removing
```sql
UPDATE customers SET email = 'new@cork.example' WHERE id = 5;
DELETE FROM customers WHERE id = 19;
```
**Without a `WHERE`, both work on every row of the table.** There is no question and no warning.

- Use the primary key in the condition whenever you mean one row. Names can appear twice.
- You can calculate with the old value: `SET credit_limit = credit_limit * 1.1`. Such a statement must run **once**. If you run it again, it adds another 10 percent.
- Several columns: `SET ship_id = 9, status = 'loading'`. The condition still sees the old values.
- `TRUNCATE table` empties a whole table at once.

A row that others point to is protected by the **foreign key**. The server refuses to delete a customer who has shipments: *update or delete on table "customers" violates foreign key constraint*. The `DETAIL` line names the table that still needs it.

## The habit that saves you
1. **Look first.** Write a `SELECT` with the condition. Are these the rows that you want to change?
2. **Open a transaction** with `BEGIN;`. The prompt shows a star: `harbour=*>`.
3. **Run the change** and read the number. You expected 1 and it says `UPDATE 23`? Stop.
4. **Check** with another `SELECT`. You see the new state, all others still see the old one.
5. `COMMIT;` keeps it, `ROLLBACK;` throws it away.

```
harbour=> BEGIN;
BEGIN
harbour=*> UPDATE customers SET active = false;
UPDATE 23
harbour=*> ROLLBACK;
ROLLBACK
```
After `COMMIT` there is no undo. Then only a backup helps.

Do not leave a transaction open and go for lunch. The rows that you changed are locked, and other people wait.

In Tablewright, switch off **Auto-commit**. Then every change waits for the button Commit.

## Insert or update
Is the row there already? If two programs ask at the same moment, both hear "no", and both insert. PostgreSQL can do it in one safe step:
```sql
INSERT INTO fuel_prices (port, eur, noted_on)
VALUES ('NLRTM', 590.00, '2026-11-18')
ON CONFLICT (port) DO UPDATE
SET eur = excluded.eur, noted_on = excluded.noted_on;
```
`ON CONFLICT (port)` means: when a row with this port exists. `excluded` is the row that could not be inserted. `DO NOTHING` skips it. People call this an **upsert**. MySQL writes `ON DUPLICATE KEY UPDATE`.

## Importing a file
```
\copy customers (name, city) FROM 'list.csv' CSV HEADER
```
`HEADER` skips the first line. The columns in the brackets must be in the order of the file.

One wrong value stops the whole import, and **nothing** is added:
```
ERROR:  date/time field value out of range: "31.11.2026"
CONTEXT:  COPY customers, line 4, column since: "31.11.2026"
```
The `CONTEXT` line names the line and the column. Correct the file and start again. Because nothing was imported, you do not get duplicates.

Data from outside is never clean. Wrong dates, spaces at the end, names in the wrong column, and sometimes something nasty on purpose. For real imports, load the file into a table of its own first, check it with queries, and then copy the good rows over.

## Walkthrough
1. `INSERT INTO customers (name, city, country, since) VALUES (...)`
2. Two brackets with a comma between them.
3. The same, with `RETURNING id` at the end.
4. Look with `SELECT`, then `UPDATE ... WHERE id = 5`.
5. `SET credit_limit = credit_limit * 1.1`, only once.
6. `BEGIN;`, the mistake, a `SELECT`, `ROLLBACK;`
7. One `UPDATE` with two columns in `SET`.
8. Look, then delete by `id`.
9. Read the `DETAIL` line.
10. `INSERT ... ON CONFLICT (port) DO UPDATE SET ...`
11. Run `\copy`, and read the `CONTEXT` line.
12. Leave psql or use a second window, correct the file, and import again.

## Further reading
- [INSERT, with ON CONFLICT](https://www.postgresql.org/docs/16/sql-insert.html)
- [UPDATE](https://www.postgresql.org/docs/16/sql-update.html)
- [COPY](https://www.postgresql.org/docs/16/sql-copy.html)
