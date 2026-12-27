# GDPR: the record of processing

Who decides, on which legal ground, for how long, and who gets the data? One table answers these questions for the whole company. Fill it in, find the processing that everybody has forgotten in the database, and check a contract with a company overseas.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/08-gdpr-records) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Fill in the table

### 1. Open the **Record of Processing**. For each of the seven activities: what is our **role**?

Begin with the most important question. Not "who has the server?" but "who has decided that this data exists, and what for?" For one of the seven, it is not us: we only keep it for somebody else. And one is decided by two companies together.

- ShipSync: `Processor`.
- Trade fair: `Joint controllers`.
- The other five: `Controller`.

### 2. And the **lawful basis**? Without one, the processing is forbidden

There are six doors, and one of them must be open. Do not take consent by habit: whoever asks must live with a no. Ask what happens if somebody refuses. If the answer is "then it does not work", it was never a real choice.

- Bookings `Contract`, salaries `Contract`, newsletter `Consent`, visitor book `Legitimate interests`, accident book `Legal obligation`, ShipSync `The customer decides`, fair `Consent`.

### 3. The lawyer says that one activity is missing. Which **table** in the database `harbour` has data about people, but no line in the record?

Every company has a list that nobody talks about, because "only Lily uses it". The database knows all tables. Go through them, and ask for each: are there people in it? And does the record have a line for it? One table has neither names of customers nor of drivers, but it has birthdays.

- `psql harbour -c '\dt'` shows the tables. `psql harbour -c '\d drivers'` shows the columns of one of them.
- `tariffs` has no people in it. All others do. Which one is not in the record?

**Answer:** `applications`

### 4. Add this activity to the record, with our role and the lawful basis

People who want to work here have sent their name, their birthday and their hopes. That is processing like all the others, and it needs a line. They have asked for a contract of work, so the basis is the step before a contract. Use the button above the table.

- Activity `Job applications`, About whom `People who apply`, Our role `Controller`, Lawful basis `Contract`.
- Then `Save`.

## Keep less

### 5. Our rule: six months after the decision, an application is deleted. How many of them are **older** than that?

Somebody who was rejected in 2023 has a new job by now. We still have his birthday. Our own rule says six months, and it was even written down. But a rule deletes nothing. Count first, so that you know what the next command is going to do.

- The date is in `decided_on`. Six months before today is 18 May 2026.
- `psql harbour -c "SELECT * FROM applications WHERE decided_on < '2026-05-18'"`

**Answer:** `5`

### 6. Delete these, and only these. One application has not been decided yet, it must stay

Now use the same condition with `DELETE`. This order is worth remembering for a whole career: first `SELECT`, look at the rows, then change the first word. Edith is still waiting for an answer, and Alan and Claire were rejected only in September.

```
psql harbour -c "DELETE FROM applications WHERE decided_on < '2026-05-18'"
```

## Out of the house

### 7. Back in the record: **where** does the data go? Fill in the last column for the seven activities

Data that moves within the UK and the EEA needs nothing extra. Outside, there must be a bridge: a decision about the country, or a safeguard in a contract. Only one of our seven activities goes further away than Rotterdam. Look closely at the note of this one.

- Newsletter: `Needs a safeguard`.
- All others: `Stays in the UK or the EEA`.

### 8. Postwave works on our behalf, so it needs a contract. Read the draft in the **Reader** with two pens

Postwave has sent a friendly draft. Seven of its nine lines are about data. Five of them are promises that the law wants to see. Two take the control away from us, and they are written so that you like them. Read who decides.

- `Demanded by article 28`: 2, 4, 5, 7, 8.
- `This must not stay`: 3 and 6.
- Then `Check my marks`.

## Decide in writing

### 9. Owen wants a camera at the back door. Do **The balancing test**

"Legitimate interests" is the most flexible basis, so it needs the most honesty. Three questions, three short answers, on paper, before the camera is bought. The second question is the hardest one: is there a way that touches people less?

- `Notice break-ins`, `A better lock is already there`, `Little: at night`.

### 10. Three colleagues have ideas. Which of them needs a **data protection impact assessment** before it begins?

A new idea is like a crane: it is easier to look at the plan than to repair the damage. The law asks for a closer look if a high risk **for people** is likely. Not for the company. Think of the drivers, not of the gate.

- Faces: `Yes, a high risk is likely`.
- Price requests: `No, but write down why not`.
- GPS: `Yes, a high risk is likely`.

### 11. `~/gdpr/notice-needs.txt` lists what must stand in a privacy notice. Which point is missing in `~/website/privacy.html`?

People must learn what happens with their data, in clear words, when you collect it (articles 13 and 14). What belongs into the notice stands in your record already. Compare the list of the demanded points with the page on our website. You can read it, or let the computer do it.

- The list has seven words. Search for each of them in the page: `grep -i WORD ~/website/privacy.html`
- `while read -r x; do grep -qi "$x" ~/website/privacy.html || echo "missing: $x"; done < ~/gdpr/notice-needs.txt`

**Answer:** `complain`

### 12. Add the missing point to the page: `<p>You can complain to us, and to the Information Commission.</p>`

Nobody likes to write down where people can complain about him. Do it anyway: it is demanded, and it makes you believable. In the UK, a company must also have a way for complaints of its own since June 2026. And use the new name of the authority.

```
echo '<p>You can complain to us, and to the Information Commission.</p>' >> ~/website/privacy.html
```
