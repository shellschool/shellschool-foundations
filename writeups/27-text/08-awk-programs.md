# awk, small programs

With a memory, awk becomes a detective. Group, look up names, catch a guessed password, and find the minutes that are missing in a log.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/08-awk-programs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Drawers with names

### 1. Count the lines of `access.log` per status code, with one awk program. How many different codes are there?

An array keeps one counter for each value. awk opens a new drawer by itself when it meets a new code. At the end, a loop goes through all drawers and prints them.

- The status is field 9. `c[$9]++` counts it.
- In the `END` block: `for (s in c) print s, c[s]`.

**Answer:** `7`

### 2. Add up the bytes per address in `access.log`. How many did 192.0.2.83 receive?

`uniq -c` can only count lines. An array can also add up. So you see who used the most data, and not only who came most often. These are often two different addresses.

- Instead of `++`, add field 10.
- `b[$1] += $10`. At the end, print the number and the address.

**Answer:** `2024437`

### 3. Print every address of `access.log` only once, in the order of its first visit, to `~/visitors.txt`

This is one of the most famous awk programs. It keeps the order, so the first line of the result is the first visitor of the day. `sort -u` would lose that.

```
awk '!seen[$1]++ {print $1}' access.log > ~/visitors.txt
```

## Two files, moving fields

### 4. `hosts.txt` knows the names of our computers. Which name has the most lines in `fw.log`?

A log knows addresses, people know names. The first file fills the array, `next` skips the rest, and the second file uses it. With `-F'[ =]+'`, one or more spaces or equals signs count as one separator, so it fits both files.

- For the first file: `NR == FNR {n[$1] = $2; next}`.
- For the second file: `$8 in n {c[n[$8]]++}`. At the end, print everything and sort it.

**Answer:** `kiosk-3`

### 5. In `auth.log`, count the failed passwords per minute. Which minute has the most?

One failure means nothing. Many failures within one minute are a program that tries passwords. To count per minute, build a name for the drawer from the date and the first five characters of the time.

- The time is field 3. `substr($3, 1, 5)` cuts off the seconds.
- The name of the drawer: `$1 " " $2 " " substr($3, 1, 5)`.

**Answer:** `Nov 18 02:14`

### 6. The address stands behind the word `from`, but not always in the same field. How many failed passwords came from 198.51.100.201?

"for root from" and "for invalid user admin from" do not have the same number of words. So a fixed field number gives wrong results for half of the lines. The loop looks for the word `from` and takes the field behind it.

- `for (i = 1; i < NF; i++)` goes through the fields.
- `if ($i == "from") f[$(i+1)]++` counts the field behind the word.

**Answer:** `100`

## Events that belong together

### 7. Write the program `~/guess.awk`: it remembers the failures per address, and prints a line when an address with more than 10 failures gets in with a password. Run it on `auth.log`

Now you build a real detection rule: many failures and then a success, from the same address. The program stands in the lesson. Try to understand each line, and change something to see what happens.

```
printf '%s\n' '{ ip = ""; for (i = 1; i < NF; i++) if ($i == "from") ip = $(i+1) }' '/Failed password/   { fail[ip]++ }' '/Accepted password/ { if (fail[ip] > 10) print $1, $2, $3, $9, ip, fail[ip], "failures" }' > ~/guess.awk
awk -f ~/guess.awk auth.log
```

### 8. How long was martin logged in after that? Whole minutes

What could the intruder do in that time? To answer this, you need to know how long the session was open. Turn both times into seconds, or calculate in your head. For a script, only the first way works.

- Search for the two lines: `grep martin auth.log | grep session`.
- 02:15:04 to 02:41:39. How many full minutes is that?

**Answer:** `26`

### 9. The kiosk calls 198.51.100.77 again and again. How many seconds lie between the first two calls?

A person clicks irregularly. A program calls at fixed times. `mktime` turns the time of each line into seconds, and then you compare each call with the one before.

- First look only at these lines: `grep 'dst=198.51.100.77' fw.log | head`.
- `t = $1; gsub(/[-TZ:]/, " ", t); s = mktime(t)` gives the seconds. Subtract the value of the line before.

**Answer:** `2700`

### 10. The firewall normally writes at least one line in five minutes. Find the hole. From which time on are lines missing?

A log can lie by leaving something out. You compare each line with the one before, and print the place where more than 300 seconds are missing. Whoever stopped the firewall log at night did not want to be seen. Or was it only a restart? That is a question for the report.

- Use the program from the lesson. 5 minutes are 300 seconds.
- It prints the last line before the hole, the first one after it, and the length.

**Answer:** `03:09:17`

### 11. Draw the night: write a bar chart of `access.log` to `~/chart.txt`, one line per hour of the day, with one `#` for every 10 requests

A picture shows in one second what a table hides: normally, few people come at night, but one of the hours has a peak. You use a loop for the 24 hours and a second one for the signs.

```
awk '{c[substr($4, 14, 2)]++} END {for (i = 0; i < 24; i++) {h = sprintf("%02d", i); printf "%s ", h; for (j = 0; j < c[h] / 10; j++) printf "#"; print ""}}' access.log > ~/chart.txt
cat ~/chart.txt
```
