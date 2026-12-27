# The loud one
## loud > Three ways to guess
One every four seconds, for root, admin and test. This is a hammer. It makes the most noise of the night, and your colleague thinks that it must be the most important thing.
? "Look at the events" in the alert, or search yourself.
? `host=web01 src=203.0.113.77 action=failure`, from 2026-11-17 02:00 to 03:00.
? **640**
~ ans 654: That is the whole day. The task asks for the hour from 02:00 to 03:00.
## worked > The first success
Before you spend an hour on the hammer, ask whether the door is still closed. This one search tells you how much time the attack deserves.
? No index this time. You want to know about every door of the house.
? `src=203.0.113.77 action=success`, last 7 days.
? Not one event: **0**. A loud evening, and a closed door.
~ ans 640: These are the failures. Search for `action=success`.
# The quiet one
## quiet > Which table shows what?
Turn the table around. Nobody has more than three mistakes, so per user everything looks fine. Per address, one of them stands out at once.
? You need `stats` with two numbers: `count` and `dc(user)`, and `by src`.
? `index=vpn action=failure | stats count dc(user) as users by src | sort -users`, Last 24 hours.
? The first row should say 203.0.113.140, 71, 24.
~ if cols(src, count): You have the attempts. Add the number of different users: `dc(user) as users`.
~ if cols(user, count): That is the view per user, and it shows nothing special. Turn it around: `by src`.
## tries > Three ways to guess
Three keys for each door, that is all. Compare it with the hammer: 640 tries for three names there, 72 tries for 24 names here.
? Now only this address: `index=vpn src=203.0.113.140`.
? Count by user: `| stats count by user`.
? Every user has **3**.
~ ans 24: That is the number of users. How many attempts has each one?
~ ans 72: That is all together. Divide it by 24 users.
## gap > Three ways to guess
The rule counts four mistakes in ten minutes. He makes one in half an hour. Whoever knows the limits stays below them, and a limit is easy to guess.
? Look at the times of one single user, for example mary.
? `index=vpn src=203.0.113.140 user=mary`: 21:40, 22:10, 22:40.
? **30** minutes.
~ ans 19: That is the time in seconds between two different users. The task asks about the same user.
~ ans 60: That is from the first to the last. Between them there is one more.
## hit > The first success
Here it is, the event of the evening. It looks like all the others in the row, only one word is different.
? The same address, but `action=success`.
? `index=vpn src=203.0.113.140 action=success`
? It was **judy**, at 22:44, in the third round.
~ ans adm-owen: That comes later, from inside. Who opened the front door?
## mfa > Second factor: "not set up"
The company was sure that everybody has a second factor. On Tuesday afternoon, this was wrong for one person. Seven hours later, somebody tried the handle.
? Open the event, and look at the field `mfa`.
? In A-2202, click on `judy`: a new telephone, and the second factor is still to be set up.
? The log says **not set up**.
~ ans not reached: These are the failures: without the right password, nobody asks for a second factor.
~ ans approved: That was in the morning, with the old telephone. Look at the event at 22:44.
# Inside
## later > Moving on
The one who finds the password and the one who uses it are often two different people. Access is traded like any other goods.
? All VPN events of Judy, on Tuesday evening.
? `index=vpn user=judy`, Last 24 hours. The newest one is at 23:12.
? It came from **198.51.100.44**, in Romania.
~ ans 203.0.113.140: That was at 22:44. There is a later one.
~ ans 192.0.2.108: That is her home, in the morning.
## inside > Moving on
From now on he has an address of the house, and the firewall treats him like a colleague. For you, this address is the thread that you follow.
? In the event at 23:12, the field `assigned` says 10.20.9.144.
? Search for `src=10.20.9.144`, without an index, and look at the field `user`.
? He attacked **adm-owen**, the administrator account of Owen Clarke. And then he knocked at fin01 as well.
~ ans ops: Also true, three times on fin01. The task asks for the Windows administrator account.
~ ans judy: That is the account he has already. Which one does he want?
## code > Reading a failed sign-in
Good news in a dull code: after five mistakes, the account was locked, and he had to stop. Locking is a clumsy defence, but here it has bought you a night.
? Search `src=10.20.9.144 user=adm-owen EventID=4625`, and open the newest one.
? The table in the lesson explains the codes. Compare the field `Status`.
? **0xC0000234** means: the account is locked.
~ ans 0xC000006D: That stands in the first five: name or password wrong. Look at the last one.
~ ans 4740: That is the number of the event "account locked". The task asks for the Status in the failure.
# Stop and learn
## stop > What to do
He has had ten hours. Locking closes the account and all of its sessions. Judy can work again as soon as she has a new password and a second factor that is really set up.
? "Respond..." in the alert A-2202.
? "Lock an account, close its sessions", target `judy`.
? "New password and new second factor" is right as well.
~ if off.adm-owen: That one is locked already, and Owen needs it this morning. Lock `judy`.
## case > The first success
Three alerts, two stories. The loud one stands alone. The other two are the first and the second chapter of the same visit.
? What links A-2202 and A-2203? The address 10.20.9.144 belonged to Judy's session.
? All three are true positives. Only the loud one had no success.
? Close each with "True positive" and a sentence. Then put A-2202 into a new case, and A-2203 into the same one.
~ if closedok(A-2201, A-2202, A-2203): All closed. Now put A-2202 and A-2203 into one case. That works with closed alerts, too.
~ if al.A-2201.slip || al.A-2202.slip || al.A-2203.slip: Daniel has sent one back. Look at the red text in it.
## find > Which table shows what?
Next time, you do not want to find this by chance. A search with a limit is already half a rule. In lab 12 you will turn it into a real one.
? Take the table with `dc(user) as users` again. `where` keeps only some of its rows.
? `index=vpn action=failure | stats count dc(user) as users by src | where users>=10`, Last 24 hours. One row should be left.
? Then "Save as...", "Saved search", with a name such as `One address, many users`.
~ if count(1) && found(203.0.113.140, 24): The search is right. Save it now.
~ if saved.n > 0: The saved search needs `dc(user)`, and the last result must have only one row.
