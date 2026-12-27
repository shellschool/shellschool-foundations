# Count, add, compare

Nobody reads a thousand lines. Turn them into one small table - who, how often, how much, since when - and see at a glance what does not fit.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/05-statistics) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## How often?

### 1. Make a table: the failed VPN sign-ins of yesterday, one row for each `country`

Nineteen lines are easy to read. Nineteen thousand are not, but the table would look the same: one row for each country. That is the whole idea.

- `index=vpn action=failure | stats count by country`

### 2. Last 7 days: which address (`src`) had the most failed VPN sign-ins? Let the table begin with the largest number

Without an order you must search the largest number with your eyes. With twenty rows that works. With two thousand it does not.

- The same as before, but `by src`, and for the last 7 days.
- Add `| sort -count`. The minus means: largest first.

**Answer:** `203.0.113.77`

### 3. How many **different** user names did this address try?

Many attempts for one name, or one attempt for many names? The number of different names tells you what the stranger is trying.

- "Different" is `dc`, distinct count.
- Put `src=203.0.113.77` into the filter, and then `| stats dc(user)`.

**Answer:** `5`

## How much?

### 4. Yesterday: who downloaded the most bytes through the web proxy (`sourcetype=proxy:web`, field `bytes_in`)?

Counting is not always right. One request can have 500 bytes or 500 million. For data that comes in or goes out, add up the sizes.

- `sum` adds up a field. Give the result a short name with `as`.
- `sourcetype=proxy:web | stats sum(bytes_in) as bytes by user | sort -bytes`, Yesterday.

**Answer:** `karen`

### 5. The nightly backup: how many gigabytes did `files01` (10.20.4.17) send to `backup01` (10.20.4.60) yesterday, 17 November? One digit after the point

Nobody can read 21392857142 at a glance. Machines write bytes, people think in gigabytes. `eval` translates.

- Find the event first: `sourcetype=fw:traffic src=10.20.4.17 dest=10.20.4.60`, Yesterday.
- Divide `bytes_out` by `1e9`, and use `round(..., 1)` for one digit.

**Answer:** `21.4`

### 6. Last 7 days: a table of the people with **more than 4** wrong Windows passwords (`EventID=4625`), and nobody else

A rule in a SIEM is often exactly this: count something, and tell me only about the ones above a limit. You have just written your first detection.

- `EventID=4625 | stats count by user | where count>4` leaves three rows.

## The most and the least

### 7. Which web page do the people of Harbourline open most often? Give the `domain` with the most requests of yesterday

`top` is the fastest question that exists: what is normal here? Ask it in every new environment, for every field that matters.

- One word after the pipe does counting and sorting together.
- `sourcetype=proxy:web | top domain`, Yesterday.

**Answer:** `mail.harbourline.lab`

### 8. The interesting things are often at the other end. Which `domain` was opened least often in the last 7 days?

Sixteen people open the same thirteen pages all week. Once, somebody opened another one. It may be harmless. But if something strange happened this week, it is much more likely to be here than at the top.

- The opposite of `top`.
- `sourcetype=proxy:web | rare domain`, last 7 days.

**Answer:** `bigdrop.example`

## When?

### 9. In which hour of yesterday was the customer portal (`index=web`) busiest?

Now you know when customers come. A peak at 14:00 is normal. The same peak at three in the morning would be a reason to look.

- `timechart` with `span=1h`.
- `index=web | timechart span=1h count`, Yesterday. Look at the chart, or add `| sort -count`.

**Answer:** `14:00`

### 10. Draw it over the whole week: the connections that the firewall blocked, one column for each day, split by `dest_port`

Seven days, ten ports, one picture. All days look nearly the same: this is the constant noise of the internet, and it belongs to nobody in particular.

- `index=network action=blocked | timechart span=1d count by dest_port`, last 7 days.
- Then click on "Chart".

### 11. When did Judy sign in to the VPN for the last time? (successful, last 7 days)

"When was it seen for the last time?" is asked in every case. Remember the trick with the name `_time`, otherwise you get a long number of seconds.

- `latest` takes the value of the newest event.
- `index=vpn action=success user=judy | stats latest(_time) as _time`, last 7 days.

**Answer:** `2026-11-17 08:21:56`

## More than the log knows

### 12. The portal has no field for the booking number. It stands in `uri`, for example `/track?ref=HL-7575`. Cut it out with `rex`: which booking was looked up most often in the last 7 days?

The programmers of the portal did not think of you. That is normal. With a named group you get your field all the same, and only for this search.

- The lesson has the line. `(?<ref>...)` is the name, `HL-\d+` the pattern.
- First the filter `uri_path=/track`, then `rex`, then `top`.

**Answer:** `HL-7575`

### 13. Hannah does not know all the names. In which **job** were the most wrong Windows passwords of the last 7 days? Use the list `users`

The log says `nancy`. The list says that she does customs papers. Now the number means something: is there a program in that office that uses an old password?

- The list `users` has a column `user`, just like the events. So one word is enough to connect them.
- `EventID=4625 | lookup users user OUTPUT job | top job`, last 7 days.

**Answer:** `customs papers`
