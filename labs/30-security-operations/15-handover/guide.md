# Why so slow?
## jump > Tickets
From about fifty tickets a week to about a hundred and fifty, from one week to the next. Attackers do not triple in one week. So something has changed on your own side.
? Count per week: `span=1w`. The time range must be All time.
? `index=watch | timechart span=1w count`, and look at the chart. Weeks begin on Monday.
? The jump comes in the week from **2026-10-19**.
~ ans 2026-10-26: That is the week with the most tickets. The jump was one week earlier.
~ ans 2026-10-20: Very close, that is the day of the new rule. The task asks for the Monday of this week.
## rule > Alert fatigue
You have met it three times in this module. A rule that was meant well, and that somebody switched on without a test.
? Count the tickets per rule, from 2026-10-20 on.
? `index=watch | top rule`, with "Choose a time..." from 2026-10-20.
? 412 of 644 come from **Tool for remote control: nc**.
~ ans Mail reported by a user: That was the first one before. Is the time range right, from 20 October?
## hours > Tickets
Ten minutes each: who would complain about that? But somebody has worked for more than a whole week and a half, and has not found anything. With this number, repairing the rule is no longer a question of taste.
? `sum` adds up. Then turn minutes into hours.
? `index=watch rule="Tool*" | stats sum(minutes_to_respond) as m | eval h=round(m/60)`, All time.
? 3858 minutes are about **64** hours.
~ ans 3858: That is minutes. Divide by 60.
~ ans 412: That is the number of tickets.
## trap > Three traps
Here is the trap: the total average did not move at all. Four hundred quick, silly tickets have hidden that everything else takes three times as long. Hannah felt it. The number denied it.
? Leave out the noisy rule, and draw the average per week.
? `index=watch NOT rule="Tool*" | timechart span=1w avg(minutes_to_respond)`. Look at the row of 9 November.
? It is **78** minutes. In September it was 27.
~ ans 26: That is with the noisy rule. Leave it out: `NOT rule="Tool*"`.
~ ans 62: That is the week before.
## worst > Alert fatigue
On 13 November at 02:14, one high alert of many, somewhere in the middle of the others. It was real. It waited for more than twelve hours.
? Only real attacks with severity high, sorted by the time to respond.
? `index=watch verdict="true positive" severity=high | sort -minutes_to_respond`, All time. The spaces need quotation marks.
? **A-1911**, with 742 minutes.
~ ans A-1917: Number two, with 70 minutes. Sort with a minus: `sort -minutes_to_respond`.
## median > Three traps
No single case took 122 minutes. The average describes something that never happened. Give both numbers, and tell the story of the one that waited.
? `median` works like `avg`.
? "Choose a time...", 2026-11-01 to 2026-11-18: `index=watch verdict="true positive" severity=high | stats avg(minutes_to_respond) median(minutes_to_respond)`
? The median is **47** minutes.
~ ans 122: That is the average, which the task gives you already.
~ ans 12: That is the median of all tickets, with the noise. Only real attacks with severity high.
## mttd > MTTD and MTTR
For the time to detect, only real attacks count. How quickly a false alarm was "detected" interests nobody.
? The field is `minutes_to_detect`, and the month goes from 2026-10-01 to 2026-11-01.
? `index=watch verdict="true positive" | stats avg(minutes_to_detect)`
? 15.44, so **15** minutes.
~ ans 6: Did you leave out the false alerts? Add `verdict="true positive"`.
~ ans 5: Did you leave out the false alerts? Add `verdict="true positive"`.
# Do something
## off > Alert fatigue
From this minute on, the team gets 14 alerts a day less, and every one of the others gets more attention. You have learned in lab 12 how Emma will repair it.
? Page Rules. Every rule has a box in front.
? Take away the tick before "Tool for remote control: nc".
~ if kv(rule.nc, on): It is on again. Take the tick away.
## mary > A report for people who decide
Imagine Mary, on a Monday morning, with this page and a coffee. After which sentence will she do something? These are the ones that belong in it.
? Ask for each sentence: what would she decide differently?
? Two of the five go in: one says whether it gets better, one asks for a decision.
? 1 Leave it out, 2 Into the report, 3 Leave it out, 4 Into the report, 5 Leave it out.
~ if app(dossier) && case.mary != ok: The second tab has the sentences. The red text under a wrong choice asks the right question.
# Hand over
## clock > The handover
Such a date must stand in the case, not in somebody's head. It ends on a Saturday morning, when no lawyer sits in an office.
? Page Cases, C-321. The first note says when Mary was informed.
? The clock began on 18 November at 10:05. Add 72 hours, that is three days.
? **2026-11-21 10:05**, a Saturday.
~ ans 2026-11-19 03:05: 72 hours are three days, not 17 hours.
~ ans 2026-11-20 10:05: That is 48 hours.
## close > The handover
The fewer cases on the list, the clearer the important ones. Closing needs a look at every open point, not only a feeling.
? Read the notes and the list "To do" of all three cases.
? In one of them all points are ticked, and Daniel writes that nothing is open.
? Open C-318, the case of Judy, and set its state to Closed.
~ if kv(case.C-321.status, closed): The repaired page is not online yet, and the authority does not know anything. Open C-321 again.
~ if kv(case.C-324.status, closed): Both laptops still have to be set up. Open C-324 again.
## hand > The handover
Jack sits alone until six in the morning. What would you want to know in his place? Write it down as if your telephone were switched off, because it should be.
? Page Shift. Four fields for each case. The notes in the cases have everything: what happens at 21:00, and what at 07:30?
? C-321: `/track is off, both addresses blocked` / `Test the new page with a single quote, it must say no such booking` / `Jack, with Lily` / `21:00`. C-324: `Both laptops isolated, evidence saved` / `Leave them isolated, Owen sets them up from scratch` / `Owen Clarke` / `tomorrow 07:30`.
? For the last field, read Emma's mail: `Look shortly after 02:00 whether the backup of all four servers comes, on Sunday it did not`. Then press "Hand over".
~ if hand.asked > 0: Jack still has a question, it stands below the button. Answer it in the right field, and press "Hand over" again.
