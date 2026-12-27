# One timeline from many logs

## What you'll learn
- How to bring any log into one simple form
- What to sum up and what to leave out
- How to merge, sort and check a timeline
- How to read it, and what to do with holes

## Why a timeline
Each system sees only its own piece. The gateway knows logins, the web server knows pages, the firewall knows bytes. None of them knows the story. A **timeline** puts all events into one list, sorted by time. In investigations, this is the most important document, because it answers the questions of everybody: when did it begin, what happened then, and is it over?

## One form for all
Decide on a few columns, and bring every log into this form. This is called **normalising**. Four columns are enough for most cases:

| Column | Holds | Example |
|---|---|---|
| time | UTC, in ISO form | `2026-11-18T02:15:04Z` |
| source | Which log | `auth` |
| host | Which machine or account | `gw01` |
| event | What happened, short | `Accepted password for martin` |

If the time stands first and has the biggest unit first, then sorting the text is sorting by time. That is the whole trick.

Work in steps: one small file for each log, in a folder of its own. If one of them is wrong, you repeat only this one. The original logs are never changed.

## The tool for each kind
**syslog**: awk. The month is a word and the year is missing, so you write both yourself. The message starts at field 6 and has a different length each time, so a loop collects it:

```
awk '/martin/ && /Accepted password|session/ {
         m = $6; for (i = 7; i <= NF; i++) m = m " " $i
         print "2026-11-" $2 "T" $3 "Z,auth,gw01," m }' logs/auth.log
```

`$2` is the day. For days before the 10th, use `sprintf("%02d", $2)`, otherwise the zero is missing.

**Web server**: sed, with groups for the day, the year, the time, the request and the status.

```
sed -E 's/.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) [^]]*\] "([^"]*)" ([0-9]+) .*/\2-11-\1T\3Z,web,web01,\4 \5/'
```

**JSON**: jq. Build a list and join it with commas:

```
jq -r 'select(.source_ip == "198.51.100.201")
       | [.time, "cloud", .user.name, .action + " " + .resource] | join(",")' logs/cloud.json
```

`@csv` is right as well, and needed if a value may contain a comma. It puts quotes around every text. Then all lines of the timeline should have them, or none, because `sort` also looks at the quotes.

**key=value**: awk with `-F'[ =]'`, as in lab 7. The time is already right.

**Another time zone**: a loop with `date`, as in lab 12.

## Choose and sum up
A timeline with 50,000 lines is a log, not a timeline. For every event, ask: does it change the story?

| Take | Leave out |
|---|---|
| The first and the last of a row of equal events | The 24 between them |
| Changes: login, new account, new file, download | Normal traffic |
| The end of something: logout, connection closed | Lines that only repeat another log |
| Holes in a log | |

Write a row of equal events as one line with the beginning and the number:

```
2026-11-18T02:14:02Z,auth,gw01,26 failed passwords for martin
```

In awk, `if (!n++) t = $3` keeps the time of the first line and counts at the same time.

## Merge and check
```
(echo time,source,host,event; cat tl/*.csv | sort) > timeline.csv
```

The brackets run both commands, one after the other, and send everything into one file. The header must not be sorted, so it is written first.

Then check your work:

| Question | Command |
|---|---|
| Is everything in there? | `wc -l tl/*.csv timeline.csv` |
| Is every time in the right form? | `grep -vE '^[0-9-]+T[0-9:]+Z,' timeline.csv` shows only the header |
| Is it in order? | `tail -n +2 timeline.csv \| sort -c` |
| How does it look? | The Timeline Viewer on the desktop |

The Timeline Viewer draws one row for each source. It warns you about times without a zone and about lines in the wrong order. A click on a bar with several events zooms in.

To cut out a part, compare the time as text: `awk -F, '$1 >= "2026-11-18T02:10"'`. This works because of the ISO form.

## Read the story
Read slowly, from top to bottom, and ask at each line: how do I know this, and what must have happened before?

- **The first event is rarely the beginning.** If a stranger already has a key, he got it somewhere. Look further back.
- **A row that follows a row is not a proof.** That something happened later does not mean that it happened because of it.
- **The same second on two machines says nothing about the order.** Clocks differ.
- **A silence is an event.** Write it down: from when to when, and which lines are missing.
- **Separate what you know from what you suspect.** "A file with 4.8 MB was sent" is known. "The data are for sale" is not.

## Walkthrough
1. The awk program for `auth.log`, with `> ~/tl/auth.csv`
2. `awk '/Failed password for martin/ {if (!n++) t = $3} END {print "2026-11-18T" t "Z,auth,gw01," n " failed passwords for martin"}' logs/auth.log >> ~/tl/auth.csv`
3. `grep -F 198.51.100.201 logs/access.log | grep -v /api/ |` and the sed command, with `> ~/tl/web.csv`
4. The jq command, with `> ~/tl/cloud.csv`
5. `awk -F'[ =]' '$8 == "10.20.4.112" && $14 > 10000000 {print $1 ",fw,kiosk-3," $14 " bytes to " $10}' logs/fw.log > ~/tl/fw.csv`
6. The loop with `date` for `vpn.log`
7. `(echo time,source,host,event; cat ~/tl/*.csv | sort) > ~/timeline.csv`
8. Timeline Viewer, choose timeline.csv
9. The first line: the kiosk
10. svc-deploy, since 01:20:11
11. 02:15:04 to 02:24:33
12. One line more in `~/tl/fw.csv`, then merge again
13. `awk -F, 'NR == 1 || ($1 >= "2026-11-18T02:10" && $1 < "2026-11-18T02:30")' ~/timeline.csv > ~/window.csv`

## Further reading
- [NIST SP 800-86: integrating forensic techniques into incident response](https://csrc.nist.gov/pubs/sp/800/86/final)
- [Plaso, a well-known tool that builds timelines from whole disks](https://plaso.readthedocs.io/)
