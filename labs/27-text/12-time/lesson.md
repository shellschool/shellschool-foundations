# Dates and time zones

## What you'll learn
- How programs write a time, and how to read each form
- How to convert between zones, and to seconds and back
- How to bring logs from different places to one time
- What to do with a missing year, a missing zone and a wrong clock

## One moment, many ways to write it
All these lines mean the same moment:

| Form | Example | Where |
|---|---|---|
| ISO 8601, UTC | `2026-11-18T02:17:12Z` | Good logs, JSON, cloud services |
| ISO 8601 with offset | `2026-11-18T07:47:12+05:30` | Programs with local time |
| Web server | `18/Nov/2026:02:17:12 +0000` | nginx, Apache |
| Email | `Tue, 17 Nov 2026 21:17:12 -0500` | Mail headers |
| syslog, old form | `Nov 18 02:17:12` | `/var/log/auth.log`: no year, no zone |
| Unix time | `1794968232` | Databases, tokens |
| Milliseconds | `1794968232000` | JavaScript, many apps |

**UTC** is the time that all zones refer to. The **offset** says how far the local clock is ahead of it. `+05:30` means: this clock shows five and a half hours more than UTC. So you subtract: 07:47 minus 5:30 is 02:17. With `-0500` you add five hours. Look at the date too, it may change.

`Z` at the end means UTC. ISO 8601 has another advantage: the biggest unit comes first, so a plain `sort` puts the lines in the right order.

## The command date
`date` can read nearly all of these forms, and write any other one:

| Command | Does |
|---|---|
| `date -u` | Now, in UTC |
| `date -u +%FT%TZ` | Now, in ISO form |
| `date -u -d "TEXT"` | Read this time, and show it in UTC |
| `date -u -d @1794968232` | The same for seconds since 1970 |
| `date -u -d "TEXT" +%s` | Write it as seconds since 1970 |
| `TZ=Asia/Kolkata date -d "TEXT"` | Show it on the clocks of that zone |

The part behind `+` is a pattern for the output:

| Code | Means | Code | Means |
|---|---|---|---|
| `%F` | 2026-11-18 | `%T` | 02:17:12 |
| `%Y %m %d` | Year, month, day | `%H %M %S` | Hour, minute, second |
| `%s` | Seconds since 1970 | `%Z %z` | Zone, offset |
| `%b` | Nov | `%a` | Wed |

`date` does not know the form `18/Nov/2026:02:17:12` of web servers, and not `18.11.2026`. You have to rearrange these first. And 11/12/2026 is always November for `date`, because it reads the American order.

These commands work with GNU date on Linux. A Mac has another version, with other options.

## Unix time
Computers often count the seconds since 1 January 1970, 00:00 UTC. This number is the same in every zone, and you can calculate with it: the difference of two numbers is the length in seconds.

Today's values have 10 digits. With 13 digits, they are **milliseconds**: divide by 1000 first. In jq: `.ts / 1000 | floor | todate`.

## Local time and its traps
A **time zone** is more than an offset. It is a set of rules for one place: Europe/Amsterdam is one hour ahead of UTC in winter and two hours in summer. So always use the name of a place, such as `Europe/Amsterdam` or `Asia/Kolkata`. Short names are dangerous: IST can mean India, Ireland or Israel.

If a log has local time without a zone, find out where the machine stands, and tell `date`:

```
date -u -d 'TZ="Europe/Amsterdam" 2026-11-18 03:16:40'
```

Twice a year, the clocks change. In 2026, this happens in most of Europe on 29 March and 25 October:

| Day | What happens | Danger |
|---|---|---|
| Spring | 02:00 becomes 03:00 | Times between do not exist. The day has 23 hours |
| Autumn | 03:00 becomes 02:00 again | Every time between appears twice. The day has 25 hours |

In autumn, a log in local time can seem to jump back. India, China, Japan and most countries near the equator do not change their clocks.

## A missing year
The old form of syslog has no year. For the current log, nobody notices. For an old file, look at its date with `ls -l`: the last line cannot be newer than the file. If December comes before January in the same file, December belongs to the year before. `sort` does not know that, and puts January first or last, depending on the letters.

## A wrong clock
Computers ask a time server for the right time, with the protocol **NTP**. If that does not work, the clock drifts, some seconds per day or more. In an investigation, you note the difference and correct it by calculation. You never change the original log.

1. At the same moment, note what the machine shows and what the right time is.
2. Machine minus right time is the **skew**. Positive means that the clock runs ahead.
3. Subtract the skew from every time of this machine.

```
date -u -d "2026-11-18 02:28:44 UTC - 252 seconds"
```

Write it into your report: "The kiosk was 252 seconds ahead. All times are corrected."

Some intruders change the clock on purpose, or the time of a file, which is called **timestomping**. That is why you compare several sources.

## A whole file
One line at a time is slow. sed rearranges the form of web servers. This works directly, because its times are already in UTC (`+0000`):

```
sed -E 's/.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) \+0000\] /\2-11-\1T\3Z /' web.log
```

For other zones, let `date` do the work for each line:

```
while read -r t rest; do
    echo "$(date -u -d "$t" +%FT%TZ) $rest"
done < vpn.log
```

This starts a program for every line. For thousands of lines, use awk with `mktime`, or a language such as Python.

## Walkthrough
1. `date -u +%FT%TZ`
2. `date -u -d @1794968232`
3. `date -u -d "2026-11-18 02:41:39 UTC" +%s`
4. `date -u -d "2026-11-18T07:41:30+05:30"`
5. `date -u -d "Tue, 17 Nov 2026 21:18:05 -0500"`
6. `date -u -d 'TZ="Europe/Amsterdam" 2026-11-18 03:16:40'`
7. Compare: 02:11:30, 02:16:40, 02:17:12, 02:18:05
8. `TZ=Asia/Kolkata date -d "2026-11-20 15:00 UTC"`
9. The seconds of both midnights, divided by 3600
10. `ls -l old-auth.log`
11. 09:04:12 minus 09:00:00 is 252 seconds
12. The sed command from this lesson, with `> ~/web-utc.txt`
13. `jq -r '"\(.ts / 1000 | floor | todate) \(.event)"' app.json > ~/app-utc.txt`

## Further reading
- [RFC 3339: date and time on the internet](https://www.rfc-editor.org/rfc/rfc3339)
- [GNU coreutils: date input formats](https://www.gnu.org/software/coreutils/manual/html_node/Date-input-formats.html)
- [The time zone database](https://www.iana.org/time-zones)
