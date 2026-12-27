# Look at the table
## count > Rules that few people know
A value in quotes may contain a line end. So one customer can take two lines, and the header is a line too. `csvstat` understands the quotes and counts rows, not lines.
? Open the file with `cat`. One of the customers has a note over two lines.
? `csvstat` has an option that prints only the number of rows.
? `csvstat --count customers.csv` prints **12**.
~ ans 13: You left out the header. But one note goes over two lines, so there is one customer less.
~ ans 14: These are lines. The header is one of them, and one note takes two.
## look > csvkit
`csvlook` draws a table in the terminal. That is a quick look without a spreadsheet, and it is safer: nothing in the file is run, whatever it contains.
? The command is called csvlook.
? Give it the name of the file.
? `csvlook customers.csv`
! csvlook customers.csv
~ cmd /^column -s,/: `column` also splits at commas inside of quotes. Use `csvlook`.
## mails > csvkit
`cut` sees a comma and cuts, also in the middle of "Lindqvist, Berg AB". Then an address of a customer disappears, and nobody notices. `csvcut` takes columns by name and respects the quotes.
? First compare: `cut -d, -f3 customers.csv`. Which line is wrong?
? `csvcut -c` takes the name of a column.
? `csvcut -c email customers.csv > ~/emails.txt`
! csvcut -c email customers.csv > ~/emails.txt
~ if has(/home/learner/emails.txt, /Berg AB"/): Here you see it: a piece of a name instead of an address. Use `csvcut -c email`.
~ if has(/home/learner/emails.txt, /then send/): The note over two lines got into it. Use `csvcut -c email`.
## german > csvkit
grep would find DE anywhere in the line, and lose the header. `csvgrep` looks only into one column and keeps the first line, so the result is a complete CSV file again.
? Choose rows by the column `country`.
? `-c` names the column, `-m` the text.
? `csvgrep -c country -m DE customers.csv > ~/de.csv`
! csvgrep -c country -m DE customers.csv > ~/de.csv
~ if exists(/home/learner/de.csv) && !has(/home/learner/de.csv, /^id,/): The header is missing. `csvgrep` keeps it.
~ if has(/home/learner/de.csv, /^\| /): That is a table for the screen. Leave out `csvlook`.
# Semicolons and commas
## sep > Other separators
Spreadsheets in many countries write semicolons, because the comma is needed for the decimals. `csvformat` reads one form and writes the other one. It puts the amounts into quotes, because they contain a comma.
? Say which separator the file has: `-d ';'`. The quotes are for the shell.
? `csvformat` writes commas if you do not say anything else.
? `csvformat -d ';' orders.csv > ~/orders-std.csv`
! csvformat -d ';' orders.csv > ~/orders-std.csv
~ if has(/home/learner/orders-std.csv, /\d,\d+,\d+,\d\d,\d\d\./): You replaced every semicolon, but the amounts have a comma too. Now there is one column too many. `csvformat` sets the quotes.
~ if has(/home/learner/orders-std.csv, /;/): There are still semicolons. Tell csvformat about them: `-d ';'`.
~ cmd /-d ; /: The shell takes the semicolon as the end of the command. Put it into quotes: `-d ';'`.
## sum > Other separators
This mistake has cost real money. `csvstat` takes the comma for a thousands separator and gives you eleven million, without any warning. So replace it with a dot, or name the language. And always compare the result with a few rows of the file.
? Look at the biggest amounts. Can 40 orders make eleven million?
? With awk: `sub(/,/, ".", $3)` replaces the comma, then add up as usual. The separator is `-F';'`.
? `csvstat --sum -c amount -L de_DE orders.csv`, or awk as in the lesson. The sum is **110233.81**.
~ ans 11,023,381: Exactly a hundred times too big! The comma was read as a thousands separator. Use awk, or `-L de_DE`.
~ ans 11023381: Exactly a hundred times too big! The comma was read as a thousands separator. Use awk, or `-L de_DE`.
~ ans 110214: awk stopped at the comma and lost the cents. Replace it with a dot first: `sub(/,/, ".", $3)`.
# Repair and join
## bad > Broken rows
The program that wrote this file forgot the quotes. Two names contain a comma, so their rows have one column too many, and a part of the name slips into the next column. Counting columns finds them.
? How many columns does the header have? Which rows have another number?
? `awk -F, 'NF != 3' import.csv` prints the rows that do not have three.
? It prints the rows of Lindqvist and Müller. These are **2**.
~ ans 3: The Blue Anchor has strange quotes, but they are right, and it has three columns.
## fix > Broken rows
Only the quotes are missing. You can set them in an editor or with sed, where `&` stands for the text that was found. Do not remove the commas: they belong to the names.
? `cp import.csv ~/import-fixed.csv`, and then repair the copy with nano or in the Text Editor. Or use sed.
? The two names need double quotes around them, from the first letter to the last.
? `sed -e 's/Lindqvist, Berg AB/"&"/' -e 's/Müller, Söhne & Co\./"&"/' import.csv > ~/import-fixed.csv`
! sed -e 's/Lindqvist, Berg AB/"&"/' -e 's/Müller, Söhne & Co\./"&"/' import.csv > ~/import-fixed.csv
! csvlook ~/import-fixed.csv
~ if exists(/home/learner/import-fixed.csv) && has(/home/learner/import-fixed.csv, /Lindqvist Berg/): You removed the comma. It is a part of the name. Put quotes around it instead.
~ if exists(/home/learner/import-fixed.csv) && has(/home/learner/import-fixed.csv, /3007,M/): Müller, Söhne & Co. still needs its quotes.
~ if exists(/home/learner/import-fixed.csv) && has(/home/learner/import-fixed.csv, /3002,L/): Lindqvist, Berg AB still needs its quotes.
## ghost > Join
An order without a customer is a mistake or a fraud. `--left` keeps every order, even if no customer fits, and then the name of the company is empty. An empty cell matches the pattern `^$`.
? Use your file `~/orders-std.csv`. The columns are called `customer` in one file and `id` in the other one.
? `csvjoin --left -I -c customer,id ~/orders-std.csv customers.csv`, and then look for an empty company.
? `csvjoin --left -I -c customer,id ~/orders-std.csv customers.csv | csvgrep -c company -r '^$'` shows order **7018**.
~ ans 3099: That is the number of the customer who does not exist. The order stands in front of it.
~ cmd /^csvjoin (?!.*--(left|outer))/: Without `--left`, the order without a customer simply disappears.
# When a table attacks
## evil > A table that attacks
Somebody typed a formula into the field for notes. In a spreadsheet, it looks like a link to an open invoice. It takes the content of another cell with it. Whoever opens the export and clicks sends data to a stranger, from inside of the company.
? Look for notes that begin with an equals sign.
? `csvgrep -c note -r '^=' customers.csv` shows two of them. Which one has a web address in it?
? The cell with `=HYPERLINK(...)` belongs to customer **3011**.
~ ans 3008: This one only calculates 2+5. Perhaps somebody was testing whether formulas work. Look for the one with a web address.
## safe > A table that attacks
With a `'` in front, the spreadsheet shows the text and does not calculate. The cell may begin with a quote sign of the CSV format, so the `'` has to stand behind it. A good export does this by itself. Tell the developers.
? A cell begins after a comma, perhaps with a `"`. Then comes the `=`.
? With sed: find `,("?)=` and write `,\1'=`. Use double quotes around the command, because it contains a single quote.
? `sed -E "s/,(\"?)=/,\1'=/" customers.csv > ~/customers-safe.csv`
! sed -E "s/,(\"?)=/,\1'=/" customers.csv > ~/customers-safe.csv
~ if has(/home/learner/customers-safe.csv, /u'=/): You also changed an equals sign in the middle of the address. Only the start of a cell counts.
~ if has(/home/learner/customers-safe.csv, /'"=/): The `'` stands before the quote sign, so the quote is now a part of the text. It belongs behind it: `"'=`.
~ if exists(/home/learner/customers-safe.csv) && !has(/home/learner/customers-safe.csv, /HYPERLINK/): The cell is gone. It should stay, but as harmless text.
## json > csvkit
From one format to the next: the header becomes the keys, each row becomes an object. The quotes are translated too, `""` in CSV becomes `\"` in JSON. By hand, you would get this wrong.
? The program is called csvjson.
? `-i 2` makes it readable. Then send the result to a file.
? `csvjson -i 2 customers.csv > ~/customers.json`. Test it with `jq . ~/customers.json`.
! csvjson -i 2 customers.csv > ~/customers.json
~ if exists(/home/learner/customers.json) && !json(/home/learner/customers.json): This is not valid JSON. Test it with `jq . ~/customers.json`.
