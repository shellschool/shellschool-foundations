# The room where somebody watches

Your first day in the Watch House. Learn what a security operations centre does, who works in it and with which tools, and close your first alert.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/01-the-watch) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Arrive

### 1. Read the mail from Hannah. How many hours of each week does somebody have to sit here?

Attackers like nights, weekends and holidays, because then nobody looks. So a SOC is counted in hours of the week, not in working days.

- The mail says it: 24 hours a day, 7 days a week.
- 24 times 7. The terminal can calculate: `echo $((24 * 7))`.

**Answer:** `168`

### 2. Each analyst works 40 hours a week. How many analysts does it need at least, so that one chair is never empty?

This small sum explains a lot: why companies share a SOC, why there are night shifts, and why good analysts are never without work.

- Divide the hours of the week by 40.
- 168 / 40 = 4.2. You cannot hire a fifth of a person, so round up.

**Answer:** `5`

### 3. Open **Case Files**, "Who does it?", and give each task to the right person

Nobody can do everything. The first line sees all alerts for a few minutes each, others go deep. And some decisions do not belong to us at all: the systems belong to the customer.

- 1 First line, 2 Second line, 3 Emma who writes rules, 4 The shift lead, 5 Mary Oakley.

### 4. "Which tool?": match the four questions with the four tools

The products have many names, and each year new ones come. The four kinds stay. If you know which kind answers which question, you find your way in every SOC.

- Program tree: EDR.
- Address in all logs: SIEM.
- Look up by itself: SOAR.
- Notes of the night shift: Ticket system.

## Your first alert

### 5. Open **Watchroom** and look at the **Alerts**. Which open alert is the most severe one? Give its number

A list of alerts is read from the most severe one down, not from the top. Severity is a first guess of the rule. You will learn to question it.

- In Watchroom, choose Alerts on the left.
- The coloured word on the left is the severity: low, medium, high, critical. You can also sort by it.

**Answer:** `A-2032`

### 6. Now a quieter one: A-2033, wrong passwords for Grace. Take it, so that everybody sees that you work on it

Your name on an alert is a promise: I do it, you can take another one. Without it, two people work on the same alert, or everybody thinks that somebody else does.

- Press "Take it".

### 7. An alert is only a claim. Open the events behind A-2033

The text of an alert was written by a rule. The events were written by the computers. When they disagree, believe the events.

- You can also search yourself: `user=grace sourcetype=win:security`, on 16 November between 08:00 and 09:00.

### 8. From which computer did the wrong passwords come? Give its name

Wrong passwords from her own laptop and wrong passwords from the other end of the world are two different stories. So "from where?" comes right after "what?".

- Open one of the events 4625 with the small arrow. There is a field `src`.
- Click the address and choose "Who is this?".

**Answer:** `ws-16`

### 9. Between the wrong passwords and the good one, somebody gave Grace a new password. Which account did that?

Look before and after. An alert shows one moment. The story is in the events around it. Here is the answer to the whole riddle.

- The list is short. Besides 4625 (wrong) and 4624 (right) there is one other number.
- 4724 means: somebody reset the password of an account. Look at the field `by`.

**Answer:** `adm-martin`

### 10. Close A-2033 with the right verdict, and one sentence that says why

Three verdicts, and the middle one is the most common: the rule was right, and it was harmless. The sentence is more important than the verdict, because it lets others check you.

- Choose "Benign positive", write for example: `Forgotten password after the weekend, new one from Martin at 08:21`, and press "Close the alert".

## How we work

### 11. Hannah has a question. Answer her in the **Mailbox**, so that the list helps somebody in three weeks

A SOC lives from short, exact notes. The reader has no time, does not know the case, and must be able to trust you.

- "What happened, why it is harmless, what follows".

### 12. Simon from sales asks for a small favour. Answer him

You will see much more than others in this company. They must be able to trust that you look only for attacks. One broken promise, and nobody reports anything any more.

- Press Reply and choose "Refuse, and say why".
