# Dates and time zones

Five logs of one night, and every clock says something else. Bring them all to UTC, meet a day with 25 hours, and correct a clock that runs ahead.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/12-time) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One time for all

### 1. Print the time of this moment in UTC, in the form `2026-11-18T09:14:06Z`

Before you compare anything, decide on one time for your whole report. That is always UTC, and in one form. `-u` stands for UTC, and the text behind `+` says how it should look.

```
date -u +%FT%TZ
```

### 2. A database shows the time `1794968232`. Which time is that in UTC?

Databases and tokens store a time as one number: the seconds since 1 January 1970 in UTC. For you it is unreadable, for `date` it is one step. The `@` says that this is such a number.

- The option `-d` takes a time. Put a sign in front of the number.
- The sign is `@`.

**Answer:** `02:17:12`

### 3. How many seconds after 1970 is `2026-11-18 02:41:39 UTC`?

The other direction: with seconds, you can calculate. The end minus the beginning is the length of the visit. `+%s` prints this number.

- The time goes behind `-d`, in quotes, with UTC at its end.
- The output form is `+%s`.

**Answer:** `1794969699`

## Five clocks

### 4. `vpn.log`: when did martin connect, in UTC?

The VPN server is run in India and writes its local time, but it also writes the offset. That is a good log: nothing is missing. `+05:30` means that this clock is ahead of UTC, so you subtract.

- Look at the first line: `head -1 vpn.log`. Give the time as it is to `date`.
- `date -u -d "2026-11-18T07:41:30+05:30"`

**Answer:** `02:11:30`

### 5. `mail.txt`: when was the mail about the new login sent, in UTC?

Mails carry the offset of the server that sent them. This one stands five hours **behind** UTC, so here you add. Look at the date as well: over there it was still the day before.

- Copy the text behind `Date:` and give it to `date` in quotes.
- `date -u -d "Tue, 17 Nov 2026 21:18:05 -0500"`

**Answer:** `02:18:05`

### 6. `camera.txt` has local time and no zone. When did camera 7 see the first movement, in UTC?

Here, the zone is missing. You only know it because the first line of the file says where the server stands. Without that, every answer would be a guess. In November, Rotterdam is one hour ahead of UTC.

- `date` does not read 18.11.2026. Write the date as 2026-11-18.
- You can name the zone inside of the text: `TZ="Europe/Amsterdam"`.

**Answer:** `02:16:40`

### 7. Now compare. What came first?

In the original files, the mail seemed to come first, on the evening before, and the VPN last, in the morning. In UTC, the story turns around, and it makes sense. This is why every report begins with one time.

- You have converted all of them. Compare: VPN, camera, login, mail.
- 02:11:30, 02:16:40, 02:17:12, 02:18:05.

**Answer:** `vpn`

## Traps

### 8. Mary invites the VPN team in India to a call on 20 November at 15:00 UTC. What time is that for them?

The same tool also helps to plan a call. `TZ=` in front of a command changes the zone for this one command. Use the name of a place, because IST could be India, Ireland or Israel.

- The time is given in UTC. You want to see it on the clocks in India.
- `TZ=Asia/Kolkata` in front of `date -d`.

**Answer:** `20:30`

### 9. In Rotterdam, 25 October 2026 was a strange day. How many hours did it have?

On this day, the clocks went back from 03:00 to 02:00, and the hour between came twice. A log in local time shows 02:30 two times, and nobody can say which one was first. In UTC, nothing happens.

- Calculate the seconds of midnight on 25 October and on 26 October, in this zone.
- `TZ=Europe/Amsterdam date -d 2026-10-25 +%s`, the same for the 26th, then subtract. One hour has 3600 seconds.

**Answer:** `25`

### 10. `old-auth.log` has no year. In which year was the line of `Dec 31 23:59:58` written?

A line cannot be newer than the file in which it stands. The file is from January 2026, and in it, December comes before January. So December belongs to the year before.

- When was the file changed for the last time? `ls -l old-auth.log`.
- The last line is of 2 January 2026. What about the December before?

**Answer:** `2025`

### 11. The clock of the kiosk is wrong: read `kiosk.txt`. When did the upload really start, in UTC?

The kiosk had no contact with a time server, so its clock ran away. Somebody was clever enough to write down both times. You subtract the difference, and suddenly the upload of the kiosk begins right after the export in the portal.

- How far is the kiosk ahead? 09:04:12 compared with 09:00:00.
- 4 minutes and 12 seconds are 252 seconds. Subtract them from 02:28:44.

**Answer:** `02:24:32`

## Whole files

### 12. Rewrite `web.log` to `~/web-utc.txt`, so that every line begins with a time like `2026-11-18T02:17:03Z`. Keep the request behind it

Web servers write the day first, the month as letters, and a colon before the hour. `date` cannot read this. With three groups in sed, you put the pieces into the right order. The times are already in UTC, as `+0000` says.

```
sed -E 's/.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) \+0000\] /\2-11-\1T\3Z /' web.log > ~/web-utc.txt
```

### 13. `app.json` counts milliseconds. Write `~/app-utc.txt` with one line per event: time like above, a space, name of the event

The app counts in milliseconds, so the numbers have 13 digits. If you forget to divide, you land in the year 58850. jq calculates and writes the time in one step.

```
jq -r '"\(.ts / 1000 | floor | todate) \(.event)"' app.json > ~/app-utc.txt
```
