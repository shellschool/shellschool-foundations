# In order
## ord > Sorting
A table has no order of its own. If the order matters, you must ask for it with `ORDER BY` and a column. The smallest value comes first, and for a year that is the oldest.
? The last part of the statement says what to sort by.
? `ORDER BY built` goes after the table.
? `SELECT name, built FROM ships ORDER BY built;`
! psql harbour
! SELECT name, built FROM ships ORDER BY built;
~ cmd /order by built desc/i: That is the newest first. Leave `DESC` away.
~ cmd /sort by/i: The words are `ORDER BY`.
## top > The first rows
Sort downwards and stop after a few rows: that is every top list in the world. The largest files, the accounts with most failed logins, the biggest transfers. `LIMIT` always works after the sort.
? You need two things: a sort from high to low, and a limit.
? Downwards is `DESC`, and it stands right after the column.
? `SELECT ref, price FROM shipments ORDER BY price DESC LIMIT 3;`
! SELECT ref, price FROM shipments ORDER BY price DESC LIMIT 3;
~ cmd /limit\s+3\s+order/i: The limit is the very last part. First `ORDER BY`, then `LIMIT`.
~ cmd /order by price\s+limit/i: Those are the cheapest. Add `DESC` after the column.
## two > Sorting
With two columns after `ORDER BY`, the second one breaks a tie in the first one. All people of one team stand together, and inside the team they are in the order of the alphabet.
? Name both columns after `ORDER BY`, with a comma.
? The first column is the one that matters most.
? `SELECT team, last_name FROM staff ORDER BY team, last_name;`
! SELECT team, last_name FROM staff ORDER BY team, last_name;
~ cmd /order by last_name,\s*team/i: The order of the two is the wrong way round. The team comes first.
~ cmd /order by team\s*;/i: Good start. Inside a team the names are still mixed. Add the second column.
## last > Sorting
PostgreSQL treats a missing value as the largest one. Sorted downwards, the shipments that never arrived stand on top. That surprises everybody once. Filter them out, or send them to the end with `NULLS LAST`.
? Try the simple way first, and look at the dates that you get.
? The first rows have no date at all. Add a condition, or say where the empty ones go.
? `SELECT ref, delivered_on FROM shipments WHERE delivered_on IS NOT NULL ORDER BY delivered_on DESC LIMIT 5;`
! SELECT ref, delivered_on FROM shipments ORDER BY delivered_on DESC NULLS LAST LIMIT 5;
~ cmd /order by delivered_on desc\s+limit/i: The dates are empty, because NULL comes first here. Add `NULLS LAST` after `DESC`.
~ cmd /order by booked_on/i: The question is about the day of the delivery: `delivered_on`.
## page > The first rows
`OFFSET` jumps over rows before `LIMIT` starts to count. That is how a web page shows page 2. It only works together with a sort, or else the pages could overlap.
? The first page has 5 rows. How many do you jump over to see the second one?
? `LIMIT 5` and `OFFSET 5`.
? `SELECT id, name FROM customers ORDER BY id LIMIT 5 OFFSET 5;`
! SELECT id, name FROM customers ORDER BY id LIMIT 5 OFFSET 5;
~ cmd /offset\s+6/i: `OFFSET` is the number of rows to skip, not the first row to show. Skip 5.
~ cmd /id\s+(between|>|>=)/i: That works as long as no number is missing. Do it with `LIMIT` and `OFFSET`, as a page would.
# New from old
## dist > Removing duplicates
`DISTINCT` keeps each value once. Inside `count( )` it counts how many different values there are. It is the quickest way to learn what a column can contain, and to find a value that should not be there.
? `count(*)` counts rows. You want to count different values.
? Put `DISTINCT` and the column between the brackets.
? `SELECT count(DISTINCT cargo) FROM shipments;` shows **15**.
! SELECT count(DISTINCT cargo) FROM shipments;
~ ans 150: That is the number of shipments. How many **different** cargoes are there?
~ cmd /distinct count/i: The word goes inside the brackets: `count(DISTINCT cargo)`.
## calc > New columns
You can calculate with columns, and you can sort by the result, even if you do not show it. `price` is a `numeric` with cents, so the division keeps its places. Two whole numbers would lose them.
? Sort by the result of a division.
? `ORDER BY price / weight_kg DESC LIMIT 1`
? `SELECT ref, price / weight_kg AS per_kg FROM shipments ORDER BY per_kg DESC LIMIT 1;` shows **HB-26-0056**.
! SELECT ref, round(price / weight_kg, 2) AS per_kg FROM shipments ORDER BY price / weight_kg DESC LIMIT 3;
~ ans HB-26-0079: That one has the highest price. The question is about the price for each kilogram.
~ cmd /weight_kg\s*\/\s*price/i: That is kilograms per coin. Turn the division around.
## alias > New columns
Two bars join texts. The space between the names is a text of its own, in quotes. With `AS` you give the new column a name. Programs that read your result look for that name.
? Three parts: the first name, a space, the last name.
? `first_name || ' ' || last_name`, and then `AS name`.
? `SELECT first_name || ' ' || last_name AS name FROM staff;`
! SELECT first_name || ' ' || last_name AS name FROM staff;
~ cmd /first_name\s*\|\|\s*last_name/i: The names stick together. Put a text with one space between them: `' '`.
~ cmd /first_name\s*\+/i: `+` is for numbers. Texts are joined with `||`.
~ cmd /as\s+'name'/i: After `AS` comes a name, not a text. Leave the quotes away.
## mail > Useful functions
A function takes a value and returns a new one. `lower` makes small letters. Functions and `||` can be mixed as you like. Look at the result: a column that is built the same way for everybody is also easy to guess for a stranger.
? Change the first name first, then join the rest.
? The function is `lower( )`, and the rest is a fixed text in quotes.
? `SELECT lower(first_name) || '@harbourline.lab' AS email FROM staff;`
! SELECT lower(first_name) || '@harbourline.lab' AS email FROM staff;
~ cmd /lower\([^)]*harbourline/i: That works too, but check the name of the column: it must be `email`.
~ cmd /select\s+first_name\s*\|\|\s*'@/i: The first letter is still big. Put the name into `lower( )`.
# For people
## years > Calculating with dates
Never write today's date into a query that somebody will run again. `current_date` is always right. An `interval` is a length of time, and you can take it away from a date.
? What was the date ten years ago? Let the server work it out.
? `current_date - interval '10 years'`
? `SELECT first_name FROM staff WHERE hired < current_date - interval '10 years';`
! SELECT first_name FROM staff WHERE hired < current_date - interval '10 years';
~ cmd /hired\s*<\s*'\d{4}/i: That is right only today. Calculate the date from `current_date`.
~ cmd /hired\s*>\s*current_date/i: That gives the newer colleagues. More than ten years ago means **smaller** than that date.
## case > Deciding in a column
`CASE` chooses a value for each row. The first condition that is true wins, and `ELSE` takes the rest. Close it with `END`, then give the column its name.
? The parts are `CASE WHEN ... THEN ... ELSE ... END`.
? The condition is `capacity >= 15000`. The two results are texts, in quotes.
? `SELECT name, CASE WHEN capacity >= 15000 THEN 'large' ELSE 'small' END AS size FROM ships;`
! SELECT name, CASE WHEN capacity >= 15000 THEN 'large' ELSE 'small' END AS size FROM ships;
~ cmd /case when(?!.*\bend\b)/i: `CASE` must be closed with `END`.
~ cmd /capacity\s*>\s*15000/i: From 15000 **on** means that 15000 counts as large: `>=`.
## csv > Into a file
`\copy` runs a query and writes the rows into a file on your computer. `CSV` is the form with commas, `HEADER` adds the names of the columns. From this moment on, nobody but you protects that list of addresses.
? psql has a backslash command for copying. The query goes into brackets.
? After the query comes `TO`, the name of the file in quotes, and `CSV HEADER`.
? `\copy (SELECT name, email FROM customers) TO 'customers.csv' CSV HEADER`
! \copy (SELECT name, email FROM customers) TO 'customers.csv' CSV HEADER
~ if has(/home/learner/customers.csv, /^Northwind/): The file is there, but without the line of names. Add `HEADER` at the end.
~ if exists(/home/learner/result.csv): Tablewright calls its file `result.csv`. Rename it in the terminal with `mv result.csv customers.csv`.
~ cmd /^\s*copy\s/i: Without the backslash the **server** writes the file, and you may not do that. Use `\copy`, on one line.
