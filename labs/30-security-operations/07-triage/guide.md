# The loudest one
## first > The order
Severity is only a guess of the rule, but it is a good first order. Later you may change it.
? On the page Alerts there is a menu for the order.
? Choose "Most severe first".
? The only critical one is **A-2105**.
~ ans A-2104: Not bad at all. But on the list it is only high. Take the one marked critical first.
~ ans A-2107: That is the newest one, not the most severe one.
## group > Planned work
A new member in Domain Admins is as if somebody had copied the master key. It is right that this makes noise. Now find out whether it was agreed, and whether the key is back in its box.
? `cat ~/changes.txt` in the terminal. Does something fit: person, account, time?
? HL-219 fits exactly. Now "Look at the events": what happened at 16:58?
? Verdict: "Benign positive". Reason, for example: `Planned as HL-219, account was taken out again at 16:58`.
~ if al.A-2105.slip: Daniel has sent it back. Read why, press "Open it again", and choose again.
~ if al.A-2105.dug: Two events: in at 16:05, out at 16:58. Compare with ~/changes.txt.
# The quiet one
## push > One night, one telephone
Same rule, same severity as the alert of Paige. Only the events show the difference. This is why you never close an alert after reading only its title.
? Open A-2104 and press "Look at the events".
? Look at the field `mfa`. Click on it on the left: how often is each value there?
? **14** times "denied by user", and then once "approved".
~ ans 15: Together with the last one, which was a yes. The task asks for no.
~ ans 1: That is the yes. How many times did he say no?
## who > Five questions
A person travels, a server does not. If the address belongs to a hosting provider, nobody is sitting there in a hotel room.
? Go back to the alert. The address is underlined.
? A click on it shows what Watchroom and others know.
? In the alert A-2104, click on `203.0.113.66`.
~ if seen(192.0.2.250): That one is the hotel of Paige, in Le Havre. Now the address of Peter's visitor.
## case > Severity is something else
The rule said high. You know more now: it worked, he is inside, and it is not Peter. Correct it, so that everybody sees at once what is important this morning.
? In the alert there is a menu for the severity, and a button for the case.
? Choose Critical. Then "Put into a case...", "A new case", and give it a title.
? For example `Stranger signed in as Peter after 14 requests`.
~ if al.A-2104.sev == critical: The severity is right. Now "Put into a case...".
~ if incase(A-2104): The case is there. Now raise the severity of the alert itself to Critical.
## stop > From alert to case
Six hours he has had already. Everything else can wait for two minutes. For an account you may decide alone, and it can be opened again in seconds if you were wrong.
? The button "Respond..." is in the alert and in the case.
? Choose "Lock an account, close its sessions".
? Target: `peter`. Then "Do it now".
~ if reset.peter: A new password is good, too. But the task asks you to lock the account first.
~ if blocked.203.0.113.66: The address is blocked. But he can come back from another one, as long as the account works. Lock it.
## join > From alert to case
The alert says only "medium", and there is no name in it, only an address of the VPN. This is how the important half of a story gets lost.
? Which address did the VPN give to the visitor? Look at the field `assigned` in the last event.
? 10.20.9.136. One other alert has this address.
? Open A-2108, "Put into a case...", and choose the same case.
~ if incase(A-2108) && !incase(A-2104, A-2108): It is in a case, but in another one. "Move to another case...".
## hand > From alert to case
Daniel has just come in and knows nothing. In two minutes he must know everything that you know, and also what you do not know.
? Page Cases, open your case. At the bottom you can write a note.
? Say how the visitor came in (the telephone), what he took (1.9 GB from files01), and what you have done.
? Note: `14 push requests denied, the 15th approved at 03:12, from 203.0.113.66 (VN). 1.9 GB from files01 until 03:41. Account locked.` Then choose Daniel Price as owner.
~ if casenoteLike(/files01|GB/i): What he took is there. Say also how he came in: the requests on the telephone.
~ if casenoteLike(/push|phone|denied|14/i): How he came in is there. Say also what he took, and from where.
~ if caseof(A-2104, owner, Daniel Price): Daniel has it, but the note does not tell him enough. How did the visitor come in, and what did he take?
# The rest
## paige > Five questions
The same rule as with Peter, another country, another story. Compare: one attempt each time, one approval, from a hotel, and the list knows about it.
? Look into ~/changes.txt and find Paige.
? She is in Le Havre. Click on the address in the alert: what is it?
? "Benign positive", for example `Trade fair in Le Havre, address of a hotel there, approved at once`.
~ if al.A-2103.slip: Read what Daniel says, open it again, and choose again.
## rest > Three verdicts
Two short ones. With some practice, each of them takes a minute. But look at the events every time, also if you think that you know them.
? Karen: from which computer, and what happened 40 seconds later? sec01: is there a line in the list?
? Both really happened, and both have a harmless reason.
? Both are "Benign positive". Karen: `Own laptop, signed in at 07:56`. sec01: `Extra scan, HL-222`.
~ if al.A-2101.slip || al.A-2102.slip: Is the sentence of the rule true? If yes, it cannot be a false positive.
## nc > Three verdicts
This is the only one of the eight where the rule is wrong. If you close it as benign, it will come back tomorrow, and every day after that.
? Look at the event at 08:36. Which program was started, and with what?
? DocWriter was started, with a document. Is the claim "tool nc was started" true?
? "False positive", for example `No tool, the letters nc are in the name of a document`.
~ if al.A-2107.slip: Ask only this: did what the rule claims happen? No tool was started.
## sql > Severity is something else
The attack is real, and the door held. Look at the status of every request before you say that. In lab 11 you will see one where it did not hold.
? "Look at the events": which status have the three requests?
? All 400: refused. Real, but without success. So the severity goes down.
? Severity Low, then close it as "True positive", for example `Three attempts, all refused with status 400`.
~ if al.A-2106.sev == low && !closedok(A-2106): The severity is right. Now the verdict: was the attempt real?
~ if closedok(A-2106): The verdict is right. Set the severity to Low as well. In the alert you can still change it.
