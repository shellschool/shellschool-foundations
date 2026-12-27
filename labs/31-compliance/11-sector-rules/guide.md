# Who falls under what?
## who > Four rules in one table
Before you read a law of a hundred pages, find out whether it is yours. Three questions are enough: where, which sector, how large? Seven of the eight companies are found like this. For the maker of the lock, look at something else: what does he sell?
? Health data in the USA is one rule, money in the EU is another one.
? The water company is in the United Kingdom, so EU rules do not count there. The haulage firm has twelve people.
? Ohio, Texas `HIPAA`. Lisbon, Vienna `DORA`. Rotterdam `NIS2`. Lock `Cyber Resilience Act`. Yorkshire `UK NIS Regulations 2018`. Ghent `None of them directly`.
~ if firm.water.rule == NIS2: NIS2 is EU law. The UK still has the older rules of 2018.
~ if firm.bill.rule ~ /None/: It gets names and treatments from doctors. HIPAA counts for such partners, too.
## kind > Four rules in one table
You know the difference from the first lab. A regulation counts everywhere from the same day, word for word. A directive is a homework for the states: each writes its own law, some in time, some two years late. So a company with offices in five countries has to read five laws.
? Look at the second column of the table in the lesson.
? DORA and the CRA are regulations.
? The directive is **NIS2**.
~ ans DORA: DORA is a regulation: Regulation (EU) 2022/2554.
~ ans CRA: The Cyber Resilience Act is a regulation, like the GDPR.
# One night in Rotterdam
## clocks > One incident, many clocks
The night watch did the most important thing: they wrote down when they noticed it, to the minute. All clocks begin there. Two of the three times are counted from this moment. The third one begins with the second report. Let `date` do the work, so that nobody makes a mistake after a night without sleep.
? Aware since 17 November, 22:40. The early warning has 24 hours, the notification 72 hours.
? `date -d '2026-11-17 22:40 72 hours' '+%F %R'`, and `date -d '2026-11-20 15:00 1 month' '+%F %R'`
? The three lines: `early warning: 2026-11-18 22:40`, `notification: 2026-11-20 22:40`, `final report: 2026-12-20 15:00`
! sed -i -e 's/^early warning:.*/early warning: 2026-11-18 22:40/' -e 's/^notification:.*/notification: 2026-11-20 22:40/' -e 's/^final report:.*/final report: 2026-12-20 15:00/' ~/quayside/deadlines.txt
~ if has(/home/learner/quayside/deadlines.txt, /23:55/): The clock begins when somebody became aware, at 22:40, not when the server was cut off.
~ if has(/home/learner/quayside/deadlines.txt, /final report: *2026-12-(17|18)/): The month begins with the notification, not with the incident.
~ prog date
## warn > One incident, many clocks
The first message is short on purpose. The authority wants to know quickly whether others are in danger. So there are two questions: was it probably somebody with bad intentions, and could other countries feel it? Both answers stand in the note of the night watch.
? "Somebody has come in from outside, probably on purpose."
? Ships from two other countries have to wait.
? Write `Suspected malicious: yes, somebody came in from outside` and `Effect in other countries: yes, ships from Denmark and Norway`.
! sed -i -e 's/^Suspected malicious:.*/Suspected malicious: yes, somebody came in from outside/' -e 's/^Effect in other countries:.*/Effect in other countries: yes, ships from Denmark and Norway have to wait/' ~/quayside/early-warning.txt
~ if has(/home/learner/quayside/early-warning.txt, /malicious: *no/i): Read the line of 23:55 again.
~ prog nano
## ten > NIS2: ten areas and a responsible management
A week before the attack, somebody visited Quayside and wrote down what he saw. Read his notes now, with the knowledge of last night. The law does not want perfection, it wants measures that fit. Mark only the areas in which there is nothing, or nothing that works.
? Look for words such as "nobody has ever", "there is no list", "some time".
? In one line, half is good and half is missing. Which half would an attacker use?
? Mark c, d, f and j. Then `Check my marks`.
~ if doc.ten.wrong >= 1: One mark is too much. Fourteen risks and a review in October are not nothing.
~ if doc.ten.found == 3: One is still missing. Look at the second factor: for whom is there none?
# Three more clocks
## dora > One incident, many clocks
DORA has the shortest clock of all, and a special trick: it begins with a decision. First the bank finds out whether the incident is "major", by fixed criteria. Then it has four hours. So that nobody waits with the decision, there is a second limit: 24 hours after it was noticed.
? Four hours after 14:00.
? And 24 hours after 11:30 would be on the next day. The earlier one counts.
? It is **2026-11-17 18:00**.
~ ans 2026-11-17 15:30: The four hours are counted from the classification, not from the moment when it was noticed.
~ ans 2026-11-18 11:30: This is the outer limit. After the classification, only four hours are left.
~ prog date
## hipaa > HIPAA in short
Compared with the others, 60 days sound like a holiday. But the law says "without unreasonable delay", and the 60 days are the outer limit. Whoever knows everything after ten days and waits another fifty, has broken the rule. Calculate the outer limit.
? `date -d` can also add days.
? `date -d '2026-11-18 60 days' +%F`
? It is **2027-01-17**.
~ ans 2027-01-18: Two months are not 60 days. Let `date` count the days.
~ prog date
## part > The Cyber Resilience Act: safe products
Every product is made of parts that somebody else has written. If you have a list of them, you know after one minute whether today's news is about you. Two tables, one common column. Look at the version, and at the last column: only a hole that is being used starts the clock of the CRA.
? `cat ~/gatekey/sbom.csv ~/gatekey/advisories.csv`
? `logrib` is not in the lock at all. `jsonlite` and `tinyhttp` are newer than the broken versions.
? It is **blueradio**: version 5.0.3 is below 5.0.4, and attackers use the hole already.
~ ans logrib: It is exploited, but is it in the parts list of the lock?
~ ans jsonlite: The lock has 3.1.2. Only versions below 3.0.0 are affected.
~ prog join
## cra > The Cyber Resilience Act: safe products
Since September 2026, a maker must raise his hand quickly when a hole in his product is being used. The report goes to a platform of the EU, and from there to the teams in all countries. The clock begins when the maker learns about it, no matter how old the product is.
? The first step has the same length as the one in NIS2.
? `date -d '2026-11-18 08:20 24 hours' '+%F %R'`
? It is **2026-11-19 08:20**. The second step follows after 72 hours, the last one 14 days after a repair is available.
~ ans 2026-11-21 08:20: That is the second step. The early warning comes first.
~ prog date
# Products and rumours
## product > The Cyber Resilience Act: safe products
The makers of GateKey ask whether they can go on as before. Two of their habits are on the table. One of them would end their sales in Europe in December 2027. The other one is a good example of how it should be done.
? Secure by default means: safe without reading the manual.
? How long are the updates, and does the buyer know it?
? The password: `No, this must change`. The updates: `Yes`.
~ if case.g1.v == Yes: One password for all locks. How long does it take until it stands on the internet?
## coffee > Four rules in one table
Rules that are new, late or only proposed are perfect for rumours. Before you repeat a sentence, ask: is it in force, since when, and for whom? For all four, you find the answer in the lesson. In half a year some of these answers may be different.
? A proposal is not a rule. A date can have an exception.
? One of the four is true, and it is the one that managers do not like.
? HIPAA: `Not true`. End of 2027: `Not true`. The bosses: `True`. Only for banks: `Not true`.
~ if case.h2.v == True: For most duties, yes. But one has begun in September 2026.
## cust > NIS2: ten areas and a responsible management
Oliver is not wrong: the law demands that he looks after his suppliers. But "keeps NIS2" is no promise that anybody could check. Help him to get something better. In the end, both sides know what happens at three o'clock in the morning.
? A customer cannot put a law on you. But his duty is real.
? Concrete duties can be kept and checked. And he needs time for his own report.
? `Not directly`, `Replace it by concrete duties`, `Then we agree on 12 hours`.
~ if fol.cust.miss >= 2: Read the last paragraph about the supply chain in the lesson.
