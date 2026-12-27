# The other side
## seven > Seven words for the defence
You have spent some labs in the head of an attacker. Now change sides. D3FEND sorts everything that defenders do into seven tactics. Click through all of them once and read the line below the buttons. You will need the words in a moment.
? The Defence Library is open. At the top are seven buttons.
? Click on each of them once, also on the ones that sound clear.
? Model, Harden, Detect, Isolate, Deceive, Evict, Restore.
~ if d3.seen.Model && d3.seen.Harden && d3.seen.Detect && d3.seen.Isolate: Now the three on the right: Deceive, Evict and Restore.
~ if d3.tactic: Go on until you have seen all seven.
## board > Seven words for the defence
Harbourline does a lot already, but nobody has ever sorted it. The board shows at one look where the company is strong and where nothing happens. Ask for each card: does it work before, during or after an attack?
? Before: Model and Harden. A wall: Isolate. A bell: Detect. A trap: Deceive. After it was noticed: Evict, then Restore.
? A list protects nothing, but without it you do not know what to protect: Model.
? List: Model. Second proof, updates: Harden. Failed sign-ins: Detect. Network of the cranes, allowed programs: Isolate. False file: Deceive. Lock, end the program: Evict. Backup: Restore.
~ if lane.d3.n >= 8: Nearly. Look at the red cards.
~ if lane.d3.fake == Detect: It has an alarm, that is true. But why does the file exist at all? Nobody needs it.
## against > Where attack and defence meet
Now the useful part. You have an attack, and you look for ideas. D3FEND shows which defences work on the same thing. For password spraying the thing is the password.
? In the Defence Library, choose the tab `Against a technique`.
? Enter `T1110.003`, or click on the button with this number.
~ if d3.for: This is another attack. We look for T1110.003.
## trap > Where attack and defence meet
The list is long, and sorted by tactics. One idea in it is a little mean: you let the attacker find something that belongs to nobody. Whoever uses it has given himself away, because no honest person knows about it.
? Traps belong to one of the seven tactics. Which one?
? Scroll down to `Deceive`.
? Decoy User Credential has the number **D3-DUC**.
~ ans D3-MFA: This is Multi-factor Authentication, under Harden. It is no trap.
~ ans Deceive: This is the tactic. Which defence stands below it?
# The alarm of Martin
## tired > An alarm needs care
214 alarms, and the attack was number 97. Technically the rule is right: it has found the attack. Before you repair it, say clearly what is wrong with it. It is one of the most frequent mistakes in this work.
? Open `The morning of Martin`, first entry.
? What does Martin do with the alarms after the tenth one?
? A rule that nobody reads any more finds nothing.
~ if case.tired == open: Imagine you are Martin, and it is alarm number 97. Do you still read it?
## naive > From an idea to a rule
First step: begin wide. What do all variants of this attack have in common? The command is encoded, so that nobody can read it. Write one single line, run the rule, and look at what comes with it.
? In the Rule Bench, below `All of these must fit`, press `Add a line`.
? Choose the field `command`, then `contains`, and write `-enc`. Then `Run the rule`.
? Both attacks are found, and there are **4** false alarms.
~ ans 6: These are all lines that fit. Two of them are the attacks.
~ ans 2: These are the attacks. How many yellow lines are there?
## ps > From an idea to a rule
Second step: look at the yellow lines. They have something in common, and it is not the user. Third step: write an exception that is as narrow as possible. It must not make the attacker invisible.
? Which program started PowerShell in the yellow lines? Look at the column parent.
? Below `But none of these`, add a line.
? `parent` `is` `tideagent.exe`. Then run the rule again.
~ if rule.ps == narrow: The numbers fit, but the rule is refused. The red text in the window says why. Take the program that starts the harmless ones: `parent`.
~ if rule.ps.missed > 0: One attack is not found any more. A line is too narrow. The two attacks have different parents.
~ if rule.ps.false > 0: There are still false alarms. What do the yellow lines have in common?
# Count, not look
## single > Counting over time
Second tab, another kind of attack. Begin as before with one simple line. You will see that a rule about single lines cannot work here: a mistyped password of Paige and a try of the attacker look exactly the same.
? Tab `2 Sign-ins`. Add a line: field `result`, comparison `is`, value `fail`.
? Run the rule and read `Lines that fit`.
? It finds **28** lines: the attacker, Martin after his holidays, and the canteen.
~ ans 12: These are only the tries of the attacker. How many lines does the rule find in total?
~ ans 16: These are the false ones. How many lines fit altogether?
## spray > Counting over time
Now count. The question is only: what? Martin has eleven failures, that is more than many attackers have. But all of them are for one account. The attacker is different: he has many accounts.
? Switch on `Count over time`. Leave the line `result is fail`.
? Many different users, for the same address, within some minutes.
? At least `6`, different `user`, for the same `address`, within `10` minutes. Then run the rule.
~ if rule.spray == narrow: The numbers fit, but the rule is refused. The red text in the window says why. Count different `user` for the same `address`.
~ if rule.spray == ok: It fits, but a rule about single lines cannot work here. Use `Count over time`.
~ if rule.spray.kinds ~ /group/ && rule.spray.false > 0: There is still a false alarm. Are you counting events? Count different users.
~ if rule.spray.kinds ~ /group/ && rule.spray.missed > 0: The attacker is not found any more. Is the number too high, the time too short, or did you count the wrong thing?
# On your own
## out > From an idea to a rule
Third tab, and this time you do all three steps alone. Begin wide: what is an upload to this service? Then look at the yellow lines: who does that for good reasons? You will need two exceptions.
? Wide: the host is `box.cloudstore.example`, and the method is `PUT`.
? The yellow lines are the nightly backup and Ruth with her browser.
? Exceptions: `user is backup`, and `agent starts with Tidebrowser`. The attacker uses curl and PowerShell.
~ if rule.out == narrow: The numbers fit, but the rule is refused. The red text in the window says why. Describe the program, not the person.
~ if rule.out.missed > 0: One of the two attacks is missing. He used two different programs, curl and PowerShell. Look at the red line.
~ if rule.out.false > 0: Look at the yellow lines. Backup, or browser?
## text > Sigma
Rules are worth more when others can use them. That is why there is a common format, Sigma. Rule Bench saves each rule as such a text. Look at one, and find the line that connects it with the ATT&CK map.
? The files are in `~/rules`. A file appears when you have run the rule.
? `cat ~/rules/hidden-powershell.yml`
? Below `tags` stands **attack.t1059.001**.
~ ans experimental: This is the status. Look below `tags`.
~ prog cat
## care > An alarm needs care
Two questions that come weeks later. One rule says nothing any more, and another one has got an exception that is too comfortable. Both have the same danger: everybody believes that somebody is watching.
? They are the second and the third entry in `The morning of Martin`.
? How do you test a smoke detector? And which account does an attacker like most?
? Make a test account yourself. And: whoever has the account of Martin becomes invisible.
~ if case.silent == ok: Now the exception of Owen. Who becomes invisible with it?
~ if case.except == ok: Now the silent alarm. How do you find out whether it still works?
