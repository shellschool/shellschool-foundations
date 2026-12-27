# What does normal look like?

You can only see what is strange if you know what is normal. Learn the rhythm of a company from its logs, explain every oddity, and build a dashboard for the morning.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/06-normal) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Machines

### 1. Open **Dashboards**. How many errors with status 500 did the portal have yesterday?

Jack looks at this page every morning at six. Two errors on a day with a thousand requests are normal. Now you know the number that would not be normal.

- The page Dashboards is already open. One panel shows one big number.
- The panel is called "Errors of the portal, yesterday".

**Answer:** `2`

### 2. One single address makes a third of all requests to the portal (`index=web`, last 7 days). Is that an attack? What does its program call itself?

A third of all requests from one address looks like an attack. It comes from inside, asks for only one page, and even says its name. Write it down once, and nobody has to look again.

- `index=web | top src`, last 7 days. Then look at the events of the first address.
- Open one event with the small arrow, and read the field `useragent`.

**Answer:** `harbour-monitor/1.0`

### 3. Machines have a rhythm, people do not. Every how many minutes does this program come?

To the second, day and night. No person does that. Remember this pattern: you will meet it again in lab 10, and there it is not a friend.

- Look at the events of 10.20.4.5 and compare the times.
- 10:00:07, 10:05:07, 10:10:07...

**Answer:** `5`

## People

### 4. Leave this program out. How many requests came from customers on Sunday, 15 November?

On Sunday there are half as many customers as on a working day. If you did not know that, you would think on every Sunday that the portal is broken.

- Leave the monitor out: `NOT src=10.20.4.5`.
- `index=web NOT src=10.20.4.5 | timechart span=1d count`, last 7 days.

**Answer:** `335`

### 5. Two people sign in before six in the morning (`EventID=4624`). What is their job?

Sign-ins at 05:50 look strange, until you know who it is. Ships do not wait for office hours. But the same time for somebody from accounts would be a reason to look.

- First leave out the machines: `EventID=4624 NOT user=svc-*`. Then calculate the hour of each event.
- `| eval hour=tonumber(strftime(_time,"%H")) | where hour<6 | top user`

**Answer:** `dispatch`

## What does not fit

### 6. Every night, four servers send their backup to `10.20.4.60`. In one night nothing came. Which date?

Nobody has noticed it for three days, because nothing was there to notice. If criminals had come that week, this would have been the first sign.

- Count per day, with a command that also shows the zeros.
- `sourcetype=fw:traffic dest=10.20.4.60 | timechart span=1d count`, last 7 days.

**Answer:** `2026-11-15`

### 7. On 12 November there were 24 connections to `10.20.4.60`, not 4. Which computer made the other 20? Give its name

Too much is as interesting as too little. Here too, the explanation is boring. But you only know that because you looked.

- In the table, click on the time of 12 November, "Look at the events of this time". Or count `by src` for that day.
- 10.20.4.50 makes 20 connections, each to another port. Click on the address, "Who is this?".

**Answer:** `sec01`

### 8. On how many laptops was `powershell.exe` started in the last 7 days?

Only the two administrators use PowerShell here. That is a valuable sentence. If it starts on a third laptop tomorrow, you will not need an alert to be interested.

- Started programs have `EventID=1`, and the field `Image` has the full path.
- `EventID=1 Image=*powershell.exe | stats count by host`, last 7 days.

**Answer:** `2`

### 9. From which country or countries do successful VPN sign-ins come (last 7 days)?

Harbourline has nobody abroad at the moment. So a sign-in that works from anywhere else is worth an alert at once. In Rules there is one for it already.

- `index=vpn action=success | top country`, last 7 days.
- There is only one row.

**Answer:** `GB`

### 10. How many failed VPN sign-ins are there on an average day? Use the seven full days from 11 to 17 November

Now you have a number instead of a feeling. With the deviation, 3.2, the limit would be about 23 per day. Look at 17 November: 19. High, but inside.

- "Choose a time...", from 2026-11-11 to 2026-11-18. Then every day is complete.
- `index=vpn action=failure | timechart span=1d count` gives seven rows. The next pipe calculates their average.

**Answer:** `13`

## Your own page

### 11. Now make a dashboard of your own. First panel: something over time, as columns or lines

Choose something that you want to know every morning. The title should be a question. "How many customers come?" is better than "web count".

- Title: `How many customers come each day?` New dashboard: `My morning`.
- Shown as: Columns over time.
- Add.

### 12. Second panel: a comparison, as bars

Bars compare: who has more than the others? Sort them, and the eye does the rest.

- Title: `Who types wrong passwords?` Dashboard: yours.
- Shown as: Bars, one for each value.

### 13. Third panel: one big number that somebody looks at first every morning

One number for the door: whoever comes in sees it at once. Choose one that is small on a good day.

- Title: `Sign-ins from abroad`.
- Dashboard: yours.
- Shown as: One big number.
