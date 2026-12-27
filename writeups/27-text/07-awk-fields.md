# awk, columns that can count

grep finds lines, awk understands them. Take columns, compare numbers, add them up, and find out which machine talks too much.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/07-awk-fields) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Columns

### 1. Print only the address and the status code of every line in `access.log`

awk splits each line at the spaces and gives every part a number. You say which ones you want. The braces hold the action, and the single quotes keep the shell away from the dollar signs.

```
awk '{print $1, $9}' access.log
```

### 2. The columns in `connections.txt` are not aligned. Which address, with port, does the process `update-svc` talk to?

The columns here are filled up with different numbers of spaces. `cut` would fail, awk does not care. In front of the braces stands the condition: only lines in which field 6 is `update-svc`.

- The process is field 6. Compare it with a text in double quotes.
- `$6 == "update-svc"` is the condition, and field 5 is the other side.

**Answer:** `198.51.100.77:8443`

### 3. How many requests in `access.log` ended with a status of 500 or higher?

With grep, "500 or higher" is hard to say. awk compares numbers. Codes from 500 on mean that the server itself had a problem, and here they belong to the crash this morning.

- The condition is a comparison of field 9.
- Count with a variable: `{n++}`, and print it at the `END`.

**Answer:** `21`

## Count and add

### 4. How many bytes did the web server send in total? Column 10

A variable begins at 0 the first time you use it. For each line, you add the size of the answer. When all lines are done, the block behind `END` prints the total.

- `s += $10` adds field 10 to the variable `s`.
- The total can be printed only at the end: `END {print s}`.

**Answer:** `28982445`

### 5. And how many bytes per request, on average? Round to a whole number

In the `END` block, `NR` still holds the number of the last line, so it is the number of all lines. `printf "%.0f"` rounds. `%d` would only cut off the decimals.

- The average is the total divided by the number of lines.
- `END {print s / NR}` shows it with decimals.

**Answer:** `12678`

### 6. One answer was bigger than a million bytes. Who got it?

The largest answer stands out, if you ask for it. A customer page has a few thousand bytes. Five million bytes in one answer means that somebody downloaded a lot of data at once.

- The condition compares field 10 with 1000000.
- `awk '$10 > 1000000' access.log` prints the whole line.

**Answer:** `198.51.100.201`

## Other separators

### 7. In `/etc/passwd`, normal people have a user id (column 3) from 1000 to 59999. How many are there?

`/etc/passwd` holds one account per line, with colons between the fields. Accounts for programs have small ids. The ids from 1000 on belong to people, and 65534 is `nobody`, which belongs to no one.

- `-F:` splits at colons.
- Two conditions at once: `$3 >= 1000 && $3 < 60000`.

**Answer:** `5`

### 8. `crates.csv` lists containers. How many kilograms are in the ones below 0 degrees, together?

`NR > 1` skips the header, because it has no numbers. Then you combine two conditions, and add up the fourth column. This kind of question normally needs a spreadsheet and ten minutes.

- The separator is a comma. The conditions are `NR > 1` and `$3 < 0`.
- The action adds the weight: `{w += $4}`. Print it at the `END`.

**Answer:** `266149`

### 9. Save the containers that are at 20 degrees or more to `~/warm.csv`, as `berth;container`, without a header

awk can put columns into a new order and with another separator between them. `OFS` is what a comma in `print` turns into. Some programs in Europe expect a semicolon in CSV files.

```
awk -F, -v OFS=';' 'NR > 1 && $3 >= 20 {print $2, $1}' crates.csv > ~/warm.csv
```

## The firewall

### 10. Now the firewall. Split its lines at spaces **and** equals signs. How many attempts were denied?

Many security devices write `key=value`. If you split at both the space and the equals sign, each value gets its own number. The lesson shows the numbers under a line.

- `-F'[ =]'` splits at either of the two characters.
- The value behind `action=` is field 4.

**Answer:** `271`

### 11. How many of the denied ones went to port 3389, the remote desktop of Windows?

Port 3389 opens the desktop of a Windows computer to the network. Programs search the whole internet for it, because a weak password there is an open door. Here the firewall stopped them.

- Two conditions, joined with `&&`. The port is field 12.
- `$4 == "DENY" && $12 == 3389`

**Answer:** `77`

### 12. The address 10.20.4.112 is a kiosk in the lobby. How many bytes did it send to 198.51.100.77?

A kiosk shows a map to visitors. It has no reason to send hundreds of megabytes to an address outside. In a real case, this could be stolen data on its way out: **exfiltration**. Firewalls see it, if somebody adds it up.

- Source is field 8, destination field 10, bytes field 14.
- Two conditions with texts in quotes, and then `b += $14`.

**Answer:** `283281956`

### 13. Write a small report to `~/kiosk.txt`: a line `KIOSK TRAFFIC`, then the time and bytes of every connection of the kiosk with more than 10 MB, and at the end `total` with their number

All parts together: `BEGIN` prints the title, the middle part chooses the lines and counts, `END` prints the total. The result can go into a ticket as it is. You will see that it all happened in one quarter of an hour, at night.

```
awk -F'[ =]' 'BEGIN {print "KIOSK TRAFFIC"} $8 == "10.20.4.112" && $14 > 10000000 {print $1, $14; n++} END {print "total", n}' fw.log > ~/kiosk.txt
```
