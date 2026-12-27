# Case file: one night shift

It is Friday, 21:55. The others go home. The screen is quiet, the coffee is hot, and you are alone until six. This is the lab in which everything comes together. Nothing here is new, but this time nobody tells you which alert is the important one.

## What you'll learn
- To run a shift alone, from the first alert to the handover
- To follow a story backwards
- To decide, although every decision has a price
- To write down what happened, for three different readers

## The first ten minutes
1. **What is open?** The handover of the last shift.
2. **What is planned?** Work, travel, who is on duty. Here: `cat ~/tonight.txt`.
3. **Who decides, and who is awake?** Names and numbers, before you need them.
4. **Do all sources talk?** One look at the page Sources.

Then the waiting begins. On the page Alerts there is a button **Wait for the next alert**: the clock jumps forward to the moment in which something happens. The search only knows what has happened until then, as in real life.

> Time matters tonight. The attacker does not wait for you. What you stop early does not happen later.

## Backwards
A story in the logs rarely begins with the first alert. Often you see the third or the fourth step, because the first ones were quiet, or because a sensor was late. So you go back:

| You see | Ask | Look in |
|---|---|---|
| A strange sign-in | From which computer? | The address, "Who is this?" |
| A strange computer | What runs there, and who started it? | Bulkhead, process tree |
| A strange program | Where did it come from? | The parent, the document, the mail |
| A mail | Who else got it? | Mail gateway |

And then forward again: what has this account, this program, this address done since?

### Service accounts
An account such as `svc-backup` belongs to a program, not to a person. It works on one computer, at one time, for one task. So it is easy to watch: **every** sign-in from anywhere else is an alarm. Attackers love such accounts all the same. They have many rights, their passwords rarely change, and nobody notices when they work at night.

They often find the password where somebody has saved it for convenience. Windows can remember passwords for servers. `cmdkey /list` shows for which ones, and for which account, but not the password itself. A program that runs as this person can get at it all the same. The command is a normal command, and a present for whoever runs it on a foreign laptop.

### Why the backups?
Groups that encrypt companies prepare it for hours or days: get in, look around, find a strong account, copy data, **destroy the backups**, and only then encrypt. Whoever has no backup pays. So an attempt to delete backups is one of the loudest warnings that exist. It means: tonight or tomorrow. Two things protect you: accounts that may write backups but not delete them, and one copy that cannot be reached over the network at all.

## Every response has a price
| You do | It stops | It costs |
|---|---|---|
| Isolate a laptop | The program, the connection of the attacker | Somebody cannot work. Tonight: is the crane affected? |
| Lock an account | The attacker, on all servers | Whatever else uses this account |
| Block a domain | New victims | Almost nothing |
| Cut off a server | Everything on it | Customers, and it is not your decision |

Before you press the button, ask: **who else needs this?** Then do it anyway if you must, and say aloud what will now be missing, and who takes care of it. A response without this sentence only moves the problem to the next morning.

## Alone, but not on your own
You may call somebody. A good rule: call when you must decide something that you may not decide, when you do not understand what you see for more than half an hour, or when it is bigger than one computer. Nobody is angry about a call too many. Everybody is angry about the call that did not come.

## Three readers
- **Daniel**, the next shift: state, next step, who, until when.
- **Owen**, who must repair it: what is broken, what is safe to touch, what is not.
- **Hannah, Martin and Mary**: what happened, how we noticed, what we did, what must change.

Write facts with times. No guilt: Jason has opened a plan at the crane where he always gets plans. The question is why a single click was enough to reach the backups.

## Walkthrough
1. "Wait for the next alert". A-2501 is like the one in lab 1.
2. Wait. In A-2502, click on the address.
3. "Look at the events". On backup01, `sudo` has written what was tried.
4. Bulkhead, Computers, ws-23.
5. In the tree, below the program without a signature.
6. "Isolate", then "Collect evidence".
7. Watchroom, "Respond...", "Lock an account".
8. Bulkhead, Hunt, or the button in the details of the program.
9. "Respond...", twice: block, and take the mails out.
10. "Put into a case..." for all three. Then severity and indicators in the case.
11. Wait for the others. Each time: look, decide, write one sentence.
12. The alert of 02:45 explains itself, if you remember step 7. Then Owen's mail.
13. Page Shift. Add your case, fill in the four lines, and write what else must be watched.
14. The report has nine questions. The times are in Bulkhead and in the alerts.

## Further reading
- [ATT&CK T1490, Inhibit System Recovery](https://attack.mitre.org/techniques/T1490/) and [T1555.004, Windows Credential Manager](https://attack.mitre.org/techniques/T1555/004/)
- [StopRansomware Guide, CISA and partners](https://www.cisa.gov/stopransomware/ransomware-guide): with a checklist for the first hours
- [Offline backups in an online world, NCSC UK](https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world)
