# From the risk to the control
## treat > From the risk to the control
Before you look at any control, look at the risks. What do we do about each of them? The answers in the register name the control in brackets, so you see how a treatment leads to a number in Annex A. Pay attention to the score that is left afterwards.
? Click on a risk, choose a treatment, and then one of the ways that appear below it.
? R1: what would a thief still need, if he had the password? R2: what brings the bookings back? R6 has two points, and the limit is ten.
? R1: `Reduce`, `A second factor for everybody`. R2: `Reduce`, `One copy of the backup offline`. R5: `Avoid`, `Move server and paper`. R6: `Accept`.
~ if risk.r1.opt == long: The thief has the password. Does it help that it is long?
~ if risk.r2.opt == av: The score stays at 15. This control changes nothing about the backups.
~ if risk.r2.opt == stop: The risk is gone, and so are the customers.
# Decide about controls
## org > The Statement of Applicability
Five controls about the organisation. For each: does it apply, why do we need it, and is it really there? Read the facts slowly. "There is a paper" is not the same as "it works", and "Partly" is an honest word that auditors like to read.
? All five apply. For the reason, look for a word in the facts: contract, supplier, data of people.
? Overdue is Partly. Done and repeated is Yes. Nobody has written it down is Not yet.
? 5.1 `Partly`, 5.15 `Yes`, 5.19 `Partly`, 5.23 `Not yet`, 5.24 `Yes`. For all five, `Contract with Northgate` is a good reason.
~ if soa.5.19.state == Yes: There is a contract. But has anybody ever checked the supplier?
~ if soa.5.1.why ~ /costs|likes|activity/: This is a reason to leave something out, and not even a good one.
## people > The Statement of Applicability
Technology does not click on false sign-in pages, people do. So the standard has a theme of its own for them: before, during and after their time in the company. Which of our risks begins with a person who left, and which one with a person who was tricked?
? R1 began with a false page. R4 is about a former colleague.
? A training that is planned for January is not there yet. A checklist that was used three times is.
? 6.3: `R1 stolen password`, `Not yet`. 6.5: `R4 former colleague`, `Yes`. 6.7: `R1 stolen password`, `Partly`.
~ if soa.6.3.state == Yes: The last training was in 2023. Would you show that to an auditor?
## places > The Statement of Applicability
Doors, cameras, disks. One of these four controls has nothing to protect in our building. Leaving it out is not laziness, it is correct, as long as the reason is written beside it. Another one is needed badly, and it lies in a drawer.
? Which room is there in Harbour Road 4 that needs special rules for work in it?
? The servers stand at Tidewater. So 7.6 has nothing to do here.
? 7.2 `Yes`, 7.4 `Yes`, both `Good practice for everybody`. 7.6: `No, leave it out`, `We do not have this activity`. 7.10: `Law: UK GDPR`, `Not yet`.
~ if soa.7.6.use == yes: Where is the secure area in this office? Read the facts again.
~ if soa.7.10.use == no: Old disks with customer data lie in a drawer. This control is made for them.
## tech > The Statement of Applicability
Ten technical controls. Here it is tempting to write "Yes" everywhere, because some tool is always running. Ask harder: for everybody? Tested? In time? And for the reason: which risk becomes smaller because of this control?
? One of the two controls about programming fits to us, the other one does not. Who writes the booking service?
? A second factor for 8 of 14 people is Partly. 85 instead of 95 per cent is Partly. A backup that nobody has tested is Partly.
? 8.5 R1 `Partly`, 8.7 R2 `Yes`, 8.8 R3 `Partly`, 8.10 UK GDPR `Partly`, 8.13 R2 `Partly`, 8.15 Contract `Yes`, 8.23 R1 `Yes`, 8.24 UK GDPR `Yes`, 8.28 R3 `Not yet`, 8.30 `No, leave it out`, `We do not have this activity`.
~ if soa.8.28.use == no: Martin writes the booking service himself. That is exactly what this control is about.
~ if soa.8.30.use == yes: Which other firm writes programs for us? The facts say: none.
~ if soa.8.13.state == Yes: A backup runs. When did somebody last try to restore it?
## gaps > How to find gaps
The button does what an auditor does with a ruler: line by line, is there a decision, a reason, a state? And do they fit to the facts? Click on an entry of the list below to jump to the control.
? Press `Check the statement` at the top of the window.
? Each line of the result names a control and what is wrong with it.
? Repair every line, then press `Check the statement` again, until it says `Complete`.
~ if soa.gaps >= 1: There are still gaps. The list at the bottom of the window shows them.
## new > The four themes
Eleven controls came into the list in 2022, because the world had changed: cloud, data that nobody deletes, home-made software. A company that shows a list without them works with the old edition. Look through your 22 and count.
? Each new one says "New in 2022" in its description. There is also a list in the lesson.
? There is one in theme 5, one in theme 7, and the rest are in theme 8.
? 5.23, 7.4, 8.10, 8.23 and 8.28: this makes **5**.
~ ans 11: Eleven in the whole of Annex A. How many of them are in your list?
~ ans 4: One is missing. Look at the camera at the back door.
# Look for what is missing
## out > How to find gaps
Your decisions stand in a file now, and a file can be searched. What was left out is what an auditor asks about first, so you should be able to name it without looking for long. The third column says yes or no.
? `cat ~/isms/soa.csv` shows the columns: control, name, applies, reason, status.
? `grep ',no,' ~/isms/soa.csv`
? The two are **7.6 and 8.30**.
~ prog grep
## orphan > How to find gaps
Now the other direction. Every risk above the limit needs at least one control that points to it. If there is none, the statement and the register do not fit together. This is the most valuable check of all, and hardly anybody does it.
? `cat ~/isms/risks.csv` has six risks. One of them has only 2 points, and it was accepted.
? Open any control in the window, and look at the list of reasons. Which number between R1 and R5 is not in it?
? It is **R5**, the water in the cellar. Control 7.5, protection against nature, is not among the 22.
~ ans R1: You may have chosen another good reason, but the second factor (8.5) and the training (6.3) treat it.
~ ans R2: The backup (8.13) and the protection against malware (8.7) treat it.
~ ans R3: The care for vulnerabilities (8.8) and secure coding (8.28) treat it.
~ ans R4: The access rules (5.15) and the duties after leaving (6.5) treat it.
~ ans R6: R6 has no control either, but it has 2 points, and Tyler has accepted it.
~ prog cut
## plan > The treatment plan
What applies and is not finished becomes the plan of the next months. You do not have to type it: the statement has all lines already. Take only those that end with one of the two words. Later, a name and a date are added to every line.
? `grep -E` understands "this or that": `(Partly|Not yet)`
? With a comma before and `$` after it, only the last column counts.
? `grep -E ',(Partly|Not yet)$' ~/isms/soa.csv > ~/isms/plan.csv`
! grep -E ',(Partly|Not yet)$' ~/isms/soa.csv > ~/isms/plan.csv
~ if exists(/home/learner/isms/plan.csv) && has(/home/learner/isms/plan.csv, /,Yes$/m): There are finished controls in the plan, too. Take only `Partly` and `Not yet`.
~ prog grep
## owner > The treatment plan
A control makes a risk smaller, never zero. Somebody has to say: with the rest I can live. It must be the right person, and you must be able to show it in a year. Three short questions, and none of them is about technology.
? Who suffers if a stranger signs in as Paige, or as one of her team?
? The register needs a name, a date and the score.
? `Paige, because she is the owner`. `With her name, the date and the score`. `Yes. Annex A is a checklist`.
~ if fol.own.miss >= 2: Look at the end of the section "The treatment plan" in the lesson.
## freeze > Freeze a version
Next month the statement will look different. But the certificate will name a version, and in two years somebody may ask what it said. Give this one a number, and protect it from a wrong key press.
? First copy it, then use `chmod`.
? `444` means: everybody may read, nobody may write.
? `cp ~/isms/soa.csv ~/isms/soa-1.0.csv` and then `chmod 444 ~/isms/soa-1.0.csv`
! cp ~/isms/soa.csv ~/isms/soa-1.0.csv
! chmod 444 ~/isms/soa-1.0.csv
~ if exists(/home/learner/isms/soa-1.0.csv) && mode(/home/learner/isms/soa-1.0.csv, 644): The copy is there. But the owner can still change it: `chmod 444`.
~ prog chmod
