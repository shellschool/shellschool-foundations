# One form for all
## auth > The tool for each kind
Start with the login. syslog writes the month as a word and no year, so you write that part yourself. The message has a different length each time. A loop puts its words together again, from field 6 to the end.
? Which lines do you need? `grep marcus logs/auth.log | grep -E 'Accepted password|session'`.
? The time is `"2026-11-" $2 "T" $3 "Z"`. Then come `,auth,gw01,` and the message.
? `awk '/marcus/ && /Accepted password|session/ {m = $6; for (i = 7; i <= NF; i++) m = m " " $i; print "2026-11-" $2 "T" $3 "Z,auth,gw01," m}' logs/auth.log > ~/tl/auth.csv`
! awk '/marcus/ && /Accepted password|session/ {m = $6; for (i = 7; i <= NF; i++) m = m " " $i; print "2026-11-" $2 "T" $3 "Z,auth,gw01," m}' logs/auth.log > ~/tl/auth.csv
! cat ~/tl/auth.csv
~ if has(/home/learner/tl/auth.csv, /^Nov/m): The time has to be in the form 2026-11-18T02:15:04Z. Build it from `$2` and `$3`.
~ if has(/home/learner/tl/auth.csv, /T\d\d:\d\d:\d\d,/): The `Z` for UTC is missing behind the time.
~ if has(/home/learner/tl/auth.csv, /gw01,(Accepted|pam\S*)$/m): Only the first word of the message is there. Collect the rest with a loop.
## sum > Choose and sum up
26 lines with the same text do not tell more than one line with a number. Keep the time of the first one, because it says when the attack began. `>>` adds the line to your file.
? `if (!n++) t = $3` remembers the time only for the first line, and counts all of them.
? At the `END`, print the time, `,auth,gw01,` and the number.
? `awk '/Failed password for marcus/ {if (!n++) t = $3} END {print "2026-11-18T" t "Z,auth,gw01," n " failed passwords for marcus"}' logs/auth.log >> ~/tl/auth.csv`
! awk '/Failed password for marcus/ {if (!n++) t = $3} END {print "2026-11-18T" t "Z,auth,gw01," n " failed passwords for marcus"}' logs/auth.log >> ~/tl/auth.csv
~ if has(/home/learner/tl/auth.csv, /26 failed/) && !has(/home/learner/tl/auth.csv, /Accepted/): The three other lines are gone. Use `>>` to add a line, `>` replaces the file.
~ if has(/home/learner/tl/auth.csv, /\D27\D.*failed/i): One line too many. Count only the failures for marcus.
~ if has(/home/learner/tl/auth.csv, /02:14:\d\dZ.*26/) && !has(/home/learner/tl/auth.csv, /02:14:02Z/): This is the time of another line. Take the first one, 02:14:02.
## web > The tool for each kind
80 requests to `/api/` are one automatic row, so leave them out here. The four others change the story: the page with the form, the login, the download, the logout. sed takes the pieces out and puts them into the new order.
? First only choose: `grep -F 198.51.100.201 logs/access.log | grep -v /api/`.
? Then the sed command from the lesson. Its groups are day, year, time, request and status.
? `grep -F 198.51.100.201 logs/access.log | grep -v /api/ | sed -E 's/.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) [^]]*\] "([^"]*)" ([0-9]+) .*/\2-11-\1T\3Z,web,web01,\4 \5/' > ~/tl/web.csv`
! grep -F 198.51.100.201 logs/access.log | grep -v /api/ | sed -E 's/.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) [^]]*\] "([^"]*)" ([0-9]+) .*/\2-11-\1T\3Z,web,web01,\4 \5/' > ~/tl/web.csv
~ if has(/home/learner/tl/web.csv, /\/api\//): Leave out the requests to `/api/`, with `grep -v /api/`.
~ if has(/home/learner/tl/web.csv, /^198/): These lines have not changed, so the pattern does not fit. Compare each part with a line of the log.
## cloud > The tool for each kind
For JSON, take jq. An array collects the four columns, and `join(",")` makes one line of it. The account stands in the column host here, because in a cloud there is no machine.
? `select` chooses the events. Then build an array with four values.
? The last one joins two texts: `.action + " " + .resource`.
? `jq -r 'select(.source_ip == "198.51.100.201") | [.time, "cloud", .user.name, .action + " " + .resource] | join(",")' logs/cloud.json > ~/tl/cloud.csv`
! jq -r 'select(.source_ip == "198.51.100.201") | [.time, "cloud", .user.name, .action + " " + .resource] | join(",")' logs/cloud.json > ~/tl/cloud.csv
~ if has(/home/learner/tl/cloud.csv, /^"20[^"]*,/): The whole line stands in quotes. Add `-r`.
~ if has(/home/learner/tl/cloud.csv, /,10\.20\.|svc-backup/): These are normal events. Choose only those from 198.51.100.201.
~ if has(/home/learner/tl/cloud.csv, /,gw01,|,cloud,cloud,/): The third column should be the account: `.user.name`.
## fw > The tool for each kind
You know this one from lab 7. The time is already perfect, so you only choose and rearrange. If you want, give the bytes a unit. The number should stay visible.
? `-F'[ =]'` gives you the source in field 8, the target in field 10, the bytes in field 14.
? Choose with `$8 == "10.20.4.112" && $14 > 10000000`.
? `awk -F'[ =]' '$8 == "10.20.4.112" && $14 > 10000000 {print $1 ",fw,kiosk-3," $14 " bytes to " $10}' logs/fw.log > ~/tl/fw.csv`
! awk -F'[ =]' '$8 == "10.20.4.112" && $14 > 10000000 {print $1 ",fw,kiosk-3," $14 " bytes to " $10}' logs/fw.log > ~/tl/fw.csv
~ if exists(/home/learner/tl/fw.csv) && !lines(/home/learner/tl/fw.csv, 9): There should be nine lines, one for each big upload.
## vpn > The tool for each kind
This log has the clock of India. If you forget to convert it, the first event of the evening lands after breakfast. A loop reads each line and lets `date` calculate.
? `while read -r t s rest` takes the time, the word vpn, and the rest of the line.
? In the loop: `echo "$(date -u -d "$t" +%FT%TZ),vpn,vpn,$rest"`.
? `while read -r t s rest; do echo "$(date -u -d "$t" +%FT%TZ),vpn,vpn,$rest"; done < logs/vpn.log > ~/tl/vpn.csv`
! while read -r t s rest; do echo "$(date -u -d "$t" +%FT%TZ),vpn,vpn,$rest"; done < logs/vpn.log > ~/tl/vpn.csv
~ if has(/home/learner/tl/vpn.csv, /T07:41:30/): That is the time in India. Convert it with `date -u -d`.
~ if has(/home/learner/tl/vpn.csv, /vpn,vpn,vpn /): The word vpn stands there once too often. Read it into a variable of its own: `read -r t s rest`.
# Merge
## merge > Merge and check
Now the reward for your work: one sort, and five systems stand in the right order. The header may not be sorted with the rest, so write it first. The brackets collect the output of both commands.
? `cat ~/tl/*.csv | sort` is the main part.
? `(echo time,source,host,event; cat ~/tl/*.csv | sort)` writes the header first.
? `(echo time,source,host,event; cat ~/tl/*.csv | sort) > ~/timeline.csv`
! (echo time,source,host,event; cat ~/tl/*.csv | sort) > ~/timeline.csv
~ if exists(/home/learner/timeline.csv) && !has(/home/learner/timeline.csv, /^time,source,host,event/): The first line should be the header. If it was sorted with the others, it stands at the end now.
~ if has(/home/learner/timeline.csv, /^time/) && !has(/home/learner/timeline.csv, /vpn/): One of the pieces is missing. Is everything in `~/tl`?
~ if exists(/home/learner/tl/timeline.csv): Do not write the result into `~/tl`, or the next merge will read it again. It belongs into your home folder.
## view > Merge and check
The viewer shows one row for each source. You see at once which system was busy when, and it checks the form for you: is there a zone on every time, and is everything in order?
? Open the **Timeline Viewer** on the desktop.
? Choose `timeline.csv` at the top left. If it is not in the list, press **Reload**.
? It should say that all events are in order. If it shows a warning, repair the piece in `~/tl` and merge again.
~ if tl-file ~ /^tl/: That is only one piece. Choose `timeline.csv` in the list.
~ if tl-file ~ /timeline/ && !tl-ok: The viewer has a complaint. Read the yellow line at the top, and repair the piece.
~ if tl-file ~ /timeline/ && tl-ok && tl-sources < 5: It is in order, but one of the five sources is missing. Look into `~/tl`.
# Read it
## first > Read the story
Everybody talked about the login on the gateway. But the first line of the timeline is something else: a machine in the lobby that sends out files, one hour earlier. Without the timeline, nobody would have connected the two.
? Look at the first line below the header.
? `head -2 ~/timeline.csv`. The third column is the host.
? The first event belongs to **kiosk-3**, at 01:12:40.
~ ans vpn: That came an hour later.
~ ans gw01: The gateway comes much later. Look at the first line of the timeline.
~ ans svc-deploy: Close! That was the second trace, at 01:20:11.
## guess > Read the story
If you only repair what you noticed first, the stranger stays. The timeline shows two ways in, and one of them is older. So the report must say: the key of a service was already stolen before.
? Look at the events before 02:14. Which account did the stranger use in the cloud?
? It is in the column host of the lines with cloud.
? Since 01:20:11, the stranger used **svc-deploy**.
~ ans marcus: His password was guessed at 02:15. Which account was used before that?
~ ans support-tmp: This one was created by the stranger. With which account?
## mins > Read the story
Such numbers show how fast you would have to be. If an alarm needs ten minutes, the data are gone. That is an argument for alarms that act on their own.
? The login was at 02:15:04. When was customers.csv sent?
? From 02:15:04 to 02:24:33.
? These are 9 minutes and 29 seconds, so **9** full minutes.
~ ans 10: Not quite. Count only the full minutes.
~ ans 7: You counted from the login on the web page. The password was guessed at 02:15:04 on the gateway.
## hole > Choose and sum up
A quiet time and a missing log look the same in a picture. So write the hole down as an event. In a later version, you may be able to add the reason: a restart, a full disk, or a hand.
? Add a line to `~/tl/fw.csv`, with the time 2026-11-18T03:09:17Z, and merge again.
? `echo "2026-11-18T03:09:17Z,fw,fw01,log silent until 03:43:33Z" >> ~/tl/fw.csv`
? The line above, and then once more `(echo time,source,host,event; cat ~/tl/*.csv | sort) > ~/timeline.csv`
! echo "2026-11-18T03:09:17Z,fw,fw01,log silent until 03:43:33Z" >> ~/tl/fw.csv
! (echo time,source,host,event; cat ~/tl/*.csv | sort) > ~/timeline.csv
~ if has(/home/learner/tl/fw.csv, /03:09:17/) && !has(/home/learner/timeline.csv, /03:09:17/): The piece is right. Now merge everything again.
~ if has(/home/learner/timeline.csv, /03:09:17Z,fw,kiosk/): The firewall itself was silent, so the host is `fw01`.
## window > Merge and check
A slide has room for ten lines. Because of the ISO form, you can compare times as text, even without the seconds. `NR == 1` lets the header through.
? awk with a comma as separator, and two comparisons of field 1.
? `$1 >= "2026-11-18T02:10" && $1 < "2026-11-18T02:30"`, or the first line.
? `awk -F, 'NR == 1 || ($1 >= "2026-11-18T02:10" && $1 < "2026-11-18T02:30")' ~/timeline.csv > ~/window.csv`
! awk -F, 'NR == 1 || ($1 >= "2026-11-18T02:10" && $1 < "2026-11-18T02:30")' ~/timeline.csv > ~/window.csv
~ if lines(/home/learner/window.csv, 9): The header is missing. Let the first line through, with `NR == 1 ||`.
~ if exists(/home/learner/window.csv) && has(/home/learner/window.csv, /T01:|T02:4/): There are events outside of the window. Compare with 02:10 and 02:30.
