# Eleven years of rights
## stolen > Least privilege
Every right of an employee is also a right of the person who steals his account. So look at the list with the eyes of a thief. Tyler has changed his department twice, and nobody ever took anything away.
? In the Access Review, choose Tyler Marsh.
? Press `What if the password of Tyler is stolen?`
? He reaches **7** of 8 systems. Only the log archive is closed for him.
~ ans 8: Almost. One system says `No access`.
## tyler > Least privilege
Read what he does: he looks up bookings, and he makes the plan for the cranes. The line `Last used` helps you. Take away all the rest. If you take away too much, he cannot work, and the button for the working day will tell you.
? Bookings: does he change them, or does he only read them?
? He needs two systems. In one of them he only reads, and in the other one he makes changes.
? Bookings `Read`, Crane control `Change`, and everywhere else `No access`.
~ if right.tyler.book == write: He only looks up bookings. `Read` is enough.
~ if right.tyler.crane == none || right.tyler.crane == read: He makes the plan for the cranes. For that he must be able to change it.
~ if right.tyler.book == none: Without the bookings he cannot plan. Reading is enough.
## duties > Separation of duties
Two people have the note `Conflict of duties`. Neither of them did anything wrong. But each of them holds two rights that together are dangerous. Read the red text, and decide which of the two rights the job really needs.
? Open Grace. She pays the bills. What does she only have to look up?
? Open Martin. He looks after the servers. What does he only read in the log archive?
? Grace: Supplier list `Read`. Martin: Log archive `Read`.
~ if right.grace.pay == none || right.grace.pay == read: Grace pays the bills, that is her job. Take away the other half.
~ if right.martin.serv != admin: Martin looks after the servers. Take away his power over the logs instead.
~ if right.martin.logs == none: He reads the logs when he looks for a fault. Give him `Read`.
~ if right.grace.supp == none: She looks up the bank accounts there. Give her `Read`.
## rest > Least privilege
Now the others. For each right ask: is it used, and what for? A review is finished only when everybody can still work. If you do not check that, people begin to share accounts, and that is worse than before.
? Grace, Lily and Owen each have one right that they never use.
? Grace: Customer database. Lily: Payments. Owen: Crane control.
? Set these three to `No access`, and press `Try a normal working day`.
~ if right.day == trouble: Somebody cannot work. Read who complains, and give this right back.
~ if right.extra == 0: Nobody has too much now. Press `Try a normal working day`, to be sure that nobody has too little.
~ if right.extra == 1: One right is still too much. Look for `Last used: never`, or a very long time ago.
## again > How they work together
The same thief, the same password. What has changed is not the lock, but what is behind the door. This is the reason for all the work: you cannot prevent every theft, but you can decide in advance how much it is worth.
? Choose Tyler, and press the red button again.
? Read the first line below.
? Only **2** of 8 systems: the bookings, which he can only read, and the crane plan.
~ ans 7: That was before. Press the button once more.
# One command instead of all
## sudo > Least privilege
On the server it is the same story. Owen should restart the label printer, and in a hurry he got everything. Edit the file with `visudo`: it checks the rule before it saves it. A mistake in such a file can lock out everybody.
? `sudo cat /etc/sudoers.d/yard` shows the rule. The last word says which commands he may run.
? `sudo visudo -f /etc/sudoers.d/yard` opens it. Save with Ctrl+O and Enter, leave with Ctrl+X.
? The line must be `owen ALL=(root) NOPASSWD: /usr/bin/systemctl restart label-printer`
! echo 'owen ALL=(root) NOPASSWD: /usr/bin/systemctl restart label-printer' | sudo tee /etc/sudoers.d/yard
~ if !maysudo(owen, /usr/bin/systemctl restart label-printer): Now Owen cannot restart the printer. Write the whole path and the whole command: `/usr/bin/systemctl restart label-printer`.
~ if maysudo(owen, /usr/bin/systemctl stop ssh): He may still do too much. Write the whole command into the rule, with `restart label-printer`.
~ prog visudo
# The place is no proof
## let > Zero trust
Eleven years ago, the policy was simple: whoever is in the office is good. Let it decide about ten requests of yesterday. Four of them were honest work. The others were not. Look at how the door was opened for them.
? Open the Policy Desk, and press `Try it with the requests of yesterday`.
? Count the red ones in the list.
? **6** were let in. All six, to be exact.
~ ans 4: This is how many were decided well. How many were not?
## trust > Zero trust
Begin with the oldest mistake. An unknown laptop hung on a socket in the meeting room, and that was enough. Change only this rule and nothing else, so that you see what it does alone.
? The first rule is about the office network.
? Choose `are checked like all others`, and press the green button again.
? The unknown laptop is refused now. The others still get in, because nobody asks anything else yet.
~ if gate.net == ignore: Good. Now press `Try it with the requests of yesterday` again.
## policy > How they work together
Now ask the right questions at the door: who are you, with which device, and does your job need this? Read the red notes. Each of them tells you which question is still missing. The honest four must always get in.
? The thief at 03:12 had an unknown device. Tyler was curious. And for the cameras there is no rule at all.
? Jason's laptop was stolen, with the password on it. Which question stops the thief?
? `Only healthy devices of the company`, second proof `Always` (or `Only from outside`), `Only for people whose job needs it`, `Refuse it`. Then try it again.
~ if gate.let == 1: Only one is left. Read the red note, and look for the rule that would have stopped him.
~ if gate.block > 0: Somebody honest was refused. Read the red note.
# When one layer fails
## layer > Defence in depth
You have five layers now. Each of them can fail one day. So break one on purpose, here where it costs nothing: imagine that the second proof does not work any more. Before you press the button, guess how many get in.
? Set `A second proof beside the password` to `Never`, and leave everything else.
? Press the green button and count the red ones.
? Only **1** gets in: the thief with the stolen laptop. Before, there were six.
~ ans 6: That was with the old policy. Leave the other four rules as they are now.
~ ans 0: Did you set the second proof to `Never`, and press the button again?
## back > Defence in depth
One out of six, although a whole layer was gone. That is the value of different layers. Now repair it, because the thief with the laptop is still around.
? Set the second proof back.
? Do not forget to try it again.
? `Always`, and then `Try it with the requests of yesterday`.
~ if gate.mfa == always: The rule is back. Press the green button, to see that all ten are right.
## five > Separation of duties
To finish, five pictures from outside of the computer world. If you find these ideas in a hotel or at the airport, you have understood them, and nobody can sell you an expensive box with the same name any more.
? Open `Five pictures`. Two are about how many walls there are and how many people it needs.
? The hotel card opens little, and not for long. The airport checks everybody, also the pilot. The saw is safe when nobody touches it.
? Castle: `Defence in depth`. Hotel: `Least privilege`. Signatures: `Separation of duties`. Airport: `Zero trust`. Saw: `Secure defaults`.
~ if case.solved == 4: One is still wrong. It has a red note.
