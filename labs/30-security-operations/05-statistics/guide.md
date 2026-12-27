# How often?
## count > stats
Nineteen lines are easy to read. Nineteen thousand are not, but the table would look the same: one row for each country. That is the whole idea.
? First the events: `index=vpn action=failure`, Yesterday.
? Then a pipe, `stats count`, and `by` with the field.
? `index=vpn action=failure | stats count by country`
~ if search.err: Read the red sentence. Is there a pipe before `stats`?
~ if cols(country, count): The table is right. Is the time range "Yesterday", and is `action=failure` in the filter?
## sort > Order
Without an order you must search the largest number with your eyes. With twenty rows that works. With two thousand it does not.
? The same as before, but `by src`, and for the last 7 days.
? Add `| sort -count`. The minus means: largest first.
? The first row is **203.0.113.77**, with 33.
~ ans 198.51.100.23: That is number two with 18. Is the range "Last 7 days"?
~ ans 203.0.113.142: That one has 18. Sort with a minus: `sort -count`.
## dc > stats
Many attempts for one name, or one attempt for many names? The number of different names tells you what the stranger is trying.
? "Different" is `dc`, distinct count.
? Put `src=203.0.113.77` into the filter, and then `| stats dc(user)`.
? `index=vpn action=failure src=203.0.113.77 | stats dc(user)` gives **5**: admin, guest, test, user and vpn.
~ ans 33: That is the number of attempts. The task asks for different names, `dc(user)`.
# How much?
## sum > stats
Counting is not always right. One request can have 500 bytes or 500 million. For data that comes in or goes out, add up the sizes.
? `sum` adds up a field. Give the result a short name with `as`.
? `sourcetype=proxy:web | stats sum(bytes_in) as bytes by user | sort -bytes`, Yesterday.
? The first row is **karen**, with about 2.3 million bytes. That is nothing special.
~ ans ruth: Ruth sent a lot on Friday. Here it is `bytes_in`, and yesterday.
~ ans jason: Number two. Is it `sum(bytes_in)`, and not `count`?
## gb > Calculate and filter again
Nobody can read 21392857142 at a glance. Machines write bytes, people think in gigabytes. `eval` translates.
? Find the event first: `sourcetype=fw:traffic src=10.20.4.17 dest=10.20.4.60`, Yesterday.
? Divide `bytes_out` by `1e9`, and use `round(..., 1)` for one digit.
? `... | eval gb=round(bytes_out/1e9,1) | table _time gb` shows **21.4**.
~ ans 22: That is last night, 18 November. The task asks for yesterday, 17 November.
~ ans 35: That is all four servers together. Only `src=10.20.4.17`.
## where > Calculate and filter again
A rule in a SIEM is often exactly this: count something, and tell me only about the ones above a limit. You have just written your first detection.
? Count first: `EventID=4625 | stats count by user`, last 7 days.
? Then a second filter for the table: `| where count>4`.
? `EventID=4625 | stats count by user | where count>4` leaves three rows.
~ if cols(user, count) && !count(3): The table is there. Now only rows with more than 4: `| where count>4`. And is the range "Last 7 days"?
# The most and the least
## top > Order
`top` is the fastest question that exists: what is normal here? Ask it in every new environment, for every field that matters.
? One word after the pipe does counting and sorting together.
? `sourcetype=proxy:web | top domain`, Yesterday.
? The first row is **mail.harbourline.lab**, about 21 per cent.
~ ans intranet.harbourline.lab: Very close, that is number two.
## rare > Order
Sixteen people open the same thirteen pages all week. Once, somebody opened another one. It may be harmless. But if something strange happened this week, it is much more likely to be here than at the top.
? The opposite of `top`.
? `sourcetype=proxy:web | rare domain`, last 7 days.
? The first row is **bigdrop.example**, only 6 requests. You know them already: Ruth's upload.
~ ans tidebrowser.example: Was opened 91 times. Is the range "Last 7 days"? The upload was on Friday.
# When?
## hour > Over time
Now you know when customers come. A peak at 14:00 is normal. The same peak at three in the morning would be a reason to look.
? `timechart` with `span=1h`.
? `index=web | timechart span=1h count`, Yesterday. Look at the chart, or add `| sort -count`.
? The largest number, 82, belongs to **14:00**.
~ ans 13:00: Very close, 78. Sort the table: `| sort -count`.
~ ans 16:00: 79, not 82. Sort the table: `| sort -count`.
## chart > Over time
Seven days, ten ports, one picture. All days look nearly the same: this is the constant noise of the internet, and it belongs to nobody in particular.
? You need the blocked connections: `index=network action=blocked`.
? One column for each day is `span=1d`, and `by dest_port` splits them.
? `index=network action=blocked | timechart span=1d count by dest_port`, last 7 days. Then click on "Chart".
~ if cols(_time, count): You have the days. Now split them: `count by dest_port`.
## last > stats
"When was it seen for the last time?" is asked in every case. Remember the trick with the name `_time`, otherwise you get a long number of seconds.
? `latest` takes the value of the newest event.
? `index=vpn action=success user=judy | stats latest(_time) as _time`, last 7 days.
? **2026-11-17 08:21:56**
~ ans 2026-11-17: And at what time?
# More than the log knows
## rex > Get more out of a line
The programmers of the portal did not think of you. That is normal. With a named group you get your field all the same, and only for this search.
? The lesson has the line. `(?<ref>...)` is the name, `HL-\d+` the pattern.
? First the filter `uri_path=/track`, then `rex`, then `top`.
? `uri_path=/track | rex field=uri "ref=(?<ref>HL-\d+)" | top ref`, last 7 days: **HL-7575**, 8 times.
~ ans HL-7286: That one has 5. Is the range "Last 7 days"?
~ if search.err: The pattern stands in quotation marks, and the group has a name: `(?<ref>HL-\d+)`.
## lookup > Put more into a line
The log says `nancy`. The list says that she does customs papers. Now the number means something: is there a program in that office that uses an old password?
? The list `users` has a column `user`, just like the events. So one word is enough to connect them.
? `EventID=4625 | lookup users user OUTPUT job | top job`, last 7 days.
? The first row is **Customs papers**, with 8.
~ ans nancy: That is the person. Which job does she have? The list knows it.
~ ans accounts: Seven, number two. The first one has eight.
