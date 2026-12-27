# Tables, rows and columns

A web shop, a bank, a hospital, a game: behind each of them is a **database**. It keeps facts in order, answers questions about them, and serves many people at the same time. For a security person it is the most interesting computer in the building, because that is where the valuable things are.

## What you'll learn
- What a table, a row and a column are
- How to connect to a PostgreSQL server and look around
- How to read rows with `SELECT`
- How to read an error message
- How the same work looks in a graphical client

## The words
| Word | Meaning | Here |
|---|---|---|
| **database** | a collection of tables that belong together | `harbour` |
| **table** | a list of things of one kind | `ships` |
| **row** | one thing | the ship Osprey |
| **column** | one property that every row has | `built` |
| **type** | what may stand in a column | `integer`, `text`, `date` |
| **schema** | a folder for tables inside a database. The usual one is `public` | `public.ships` |
| **query** | a question to the database | `SELECT name FROM ships;` |

A table looks like a sheet in a spreadsheet, with two big differences. Every column has a fixed **type**, so nobody can write "about nine" into a number. And the rows have **no order**: the database returns them in any order it likes, unless you ask for one.

A database of tables that refer to each other is called a **relational database**. PostgreSQL, MySQL, MariaDB, SQLite, Oracle Database and Microsoft SQL Server are all relational. The language for all of them is **SQL** (say "S Q L" or "sequel"). The basics are the same everywhere. The details differ, and this module uses PostgreSQL 16.

## Client and server
The **server** is a program that owns the files with the data. Nobody else touches them. You use a **client**, a program that sends SQL to the server and shows the answer.

| Client | What it is |
|---|---|
| `psql` | the text client of PostgreSQL. Works everywhere, also over SSH |
| Tablewright | a graphical client. The name is invented, but the parts are the same in the well-known tools: a tree of objects, an editor, a result grid |
| a web application | also a client. It sends SQL for its visitors |

`psql harbour` connects to the database `harbour`, as the database user with the same name as your Linux account. The prompt tells you where you are:

| Prompt | Meaning |
|---|---|
| `harbour=>` | ready for a new statement |
| `harbour->` | the statement goes on. A semicolon is missing |
| `harbour'>` | a quote was opened and not closed |
| `harbour(>` | a bracket was opened and not closed |
| `harbour=#` | you are a **superuser**. Every mistake counts double |

Stuck? **Ctrl+C** throws the unfinished statement away. `\q` leaves psql.

## Looking around
Commands that start with a backslash are for psql itself. They need no semicolon.

| Command | Shows |
|---|---|
| `\l` | the databases of the server |
| `\c name` | connects to another database |
| `\dt` | the tables |
| `\d ships` | the columns of one table, and its rules |
| `\dn` | the schemas |
| `\du` | the users, called roles |
| `\conninfo` | who and where you are |
| `\?` | all backslash commands |
| `\h SELECT` | the syntax of an SQL command |
| `\q` | leave |

The Tab key completes the names of tables and columns.

## Reading rows
```sql
SELECT name, kind      -- which columns
FROM ships             -- which table
LIMIT 3;               -- how many rows at most
```
```
  name  |   kind    
--------+-----------
 Osprey | container
 Heron  | container
 Gannet | bulk
(3 rows)
```
- `SELECT *` means all columns. Good for a first look at a small table, a bad habit everywhere else.
- `SELECT count(*) FROM shipments;` counts the rows and returns one number.
- The statement ends with a **semicolon**. You may break it over as many lines as you like.
- Key words may be written small or big. `SELECT` in capitals is only a custom that makes long queries easier to read.
- `--` starts a comment.

**Count first, then look.** In a real database a table can have a billion rows. `count(*)` or `LIMIT 5` protects you from a screen full of numbers, and the server from a lot of work.

## Too wide for the screen
A table with many columns wraps over several lines. Switch to the **expanded** view with `\x`: each row becomes a small block with one line per column. `\x` again switches back. For a single query, end it with `\gx` instead of the semicolon.

## Reading an error
```
harbour=> SELECT nam FROM ships;
ERROR:  column "nam" does not exist
LINE 1: SELECT nam FROM ships;
               ^
HINT:  Perhaps you meant to reference the column "ships.name".
```
| Part | Use |
|---|---|
| `ERROR` | what is wrong, in one sentence |
| `LINE 1` and `^` | the place where the server stopped understanding. The mistake is there or **just before** |
| `DETAIL` | which value or row caused it |
| `HINT` | what may help |

An error is not dangerous. The statement did nothing, and you try again.

The same messages are useful to an attacker. A web page that prints them tells a stranger the names of your tables. You will see that in the lab about SQL injection.

## The same in a window
Tablewright shows a tree on the left. A click on a small arrow opens a branch, a double click on a table shows its rows. The big field is the editor. **Run** or Ctrl+Enter sends the statement where the cursor is. The answer appears below, errors appear under Messages.

Use the client that fits. A window is nice for looking and for wide tables. The terminal is there on every server, and its commands can be written down, repeated and put into a script.

## Walkthrough
1. Type `psql harbour` in the terminal.
2. `\dt` lists the tables. Count them.
3. `\d ships` describes one. Look at the second column of the output.
4. `SELECT * FROM ports;`
5. `SELECT name, kind FROM ships;`
6. `SELECT count(*) FROM shipments;`
7. `SELECT * FROM shipments LIMIT 5;`
8. Type `SELECT name, country`, press Enter, then `FROM customers;`.
9. Run the statement with the typing mistake, and read the line `HINT`.
10. `\x`, then `SELECT * FROM customers LIMIT 2;`. Or end the query with `\gx`.
11. Open Tablewright from the desktop, and double click `customers` in the tree.
12. Write `SELECT name, capacity FROM ships;` in the editor of a query tab, and press Run.

## Further reading
- [PostgreSQL tutorial: the SQL language](https://www.postgresql.org/docs/16/tutorial-sql.html)
- [psql, the full reference](https://www.postgresql.org/docs/16/app-psql.html)
- [Data types in PostgreSQL](https://www.postgresql.org/docs/16/datatype.html)
