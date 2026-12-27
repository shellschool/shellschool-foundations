# One time for all
## now > The command date
Before you compare anything, decide on one time for your whole report. That is always UTC, and in one form. `-u` stands for UTC, and the text behind `+` says how it should look.
? `date` alone shows the local time. One option switches to UTC.
? `%F` is the date and `%T` the time. T and Z are normal letters between them.
? `date -u +%FT%TZ`
! date -u +%FT%TZ
~ cmd /^date -u$/: UTC is right. Now the form: put `+%FT%TZ` behind it.
~ cmd /^date .*\+ /: No space behind the `+`.
## epoch > Unix time
Databases and tokens store a time as one number: the seconds since 1 January 1970 in UTC. For you it is unreadable, for `date` it is one step. The `@` says that this is such a number.
? The option `-d` takes a time. Put a sign in front of the number.
? The sign is `@`.
? `date -u -d @1794968232` shows **02:17:12**. That is the login on the portal.
~ cmd /-d ?'?"?1794968232/: Without `@`, date does not know what this number means.
## secs > Unix time
The other direction: with seconds, you can calculate. The end minus the beginning is the length of the visit. `+%s` prints this number.
? The time goes behind `-d`, in quotes, with UTC at its end.
? The output form is `+%s`.
? `date -u -d '2026-11-18 02:41:39 UTC' +%s` prints **1794969699**.
~ cmd /\+%S/: The capital S prints only the seconds of the minute. You need the small one: `+%s`.
# Five clocks
## vpn > One moment, many ways to write it
The VPN server is run in India and writes its local time, but it also writes the offset. That is a good log: nothing is missing. `+05:30` means that this clock is ahead of UTC, so you subtract.
? Look at the first line: `head -1 vpn.log`. Give the time as it is to `date`.
? `date -u -d "2026-11-18T07:41:30+05:30"`
? 07:41:30 minus 5:30 hours is **02:11:30**.
~ ans 13:11:30: You added the offset. The clock in India is ahead of UTC, so subtract.
~ ans 07:41:30: That is the time in India. Convert it to UTC.
## mail > One moment, many ways to write it
Mails carry the offset of the server that sent them. This one stands five hours **behind** UTC, so here you add. Look at the date as well: over there it was still the day before.
? Copy the text behind `Date:` and give it to `date` in quotes.
? `date -u -d "Tue, 17 Nov 2026 21:18:05 -0500"`
? 21:18:05 plus 5 hours is **02:18:05** on the next day.
~ ans 16:18:05: You subtracted. `-0500` means that this clock is behind UTC, so add.
~ ans 21:18:05: That is the time at the server of the mail provider. Convert it to UTC.
## cam > Local time and its traps
Here, the zone is missing. You only know it because the first line of the file says where the server stands. Without that, every answer would be a guess. In November, Rotterdam is one hour ahead of UTC.
? `date` does not read 18.11.2026. Write the date as 2026-11-18.
? You can name the zone inside of the text: `TZ="Europe/Amsterdam"`.
? `date -u -d 'TZ="Europe/Amsterdam" 2026-11-18 03:16:40'` shows **02:16:40**.
~ ans 03:16:40: That is the local time in Rotterdam. What does UTC say?
~ ans 01:16:40: In November there is no summer time. The difference is one hour.
~ cmd /-d ['"]18\.11\.2026/: `date` does not know this form. Write 2026-11-18.
## order > One moment, many ways to write it
In the original files, the mail seemed to come first, on the evening before, and the VPN last, in the morning. In UTC, the story turns around, and it makes sense. This is why every report begins with one time.
? You have converted all of them. Compare: VPN, camera, login, mail.
? 02:11:30, 02:16:40, 02:17:12, 02:18:05.
? The **vpn** connection at 02:11:30 was the first event.
~ ans mail: In the file it looks earliest, 21:18 on the day before. In UTC, it was the last one.
~ ans camera: That was the second event. Somebody was already connected.
~ ans login: Two things had happened before.
# Traps
## meet > The command date
The same tool also helps to plan a call. `TZ=` in front of a command changes the zone for this one command. Use the name of a place, because IST could be India, Ireland or Israel.
? The time is given in UTC. You want to see it on the clocks in India.
? `TZ=Asia/Kolkata` in front of `date -d`.
? `TZ=Asia/Kolkata date -d "2026-11-20 15:00 UTC"` shows **20:30**.
~ cmd /^TZ=\S+ date -u/: `-u` always shows UTC. Leave it out here.
~ ans 09:30: You went in the wrong direction. In India, it is later than in UTC.
## long > Local time and its traps
On this day, the clocks went back from 03:00 to 02:00, and the hour between came twice. A log in local time shows 02:30 two times, and nobody can say which one was first. In UTC, nothing happens.
? Calculate the seconds of midnight on 25 October and on 26 October, in this zone.
? `TZ=Europe/Amsterdam date -d 2026-10-25 +%s`, the same for the 26th, then subtract. One hour has 3600 seconds.
? The difference is 90000 seconds, so **25** hours.
~ ans 24: A normal day has 24. On this one, the clocks were changed.
~ ans 23: That happens in spring. In autumn, one hour comes twice.
## year > A missing year
A line cannot be newer than the file in which it stands. The file is from January 2026, and in it, December comes before January. So December belongs to the year before.
? When was the file changed for the last time? `ls -l old-auth.log`.
? The last line is of 2 January 2026. What about the December before?
? The line was written in **2025**, two seconds before the new year.
~ ans 2026: December 2026 has not happened yet in this lab. Look at the date of the file.
## skew > A wrong clock
The kiosk had no contact with a time server, so its clock ran away. Somebody was clever enough to write down both times. You subtract the difference, and suddenly the upload of the kiosk begins right after the export in the portal.
? How far is the kiosk ahead? 09:04:12 compared with 09:00:00.
? 4 minutes and 12 seconds are 252 seconds. Subtract them from 02:28:44.
? `date -u -d "2026-11-18 02:28:44 UTC - 252 seconds"` shows **02:24:32**.
~ ans 02:32:56: You added the difference. The clock runs ahead, so the real time is earlier.
~ ans 02:28:44: That is what the kiosk shows. Its clock is wrong.
# Whole files
## web > A whole file
Web servers write the day first, the month as letters, and a colon before the hour. `date` cannot read this. With three groups in sed, you put the pieces into the right order. The times are already in UTC, as `+0000` says.
? Three groups: the day, the year, the time. The month is always Nov, so write 11.
? The pattern is `.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) \+0000\] `, and the new text `\2-11-\1T\3Z `.
? `sed -E 's/.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) \+0000\] /\2-11-\1T\3Z /' web.log > ~/web-utc.txt`
! sed -E 's/.*\[([0-9]+)\/Nov\/([0-9]+):([0-9:]+) \+0000\] /\2-11-\1T\3Z /' web.log > ~/web-utc.txt
~ if has(/home/learner/web-utc.txt, /^198/): The address still stands in front. Begin the pattern with `.*` so that it is replaced too.
~ if has(/home/learner/web-utc.txt, /^18-11|^18\/11/): The year comes first, then the month, then the day.
~ if has(/home/learner/web-utc.txt, /^\S+T\S+:\d\d /): Add the `Z` behind the time. It says that this is UTC.
## app > Unix time
The app counts in milliseconds, so the numbers have 13 digits. If you forget to divide, you land in the year 58850. jq calculates and writes the time in one step.
? Divide `.ts` by 1000, cut off the rest, and turn it into a date.
? `.ts / 1000 | floor | todate`
? `jq -r '"\(.ts / 1000 | floor | todate) \(.event)"' app.json > ~/app-utc.txt`
! jq -r '"\(.ts / 1000 | floor | todate) \(.event)"' app.json > ~/app-utc.txt
~ if has(/home/learner/app-utc.txt, /^"/): The lines have quotes. Add `-r`.
~ if has(/home/learner/app-utc.txt, /^\d{5}-/): These are milliseconds. Divide by 1000 first.
