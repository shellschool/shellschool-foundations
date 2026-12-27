# The NIST Cybersecurity Framework

Six words for the whole security of a company. Read the framework, look honestly at Harbourline today, decide where it should be in a year, and choose the three things that come first. At the end you have the two pages that the insurer asked for.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/08-nist-csf) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Reading it

### 1. Read the Core: open all six functions in **CSF Profile**

Before you rate a company, read what the framework demands. You do not have to remember all of it. Click through the six functions, read the sentence at the top of each, and open one or two categories that make you curious.

- Govern, Identify, Protect, Detect, Respond, Recover.

### 2. Eleven things that happen in a company. Sort them on the **Sorting Board**

Now the other way round: from daily work to the framework. This is what you do when you talk with people in a company. They never say "PR.AT". They tell you that there was training in spring.

- Govern: Mary decides, contract.
- Identify: list, meeting.
- Protect: second proof, training, backup every night.
- Detect: alarm.
- Respond: laptop off the network, authority.
- Recover: files come back.

### 3. How many outcomes (subcategories) does the whole Core have?

How large is this framework really? Many people are afraid of it, because they have only heard its name. Count it. Then compare it with the hundreds of techniques of ATT&CK.

- The wheel shows the number of subcategories for each function. Add them up, or let the computer count.
- `tail -n +2 ~/csf/core.csv | wc -l` counts all lines without the heading.

**Answer:** `106`

### 4. Which number has the outcome about creating, protecting, maintaining and testing backups?

You want to know what the framework says about backups. You could open one category after the other. But you have the list as a file, and you can search. Notice the last word of the outcome. It is the one that most companies forget.

- The outcome contains the word backups.
- `grep -i 'backups' ~/csf/core.csv` finds two or three lines. Which one is about creating and testing?

**Answer:** `PR.DS-11`

## Evidence

### 5. Now the evidence. How many computers were in the network yesterday, but are missing in the inventory?

Mary says: "We have a list of all computers." It is from March. The network knows better, because every computer that wants an address must report. Put both lists next to each other: which names are only in the second one?

- You need two sorted lists of names. `cut -d, -f1` takes the first column of the inventory, `awk '{print $3}'` the names from the log.
- `comm -13 <(first list) <(second list)` shows what is only in the second one. The lesson has the whole command.

**Answer:** `3`

### 6. On which day was it last tested whether the backup can be restored?

A backup that nobody has ever tried to bring back is a hope. Look into the log of the last months. Among all the nights with "ok" there is one line of another kind.

- A test means that somebody has restored files and compared them.
- `grep restore ~/evidence/backup.log`

**Answer:** `2026-09-14`

## Two profiles

### 7. **Our profile**: choose the current state for all nine outcomes

Now rate the nine points. Read what Mary has found out, and be neither kind nor strict. Ask each time: how do we know that? If a sentence does not fit the evidence, the program tells you so.

- Who is responsible: No or Partly.
- List of computers: Partly.
- Sign-in: Partly.
- Training: No or Partly.
- Backups: Yes, and checked.
- Updates: Partly or Mostly.
- Watching the network: No or Partly.
- Plan: No.
- Talking: No.

### 8. And the goal for all nine

And where should Harbourline be in a year? The easy answer is "everything perfect". It is also a wrong one, because nobody can pay for it. Read below each point what the company needs.

- Sign-in and Backups: `Yes, and checked`.
- All others: `Mostly`.

### 9. At which outcome is there no gap at all?

The program has calculated the gaps for you. At most points there is work to do. At one there is none, and this deserves a sentence in the report as well: Martin has done good work there for months, and nobody has noticed it.

- Third tab, `Gaps and plan`. The points are sorted by the size of the gap.
- Look at the last one.

**Answer:** `PR.DS-11`

### 10. Choose three outcomes for this quarter, so that the insurer signs

Nine points, eight gaps, and Mary can do three things until spring. What comes first? It is not only the size that counts. Somebody has sent conditions, and one thing costs only an hour.

- `Sign-in`, `Plan for an incident`, and for example `Who is responsible`: it costs an hour, and without it the other two will not get done.

## Explaining it

### 11. Three questions of your colleagues: answer them in **Questions about the CSF**

Whoever brings a framework into a company gets questions. Three of them come nearly always. Good answers save you months of work in the wrong direction.

- Tier 1, Partial.
- The goal follows from the need and from the money.
- All six run at the same time.

### 12. The insurer has read your profile. Answer his question

The insurer has read your two pages, and asks a surprising question. He sees profiles every day in which everything is green. Yours has holes. What makes it better than the others?

- `Because there is evidence for every point`.
