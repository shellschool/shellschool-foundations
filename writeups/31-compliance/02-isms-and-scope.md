# ISO 27001: the management system

ISO/IEC 27001 does not ask whether your servers are safe. It asks whether you have a way to find out, to decide, and to get better. Build the frame at Harbourline, from a scope that you can explain to a boss who has no time for it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/02-isms-and-scope) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The frame

### 1. Open the **Clause Map**. Which clause of ISO/IEC 27001 asks for each of the seven tasks?

Seven clauses, seven kinds of work. You do not have to know the text by heart, but you must know where to look: an auditor will say "show me 9.3", and he means the yearly review with Mary. Choose a row, read the note, and find the main word.

- From top to bottom: `4 Context`, `5 Leadership`, `6 Planning`, `7 Support`, `8 Operation`, `9 Checking`, `10 Improvement`.

### 2. The clauses follow a circle: plan, do, check, act. Put the seven tasks into it

Plan, do, check, act: this is how you repair a bicycle, too. Most companies are good at the first two. An ISMS shows itself in the other two: does anybody look whether it works, and does anything change afterwards?

- The first three rows `Plan`, training `Plan` or `Do`, carrying out `Do`, audit and review `Check`, repair `Act`.

### 3. Three colleagues have written a scope. Judge the three **Drafts of the scope**

Everybody has an idea of what "our ISO" should cover. The scope decides how much work it is, how much it costs, and what it is worth. Open each draft, look at the facts in the second tab, and ask yourself: could a stranger draw a line around it?

- Martin: `Too vague`.
- Simon: `Too small`.
- Lily: `Good`.

### 4. Now the real one. Copy `~/isms/scope-template.txt` to `~/isms/scope.txt`, and fill in the four lines from `~/isms/facts.txt`

Now write it. Four lines are enough for the beginning: what, where, the interfaces, and what is not included. The template keeps the words at the start of each line, so that the auditor finds them. Facts only, no advertising.

```
cp ~/isms/scope-template.txt ~/isms/scope.txt
sed -i -e 's/^Covers: .*/Covers: development, operation and support of the booking service/' -e 's/^Location: .*/Location: Harbour Road 4/' -e 's/^Interfaces: .*/Interfaces: servers at Tidewater Hosting/' -e 's/^Not included: .*/Not included: crane and yard, run by Quayside Cranes/' ~/isms/scope.txt
```

### 5. Mary has ten minutes. Open **A talk with Mary**, and win her for the project

Without the management, an ISMS is a hobby of the IT team. Mary has little time and good questions. Give her true answers: what she must do herself, how long it takes, and what she gets for it. A wrong answer only costs you a raised eyebrow.

- Choose: clause 5 is about you.
- Approve and look at the results.
- It is real, since 2024.
- In about half a year.

## Documents

### 6. The standard demands certain documents. `~/isms/required.txt` lists them. Which one is not in `~/isms/docs`?

Before the auditor arrives, compare what is demanded with what exists. By hand this is boring, and people make mistakes with boring things. Two sorted lists and one command do it in a second. The standard asks for proof of the yearly review: is it there?

- `ls ~/isms/docs` is one list, `~/isms/required.txt` is the other one.
- `comm -13 <(ls ~/isms/docs) ~/isms/required.txt` shows the lines that are only in the second list.

**Answer:** `management-review.txt`

### 7. Which document in `~/isms/docs` has never been approved?

A document that nobody has approved is a draft. That matters here, because the whole rating of risks stands on this one. `grep` normally shows lines that it finds. With a capital `-L` it shows the files in which it finds nothing.

- Go into the folder first: `cd ~/isms/docs`
- `grep -L '^Approved:' *`

**Answer:** `risk-method.txt`

### 8. Mary has read it and says yes. Set it to version `1.0`, and add the line `Approved: Mary Oakley, 2026-11-18`

Mary has read the method, asked two questions, and agreed. Write it down now, with name and date. In half a year nobody will remember this morning, but the line will still be there. Leave the text below as it is.

```
sed -i 's/^Version: 0.9/Version: 1.0\nApproved: Mary Oakley, 2026-11-18/' ~/isms/docs/risk-method.txt
```

### 9. Which **current** document should have been reviewed already?

Every document has a line that says when somebody should look at it again. A date in the past is an easy finding for an auditor, and it is always the same one: the document that everybody knows and nobody reads. Show all these lines at once.

- `cd ~/isms/docs; grep '^Next review' *`
- Today is 18 November 2026. Which dates are before that? One of the two files has been replaced.

**Answer:** `security-policy.txt`

### 10. Two editions of the password rules lie side by side. Move the old one to `~/isms/archive`, so that nobody follows it by mistake

The old rules say: eight characters, and a new password every 30 days. If a new colleague finds this file first, he follows it, and he has done nothing wrong. Do not delete it: somebody may ask next year what was in force in 2025.

```
mv ~/isms/docs/password-rules-v1.txt ~/isms/archive/
```

## Goals with a number

### 11. Six objectives for next year are in the **Reader**. Mark each with the right pen

Read each line and imagine the last day of the year. Two colleagues stand in front of it. If they can argue whether it was reached, it is a wish. If they only have to look at a list, it is an objective. Choose the pen first, then click on the lines.

- `Can be measured`: 2, 4 and 5.
- `Only a wish`: 1, 3 and 6.
- Then `Check my marks`.

### 12. One objective is running already: 95 per cent of the critical updates within 14 days. How many **per cent** did we reach?

Now measure an objective that runs already. It is easy to say "nearly all". The file has twenty updates and the days they took. Count those with 14 days or less, and divide. And do not be afraid of the result: this is what clause 9 is made for.

- The days are in the fifth column. `awk -F,` splits at the comma, and `$5` is the fifth column.
- `awk -F, 'NR>1 && $5>14' ~/isms/measure/updates.csv` shows those that took too long. How many of 20 are left?

**Answer:** `85`
