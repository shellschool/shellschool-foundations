# The top list
## first > The top list
This chain is worth learning by heart. It cuts out one column, sorts it so that equal lines meet, counts them, and sorts by the number. Build it step by step and look at the result each time.
? First `cut -d' ' -f1 access.log | head`. Do you see only addresses?
? Then add `sort`, then `uniq -c`, then `sort -rn`, and at the end `head`.
? `cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head` has **192.0.2.83** at the top.
~ ans 203.0.113.77: That is the second one. Did you sort by number, with `sort -rn`?
~ cmd /cut .*\| uniq/: `uniq` only sees neighbours. Put a `sort` before it.
~ cmd /^cut -f1/: Without `-d' '`, cut splits at tabs, and this file has none.
~ cmd /uniq -c \| sort -r( |$)/: `sort -r` compares characters. For numbers, use `sort -rn`.
## distinct > The top list
"Requests" and "visitors" are two different numbers. One address with a thousand requests is not a thousand visitors. `sort -u` leaves each value once.
? The same column as before, but this time each address only once.
? `sort -u`, and then count the lines.
? `cut -d' ' -f1 access.log | sort -u | wc -l` prints **37**.
~ ans 2286: These are all lines. Leave each address only once, with `sort -u`.
~ cmd /\| uniq \| wc/: Without `sort` before it, `uniq` leaves many repetitions.
## status > Cut out columns
The status code tells you how a request ended: 200 is fine, 404 means that the page does not exist, 5xx means that the server had a problem. A summary of the codes is the pulse of a web server.
? The code is field 9 if you split at spaces.
? The same chain as in the first task, only with another field.
? `cut -d' ' -f9 access.log | sort | uniq -c` shows **277** in front of 404.
~ cmd /^grep -c 404/: This also counts lines with 404 somewhere else, for example in the size. Cut out the column.
~ cmd /-f8/: Field 8 is the version of HTTP. The code is one further.
## scan > The top list
Normal visitors click on links that exist. Somebody with a hundred 404s is trying addresses by guessing: a scan for forgotten files and admin pages. So filter first, then count.
? First only the lines with ` 404 `, then the chain.
? Put a space on both sides of 404, so that you match the column.
? `grep ' 404 ' access.log | cut -d' ' -f1 | sort | uniq -c | sort -rn` begins with **203.0.113.77**.
~ ans 192.0.2.83: This is the busiest address of the whole log. Count only the lines with 404.
~ ans 198.51.100.23: That is the second one.
## agent > Cut out columns
Browsers send their name with each request, the **user agent**. It has spaces inside, so splitting at spaces tears it apart. Split at the quote sign, and it is one clean field. Tools such as scanners often give themselves away here.
? The separator is `"`. Put it in single quotes for the shell.
? `cut -d'"' -f6 access.log` shows only the programs. Then each one once.
? `cut -d'"' -f6 access.log | sort -u | wc -l` prints **8**. Look at them without `wc` too.
~ cmd /-f12/: Field 12 has only the first word. Split at the quote sign instead: `-d'"' -f6`.
~ cmd /cut -d" -f/: The shell waits for a second quote. Press Ctrl+C, and write `-d'"'`.
## big > Sort the right way
An attacker who takes data away leaves big answers in the log. Sort by the column with the size and look at the end of the list. This finds what you would never see by reading.
? `sort` can sort by a column: `-k10,10`. And it should compare numbers.
? `sort -k10,10n access.log | tail -3`. The last line is the biggest.
? `sort -k10,10n access.log | tail -1`: the path is **/export/customers.csv**, nearly 5 MB.
~ cmd /sort -k10,?1?0? access/: Without `n`, sort compares characters, and 96 comes after 4811032.
~ ans /docs/terms.pdf: That is the second biggest. Sort as numbers, with `-k10,10n`.
## hour > Cut out columns
The time looks like `[18/Nov/2026:09:09:02`. Split at colons, and the second field is the hour. A quiet company with many requests in the middle of the night deserves a closer look.
? First take only the lines of 18/Nov. Then split at the colon.
? `cut -d: -f2`, and then the chain for counting.
? `grep 18/Nov access.log | cut -d: -f2 | sort | uniq -c` shows the biggest number for **02**, in the middle of the night.
~ ans 08: You counted both days. Take only the lines with 18/Nov first.
~ cmd /^grep 18\/Nov .*-f3/: That is the minute. The hour is field 2.
## top > The top list
Now keep a result. A file with a clear name helps you and everybody who reads your report later.
? Repeat the very first chain. `head` prints ten lines by default.
? Add `> ~/top10.txt` at the end.
? `cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head > ~/top10.txt`
! cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head > ~/top10.txt
~ if exists(/home/learner/top10.txt) && !lines(/home/learner/top10.txt, 10): The file should have exactly ten lines. `head` before the `>` does that.
~ if lines(/home/learner/top10.txt, 10) && !has(/home/learner/top10.txt, /^\s*172 /): Ten lines, but not the busiest ones. Did you use `sort -rn` before `head`?
# Order and cleaning
## sizes > Sort the right way
For a person, 1.2G is more than 640M. For `sort -n`, it is less, because 1 is smaller than 640. `-h` stands for human: it understands K, M and G.
? There is an option for sizes that people can read.
? `sort -h folders.txt`, and `-r` turns it around.
? `sort -rh folders.txt`: the third line is **/srv/share** with 1.2G.
~ ans /srv/www: `sort -n` looks only at the number in front. Use `-h`.
~ ans /srv/video: That is the second one.
~ cmd /^sort -r?n/: `-n` does not know what K, M and G mean. Use `-h`.
## ips > Sort the right way
Addresses are numbers with dots between them. A normal sort puts .100 before .9. `-V` was made for version numbers, and it works for addresses too.
? Which option compares numbers inside of a text?
? `sort -V`. The long way is `sort -t. -k1,1n -k2,2n -k3,3n -k4,4n`.
? `sort -V blocked.txt > ~/blocked-sorted.txt`
! sort -V blocked.txt > ~/blocked-sorted.txt
~ if has(/home/learner/blocked-sorted.txt, /100\.201\n198\.51\.100\.23\n/): Look at 198.51.100: 201 stands before 23. Use `sort -V`.
~ cmd /^sort -n blocked/: `-n` reads only the first two parts, like a decimal number. Use `-V`.
## line > Change characters
Many programs want a list in one line. `paste -s` joins all lines, and `-d,` puts a comma between them, but not at the end. That is why it is better than `tr` here.
? `paste` can join the lines of one file.
? `-s` for one line, `-d,` for the comma.
? `paste -sd, blocked.txt > ~/blocked-line.txt`
! paste -sd, blocked.txt > ~/blocked-line.txt
~ if has(/home/learner/blocked-line.txt, /,\s*$/): There is a comma at the end, because `tr` also replaces the last line end. `paste -sd,` does it better.
~ if exists(/home/learner/blocked-line.txt) && has(/home/learner/blocked-line.txt, /\n.*\n/): It is still more than one line. `paste` needs `-s`.
## case > Change characters
Data from people is messy. If you count before you clean, one person becomes three. `tr` changes every capital letter into a small one, and then the numbers are right.
? `tr` replaces characters. It reads from standard input, so use `<`.
? `tr A-Z a-z < logins.txt`, and then count as usual.
? `tr A-Z a-z < logins.txt | sort | uniq -c` shows **8** for mary.
~ cmd /^tr \S+ \S+ logins/: `tr` does not open files. Write `< logins.txt`.
~ cmd /^sort logins.txt \| uniq -c$/: Mary, MARY and mary are counted one by one. Change them to small letters first.
# Two lists
## twice > The top list
Each badge should exist once. If a number was printed twice, two people can open the same doors, and the log cannot tell them apart. `uniq -d` shows exactly these cases.
? Sort first. Then `uniq` has an option that shows only repeated lines.
? The option is `-d`, for duplicate.
? `sort printed-badges.txt | uniq -d` prints **4502**.
~ cmd /^uniq -d/: Nothing? `uniq` only sees neighbours. Sort first.
~ cmd /uniq -u/: `-u` shows the lines that appear once. You want `-d`.
## new > Compare two lists
What is new on the network? That is often the best question of the morning. `comm` compares two sorted lists. With `-13` you hide what is only in the first one, and what is in both.
? Both lists must be sorted. `<(sort file)` does that on the way.
? `comm` prints three columns. You want only the second one, so hide 1 and 3.
? `comm -13 <(sort seen-monday.txt) <(sort seen-tuesday.txt)` shows **4** addresses.
~ cmd /^comm (-\d+ )?seen/: comm wants sorted files. Write `<(sort seen-monday.txt)`.
~ cmd /comm -23/: That shows what is gone on Tuesday. You want what is new: `-13`.
~ cmd /comm -12/: That shows what is in both lists. You want what is new: `-13`.
## orphan > Join two lists
One file knows names, the other one knows badges, and the number of the person connects them. `-v 2` prints the lines of the second file that found no partner. A badge without an owner is a key that nobody is responsible for.
? Sort `people.csv` by its first column, and `badges.csv` by its second one: `sort -t, -k2,2 badges.csv`.
? `join -t, -1 1 -2 2` compares field 1 of the first file with field 2 of the second one. `-v 2` shows what is left over in file 2.
? `join -t, -1 1 -2 2 -v 2 <(sort people.csv) <(sort -t, -k2,2 badges.csv)` prints 1027,**4599**.
~ ans 1027: That is the number of a person who does not exist. The badge stands behind it.
~ cmd /^join (?!.*sort).*people\.csv/: join says that the files are not sorted. Sort both by the number of the person.
~ cmd /^join (?!.*-t)/: The columns are separated by commas. Add `-t,`.
