# Reading it
## core > The six functions
Before you rate a company, read what the framework demands. You do not have to remember all of it. Click through the six functions, read the sentence at the top of each, and open one or two categories that make you curious.
? The wheel is in the window `CSF Profile`, tab `The Core`.
? Click on each of the six parts, also on the one in the middle.
? Govern, Identify, Protect, Detect, Respond, Recover.
~ if csf.open.ID && csf.open.PR && csf.open.DE && csf.open.RS && csf.open.RC: One is missing: Govern, in the middle of the wheel.
~ if csf.open.GV: Go on with the parts around the middle.
## six > The six functions
Now the other way round: from daily work to the framework. This is what you do when you talk with people in a company. They never say "PR.AT". They tell you that there was training in spring.
? Steering, knowing, preventing, noticing, acting, coming back.
? Two cards are about backups. One is about making them, the other one about using them.
? Govern: Mary decides, contract. Identify: list, meeting. Protect: second proof, training, backup every night. Detect: alarm. Respond: laptop off the network, authority. Recover: files come back.
~ if lane.six.copy == RC: Making a backup is prevention. It happens long before anything is broken.
~ if lane.six.n >= 9: Nearly. Look at the red cards.
## count > Reading the numbers
How large is this framework really? Many people are afraid of it, because they have only heard its name. Count it. Then compare it with the hundreds of techniques of ATT&CK.
? The wheel shows the number of subcategories for each function. Add them up, or let the computer count.
? `tail -n +2 ~/csf/core.csv | wc -l` counts all lines without the heading.
? There are **106**.
~ ans 107: The first line of the file is a heading.
~ ans 22: These are the categories. How many subcategories?
~ prog wc
## find > Reading the numbers
You want to know what the framework says about backups. You could open one category after the other. But you have the list as a file, and you can search. Notice the last word of the outcome. It is the one that most companies forget.
? The outcome contains the word backups.
? `grep -i 'backups' ~/csf/core.csv` finds two or three lines. Which one is about creating and testing?
? It is **PR.DS-11**: Backups of data are created, protected, maintained, and tested.
~ ans RC.RP-03: This one is about checking a backup before you use it. We look for creating and testing.
~ ans PR.DS: This is the category. Write the whole number of the outcome.
~ prog grep
# Evidence
## list > Evidence before opinion
Mary says: "We have a list of all computers." It is from March. The network knows better, because every computer that wants an address must report. Put both lists next to each other: which names are only in the second one?
? You need two sorted lists of names. `cut -d, -f1` takes the first column of the inventory, `awk '{print $3}'` the names from the log.
? `comm -13 <(first list) <(second list)` shows what is only in the second one. The lesson has the whole command.
? **3** are missing: WS-25, NAS-YARD and PRN-3.
~ ans 2: Two computers of the list were not in the network yesterday. We look for the other direction.
~ ans 5: These are the differences in both directions. Only those that are missing in the inventory.
~ prog comm
~ prog diff
## tested > Evidence before opinion
A backup that nobody has ever tried to bring back is a hope. Look into the log of the last months. Among all the nights with "ok" there is one line of another kind.
? A test means that somebody has restored files and compared them.
? `grep restore ~/evidence/backup.log`
? On **2026-09-14**, 40 files, with a protocol.
~ ans 2026-11-17: This is the last backup. When was a restore tested?
~ prog grep
# Two profiles
## now > Evidence before opinion
Now rate the nine points. Read what Mary has found out, and be neither kind nor strict. Ask each time: how do we know that? If a sentence does not fit the evidence, the program tells you so.
? Second tab, `Our profile`. Choose an outcome, read `What we found`, then choose the current state.
? Only one of the nine is done and checked. Two have nothing at all.
? Who is responsible: No or Partly. List of computers: Partly. Sign-in: Partly. Training: No or Partly. Backups: Yes, and checked. Updates: Partly or Mostly. Watching the network: No or Partly. Plan: No. Talking: No.
~ if csf.now >= 7: Nearly all of them. Look for the red text.
~ if csf.ds.now < 3: The backups are better than you think. You have found the test yourself.
## goal > From two profiles to a plan
And where should Harbourline be in a year? The easy answer is "everything perfect". It is also a wrong one, because nobody can pay for it. Read below each point what the company needs.
? For most points, `Mostly` is a good goal.
? Two points must be at the top: the one that the insurer demands without exception, and the one that is there already.
? Sign-in and Backups: `Yes, and checked`. All others: `Mostly`.
~ if csf.aa.goal == 2: The insurer demands the second proof for every access from outside. Mostly is not enough.
~ if csf.goal >= 7: Nearly all of them. Look for the red text.
## none > From two profiles to a plan
The program has calculated the gaps for you. At most points there is work to do. At one there is none, and this deserves a sentence in the report as well: Martin has done good work there for months, and nobody has noticed it.
? Third tab, `Gaps and plan`. The points are sorted by the size of the gap.
? Look at the last one.
? It is **PR.DS-11**, Backups.
~ ans PR.AA-03: There is a gap of two here. Look for the one without a gap.
## plan > From two profiles to a plan
Nine points, eight gaps, and Mary can do three things until spring. What comes first? It is not only the size that counts. Somebody has sent conditions, and one thing costs only an hour.
? Read the letter of Harbour Mutual in the Mailbox once more. Two points are not negotiable.
? A second proof is `Sign-in`. A written plan is `Plan for an incident`. The third one is your choice.
? `Sign-in`, `Plan for an incident`, and for example `Who is responsible`: it costs an hour, and without it the other two will not get done.
~ if csf.plan.aa && csf.plan.ma: Two are right. Now add a third one of your choice.
~ if csf.plan.aa: The second proof is right. What is the other condition of the insurer?
~ if csf.plan.ma: The plan is right. What is the other condition of the insurer?
# Explaining it
## asks > What the CSF is not
Whoever brings a framework into a company gets questions. Three of them come nearly always. Good answers save you months of work in the wrong direction.
? Open `Questions about the CSF`. The first entry has two tabs.
? Is anything written down at Harbourline? Must all goals be at the top? Is the wheel a staircase?
? Tier 1, Partial. The goal follows from the need and from the money. All six run at the same time.
~ if case.tier == open: Read the second tab: what is written down, and what happens case by case?
~ if case.solved == 2: Two are right. One is left.
## reply > Evidence before opinion
The insurer has read your two pages, and asks a surprising question. He sees profiles every day in which everything is green. Yours has holes. What makes it better than the others?
? The mail came after you had chosen the plan.
? You did not guess. For each point you have a log, a list or a date.
? `Because there is evidence for every point`.
~ if mail.ask.reply == cert: There is no such certificate. Choose again.
~ if mail.ask.reply == sorry: Then you have no contract in the case of damage. Choose again.
