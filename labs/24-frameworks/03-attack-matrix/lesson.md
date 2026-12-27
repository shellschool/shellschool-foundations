# ATT&CK: tactics and techniques

## What you'll learn
- How the ATT&CK matrix is built, and how its numbers work
- The difference between tactic, technique and procedure
- How to read a technique page, from the platforms to the detection
- How to tell three attacks on passwords apart
- Why old reports have numbers that you do not find any more

## Reasons and ways
**ATT&CK** is a free collection of what attackers have really done. The name stands for *Adversarial Tactics, Techniques, and Common Knowledge*. MITRE, a non-profit organisation, began with it in 2013 and reads public reports of real attacks. Nothing in it is invented.

You can imagine it as a large table, the **matrix**. On top stand the reasons, and below each reason stand the ways.

| Word | Question | Example | Number |
|---|---|---|---|
| **Tactic** | Why does he do it? | Credential Access: he wants passwords | TA0006 |
| **Technique** | How does he do it? | Brute Force: he tries until one fits | T1110 |
| **Sub-technique** | How exactly? | Password Spraying: one password, many accounts | T1110.003 |
| **Procedure** | How did it happen here? | On 16 November, 198.51.100.140 tried two passwords on 24 accounts | no number |

People often say **TTP** and mean all three: tactics, techniques, procedures.

ATT&CK has three of these tables: **Enterprise** (computers, networks, cloud), **Mobile** (telephones) and **ICS** (control of machines). In this module you use Enterprise.

| Enterprise, version 20.2 | |
|---|---|
| Tactics | 15 |
| Techniques | 227 |
| Sub-techniques | 479 |

(The clock of the lab computers stands at 18 November 2026. The library is newer, so that you learn the current numbers.)

## The fifteen tactics
| | Tactic | What he asks himself |
|---|---|---|
| Before | Reconnaissance, Resource Development | What do I know about them? What do I need? |
| In | Initial Access, Execution | How do I get in? How does my code run? |
| Stay | Persistence, Privilege Escalation | How do I stay? How do I get more rights? |
| Unseen | Stealth, Defense Impairment | How do I hide? How do I switch off the protection? |
| Around | Credential Access, Discovery, Lateral Movement | Which passwords? What is here? How do I get to the next computer? |
| Goal | Collection, Command and Control, Exfiltration, Impact | Which data? How do I give orders? How does it get out? How do I do damage? |

The order looks like a kill chain, but nobody has to follow it. An attacker jumps, goes back, and leaves things out.

When you do not know the tactic, do not look at the tool. Ask: **what did he want to reach at this moment?** The same scheduled task can serve Execution and Persistence. That is why some techniques stand in several columns.

## Reading a technique page
In the library, search for a number (`T1110.003`) or a word (`spraying`). Every page has the same parts, like on attack.mitre.org:

1. **The card:** number, tactic, platforms. If your company has no Mac, you can leave out what is only for macOS.
2. **The description:** what it is.
3. **Procedure examples:** which groups and programs were seen doing it.
4. **Mitigations:** what prevents it or makes it harder. They have numbers with an M. Example: M1027, Password Policies.
5. **Detection strategy:** how to notice it. It has a number with DET, and one or more **analytics** (AN), mostly one for each platform. Each analytic names the **data components** (DC) that you must collect. No data, no detection.
6. **References:** the reports from which all this comes.

For some techniques there is no mitigation, because they use a normal part of the system. Run keys are an example. Then you have to notice what you cannot forbid.

The whole matrix also lies as a file in `~/attack/matrix.json`. You know `jq` from the module about text:

```
jq length ~/attack/matrix.json                                          how many tactics?
jq -r '.[] | "\(.techniques | length) \(.name)"' ~/attack/matrix.json    techniques in each of them
```

## Three attacks on passwords
Brute Force has four sub-techniques. In a sign-in log they look similar: many failures. The difference is in **which users and which passwords** come together:

| Sub-technique | Users | Passwords | Where do the passwords come from? |
|---|---|---|---|
| .001 **Password Guessing** | one or few | many different | He guesses, or has a list |
| .002 **Password Cracking** | - | - | He has stolen the hashes and calculates at home. No line in your log |
| .003 **Password Spraying** | many | one for all, then a pause, then the next | Typical ones: company and year, season and year |
| .004 **Credential Stuffing** | many, also people who do not work here | each user has his own | Pairs from the leak of another website |

Count, and you see it. This shows how many different users and passwords a log has:

```
cut -d' ' -f3 ~/signins/night-a.log | sort -u | wc -l        different users
cut -d' ' -f5 ~/signins/night-a.log | sort -u | wc -l        different passwords
```

Normal logs do not write down a fingerprint of the password, and must not. Here a test page does it, so that you can learn the difference. In real logs you see only users, times and addresses.

## Numbers change
ATT&CK gets a large new version about twice a year. Techniques are added, split or put together. In April 2026 (version 19) something large happened: the tactic **Defense Evasion** disappeared. It became **Stealth** (he hides) and **Defense Impairment** (he breaks the protection). The old technique T1562, *Impair Defenses*, and its sub-techniques got new numbers.

So in old reports you find numbers that do not exist any more. They are **revoked**, and the page names the new one. The library here shows you both. Always write in your own report which version you used.

## Walkthrough
1. Page Tactics: 15.
2. Board What does he want now?: mail is Initial Access, macro is Execution, account and task are Persistence, the two questions are Discovery, Remote Desktop is Lateral Movement, encrypting is Impact.
3. Board Tactic, technique, procedure: short general words are tactics, ways are techniques, everything with a name, a time or an address is a procedure.
4. `jq -r '.[] | "\(.techniques | length) \(.name)"' ~/attack/matrix.json | sort -n`: Discovery with 34.
5. Search `spraying`, then open T1110.003.
6. Brute Force has 4 sub-techniques.
7. M1032, Multi-factor Authentication.
8. User Account Authentication, DC0002.
9. night-a.log: one user, 64 passwords: T1110.001.
10. night-b.log: 24 users, 2 passwords: T1110.003.
11. night-c.log: 30 users, 30 passwords: T1110.004.
12. T1078: Initial Access, Persistence, Privilege Escalation, Stealth: 4.
13. T1562.001 is T1685 today.

## Further reading
- [ATT&CK: Get started](https://attack.mitre.org/resources/)
- [ATT&CK T1110.003: Password Spraying](https://attack.mitre.org/techniques/T1110/003/)
- [ATT&CK: Design and philosophy (PDF)](https://attack.mitre.org/docs/ATTACK_Design_and_Philosophy_March_2020.pdf)
- [Version history of ATT&CK](https://attack.mitre.org/resources/versions/)
