# One timeline from many logs

Five systems saw five pieces of one night. Bring them into one form, sort them, and read the story that no single log can tell.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/13-timeline) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One form for all

### 1. From `auth.log`, bring the login of martin with a password and his session (3 lines) into the form `time,source,host,event`, as `~/tl/auth.csv`

Start with the login. syslog writes the month as a word and no year, so you write that part yourself. The message has a different length each time. A loop puts its words together again, from field 6 to the end.

```
awk '/martin/ && /Accepted password|session/ {m = $6; for (i = 7; i <= NF; i++) m = m " " $i; print "2026-11-" $2 "T" $3 "Z,auth,gw01," m}' logs/auth.log > ~/tl/auth.csv
cat ~/tl/auth.csv
```

### 2. Before the login, somebody guessed. Add **one** line to `auth.csv`: the time of the first failed password for martin, and how many there were

26 lines with the same text do not tell more than one line with a number. Keep the time of the first one, because it says when the attack began. `>>` adds the line to your file.

```
awk '/Failed password for martin/ {if (!n++) t = $3} END {print "2026-11-18T" t "Z,auth,gw01," n " failed passwords for martin"}' logs/auth.log >> ~/tl/auth.csv
```

### 3. From `access.log`: what 198.51.100.201 did, without the many requests to `/api/`. Write `~/tl/web.csv`, with source `web` and host `web01`

80 requests to `/api/` are one automatic row, so leave them out here. The four others change the story: the page with the form, the login, the download, the logout. sed takes the pieces out and puts them into the new order.

```
grep -F 198.51.100.201 logs/access.log | grep -v /api/ | sed -E 's/.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) [^]]*\] "([^"]*)" ([0-9]+) .*/\2-11-\1T\3Z,web,web01,\4 \5/' > ~/tl/web.csv
```

### 4. From `cloud.json`: every event of this address. Write `~/tl/cloud.csv`, with source `cloud`, the account as host, and action and resource as event

For JSON, take jq. An array collects the four columns, and `join(",")` makes one line of it. The account stands in the column host here, because in a cloud there is no machine.

```
jq -r 'select(.source_ip == "198.51.100.201") | [.time, "cloud", .user.name, .action + " " + .resource] | join(",")' logs/cloud.json > ~/tl/cloud.csv
```

### 5. From `fw.log`: the uploads of the kiosk (10.20.4.112) with more than 10 million bytes. Write `~/tl/fw.csv`, with source `fw` and host `kiosk-3`

You know this one from lab 7. The time is already perfect, so you only choose and rearrange. If you want, give the bytes a unit. The number should stay visible.

```
awk -F'[ =]' '$8 == "10.20.4.112" && $14 > 10000000 {print $1 ",fw,kiosk-3," $14 " bytes to " $10}' logs/fw.log > ~/tl/fw.csv
```

### 6. From `vpn.log`: all three lines, in UTC. Write `~/tl/vpn.csv`, with source and host `vpn`

This log has the clock of India. If you forget to convert it, the first event of the evening lands after breakfast. A loop reads each line and lets `date` calculate.

```
while read -r t s rest; do echo "$(date -u -d "$t" +%FT%TZ),vpn,vpn,$rest"; done < logs/vpn.log > ~/tl/vpn.csv
```

## Merge

### 7. Merge all pieces into `~/timeline.csv`: the header `time,source,host,event`, then all events in order

Now the reward for your work: one sort, and five systems stand in the right order. The header may not be sorted with the rest, so write it first. The brackets collect the output of both commands.

```
(echo time,source,host,event; cat ~/tl/*.csv | sort) > ~/timeline.csv
```

### 8. Open it in the **Timeline Viewer**. It must show all five sources, and have nothing to complain about

The viewer shows one row for each source. You see at once which system was busy when, and it checks the form for you: is there a zone on every time, and is everything in order?

- It should say that all events are in order.
- If it shows a warning, repair the piece in `~/tl` and merge again.

## Read it

### 9. What was the very first thing that happened? Name the host

Everybody talked about the login on the gateway. But the first line of the timeline is something else: a machine in the lobby that sends out files, one hour earlier. Without the timeline, nobody would have connected the two.

- Look at the first line below the header.
- `head -2 ~/timeline.csv`. The third column is the host.

**Answer:** `kiosk-3`

### 10. The password of martin was guessed at 02:15. Was that the beginning of the break-in? Which account was already in use by the stranger before?

If you only repair what you noticed first, the stranger stays. The timeline shows two ways in, and one of them is older. So the report must say: the key of a service was already stolen before.

- Look at the events before 02:14. Which account did the stranger use in the cloud?
- It is in the column host of the lines with cloud.

**Answer:** `svc-deploy`

### 11. How many full minutes passed from the guessed login to the download of the customer list?

Such numbers show how fast you would have to be. If an alarm needs ten minutes, the data are gone. That is an argument for alarms that act on their own.

- The login was at 02:15:04. When was customers.csv sent?
- From 02:15:04 to 02:24:33.

**Answer:** `9`

### 12. The firewall log is silent for half an hour after 03:09:17. A hole is an event too. Add it to `~/timeline.csv`, in the right place, with source `fw` and host `fw01`

A quiet time and a missing log look the same in a picture. So write the hole down as an event. In a later version, you may be able to add the reason: a restart, a full disk, or a hand.

```
echo "2026-11-18T03:09:17Z,fw,fw01,log silent until 03:43:33Z" >> ~/tl/fw.csv
(echo time,source,host,event; cat ~/tl/*.csv | sort) > ~/timeline.csv
```

### 13. For the slide, Mary wants only the events from 02:10 to 02:30. Write them to `~/window.csv`, with the header

A slide has room for ten lines. Because of the ISO form, you can compare times as text, even without the seconds. `NR == 1` lets the header through.

```
awk -F, 'NR == 1 || ($1 >= "2026-11-18T02:10" && $1 < "2026-11-18T02:30")' ~/timeline.csv > ~/window.csv
```
