# Machines
## board > Dashboards
Jack looks at this page every morning at six. Two errors on a day with a thousand requests are normal. Now you know the number that would not be normal.
? The page Dashboards is already open. One panel shows one big number.
? The panel is called "Errors of the portal, yesterday".
? It shows **2**.
~ ans 17: That is about the whole week. The panel shows yesterday.
## monitor > People and machines
A third of all requests from one address looks like an attack. It comes from inside, asks for only one page, and even says its name. Write it down once, and nobody has to look again.
? `index=web | top src`, last 7 days. Then look at the events of the first address.
? Open one event with the small arrow, and read the field `useragent`.
? It is **harbour-monitor/1.0**, a program that checks whether the portal still answers.
~ ans 10.20.4.5: That is its address. Open one of its events and read `useragent`.
## beat > People and machines
To the second, day and night. No person does that. Remember this pattern: you will meet it again in lab 10, and there it is not a friend.
? Look at the events of 10.20.4.5 and compare the times.
? 10:00:07, 10:05:07, 10:10:07...
? Every **5** minutes.
~ ans 300: That is seconds. The task asks for minutes.
# People
## sunday > The baseline
On Sunday there are half as many customers as on a working day. If you did not know that, you would think on every Sunday that the portal is broken.
? Leave the monitor out: `NOT src=10.20.4.5`.
? `index=web NOT src=10.20.4.5 | timechart span=1d count`, last 7 days.
? On 15 November there were **335**.
~ ans 623: That is with the monitor. Leave out `src=10.20.4.5`.
~ ans 342: That is Saturday, the 14th.
## early > People and machines
Sign-ins at 05:50 look strange, until you know who it is. Ships do not wait for office hours. But the same time for somebody from accounts would be a reason to look.
? First leave out the machines: `EventID=4624 NOT user=svc-*`. Then calculate the hour of each event.
? `| eval hour=tonumber(strftime(_time,"%H")) | where hour<6 | top user`
? brian and alan. The list says: **Dispatch**.
~ ans brian: The person is right. What is his job? `lookup users user OUTPUT job` knows it.
~ ans alan: The person is right. What is his job? `lookup users user OUTPUT job` knows it.
~ ans service account: That is svc-sync, a program. Leave out `svc-*`.
# What does not fit
## gap > Missing
Nobody has noticed it for three days, because nothing was there to notice. If criminals had come that week, this would have been the first sign.
? Count per day, with a command that also shows the zeros.
? `sourcetype=fw:traffic dest=10.20.4.60 | timechart span=1d count`, last 7 days.
? On **2026-11-15** there is a 0.
~ ans 2026-11-12: That day has too many. Look for the day with none.
~ if cols(_time, count): Look down the column. One day has 0.
## more > The baseline
Too much is as interesting as too little. Here too, the explanation is boring. But you only know that because you looked.
? In the table, click on the time of 12 November, "Look at the events of this time". Or count `by src` for that day.
? 10.20.4.50 makes 20 connections, each to another port. Click on the address, "Who is this?".
? It is **sec01**, the vulnerability scanner. It comes every Thursday at 22:00.
~ ans files01: That one sent its normal backup. Look for the address with 20 connections.
## power > Rare
Only the two administrators use PowerShell here. That is a valuable sentence. If it starts on a third laptop tomorrow, you will not need an alert to be interested.
? Started programs have `EventID=1`, and the field `Image` has the full path.
? `EventID=1 Image=*powershell.exe | stats count by host`, last 7 days.
? ws-25 and ws-27: **2** laptops, those of Owen and Martin.
~ ans 19: That is how often it was started. On how many laptops?
~ ans 0: `Image` contains the whole path. Put a star in front: `Image=*powershell.exe`.
## abroad > The baseline
Harbourline has nobody abroad at the moment. So a sign-in that works from anywhere else is worth an alert at once. In Rules there is one for it already.
? `index=vpn action=success | top country`, last 7 days.
? There is only one row.
? All of them come from **GB**.
~ ans US: From there come only failures. Add `action=success`.
~ ans RO: From there come only failures. Add `action=success`.
## avg > A limit made of numbers
Now you have a number instead of a feeling. With the deviation, 3.2, the limit would be about 23 per day. Look at 17 November: 19. High, but inside.
? "Choose a time...", from 2026-11-11 to 2026-11-18. Then every day is complete.
? `index=vpn action=failure | timechart span=1d count` gives seven rows. The next pipe calculates their average.
? `... | timechart span=1d count | stats avg(count)` gives **13**.
~ ans 91: That is the sum of all seven days. Divide it, or use `avg(count)`.
~ ans 11.875: Today is in it, and today is not over yet. End with 2026-11-18, midnight.
# Your own page
## p1 > Dashboards
Choose something that you want to know every morning. The title should be a question. "How many customers come?" is better than "web count".
? You need a search with `timechart`, for example the customers without the monitor.
? `index=web NOT src=10.20.4.5 | timechart span=1d count`, then "Save as...", "Panel on a dashboard".
? Title: `How many customers come each day?` New dashboard: `My morning`. Shown as: Columns over time. Add.
~ if panel(1): There is a panel, but nothing over time yet. Use a search with `timechart`, and show it as columns or lines.
## p2 > Dashboards
Bars compare: who has more than the others? Sort them, and the eye does the rest.
? A search with `top`, `rare`, or `stats count by ... | sort -count`.
? For example `EventID=4625 | stats count by user | sort -count`. Put it on the same dashboard.
? Title: `Who types wrong passwords?` Dashboard: yours. Shown as: Bars, one for each value.
~ if viz(bar) && !panel(2): The bars are on another dashboard. Put them on your own one, beside the first panel.
## p3 > Dashboards
One number for the door: whoever comes in sees it at once. Choose one that is small on a good day.
? A search without a table is enough. The number of its events is shown.
? For example `index=vpn action=success NOT country=GB` for the last 7 days: today it is 0, and it should stay so.
? Title: `Sign-ins from abroad`. Dashboard: yours. Shown as: One big number.
~ if viz(number) && !panel(3): Put all three panels on the same dashboard.
