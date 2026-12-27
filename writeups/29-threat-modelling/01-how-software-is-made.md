# How software is made

A web shop was built in four months, and somebody asked about security one week before the opening. Find out what that cost, then plan the project again with security in every phase.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/01-how-software-is-made) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What happened

### 1. `timeline.csv` tells how the shop was made, but in the wrong order. Sort it. On which day did the building begin?

Every project leaves traces. This table was written by five people, in the order in which they remembered it. Before you judge a project, put its story into the right order. Dates that begin with the year can be sorted like words.

- `cat timeline.csv` shows the file. A sorted copy is easier to read.
- `sort timeline.csv`. The second column is the phase.

**Answer:** `2026-06-29`

### 2. When did somebody ask about security for the first time? Count the days from there to the opening

Look at the moment in which security appears in the story. Everything that the question changes now must be built again. This is no bad team: it is the usual case, when nobody has planned a place for the question.

- Look for the word: `grep security timeline.csv`
- It was asked on 21 September. Which line tells about the opening?

**Answer:** `7`

### 3. Now `flaws.csv`. How many of the eight flaws were born before anybody wrote one line of code?

The third column says in which phase the flaw was born, the fourth one where somebody noticed it. The code begins with the phase Build. Everything before that is a question that was not asked, or a wrong plan.

- Which phases come before Build? Look at the table in the lesson.
- `cut -d, -f3 flaws.csv | sort | uniq -c` counts every phase.

**Answer:** `4`

### 4. How many days did all repairs together take?

The last column is the time for the repair, with new tests, a new version and letters to customers. Four months to build it, and now this. Such a sum is the best argument for a better plan, because it comes from your own team.

- Add the fifth column. `awk` can do this.
- `awk -F, '{s+=$5} END{print s}' flaws.csv`

**Answer:** `112`

## The same project, once more

### 5. The window **Life Cycle** shows the project as it was: one penetration test, at the end. Run it. How many flaws reach the customers?

The window contains the project as it really was: the only security work is one test before the opening. It finds four flaws in time. Look at the table below the button: who found the others?

- Open `Life Cycle` and press `Run the project`.
- The last line of the headline says: found by customers or attackers.

**Answer:** `4`

### 6. Plan again. Take the penetration test away, and put **threat modelling** where a plan exists and nothing is built yet

With threat modelling you draw the system and ask what can go wrong. It works as soon as there is a plan. It would also work later, but then the walls are standing already, and every answer means tearing one down.

- The phase is `Design`.

### 7. Two flaws are older than the plan. Add the activity that asks the right questions while the wishes are written

"No limit for wrong passwords" and "nobody decided who may give money back": both are missing sentences in the list of wishes. A story about somebody who means harm brings such sentences to light. You write some in the next lab.

- Choose `Requirements` in the field below `Abuse stories`.

### 8. Three activities can be done by a machine, each time somebody changes the code. Put all three into the phase **Build**

These three read code, parts and settings files. They need no meeting and no good day. So they run each time when somebody saves a change, and the answer comes while the developer still remembers what he did.

- Choose `Build` for all three.

### 9. One flaw is left: the debug page. It is born at the very end, when somebody sets up the server. Which activity sees it, and when?

The debug page is no mistake in the code. Somebody set a switch on the server on the last day. So the activity must look at the running shop, and it must come after this moment, not before.

- `Dynamic scan`, in the phase `Release`.

### 10. Run the project again. No flaw may reach a customer, and everything together takes 35 days or less

Every flaw has its own activity now, close to the place where it is born. The repairs do not disappear. They become small, because nothing is built on top of them yet.

- You need: abuse stories, threat modelling, static scan, check of the parts, search for secrets, and the dynamic scan in `Release`.
- Together 30 days.

## From now on

### 11. In `practices.csv`, two practices have no group yet. Fill in the right ones: PO, PS, PW or RV

A framework gives names to what good teams do. It helps when a large customer asks: "How do you build your software?" Then you can answer group by group, and show what you do for each of them.

```
sed -i 's/what can go wrong,$/&PW/; s/repair them,$/&RV/' practices.csv
```

### 12. The team now works in sprints. Read `sprints.md`. In which sprint must they draw and ask again?

Every two weeks a new version: nobody can start from zero each time. One question is enough: does the picture of the shop change? A picture changes when a new part, new data or a new way in appears.

- `cat sprints.md`. Look at the last column.
- Larger buttons change nothing. But what can somebody send us, if everybody may upload a file?

**Answer:** `2`
