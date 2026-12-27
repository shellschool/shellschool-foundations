# Six findings
## grade > How serious is it?
Lily sees six disasters, Martin sees six trifles. Bring order into it. Three questions: is a rule broken at all? Is it a single slip, or does the thing not work? And how many of how many? The grade decides who has to run, and who can walk.
? One of the six breaks no rule. It is only a nice idea.
? "Never once in two years" and "four of five" are not slips.
? Management review and former colleagues: `Major nonconformity`. Column: `Opportunity for improvement`. The three others: `Minor nonconformity`.
~ if nc.d.grade ~ /Minor/: Four of five random samples. What does it say about the rest?
~ if nc.b.grade ~ /Major/: Thirteen of fourteen are complete. The system works.
## write > Writing a finding
Lily was angry when she wrote it. Four of her sentences are good, three will only start a quarrel. Take the pens, and find the skeleton: the rule, the facts, the meaning. What remains is something that Martin can accept, even if he does not like it.
? The sentence with "Rule R3 says" is the criterion. Dates and numbers are facts.
? One sentence explains what a stranger could do. This is the effect.
? `The rule`: 1. `The fact`: 3 and 4. `What it means`: 6. `Take it out`: 2, 5 and 7. Then `Check my marks`.
~ if doc.draft.found == 6: One is missing or has the wrong colour. Is a proposal for a solution part of a finding?
# Ask why
## nc1 > Ask why until it is not a person
Everybody knows the answer already: "Martin has forgotten it." It is comfortable, and it changes nothing. Follow the chain further. Each answer opens the next question, until you reach something that can be changed without changing a person.
? First close the door. Then ask why it was open.
? If an answer has a name in it, ask on: what did he know, and from whom?
? `Lock Rose's account`, `Because nobody told Martin`, `Because the list for the last day`, `Lily's checklist opens a ticket`, `After three months, we compare`.
~ if fol.nc1.miss >= 3: Each time, look for the answer that is about the system and not about somebody's character.
## nc2 > Ask why until it is not a person
Here it is even more tempting: "somebody should have read the report". But a report that says "ok" on 88 of 92 days teaches everybody not to read it. A good action does not ask people to be better than people are. It makes the failure loud.
? First make sure that the newer backups can be used.
? The question is not why the backup failed, but why nobody noticed.
? `Check that all backups`, `Nobody had read the report`, `Because the backup only writes a file`, `The program sends an alarm`, `We pull the plug`.
~ if fol.nc2.miss >= 3: Imagine a dead program. Which of the actions would still raise an alarm?
# Trust, but look
## claim > Check the repair
Martin has written "done" behind three claims. He is honest, and he believes it. But a group policy, a restart or a typing mistake can undo a setting. You sit at the computer itself, so ask it. One of the lines in the answer is about how many wrong passwords are allowed.
? Open PowerShell, and type `net accounts`.
? Look for the line `Lockout threshold`.
? It says **Never**: somebody can try passwords for ever.
~ ans 10: That is the claim. What does the computer say?
~ ans 30: This is the duration. It means nothing if the threshold is never reached.
## lock > Check the repair
Now make it true, and then prove it. Changing the setting needs the rights of an administrator, reading does not. After the change, write the output into a file, look at it, and hand it in. In this order: a file from before the change would come back.
? `net accounts /lockoutthreshold:10 /lockoutduration:30` in the PowerShell window with administrator rights.
? `net accounts > C:\Evidence\lockout.txt`
? Then open the `Evidence Room`, choose `C-1`, choose the file, and press `Hand in`.
~ if ev.lock == returned: Read the answer. Have you made the file again after the change?
~ cmd /lockoutduration:([0-9]|[12][0-9])$/: The lock must last at least 30 minutes.
## owen > Check the repair
A local administrator can install everything, switch off the protection, and read the files of all others on this computer. Only two names should be in the group. Let Windows print the members, and compare them with the claim.
? The command is `Get-LocalGroupMember`, and it needs the name of the group.
? `Get-LocalGroupMember Administrators`
? It is **owen**.
~ ans mary: Mary is on the list of the claim. It is her computer.
~ ans administrator: This is the built-in account, and the claim names it.
## admin > Check the repair
Owen needed to install a printer once. That was in spring. Take him out of the group: his normal account stays, and he can work as before. Then make the list again, because evidence shows the state after the repair, not before it.
? `Remove-LocalGroupMember` wants the group and the member.
? `Remove-LocalGroupMember -Group Administrators -Member owen`
? `Get-LocalGroupMember Administrators > C:\Evidence\admins.txt`, then hand it in for `C-2`.
~ if ev.admin == returned: Owen is still in the file. Remove him first, then write the file again.
## disk > Check the repair
Two of three claims were wrong. The third one deserves the same look, no more and no less. If this laptop is left in a train, the encryption decides between "a pity about the laptop" and "a report to the authority". Ask for the status of the drive.
? The command line tool of BitLocker is `manage-bde`. It needs administrator rights.
? `manage-bde -status C: > C:\Evidence\disk.txt`
? Look for `Protection Status: Protection On` in the file, then hand it in for `C-3`.
~ if ev.disk == returned: Was the window an administrator window? Look into the file: perhaps it is empty.
# The visit
## visits > The certification body comes
You do not get a certificate in one day, and you do not keep it by hanging it on the wall. There are four kinds of visits, and each has its own question. Read what Ellen does in each of the four, and give the visit its name.
? Reading documents and saying "you are ready" comes first.
? Talking to people in the yard and taking samples decides about the certificate.
? In this order: `Stage 1`, `Stage 2`, `Surveillance audit`, `Recertification`.
~ if case.v1.v ~ /2/: At the end of this visit, nobody talks about a certificate yet.
## until > The certification body comes
A major nonconformity has a clock, too. If the repair is not proved in time, the certificate is refused, and a part of the audit begins again. Put the date into the calendar now, and plan backwards: the check of effectiveness needs some weeks as well.
? PowerShell can calculate with dates: `(Get-Date).AddDays(90)`
? If you want to be sure about the first day: `(Get-Date '2026-11-18').AddDays(90)`
? It is **2027-02-16**.
~ ans 2027-02-18: Three months are not 90 days. Let PowerShell count.
## ward > Talking to an auditor
Ellen is friendly, and she sees everything. The people around her are more nervous than necessary. Your job today is not to talk. It is to let others show what they do, to get what she needs, and to stay honest when something is not perfect.
? She wants to hear Dylan, not you.
? Not knowing something is no shame. Inventing something is.
? `You say nothing`, `"I do not know. Martin does`, `Look at it together`.
~ if fol.ward.miss >= 2: The section "Talking to an auditor" has five short rules.
