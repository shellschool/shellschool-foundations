# The internal audit

## What you'll learn
- Criteria, evidence, findings: the three words of every audit
- Who may audit what
- To check accounts, settings and logs against a rule
- To sample fairly, and to write results that others can repeat

This is an introduction in our own words, as of December 2026, and no legal advice.

## What an audit is
An **audit** compares two things: what **should** be, and what **is**.

| Word | Meaning | Here |
|---|---|---|
| **Criteria** | What should be: rules, standards, contracts, laws | R1 to R7 in `criteria.txt` |
| **Evidence** | What is: something that others can check again | The output of a command, a log line, a signed list |
| **Finding** | The result of the comparison | R1 is kept. R3 is not |

An audit is no **penetration test**: there, somebody tries to break in. And it is no exam for people. It asks whether a system of rules works.

There are three parties that can look at you:

- **First party**: the company checks itself. This is the **internal audit**, demanded by clause 9.2 of ISO/IEC 27001.
- **Second party**: a customer checks his supplier.
- **Third party**: an independent body checks for a certificate.

How to do it well is described in ISO 19011, whose newest edition is from 2026.

## Who may audit
Three things are necessary: the auditor is **independent** of what he checks, he is **competent**, and he can report to the **management** directly.

**Nobody audits his own work.** In a small company this is not easy, but possible: the head of personnel checks IT, IT checks personnel, or somebody comes from outside. Whoever has written the documents, or will repair the mistakes, is out.

## Before you begin
1. The **audit programme**: which areas in which year. Not everything at once.
2. The **plan** for this audit: scope, criteria, day, who talks to whom.
3. The **opening meeting**: five minutes in which people hear what happens, and that it is about the system.

Say one thing clearly: **you change nothing.** If you repair something, the evidence is gone, and nobody looks for the cause. If something is dangerous, tell the person in charge at once, and let him act.

## Looking at the source
There are three kinds of evidence, from weak to strong: what somebody **tells** you, what stands in a **document**, and what you **see yourself** at the source.

```
getent group sudo                      the members of a group
getent group sudo | cut -d: -f4 | tr ',' '\n' | grep -vxFf approved.txt
                                       those who are not on the list
getent passwd rose                     does this account exist?
sudo passwd -S rose                    P: a password works, L: locked
last rose                              the last sign-ins of this user
sudo sshd -T | grep passwordauth       the setting that really counts
grep 'for rose' /var/log/auth.log.2    did somebody use the account?
stat -c '%a %U %G %n' /srv/people      rights and owner of a folder
```

`grep -vxFf list` means: show the lines (`-v`: not) that stand in the file `list`, as a whole line (`-x`) and as plain text (`-F`).

Two more tips. `getent` only shows that an account exists. Whether it is still open, `passwd -S` tells you. Ask the **running program** if you can, not only its file: `sshd -T` prints what is in force, with all includes. And if a door was open, look whether somebody went through. It changes how serious a finding is.

## Sampling
You cannot look at everything. A **sample** is a part, chosen so that it can speak for the whole.

- The **population** is the complete list. Ask how it was made, and count it.
- Choose at **random**, and do not let the audited person choose.
- Write down the size of the population, the size of the sample, and how you chose it.

```
wc -l backup-report.csv
tail -n +2 backup-report.csv | shuf -n 10 > sample.csv
grep -c FAILED backup-report.csv
```

With 4 failures in 92 nights, a sample of 10 finds none of them in about six of ten cases. So write "in 10 of 92 nights there was no failure", and not "there are no failures". If the data can be read by a computer, test all of it.

## Working papers
A **working paper** is the notebook of the audit. For every rule: what did you check, how, what did you see, what is the result? The test for a good one: a colleague who was not there comes to the same result with it.

| Good | Bad |
|---|---|
| `R3,fail,account rose active on 2026-11-18 and last day 2026-09-30` | `R3,fail,sloppy` |
| `R1,ok,minlen = 14 in pwquality.conf` | `R1,ok,Martin says so` |

Write down what is **good**, too. Mary must know what she can rely on.

## The closing meeting
Tell the people the results before you write the report. They can correct a misunderstanding, and nobody is surprised. Speak about rules, facts and dates, never about character. "Martin has forgotten it" is a guess about a cause. "The account was open 49 days after the last day" is a fact.

Then the report goes to the management. What happens with the findings is the subject of the next lab.

## Walkthrough
1. Martin: No. Lily: Yes. The consultant: No.
2. Seven rules, not about you. Something that can be checked again. I change nothing.
3. `getent group sudo`: learner, ops, jason. `jason` is not on the list.
4. `rose` has left, and `getent passwd rose` still finds her.
5. `grep rose /var/log/auth.log.2`: 21 October 2026, from an address outside.
6. `sudo sshd -T | grep passwordauth`: yes.
7. `tail -n +2 /var/log/backup-report.csv | shuf -n 10 > ~/audit/sample.csv`
8. `grep -c FAILED /var/log/backup-report.csv`: 4.
9. 6 and 7 September both failed. The second one is 2026-09-07.
10. The last test was on 2024-11-07, two years ago.
11. R1 ok, all others fail. R7: the folder has 755, everybody can read it.
12. Rule, fact, date. What works. Report, answer, second look.

## Further reading
- [ISO 19011: guidelines for auditing management systems](https://www.iso.org/standard/19011)
- [NIST SP 800-53A: assessing security and privacy controls](https://csrc.nist.gov/pubs/sp/800/53/a/r5/final)
- [CIS Controls: control 5, account management](https://www.cisecurity.org/controls/account-management)
