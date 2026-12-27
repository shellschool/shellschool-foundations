# What can you really do?

## What you'll learn
- The three kinds of statements in the NICE Framework
- To search the framework with jq
- To judge a person by evidence, also yourself
- To write goals and a plan that you can really follow

## Three kinds of statements
The NICE Framework describes work with thousands of small sentences. There are three kinds. The official short form is **TKS**:

| Kind | Number | Begins with | How you get it |
|---|---|---|---|
| **Task** | T1112 | a verb: *Validate network alerts* | It is given to you |
| **Knowledge** | K0689 | *Knowledge of ...* | Read, listen, ask |
| **Skill** | S0866 | *Skill in ...* | Do it, often, with feedback |

A **work role** is a group of tasks with the knowledge and skills for them. Version 2.2.0 has 42 roles in 5 categories:

| | Category | In short |
|---|---|---|
| OG | Oversight and Governance | Lead, decide, check |
| DD | Design and Development | Plan and build |
| IO | Implementation and Operation | Run and look after |
| PD | Protection and Defense | Protect, notice, react |
| IN | Investigation | Crimes and evidence |

A shorter list of the roles lies in `~/nice/nice.json`. For each role it says how many tasks, knowledge statements and skills it has:

```
jq '.categories' ~/nice/nice.json
jq '.work_roles | length' ~/nice/nice.json
jq '[.work_roles[] | select(.category == "IN")] | length' ~/nice/nice.json
jq -r '.work_roles[] | select(.category == "PD") | "\(.knowledge) \(.name)"' ~/nice/nice.json | sort -n
```

Do not be afraid of the numbers. Nobody fulfils 124 knowledge statements on the first day. They describe the whole field, not the entrance exam.

## Four steps of a skill
"I know Linux." What does it mean? Ask for the proof, and you find four steps:

| Step | Example |
|---|---|
| **No trace** | "What is that?" |
| **Heard or read** | Notes, videos, a chapter |
| **Done once** | It worked one time, perhaps with help |
| **Can show it** | Somebody else can see it, repeat it, and ask about it |

Be careful with videos. Watching somebody swim feels like learning, and you are still dry. A rule that helps many people: **for every hour of watching, two hours of doing.**

A list of what you did, with minutes, is honest with you. `awk` adds up only the lines that fit:

```
awk -F, '$3 == "practice" {n += $4} END {print n}' FILE
awk -F, '$2 == "linux" && $3 == "practice" {n += $4} END {print n}' FILE
```

## From reading to doing
How do you turn knowledge into a skill?

1. **Predict, then look.** Write down what a command will show. Run it. Where you were wrong, you learn.
2. **Explain it to somebody** who does not know it. Where you begin to stutter, you have found the gap.
3. **Do it again without help**, some days later.
4. **Write it down**, so that a stranger could repeat it. That is your proof at the same time.

Practise only on your own devices, in labs such as this one, or where you have written permission.

## Goals that you can check
"Get better at networks" is a wish. A goal has four parts:

> By **20 December** *(a day)* I **record the traffic of my own server and explain a sign-in in it** *(an action)*, **without notes** *(a limit)*, to **Lily** *(somebody who sees it)*.

And a plan has an order: basics, use, show. What is exciting but not needed for the next step gets a place on the list *not now*. This is no loss. It is a decision.

## Gaps are normal
An advertisement is a wish list, not a law. If you fulfil a good half of it, apply. Show what you have, and say what you are doing about the rest. Never claim what you cannot do. The second question in the interview will find it, and in security, your word is what people pay for.

## Walkthrough
1. `jq '.work_roles | length' ~/nice/nice.json`: 42.
2. `jq '[.work_roles[] | select(.category == "PD")] | length' ~/nice/nice.json`: 7.
3. Defensive Cybersecurity, with 124.
4. Board: verbs are tasks, *of* is knowledge, *in* is skill.
5. `cat ~/owen/signins/analysis.md ~/owen/letter.txt ~/owen/network.md`
6. 590 minutes of practice.
7. 290 minutes of video about packet analysis.
8. Can show it: S0866, K0744. Done once: T1428, K0783. Heard or read: K0689, S0874. No trace: T1112, S0572.
9. Goal B. Draw, predict, run. Apply, and show the six.
10. Weeks 1 to 4: networks and Windows events. 5 to 8: own traffic, own rule. 9 to 12: write cases, practice day. Not now: exploits, 60 hours of video.
11. `echo 'By 2026-12-20 I show Lily a sign-in in my own traffic, without notes (S0874).' > ~/owen/plan.md`

## Further reading
- [NIST SP 800-181 Revision 1: the NICE Framework](https://csrc.nist.gov/pubs/sp/800/181/r1/final)
- [NIST: Current versions of the components, with downloads](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/nice-framework-current-versions)
