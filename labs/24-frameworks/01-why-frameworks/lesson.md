# One language for security

## What you'll learn
- Why security people give attacks numbers and names
- Six frameworks, and the question that each one answers
- The difference between describing, setting a goal, giving a task and demanding
- What no framework can promise

## The same story in four versions
Imagine four people who saw the same accident. One says "he was hit from behind", one says "rear collision", one draws a picture, and one says "it was terrible". All four are right. But try to count how many accidents of this kind there were.

Security had this problem for years. *Phishing with attachment*, *malicious document*, *maldoc via SMTP*, *an infected mail*: four names for one trick. Whoever searches for one of them does not find the other three.

A **framework** solves this. It is a common order for a subject: names, groups and rules that many people agree on. In the framework **MITRE ATT&CK**, this trick has the number **T1566.001**. It means the same in every language, in every report and in every program.

You find numbers in a text with `grep`:

```
grep -il phishing ~/reports/*.txt       which files have this word? (-i: big or small letters, -l: only names)
grep -l T1566.001 ~/reports/*.txt       which files have this number?
grep -oE 'T[0-9]{4}(\.[0-9]{3})?' FILE  show only the numbers
```

A number does not replace the text. It says *what kind* of thing happened. The text says what happened *here*.

## Six frameworks, six questions
You do not learn frameworks by heart. You learn which question each of them answers.

| Framework | The question | Who keeps it | In this module |
|---|---|---|---|
| **Cyber kill chain** | How far did the attacker get? | Lockheed Martin, a company, 2011 | Lab 2 |
| **MITRE ATT&CK** | What exactly did he do, and how? | MITRE, a non-profit organisation | Labs 3 to 5 |
| **MITRE D3FEND** | What can we set against it? | MITRE | Lab 6 |
| **NIST CSF** | What does a company need as a whole, and where are we? | NIST, an agency of the US government | Lab 8 |
| **CIS Controls** | What do we do first? | Center for Internet Security, a non-profit organisation | Lab 9 |
| **NICE Framework** | Which work is there, and what must people know for it? | NIST | Labs 11 and 12 |

There are more. **PTES** and the **WSTG** describe how to test, and have their place in the module about penetration testing. **ISO/IEC 27001** is a standard against which a company can be checked and get a certificate.

All six in the table can be used without paying. You read them on the websites of their owners.

## Describe, aim, do, must
The word framework is used for very different texts. Before you use one, ask what kind of text it is:

- **It describes.** ATT&CK and the kill chain tell you what *attackers* do. They do not ask you to do anything.
- **It sets goals.** The CSF says what should be true: "Backups of data are created, protected, maintained, and tested". It does not say with which program and how often.
- **It says what to do.** The CIS Controls give tasks, many of them with a number: every week, after 45 days.
- **You must.** A law such as the GDPR, or a contract that somebody has signed. Here it is not enough to have a good reason for not doing it.

So nobody can "meet" ATT&CK or be "certified" for it. That would be like meeting a dictionary.

They fit together well. The CSF says: notice attacks. ATT&CK says which ones exist. D3FEND gives ideas how. The CIS Controls say what to do about it on Monday.

## What no framework can do
Three promises that you will hear, and that are wrong:

1. **"Certified by ATT&CK."** There is no such certificate for a product. MITRE has tested products in public, and publishes what they saw. That is a report, not a stamp.
2. **"We cover 100 per cent."** One technique can be done in ten ways. A rule that finds one of them leaves nine open. MITRE says itself that covering all techniques does not guarantee full protection, because there are attacks that nobody has written down yet.
3. **"We follow the framework, therefore we are safe."** A framework helps you to forget nothing. The work is still yours.

And they change. ATT&CK gets a new large version about twice a year, and numbers move. So always write down which version you used.

## Walkthrough
1. Mailbox: open the letters of Harbour Mutual, Northgate Foods and the harbour association.
2. Letters and promises: insurer, a CSF profile. Customer, a list of ATT&CK techniques. Association, the CIS Controls, first group.
3. `grep -il phishing ~/reports/*.txt`: only seaham.txt, so 1.
4. `cat ~/reports/*.txt`: Seaham, Tidewell and Calder began with an attachment, so 3.
5. `grep -l T1566.001 ~/reports/*.txt`: seaham.txt and calder.txt, so 2.
6. T1486 stands in both reports: the files were encrypted.
7. Tidewell: T1566.001, or T1204.002 for the opening of the file.
8. Sorting Board, first board: two cards each for ATT&CK and for the CSF, one for each of the others.
9. Second board: ATT&CK and kill chain describe, the CSF sets goals, the CIS Controls say what to do, GDPR and contract demand.
10. Technique Library, page About: version 20.2.
11. Letters and promises: the three entries that begin with Promise.
12. Mailbox: answer Mary with "First the question, then the framework".

## Further reading
- [MITRE ATT&CK](https://attack.mitre.org/)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)
- [CIS Critical Security Controls](https://www.cisecurity.org/controls)
- [MITRE D3FEND](https://d3fend.mitre.org/)
