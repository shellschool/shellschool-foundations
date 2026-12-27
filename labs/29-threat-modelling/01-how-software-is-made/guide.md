# What happened
## begin > Six phases
Every project leaves traces. This table was written by five people, in the order in which they remembered it. Before you judge a project, put its story into the right order. Dates that begin with the year can be sorted like words.
? `cat timeline.csv` shows the file. A sorted copy is easier to read.
? `sort timeline.csv`. The second column is the phase.
? The line with `build` begins with **2026-06-29**.
~ ans 2026-06-15: On this day, Nora drew the plan. That is the design.
~ ans 2026-06-01: On this day, Paige wrote down the wishes. The code came later.
~ prog sort
## asked > Born and found
Look at the moment in which security appears in the story. Everything that the question changes now must be built again. This is no bad team: it is the usual case, when nobody has planned a place for the question.
? Look for the word: `grep security timeline.csv`
? It was asked on 21 September. Which line tells about the opening?
? From 2026-09-21 to 2026-09-28: **7** days.
~ ans 4: On 24 September the penetration tester came. The question was asked earlier.
~ ans 15: Count to the opening of the shop on 28 September, not to the first complaint.
~ prog grep
## born > Born and found
The third column says in which phase the flaw was born, the fourth one where somebody noticed it. The code begins with the phase Build. Everything before that is a question that was not asked, or a wrong plan.
? Which phases come before Build? Look at the table in the lesson.
? `cut -d, -f3 flaws.csv | sort | uniq -c` counts every phase.
? Two were born in requirements and two in design: **4**.
~ ans 2: That is only one of the two phases before the code. Which other one is there?
~ ans 5: Did you count a flaw of the release? That phase comes after the code.
~ prog cut
## late > What late really costs
The last column is the time for the repair, with new tests, a new version and letters to customers. Four months to build it, and now this. Such a sum is the best argument for a better plan, because it comes from your own team.
? Add the fifth column. `awk` can do this.
? `awk -F, '{s+=$5} END{print s}' flaws.csv`
? Four times 8 and four times 20: **112** days.
~ ans 117: Are the five days of the penetration test in it? The question is only about repairs.
~ prog awk
# The same project, once more
## asit > What late really costs
The window contains the project as it really was: the only security work is one test before the opening. It finds four flaws in time. Look at the table below the button: who found the others?
? Open `Life Cycle` and press `Run the project`.
? The last line of the headline says: found by customers or attackers.
? The number is **4**.
~ ans 8: These are all flaws. How many of them were found only in the phase Operate?
~ if life.runs == 0: Press `Run the project` first. The result appears below.
## tm > Which activity fits where
With threat modelling you draw the system and ask what can go wrong. It works as soon as there is a plan. It would also work later, but then the walls are standing already, and every answer means tearing one down.
? Press on `Penetration test` in the phase Release. That takes it back and gives you five days.
? In the field below `Threat modelling`, choose a phase.
? The phase is `Design`.
~ if life(tm, build) || life(tm, test): It works there, too. But a part of the shop is already built. Press on it to take it back, and choose an earlier phase.
~ if life(tm, design): Threat modelling stands in the right place. Now take the penetration test away, to have days for other things.
## wishes > Which activity fits where
"No limit for wrong passwords" and "nobody decided who may give money back": both are missing sentences in the list of wishes. A story about somebody who means harm brings such sentences to light. You write some in the next lab.
? What do you write down in the first phase, besides the wishes of good customers?
? `Abuse stories` belong into `Requirements`.
? Choose `Requirements` in the field below `Abuse stories`.
~ if life.runs >= 2 && !life(abuse, requirements): Look at the flaws that were born in `Requirements`. Which activity finds the one about the money?
## machines > Machines and people
These three read code, parts and settings files. They need no meeting and no good day. So they run each time when somebody saves a change, and the answer comes while the developer still remembers what he did.
? A machine can read code, compare lists and look for patterns. It cannot hold a conversation.
? Static scan of the code, check of the parts, search for secrets.
? Choose `Build` for all three.
~ if life(sast, test) || life(sca, test): This works, but two weeks later. Put it into `Build`, where the change is made.
~ if life(codereview, build): Reading the code is good, but people do it, and it costs three days. Look for the three that a machine can do.
## running > Which activity fits where
The debug page is no mistake in the code. Somebody set a switch on the server on the last day. So the activity must look at the running shop, and it must come after this moment, not before.
? Which activity needs a shop that runs?
? If it runs in the phase Test, the wrong switch does not exist yet.
? `Dynamic scan`, in the phase `Release`.
~ if life(dast, test): Right activity, but one phase too early: the switch is set in the release. An activity cannot see what is born later.
~ if life(pentest, release): The penetration test would see it. It costs five days, and a machine can do this.
## zero > What late really costs
Every flaw has its own activity now, close to the place where it is born. The repairs do not disappear. They become small, because nothing is built on top of them yet.
? Press `Run the project` and read the table.
? If something is still found in `Operate`, look at the column `Born in` and at the activities that are left.
? You need: abuse stories, threat modelling, static scan, check of the parts, search for secrets, and the dynamic scan in `Release`. Together 30 days.
~ if life.live == 0 && life.total > 35: No flaw gets through, very good. But it takes too long. Is something in a later phase than necessary, or done twice?
~ if life.live > 0 && life.live < 99: Something still reaches the customers. The red lines in the table show what.
# From now on
## ssdf > The SSDF in one table
A framework gives names to what good teams do. It helps when a large customer asks: "How do you build your software?" Then you can answer group by group, and show what you do for each of them.
? Drawing the shop belongs to making well-secured software. Reading reports happens when something slipped through.
? Open the file in the editor, or use `nano practices.csv`. Write the two letters after the last comma.
? The drawing gets `PW`, the reports get `RV`.
! sed -i 's/what can go wrong,$/&PW/; s/repair them,$/&RV/' practices.csv
~ if has(/home/learner/project/practices.csv, /what can go wrong,\s*P[OS]/): Threat modelling makes the product better. Which group is about producing well-secured software?
~ if has(/home/learner/project/practices.csv, /what can go wrong,\s*PW/): The first one is right. Now the reports: which group is about responding?
## sprint > In a sprint
Every two weeks a new version: nobody can start from zero each time. One question is enough: does the picture of the shop change? A picture changes when a new part, new data or a new way in appears.
? `cat sprints.md`. Look at the last column.
? Larger buttons change nothing. But what can somebody send us, if everybody may upload a file?
? In sprint **2**, customers can upload photos.
~ ans 1: Buttons are only drawn differently. No new data, no new way in.
~ prog cat
