# Tables, rows and columns

Connect to the company database for the first time, find out what is in it, and read your first rows in the terminal and in a graphical client.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/01-tables) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Say hello

### 1. Open the database `harbour` with `psql`

`psql` is a **client**. It sends your words to the database server and prints the answer. You name the database, and the server knows who you are from your Linux account.

```
psql harbour
```

### 2. List the tables. How many are there?

A **table** is a list of things of one kind. Before you read a database that you do not know, ask for the list of its tables. In psql this is a command with a backslash, so it needs no semicolon.

- psql has its own short commands. They start with a backslash.
- **d** for describe, **t** for tables.

**Answer:** `4`

### 3. Describe the table `ships`. Which type does the column `capacity` have?

Every **column** has a fixed **type**. The server refuses a value that does not fit, so a number stays a number. `\d` with a name shows the columns, their types and the rules of one table.

- The same letter as before, but with the name of one table behind it.
- `\d ships`, then find the line `capacity`. The type is in the second column.

**Answer:** `integer`

## Read rows

### 4. Show every column and every row of `ports`

`SELECT` reads rows. After it come the columns that you want, after `FROM` the table. The star is short for all columns. `ports` is small, so this is safe.

```
SELECT * FROM ports;
```

### 5. Show only the `name` and the `kind` of every ship

Name the columns that you need, with a comma between them. This is shorter to read, faster over a network, and it keeps data off your screen that you have no business with.

```
SELECT name, kind FROM ships;
```

### 6. How many rows does `shipments` have? Let the database count

You never know how big a table is until you ask. `count(*)` lets the server count, and sends you one number instead of all rows. This is the first question for every unknown table.

- There is a function for counting. It stands where the columns stand.
- `count(*)` counts rows.

**Answer:** `150`

### 7. Look at the first 5 rows of `shipments`, not at all of them

`LIMIT` stops after a number of rows. Together with the star it is the quick look at a table: what do the values look like? Which of its rows you get is up to the server, because a table has no order of its own.

```
SELECT * FROM shipments LIMIT 5;
```

## When things go differently

### 8. Write one statement over several lines: the `name` and `country` of all customers

A statement ends with a semicolon, not with the Enter key. Until then psql collects your lines and shows the prompt `harbour->`. Long queries are easier to read when every part has its own line.

```
SELECT name, country
FROM customers;
```

### 9. Run `SELECT nam FROM ships;`. Which column does the server suggest?

You will see many errors, and most of them tell you what to do. The mark `^` shows the place, and `HINT` is a guess by the server. Read from the top to the bottom before you change something.

- Type the statement with the mistake exactly as it stands there, and read all lines.
- The last line starts with `HINT`.

**Answer:** `ships.name`

### 10. Show customer rows in the expanded view, one line per column

Wide tables wrap and become hard to read. In the **expanded** view, every row is a block with one line per column. It is made for rows with many columns, when you want to read a single one closely.

```
\x
SELECT * FROM customers LIMIT 2;
\x
```

## In a window

### 11. Open Tablewright, and open the table `customers` there

Tablewright is another client for the same server. On the left you see what psql showed with `\dt` and `\d`. A double click opens a table with its rows, its columns, its rules and its definition.

- Open Tablewright, and double click **customers** in the tree on the left.

### 12. Run a query in Tablewright: the name and the capacity of all ships

The SQL is the same, only the window around it is different. The statement goes into the editor, **Run** sends it, and the grid below shows the rows. A click on a head sorts the rows in the window, without a new question to the server.

- `SELECT name, capacity FROM ships;` in the editor, then press **Run**.
