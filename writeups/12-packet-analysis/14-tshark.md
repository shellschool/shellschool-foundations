# Many files, one question: tshark in the shell

Five days, five files, and Tyler has a long list of questions. With the mouse this takes an afternoon. With one line of tshark, sort and uniq each answer takes seconds, and tomorrow the same line works again.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/14-tshark) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Overview

### 1. Begin with an overview of the five files in `/srv/captures/week`, with `capinfos -T`. How many packets are in the **largest** one?

Before you ask questions, look at what you have. Is every day there, are the times right, is one file much larger than the others?

- `-T` makes a table, `-c` shows the number of packets.
- `capinfos -T -c /srv/captures/week/*`

**Answer:** `1162`

### 2. You need the names of fields. `tshark -G fields` prints all of them. What is the filter name of the field `User-Agent`?

Nobody knows thousands of field names by heart. You only need to know where they are listed.

- `tshark -G fields` prints a long list. Let grep search in it.
- `tshark -G fields | grep -i 'user-agent'`. The third column is the name for filters. If there are several lines, take the one with `http` in the fifth column.

**Answer:** `http.user_agent`

## Count

### 3. Monday: print only the names that were **asked for** in the DNS, and count equal ones with `sort | uniq -c`. Which name is asked for most often?

This is the most important line of the lab. Choose packets, print one field, count equal values, sort by number.

- `tshark -r /srv/captures/week/1-mon.pcapng -Y 'dns.flags.response == 0' -T fields -e dns.qry.name` prints the names.
- Then add `| sort | uniq -c | sort -rn | head`.

**Answer:** `scan.old-office.harbourline.lab`

### 4. Which device asks for it? Print the source address next to the name

A name that does not exist, asked for again and again: somewhere a setting has been forgotten. Who has it?

- Two fields: `-e ip.src -e dns.qry.name`, then sort and count again.
- The line with the largest number has the address, too.

**Answer:** `10.20.4.60`

### 5. This name does not exist (`dns.flags.rcode == 3`). With a **loop** over all five files: how many such answers did the device get for it in the whole week?

Is it only on Monday, or always? The shell opens one file after the other for you.

- `for f in /srv/captures/week/*; do ... ; done`, and inside `tshark -r $f -Y '...'`
- The filter: `dns.flags.rcode == 3 && dns.qry.name contains "old-office"`. Count behind `done` with `| wc -l`.

**Answer:** `66`

### 6. Which **programs** speak HTTP? Print `http.user_agent` for all five files and count. One browser is far out of date. What stands before the bracket?

A browser from years ago has holes that everybody knows. A list of programs in the network is worth gold, and you get it with one line.

- The loop as before, with `-Y http.request -T fields -e http.user_agent`, and behind `done` the counting.
- One line has the version 14.2, one is a display at the pier. The third is the old one.

**Answer:** `tidebrowser/9.0`

### 7. On which address does this old browser run?

Now find the computer. The loop is the same, only filter and field change.

- `-Y 'http.user_agent contains "/9.0"' -T fields -e ip.src`
- It appears on one day only, on Wednesday.

**Answer:** `10.20.4.44`

## Extremes

### 8. How many seconds did the **slowest** page of the week take (`http.time`)? One decimal place is enough

Mary said "the list of berths took for ever on Friday". Is it true? Numbers are sorted with `sort -n`.

- The field is `http.time`. The filter `-Y http.time` avoids empty lines.
- The slowest one stands at the end: `| sort -n | tail -1`

**Answer:** `6.2`

### 9. Now something rare. List the names in the Client Hellos of the whole week. Which one appears only **once**?

Now the other end of the list. Seven names in a week, and six of them are the daily websites of the office.

- `-Y 'tls.handshake.type == 1' -T fields -e tls.handshake.extensions_server_name`
- Count, and look at the smallest number. Or use `sort | uniq -u`.

**Answer:** `quick-paste.example`

### 10. It is in `4-thu.pcapng`, at 203.0.113.55. Save all packets with this address as `paste.pcapng` in your home folder

A website where people paste texts, visited once, with an upload of more than 200 kilobytes. Tyler wants to look at it. Give him only these packets, not the whole day.

```
tshark -r /srv/captures/week/4-thu.pcapng -Y 'ip.addr == 203.0.113.55' -w /home/learner/paste.pcapng
```

## For others

### 11. Let tshark count the bytes of Thursday for each minute: `-q -z io,stat,60`. At which second does the busiest minute begin?

The menu Statistics exists in the shell, too. This one is the I/O graph as a table.

- `tshark -r /srv/captures/week/4-thu.pcapng -q -z io,stat,60`
- Look for the largest number in the column Bytes, then read the beginning of its interval.

**Answer:** `420`

### 12. Mary wants a table. Write the DNS questions of Monday as `names.csv` into your home folder: `ip.src` and `dns.qry.name`, with a **title line**, separated by a **comma**

Mary opens it with her spreadsheet and does not have to know what a packet is.

```
tshark -r /srv/captures/week/1-mon.pcapng -Y 'dns.flags.response == 0' -T fields -E header=y -E separator=, -e ip.src -e dns.qry.name > /home/learner/names.csv
```

### 13. And for Tyler: one line for each day in `week.txt` in your home folder, with the **file name** and the **number** of DNS answers with rcode 3

The last line is a small report that you can run every Friday. Save such lines in a script, and your work of today is done for all weeks to come.

```
for f in /srv/captures/week/*; do echo $(basename $f) $(tshark -r $f -Y 'dns.flags.rcode == 3' | wc -l); done > /home/learner/week.txt
```
