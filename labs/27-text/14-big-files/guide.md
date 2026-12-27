# Look, but do not open
## size > Do not open it
Ask for the size before you do anything else. It costs nothing, and it decides which tools you can use. `-h` stands for human: K, M and G instead of a long number.
? The long list of `ls` shows the size.
? `-l` for long, `-h` for sizes that people can read.
? `ls -lh requests.log` shows **2.0M**.
~ cmd /^(cat|nano|vim?) /: Imagine 40 GB now. First ask how big it is, with `ls -lh`.
~ cmd /^ls -l$/: That is the number of bytes. With `-h`, it is easier to read.
## peek > Do not open it
`head` reads a few lines and stops. `tail` jumps to the end and does not read what is in between. So both answer at once, even with a file that does not fit into memory.
? One command for each end, with one line each.
? `head -n 1 requests.log` and `tail -n 1 requests.log`.
? The last line begins with 2026-11-18T**08:35:36**Z.
~ cmd /^cat /: 40,000 lines run over your screen. `tail -n 1` is enough.
## sample > A fair sample
You want to know what the lines look like, not only the first ones. `shuf` picks lines from the whole file by chance, so quiet and busy hours are both in it.
? The command shuffles lines like cards.
? `shuf` with `-n 100`.
? `shuf -n 100 requests.log > ~/sample.txt`
! shuf -n 100 requests.log > ~/sample.txt
~ if lines(/home/learner/sample.txt, 100) && sorted(/home/learner/sample.txt): These lines are in order, so they come from one place. A fair sample comes from everywhere: `shuf -n 100`.
~ if exists(/home/learner/sample.txt) && !lines(/home/learner/sample.txt, 100): It should have exactly 100 lines: `-n 100`.
## early > Cheap and expensive
If you need only the first match, grep does not have to read the rest. With a huge file, this is the difference between a blink and a coffee break.
? There is an option that stops after a number of matches.
? `-m 1` stops after the first one. Put spaces around 503, so that only the status counts.
? `grep -m 1 ' 503 ' requests.log` shows the time **06:24:55**.
~ cmd /^grep ' 503 ' \S+ \| head/: This works too: `head` ends the pipe early. `-m 1` is the direct way.
~ cmd /^grep -m ?1 503 /: This could also find 503 in the column with the milliseconds. Put spaces around it.
# Count without sorting
## clients > Cheap and expensive
`sort -u | wc -l` has to sort 40,000 lines, only to count. awk keeps a drawer for each client and reads the file once. With a billion lines, that is the difference between minutes and hours.
? `!s[$3]++` is true for the first line of each client.
? Count these lines with `{n++}`, and print the number at the `END`.
? `awk '!s[$3]++ {n++} END {print n}' requests.log` prints **381**.
~ cmd /sort -u/: Right, but expensive. Try it with awk: `!s[$3]++`.
## loud > Cheap and expensive
First count, then sort: instead of 40,000 lines, `sort` gets only a few hundred. One client stands out. It could be a broken program that asks again and again, or somebody who collects data.
? One array: `c[$3]++`. At the end, print all drawers.
? Behind the program comes `| sort -rn | head -3`.
? `awk '{c[$3]++} END {for (k in c) print c[k], k}' requests.log | sort -rn | head -3` begins with **c-0417**.
~ cmd /^cut .*\| sort \| uniq -c/: The result is right, but this sorts 40,000 lines. With awk, you sort only the summary.
# Divide
## split > Split
Pieces can be copied, sent, or worked on at the same time. `-d` gives them numbers. Make the folder first, because split does not do it.
? `mkdir ~/parts`, then `split` with the number of lines.
? `-l 10000 -d`, the name of the file, and the beginning of the new names: `~/parts/part_`.
? `mkdir ~/parts`, then `split -l 10000 -d requests.log ~/parts/part_`
! mkdir -p ~/parts
! split -l 10000 -d requests.log ~/parts/part_
~ if exists(/home/learner/parts/part_aa): These have letters. For numbers, add `-d`.
~ if exists(/home/learner/parts/x00): Give the beginning of the names as the last word: `~/parts/part_`.
~ if exists(/home/learner/big/part_00): The pieces are in the folder with the log. The task wants them in `~/parts`.
~ if exists(/home/learner/parts/part_04): There should be only four pieces, with 10,000 lines each.
## worst > Split
grep reads several files and prints a number for each. If one piece has thirty times as many errors as the others, you know where to look closer. This is how you search in something huge: divide, measure, choose, divide again.
? `grep -c` with all pieces: `~/parts/*`.
? The status stands before the client: `' 5[0-9]{2} c-'` with `-E`.
? `grep -cE ' 5[0-9]{2} c-' ~/parts/*` shows by far the most errors for **part_02**.
~ cmd /grep -cE? '? ?5[0-9]/: Numbers with a 5 also stand in the time and in the last column. Describe the place: ` 5[0-9]{2} c-`.
## hour > Cheap and expensive
Now one step closer. The hour stands in the first column, from character 12 on. So the users were right: something happened in the evening, and it lasted a little more than an hour.
? Condition: `$2 >= 500`. Count per hour.
? The hour is `substr($1, 12, 2)`.
? `awk '$2 >= 500 {c[substr($1, 12, 2)]++} END {for (h in c) print c[h], h}' requests.log | sort -rn | head` begins with the hour **21**.
# What users feel
## avg > Average and percentile
One array adds up the milliseconds, another one counts the requests. At the end, you divide. A slow path is not always a problem: a report may take a second, a login should not.
? `s[$5] += $6` and `n[$5]++`.
? At the end: `for (p in s) print s[p] / n[p], p`, and sort.
? `awk '{s[$5] += $6; n[$5]++} END {for (p in s) print s[p] / n[p], p}' requests.log | sort -rn` begins with **/api/report**.
~ ans /api/invoice: That is the second one. Sort by number, with `sort -rn`.
## p95 > Average and percentile
The average of this log is about 130 ms, which sounds good. But 2,000 requests took much longer. The 95th percentile shows where the slow ones begin. That is why providers promise percentiles, and not averages.
? Print only column 6, and sort it by number.
? `sed -n '38000p'` prints exactly this line.
? `awk '{print $6}' requests.log | sort -n | sed -n '38000p'` prints **444**.
~ cmd /sort \| sed -n '?38000p/: Sort as numbers: `sort -n`. Otherwise 9 comes after 1000.
~ cmd /sort -rn .*38000p/: That is the other end of the list. Smallest first: `sort -n`.
# Pack it
## pack > Packed files
Lines of a log are similar, so they shrink a lot. `gzip` normally replaces the original. With `-k`, it stays. Keep that in mind on a full disk: for a moment, you need room for both.
? There is an option that keeps the original.
? It is `-k`, for keep.
? `gzip -k requests.log`. Look at the sizes with `ls -lh`.
! gzip -k requests.log
~ if gone(/home/learner/big/requests.log): Without `-k`, the original is gone. Bring it back with `gunzip -k requests.log.gz`.
## zcount > Packed files
You do not have to unpack anything. The disk reads only a seventh of the bytes, and the processor does the rest. With old logs, this is the normal way to search.
? grep for packed files has another name.
? `zgrep` knows `-c` too.
? `zgrep -c ' 503 ' requests.log.gz` prints **459**.
~ cmd /^grep .*\.gz/: These are packed bytes. Use `zgrep`.
~ cmd /^(gunzip|gzip -d)/: Not needed. `zgrep` reads the packed file directly.
