# Quiet
## quiet > The first ten minutes
Most of a night is this: small things with a small reason. Take them seriously all the same, because the habit of looking is what you need two hours later.
? `cat ~/tonight.txt` in the terminal. Then the page Alerts, "Wait for the next alert".
? Brian works late tonight. From which computer did the attempts come, and what happened 50 seconds later?
? "Benign positive", for example `Own laptop, he works late, signed in at 22:10`.
~ if al.A-2501.slip: The sentence of the rule is true, and there is a harmless reason. That is a benign positive.
~ if !alertseen(A-2501): Nothing has happened yet. Press "Wait for the next alert" on the page Alerts.
# Something is wrong
## whose > Backwards
One line, half past eleven at night. A program has no laptop. So somebody else is using its name. You have the end of a thread in your hand. Now pull.
? "Wait for the next alert", and open A-2502.
? Click on the address 10.20.4.123.
? It is **ws-23**, the laptop of Jason Webb, who works at the crane.
~ ans backup01: There the sign-in arrived. Where did it come from?
~ ans 10.20.4.60: That is backup01 itself, the right place for this account. The alert speaks of 10.20.4.123.
## wish > Why the backups?
Now you know that this is no accident and no small thing. Nobody deletes backups for fun. It is the last step before something much worse.
? "Look at the events" in A-2502. There are lines of `sudo` on backup01.
? The field `command` shows what was tried. The older line is at 23:32:15.
? `rm -r` for **/backups/files01**, and a minute later for db01. Both times: command not allowed.
~ ans /backups/db01: That was the second attempt. The first one was 47 seconds earlier.
~ ans /backups: More exactly: which folder in it?
## tree > Backwards
The laptop has not reported anything yet, but its events are there. It stands at the quay, where the wireless network is weak. A sensor can be late. That does not mean that it saw nothing.
? Bulkhead, page Computers, ws-23.
? In the list there is one program with the mark "not signed". Click on it to see the tree.
? **berth-view.exe**, started by PowerShell, started by DocWriter, started from a mail.
~ ans powershell.exe: That one is signed and has ended already. Look for the mark "not signed".
## key > Service accounts
In summer, somebody was in a hurry and let Windows remember a password. For four months it lay there and harmed nobody. Tonight it was the bridge from a laptop to the most important server.
? Look at the small programs below berth-view.exe.
? One of them is not in the tree of lab 10. Its command ends with `/list`.
? **cmdkey.exe** lists the sign-ins that Windows has stored: for which computer, and for which account. It does not print the password, but a program that runs as Jason can get at it.
~ ans net.exe: That one looked at what backup01 offers. Which one asked for stored sign-ins?
~ ans schtasks.exe: That one makes sure that the program comes back. Which one asked for stored sign-ins?
# Stop him
## iso > Every response has a price
Does the crane need this laptop? You have looked it up at ten o'clock: no, it has a controller of its own. This is why one reads such lists before anything happens.
? In Bulkhead, ws-23, "Isolate".
? Then "Collect evidence", before you end or lock away anything.
~ if edr.ws-23.iso && !edr.ws-23.took: He is cut off. Now save the evidence, as long as the program is still in memory.
~ if edr.ws-23.took && !edr.ws-23.iso: The evidence is safe. But the program can still call its server. Isolate.
~ if edr.ws-23.respawn: You have ended the program, and its task has started it again. Isolate the laptop first.
## lock > Every response has a price
The laptop is cut off, but the password is not. Whoever has it can come through the VPN, or from another laptop. So this account must go. In two and a half hours somebody will miss it. Remember that.
? "Respond..." in the alert A-2502 or in the case.
? "Lock an account, close its sessions", target `svc-backup`.
~ if off.jason: Jason's account is locked, that is careful. But the stolen one is svc-backup.
## hunt > Backwards
A result of zero is a result, too, if you have really looked. Write it down: "searched on all laptops, found only on ws-23".
? In Bulkhead, click on berth-view.exe, "Search all computers for this file".
? Or the page Hunt, and `berth-view.exe`.
? Only ws-23 is in the list. So on **0** others.
~ ans 1: That is ws-23 itself. How many others?
~ ans 3: Three people have got the mail. How many laptops have run the program?
## door > Every response has a price
Alan was careful. Nancy will read her mails tomorrow at breakfast. She must not find this one.
? "Respond...", "Block an address or a domain": `berth-plan.example`.
? "Respond...", "Take mails from a sender out of all mailboxes": `crane-servlce.example`. With an l.
~ if purged.crane-service.example: That is your real partner! The false one is written with an l: crane-ser**vl**ce.
~ if blocked.berth-plan.example || blocked.203.0.113.99: The server is blocked. Now the mails.
~ if purged.crane-servlce.example: The mails are gone. Now block the server.
## case > Backwards
Three alerts, three different logs, no common word in their titles. Only you know that they are one story. If you go home without writing it down, nobody knows it.
? Make a case from A-2502, and put A-2503 and A-2504 into it. If one is not there yet: "Wait for the next alert".
? In the case: severity Critical. Somebody has tried to destroy the backups.
? Under "Indicators and people", add `ws-23`, `svc-backup` and `berth-plan.example`.
~ if incase(A-2502, A-2503, A-2504) && !caseof(A-2502, sev, critical): All three are there. Now the severity of the case: Critical.
~ if incase(A-2502, A-2503, A-2504) && caseof(A-2502, sev, critical): Now the three indicators: laptop, account, domain.
~ if !alertseen(A-2504): The third alert has not come yet. Wait for the next alert.
# Until morning
## rest > The first ten minutes
It is hard to look carefully at small things after a big one. That is exactly when mistakes happen. Two alerts, two questions: did it work, and was it expected?
? A-2505 comes at 00:52, A-2508 at 03:27. "Wait for the next alert".
? A-2505: which status did the server answer? A-2508: what does ~/tonight.txt say about Ruth?
? A-2505: "True positive", `Two attempts, both refused with 400`. A-2508: "Benign positive", `She is in Boston, address of a hotel`.
~ if al.A-2505.slip || al.A-2508.slip: Read what Daniel says in the alert, open it again, and choose again.
~ if closedok(A-2505): One of two. A-2508 comes at 03:27.
## owen > Every response has a price
There it is, the price. Three hours ago you decided this, and it was right. Now it needs a second half: the backup must run all the same, tonight, and without the old password.
? The alert A-2507 comes at 02:45, and shortly after that Owen's mail.
? The alert: real, and expected, because of you. "Benign positive", `svc-backup is locked by us since the attack`.
? Owen: "New password, run it by hand now, and check yesterday's copies".
~ if mail.owen.reply == open: The attacker still knows the old password. Answer again.
~ if mail.owen.reply == wait: Tonight is the night in which you need a backup. Answer again.
~ if mail.owen.reply == new && !closedok(A-2507): Owen knows what to do. Now close the alert A-2507.
~ if !off.svc-backup && !reset.svc-backup: This alert comes only if svc-backup is locked.
## hand > Three readers
Daniel has slept well and knows nothing. In four lines he must be able to go on. And you must be able to sleep.
? Page Shift. Your case is offered there: "Add C-340".
? State: what is isolated, locked, blocked. Next step: what is still to do with ws-23? Who, and until when?
? State: `ws-23 isolated, svc-backup locked, domain blocked, evidence saved`. Next: `Ask Owen whether the backup is complete, ws-23 stays isolated until he sets it up again`. Who: `Daniel, with Owen`. Until: `08:00`. To watch: `The backup runs by hand until 05:10`.
~ if hand.asked > 0: Daniel still has a question, below the button. Answer it in the right field.
~ if case.n > 0: Add your case on the page Shift first.
## rep > Three readers
The night in nine lines. For Mary, the last one is the most important: what must change? Not a person, but a password on a laptop.
? Everything is in your case, in Bulkhead and in the mails.
? The document was opened at 22:29. Your first alert came at 23:33. Read Jason's mail for the last question.
? A document in a mail, ws-23, 22:29, svc-backup, Delete the backups, No (sudo refused), 64, The backup did not run at 02:00, No passwords of service accounts on laptops.
~ if app(report): Fields with a mistake are marked, and each says where to look.
