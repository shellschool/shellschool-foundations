# Drawers with names
## group > Arrays: drawers with names
An array keeps one counter for each value. awk opens a new drawer by itself when it meets a new code. At the end, a loop goes through all drawers and prints them.
? The status is field 9. `c[$9]++` counts it.
? In the `END` block: `for (s in c) print s, c[s]`.
? `awk '{c[$9]++} END {for (s in c) print s, c[s]}' access.log` prints **7** lines, one for each code.
~ cmd /print c\}'/: `c` is the whole cupboard. Go through the drawers: `for (s in c) print s, c[s]`.
~ cmd /^cut .*uniq/: That works too. Now try it with an array, you will need it in the next tasks.
## bytes > Arrays: drawers with names
`uniq -c` can only count lines. An array can also add up. So you see who used the most data, and not only who came most often. These are often two different addresses.
? Instead of `++`, add field 10.
? `b[$1] += $10`. At the end, print the number and the address.
? `awk '{b[$1] += $10} END {for (a in b) print b[a], a}' access.log | sort -rn` shows **2024437** for 192.0.2.83.
~ cmd /\[\$1\]\+\+/: That counts requests. To add up bytes, write `+= $10`.
~ ans 172: That is the number of requests. The question asks for bytes.
## uniq > The first time only
This is one of the most famous awk programs. It keeps the order, so the first line of the result is the first visitor of the day. `sort -u` would lose that.
? The condition is true only when the drawer is still empty.
? `!seen[$1]++` is the condition, and `{print $1}` the action.
? `awk '!seen[$1]++ {print $1}' access.log > ~/visitors.txt`
! awk '!seen[$1]++ {print $1}' access.log > ~/visitors.txt
~ if sorted(/home/learner/visitors.txt): This list is sorted. The task wants the order of the first visit. Use `!seen[$1]++`.
~ if has(/home/learner/visitors.txt, /GET/): These are whole lines. Add the action `{print $1}`.
# Two files, moving fields
## names > Two files
A log knows addresses, people know names. The first file fills the array, `next` skips the rest, and the second file uses it. With `-F'[ =]+'`, one or more spaces or equals signs count as one separator, so it fits both files.
? For the first file: `NR == FNR {n[$1] = $2; next}`.
? For the second file: `$8 in n {c[n[$8]]++}`. At the end, print everything and sort it.
? `awk -F'[ =]+' 'NR == FNR {n[$1] = $2; next} $8 in n {c[n[$8]]++} END {for (h in c) print c[h], h}' hosts.txt fw.log | sort -rn` begins with **kiosk-3**.
~ cmd /fw\.log hosts\.txt/: The order matters. The file with the names comes first.
~ cmd /NR ?== ?FNR (?!.*next)/: Without `next`, the second part also runs for the lines of the first file.
~ ans 10.20.4.112: That is the address. Its name stands in hosts.txt.
## minute > Cut a text apart
One failure means nothing. Many failures within one minute are a program that tries passwords. To count per minute, build a name for the drawer from the date and the first five characters of the time.
? The time is field 3. `substr($3, 1, 5)` cuts off the seconds.
? The name of the drawer: `$1 " " $2 " " substr($3, 1, 5)`.
? `awk '/Failed password/ {c[$1 " " $2 " " substr($3, 1, 5)]++} END {for (m in c) print c[m], m}' auth.log | sort -rn | head` begins with **Nov 18 02:14**.
~ cmd /c\[\$3\]\+\+/: That counts per second. Use only the first five characters: `substr($3, 1, 5)`.
~ cmd /c\[substr/: Now both days fall into the same drawer. Add the date in front: `$1 " " $2`.
## field > Cut a text apart
"for root from" and "for invalid user admin from" do not have the same number of words. So a fixed field number gives wrong results for half of the lines. The loop looks for the word `from` and takes the field behind it.
? `for (i = 1; i < NF; i++)` goes through the fields.
? `if ($i == "from") f[$(i+1)]++` counts the field behind the word.
? `awk '/Failed password/ {for (i = 1; i < NF; i++) if ($i == "from") f[$(i+1)]++} END {for (a in f) print f[a], a}' auth.log` shows **100** for 198.51.100.201.
~ cmd /f\[\$1[13]\]\+\+/: This is right only for some of the lines. "invalid user" moves the address by two fields.
~ cmd /\$i\+1/: Brackets are missing: `$(i+1)`. Without them, awk adds 1 to the value of field i.
# Events that belong together
## guess > A program in a file
Now you build a real detection rule: many failures and then a success, from the same address. The program stands in the lesson. Try to understand each line, and change something to see what happens.
? Write it with `nano ~/guess.awk` or in the Text Editor. No single quotes around it.
? Count the failures per address. For `Accepted password`, check whether there were more than 10.
? Copy the program from the lesson into `~/guess.awk`. Then run `awk -f ~/guess.awk auth.log`.
! printf '%s\n' '{ ip = ""; for (i = 1; i < NF; i++) if ($i == "from") ip = $(i+1) }' '/Failed password/   { fail[ip]++ }' '/Accepted password/ { if (fail[ip] > 10) print $1, $2, $3, $9, ip, fail[ip], "failures" }' > ~/guess.awk
! awk -f ~/guess.awk auth.log
~ if has(/home/learner/guess.awk, /^\s*'/): In a file, you do not need the single quotes. The shell does not see it.
~ if has(/home/learner/guess.awk, /Accepted publickey/): Logins with a key are normal here. Look for `Accepted password`.
~ if exists(/home/learner/guess.awk) && !tried(/awk .*-f/): The program is there. Run it: `awk -f ~/guess.awk auth.log`.
~ cmd /^(\.\/|~\/)guess\.awk/: awk has to run it: `awk -f ~/guess.awk auth.log`.
## stay > Time
What could the intruder do in that time? To answer this, you need to know how long the session was open. Turn both times into seconds, or calculate in your head. For a script, only the first way works.
? Search for the two lines: `grep martin auth.log | grep session`.
? 02:15:04 to 02:41:39. How many full minutes is that?
? From 02:15:04 to 02:41:39 it is **26** minutes and 35 seconds.
~ cmd /^grep martin auth\.log$/: Too many lines. Add `| grep session`.
## beat > Rhythm and holes
A person clicks irregularly. A program calls at fixed times. `mktime` turns the time of each line into seconds, and then you compare each call with the one before.
? First look only at these lines: `grep 'dst=198.51.100.77' fw.log | head`.
? `t = $1; gsub(/[-TZ:]/, " ", t); s = mktime(t)` gives the seconds. Subtract the value of the line before.
? `awk '/dst=198.51.100.77/ {t = $1; gsub(/[-TZ:]/, " ", t); s = mktime(t); if (p) print s - p; p = s}' fw.log | head` prints **2700** again and again: every 45 minutes.
~ ans 45: These are the minutes. The question asks for seconds.
~ cmd /mktime\(\$1\)/: `mktime` wants only spaces between the numbers. Replace `-`, `T`, `:` and `Z` first, with `gsub`.
## gap > Rhythm and holes
A log can lie by leaving something out. You compare each line with the one before, and print the place where more than 300 seconds are missing. Whoever stopped the firewall log at night did not want to be seen. Or was it only a restart? That is a question for the report.
? Use the program from the lesson. 5 minutes are 300 seconds.
? It prints the last line before the hole, the first one after it, and the length.
? The program from the lesson shows a hole of 2056 seconds. The last line before it was written at **03:09:17**.
~ ans 03:43:33: That is the first line after the hole. When did it begin?
~ cmd /\/ 60 > 300/: 300 are already seconds, so do not divide.
## chart > Pictures from text
A picture shows in one second what a table hides: normally, few people come at night, but one of the hours has a peak. You use a loop for the 24 hours and a second one for the signs.
? The hour stands in field 4: `[18/Nov/2026:02:17:03`. `substr($4, 14, 2)` cuts it out.
? In the `END` block: `for (i = 0; i < 24; i++)`, make the name with `sprintf("%02d", i)`, and print a `#` for every 10.
? `awk '{c[substr($4, 14, 2)]++} END {for (i = 0; i < 24; i++) {h = sprintf("%02d", i); printf "%s ", h; for (j = 0; j < c[h] / 10; j++) printf "#"; print ""}}' access.log > ~/chart.txt`
! awk '{c[substr($4, 14, 2)]++} END {for (i = 0; i < 24; i++) {h = sprintf("%02d", i); printf "%s ", h; for (j = 0; j < c[h] / 10; j++) printf "#"; print ""}}' access.log > ~/chart.txt
! cat ~/chart.txt
~ if exists(/home/learner/chart.txt) && lines(/home/learner/chart.txt, 1): Everything is in one line. Add `print ""` after the signs, for the line end.
~ if lines(/home/learner/chart.txt, 24) && has(/home/learner/chart.txt, /^0\s/): Write the hour with two digits: `sprintf("%02d", i)`.
~ if lines(/home/learner/chart.txt, 24) && !has(/home/learner/chart.txt, /#/): No signs. The drawers are called `02`, not `2`. Use the name from `sprintf` to look them up.
