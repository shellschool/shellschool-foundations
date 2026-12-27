# Which report is it?
## five > The five categories
A customer does not ask for "CC6.1". He asks whether strangers can get in, and whether the invoice is right. Translate his words into the five categories. One of them is part of every report, the others are chosen when customers need them.
? "There when I need it" is about time. "The price is correct" is about the result.
? Two are about secrets. One of them is for companies, the other one is for people.
? Availability, Security, Processing integrity, Confidentiality, Privacy, from top to bottom.
~ if tsc.d.cat == Privacy: Contracts and price lists are secrets of a company. Privacy is about people.
## which > An opinion, no certificate
Four people say "we need your SOC report", and each means something else. Ask what they want to do with it. For the books? For the website? For trust over a long time? Or as a first step, because the controls are brand new?
? One of the four talks about financial statements.
? The public version has no details. One day is type 1, a period is type 2.
? Accountant: `SOC 1`. Website: `SOC 3`. Boston: `SOC 2 type 2`. Start-up: `SOC 2 type 1`.
~ if case.r3.v ~ /type 1/: They want to see that it has worked over a longer time.
## opinion > Reading a report
Do not begin on page 1 and read 80 pages. Go to the opinion. It is one paragraph, and for this paragraph the accountant answers with his name. Two small words in it change everything. And do not let the good sound of a word deceive you.
? Open `Section 1: the opinion`, second page.
? "Except for the matter described above" is a reservation.
? The opinion is **qualified**.
~ ans unqualified: This would be the best result. Read the sentence with "except for" once more.
~ ans adverse: That would mean: not fine at all. Here, one matter was not fine.
## gap > Reading a report
A report looks back. Everything after its last day is unknown, and you decide today. Find the period in section 1, and count the days since then. It is more than most people think, because the report itself needs some weeks until it is written.
? The period ends on 30 June 2026.
? `echo $(( ($(date -u -d 2026-11-18 +%s) - $(date -u -d 2026-06-30 +%s)) / 86400 ))`
? It is **141** days. For this gap, ask Tidewater for a bridge letter.
~ ans 96: This counts from the day of the signature. The tests ended on 30 June.
~ prog date
# Between the lines
## exc > Reading a report
Auditors write politely. "Management states that the scanner was being replaced" sounds like a good reason, but it means: for two months, nobody looked. Only one sentence says that everything was fine. Mark all lines where it is missing.
? The sentence is "No exceptions noted".
? Choose the pen `An exception`. Three lines do not have this sentence.
? Mark CC6.2, CC7.1 and A1.3. Then `Check my marks`.
~ if doc.tests.found == 2: One is missing. "Was not documented" is an exception, too.
~ if doc.tests.wrong >= 1: One mark is too much, or it has the wrong pen. "No exceptions noted" means that it was fine.
## rate > Taking a sample
A number makes an exception readable. Is it one of a thousand, or one of eight? The auditor has not looked at all 61 former employees, but at a sample. If this part of the sample failed, you must expect the same in the rest.
? Read the line CC6.2 in section 4: how many were selected, and how many were late?
? Divide 3 by 25, and multiply by 100.
? It is **12** per cent.
~ ans 5: You have divided by 61. That is the population. The auditor has only looked at 25.
~ ans 3: This is the number of people. How many per cent of 25 is it?
## ours > Reading a report
Section 3 is the one that nobody reads. It says what Tidewater expects from us, and what the auditor has not looked at. Two pens, two pages. Afterwards you know more about this contract than most customers.
? On the first page, look for "not part of" and "not included".
? On the second page, look for sentences that begin with "The customer".
? `Not covered by the report`: 3.2 and 3.4. `Our own job`: 3.6, 3.7 and 3.8. Then `Check my marks`.
~ if doc.system.wrong >= 1: Look at the colours: what the customer does is one pen, what the report leaves out is another.
# Our own part
## login > Do your part
"The customer tells Tidewater at once when a person may no longer use the portal." Has anybody done that? Put the list of the portal beside the list of our people. Only active accounts count. And look at the role of the one that you find.
? `cat ~/tidewater/users.csv ~/people/staff.txt` is enough for your eyes.
? Neil is disabled already. Who else is not on the list of the staff?
? It is **jack.turner**, and he is an administrator.
~ ans neil.barton: Right, he has left. But his account is disabled already.
~ prog awk
## disable > Do your part
Jack left in 2023, and since then he could have switched off all our servers from home. Nobody at Tidewater could know that. The portal reads the file every night, so one word is enough. Change only his line.
? `nano ~/tidewater/users.csv`, or `sed` for one line: `/^jack.turner,/s/active$/disabled/`
? `sed -i '/^jack.turner,/s/active$/disabled/' ~/tidewater/users.csv`
! sed -i '/^jack.turner,/s/active$/disabled/' ~/tidewater/users.csv
~ if !has(/home/learner/tidewater/users.csv, /^martin\.olson,.*,active$/m): Now Martin is locked out as well. Only the line of jack.turner should change.
~ if !has(/home/learner/tidewater/users.csv, /jack/): The line is gone. Tidewater wants to read `disabled`, or it does not know what to do. Reset the lab.
~ prog sed
## talks > Getting your own report
Two people need an answer. Mary wants to know if she can sign with a provider whose report is not clean. And Walter from Boston wants such a report from us. Be honest in both: what we know, what we do not know, and when we will know it.
? A qualified opinion is a reason to ask, not to run away.
? For Walter: type 2 needs time. Offer what is possible in spring, and what comes afterwards.
? Mary: `No. One control`, `Proof that former employees`, `Three things`. Walter: `An independent accounting firm`, `Security, which is always in`, `A type 1 report in spring`.
~ if fol.miss >= 4: The sections "Reading a report" and "Getting your own report" have the answers.
# Test it like an auditor
## sample > Taking a sample
If Walter's auditor comes, he will ask for the list of all changes and take some at random. Do it now yourself. The heading must not be in it, and you must not choose: people always pick those that they remember, and these are the good ones.
? `tail -n +2` prints everything from the second line on.
? `shuf -n 5` mixes the lines and takes five.
? `tail -n +2 ~/soc2/changes.csv | shuf -n 5 > ~/soc2/sample.csv`
! tail -n +2 ~/soc2/changes.csv | shuf -n 5 > ~/soc2/sample.csv
~ if has(/home/learner/soc2/sample.csv, /^change,/m): The heading has slipped in. Cut it off with `tail -n +2` first.
~ cmd /head -n? ?-?5/: The first five are not random. Use `shuf -n 5`.
~ prog shuf
## whole > Taking a sample
Look at your five: is one of them without an approval? Perhaps not, and you would have written "no exceptions noted". But this list is complete, and a computer does not get tired. So test all forty. Then you know it, and you do not have to hope.
? The approval is in column 4. Two commas side by side mean that it is empty.
? `awk -F, 'NR>1 && $4==""' ~/soc2/changes.csv`
? There are **3** changes without an approval.
~ ans 1: You have counted the change that was not tested. Look at the column `approved_by`.
~ prog awk
