# Filtering rows

Find exactly the rows that you need. Compare numbers, texts and dates, combine conditions, and learn why NULL makes rows disappear without a word.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/18-databases/02-filtering) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One condition

### 1. Open `harbour`. Show `name` and `capacity` of the ships of the kind `container`

`WHERE` comes after the table. The server checks every row and keeps the ones for which the condition is true. A text stands in single quotes, and it must be exactly the same, big and small letters included.

```
psql harbour
SELECT name, capacity FROM ships WHERE kind = 'container';
```

### 2. Show `name` and `built` of the ships that were built before 2005

Numbers are compared with `<` and `>`, and stand without quotes. `built` is a year, stored as a whole number. Think about the edge: a ship from 2005 is not built **before** 2005.

```
SELECT name, built FROM ships WHERE built < 2005;
```

### 3. Show the `name` of the customers in `United Kingdom` with a credit limit above 5000

`AND` keeps a row only if both sides are true. Each extra condition makes the list shorter. Write each side as a full comparison, with a column, an operator and a value.

```
SELECT name FROM customers WHERE country = 'United Kingdom' AND credit_limit > 5000;
```

### 4. Show the `ref` of all shipments from Hamburg (`DEHAM`) that carry `fish` or `wool`

`AND` is stronger than `OR`. Without brackets, the server first joins Hamburg and fish, and then adds **all** wool of the company. The result looks fine at a quick look, and is wrong. There are only two right rows.

```
SELECT ref FROM shipments WHERE origin = 'DEHAM' AND (cargo = 'fish' OR cargo = 'wool');
```

## Lists, dates and patterns

### 5. Show `name` and `country` of the customers in Norway, Sweden and Denmark. Use a list

`IN` compares one column with a whole list. It means the same as many `OR`, but it is shorter, and there are no brackets to forget.

```
SELECT name, country FROM customers WHERE country IN ('Norway', 'Sweden', 'Denmark');
```

### 6. Show `ref` and `booked_on` of everything that was booked in October 2026

A month is a range with two ends. Take the first day, and stop **before** the first day of the next month. This works for every month, and also for columns with a time of day, such as the ones in logs.

```
SELECT ref, booked_on FROM shipments WHERE booked_on >= '2026-10-01' AND booked_on < '2026-11-01';
```

### 7. One customer has an email address that ends in `harbourline.lab`. What is the name?

`LIKE` compares a text with a pattern. The sign `%` stands for any number of characters. Put it where you do not care what comes. A test account in real data is a classic find: somebody forgot it, and nobody watches it.

- You know the end of the address, not the start.
- The pattern is `'%harbourline.lab'`.

**Answer:** `Test Customer`

### 8. Show the `name` of every customer with the letters `co` in it, big or small

`LIKE` is strict about big and small letters. `ILIKE` is not. A search for people should nearly always use it, because names are typed by people.

```
SELECT name FROM customers WHERE name ILIKE '%co%';
```

### 9. Find the customer `O'Hara Wool`. Which `id` does it have?

The quote ends a text. If the text itself has a quote, write it twice, and the server reads one. If you forget, the prompt changes to `harbour'>`, because the server thinks the text goes on. Ctrl+C gets you out.

- The name has a quote in the middle. How does the server know that the text is not over?
- Write two single quotes in the middle of the name.

**Answer:** `10`

## The missing value

### 10. How many shipments have no ship in the table?

**NULL** means that there is no value. You cannot compare with it, because nobody knows what it is. `= NULL` is never true, so it finds nothing and does not even complain. The right words are `IS NULL`.

- The column is `ship_id`. It is empty when no ship was entered.
- Not `=`, but `IS`.

**Answer:** `12`

### 11. There are 9 ships and 2 of them are at home in `DEHAM`. `WHERE home_port <> 'DEHAM'` finds only 6. Which ship is missing?

Two ships from Hamburg and six from elsewhere make eight. There are nine. For one ship the server cannot say yes and cannot say no, because its value is missing. So both lists leave it out, silently.

- Show the name and the home port of all ships, without a condition.
- One of them has an empty place in the column `home_port`.

**Answer:** `Merlin`

### 12. Show the `name` of all 7 ships that are not at home in `DEHAM`, the forgotten one too

Say what should happen with the unknown ones. Either add them with `OR ... IS NULL`, or use `IS DISTINCT FROM`, which treats NULL like a normal value. In a security report this decides whether the accounts that nobody ever checked are on the list.

```
SELECT name FROM ships WHERE home_port IS DISTINCT FROM 'DEHAM';
```

### 13. Show the `name` of the customers that are not active

A boolean column is a yes or a no by itself, so it needs no comparison. `NOT` turns it around. psql prints `t` for true and `f` for false.

```
SELECT name FROM customers WHERE NOT active;
```
