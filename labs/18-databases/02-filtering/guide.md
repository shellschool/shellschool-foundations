# One condition
## eq > Comparing
`WHERE` comes after the table. The server checks every row and keeps the ones for which the condition is true. A text stands in single quotes, and it must be exactly the same, big and small letters included.
? Open the database first, as in the last lab. Then choose two columns, the table, and a condition.
? The condition is `kind = 'container'`, with single quotes.
? `SELECT name, capacity FROM ships WHERE kind = 'container';`
! psql harbour
! SELECT name, capacity FROM ships WHERE kind = 'container';
~ cmd /=\s*"container"/i: Double quotes are for names of columns. A text needs single quotes: `'container'`.
~ cmd /=\s*'Container'/: Big and small letters matter inside the quotes. The value is `container`.
~ cmd /kind\s*==/i: SQL uses one equals sign for a comparison.
## num > Comparing
Numbers are compared with `<` and `>`, and stand without quotes. `built` is a year, stored as a whole number. Think about the edge: a ship from 2005 is not built **before** 2005.
? The columns are `name` and `built`. The condition compares `built` with a number.
? Smaller than is `<`.
? `SELECT name, built FROM ships WHERE built < 2005;`
! SELECT name, built FROM ships WHERE built < 2005;
~ cmd /built\s*<=\s*2005/i: With `<=` the year 2005 would count too. Here it makes no difference, but the question said before.
~ cmd /built\s*>\s*2005/i: That is the other half, the newer ships.
## and > Combining conditions
`AND` keeps a row only if both sides are true. Each extra condition makes the list shorter. Write each side as a full comparison, with a column, an operator and a value.
? Two conditions, one word between them.
? `country = 'United Kingdom'` and `credit_limit > 5000`. The question wants only the name.
? `SELECT name FROM customers WHERE country = 'United Kingdom' AND credit_limit > 5000;`
! SELECT name FROM customers WHERE country = 'United Kingdom' AND credit_limit > 5000;
~ cmd /country\s*=\s*'(UK|England|Great Britain)'/i: Look how the country is written in the table: `United Kingdom`.
~ cmd /'5000'|5[.,]000\b/: Write the number without quotes and without a dot: `5000`.
## or > Combining conditions
`AND` is stronger than `OR`. Without brackets, the server first joins Hamburg and fish, and then adds **all** wool of the company. The result looks fine at a quick look, and is wrong. There are only two right rows.
? There are three conditions. Two of them belong together.
? Put brackets around the two kinds of cargo, or use a list with `IN`.
? `SELECT ref FROM shipments WHERE origin = 'DEHAM' AND (cargo = 'fish' OR cargo = 'wool');`
! SELECT ref FROM shipments WHERE origin = 'DEHAM' AND (cargo = 'fish' OR cargo = 'wool');
~ cmd /'fish'\s+or\s+cargo\s*=\s*'wool'\s*;/i: Look at the wool: it comes from everywhere. Put brackets around the two kinds of cargo.
~ cmd /'fish'\s+or\s+'wool'/i: Each side of `OR` must be a full comparison: `cargo = 'fish' OR cargo = 'wool'`. The list form is `cargo IN ('fish', 'wool')`.
# Lists, dates and patterns
## inn > Combining conditions
`IN` compares one column with a whole list. It means the same as many `OR`, but it is shorter, and there are no brackets to forget.
? After `IN` comes a list in brackets, with commas.
? Each country is a text, so each one has its own single quotes.
? `SELECT name, country FROM customers WHERE country IN ('Norway', 'Sweden', 'Denmark');`
! SELECT name, country FROM customers WHERE country IN ('Norway', 'Sweden', 'Denmark');
~ cmd /or\s+country/i: The rows are right. Now do it with a list: `country IN (...)`.
~ cmd /in\s*\(\s*'[^']*,[^']*'\s*\)/i: Every country needs its own quotes: `('Norway', 'Sweden')`.
## date > Dates
A month is a range with two ends. Take the first day, and stop **before** the first day of the next month. This works for every month, and also for columns with a time of day, such as the ones in logs.
? Two conditions on `booked_on`: one for the start, one for the end.
? The start is `>= '2026-10-01'`. The end is the first day that no longer counts.
? `SELECT ref, booked_on FROM shipments WHERE booked_on >= '2026-10-01' AND booked_on < '2026-11-01';`
! SELECT ref, booked_on FROM shipments WHERE booked_on >= '2026-10-01' AND booked_on < '2026-11-01';
~ cmd /[<>=]\s*2026-1/: Without quotes, `2026-10-01` is a calculation: 2026 minus 10 minus 1. Put it in single quotes.
~ cmd /booked_on\s*>=?\s*'2026-10-01'\s*;/i: That has no end, so November is in it too. Add a second condition.
~ cmd /like/i: A date is not a text. Compare it with `>=` and `<`.
## like > Searching in texts
`LIKE` compares a text with a pattern. The sign `%` stands for any number of characters. Put it where you do not care what comes. A test account in real data is a classic find: somebody forgot it, and nobody watches it.
? You know the end of the address, not the start.
? The pattern is `'%harbourline.lab'`.
? `SELECT name FROM customers WHERE email LIKE '%harbourline.lab';` shows **Test Customer**.
! SELECT name FROM customers WHERE email LIKE '%harbourline.lab';
~ cmd /\*harbour/i: The star is for file names. In SQL the sign is `%`.
~ cmd /email\s*=\s*'%/i: With `=` the percent sign is only a percent sign. Use `LIKE`.
## ilike > Searching in texts
`LIKE` is strict about big and small letters. `ILIKE` is not. A search for people should nearly always use it, because names are typed by people.
? The letters can stand anywhere, so you need the sign on both sides.
? The pattern is `'%co%'`. Use the word that does not care about big letters.
? `SELECT name FROM customers WHERE name ILIKE '%co%';`
! SELECT name FROM customers WHERE name ILIKE '%co%';
~ cmd /name\s+like\s+'%co%'/i: That finds only small letters. Copper & Sons is missing. Use `ILIKE`.
~ cmd /ilike\s+'co%'/i: That finds names that **start** with co. Put a `%` in front as well.
## quote > Comparing
The quote ends a text. If the text itself has a quote, write it twice, and the server reads one. If you forget, the prompt changes to `harbour'>`, because the server thinks the text goes on. Ctrl+C gets you out.
? The name has a quote in the middle. How does the server know that the text is not over?
? Write two single quotes in the middle of the name.
? `SELECT id FROM customers WHERE name = 'O''Hara Wool';` shows **10**.
! SELECT id FROM customers WHERE name = 'O''Hara Wool';
~ cmd /'O'Hara/: The text ends after the O. Write that quote twice: `'O''Hara Wool'`. If the prompt is `harbour'>`, press Ctrl+C first.
~ cmd /'O\\'/: The backslash works in other languages. In SQL the quote is written twice.
# The missing value
## nul > NULL, the missing value
**NULL** means that there is no value. You cannot compare with it, because nobody knows what it is. `= NULL` is never true, so it finds nothing and does not even complain. The right words are `IS NULL`.
? The column is `ship_id`. It is empty for shipments that wait for a ship.
? Not `=`, but `IS`.
? `SELECT count(*) FROM shipments WHERE ship_id IS NULL;` shows **12**.
! SELECT count(*) FROM shipments WHERE ship_id IS NULL;
~ ans 0: `= NULL` always finds 0 rows. Write `IS NULL`.
~ cmd /=\s*null/i: A comparison with NULL is never true. Write `IS NULL`.
~ ans 138: That is the number of shipments that have a ship.
## gone > NULL, the missing value
Two ships from Hamburg and six from elsewhere make eight. There are nine. For one ship the server cannot say yes and cannot say no, because its value is missing. So both lists leave it out, silently.
? Show the name and the home port of all ships, without a condition.
? One of them has an empty place in the column `home_port`.
? `SELECT name FROM ships WHERE home_port IS NULL;` shows **Merlin**.
! SELECT name, home_port FROM ships;
~ ans Osprey: Osprey is at home in Hamburg. Look for the ship without any home port.
~ ans Heron: Heron is at home in Hamburg. Look for the ship without any home port.
## safe > NULL, the missing value
Say what should happen with the unknown ones. Either add them with `OR ... IS NULL`, or use `IS DISTINCT FROM`, which treats NULL like a normal value. In a security report this decides whether the accounts that nobody ever checked are on the list.
? You need the six ships of before, or the one with no port.
? `home_port <> 'DEHAM' OR home_port IS NULL`
? `SELECT name FROM ships WHERE home_port <> 'DEHAM' OR home_port IS NULL;`
! SELECT name FROM ships WHERE home_port IS DISTINCT FROM 'DEHAM';
~ cmd /<>\s*'DEHAM'\s*;|!=\s*'DEHAM'\s*;/i: That still gives 6. Add the ship with the missing value.
~ cmd /and\s+home_port\s+is\s+null/i: No row can be both. The word between the two conditions is `OR`.
## not > Combining conditions
A boolean column is a yes or a no by itself, so it needs no comparison. `NOT` turns it around. psql prints `t` for true and `f` for false.
? The column `active` is true or false.
? Put one word in front of the column.
? `SELECT name FROM customers WHERE NOT active;`
! SELECT name FROM customers WHERE NOT active;
~ cmd /active\s*=\s*0/i: PostgreSQL does not mix numbers and booleans. Write `NOT active`, or `active = false`.
