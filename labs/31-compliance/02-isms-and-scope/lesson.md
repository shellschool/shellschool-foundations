# ISO 27001: the management system

## What you'll learn
- What a management system is, and what it is not
- The clauses 4 to 10 of ISO/IEC 27001 in plain words
- To write a scope
- To keep documents and objectives in order

This lesson describes the standard in our own words. The text itself is protected by copyright and is sold by ISO and by the national bodies, such as BSI in the UK. Whoever works for a certificate needs the original. It is the state of December 2026, and no legal advice.

## A way of working, not a product
**ISO/IEC 27001** describes how an organisation manages its information security. The current edition is from October 2022, with a small amendment from 2024. What it asks for is an **ISMS**, an information security management system.

A management system is a way of working that does not depend on one clever person. Think of a good kitchen: the cook may be ill, and the food is still safe, because there are rules, checks, and a list on the fridge that somebody signs.

So you cannot install an ISMS at the weekend. And a certificate does not say "this company cannot be hacked". It says: this company knows its risks, decides about them, checks its work, and repairs what goes wrong.

The family has more members. ISO/IEC 27000 gives an overview, **27002** explains the controls in detail, 27005 is about risk. Of these, only 27001 can be certified.

## The clauses 4 to 10
Clauses 1 to 3 are introduction. Everything from 4 to 10 is a requirement, and nothing of it can be left out.

| Clause | Subject | In plain words |
|---|---|---|
| **4** | Context | Where do we stand, who expects something from us, what belongs to the system |
| **5** | Leadership | The management wants it, writes the policy, names people |
| **6** | Planning | Risks and how we treat them, objectives |
| **7** | Support | People, knowledge, awareness, documents |
| **8** | Operation | Do it, and keep the records |
| **9** | Checking (performance evaluation) | Numbers, internal audit (9.2), management review (9.3) |
| **10** | Improvement | Correct mistakes, remove their causes (10.2) |

Behind it stands an old idea, the circle of **plan, do, check, act**:

- **Plan**: 4, 5, 6 and 7
- **Do**: 8
- **Check**: 9
- **Act**: 10, and then you begin again

The new edition of the standard does not draw this circle any more, but the order of the clauses still follows it. Clause 7 is a guest in both of the first parts, plan and do.

Since the amendment of 2024, clause 4 contains a sentence about **climate change**: the organisation has to determine whether it is a relevant issue. For an office on a hill, perhaps not. For servers in a cellar at the harbour, it is.

After clause 10 comes **Annex A**, a list of 93 controls. It is the subject of the next lab.

## The scope
The **scope** says where the ISMS begins and where it ends. It is a document of its own (clause 4.3), and its short form stands on the certificate. A good scope answers four questions:

1. **What** does it cover? Services and activities, not only machines.
2. **Where** and by whom?
3. Which **interfaces** are there? The things that somebody else does for you, such as a hosting provider.
4. What is **not included**, and why?

Two classic mistakes. "Everything" is no scope, because nobody can see where it ends. And the smallest corner of the company gives a certificate quickly, but the customer who asked for it will read the scope.

```
cp ~/isms/scope-template.txt ~/isms/scope.txt
nano ~/isms/scope.txt
```

## The part of the management
Clause 5 is short, and many certificates fail because of it. The management must

- say what it wants, in a **security policy**
- give people, time and money
- name who is responsible for what
- look at the results at planned intervals, in practice at least once a year: the **management review**

The auditor talks to the management in person. "Our IT does this" is the wrong answer.

How long does it take? For a small company, about half a year is a usual time. The certification auditor wants to see that the system already runs: risks were treated, an internal audit has been done, and the management has reviewed it.

## Documents under control
The standard calls it **documented information**. It demands some documents by name, among them the scope, the policy, the risk method, the treatment plan, the statement of applicability, the objectives, proof of competence, the audit programme with its results, the results of the management review, and what was done about mistakes.

Each document needs a version, an approval, and a date for the next look at it. People must find the current edition, and must not find an old one by mistake.

```
comm -13 <(ls docs) required.txt       lines that are only in the second list
grep -L '^Approved:' *                 files WITHOUT such a line
grep -H '^Next review' * | sort -t: -k3     all dates, in order
```

`comm` compares two sorted lists. `-1` hides what is only in the first one, `-3` hides what is in both.

Fewer pages are better. A document of one page that people follow is worth more than fifty pages from a consultant.

## Objectives that can be measured
"We become more secure" cannot fail, so it cannot succeed either. An **objective** needs a thing, a number and a date: 95 per cent of the critical updates within 14 days, measured every quarter.

```
awk -F, 'NR>1 {n++; if ($5<=14) k++} END {print 100*k/n}' updates.csv
```

This counts all lines without the header (`n`), and those with 14 days or less (`k`). Be honest with the result. An objective that was missed, with a plan beside it, does not cost a certificate. A number that nobody believes does.

## Walkthrough
1. In this order: 4 Context, 5 Leadership, 6 Planning, 7 Support, 8 Operation, 9 Checking, 10 Improvement.
2. The first three: Plan. Train: Plan or Do. Carry out: Do. Audit and review: Check. Repair: Act.
3. Martin: too vague. Simon: too small. Lily: good.
4. `cp` the template, then fill in the booking service, Harbour Road 4, Tidewater Hosting and Quayside Cranes.
5. No, clause 5 is about you. Approve, give time, look at the results. The climate sentence is real. About half a year.
6. `comm -13 <(ls ~/isms/docs) ~/isms/required.txt`: management-review.txt.
7. `cd ~/isms/docs; grep -L '^Approved:' *`: risk-method.txt.
8. `sed -i 's/^Version: 0.9/Version: 1.0\nApproved: Mary Oakley, 2026-11-18/' risk-method.txt`
9. `grep '^Next review' *`: security-policy.txt, due since 16 June 2026.
10. `mv ~/isms/docs/password-rules-v1.txt ~/isms/archive/`
11. 2, 4 and 5 can be measured. 1, 3 and 6 are wishes.
12. 17 of 20 updates: 85 per cent.

## Further reading
- [ISO: ISO/IEC 27001, information security management systems](https://www.iso.org/standard/27001)
- [NCSC: 10 steps to cyber security](https://www.ncsc.gov.uk/collection/10-steps)
- [UKAS: who is accredited to certify?](https://www.ukas.com/find-an-organisation/)
