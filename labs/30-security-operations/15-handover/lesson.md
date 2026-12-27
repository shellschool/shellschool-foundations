# Five minutes to eight

A SOC never sleeps, but its people do. Every eight or twelve hours, one goes home and another one sits down, and everything that is only in the head of the first is gone. Many mistakes happen in exactly these five minutes, in hospitals, in aeroplanes, and in a SOC. And once a month somebody asks: are we getting better?

## What you'll learn
- A handover in four lines
- MTTD and MTTR, and why an average can lie
- What alert fatigue is, and how to see it in numbers
- Which numbers belong in a report

## The handover
For every open case, four things:

| | Good | Bad |
|---|---|---|
| **State** | "Page /track is off, both addresses are blocked." | "We are on it." |
| **Next step** | "Test the new page with a single quote. It must say: no such booking." | "Keep an eye on it." |
| **Who** | "Jack, together with Lily" | "Somebody from IT" |
| **Until when** | "21:00, when Lily puts it online" | "Soon" |

And one more line: **what else should the next shift watch?** Planned work, a source that was silent, a feeling.

The test is simple: can Jack go on **without calling you**? He was not there today. He knows nothing but what you have written.

- Close what is finished. A list with old cases hides the open ones.
- Say what must **not** be done: "Do not let the laptops back in, also if somebody asks."
- Say what is not known.
- Talk to each other for five minutes, too. Questions come while speaking.

## Tickets
Every alert that somebody touches becomes a **ticket**: who, when, what was it, how long did it take? At first this looks like paperwork. After three months it is the best source about your own work. In Watchroom, the tickets of the Watch House are in an index of their own, `watch`, and you search them like any other log:

| Field | Meaning |
|---|---|
| `ticket`, `rule`, `severity`, `analyst` | |
| `verdict` | true positive, benign positive, false positive |
| `minutes_to_detect` | From the event to the alert |
| `minutes_to_respond` | From the alert to the first action or the decision |
| `escalated` | Passed on to the second line |

In Watchroom, `span=1w` begins on a Monday. In SPL, the weeks of `span=1w` run from Thursday to Thursday, unless you move the time to Monday first, for example with `eval _time=relative_time(_time, "@w1")`.

## MTTD and MTTR
- **MTTD**, mean time to detect: how long until we notice it?
- **MTTR**, mean time to respond: how long until we do something?

```
beginning ----- MTTD ----- alert ----- MTTR ----- response
```

The R is also used for "resolve", "repair" and "recover". So a number without its definition is worth nothing: from when to when? For which severity? Only real attacks, or everything?

### Three traps
**1. The average hides the extremes.** Nine cases: eight took less than 75 minutes, one took 742. The average is 122, but no single case took that long. The **median**, the one in the middle, is 47. Give both, and look at the one that took twelve hours.

**2. The mixture changes.** If four hundred silly alerts come in and each is closed in ten minutes, the average time goes **down**, although the real cases wait longer. So compare like with like: the same kind of alerts, before and after.

**3. What is measured is what you get.** If you reward the number of closed alerts, alerts are closed, unread. If you reward a short response time, everybody clicks "Take it" at once and lets it lie.

## Alert fatigue
After the first false alarm you look carefully. After the four hundredth you click it away. This is called **alert fatigue**, and it happens to everybody. It has cost companies dearly: in 2013, attackers stole the data of 40 million payment cards from the American chain Target. The security system had seen the malware and raised an alert. Nobody acted on it in time.

You recognise it in the numbers: many alerts of one rule, nearly all false, closed faster and faster, and at the same time the real ones wait longer and longer.

What helps:

1. **Repair or switch off** the worst rule. Every week, one.
2. A rule of thumb: if more than half of its alerts are false, a rule belongs back on the workbench.
3. Join alerts of the same story into one.
4. Let a machine look up the dull things (lab 13).
5. Shorter shifts, breaks, and other work in between.

Switching off is allowed. A rule that nobody believes protects nobody. But write down that it is off, why, and who repairs it until when.

## A report for people who decide
One page. Every number must answer: **are we safer, and what must you decide?**

| Good | Only looks good |
|---|---|
| Time until a real attack was noticed, and last month's value | Number of events in the SIEM |
| What we could not see, and what it would cost to see it | Number of blocked packets |
| The rule that costs us 16 hours a week, and how to repair it | Alerts closed per person |
| What we have learned from the worst case | "0 incidents" |

## Walkthrough
1. `index=watch | timechart span=1w count`, time range All time. Look at the chart.
2. `index=watch | top rule`, from 2026-10-20.
3. `index=watch rule="Tool*" | stats sum(minutes_to_respond) as m | eval h=round(m/60)`.
4. `index=watch NOT rule="Tool*" | timechart span=1w avg(minutes_to_respond)`.
5. `verdict="true positive" severity=high`, then `sort -minutes_to_respond`.
6. The same filter, 2026-11-01 to 2026-11-18, `stats median(minutes_to_respond)`.
7. `verdict="true positive"`, 2026-10-01 to 2026-11-01, `stats avg(minutes_to_detect)`.
8. Page Rules: take away the tick.
9. Case Files.
10. The notes in C-321 say when the clock began. Add 72 hours.
11. Read the notes of all three cases. In one, nothing is open.
12. Page Shift. Fill in the four fields for both cases. Emma's mail is in the Mailbox.

## Further reading
- [NIST SP 800-55, Measurement Guide for Information Security](https://csrc.nist.gov/pubs/sp/800/55/v1/final)
- [A "Kill Chain" Analysis of the 2013 Target Data Breach, US Senate](https://www.commerce.senate.gov/services/files/24d3c229-4f2f-405d-b8db-a3a67f183883): with the alerts that nobody followed
- [Site Reliability Engineering, chapter "Being On-Call", Google](https://sre.google/sre-book/being-on-call/): what makes shifts bearable
