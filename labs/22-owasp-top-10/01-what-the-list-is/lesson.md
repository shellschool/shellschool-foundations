# What the OWASP Top 10 is

## What you'll learn
- Who writes the OWASP Top 10, and what it is made for
- How the places are given, and why counting is harder than it looks
- What changed between 2021 and 2025
- The five steps that you use in every lab of this module

## A list that everybody knows
**OWASP**, the Open Worldwide Application Security Project, is a non-profit foundation. Volunteers write free guides and tools about the security of software. The best known of them is the **OWASP Top 10**: ten families of mistakes in web applications. The first edition came in 2003. The edition of 2025 is the eighth.

The list is an **awareness document**. It wants developers and managers to know the most common risks. Many contracts and standards point to it, and most reports of penetration tests use its numbers.

| It is | It is not |
|---|---|
| a common language: "this is an A01" | a complete checklist |
| a good start for training and reviews | a law, or a certificate |
| a look at the past years | a forecast |

For a complete check, OWASP has another document, the **ASVS** (Application Security Verification Standard), with hundreds of exact requirements. For the repair there are the **Cheat Sheets**. You find links to both in every lab.

## The ten categories of 2025

| Number | Name | In one sentence | Lab |
|---|---|---|---|
| A01 | Broken Access Control | People get what is not theirs | 2 |
| A02 | Security Misconfiguration | Good code, wrong settings | 3 |
| A03 | Software Supply Chain Failures | The danger comes with the parts of others | 4 |
| A04 | Cryptographic Failures | Secrets without protection, or with a bad one | 5 |
| A05 | Injection | Input becomes a command | 6 |
| A06 | Insecure Design | The rule itself is wrong or missing | 7 |
| A07 | Authentication Failures | The door believes the wrong person | 8 |
| A08 | Software or Data Integrity Failures | Nobody checks whether something was changed | 9 |
| A09 | Security Logging and Alerting Failures | It happens, and nobody notices | 10 |
| A10 | Mishandling of Exceptional Conditions | Something unexpected happens, and the program does the wrong thing | 11 |

## Categories and CWE numbers
**CWE** (Common Weakness Enumeration) is a dictionary of weaknesses, kept by the organisation MITRE. It has more than 900 entries. `CWE-89` is SQL injection, `CWE-79` is cross-site scripting, `CWE-862` is missing authorization. A scanner and a test report give you these numbers.

A category of the Top 10 is a box with several CWE numbers. A01 holds 40 of them, A09 only 5. Together there are about 250. Do not mix it up with **CVE**: a CVE number names one hole in one product, a CWE number names a kind of mistake.

## Findings or applications
Companies that test software send their results to OWASP. For 2025 these were results of more than 2.8 million applications. How do you make a list from it?

The first idea is to add up all findings. But a tool that finds the same mistake on 4,000 pages reports it 4,000 times. A person writes it down once. The sum tells you more about the tools than about the mistakes.

So OWASP counts **applications**: how many of the tested ones have this weakness at least once? The answer in percent is the **incidence rate**.

```
incidence rate = applications with the weakness / applications tested * 100
```
Two commands show the difference. The file has one line for each application and weakness:
```bash
tail -n +2 survey.csv | awk -F, '{s[$2]+=$3} END {for (k in s) print s[k], k}' | sort -nr   # findings
tail -n +2 survey.csv | cut -d, -f2 | sort | uniq -c | sort -nr                             # applications
```
`tail -n +2` leaves out the first line with the names of the columns. `awk -F,` splits at the comma, and `s[$2]+=$3` adds the third column to the sum of the weakness in the second.

## From the numbers to the places
These numbers stand in the score table of each category:

| Column | Question |
|---|---|
| incidence rate | how many applications have it? |
| coverage | how many were tested for it at all? |
| exploit | how easy is an attack? From the CVSS scores of known CVEs |
| impact | how much damage does it do? Also from CVSS |

Twelve candidates came out of the data. Then comes the second half: data are a look into the past. A new kind of attack is seen by people years before programs can test for it. So OWASP asks professionals in a **survey**, and two places can be given this way. In 2025, half of them put the software supply chain in first place. Logging and alerting, too, is there because of the survey: no scanner can see that an alarm is missing.

The order is a compromise, and it is an average. For **your** application the order may be different. A shop fears other things than a weather page.

## What changed since 2021

| 2025 | 2021 |
|---|---|
| A01 Broken Access Control | A01, and A10 Server-Side Request Forgery is a part of it now |
| A02 Security Misconfiguration | was A05 |
| A03 Software Supply Chain Failures | was A06 Vulnerable and Outdated Components, now wider |
| A04 Cryptographic Failures | was A02 |
| A05 Injection | was A03 |
| A06 Insecure Design | was A04 |
| A07 Authentication Failures | same place, shorter name |
| A08 Software or Data Integrity Failures | same place |
| A09 Security Logging and Alerting Failures | same place, "alerting" is new in the name |
| A10 Mishandling of Exceptional Conditions | **new** |

Many reports and tools still use the numbers of 2021. So always write the year with it: `A05:2025` is Injection, `A05:2021` is Security Misconfiguration.

## Five steps
Every lab of this module goes the same way. It is also the way of a good repair at work:

1. **See it.** Use the application like a visitor, and see what goes wrong.
2. **Read it.** Find the line in the code or in the settings. Name the cause, not the symptom.
3. **Trace it.** Look into the logs: has somebody used it already?
4. **Repair it.** At the cause, on the server, in one place.
5. **Prove it.** The bad case is closed, the good case still works, and a program can check both again tomorrow.

The applications are small, with 40 to 120 lines of Python or JavaScript. They run for real in your browser: what you write is what the server does. A running service has read its program at the start. After a change it needs a restart:
```bash
sudo systemctl restart pinboard
journalctl -u pinboard -n 20      # if it does not start: the reason
retest                            # does the repair hold?
```
You can change the files in the Code Editor, with `nano`, or with `patch`. A **patch** shows a change as lines with `-` (old) and `+` (new). "Show answer" gives you the repair in this form.

If nothing works any more, press **Reset** at the top. Then the lab begins again.

Everything here belongs to a fictional company. Test such things only on systems that are yours, or with a written permission.

## Walkthrough
1. `cat 2021.csv 2025.csv`, look for the name without an older brother.
2. The last line of `2021.csv`.
3. `grep '^CWE-89,' cwe-map.csv`
4. `grep -c 'A09:2025' cwe-map.csv`
5. Add up column 3 with `awk`, sort with `sort -nr`.
6. Count the lines for each CWE with `sort | uniq -c`.
7. Applications with it, divided by 40, times 100.
8. `tail -n +2 2025.csv | sort -t, -k5 -nr`
9. Open `/feed.json`, read the drafts.
10. Look for `published` in `~/pinboard/app.py`.
11. `grep 'feed.json' /var/log/nginx/pinboard.access.log`
12. Use the filter of `board()` in `feed()` too, then restart.
13. `retest`

## Further reading
- [OWASP Top 10:2025, introduction and method](https://owasp.org/Top10/2025/0x00_2025-Introduction/)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)
- [MITRE: the CWE list](https://cwe.mitre.org/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
