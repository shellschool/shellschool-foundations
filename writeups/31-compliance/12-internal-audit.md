# The internal audit

Seven rules, one server, and a colleague who says that everything is fine. You are the auditor this time. Compare what is written with what is really there, take a fair sample, write down facts instead of opinions, and touch nothing.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/12-internal-audit) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Before you begin

### 1. First the most important question of every audit. In **Who may audit what?**, decide who is independent enough

An audit is worth as much as the freedom of the person who does it. If a bad result would hurt the auditor himself, nobody will believe a good one. Look at the three ideas, and ask each time: would he have to write a finding against himself?

- Martin: `No`.
- Lily: `Yes`.
- The consultant: `No`.

### 2. Martin is waiting. Hold **The opening meeting**

Martin is not your enemy, and he is not the subject. But a person who is nervous hides things that are harmless. Five minutes at the beginning decide whether you see the real system or a tidy one. Tell him what you do, why you have to look yourself, and what you will not do.

- `I compare seven rules`, `What you tell me is a beginning`, `No.
- I change nothing`.

## Look at the source

### 3. Rule R2. Compare the group `sudo` with `~/audit/admins-approved.txt`. Who is an administrator **without** an approval?

On this server, whoever is in the group `sudo` can do everything. Mary has approved a list. So there are two lists, and every name that is in only one of them is interesting. Ask the system for its list, not Martin.

- `getent group sudo` shows the members, separated by commas.
- `cat ~/audit/admins-approved.txt` shows who is approved.

**Answer:** `jason`

### 4. Rule R3. Which login of `~/audit/people.csv` belongs to somebody who has **left**, and still has an account on this server?

The list of Lily says who works here and who has left. The server has its own list. Three seconds of work compare them, and all the same this is one of the most frequent findings in the world: nobody tells the IT when somebody leaves.

- `cat ~/audit/people.csv`: who has the status `left`?
- `getent passwd rose` prints a line, so the account still exists. `sudo passwd -S rose` prints a `P`: the password still works.

**Answer:** `rose`

### 5. Was this only an open door, or did somebody walk through it? On which **day in October** was this account used for the last time?

An open door is one thing. A door through which somebody walked is another one, and Mary must know the difference today, not in the report. The logs of October are in an older file. Look for the name, and look at the address, too. The office is 10.20.4.0/24.

- `grep rose /var/log/auth.log.2`
- The first of the three lines says "Accepted password for rose".

**Answer:** `2026-10-21`

### 6. Rule R4. Ask the running SSH service, not only the file: which value does `passwordauthentication` have?

You could read the file `/etc/ssh/sshd_config`. But it includes other files, and the last word is not always where you look. Better ask the service itself which values it uses. The option prints about a hundred lines, so search for the right one.

- `sudo sshd -T` prints everything that is in force.
- `sudo sshd -T | grep passwordauth`

**Answer:** `yes`

## A fair sample

### 7. Rule R5. `/var/log/backup-report.csv` has 92 nights. Take a random sample of **10** nights, without the heading, into `~/audit/sample.csv`

92 nights are not many, but in a large company it would be 9,000. So practise it once. The choice must be random, and the heading is no night. Let the computer choose. If you choose yourself, you take the beginning, the end, and the ones that look interesting.

```
tail -n +2 /var/log/backup-report.csv | shuf -n 10 > ~/audit/sample.csv
```

### 8. In your sample, everything may look fine. Now test the whole list: how many nights have **failed**?

Look at your ten nights. Is there a failure among them? In six of ten cases there is none, and an auditor who stops here writes "all fine". You have the whole list, so there is no reason to guess. Count all of them.

- The word in the third column is `FAILED`.
- `grep -c FAILED /var/log/backup-report.csv`

**Answer:** `4`

### 9. The rule says: a failed backup is repeated the next day. One time, the next night failed as well. What is the date of this **second** night?

One failed night is no disaster, if somebody repeats it. The rule says so. Look at the four dates. Three stand alone, and the next night is fine. One time, two of them stand side by side, and this means that nobody has looked at the report in the morning.

- `grep FAILED /var/log/backup-report.csv` shows the four lines.
- Which two dates are neighbours?

**Answer:** `2026-09-07`

### 10. Rule R6. When was a restore tested for the last time? Look at `/srv/it/restore-tests.txt`

A backup that nobody has restored is a hope. There is a small file for the tests, and it was kept well for a while. Then somebody had no time, and after that nobody thought of it any more. When was the last time, and how long ago is this?

- `cat /srv/it/restore-tests.txt`
- The newest entry is at the end.

**Answer:** `2024-11-07`

## Write and talk

### 11. Check R1 and R7 as well. Then fill in `~/audit/working-paper.csv`: for each rule `ok` or `fail`, and a few words of evidence

Two rules are left: the length of passwords, and the folder with the contracts. Look at both. Then fill in the paper. One line for each rule, with a fact that a colleague can check without you. And leave the folder as it is, even if your fingers itch.

```
sed -i -e 's/^R1,.*/R1,ok,minlen = 14 in pwquality.conf/' -e 's/^R2,.*/R2,fail,jason is in the group sudo and not on the approved list/' -e 's/^R3,.*/R3,fail,account rose exists on 2026-11-18 and her last day was 2026-09-30/' ~/audit/working-paper.csv
sed -i -e 's/^R4,.*/R4,fail,sshd -T says passwordauthentication yes/' -e 's/^R5,.*/R5,fail,4 of 92 nights failed and 2026-09-07 was no repetition/' -e 's/^R6,.*/R6,fail,last test on 2024-11-07/' -e 's/^R7,.*/R7,fail,the folder has 755 so everybody can read it/' ~/audit/working-paper.csv
```

### 12. Tell them before you write the report. Hold **The closing meeting**

You know it, and they do not. Tell them now, before it stands in a report. Rule, fact, date, and nothing about people. Do not forget what is good. And do not offer to repair it: next year you would have to audit your own work.

- `R3: the account rose`, `R1 is kept`, `You get the report by Friday`.
