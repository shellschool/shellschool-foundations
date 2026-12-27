# Jobs in security, and how a day feels

Security is not one job, it is many. Spend a shift in an operations centre, a Tuesday with a penetration tester, and a day with somebody who asks for evidence. Then find out what the job titles really mean.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/11-jobs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Three days

### 1. Twelve pieces of work, six fields. Sort them on the **Sorting Board**

Owen thinks that everybody in security attacks something. Show him what really has to be done. Twelve pieces of work, and each of the six fields gets two of them. Ask for each card: does somebody watch, act, test, build, ask, or help developers?

- Decide, hand over: operations.
- Memory, telephone call: response.
- Agree, harmless example: testing.
- Firewall, second proof: engineering.
- Auditor, supplier: GRC.
- New code, design: application security.

### 2. Work an early shift in a security operations centre: **Talk**, first tab. At most one weak decision

Six in the morning. You sit down, the night shift goes home, and three cases are open. In every situation, choose what you would do. After your choice you see what follows from it. One weak decision is allowed.

- Calendar and call.
- Check, note, suggest an exception.
- Follow the plan for incidents. "We know of one strange account ...".
- Every open case in writing.

### 3. In `~/weeks/night-shift.log` stand the alarms of one night. How many of them were real?

How does such a night look in numbers? The log has twelve alarms, each with its result and the reason. Remember this number when somebody tells you that his alarm system never makes a mistake.

- Each line has `result=false` or `result=real`.
- `grep result=real ~/weeks/night-shift.log`

**Answer:** `2`

### 4. Now a Tuesday as a penetration tester: second tab

Second day, another chair. You are allowed to attack, and everybody thinks that this is the interesting part. But look at which decisions really matter on this day. Nearly all of them are about people.

- Only in writing, two test accounts, stop everything at once, the rating stays and is explained.

### 5. On what did the penetration tester spend the most time in her example week?

The tester has written down her week for the career day of a school. Seven activities, with their minutes. What do you expect at the top? Then look.

- The second column has the minutes. Sort by it.
- `sort -t, -k2 -n ~/weeks/penetration-tester.csv`

**Answer:** `write the report`

### 6. Third day: governance, risk and compliance

Third day, and no terminal at all. Many people think that this work is only paper. Look at what happens when somebody asks well. And notice how a friendly question brings more to light than a hard one.

- Look at the last three people.
- One page.
- Own network, a date, and a signature.
- Two risks that need a decision.

## Titles and roles

### 7. Three job titles that say little. What is really behind them?

Three advertisements, three beautiful titles. Cover the title with your hand and read only the tasks. Which verbs stand there? Then you know what you would do all day.

- Ninja: security operations.
- Engineer: governance, risk, compliance.
- Expert: not a security job, or only a small part of it.

### 8. Titles are chosen by companies. The NICE Framework has common names. Which work role has the task *Perform authorized penetration testing on enterprise network assets*?

Now the common language. In the window Work Roles are all 42 roles of the NICE Framework. A role called penetration tester does not exist. But the work must stand somewhere. It is about finding holes in systems.

- Choose the category `PD`, Protection and Defense. Open the roles and read their tasks.
- Which role sounds like looking for weaknesses?

**Answer:** `vulnerability analysis`

### 9. And which work role fits the early shift best: validating network alerts, finding their causes?

Remember the early shift: alarms, causes, real or not. Look for the role with such tasks. In the list of tasks you will find sentences such as "Validate network alerts" and "Determine causes of network alerts".

- It stands in the same category, PD.
- Its name begins with the opposite of attacking.

**Answer:** `defensive cybersecurity`

### 10. The day of questions, with controls and evidence: open the page of the role *Security Control Assessment*

The third day has a role as well, even several. One of them checks whether protection really works, and collects the evidence for it. It does not stand under Protection, but where companies are steered.

- Open `Security Control Assessment`, OG-WRL-012.

## And you?

### 11. Last tab of **Talk**: four questions to yourself. There is no wrong answer

To finish, no task at all, but four questions. You have seen three days now. What did you like, and what would you never want to do? There is no score. Owen has done it as well, and was surprised.

- Any answer is right.
- The tab is finished after the fourth question.
