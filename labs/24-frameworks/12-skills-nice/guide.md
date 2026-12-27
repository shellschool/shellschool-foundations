# The common list
## roles > Three kinds of statements
Before you judge a person, look at the measure. The list of the work roles lies here as JSON, made from the official file of NIST. You know `jq` from the module about text, so ask it yourself.
? The list is called `work_roles`.
? `jq '.work_roles | length' ~/nice/nice.json`
? There are **42**.
~ ans 5: These are the categories. How many roles?
~ ans 2211: These are all single statements together. How many roles?
~ prog jq
## pd > Three kinds of statements
Owen wants to go to the early shift: watch, notice, react. This is the category Protection and Defense. How many roles does it have? With `select` you take only the entries that fit.
? Every role has a field `category`.
? `select(.category == "PD")` lets only these through. Collect them in brackets, then count.
? `jq '[.work_roles[] | select(.category == "PD")] | length' ~/nice/nice.json` gives **7**.
~ ans 42: These are all of them. Choose only PD.
~ prog jq
## max > Three kinds of statements
Each of these seven roles needs another amount of knowledge. The numbers stand in the field `knowledge`. Which one has the most? It is no accident that it is the role in which everything comes together.
? Print the number and the name, then sort.
? `jq -r '.work_roles[] | select(.category == "PD") | "\(.knowledge) \(.name)"' ~/nice/nice.json | sort -n`
? **Defensive Cybersecurity**, with 124. This is the role behind the early shift.
~ ans security control assessment: This one has the most of all 42. But it belongs to OG. Look only at PD.
~ prog jq
## tks > Three kinds of statements
Three kinds of sentences, and they are easy to tell apart as soon as you know the little words. The difference matters: one you can read, one you must practise, and one is given to you as work.
? A verb at the beginning is an order.
? Knowledge *of* something. Skill *in* something.
? Document, Prepare, Remove: Task. All three with `of`: Knowledge. All three with `in`: Skill.
~ if lane.tks.n >= 7: Nearly. Look at the little word: of, or in?
# Owen
## look > Four steps of a skill
Now the folder of Owen. He has collected everything, good and less good. Read three of the files completely. Ask for each one: could a stranger see from this that he can do it?
? The files are in `~/owen`. The README explains them.
? `cat ~/owen/signins/analysis.md`, `cat ~/owen/letter.txt`, `cat ~/owen/network.md`
! cat ~/owen/signins/analysis.md
! cat ~/owen/letter.txt
! cat ~/owen/network.md
~ if read(/home/learner/owen/signins/analysis.md): Now the letter of Martin, and the notes about networks.
~ prog cat
## practice > Four steps of a skill
He has written down what he learned in six weeks, with minutes. The third column says how: video, read or practice. Add up only the practice. This number tells you more than every sentence about diligence.
? `awk -F,` splits at the comma. `$3` is the kind, `$4` are the minutes.
? A condition before the brackets chooses the lines: `$3 == "practice" {n += $4}`
? `awk -F, '$3 == "practice" {n += $4} END {print n}' ~/owen/learning.csv` gives **590**.
~ ans 1325: These are all minutes together. Only the lines with practice.
~ prog awk
~ prog grep
## packet > Four steps of a skill
"I am doing packet analysis at the moment", says Owen. That is true, in a way. Look at how he does it. You need two conditions this time.
? Column 2 is the topic, column 3 the kind.
? Connect two conditions with `&&`.
? `awk -F, '$2 == "packet analysis" && $3 == "video" {n += $4} END {print n}' ~/owen/learning.csv` gives **290**. And not one minute of practice.
~ ans 95: This is one line. Add up all three.
~ prog awk
~ prog grep
## rate > Four steps of a skill
Now the verdict. Eight statements, and to each of them stands what Owen says. Do not believe him, and do not believe your sympathy either. Look at the proof in the folder, then choose one of the four steps.
? In `Work Roles`, choose the tab `What Owen can show`.
? Could a stranger repeat it? Then it is the highest step. Did it happen one time? Copied text or videos? Then it is lower.
? S0866 and K0744: `Can show it`. T1428 and K0783: `Done once`. K0689 and S0874: `Heard or read`. T1112 and S0572: `No trace`.
~ if self.n >= 6: Nearly. Look for the red text.
~ if self.K0689 == 2 || self.K0689 == 3: Read the first line of network.md again. Whose words are these?
# The plan
## advice > From reading to doing
Owen has three questions, and behind each of them is a mistake that many people make: wishes instead of goals, reading instead of doing, and the choice between hiding and boasting. Give him answers that help him on Monday.
? Open `From knowing to showing`.
? Which goal has a day? Which exercise can go wrong? And which application survives the second question?
? Goal `B`. Draw the network, predict, then run it. Apply, show the six, and say what you are doing about the others.
~ if case.solved == 2: Two are right. One is left.
~ if case.goal == open: On which day will he know whether he has reached it?
## weeks > Goals that you can check
Five hours a week, twelve weeks. Owen has eight ideas, and he wants to begin with the most exciting one. Bring order into it: first the basics, then use them, then show them. And two things do not belong into this plan at all.
? What must he be able to do before he can understand his own packets?
? Exploits are exciting, but the early shift does not need them. And videos he has had enough.
? 1 to 4: networks, Windows events. 5 to 8: record the traffic, write a rule. 9 to 12: write down cases, practice day. Not now: exploits, 60 hours of video.
~ if lane.weeks.exploit == a || lane.weeks.exploit == b || lane.weeks.exploit == c: Ask yourself what he will do in the trial week: read alarms, or write exploits?
~ if lane.weeks.n >= 6: Nearly. Look at the red cards.
## plan > Goals that you can check
Write the first goal down, so that it is real. One sentence is enough. It needs a day, an action that somebody can see, and the number of the statement, so that Alison knows what it is about.
? The file is called `~/owen/plan.md`.
? A sentence with a date such as 2026-12-20, a number such as S0874, and the word show.
? `echo 'By 2026-12-20 I show Lily a sign-in in my own traffic, without notes (S0874).' > ~/owen/plan.md`
! echo 'By 2026-12-20 I show Lily a sign-in in my own traffic, without notes (S0874).' > ~/owen/plan.md
~ if exists(/home/learner/owen/plan.md) && !has(/home/learner/owen/plan.md, /20\d\d-\d\d-\d\d/): A day is missing. Write it as 2026-12-20.
~ if exists(/home/learner/owen/plan.md) && !has(/home/learner/owen/plan.md, /[TKS]\d{4}/): The number of a statement is missing, for example S0874.
~ if exists(/home/learner/owen/plan.md): Who will see it? Use the word show.
~ prog echo
