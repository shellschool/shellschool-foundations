# One mail
## link > Take it apart
The mail is well made: the right name, a real problem, a little hurry. Only the address behind the link gives it away. You need this address, because all further searches begin with it.
? Open the mail "Your mailbox is almost full" in the Mailbox. Do not click on the link.
? Hover over the link and look at the bottom line, press "View source", or type `grep href ~/mail/sample.eml`.
? It leads to **mail.harbourline-support.example**.
~ ans mail.harbourline.lab: That is the text of the link, only paint. Where does it really lead?
~ if link:https://mail.harbourline-support.example/login: You have opened the page. Here it is harmless. In real life the attacker would know now that somebody is looking.
## got > The four questions
One report, nine mailboxes. Eight people have said nothing. That is normal, and it is why you always ask this question.
? You need the log of the mail gateway, time range Today.
? `index=mail sender=*harbourline-support.example`. Then look at the field `action`.
? Eleven were sent, two held back, **9** delivered.
~ ans 11: Two of them were stopped by the gateway. Look at the field `action`.
~ ans 1: Is the time range "Today"? And put a star in front of the domain.
## twin > From one trace to the next
The attacker changes his clothes, but not his car. A new domain costs little and is quick to get, a server is more work. So the address tells you more than the name.
? Search for the address itself instead of the domain.
? `index=mail src=203.0.113.201`, and look at the field `sender`.
? At 08:20, four mails came from **harbourline-help.example**.
~ ans harbourline-support.example: That is the one that you know already. Is there a second value in the field `sender`?
# Four people
## click > The four questions
Now it becomes smaller and more serious. The proxy knows every page that somebody opened, with name and time.
? `sourcetype=proxy:web`, and the field `domain`. A star helps to find both pages.
? `sourcetype=proxy:web domain=mail.harbourline-*.example`, Today. How many values has `user`?
? Paige, Simon, Nancy and Jason: **4**.
~ ans 3: These are the ones of the first wave. Did you also search for the second domain?
~ ans 6: That is the number of requests. The task asks for people.
## typed > The four questions
Paige and Jason looked, and closed the page. Two others filled in the form. From this minute on, their passwords belong to somebody else.
? Sending a form has another method than opening a page.
? Add `method=POST` to your search.
? **simon, nancy**
~ ans paige, jason: These two only opened it, with GET. Look for POST.
~ ans simon: He is one of them. There is a second one.
~ ans nancy: She is one of them. There is a second one.
## used > The four questions
Nine minutes after Simon had typed his password, somebody used it. Attackers do not wait, because they know that somebody like Karen may report it.
? The address is the same one as before. Another log: the VPN.
? `index=vpn src=203.0.113.201`, Today. There are two lines: one failure, one success.
? He got in at **08:19**, as simon.
~ ans 08:22: That is Nancy. Her telephone said no. Well done, Nancy.
~ ans 08:10: That is when Simon typed his password. When was it used?
## abuse > What they do with a mailbox
This is what it was all about. Not Simon, not his mails, but five partners who trust him, and a bank account.
? Look at everything that Simon sent after 08:19.
? `index=mail sender=simon.hale@harbourline.lab`, Today. Look at the subject.
? **5** mails between 08:41 and 08:43: "New bank account of Harbourline".
~ ans 6: Count only those with the bank account in the subject.
# Stop it
## case > From one trace to the next
You have collected several traces by now. In a case they are safe, others can use them, and Watchroom shows you to whom they belong.
? Page Cases, "New case...", a title and a severity.
? Below "Indicators and people" there is a field. Add `harbourline-support.example`, `harbourline-help.example` and `203.0.113.201`, one after the other.
? You may also paste the safe form, `harbourline-support[.]example`.
~ if case.n > 0: The case is there. Add the two domains and the address as indicators.
## stop > The right order
First the accounts. As long as he has them, he can come back from any address in the world, and send the next five mails.
? In a case or an alert there is the button "Respond...".
? Choose "Lock an account, close its sessions", or "New password and new second factor". Target: `simon`.
? The same again for `nancy`.
~ if off.simon || reset.simon: Simon is safe. Nancy refused on her telephone, but he still has her password.
~ if off.nancy || reset.nancy: Nancy is safe. And Simon? He is the one who is being used right now.
## block > The right order
Seven others still have the mail in their mailbox, and not everybody reads warnings. If the page cannot be reached, nothing can be typed.
? "Respond...", "Block an address or a domain".
? Both pages lie on the same server. So one address is enough: `203.0.113.201`.
? Block `203.0.113.201`, or both domains.
~ if blocked.harbourline-support.example: One of two. Block the second domain as well, or the address.
## purge > The right order
A mail that is no longer there cannot be opened on Friday evening. Do not forget the second wave.
? "Respond...", "Take mails from a sender out of all mailboxes".
? A whole domain works as target: `harbourline-support.example`.
? Then again with `harbourline-help.example`.
~ if purged.harbourline-support.example: The first wave is gone. Now the second domain.
~ if purged.harbourline-help.example: The second wave is gone. Now the first domain.
# People
## first > The right order
Inside the house it is quiet again. Outside, five people have a mail from a man they trust, and one of them is about to pay. Think of those who do not know it yet.
? Martin's mail appears as soon as both accounts are closed.
? Who can lose money in the next hour?
? "Call the five partners, before they pay to a false account".
~ if mail.martin.reply == all: That tells everybody who clicked, and it does not help the partners. Answer again.
~ if mail.martin.reply == wait: On Friday the money is gone. Answer again.
## thanks > The person who reported
Without her mail you would have heard of it when the first partner missed his money. Two sentences now decide whether she writes again.
? Open Karen's mail and press Reply.
? What would you like to read, if you were not sure whether you were bothering somebody?
? "Thank her, and say what follows".
~ if mail.karen.reply == none: Correct, but cold. Answer once more.
~ if mail.karen.reply == harsh: She was the only one of nine who wrote at all. Answer once more.
