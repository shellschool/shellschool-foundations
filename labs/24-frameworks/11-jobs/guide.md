# Three days
## who > Not one job, but many
Owen thinks that everybody in security attacks something. Show him what really has to be done. Twelve pieces of work, and each of the six fields gets two of them. Ask for each card: does somebody watch, act, test, build, ask, or help developers?
? Shifts and alarms belong to operations. The day of the attack belongs to response.
? Building is engineering, questions and evidence are GRC, code and design are application security.
? Decide, hand over: operations. Memory, telephone call: response. Agree, harmless example: testing. Firewall, second proof: engineering. Auditor, supplier: GRC. New code, design: application security.
~ if lane.who.n >= 10: Nearly. Look at the red cards.
~ if lane.who.evi == soc: Operations found out that it is real. Now somebody comes who saves the evidence.
## soc > Three days
Six in the morning. You sit down, the night shift goes home, and three cases are open. In every situation, choose what you would do. After your choice you see what follows from it. One weak decision is allowed.
? Read exactly. "I think" and "for the fifth time" are words that should make you curious.
? Check instead of believing. Follow the plan. Say what you know and what you do not know. Write it down.
? Calendar and call. Check, note, suggest an exception. Follow the plan for incidents. "We know of one strange account ...". Every open case in writing.
~ if talk.soc.result == weak: There were too many weak decisions. Press `Start again` and read the reasons.
~ if talk.soc.bad >= 1: One weak decision is allowed. Think about what the next shift needs.
## real > Three days
How does such a night look in numbers? The log has twelve alarms, each with its result and the reason. Remember this number when somebody tells you that his alarm system never makes a mistake.
? Each line has `result=false` or `result=real`.
? `grep result=real ~/weeks/night-shift.log`
? **2** of 12 were real. But the others had to be checked as well.
~ ans 12: These are all alarms. How many were real?
~ ans 10: These were the false ones.
~ prog grep
## pt > Three days
Second day, another chair. You are allowed to attack, and everybody thinks that this is the interesting part. But look at which decisions really matter on this day. Nearly all of them are about people.
? Who has the right to give you permission for a server?
? As little proof as possible. When something is slow, first stop, then look. And a rating is no matter of politeness.
? Only in writing, two test accounts, stop everything at once, the rating stays and is explained.
~ if talk.pt.result == weak: Too many weak decisions. Press `Start again`. Ask yourself: may I, must I, and can I prove it?
~ if talk.pt.bad >= 1: One weak decision is allowed. Take your time for the next one.
## most > Three days
The tester has written down her week for the career day of a school. Seven activities, with their minutes. What do you expect at the top? Then look.
? The second column has the minutes. Sort by it.
? `sort -t, -k2 -n ~/weeks/penetration-tester.csv`
? At the end stands **write the report**, with 780 minutes. Testing itself had 690.
~ ans test: This comes second. Sort by the minutes, as numbers.
~ prog sort
## grc > Three days
Third day, and no terminal at all. Many people think that this work is only paper. Look at what happens when somebody asks well. And notice how a friendly question brings more to light than a hard one.
? Which answer shows how it really is, without making an enemy?
? Rules should be short. Exceptions need protection, an end and a name. And the management wants to decide something.
? Look at the last three people. One page. Own network, a date, and a signature. Two risks that need a decision.
~ if talk.grc.result == weak: Too many weak decisions. Press `Start again`.
~ if talk.grc.bad >= 1: One weak decision is allowed. Ask yourself: does this make the company safer, or only the paper nicer?
# Titles and roles
## titles > Titles are advertisement
Three advertisements, three beautiful titles. Cover the title with your hand and read only the tasks. Which verbs stand there? Then you know what you would do all day.
? Open `What stands behind the title?`.
? Alarms and shifts. Questionnaires and audits. Printers and telephones.
? Ninja: security operations. Engineer: governance, risk, compliance. Expert: not a security job, or only a small part of it.
~ if case.engineer == open: Is anything being built there? Four times it is about questions, evidence and rules.
~ if case.solved == 2: Two are right. Read the tasks of the last one, not the title.
## nice > Common names for work
Now the common language. In the window Work Roles are all 42 roles of the NICE Framework. A role called penetration tester does not exist. But the work must stand somewhere. It is about finding holes in systems.
? Choose the category `PD`, Protection and Defense. Open the roles and read their tasks.
? Which role sounds like looking for weaknesses?
? **Vulnerability Analysis**, PD-WRL-007. The task has the number T1091.
~ ans PD-WRL-001: This is Defensive Cybersecurity, the role that watches. Who looks for weaknesses?
~ ans penetration tester: There is no role with this name. In which role does the task stand?
## soc2 > Common names for work
Remember the early shift: alarms, causes, real or not. Look for the role with such tasks. In the list of tasks you will find sentences such as "Validate network alerts" and "Determine causes of network alerts".
? It stands in the same category, PD.
? Its name begins with the opposite of attacking.
? **Defensive Cybersecurity**, PD-WRL-001.
~ ans PD-WRL-003: Incident Response comes when the alarm is real. Who validates the alarms before that?
## grc2 > Common names for work
The third day has a role as well, even several. One of them checks whether protection really works, and collects the evidence for it. It does not stand under Protection, but where companies are steered.
? Category `OG`, Oversight and Governance.
? Or write `control` into the search field.
? Open `Security Control Assessment`, OG-WRL-012.
~ if nice.cat.OG: The category is right. Look for Security Control Assessment in the list.
# And you?
## me > How people get there
To finish, no task at all, but four questions. You have seen three days now. What did you like, and what would you never want to do? There is no score. Owen has done it as well, and was surprised.
? Open the tab `What suits me?` in the window Talk.
? Answer all four questions, and read the short sentence after each of them.
? Any answer is right. The tab is finished after the fourth question.
~ if talk.open == me: Go on until the end, there are four questions.
