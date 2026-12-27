# Big files without waiting

A log with 40,000 lines is the small sister of one with 400 million. Learn habits that work for both, find a bad half hour, and measure what users really feel.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/14-big-files) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look, but do not open

### 1. Before you touch it: how big is `requests.log`, in a form for people?

Ask for the size before you do anything else. It costs nothing, and it decides which tools you can use. `-h` stands for human: K, M and G instead of a long number.

- The long list of `ls` shows the size.
- `-l` for long, `-h` for sizes that people can read.

**Answer:** `2.0M`

### 2. Look at the first and the last line only. When does the log end?

`head` reads a few lines and stops. `tail` jumps to the end and does not read what is in between. So both answer at once, even with a file that does not fit into memory.

- One command for each end, with one line each.
- `head -n 1 requests.log` and `tail -n 1 requests.log`.

**Answer:** `08:35:36`

### 3. Take a fair sample: 100 random lines, saved to `~/sample.txt`

You want to know what the lines look like, not only the first ones. `shuf` picks lines from the whole file by chance, so quiet and busy hours are both in it.

```
shuf -n 100 requests.log > ~/sample.txt
```

### 4. Find the first line with the status 503, and let grep stop there. At what time was it?

If you need only the first match, grep does not have to read the rest. With a huge file, this is the difference between a blink and a coffee break.

- There is an option that stops after a number of matches.
- `-m 1` stops after the first one. Put spaces around 503, so that only the status counts.

**Answer:** `06:24:55`

## Count without sorting

### 5. How many different clients (column 3) are in the log? Do it with one awk program, without sorting

`sort -u | wc -l` has to sort 40,000 lines, only to count. awk keeps a drawer for each client and reads the file once. With a billion lines, that is the difference between minutes and hours.

- `!s[$3]++` is true for the first line of each client.
- Count these lines with `{n++}`, and print the number at the `END`.

**Answer:** `381`

### 6. Which client sends by far the most requests?

First count, then sort: instead of 40,000 lines, `sort` gets only a few hundred. One client stands out. It could be a broken program that asks again and again, or somebody who collects data.

- One array: `c[$3]++`. At the end, print all drawers.
- Behind the program comes `| sort -rn | head -3`.

**Answer:** `c-0417`

## Divide

### 7. Cut the log into pieces of 10,000 lines each: `~/parts/part_00`, `part_01` and so on

Pieces can be copied, sent, or worked on at the same time. `-d` gives them numbers. Make the folder first, because split does not do it.

```
mkdir -p ~/parts
split -l 10000 -d requests.log ~/parts/part_
```

### 8. Count the server errors (status 500 to 599) in every piece. Which piece is the bad one?

grep reads several files and prints a number for each. If one piece has thirty times as many errors as the others, you know where to look closer. This is how you search in something huge: divide, measure, choose, divide again.

- `grep -c` with all pieces: `~/parts/*`.
- The status stands before the client: `' 5[0-9]{2} c-'` with `-E`.

**Answer:** `part_02`

### 9. In which hour did most of these errors happen?

Now one step closer. The hour stands in the first column, from character 12 on. So the users were right: something happened in the evening, and it lasted a little more than an hour.

- Condition: `$2 >= 500`. Count per hour.
- The hour is `substr($1, 12, 2)`.

**Answer:** `21`

## What users feel

### 10. Column 6 is the time of each answer in milliseconds. Which path is the slowest on average?

One array adds up the milliseconds, another one counts the requests. At the end, you divide. A slow path is not always a problem: a report may take a second, a login should not.

- `s[$5] += $6` and `n[$5]++`.
- At the end: `for (p in s) print s[p] / n[p], p`, and sort.

**Answer:** `/api/report`

### 11. 95 of 100 requests were answered within how many milliseconds?

The average of this log is about 130 ms, which sounds good. But 2,000 requests took much longer. The 95th percentile shows where the slow ones begin. That is why providers promise percentiles, and not averages.

- Print only column 6, and sort it by number.
- `sed -n '38000p'` prints exactly this line.

**Answer:** `444`

## Pack it

### 12. Pack the log with gzip, and keep the original

Lines of a log are similar, so they shrink a lot. `gzip` normally replaces the original. With `-k`, it stays. Keep that in mind on a full disk: for a moment, you need room for both.

```
gzip -k requests.log
```

### 13. Count the lines with status 503 in the **packed** file

You do not have to unpack anything. The disk reads only a seventh of the bytes, and the processor does the rest. With old logs, this is the normal way to search.

- grep for packed files has another name.
- `zgrep` knows `-c` too.

**Answer:** `459`
