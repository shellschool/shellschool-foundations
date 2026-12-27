# Two numbers for each
## first > Two numbers
Do not trust your feeling, and do not trust the name of the threat. Under `What we know` stand facts from the people who have the work. Each number follows from one of them. If a number does not fit, the window tells you why.
? Choose threat 4 in the list. The scale stands in the fields.
? How often does somebody find the page? And what does Mary say about the damage?
? Likelihood `5: Every week`, impact `3: A bad month`.
~ if sd.unrated < 7 && !card(office, rated): The threat is in the right place. Choose both numbers, and read the remark below if one of them is wrong.
## spoof > Facts first
Both have the same letter and very different facts. In one case, your own log knows how often. In the other one, a supplier tells you what it sees in thousands of shops. Both are better than a feeling.
? The field `Show` above the list can show only one kind of threat.
? Stolen passwords: every month, and the whole of October was lost. The false message: about once a year, a bad month.
? Stolen passwords: 4 and 3. The message in the name of Tidepay: 3 and 3.
~ if card(stolen, rated): One is done. Now the message in the name of Tidepay.
~ if card(fake, rated): One is done. Now the password from the stolen list.
## disk > Facts first
One is rare and terrible, the other one comes every year and is over in the evening. This is where feeling and numbers disagree most. Nobody forgets a burglary, and nobody talks about four lost hours.
? One break-in in six years. Which line of the scale is that?
? Paige says about the disk: that threatens the company. About the flood: in the evening it is over.
? The disk: 2 and 4. The flood: 3 and 2.
~ if card(disk, rated): One is done. Now the 10,000 orders.
~ if card(flood, rated): One is done. Now the disk.
## small > Facts first
Small threats belong into the list as well. Only when they have a number, too, can you say with good reason: this one can wait. Otherwise somebody will bring them up in every meeting.
? The confirmation: Martin gives an estimate for how often. One person at a time.
? "Never ordered": once last year, one hour and 60 pounds.
? The confirmation: 2 and 1. "Never ordered": 3 and 1.
~ if card(post, rated): One is done. Now the customer who has never ordered.
~ if card(deny, rated): One is done. Now the confirmation.
## before > Two numbers
A limit saves you a discussion for each threat. Mary has fixed it before she saw the numbers. That is the right order: whoever chooses the limit afterwards chooses the result.
? `cat ~/notes/limits.txt`. The list is sorted by score.
? Which threats have 10 points or more?
? The refunds and the stolen passwords: **2**.
~ ans 3: The false message has 9 points. It must be answered within three months.
~ ans 1: Is the threat with the stolen passwords rated right? Four times three.
~ prog cat
# Four responses
## refund > Does the measure really work?
Ask of every measure: does the attacker still get what he wants? He knows the address of the page. He controls his own browser. There is only one place that he does not control.
? The response: build something against it.
? Where must the check happen: in the help, in the browser or on the server?
? `Mitigate`, and `The server checks for every request whether this person belongs to the office`.
~ if card(office, resp): The response is right. Now a measure. If the remark is red, the attacker still gets in.
## two > Does the measure really work?
In both cases somebody is not who he says he is. A password alone is no proof any more when it stands in a list. And a message that says "I am Tidepay" is no proof either. Both need something that a stranger cannot make up.
? For the customers: something that they have, and not only something that they know.
? For Tidepay: they sign their messages with a key that only they have.
? Both `Mitigate`: the second factor with the check for stolen passwords, and the check of the signature.
~ if card(stolen, m): The passwords are done. Now the message from Tidepay.
~ if card(fake, m): Tidepay is done. Now the passwords.
## give > Four responses
Martin is right: when the line is full, no setting on the server helps. Somebody who sits in front of the line must do it. This costs money each month, and it moves the work, not the responsibility.
? You give the work to somebody else. Which response is this?
? Who sits in front of our line to the internet?
? `Transfer`, and `The provider filters the traffic before it reaches us, by contract`.
~ if card(flood, m): The measure is right. Who does the work here? Choose the response that says so.
## away > Four responses
The cheapest answer to a threat is often a question: do we need this at all? The mail contains the address, because somebody once found it nice. Nobody has asked for it, and the customer knows where he lives.
? Which response takes away the thing itself?
? Read what Paige says under `What we know`.
? `Eliminate`, and `Leave name and address out of the mail, and send only a link to the order`.
~ if card(post, m): The measure is right. You do not protect the address, you leave it out. Which response is that?
## accept > Four responses
One hour a year is cheaper than any protection. But "we do nothing" must be a decision of somebody who may decide it. Otherwise it looks in a year as if it had been forgotten. The rules of the house say who that is.
? Which threat has the lowest score besides the confirmation, and costs only 60 pounds?
? Threat 7. The rules in `~/notes/limits.txt` name the person.
? Response `Accept`, status `Accepted`, owner `Paige Riley`.
~ if card(deny, resp) && !card(deny, status, accepted): The response says what we want to do. The status says that it is decided. Change it, too.
~ if card(deny, status, accepted) && !card(deny, owner, Paige Riley): Who may accept a threat for the shop? It stands in `~/notes/limits.txt`.
## keep > Does the measure really work?
A thief who has the disk in his hands can take all the time in the world. No sign-in protects it then. So the data itself must be useless for him. The copies must stay: you need them when the server breaks.
? Imagine the disk on the table of the thief. What must he see?
? A camera shows who it was. Does it make the data unreadable?
? `Mitigate`, and `Encrypt the disk`.
~ if card(disk, resp): The response is right. Now a measure that still helps when the disk is gone.
# Prove it
## proof > Did we do a good job?
Two people say "done", and both believe it. The files show what a test and a look at the disk say. For the page, somebody has tried the attack, and has also checked that the office can still work. For the disk, there is only an old picture.
? `cat ~/proof/refund.txt ~/proof/disk.txt`
? 403 means forbidden, 200 means allowed. Which one does the customer get? And does the disk show `crypto_LUKS`?
? Set threat 4 to `Mitigated`. The disk stays `Open`.
~ if card(disk, status, mitigated): Read `~/proof/disk.txt` again. The type is ext4, and an encrypted disk would show crypto_LUKS. Set it back to `Open`.
~ prog cat
## owner > Did we do a good job?
A threat without a name beside it will still be there next year. The owner does not have to do the work himself. He has to know how it stands. One person, never "the team".
? In the field `Show`, choose `Only open ones`.
? Five threats are open. Who would you ask about each of them?
? For example: Nora for the passwords, Jason for Tidepay and the mail, Martin for the flood and the disk.
~ if card(stolen, owner) || card(disk, owner): Some have an owner already. Look through all five open threats.
