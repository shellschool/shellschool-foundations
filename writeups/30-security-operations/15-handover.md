# Five minutes to eight

Your shift ends, two cases are open, and the monthly report is due. Hand over so that nobody has to call you at night, and find out from a thousand tickets why the team has become so slow.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/15-handover) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Why so slow?

### 1. The index `watch` has every ticket since 1 September. Count them per week, over all the time. In which week does the number jump? Give the Monday

From about fifty tickets a week to about a hundred and fifty, from one week to the next. Attackers do not triple in one week. So something has changed on your own side.

- Count per week: `span=1w`. The time range must be All time.
- `index=watch | timechart span=1w count`, and look at the chart. Weeks begin on Monday.

**Answer:** `2026-10-19`

### 2. Which rule is behind it? Compare the rules since 20 October

You have met it three times in this module. A rule that was meant well, and that somebody switched on without a test.

- Count the tickets per rule, from 2026-10-20 on.
- `index=watch | top rule`, with "Choose a time..." from 2026-10-20.

**Answer:** `tool for remote control: nc`

### 3. All its alerts were false. How many **hours** of work have they cost, all together? Add up `minutes_to_respond`, and round to whole hours

Ten minutes each: who would complain about that? But somebody has worked for more than a whole week and a half, and has not found anything. With this number, repairing the rule is no longer a question of taste.

- `sum` adds up. Then turn minutes into hours.
- `index=watch rule="Tool*" | stats sum(minutes_to_respond) as m | eval h=round(m/60)`, All time.

**Answer:** `64`

### 4. The average time to respond is 26 minutes, before 20 October and after it. So everything is fine? Leave this rule out, and look at the average per week. How many minutes is it in the week from Monday, 9 November? Round it

Here is the trap: the total average did not move at all. Four hundred quick, silly tickets have hidden that everything else takes three times as long. Hannah felt it. The number denied it.

- Leave out the noisy rule, and draw the average per week.
- `index=watch NOT rule="Tool*" | timechart span=1w avg(minutes_to_respond)`. Look at the row of 9 November.

**Answer:** `78`

### 5. One real attack with severity high had to wait longest of all. What is the number of its ticket?

On 13 November at 02:14, one high alert of many, somewhere in the middle of the others. It was real. It waited for more than twelve hours.

- Only real attacks with severity high, sorted by the time to respond.
- `index=watch verdict="true positive" severity=high | sort -minutes_to_respond`, All time. The spaces need quotation marks.

**Answer:** `A-1911`

### 6. Real attacks with severity high, from 1 to 17 November: the average response took 122 minutes. What is the **median**?

No single case took 122 minutes. The average describes something that never happened. Give both numbers, and tell the story of the one that waited.

- `median` works like `avg`.
- "Choose a time...", 2026-11-01 to 2026-11-18: `index=watch verdict="true positive" severity=high | stats avg(minutes_to_respond) median(minutes_to_respond)`

**Answer:** `47`

### 7. And the MTTD: how many minutes did it take on average until a **real** attack was noticed, in October? Use `minutes_to_detect`, and round it

For the time to detect, only real attacks count. How quickly a false alarm was "detected" interests nobody.

- The field is `minutes_to_detect`, and the month goes from 2026-10-01 to 2026-11-01.
- `index=watch verdict="true positive" | stats avg(minutes_to_detect)`

**Answer:** `15`

## Do something

### 8. Do something about it: switch the rule off until Emma has repaired it

From this minute on, the team gets 14 alerts a day less, and every one of the others gets more attention. You have learned in lab 12 how Emma will repair it.

- Take away the tick before "Tool for remote control: nc".

### 9. **Case Files**, "The report for Mary": which numbers belong in it?

Imagine Mary, on a Monday morning, with this page and a coffee. After which sentence will she do something? These are the ones that belong in it.

- 1 Leave it out, 2 Into the report, 3 Leave it out, 4 Into the report, 5 Leave it out.

## Hand over

### 10. Now the cases. Read **C-321**. Until when at the latest must the authority be informed?

Such a date must stand in the case, not in somebody's head. It ends on a Saturday morning, when no lawyer sits in an office.

- Page Cases, C-321. The first note says when Mary was informed.
- The clock began on 18 November at 10:05. Add 72 hours, that is three days.

**Answer:** `2026-11-21 10:05`

### 11. One of the three cases needs nobody any more. Close it

The fewer cases on the list, the clearer the important ones. Closing needs a look at every open point, not only a feeling.

- Open C-318, the case of Judy, and set its state to Closed.

### 12. Page **Shift**: write the handover for the two open cases, and what else Jack must watch tonight. Press **Hand over**, until he has no question left

Jack sits alone until six in the morning. What would you want to know in his place? Write it down as if your telephone were switched off, because it should be.

- For the last field, read Emma's mail: `Look shortly after 02:00 whether the backup of all four servers comes, on Sunday it did not`.
- Then press "Hand over".
