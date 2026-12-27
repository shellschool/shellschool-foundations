# Cut, sort and count

The classic chain of small tools. Turn 2,000 log lines into a top list, compare two days, and join two lists that belong together.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/05-count) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The top list

### 1. Cut the first column out of `access.log`: the addresses. Which address sent the most requests?

This chain is worth learning by heart. It cuts out one column, sorts it so that equal lines meet, counts them, and sorts by the number. Build it step by step and look at the result each time.

- First `cut -d' ' -f1 access.log | head`. Do you see only addresses?
- Then add `sort`, then `uniq -c`, then `sort -rn`, and at the end `head`.

**Answer:** `192.0.2.83`

### 2. How many different addresses are in the log?

"Requests" and "visitors" are two different numbers. One address with a thousand requests is not a thousand visitors. `sort -u` leaves each value once.

- The same column as before, but this time each address only once.
- `sort -u`, and then count the lines.

**Answer:** `37`

### 3. Count the status codes (column 9). How many requests ended with 404?

The status code tells you how a request ended: 200 is fine, 404 means that the page does not exist, 5xx means that the server had a problem. A summary of the codes is the pulse of a web server.

- The code is field 9 if you split at spaces.
- The same chain as in the first task, only with another field.

**Answer:** `277`

### 4. Who gets most of these 404? Count the addresses of these lines only

Normal visitors click on links that exist. Somebody with a hundred 404s is trying addresses by guessing: a scan for forgotten files and admin pages. So filter first, then count.

- First only the lines with `404`, then the chain.
- Put a space on both sides of 404, so that you match the column.

**Answer:** `203.0.113.77`

### 5. The last part in quotes is the program of the visitor. How many different programs are there?

Browsers send their name with each request, the **user agent**. It has spaces inside, so splitting at spaces tears it apart. Split at the quote sign, and it is one clean field. Tools such as scanners often give themselves away here.

- The separator is `"`. Put it in single quotes for the shell.
- `cut -d'"' -f6 access.log` shows only the programs. Then each one once.

**Answer:** `8`

### 6. Sort the log by the size of the answer (column 10). Which path sent the most data?

An attacker who takes data away leaves big answers in the log. Sort by the column with the size and look at the end of the list. This finds what you would never see by reading.

- `sort` can sort by a column: `-k10,10`. And it should compare numbers.
- `sort -k10,10n access.log | tail -3`. The last line is the biggest.

**Answer:** `/export/customers.csv`

### 7. On 18 November, which hour had the most requests?

The time looks like `[18/Nov/2026:09:09:02`. Split at colons, and the second field is the hour. A quiet company with many requests in the middle of the night deserves a closer look.

- First take only the lines of 18/Nov. Then split at the colon.
- `cut -d: -f2`, and then the chain for counting.

**Answer:** `02`

### 8. Save the ten busiest addresses with their numbers to `~/top10.txt`, the biggest first

Now keep a result. A file with a clear name helps you and everybody who reads your report later.

```
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head > ~/top10.txt
```

## Order and cleaning

### 9. `folders.txt` shows how much space each folder takes. Sort it properly. Which folder is the third biggest?

For a person, 1.2G is more than 640M. For `sort -n`, it is less, because 1 is smaller than 640. `-h` stands for human: it understands K, M and G.

- There is an option for sizes that people can read.
- `sort -h folders.txt`, and `-r` turns it around.

**Answer:** `/srv/share`

### 10. Sort `blocked.txt` so that .9 comes before .23, and save it as `~/blocked-sorted.txt`

Addresses are numbers with dots between them. A normal sort puts .100 before .9. `-V` was made for version numbers, and it works for addresses too.

```
sort -V blocked.txt > ~/blocked-sorted.txt
```

### 11. The firewall wants them in one line with commas between them. Write it to `~/blocked-line.txt`

Many programs want a list in one line. `paste -s` joins all lines, and `-d,` puts a comma between them, but not at the end. That is why it is better than `tr` here.

```
paste -sd, blocked.txt > ~/blocked-line.txt
```

### 12. In `logins.txt`, people write their names as they like. How many logins did `mary` really have?

Data from people is messy. If you count before you clean, one person becomes three. `tr` changes every capital letter into a small one, and then the numbers are right.

- `tr` replaces characters. It reads from standard input, so use `<`.
- `tr A-Z a-z < logins.txt`, and then count as usual.

**Answer:** `8`

## Two lists

### 13. One badge number in `printed-badges.txt` was printed twice. Which one?

Each badge should exist once. If a number was printed twice, two people can open the same doors, and the log cannot tell them apart. `uniq -d` shows exactly these cases.

- Sort first. Then `uniq` has an option that shows only repeated lines.
- The option is `-d`, for duplicate.

**Answer:** `4502`

### 14. `seen-monday.txt` and `seen-tuesday.txt` list the computers on our network. How many were there on Tuesday but not on Monday?

What is new on the network? That is often the best question of the morning. `comm` compares two sorted lists. With `-13` you hide what is only in the first one, and what is in both.

- Both lists must be sorted. `<(sort file)` does that on the way.
- `comm` prints three columns. You want only the second one, so hide 1 and 3.

**Answer:** `4`

### 15. `people.csv` has numbers and names, `badges.csv` has badges and the numbers of people. Join them. Which badge belongs to nobody?

One file knows names, the other one knows badges, and the number of the person connects them. `-v 2` prints the lines of the second file that found no partner. A badge without an owner is a key that nobody is responsible for.

- Sort `people.csv` by its first column, and `badges.csv` by its second one: `sort -t, -k2,2 badges.csv`.
- `join -t, -1 1 -2 2` compares field 1 of the first file with field 2 of the second one. `-v 2` shows what is left over in file 2.

**Answer:** `4599`
