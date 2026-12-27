# The room where somebody watches

Locks, updates and good passwords stop most attackers. Not all of them. For the rest there is a room where somebody watches: a **security operations centre**, or **SOC** (say "sock"). Its question is always the same: is something happening right now that should not happen?

## What you'll learn
- What a SOC does all day, and what it does not do
- Who works there, and why it needs so many people
- The four tools that you find in every SOC
- The way of an alert, from the list to the verdict
- What an analyst may look at

## What a SOC does
It is a circle. It never ends.

| Step | Question | Who |
|---|---|---|
| **Collect** | Do we get the logs that we need? | Engineers |
| **Detect** | Does a rule find something strange in them? | The machine |
| **Triage** | Is it real, and how bad is it? | First line |
| **Respond** | How do we stop it? | First and second line, with the owner |
| **Improve** | Why did we see it so late, or not at all? | Everybody |

**Triage** is a word from medicine. In a full emergency room, a nurse looks at everybody for a minute and decides who must be treated first. In a SOC you do the same with alerts. It is the main work of the first years, and lab 7 is all about it.

A SOC does **not** install updates, repair printers, or decide what the company buys. It sees, it says so, and it helps to stop it. The big plan for a real incident is a subject of its own: module 19, lab 10.

### Three words that people mix up
- **Event**: something that a log wrote down. "Grace signed in at 08:29." There are thousands every hour. Almost all of them are boring.
- **Alert**: a rule says "look at this". "Four wrong passwords within one minute."
- **Incident**: a person has looked, and it is real and does harm. Now others must help.

So a rule makes alerts, and people make incidents out of a few of them.

## Who works there
The names differ from company to company. The tasks are the same everywhere.

| Role | Also called | What they do |
|---|---|---|
| First line | Tier 1, triage analyst | Looks at every new alert, closes or passes on |
| Second line | Tier 2, incident responder | Takes the difficult ones, goes deep |
| Threat hunter | Tier 3 | Searches for what no rule has found |
| Detection engineer | Content engineer | Writes and repairs the rules |
| Shift lead, SOC manager | | People, plan, contact with the customer |

Some teams have no tiers at all. There, one analyst follows an alert from the beginning to the end. That is more interesting, and it needs more experience.

### Why it needs so many people
A week has 24 x 7 = **168 hours**. One person works about 40. So one single chair that is never empty needs 168 / 40 = 4.2, that is at least **5 people**. With holidays, illness and training it is 6 or 7. That is why many companies do not have a SOC of their own.

- **Own SOC**: knows the house best, costs the most.
- **Managed**: a service provider watches many customers. In adverts you find **MSSP** or **MDR**.
- **Shared**: several organisations run one together, like our Watch House.
- **Mixed**: own people by day, a provider by night. Very common.

### Who decides
A SOC often may not touch the systems of the customer without asking. So this is written down **before** anything happens: what may the analyst do alone, and who is called for the rest? For Harbourline: laptops you may cut off yourself, for servers Mary Oakley decides, day or night.

## Four tools in every SOC
| Kind | What it does | Here it is called |
|---|---|---|
| **SIEM** (security information and event management) | Collects all logs, searches them, runs the rules | Watchroom |
| **EDR** (endpoint detection and response) | A sensor on each computer that sees every program, and can stop it | Bulkhead (from lab 10 on) |
| **Ticket or case system** | Notes, state and owner of each case | Cases, in Watchroom |
| **SOAR** (security orchestration, automation and response) | Does steps by itself | Playbooks, in Watchroom |

Watchroom and Bulkhead are invented, but built like the well-known products. If you can find your way here, you will find it there, too. In a real SOC there are also lists of known attackers, a chat, a telephone and a coffee machine.

## The way of an alert
1. **Take it.** Put your name on it. Otherwise two people do the same work, or nobody does it.
2. **Read what the rule claims.** Which rule, which computer, which person, when?
3. **Look at the events.** The alert is only a sentence. The events are the facts.
4. **Look before and after.** What happened five minutes earlier? What came next?
5. **Ask who that is.** Is the address one of ours? What does this person do here?
6. **Decide**, and write down why.

There are three verdicts:

| Verdict | The rule was... | It was... | What follows |
|---|---|---|---|
| **True positive** | right | an attack | Respond |
| **Benign positive** | right | real, but harmless: a test, an admin, a forgotten password | Close, perhaps an exception |
| **False positive** | wrong | not what the rule claims | Repair the rule |

Many teams put the second and the third into one box. It is better to keep them apart, because only the third one is a broken rule.

### A note that helps
Bad: "Harmless." Good: "Grace forgot her password after the weekend. Four wrong ones at 08:12 from her own laptop, new password from Martin at 08:21, signed in at 08:29." What, why, and what follows. Three weeks later somebody will be glad about it.

## What you may look at
From the logs you can read when somebody comes to work, which pages they open, to whom they write. That is **personal data**. So there are rules:

- Look only when there is a **reason** that has to do with security.
- Look only at what you **need** for it.
- Never use it for curiosity, for gossip, or to check how much somebody works.
- Do not send logs around. Every look into the logs is itself logged.
- If somebody asks you for such a favour, say no, and tell your shift lead.

In many countries the staff must know that logs are kept and what for, and often the works council has a say. Privacy law is in module 19, lab 11.

## Walkthrough
1. Read Hannah's mail. 24 hours on 7 days are the hours of a week.
2. Divide by 40 and round up.
3. In Case Files, open "Who does it?" and choose a person for each task.
4. Open "Which tool?" and do the same with the tools.
5. In Watchroom, open Alerts. The colour and the word in front show the severity.
6. Open A-2033 and press "Take it".
7. Press "Look at the events".
8. Open one event with the arrow, click the address behind `src`, and choose "Who is this?".
9. In the same list there is an event 4724. The field `by` says who did it.
10. Back in Alerts, choose the verdict and write one sentence.
11. Hannah's mail comes when the alert is closed. Choose the answer that helps others.
12. Answer Simon, politely and clearly.

## Further reading
- [11 Strategies of a World-Class Cybersecurity Operations Center, MITRE](https://www.mitre.org/news-insights/publication/11-strategies-world-class-cybersecurity-operations-center): the free standard book about SOCs
- [Building a Security Operations Centre, NCSC UK](https://www.ncsc.gov.uk/collection/building-a-security-operations-centre)
- [NIST Cybersecurity Framework 2.0](https://www.nist.gov/cyberframework): Detect and Respond are two of its six functions
