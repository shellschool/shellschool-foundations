# What can you really do?

"I know Linux" can mean anything. With the statements of the NICE Framework you look at a person like a professional: what did he read, what did he do once, what can he show? Then you turn the gaps into a plan for twelve weeks.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/12-skills-nice) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The common list

### 1. How many work roles does the NICE Framework have?

Before you judge a person, look at the measure. The list of the work roles lies here as JSON, made from the official file of NIST. You know `jq` from the module about text, so ask it yourself.

- The list is called `work_roles`.
- `jq '.work_roles | length' ~/nice/nice.json`

**Answer:** `42`

### 2. How many of them belong to the category `PD`, Protection and Defense?

Owen wants to go to the early shift: watch, notice, react. This is the category Protection and Defense. How many roles does it have? With `select` you take only the entries that fit.

- Every role has a field `category`.
- `select(.category == "PD")` lets only these through. Collect them in brackets, then count.

**Answer:** `7`

### 3. Which role of the category `PD` has the most knowledge statements?

Each of these seven roles needs another amount of knowledge. The numbers stand in the field `knowledge`. Which one has the most? It is no accident that it is the role in which everything comes together.

- Print the number and the name, then sort.
- `jq -r '.work_roles[] | select(.category == "PD") | "\(.knowledge) \(.name)"' ~/nice/nice.json | sort -n`

**Answer:** `defensive cybersecurity`

### 4. Task, knowledge or skill? Sort the first board on the **Sorting Board**

Three kinds of sentences, and they are easy to tell apart as soon as you know the little words. The difference matters: one you can read, one you must practise, and one is given to you as work.

- Document, Prepare, Remove: Task.
- All three with `of`: Knowledge.
- All three with `in`: Skill.

## Owen

### 5. Now Owen. Read his analysis, the letter of Martin and his notes about networks

Now the folder of Owen. He has collected everything, good and less good. Read three of the files completely. Ask for each one: could a stranger see from this that he can do it?

```
cat ~/owen/signins/analysis.md
cat ~/owen/letter.txt
cat ~/owen/network.md
```

### 6. How many minutes of his learning were practice, and not reading or videos?

He has written down what he learned in six weeks, with minutes. The third column says how: video, read or practice. Add up only the practice. This number tells you more than every sentence about diligence.

- `awk -F,` splits at the comma. `$3` is the kind, `$4` are the minutes.
- A condition before the brackets chooses the lines: `$3 == "practice" {n += $4}`

**Answer:** `590`

### 7. And how many minutes of *packet analysis* has he only watched?

"I am doing packet analysis at the moment", says Owen. That is true, in a way. Look at how he does it. You need two conditions this time.

- Column 2 is the topic, column 3 the kind.
- Connect two conditions with `&&`.

**Answer:** `290`

### 8. Rate the eight statements in **Work Roles**, tab *What Owen can show*

Now the verdict. Eight statements, and to each of them stands what Owen says. Do not believe him, and do not believe your sympathy either. Look at the proof in the folder, then choose one of the four steps.

- S0866 and K0744: `Can show it`.
- T1428 and K0783: `Done once`.
- K0689 and S0874: `Heard or read`.
- T1112 and S0572: `No trace`.

## The plan

### 9. Give Owen three pieces of advice in **From knowing to showing**

Owen has three questions, and behind each of them is a mistake that many people make: wishes instead of goals, reading instead of doing, and the choice between hiding and boasting. Give him answers that help him on Monday.

- Goal `B`.
- Draw the network, predict, then run it.
- Apply, show the six, and say what you are doing about the others.

### 10. Twelve weeks until the trial. Sort his ideas on the second board

Five hours a week, twelve weeks. Owen has eight ideas, and he wants to begin with the most exciting one. Bring order into it: first the basics, then use them, then show them. And two things do not belong into this plan at all.

- 1 to 4: networks, Windows events. 5 to 8: record the traffic, write a rule. 9 to 12: write down cases, practice day.
- Not now: exploits, 60 hours of video.

### 11. Write his first goal into `~/owen/plan.md`: with a date, the number of one statement, and the word *show*

Write the first goal down, so that it is real. One sentence is enough. It needs a day, an action that somebody can see, and the number of the statement, so that Alison knows what it is about.

```
echo 'By 2026-12-20 I show Lily a sign-in in my own traffic, without notes (S0874).' > ~/owen/plan.md
```
