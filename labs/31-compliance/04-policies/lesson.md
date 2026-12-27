# Policies that people can follow

## What you'll learn
- Policy, standard, procedure and guideline
- What makes a rule good: people can keep it, and somebody can check it
- To handle exceptions
- To compare the paper with the machine

This is no legal advice. In some countries, employees or their representatives have a say in rules like these.

## Four kinds of documents
| Document | Answers | Changes | Example |
|---|---|---|---|
| **Policy** | What do we want, and why? | Every few years | "Only people who need it get access" |
| **Standard** | How much exactly? | When technology changes | "At least 14 characters" |
| **Procedure** | Who does what, in which order? | When the work changes | "1. Lily opens a ticket..." |
| **Guideline** | What would be a good way? | Any time | "Five ideas for a good password" |

The first three are duties, the last one is help. Keep them apart. If the number of characters stands in the policy, the management has to sign again when it changes. In a small company, policy and standard often share one page. That is fine.

The word "standard" has two meanings here: a document from outside such as ISO/IEC 27001, and the page with exact values inside a company.

## A good rule
A good rule passes two tests:

1. **Can people keep it** and still do their work?
2. **Can somebody check it**, so that two people come to the same answer?

| Bad | Why | Better |
|---|---|---|
| Passwords must be sufficiently strong | Nobody can check it | At least 14 characters |
| 24 characters, learned by heart | Nobody can keep it | A password manager |
| Never give it to anybody | It is right, but it does not help on Monday at 06:30 | Never. If somebody needs access, Paige gives him his own within an hour |
| No exceptions | They exist all the same, in secret | Ask, with a reason and an end date |

Use short sentences and "you". Say what to do, not only what is forbidden. Put a telephone number into it. Two pages are enough. A policy with forty rules has no reader.

If **everybody** goes around a rule, the rule is wrong. Do not begin with punishment, begin with the question: what are they trying to do? The help desk knows the answer:

```
awk -F, 'NR>1 {s[$3]+=$4} END {for (r in s) print s[r], r}' october.csv | sort -rn
```

This adds the fourth column (minutes) for every value of the third one (rule).

## Passwords today
What the experts advise has changed. NIST, the American standards institute, says in SP 800-63B (revision 4 of 2025):

- **Length** counts more than strange characters. At least 15 characters if the password is the only proof, at least 8 if there is a second factor.
- **No rules** about capitals, digits and special characters.
- **No change by the calendar**. Change it when there is a sign that somebody knows it.
- **Compare** new passwords with a list of leaked and common ones.
- **Allow password managers**, and allow people to paste a password.

The NCSC in the UK says much the same, and it recommends three random words. Our 14 characters together with a second factor fit to both. PCI DSS, the subject of the next lab, demands at least 12.

## Owner, approval, date
On the first page of each policy stand

- the **owner**: one person who keeps it up to date and answers questions
- the **approval** of the management: without it, the policy is a wish of the IT
- the **version** and the date of the **next review**
- for whom it counts

Then people must hear about it. Put it where they look, talk about it, and let them confirm that they have read it. Keep the list: a certification auditor asks for it, and a court would ask too.

```
comm -23 staff.txt has-read.txt > reminder.txt      names that are only in the first list
```

## Exceptions
There is always a machine that is too old for the rule. An **exception** (also called a waiver) makes this visible. It needs

- a **reason**
- something that makes the risk smaller in the meantime, a **compensating control**
- an **end date**
- the approval of somebody who may accept the risk

Look through the list every month. If the reason is gone, the exception ends, too. Do not delete the line: close it, with the date.

```
awk -F, 'NR>1 && $5<"2026-11-18"' exceptions.csv
```

Dates in the form year-month-day can be compared like words. This is one more reason to write them like this.

## The paper and the machine
A policy without a setting is a wish, and a setting without a policy is a surprise. Where a machine can enforce a rule, let it. On Ubuntu, the rules for new passwords stand in `/etc/security/pwquality.conf`, if the package `libpam-pwquality` is installed:

```
minlen = 8          the smallest length
minclass = 0        how many kinds of characters are demanded
dictcheck = 1       words from the dictionary are refused
```

Changes count for the next new password. Old passwords stay as they are, so tell people when they should choose a new one.

## Walkthrough
1. Access: Policy. 14 characters: Standard. New colleague and restore: Procedure. Five ideas: Guideline. Health data: Policy.
2. Nobody can check: 1, 5, 8. Nobody can keep: 2, 4, 7. Good: 3 and 6.
3. The awk line above: 195 minutes for "change every 30 days".
4. Policy Workshop: `Let people work with it for a month`.
5. 14 characters. When somebody may know it. Password manager. Never, and Paige helps. An exception with a date.
6. Martin Olson, Mary Oakley, in one year.
7. `cp ~/policies/password-policy.md ~/intranet/policies/`
8. `comm -23 ~/people/staff.txt ~/people/has-read.txt > ~/people/reminder.txt`
9. EX-03 ended on 15 August 2026.
10. No extension. No data on it until then. Close the line with a date.
11. `grep minlen /etc/security/pwquality.conf`: 8.
12. `sudo sed -i 's/^minlen = 8/minlen = 14/' /etc/security/pwquality.conf`

## Further reading
- [NIST SP 800-63B-4: authentication and passwords](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [NCSC: password policy, updating your approach](https://www.ncsc.gov.uk/collection/passwords/updating-your-approach)
- [SANS: examples of security policies](https://www.sans.org/information-security-policy/)
