# Read and repair
## read > detection
Reading comes before writing. A rule is short: which log, what must stand there, and how bad is it. You can understand this one without knowing anything about Sigma.
? Page Rules. Click on the title of the rule.
? Look below `selection`.
? `EventID: 4740`. That is "a user account was locked out". The number is **4740**.
~ ans 4625: That is a wrong password, in another rule. Here it is about locking.
## fix > condition
The most common mistake of all: a name with a missing letter. A SIEM that does not check this would let the rule run for months, and it would never find anything.
? Open the draft and press "Test it".
? The message says which name the condition uses, and which parts exist.
? In the condition, write `selection` with an i. Then "Test it" again, and "Save and switch on".
~ if rule.err: Read the red message. Compare the name in the condition with the name of the part.
~ if rule.tested == 1: It works, and it finds exactly the one from yesterday. Now "Save and switch on".
# Your own rule
## first > detection
You put a thought into words: a word processor starts a shell. Two fields, one of them with two possible values. No name of a file, no address, only behaviour.
? "New rule". The frame is already there. You need `ParentImage|endswith` and `Image|endswith`.
? Below `selection`: `ParentImage|endswith: \docwriter.exe`, and below `Image|endswith:` a list with `- \powershell.exe` and `- \cmd.exe`, each two spaces further in.
? "Save and switch on". The number on the right, "Events found", is **16**.
~ ans 1: Does your rule also look for `cmd.exe`? The task wants both shells.
~ ans 19: That is every PowerShell. The parent must be docwriter.exe.
~ if rule.err: The red message says what is wrong. Often it is the number of spaces at the beginning of a line.
## noise > Tuning
Fifteen false alerts in a week, and one real one. If you leave it like this, somebody will switch the rule off on Friday, and with it the one real alert.
? Look at the list on the right. What is the same in almost all lines?
? They come from ws-28 and ws-29, Ruth and Simon, with `cmd.exe /c` and a file.
? The file is **merge.cmd**, a helper of DocWriter for form letters.
~ ans cmd.exe: That is the shell. Which file does it start, behind `/c`?
~ ans docwriter.exe: That is the parent. Which file stands at the end of the command?
## filter > Tuning
Every filter is a hole in the net. This one is as small as it can be: one file in one folder in which normal users may not write.
? Add a second part beside `selection`, for example `filter:`, with the field `CommandLine|contains`.
? `CommandLine|contains: \addins\merge.cmd`, and the condition becomes `selection and not filter`.
? Press "Test it": 1 event is left, on ws-21. Then save.
~ if rulehas(filter) && !rule(story=host, role=proc, hits=1, noise=0): The filter is there, but the rest does not fit yet. After the test, exactly one event must be left: PowerShell on ws-21.
~ if rule(story=host, role=proc, hits=1, noise=0) && !ruletextLike(/docwriter[\s\S]*merge\.cmd/i): Only the attack is left, but not because of the helper file. Keep cmd.exe in the selection, and filter `merge.cmd`.
## words > A good rule at three in the morning
The person who gets this alert does not know you, and has not read this lab. Three lines help: how bad is it, what could it be otherwise, and where can I read more?
? The example in `~/rules/example-filter.yml` has all of them.
? `falsepositives:` and `tags:` are lists. For PowerShell, the technique is `attack.t1059.001`.
? Add `level: high`, below `falsepositives:` the line `  - form letters with another helper`, and below `tags:` the line `  - attack.t1059.001`. Save.
~ if rulehas(fp) && !rulehas(tags): Only the tags are missing. They begin with `attack.`.
## when > Test both sides
Twelve seconds after the click on the document. A person was at the desk, and could have called Tyler before the program had looked around. That is what a rule is for.
? The list on the right shows the time of each event.
? Or search: `ParentImage=*docwriter.exe Image=*powershell.exe`.
? **14:06**, on 17 November.
~ ans 14:22: That was the harmless helper of Ruth. Look at ws-21.
# Better rules
## nc > Tuning
You know this rule from lab 7, where it took a document for a weapon. 147 false alerts a week. It asks the wrong question: two letters anywhere, instead of the name of a program.
? Not the field `CommandLine`, but the field `Image`. And not `contains`, but the end.
? `Image|endswith: \nc.exe`. The backslash makes sure that `sync.exe` does not fit.
? Replace the line, press "Test it" (0 events: nobody has used it, good), and save.
~ if rule(id=nc, hits=0, noise=200): Look at the list on the right: what still fits, and why?
~ if ruletextLike(/Image\|endswith:\s*'?nc\.exe/i): Nearly. Without the backslash, `sync.exe` fits as well.
## corr > Counting over time
Now the rule that was missing in lab 9. No single line is suspicious. Only the count is: many different names, one address, one hour.
? `cat ~/rules/example-count.yml` in the terminal, or open it in the editor. Copy it into a new rule.
? Change three things: the logsource is `category: vpn` (instead of product and service), the name for example `vpn_failure` in **both** places, and `gte: 10`.
? The selection stays `action: failure`, `group-by` is `src`, `field` is `user`. Test, then save.
~ if rulehas(event_count) && !rulehas(value_count): `event_count` counts all events. You want **different** users: `value_count`, with `field: user`.
~ if rule.err: The red message helps. The name below `rules:` must be the same as `name:` in the first part.
~ if rulehas(value_count): It is saved. Does it find 71 events of 203.0.113.140, and nothing else? Check the logsource and the number.
## alerts > Counting over time
71 events, and only two lines in the queue. That is the second reason for correlations: the analyst sees one story, not 71 single lines.
? "Test it", and look at the two numbers on the right.
? The first one is the number of events, the second one the number of alerts.
? **2**, one for each hour in which the limit was passed.
~ ans 71: These are the events. The number of alerts stands beside it.
~ ans 3: Is your timespan 1h? With 10m there would be three.
## tune > Test both sides
Grace made four mistakes on a Monday, somebody else made six on an administrator account. The right limit lies between the two. One step further, and the attack is invisible.
? Open the rule, and find the number at the end, behind `gte:`.
? Change it to 5, and press "Test it". Which alerts are left?
? `gte: 5` or `gte: 6`: only adm-owen is left. Save.
~ if rule(id=pw-many, story=spray, role=admin, hits=5, noise=9) && !rule(id=pw-many, story=spray, role=admin, hits=5, noise=0): The attack is still found, and Grace too. A little higher.
~ if rule.pw-many == on: Saved. Does the test still show adm-owen? If not, the limit is too high.
