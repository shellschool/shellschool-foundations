# Law, standard, contract, policy

Four kinds of rules tell a company what to do, and each of them is enforced by somebody else. Sort the rules of Harbourline, read a real contract with a pen in your hand, and find out which rule wins when two of them disagree.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/01-law-standard-contract) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Which rules are there?

### 1. Standards use small words with a fixed meaning. How many requirements does `~/library/has-7.txt` have?

A standard is a list of requirements with explanations around them. In between are recommendations and permissions, and all of them look alike. The small word decides: only "shall" is a requirement. Count them, and you know how much work this document really is.

- `grep` finds lines with a word. One of its options counts them, so that you do not have to.
- `grep -c shall ~/library/has-7.txt`

**Answer:** `5`

### 2. Open the **Obligations Register**, and give each of the eight rules its **kind**

Who has written the rule? That is the whole trick. A parliament writes laws. Experts of an organisation write standards, for everybody who wants them. Two parties write a contract. And your own management writes policies. Click on a row, read the note, and choose.

- UK GDPR and HIPAA: `Law`.
- Harbour Bank and Northgate: `Contract`.
- PCI DSS, ISO/IEC 27001 and HAS-7: `Standard`.
- Password rules: `Policy`.

### 3. And now the more important question for the same eight: **why** does it count for us, or does it not?

The same standard can be a strict duty for one company and a hobby for another. What makes the difference is a law or a signature. Go through the eight rules again, and ask each time: what would happen today, if we did not care about it?

- UK GDPR: `A law says so`.
- Card agreement, PCI DSS: `We signed a contract`.
- Password rules, HAS-7: `We decided it ourselves`.
- ISO/IEC 27001, Northgate, HIPAA: `It does not count for us`.

## Read what you sign

### 4. Take the pen in the **Reader**: mark all security duties for Harbourline in the contract, on both pages, and check your marks

Security duties hide in contracts between prices and friendly words. Read each line with three questions: is it a duty, is it a duty for us, and is it about security or proof? Click on a line to mark it. "Check my marks" tells you how many are still missing.

- Mark 4.1, 4.2, 4.3 and 4.5 on the first page, 5.1 and 5.2 on the second.
- Then press `Check my marks`.

### 5. By which day must Harbourline show its certificate?

A duty without a date is a wish. This one has a date, and it is closer than it looks: a certificate needs a working management system, some months of records, an internal audit, and two visits of an auditor.

- It is on the second page of the contract, "Proof and payment".
- Line 5.1 names the day.

**Answer:** `2027-06-30`

### 6. Suppose Mary has signed. On Wednesday, 18 November 2026, at 16:30, Martin finds out that somebody has read orders of Northgate. When must Northgate know it at the latest?

The contract gives 24 hours, counted from the moment when we become aware of it. Not from the moment when it happened, and not from the next working day. `date` can calculate with times, so that nobody has to do it in the head at night.

- `date -d` understands a day, a time and "24 hours" together. Do not write a plus sign after the time.
- `date -d '2026-11-18 16:30 24 hours' '+%F %R'`

**Answer:** `2026-11-19 16:30`

### 7. Our own rule for logs in `~/policies/logging.txt` would break the contract. Change the number in the file, so that both fit together

Our policy says that logs are deleted after 30 days. The contract wants 12 months. If both are signed, somebody who obeys our own policy breaks the contract, every single day. The policy has to give way. Change it, but leave the other rules as they are.

```
sed -i 's/30 days/12 months/' ~/policies/logging.txt
```

## One control, many rules

### 8. `~/register/requirements.csv` lists what all our rules demand. Which **topic** do most rules ask for?

Seventeen lines from four rule books. Read them by topic and not by book, and they shrink to six subjects. The one with the most lines is where good work pays off best. Cut out the third column, sort it, and count.

- `cut -d, -f3` prints only the third column. `sort | uniq -c` counts equal lines.
- `cut -d, -f3 ~/register/requirements.csv | sort | uniq -c | sort -rn`

**Answer:** `access control`

### 9. Make a list for Martin: all lines about `logging` from this file, into `~/register/logging.csv`

Martin will build one log server. Who is happy with it? Give him the list of all rules that ask for logging, so that he sees the strictest number, and so that you can show the same evidence to all of them later. This is called mapping.

```
grep ',logging$' ~/register/requirements.csv > ~/register/logging.csv
```

### 10. Rules get new editions. In `~/library/index.csv` one standard is an old edition. Which year is the **current** edition of it from?

Whoever works with an old edition works on the wrong list. Certificates for the edition of 2013 have been worthless since the end of October 2025. So check your library once a year, and write down when you did it. The index shows who has forgotten it.

- `cat ~/library/index.csv` and look for the oldest date in the last column.
- It is ISO/IEC 27001 in the edition of 2013. The lesson names the current one.

**Answer:** `2022`

## Tell the truth

### 11. Three colleagues want to praise us. Open **Claims**, and decide for each sentence

Sales people love short sentences. Your job is not to forbid them, but to make them true. Three questions help: who has checked it, against what, and for which part of the company? If one answer is missing, the sentence is not finished.

- GDPR: `No, nobody has certified that`.
- Data centre: `Only with the scope beside it`.
- HAS-7: `Yes, this is true`.

### 12. Our website claims something as well: `~/website/trust.html`. Make the sentence true

This sentence has been on our website for a month. Nobody meant harm: somebody thought that the certificate of the provider is ours. For a customer who relies on it, this makes no difference. Correct it today, not after the audit.

```
sed -i 's/Harbourline is ISO 27001 certified/Harbourline is working towards ISO\/IEC 27001/' ~/website/trust.html
```
