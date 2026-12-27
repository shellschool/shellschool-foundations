# What does normal look like?

In your own home you hear every strange sound at night. In a hotel you hear only sounds. The difference is not your ears. At home, you know what is normal. An analyst must be at home in a network. That takes a few days of looking without an alarm, and it is the best time that you can spend.

## What you'll learn
- What a baseline is, and how to find one
- The rhythm of people and the rhythm of machines
- Why "nothing" can be the most important event
- How to set a limit with numbers
- What belongs on a dashboard

## The baseline
A **baseline** is a description of normal. It is never the same in two companies. Four questions are enough to begin with, for every kind of log:

| Question | Search |
|---|---|
| **How much**, and when? | `\| timechart span=1h count` |
| **Who** has the most? | `\| top src` |
| What is **rare**? | `\| rare Image` |
| Since when do we **know** it? | `\| stats earliest(_time) as _time by domain` |

Whatever stands out needs an explanation. Almost always it is a boring one. Write it down, because the next analyst will ask the same question: "10.20.4.5 is the monitor. It asks for the start page every five minutes."

### People and machines
**People** begin in the morning, eat at noon, go home, and are away at the weekend. They make typing errors. No two minutes are the same.

**Machines** are regular: every 5 minutes, every night at 02:00, every Thursday at 22:00, also at Christmas. So a perfectly regular line means "program". That is useful in both directions. A scan every Thursday at 22:00 is probably the company's own scanner. And a laptop that asks for the same unknown name every five minutes, also at three in the morning, has a program that nobody has started on purpose. Malware that calls home this way is called a **beacon**.

### Rare
Sort from the other end. A program that runs on 16 laptops is part of the house. A program that runs on one laptop is a question. In most offices, only administrators use PowerShell. If it starts one day on the laptop at the reception, you do not need any list of attackers to look at it.

### Missing
The hardest thing to see is what is **not** there. The night without a backup. The server that has stopped sending. The guard who did not sign the list. Two ways help:

- `timechart` also shows the steps with 0. `stats` does not: a day without events has no row at all.
- A rule that makes an alert when there is **nothing**: "no backup from files01 by 04:00".

> Criminals who encrypt a company try to destroy the backups first. A night without a backup is more than a technical detail.

## A limit made of numbers
"A lot" is not a limit. Take the average of some normal days, and the **standard deviation**: how far do the days usually lie from the average?

```
index=vpn action=failure | timechart span=1d count | stats avg(count) stdev(count)
```

A common rule of thumb: **average plus three times the deviation**. For Harbourline that is 13 + 3 x 3.2 = about 23 failed VPN sign-ins per day. Above that, somebody looks.

- Use only full days. Half of today would pull the average down.
- Keep working days and weekends apart if they are very different.
- A limit is a reason to **look**, not a proof.
- Attackers can be slow on purpose, to stay below it. So a limit is never your only rule.

Big SIEMs can learn such limits by themselves, for every person and every computer. This is often sold as **UEBA** (user and entity behaviour analytics). The idea is the same: compare somebody with himself, and with others who do the same job.

## Dashboards
A **dashboard** is a page with several searches that answers the same questions every day. Good ones are small.

| Shown as | Good for | Bad for |
|---|---|---|
| Columns or lines over time | How does it change? Is there a gap? | Many names at once |
| Bars | Who has more than the others? | Changes over time |
| Table | Exact values, names | A quick look from the door |
| One big number | Something that must be 0, or almost 0 | "5,215,884 events", which says nothing |

Three rules:

1. **The title is the question.** "Who types wrong passwords?" is better than "4625 by user".
2. **Every panel has an owner and an action.** If it turns red, who does what?
3. **Few panels.** What nobody has looked at for a month goes away.

In Watchroom: make a search that gives a table, then "Save as...", "Panel on a dashboard". For one big number, a search without a table is enough. A click on a bar opens the events behind it.

## Walkthrough
1. The panel with the big number shows it.
2. `index=web | top src`, then look at one event of this address.
3. Compare the times of its events.
4. `index=web NOT src=10.20.4.5 | timechart span=1d count`.
5. `EventID=4624 NOT user=svc-* | eval hour=tonumber(strftime(_time,"%H")) | where hour<6 | top user`. The list `users` knows the job.
6. `sourcetype=fw:traffic dest=10.20.4.60 | timechart span=1d count`.
7. In the same table, click on 12 November and look at the events, or count `by src`.
8. `EventID=1 Image=*powershell.exe | stats count by host`.
9. `index=vpn action=success | top country`.
10. Choose the time from 2026-11-11 to 2026-11-18, count per day, then `stats avg(count)`.
11. Any search with `timechart`, then "Save as...".
12. Any search with `top` or `stats count by`, shown as bars.
13. A search whose number should be small, for example errors or failures of yesterday, shown as one big number.

## Further reading
- [NIST SP 800-94, Guide to Intrusion Detection and Prevention Systems](https://csrc.nist.gov/pubs/sp/800/94/final): chapter 2 explains detection by anomaly
- [Detection, in: Building a Security Operations Centre, NCSC UK](https://www.ncsc.gov.uk/collection/building-a-security-operations-centre/detection)
- [ATT&CK technique T1490, Inhibit System Recovery](https://attack.mitre.org/techniques/T1490/): why missing backups matter
