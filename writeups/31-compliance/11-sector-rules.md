# HIPAA, NIS2, DORA and the CRA

Hospitals, ports, banks and everything with a chip in it have rules of their own, and each rule has its own clock. Find out who falls under which, calculate four sets of deadlines for one bad week, and check a product before it goes on sale in Europe.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/11-sector-rules) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who falls under what?

### 1. Open **Who falls under what?**, and find the rule for each of the eight companies

Before you read a law of a hundred pages, find out whether it is yours. Three questions are enough: where, which sector, how large? Seven of the eight companies are found like this. For the maker of the lock, look at something else: what does he sell?

- Ohio, Texas `HIPAA`.
- Lisbon, Vienna `DORA`.
- Rotterdam `NIS2`.
- Lock `Cyber Resilience Act`.
- Yorkshire `UK NIS Regulations 2018`.
- Ghent `None of them directly`.

### 2. Three of these rules come from the EU. Two count directly in all member states. Which one is a **directive**, so that each state has to write its own law for it?

You know the difference from the first lab. A regulation counts everywhere from the same day, word for word. A directive is a homework for the states: each writes its own law, some in time, some two years late. So a company with offices in five countries has to read five laws.

- Look at the second column of the table in the lesson.
- DORA and the CRA are regulations.

**Answer:** `NIS2`

## One night in Rotterdam

### 3. Now last night in Rotterdam. Read `~/quayside/what-happened.txt`, and write the three latest times of NIS2 into `~/quayside/deadlines.txt`

The night watch did the most important thing: they wrote down when they noticed it, to the minute. All clocks begin there. Two of the three times are counted from this moment. The third one begins with the second report. Let `date` do the work, so that nobody makes a mistake after a night without sleep.

```
sed -i -e 's/^early warning:.*/early warning: 2026-11-18 22:40/' -e 's/^notification:.*/notification: 2026-11-20 22:40/' -e 's/^final report:.*/final report: 2026-12-20 15:00/' ~/quayside/deadlines.txt
```

### 4. The early warning may be short, but it answers two questions. Fill in the two empty lines in `~/quayside/early-warning.txt`

The first message is short on purpose. The authority wants to know quickly whether others are in danger. So there are two questions: was it probably somebody with bad intentions, and could other countries feel it? Both answers stand in the note of the night watch.

```
sed -i -e 's/^Suspected malicious:.*/Suspected malicious: yes, somebody came in from outside/' -e 's/^Effect in other countries:.*/Effect in other countries: yes, ships from Denmark and Norway have to wait/' ~/quayside/early-warning.txt
```

### 5. Compare Quayside with the ten measures of NIS2. Mark the gaps in the **Reader**

A week before the attack, somebody visited Quayside and wrote down what he saw. Read his notes now, with the knowledge of last night. The law does not want perfection, it wants measures that fit. Mark only the areas in which there is nothing, or nothing that works.

- Mark c, d, f and j.
- Then `Check my marks`.

## Three more clocks

### 6. The savings bank had a bad day, too. It noticed an incident on 17 November at 11:30, and classified it as **major** at 14:00. When must the first notification under DORA be sent at the latest?

DORA has the shortest clock of all, and a special trick: it begins with a decision. First the bank finds out whether the incident is "major", by fixed criteria. Then it has four hours. So that nobody waits with the decision, there is a second limit: 24 hours after it was noticed.

- Four hours after 14:00.
- And 24 hours after 11:30 would be on the next day. The earlier one counts.

**Answer:** `2026-11-17 18:00`

### 7. The hospital in Ohio discovered a breach on 18 November 2026. By which day, at the latest, must it have told the patients?

Compared with the others, 60 days sound like a holiday. But the law says "without unreasonable delay", and the 60 days are the outer limit. Whoever knows everything after ten days and waits another fifty, has broken the rule. Calculate the outer limit.

- `date -d` can also add days.
- `date -d '2026-11-18 60 days' +%F`

**Answer:** `2027-01-17`

### 8. Quayside also sells GateKey, a lock with an app. Compare the parts list `~/gatekey/sbom.csv` with `~/gatekey/advisories.csv`. Which part of the lock has a hole that is being **used by attackers**?

Every product is made of parts that somebody else has written. If you have a list of them, you know after one minute whether today's news is about you. Two tables, one common column. Look at the version, and at the last column: only a hole that is being used starts the clock of the CRA.

- `cat ~/gatekey/sbom.csv ~/gatekey/advisories.csv`
- `logrib` is not in the lock at all. `jsonlite` and `tinyhttp` are newer than the broken versions.

**Answer:** `blueradio`

### 9. Quayside learned about it on 18 November 2026 at 08:20. When must the early warning under the Cyber Resilience Act be sent at the latest?

Since September 2026, a maker must raise his hand quickly when a hole in his product is being used. The report goes to a platform of the EU, and from there to the teams in all countries. The clock begins when the maker learns about it, no matter how old the product is.

- The first step has the same length as the one in NIS2.
- `date -d '2026-11-18 08:20 24 hours' '+%F %R'`

**Answer:** `2026-11-19 08:20`

## Products and rumours

### 10. May GateKey be sold as it is? Decide the two cases about it in **Heard at the coffee machine**

The makers of GateKey ask whether they can go on as before. Two of their habits are on the table. One of them would end their sales in Europe in December 2027. The other one is a good example of how it should be done.

- The password: `No, this must change`.
- The updates: `Yes`.

### 11. And four sentences that you hear about these rules. True or not, as of December 2026?

Rules that are new, late or only proposed are perfect for rumours. Before you repeat a sentence, ask: is it in force, since when, and for whom? For all four, you find the answer in the lesson. In half a year some of these answers may be different.

- HIPAA: `Not true`.
- End of 2027: `Not true`.
- The bosses: `True`.
- Only for banks: `Not true`.

### 12. A customer wants you to sign that you keep NIS2. Open **The large customer**

Oliver is not wrong: the law demands that he looks after his suppliers. But "keeps NIS2" is no promise that anybody could check. Help him to get something better. In the end, both sides know what happens at three o'clock in the morning.

- `Not directly`, `Replace it by concrete duties`, `Then we agree on 12 hours`.
