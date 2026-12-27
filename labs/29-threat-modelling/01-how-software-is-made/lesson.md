# How software is made

## What you'll learn
- The phases that every piece of software goes through
- Where flaws are born, and where they are found
- Which security activity belongs into which phase
- What the SSDF is, and its four groups

## Six phases
Whoever builds software goes through the same steps, whether it takes ten years or ten days. Together they are called the **software development life cycle**, short **SDLC**.

| Phase | The question | What comes out |
|---|---|---|
| Requirements | What must it do? | A list of wishes and rules |
| Design | How will it work? | A plan: parts, data, connections |
| Build | Write it | Code |
| Test | Does it do what it must? | A list of mistakes, and their repairs |
| Release | Bring it to the users | A version on a server or in an app store |
| Operate | Keep it alive | Updates, answers, repairs, until the last user is gone |

In a **waterfall** project, each phase happens once, and the next one begins when the last one is finished. In an **agile** project, the team goes through all of them in short rounds of one to four weeks. Such a round is called a **sprint**. With **DevOps**, the people who build and the people who operate are one team, and machines do the way from the code to the server, sometimes many times a day.

The phases stay the same. Only the size of the steps changes.

## Born and found
A flaw has two dates. It is **born** when somebody makes a wrong decision, or no decision. It is **found** when somebody notices. The time between them is what hurts, because other things are built on top of it.

| Flaw | Born in | Why |
|---|---|---|
| Nobody decided who may give money back | Requirements | The question was never asked |
| The warehouse screen trusts everybody in the network | Design | A decision of the plan |
| The search puts text into a database command | Build | A mistake in one line |
| The debug page is switched on | Release | A wrong setting on the server |

Look at the first two. The code can be perfect, and the shop is still open. A flaw in the plan is called a **design flaw**. A mistake in the code is called a **bug**. About half of all security problems belong to each kind, say people who have collected them for decades, and scanners are good at only one of them.

## What late really costs
In this lab, every phase has a number: how many days one repair takes there. They are the numbers of this team, from its own tickets.

You will meet a famous claim: "A repair in operation costs 100 times more than in design." It is said to come from an institute of IBM. People have followed the trail of this number, and a newspaper wrote about it in 2021: it ends at old notes for a training course, and nobody could show a study. That later is dearer is easy to believe: more people, more meetings, customers who must be told. How much dearer, only your own tickets can say.

## Which activity fits where
Security work that comes only at the end finds everything late. So each phase gets its own small part. This is a **secure SDLC**. Because the phases are usually drawn from left to right, people call it **shift left**.

| Phase | Security activity | What it needs | More in |
|---|---|---|---|
| Requirements | Abuse stories, security requirements | Wishes | Lab 2 |
| Design | Threat modelling, design review | A plan | Labs 3 to 9 |
| Build | Code review, static scan, check of the parts, search for secrets | Code | Labs 10 and 12 |
| Test | Dynamic scan, penetration test | A running program | Lab 11 |
| Release | Signature, parts list, a last look at the settings | A finished version | Lab 11 |
| Operate | Read reports, repair, measure, learn | Users | Lab 13 |

Two rules help you to place an activity:

1. **It can only see what exists.** A scan of the code needs code. A dynamic scan needs a shop that runs.
2. **It cannot see what is born later.** A scan in the build phase knows nothing about a wrong setting on the server.

That is why no single activity is enough, and why the checks on the right side stay, also when you shift left.

## Machines and people
Some activities can be done by a machine, for every change, day and night: the static scan, the check of the parts, the search for secrets, the dynamic scan. Let machines do them. Their work is cheap, and they never forget.

A machine cannot ask "Should a visitor be allowed to do this at all?" For that you need people, a drawing and a little time. The largest part of this module is about that hour.

## The SSDF in one table
The **Secure Software Development Framework** of the American institute NIST (document SP 800-218) lists what a good team does. It does not tell you how, and it fits to waterfall and agile. Large customers and governments ask their suppliers about it. It has four groups:

| Group | Name | In plain words |
|---|---|---|
| PO | Prepare the Organization | People, training, roles, tools |
| PS | Protect the Software | Nobody changes the code or a version secretly |
| PW | Produce Well-Secured Software | Plan, build and check it so that it has few holes. Threat modelling belongs here |
| RV | Respond to Vulnerabilities | Find, repair and learn from what slipped through |

Version 1.1 is from 2022. A draft of version 1.2 was published in December 2025. The groups stay.

Two other names you will hear: **OWASP SAMM** is a questionnaire that shows how far your team has come, with levels from 0 to 3. The **Security Development Lifecycle** (SDL) of Microsoft was the first big example, and began after the worms of 2001 to 2003.

## In a sprint
Nobody draws the whole system again every two weeks. At the start of each sprint, the team asks one question for each item: **does this change our picture?** Yes means: a new part, a new kind of data, a new way in, a new supplier. Then twenty minutes in front of the drawing are enough. No means: go on.

## What the window does
**Life Cycle** is a model, not a real tool. In a real project nobody gives you a list of your flaws in advance. It shows one thing: the same flaw, found in another phase, costs something else.

## Walkthrough
1. `sort timeline.csv`: the building began on **2026-06-29**.
2. `grep security timeline.csv`: 21 September. The shop opened on the 28th, **7** days later.
3. `cut -d, -f3 flaws.csv | sort | uniq -c`: two from requirements and two from design, so **4**.
4. `awk -F, '{s+=$5} END{print s}' flaws.csv` gives **112**.
5. Press `Run the project`: **4** flaws are found by customers or attackers.
6. Take the penetration test away, and put threat modelling into Design.
7. Abuse stories into Requirements.
8. Static scan, check of the parts and search for secrets into Build.
9. The dynamic scan into Release.
10. Run the project: 23 days of repairs and 7 days of security work.
11. In `practices.csv`: the drawing gets PW, the reports get RV.
12. Sprint **2**: the photos are a new way into the shop.

## Further reading
- [NIST SP 800-218, the Secure Software Development Framework](https://csrc.nist.gov/projects/ssdf)
- [OWASP SAMM, the maturity model](https://owaspsamm.org/model/)
- [The Register: the study behind the famous number might not even exist](https://www.theregister.com/2021/07/22/bugs_expense_bs/)
