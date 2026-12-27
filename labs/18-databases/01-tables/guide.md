# Say hello
## conn > Client and server
`psql` is a **client**. It sends your words to the database server and prints the answer. You name the database, and the server knows who you are from your Linux account.
? The program is called psql. It wants to know which database you mean.
? Type the program, a space, and the name of the database.
? `psql harbour`
! psql harbour
~ cmd /^psql\s*$/: Without a name, psql looks for a database that is called like you. Add the name: `psql harbour`.
~ cmd /^psql\s+[A-Z]/: Names are exact here. Try it in small letters: `psql harbour`.
## tabs > Looking around
A **table** is a list of things of one kind. Before you read a database that you do not know, ask for the list of its tables. In psql this is a command with a backslash, so it needs no semicolon.
? psql has its own short commands. They start with a backslash.
? **d** for describe, **t** for tables.
? `\dt` prints one line per table. There are **4**: customers, ports, shipments and ships.
! \dt
~ ans 5: Count the lines with a table name. The line `(4 rows)` does the counting for you.
~ cmd /^show tables/i: `SHOW TABLES` belongs to MySQL. In psql it is `\dt`.
## desc > Looking around
Every **column** has a fixed **type**. The server refuses a value that does not fit, so a number stays a number. `\d` with a name shows the columns, their types and the rules of one table.
? The same letter as before, but with the name of one table behind it.
? `\d ships`, then find the line `capacity`. The type is in the second column.
? `\d ships` shows that `capacity` is an **integer**, a whole number.
! \d ships
~ ans text: That is the type of `name` and `kind`. Look at the line `capacity`.
~ ans number: Close. PostgreSQL has several types for numbers. Write the one that `\d ships` shows.
# Read rows
## all > Reading rows
`SELECT` reads rows. After it come the columns that you want, after `FROM` the table. The star is short for all columns. `ports` is small, so this is safe.
? The sentence is: select everything from ports. End it with a semicolon.
? A star stands for all columns.
? `SELECT * FROM ports;`
! SELECT * FROM ports;
~ cmd /^select \* from ports\s*$/i: The semicolon is missing, so psql still waits. Type `;` and press Enter.
~ cmd /^\\d/: `\d` describes the table. To read the rows you need `SELECT`.
## some > Reading rows
Name the columns that you need, with a comma between them. This is shorter to read, faster over a network, and it keeps data off your screen that you have no business with.
? Replace the star with two names.
? Between the names stands a comma, and no comma after the last one.
? `SELECT name, kind FROM ships;`
! SELECT name, kind FROM ships;
~ cmd /select\s+name\s+kind/i: Without a comma, `kind` becomes a new title for the column `name`. Put a comma between them.
~ cmd /,\s*from/i: There is one comma too many before `FROM`.
## cnt > Reading rows
You never know how big a table is until you ask. `count(*)` lets the server count, and sends you one number instead of all rows. This is the first question for every unknown table.
? There is a function for counting. It stands where the columns stand.
? `count(*)` counts rows.
? `SELECT count(*) FROM shipments;` answers **150**.
! SELECT count(*) FROM shipments;
~ cmd /^select \* from shipments/i: That works, but it prints all rows. Ask for `count(*)` instead of `*`.
~ ans 4: That is the number of tables. How many rows are inside `shipments`?
## lim > Reading rows
`LIMIT` stops after a number of rows. Together with the star it is the quick look at a table: what do the values look like? Which of its rows you get is up to the server, because a table has no order of its own.
? Ask for everything, but add a limit at the end.
? The word is `LIMIT`, and it stands after the table.
? `SELECT * FROM shipments LIMIT 5;`
! SELECT * FROM shipments LIMIT 5;
~ cmd /top\s+5/i: `TOP` belongs to Microsoft SQL Server. PostgreSQL writes `LIMIT 5` at the end.
~ cmd /limit\s+(?!5\b)\d+/i: Good word, other number. The task wants 5 rows.
# When things go differently
## multi > Client and server
A statement ends with a semicolon, not with the Enter key. Until then psql collects your lines and shows the prompt `harbour->`. Long queries are easier to read when every part has its own line.
? Press Enter in the middle of the statement, for example before `FROM`.
? First line: `SELECT name, country`. Second line: `FROM customers;`.
? `SELECT name, country` Enter `FROM customers;` Enter.
! SELECT name, country
! FROM customers;
~ cmd /^select name, country from customers;/i: Right rows, but on one line. Do it again and press Enter before `FROM`.
~ cmd /^select name,? ?country;/i: The semicolon ended the statement too early. Leave it away until the last line.
## err > Reading an error
You will see many errors, and most of them tell you what to do. The mark `^` shows the place, and `HINT` is a guess by the server. Read from the top to the bottom before you change something.
? Type the statement with the mistake exactly as it stands there, and read all lines.
? The last line starts with `HINT`.
? The hint says: Perhaps you meant to reference the column "**ships.name**".
! SELECT nam FROM ships;
~ ans nam: That is the wrong name. The hint in the last line shows the right one.
~ ans hint: Not the word, the column that stands in the hint.
## wide > Too wide for the screen
Wide tables wrap and become hard to read. In the **expanded** view, every row is a block with one line per column. It is made for rows with many columns, when you want to read a single one closely.
? psql has a one-letter command for this view.
? Switch it on with `\x`, then ask for a few customers.
? `\x`, then `SELECT * FROM customers LIMIT 2;`. Or in one step: `SELECT * FROM customers LIMIT 2 \gx`.
! \x
! SELECT * FROM customers LIMIT 2;
! \x
~ if metaLike(/^\\x/): The view is on. Now read some rows of `customers`.
# In a window
## tw > The same in a window
Tablewright is another client for the same server. On the left you see what psql showed with `\dt` and `\d`. A double click opens a table with its rows, its columns, its rules and its definition.
? Close nothing. Open Tablewright from the desktop.
? In the tree on the left, open Tables. Then double click a name.
? Open Tablewright, and double click **customers** in the tree on the left.
~ if tw.connected: You are connected. The table `customers` is in the tree on the left, under Tables. Click it twice.
## twq > The same in a window
The SQL is the same, only the window around it is different. The statement goes into the editor, **Run** sends it, and the grid below shows the rows. A click on a head sorts the rows in the window, without a new question to the server.
? You need a query tab. There is one already, or press **New query**.
? Write a SELECT with two columns, `name` and `capacity`, from `ships`.
? `SELECT name, capacity FROM ships;` in the editor, then press **Run**.
~ if inLike(tablewright, /ships/i): That query ran. The task wants exactly two columns: `name` and `capacity`.
~ if tw.table: The rows of a table are not the editor. Press **New query** and write the statement yourself.
