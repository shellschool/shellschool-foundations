# Arrive
## hours > Why it needs so many people
Attackers like nights, weekends and holidays, because then nobody looks. So a SOC is counted in hours of the week, not in working days.
? The mail says it: 24 hours a day, 7 days a week.
? 24 times 7. The terminal can calculate: `echo $((24 * 7))`.
? It is **168**.
~ ans 40: That is one person. The chair must be taken day and night, also on Sunday.
~ ans 120: You forgot the weekend. Seven days, not five.
## people > Why it needs so many people
This small sum explains a lot: why companies share a SOC, why there are night shifts, and why good analysts are never without work.
? Divide the hours of the week by 40.
? 168 / 40 = 4.2. You cannot hire a fifth of a person, so round up.
? **5**
~ ans 4: Four people work 160 hours. Eight hours are missing, and an attacker needs less.
~ ans 4.2: Right so far. But you cannot hire a fifth of a person.
## roles > Who works there
Nobody can do everything. The first line sees all alerts for a few minutes each, others go deep. And some decisions do not belong to us at all: the systems belong to the customer.
? Hannah's mail says who does what. Task 5 is explained in its last paragraph.
? New alerts: first line. Difficult ones: Daniel. Rules: Emma. Plan: Hannah.
? 1 First line, 2 Second line, 3 Emma who writes rules, 4 The shift lead, 5 Mary Oakley.
~ if app(dossier) && !case.roles == ok: Read the red sentence under each wrong answer. It asks the right question.
## tools > Four tools in every SOC
The products have many names, and each year new ones come. The four kinds stay. If you know which kind answers which question, you find your way in every SOC.
? Who sees programs on a computer? Who has the logs of all computers?
? EDR sits on the computer. A SIEM has everything in one place. SOAR works without you.
? Program tree: EDR. Address in all logs: SIEM. Look up by itself: SOAR. Notes of the night shift: Ticket system.
~ if app(dossier) && case.tools != ok: The text in the case explains each tool in one line.
# Your first alert
## high > The way of an alert
A list of alerts is read from the most severe one down, not from the top. Severity is a first guess of the rule. You will learn to question it.
? In Watchroom, choose Alerts on the left.
? The coloured word on the left is the severity: low, medium, high, critical. You can also sort by it.
? Only one is high: **A-2032**.
~ ans A-2035: That is the newest one, not the most severe one.
~ ans A-2033: That one is only medium.
## take > The way of an alert
Your name on an alert is a promise: I do it, you can take another one. Without it, two people work on the same alert, or everybody thinks that somebody else does.
? Click on A-2033 in the list.
? In a narrow window the alert opens instead of the list.
? Press "Take it".
~ if al.A-2033.read: You have opened it. Now press "Take it".
~ if al.A-2032.owner == You: You took the big one. Good courage. The task is about A-2033.
## dig > The way of an alert
The text of an alert was written by a rule. The events were written by the computers. When they disagree, believe the events.
? The alert has a green button.
? Press "Look at the events". Watchroom opens the search with the right time.
? You can also search yourself: `user=grace sourcetype=win:security`, on 16 November between 08:00 and 09:00.
~ if al.A-2033.owner == You: The alert is yours. Now "Look at the events".
## from > The way of an alert
Wrong passwords from her own laptop and wrong passwords from the other end of the world are two different stories. So "from where?" comes right after "what?".
? Open one of the events 4625 with the small arrow. There is a field `src`.
? Click the address and choose "Who is this?".
? 10.20.4.116 is **ws-16**, the laptop of Grace.
~ ans 10.20.4.116: That is its address. Click it, and Watchroom tells you the name.
~ ans dc01: dc01 wrote the event, because it checks the passwords. The attempts came from the address in `src`.
## who > The way of an alert
Look before and after. An alert shows one moment. The story is in the events around it. Here is the answer to the whole riddle.
? The list is short. Besides 4625 (wrong) and 4624 (right) there is one other number.
? 4724 means: somebody reset the password of an account. Look at the field `by`.
? It was **adm-martin**, the administrator account of Martin Olson, at 08:21.
~ ans grace: She got the new password. Look at the field `by`.
~ ans dc01: That is the computer that wrote the line. Look at the field `by`.
## verdict > The way of an alert
Three verdicts, and the middle one is the most common: the rule was right, and it was harmless. The sentence is more important than the verdict, because it lets others check you.
? Go back to Alerts, open A-2033, and scroll to "Close it".
? The rule claims four wrong passwords. Were there four? Then it was right. Was it an attack?
? Choose "Benign positive", write for example: `Forgotten password after the weekend, new one from Martin at 08:21`, and press "Close the alert".
~ if al.A-2033.slip: Daniel has sent it back. Read his sentence, press "Open it again", and choose another verdict.
~ if al.A-2033.dug: You know the facts now. Go back to Alerts and close it.
# How we work
## tell > A note that helps
A SOC lives from short, exact notes. The reader has no time, does not know the case, and must be able to trust you.
? Open the Mailbox. The newest mail is from Hannah.
? Press Reply. Which of the three texts would help you, if you read it in three weeks?
? "What happened, why it is harmless, what follows".
~ if mail.ask.reply == long: She got numbers, but no result. Answer again, and begin with what it was.
~ if mail.ask.reply == short: One word helps nobody. Answer again: what was it, and why is it harmless?
## private > What you may look at
You will see much more than others in this company. They must be able to trust that you look only for attacks. One broken promise, and nobody reports anything any more.
? What is the purpose of the logs? Has the question to do with an attack?
? There are three answers. Only one of them keeps the logs where they are.
? Press Reply and choose "Refuse, and say why".
~ if mail.curious.reply == yes: Now everybody in sales talks about Ruth. Answer him again, and take it back.
~ if mail.curious.reply == maybe: The file is out of the house. Answer him again, and say no this time.
