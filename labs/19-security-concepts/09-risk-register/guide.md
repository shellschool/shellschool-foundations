# Numbers first
## rate > The register
Before you decide what to do, you need to know how large each risk is. The scale is the one that you know. Read the facts of R1 and R2, and look for a word about how often, and a word about how bad.
? Open a risk in the list. `What we know` has the facts.
? R1: two in four years, and Mary sees the company in danger. R2: about every year, and it would ruin a month.
? R1: likelihood 3, impact 4. R2: likelihood 4, impact 3.
~ if risk.r1.score == 12: R1 is right. In R2, look for how often programs find the old website.
~ if risk.r2.score == 12: R2 is right. In R1, two laptops in four years means once in two years.
## ale > What does it cost in a year?
Points help you to sort. For the question whether a control is worth its price, you need pounds. The trick is old and simple: spread the damage over the years between two incidents.
? Multiply the damage by how often it happens in one year. Once in 2 years is one half.
? `echo $((24000 / 2))`
? It is **12000** pounds a year. This number is called ALE. The encryption costs 300.
~ ans 24000: This is the damage of one single time. It does not happen every year.
~ ans 48000: You have multiplied by 2. It happens once in 2 years, not 2 times a year.
# Four ways
## reduce > Four ways to treat a risk
Choose a treatment for R1, and below it a way to do it. The register calculates what is left. Be careful with the insurance: it pays for a new laptop, but the data of the customers is still on the way to a stranger.
? What does the thief really get, if the disk is encrypted?
? Paige needs the laptop, so to avoid it is too much here.
? `Reduce`, and then `Encrypt all disks`.
~ if risk.r1.treat == share: The insurance pays 900 pounds for a laptop. The damage is 24,000, because of the data.
~ if risk.r1.treat == avoid: This works, but then Paige visits customers with empty hands. There is a way that costs 300 pounds.
~ if risk.r1.opt == note: Look at what is left afterwards. Thieves cannot read, or they do not care.
## avoid > Four ways to treat a risk
The photo contest is a classic: a good idea from years ago, and nobody switched it off. You could spend 1,800 pounds a year to look after it. Before that, ask one question.
? Who needs these photos and birthdays today?
? What does not exist cannot be stolen.
? `Avoid`, and then `Delete the website and the data`.
~ if risk.r2.treat == reduce: 1,800 pounds, every year, for something that nobody needs?
~ if risk.r2.treat == share: Then the insurance pays, and the birthdays of 900 children are in the net all the same.
## share > Four ways to treat a risk
Here, everything that is reasonable has been done. The ropes are checked, the drivers are trained. A rest remains, and it is very rare and very expensive. Harbours have solved this in the same way for more than 300 years.
? Rate it first: once in five years, and it would be the end.
? More checks do not change the numbers any more. To sell the cranes means to close the harbour.
? Likelihood 2, impact 5. Then `Share`, with `A liability insurance up to 5 million pounds`.
~ if risk.r3.treat == reduce: Look at what is left: still 10 points. The inspector says that more checks do not help.
~ if risk.r3.treat == avoid: A harbour without cranes. Mary would like to talk to you.
## accept > Four ways to treat a risk
Not every risk deserves money. But to accept is a decision, and not a shrug: it needs a person with a name who carries it, and a day on which you look again. The world changes, and one day this screen may show something important.
? Once in five years somebody draws a cat. Likelihood 2, impact 1.
? `Accept`. Then choose a person as the owner, for example Tyler, to whom the screen belongs.
? Likelihood 2, impact 1, `Accept`, owner `Tyler Marsh`, and look at it again `In one year`.
~ if risk.r4.owner == "The computer itself": A computer cannot decide anything, and nobody can ask it why.
~ if risk.r4.review == never: Never is a long time. In one year, somebody should spend two minutes on it.
~ if risk.r4.treat == reduce: 250 pounds against a drawing of a cat?
## big > Four ways to treat a risk
The largest one. Three possible controls stand in the list, and an insurance. After each choice, look at the line `What is left`. The limit of the company is 8 points. If it is still above, the treatment is not enough.
? Every year one of the neighbours. And after two weeks without bookings we can close.
? Updates alone leave 10 points, separate backups alone leave 12.
? Likelihood 4, impact 5 (or 4). `Reduce`, and `Updates and separate backups together`. This leaves 6.
~ if risk.r5.opt == ins: The insurance pays money. The bookings stay locked. Look at what is left.
~ if risk.r5.opt == pat || risk.r5.opt == bak: Good, but look at what is left. It is still above the limit of 8.
## left > Four ways to treat a risk
Now show Mary the result in one picture. The matrix can switch between before and after. Ideally, nothing is left in the top right corner. And nothing is at zero: some risk always remains.
? Open the tab `Matrix`, and press `After treatment`.
? All five risks must have a treatment, or they are missing in this picture.
? The largest one is R5, with **6** points.
~ ans 20: That was before the treatment. Press `After treatment`.
~ ans 16: That was before the treatment. Press `After treatment`.
~ ans 4: This is R3. One of them has more.
# How long can we live without it?
## bia > How long can we live without it?
Now you ask in another way: not what could happen, but what it means if something stands still. Two numbers for each process. RTO: how long may it be away? RPO: how much work may be lost? The owners tell you, if you read closely.
? RTO is about waiting: customers who leave, captains who call.
? RPO is about work that has to be done again: one hour of telephone calls, one day of typing.
? Bookings: RTO `4 hours`, RPO `1 hour`. Crane plan: RTO `1 hour`, RPO `1 day`. Salaries: RTO `1 week`, RPO `1 day`.
~ if bia.crane.rpo == "1 hour": Tyler makes the plan once a day, in the evening. A copy from last night is as good as new.
~ if bia.book.rto == "1 hour": For half a day a pencil is enough, and the first customers leave after four hours. One hour would be nice, but it is expensive.
## gap > Plan and reality
A wish on paper is not a copy on a disk. Look at when the backups really run. Then imagine the worst moment for a failure: just before the next one begins. Everything since the last one is gone.
? `cat ~/numbers/backup.log`
? There is one backup each night, at one o'clock.
? In the worst case, **24** hours of bookings are lost. Paige can accept 1.
~ ans 1: This is what Paige wants. How often does the backup run?
~ ans 41: This is about how many minutes the backup takes. How long is it from one to the next?
## drill > Plan and reality
Martin did something that few companies do: he tried it. With a clock. The copying was only a part of it. The rest was a drive, a search and an old mail. You find such things only in a test, or on the worst day of the year.
? `cat ~/numbers/restore-test.log`
? From 10:05 to 15:50. Count the hours, times 60, and add the minutes.
? 5 hours and 45 minutes are **345** minutes. The goal was 240.
~ ans 195: This is only the copying. The customers waited from the first minute.
~ ans 545: One hour has 60 minutes. Calculate 15*60+50 minus 10*60+5.
## order > How long can we live without it?
Three people stand in front of your desk, and each of them says that his system is the most important one. Do not listen to the loudest. Look at what the others need, before they can work at all.
? In Business impact, look at the column `Needs`.
? The bookings, the crane plan and the salaries all need the same thing.
? First the **network and sign-in**. Without them, nobody can use anything else.
~ ans crane plan: It has a short RTO. But can Tyler open it, if nobody can sign in?
~ ans bookings: They need something else first. Look at the column `Needs`.
