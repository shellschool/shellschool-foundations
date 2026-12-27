# Columns
## cols > Lines and fields
awk splits each line at the spaces and gives every part a number. You say which ones you want. The braces hold the action, and the single quotes keep the shell away from the dollar signs.
? The action is `print`. The fields are called `$1` and `$9`.
? A comma between them prints a space. Do not forget the braces.
? `awk '{print $1, $9}' access.log`
! awk '{print $1, $9}' access.log
~ cmd /^g?awk "\{/: In double quotes, the shell replaces `$1` with nothing. Use single quotes.
~ cmd /^g?awk '\{ ?print \$1 \$9/: Without the comma, both values stick together.
~ cmd /^g?awk '\{ ?print 1, ?9/: That prints the numbers 1 and 9. A field needs a dollar sign.
## last > Condition and action
The columns here are filled up with different numbers of spaces. `cut` would fail, awk does not care. In front of the braces stands the condition: only lines in which field 6 is `update-svc`.
? The process is field 6. Compare it with a text in double quotes.
? `$6 == "update-svc"` is the condition, and field 5 is the other side.
? `awk '$6 == "update-svc" {print $5}' connections.txt` prints **198.51.100.77:8443**.
~ cmd /\$6 = "/: One `=` changes the field. To compare, write `==`.
~ cmd /== update-svc/: Without quotes, awk takes this as variables and calculates. Write `"update-svc"`.
~ ans 10.20.4.25:51230: That is our own side. The other side is field 5.
## errors > Condition and action
With grep, "500 or higher" is hard to say. awk compares numbers. Codes from 500 on mean that the server itself had a problem, and here they belong to the crash this morning.
? The condition is a comparison of field 9.
? Count with a variable: `{n++}`, and print it at the `END`.
? `awk '$9 >= 500 {n++} END {print n}' access.log` prints **21**.
~ cmd /\$9 > 500/: This leaves out 500 itself. Write `>=`.
~ cmd /\$9 == 500/: That counts only the code 500, but 502 is an error too.
# Count and add
## sum > Count and add
A variable begins at 0 the first time you use it. For each line, you add the size of the answer. When all lines are done, the block behind `END` prints the total.
? `s += $10` adds field 10 to the variable `s`.
? The total can be printed only at the end: `END {print s}`.
? `awk '{s += $10} END {print s}' access.log` prints **28982445**.
~ cmd /print s\}'/: Is there an `END` in front of it? Otherwise you see the total after every line.
~ cmd /s \+= 10/: This adds the number 10 each time. The field is `$10`.
~ cmd /s = \$10/: That keeps only the last value. To add, write `+=`.
## avg > Count and add
In the `END` block, `NR` still holds the number of the last line, so it is the number of all lines. `printf "%.0f"` rounds. `%d` would only cut off the decimals.
? The average is the total divided by the number of lines.
? `END {print s / NR}` shows it with decimals.
? `awk '{s += $10} END {printf "%.0f\n", s / NR}' access.log` prints **12678**.
~ cmd /s ?\/ ?NF/: `NF` is the number of fields in a line. You need `NR`.
## huge > Condition and action
The largest answer stands out, if you ask for it. A customer page has a few thousand bytes. Five million bytes in one answer means that somebody downloaded a lot of data at once.
? The condition compares field 10 with 1000000.
? `awk '$10 > 1000000' access.log` prints the whole line.
? `awk '$10 > 1000000 {print $1, $7}' access.log` shows **198.51.100.201**, and the path of the export.
~ ans 4811032: That is the size. Who asked for it?
~ ans /export/customers.csv: That is what was downloaded. The question is who did it.
# Other separators
## users > Another separator
`/etc/passwd` holds one account per line, with colons between the fields. Accounts for programs have small ids. The ids from 1000 on belong to people, and 65534 is `nobody`, which belongs to no one.
? `-F:` splits at colons.
? Two conditions at once: `$3 >= 1000 && $3 < 60000`.
? `awk -F: '$3 >= 1000 && $3 < 60000 {print $1}' /etc/passwd` shows **5** names.
~ cmd /^g?awk '\$3 ?>/: Without `-F:`, awk splits at spaces, and field 3 is empty.
~ ans 6: One of them is `nobody` with 65534. Leave out everything from 60000 on.
## cold > Another separator
`NR > 1` skips the header, because it has no numbers. Then you combine two conditions, and add up the fourth column. This kind of question normally needs a spreadsheet and ten minutes.
? The separator is a comma. The conditions are `NR > 1` and `$3 < 0`.
? The action adds the weight: `{w += $4}`. Print it at the `END`.
? `awk -F, 'NR > 1 && $3 < 0 {w += $4} END {print w}' crates.csv` prints **266149**.
~ cmd /^g?awk '.*crates/: Without `-F,`, the whole line is one field.
~ cmd /\$4 < 0/: The temperature is column 3. Column 4 is the weight.
## warm > Nice output
awk can put columns into a new order and with another separator between them. `OFS` is what a comma in `print` turns into. Some programs in Europe expect a semicolon in CSV files.
? Print field 2 first, then field 1. Skip the header with `NR > 1`.
? `-v OFS=';'` sets the separator for the output.
? `awk -F, -v OFS=';' 'NR > 1 && $3 >= 20 {print $2, $1}' crates.csv > ~/warm.csv`
! awk -F, -v OFS=';' 'NR > 1 && $3 >= 20 {print $2, $1}' crates.csv > ~/warm.csv
~ if has(/home/learner/warm.csv, /berth/): The header is still in it. Add `NR > 1`.
~ if has(/home/learner/warm.csv, /^HLXU/): The order is wrong: first the berth, then the container.
~ if has(/home/learner/warm.csv, /^\d HLXU/): There is a space between them. Set `-v OFS=';'`, or print `$2 ";" $1`.
~ if exists(/home/learner/warm.csv) && has(/home/learner/warm.csv, /^\d;HLXU/): The form is right, but not the number of lines. Is it 20 degrees **or more**?
# The firewall
## deny > Another separator
Many security devices write `key=value`. If you split at both the space and the equals sign, each value gets its own number. The lesson shows the numbers under a line.
? `-F'[ =]'` splits at either of the two characters.
? The value behind `action=` is field 4.
? `awk -F'[ =]' '$4 == "DENY" {n++} END {print n}' fw.log` prints **271**.
~ cmd /-F ?'? ='?/: This looks for a space followed by an equals sign. For "one of them", use a bracket: `-F'[ =]'`.
~ cmd /\$3 == "DENY"/: Field 3 is the word action. The value stands behind it, in field 4.
## rdp > Another separator
Port 3389 opens the desktop of a Windows computer to the network. Programs search the whole internet for it, because a weak password there is an open door. Here the firewall stopped them.
? Two conditions, joined with `&&`. The port is field 12.
? `$4 == "DENY" && $12 == 3389`
? `awk -F'[ =]' '$4 == "DENY" && $12 == 3389 {n++} END {print n}' fw.log` prints **77**.
~ cmd /^grep -c 3389/: This could also match other numbers. With awk, you look only at the port.
~ cmd /\$11 == 3389/: Field 11 is the word dport. The number stands in field 12.
## talker > Count and add
A kiosk shows a map to visitors. It has no reason to send hundreds of megabytes to an address outside. In a real case, this could be stolen data on its way out: **exfiltration**. Firewalls see it, if somebody adds it up.
? Source is field 8, destination field 10, bytes field 14.
? Two conditions with texts in quotes, and then `b += $14`.
? `awk -F'[ =]' '$8 == "10.20.4.112" && $10 == "198.51.100.77" {b += $14} END {print b}' fw.log` prints **283281956**.
~ cmd /\$8 == 10\.20/: An address is a text for awk. Put it in double quotes.
~ cmd /\$8 == "10\.20\.4\.112" \{b/: This adds up everything that the kiosk sent. Limit it to 198.51.100.77 as well, in field 10.
## report > Nice output
All parts together: `BEGIN` prints the title, the middle part chooses the lines and counts, `END` prints the total. The result can go into a ticket as it is. You will see that it all happened in one quarter of an hour, at night.
? Three parts: `BEGIN {print "KIOSK TRAFFIC"}`, then a condition with an action, then `END`.
? The condition is `$8 == "10.20.4.112" && $14 > 10000000`. Its action prints `$1, $14` and counts with `n++`.
? `awk -F'[ =]' 'BEGIN {print "KIOSK TRAFFIC"} $8 == "10.20.4.112" && $14 > 10000000 {print $1, $14; n++} END {print "total", n}' fw.log > ~/kiosk.txt`
! awk -F'[ =]' 'BEGIN {print "KIOSK TRAFFIC"} $8 == "10.20.4.112" && $14 > 10000000 {print $1, $14; n++} END {print "total", n}' fw.log > ~/kiosk.txt
~ if exists(/home/learner/kiosk.txt) && !has(/home/learner/kiosk.txt, /^KIOSK TRAFFIC/i): The first line should be `KIOSK TRAFFIC`. Print it in a `BEGIN` block.
~ if has(/home/learner/kiosk.txt, /^KIOSK TRAFFIC/i) && !has(/home/learner/kiosk.txt, /total/i): The last line is missing: `END {print "total", n}`.
~ if has(/home/learner/kiosk.txt, /total\s*$/i): The number behind total is empty. Count with `n++` in the action.
