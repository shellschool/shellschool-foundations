# The NIST Cybersecurity Framework

## What you'll learn
- The six functions, and how the framework is built
- How to read a number such as PR.DS-11
- How to rate a company with evidence
- How a current and a target profile become a plan
- What the framework does not want to be

## A framework for the whole company
ATT&CK looks at attackers. The **NIST Cybersecurity Framework**, or **CSF**, looks at the company. It answers the question: *have we thought of everything?*

NIST is an agency of the US government that makes standards. The first version of the CSF came in 2014, for power plants and other critical companies. Version **2.0** is from **26 February 2024**, and is meant for everybody: the baker, the hospital, the ministry. It has 32 pages, costs nothing, and is used all over the world.

It sets **goals**, called outcomes. It does not say how to reach them. "Networks are monitored" is an outcome. With which program, that is your decision.

## The six functions
| Function | The question | Examples |
|---|---|---|
| **Govern** (GV) | Who decides, and how much risk do we accept? | Responsibilities, rules, demands on suppliers |
| **Identify** (ID) | What do we have, and what could happen to it? | List of computers, risk assessment |
| **Protect** (PR) | How do we make it harder? | Sign-in, training, backups, updates |
| **Detect** (DE) | How do we notice it? | Monitoring, looking at alarms |
| **Respond** (RS) | What do we do when it happens? | Plan, limiting, informing |
| **Recover** (RC) | How do we get back to normal? | Restoring, telling customers |

**Govern** is new in version 2.0. In the picture it stands in the middle of the wheel, because it steers the other five.

The functions are **not steps**. All six run at the same time, all year.

One case leads many people astray: *making* a backup is Protect. *Using* it is Recover.

## Reading the numbers
The **Core** is the heart of the framework. It has three levels:

```
PR            function       Protect
PR.DS         category       Data Security
PR.DS-11      subcategory    Backups of data are created, protected, maintained, and tested
```

There are 6 functions, 22 categories and 106 subcategories. The numbers have gaps: some outcomes of the older version have moved, and NIST did not use their numbers again.

The list is also a file here. A line has number, function, category, outcome:

```
grep '^DE' ~/csf/core.csv                       everything about Detect
grep -i 'supplier' ~/csf/core.csv               a word
tail -n +2 FILE | wc -l                         count lines without the heading
```

## Evidence before opinion
A **profile** describes a company with the help of the Core. For every outcome you write how it is. And for every answer there is one question: **how do we know that?**

- "We have a list of all computers." When was it changed? Is it complete?
- "We have backups." When did somebody try to bring one back?
- "We monitor the network." Who looked into the log yesterday?

Two lists can be compared with `comm`. It needs both of them sorted. With `-13` it shows only what is in the second list and not in the first:

```
comm -13 <(tail -n +2 ~/evidence/inventory.csv | cut -d, -f1 | sort) \
         <(awk '{print $3}' ~/evidence/network.log | sort)
```

The CSF does not say how to rate. Here we use four words: *No*, *Partly*, *Mostly*, *Yes, and checked*. Whoever writes "yes" without evidence lies to himself first.

## From two profiles to a plan
- The **current profile** says how it is today.
- The **target profile** says how it should be. It follows from what the company needs, not from the wish to be the best.
- The difference is the **gap**.

A large gap is not automatically the first one to close. Look at three things: how large is the damage if nothing happens, what does it cost, and who demands it? A plan with one name and an hour of work can be worth more than an expensive program.

Do not take on twenty things. Three that are done are better than twenty that were begun.

## Tiers
The CSF has four **tiers** that describe how a company deals with risk:

| Tier | Name | In short |
|---|---|---|
| 1 | **Partial** | Case by case, nothing written down |
| 2 | **Risk Informed** | The management knows and agrees, but there is no rule for everybody |
| 3 | **Repeatable** | Written rules, followed everywhere, renewed regularly |
| 4 | **Adaptive** | The company learns all the time |

They are no school marks. A small company can be right at tier 2.

## What the CSF is not
- **No certificate.** NIST does not check companies and does not give a stamp. Who needs a certificate looks at ISO/IEC 27001.
- **No law** for private companies. But customers, insurers and some contracts ask for it.
- **No instruction.** For concrete measures you need something else, such as the CIS Controls in the next lab.

## Walkthrough
1. CSF Profile, tab The Core: click on all six parts of the wheel.
2. Sorting Board: responsibilities and suppliers in Govern, list and meeting in Identify, second proof, training and making backups in Protect, alarm in Detect, laptop and authority in Respond, bringing back in Recover.
3. `tail -n +2 ~/csf/core.csv | wc -l`: 106.
4. `grep -i backups ~/csf/core.csv`: PR.DS-11.
5. `comm` with both lists: 3 computers.
6. `grep restore ~/evidence/backup.log`: 2026-09-14.
7. Current: only the backups are at "Yes, and checked". Most others are at "Partly" or "No".
8. Goal: "Mostly" is enough for many. The sign-in and the backups need "Yes, and checked".
9. No gap: PR.DS-11.
10. Plan: Sign-in and Plan for an incident, because the insurer demands them, and a third one, for example Who is responsible.
11. Tier 1. The goal follows from need and money. All six run at the same time.
12. "Because there is evidence for every point."

## Further reading
- [NIST CSWP 29: The NIST Cybersecurity Framework 2.0 (PDF)](https://nvlpubs.nist.gov/nistpubs/CSWP/NIST.CSWP.29.pdf)
- [NIST: Quick start guides, also for small companies](https://www.nist.gov/cyberframework/quick-start-guides)
