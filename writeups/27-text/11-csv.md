# CSV done right

The simplest format of all, and the most misread one. Names with commas, cells with line ends, a sum that is a hundred times too big, and a formula that steals data.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/11-csv) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look at the table

### 1. `wc -l customers.csv` says 14. How many customers are really in the file?

A value in quotes may contain a line end. So one customer can take two lines, and the header is a line too. `csvstat` understands the quotes and counts rows, not lines.

- Open the file with `cat`. One of the customers has a note over two lines.
- `csvstat` has an option that prints only the number of rows.

**Answer:** `12`

### 2. Show `customers.csv` as a table that people can read

`csvlook` draws a table in the terminal. That is a quick look without a spreadsheet, and it is safer: nothing in the file is run, whatever it contains.

```
csvlook customers.csv
```

### 3. `cut -d, -f3` gives wrong results here. Write the column `email` to `~/emails.txt`, with a tool that understands quotes

`cut` sees a comma and cuts, also in the middle of "Lawson, Burke Ltd". Then an address of a customer disappears, and nobody notices. `csvcut` takes columns by name and respects the quotes.

```
csvcut -c email customers.csv > ~/emails.txt
```

### 4. Write only the customers from Germany (`DE`) to `~/de.csv`, still as CSV with the header

grep would find DE anywhere in the line, and lose the header. `csvgrep` looks only into one column and keeps the first line, so the result is a complete CSV file again.

```
csvgrep -c country -m DE customers.csv > ~/de.csv
```

## Semicolons and commas

### 5. `orders.csv` comes from another program and has semicolons. Write a version with commas to `~/orders-std.csv`

Spreadsheets in many countries write semicolons, because the comma is needed for the decimals. `csvformat` reads one form and writes the other one. It puts the amounts into quotes, because they contain a comma.

```
csvformat -d ';' orders.csv > ~/orders-std.csv
```

### 6. What is the sum of all orders, with two decimals? Careful: the comma in the amounts is a decimal sign

This mistake has cost real money. `csvstat` takes the comma for a thousands separator and gives you eleven million, without any warning. So replace it with a dot, or name the language. And always compare the result with a few rows of the file.

- Look at the biggest amounts. Can 40 orders make eleven million?
- With awk: `sub(/,/, ".", $3)` replaces the comma, then add up as usual. The separator is `-F';'`.

**Answer:** `110233.81`

## Repair and join

### 7. `import.csv` should have three columns. How many rows are broken?

The program that wrote this file forgot the quotes. Two names contain a comma, so their rows have one column too many, and a part of the name slips into the next column. Counting columns finds them.

- How many columns does the header have? Which rows have another number?
- `awk -F, 'NF != 3' import.csv` prints the rows that do not have three.

**Answer:** `2`

### 8. Repair them. Write a correct version to `~/import-fixed.csv`

Only the quotes are missing. You can set them in an editor or with sed, where `&` stands for the text that was found. Do not remove the commas: they belong to the names.

```
sed -e 's/Lawson, Burke Ltd/"&"/' -e 's/Miller, Sons & Co\./"&"/' import.csv > ~/import-fixed.csv
csvlook ~/import-fixed.csv
```

### 9. One order belongs to a customer that does not exist. What is its number?

An order without a customer is a mistake or a fraud. `--left` keeps every order, even if no customer fits, and then the name of the company is empty. An empty cell matches the pattern `^$`.

- Use your file `~/orders-std.csv`. The columns are called `customer` in one file and `id` in the other one.
- `csvjoin --left -I -c customer,id ~/orders-std.csv customers.csv`, and then look for an empty company.

**Answer:** `7018`

## When a table attacks

### 10. In `customers.csv`, one cell would send data to a stranger when somebody opens the file and clicks. What is the id of this customer?

Somebody typed a formula into the field for notes. In a spreadsheet, it looks like a link to an open invoice. It takes the content of another cell with it. Whoever opens the export and clicks sends data to a stranger, from inside of the company.

- Look for notes that begin with an equals sign.
- `csvgrep -c note -r '^=' customers.csv` shows two of them. Which one has a web address in it?

**Answer:** `3011`

### 11. Disarm the file: write `~/customers-safe.csv`, in which every cell that begins with `=` has a `'` in front of it. Nothing else changes

With a `'` in front, the spreadsheet shows the text and does not calculate. The cell may begin with a quote sign of the CSV format, so the `'` has to stand behind it. A good export does this by itself. Tell the developers.

```
sed -E "s/,(\"?)=/,\1'=/" customers.csv > ~/customers-safe.csv
```

### 12. The new website wants JSON. Convert `customers.csv` to `~/customers.json`

From one format to the next: the header becomes the keys, each row becomes an object. The quotes are translated too, `""` in CSV becomes `\"` in JSON. By hand, you would get this wrong.

```
csvjson -i 2 customers.csv > ~/customers.json
```
