# Jack's idea
## hours > Kinds of steps
A whole working week, every month, for three questions that never change. This is the number that convinces a director. Nobody buys "automation", but everybody understands "one week back".
? 200 times 12 minutes. Then turn minutes into hours.
? 2400 minutes, divided by 60.
? **40** hours
~ ans 2400: That is minutes. Divide by 60.
## jack > Test it
The idea is not stupid. It stops all three attackers. But ask Paige, Martin and Mary what they think of it. You can do that before it happens: with old alerts.
? Page Playbooks. Click on "Lock out sign-ins from abroad".
? Press "Test with old alerts". Four numbers appear.
? Harm done: **3**. Mary, Martin and Paige are locked out.
~ ans 6: That is the number of alerts. How many times was somebody harmed?
~ ans 0: Press "Test with old alerts" first.
## vpn > Conditions
All six look the same to the machine: another country, the right password, the second factor accepted. The difference is known only to people. So the machine prepares, and a person decides.
? No condition in the list tells Paige from Peter. Who could?
? Add the step "Ask a person, and wait". It must stand before the lock.
? New steps are added at the end. So add "Ask a person, and wait", and move it up with the arrow. Then test again.
~ if kv(pb.vpn.harm, 0) && kv(pb.vpn.stopped, 0): No harm, but no attack stopped either. The lock must still be there, after the question.
~ if kv(pb.vpn.stopped, 1): The condition is too strict: only one attacker was on the list. Ask a person instead.
~ if kv(pb.vpn.harm, 3): Still three. The question must come **before** the lock. Move it up with the arrow.
## live > Test it
Now it saves time and harms nobody: all facts on one page, one question, ten seconds. Watchroom refuses to switch on a playbook that was never tested. You should do the same.
? The button is beside "Test with old alerts".
? Press "Switch it on".
~ if kv(pb.vpn, on): It is on, but the last test was not clean. Repair it and test again.
# Your own playbooks
## block > Conditions
Here nobody needs to be asked, if the condition is right. Two of the seven are not attackers: a partner with an old password, and our own scanner. Blocking them would hurt.
? "New playbook...", choose the rule. First try only "Block the address", and test. Whom does it hit?
? "The address is not one of ours" saves the scanner, but not Keller Ropes. Which condition is true only for attackers?
? Steps: "Look up the address", "Only go on if" with "the address is on the list of indicators", "Block the address". Test.
~ if book(Many wrong passwords from the internet, stopped=1, asked=1): It works, but it asks a person each time. Here the task wants it without a question.
~ if book(Many wrong passwords from the internet, stopped=5): All stopped, but somebody was harmed. Look at the red sentences.
## left > Conditions
Four are gone by themselves, and one needs your eyes. That is how it should be. The machine takes what is clear, and you have time for what is not.
? Look at the results of your test, line by line.
? One line is a real attack, and the machine says: "A person looks at it".
? **A-1877**: 71 attempts with 24 users. You know it from lab 9. Its address was not on any list yet.
~ ans A-1760: That is Keller Ropes, a partner. Not an attack.
~ ans A-1833: That is our own scanner. Not an attack.
## scan > Before every action
Closing an alert is an action, too, and a dangerous one: nobody will ever look at it again. So the condition must be as narrow as possible.
? "New playbook..." for "One computer knocks at many ports". Which condition describes our scanner?
? "Only go on if", "the address is our own scanner", and then "Close the alert as harmless".
? Test it: four alerts closed, and the one of ws-21 is still open.
~ if book(One computer knocks at many ports, does=close) && !book(One computer knocks at many ports, does=close, harm=0): A real attack was closed, and nobody looked at it. Put a condition before "Close".
~ if book(One computer knocks at many ports, does=close, harm=0) && !book(One computer knocks at many ports, does=close, harm=0, closed=4): No harm, but not all four alerts were closed. Which condition is true for our own scanner?
## iso > Before every action
For a laptop, five minutes make the difference between one infected computer and ten. For a server, the cure can be worse than the illness. So the playbook must know which one it has.
? "New playbook..." for "Hidden program on a computer". Three alerts are laptops with a clear finding. One is a script of Owen, one is web01.
? You need two conditions, one after the other. What do the three have in common?
? "Only go on if" the severity is high or critical, "Only go on if" the computer is a laptop, then "Cut off the computer". Test.
~ if book(Hidden program on a computer, stopped=4): web01 was cut off, too, or somebody was asked. Add the condition "the computer is a laptop, not a server".
~ if book(Hidden program on a computer, stopped=3): Three stopped. Is the harm 0? Owen's laptop is also a laptop, but the severity there was not high.
# Where a person stays
## alone > Before every action
There is no list in any book that decides this for you. But two questions do: what if it is wrong, and can it be undone?
? Think of the person who is hit, not of the attacker.
? Reading is always allowed. Known, small, and easy to undo: allowed. Director, server, final: ask.
? a) Alone, b) Alone, c) Ask a person first, d) Ask a person first, e) Alone, f) Ask a person first.
~ if app(dossier) && case.alone != ok: The red sentence under a wrong answer asks one of the two questions.
## gap > Playbooks
Technically, this page is complete. But the people are missing: Karen, who has reported it, and the five partners who were about to pay to a false account.
? Think back to lab 8. What did you do at the very end?
? A step for people, a name for decisions, and a reader at three in the morning.
? "Answer the person who reported it, and warn those who may be harmed outside", "Who may do it, and whom to call if it is the director", "When a new colleague can follow it alone at 3 in the morning".
~ if app(dossier) && case.gap != ok: Read the red sentence under the wrong answer, and imagine yourself alone at night.
## log > Watch the machine
The attackers were not blocked, and everybody believed that they were. This is worse than no automation at all, because without it somebody would have looked.
? `cat ~/playbook.log`. What do the lines with an error have in common?
? `grep error ~/playbook.log`. The reason stands at the end.
? The firewall no longer accepts the key of the playbook: **token expired**.
~ ans error: That is the result. The reason stands behind it.
## since > Watch the machine
Four attackers had a free night and a free day. One small rule, "make an alert if a step fails", would have told you at 02:01.
? Count the lines with an error.
? `grep -c 'result=error' ~/playbook.log`
? **4**
~ ans 11: These are all lines. Count only those with `result=error`.
