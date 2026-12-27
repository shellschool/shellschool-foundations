# Karen reports a mail

One person has reported a strange mail. Find out who else got it, who clicked, who typed a password, and what the stranger has done with it since. Then clean up, and call the right people.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/08-phishing-report) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One mail

### 1. Look at the mail that Karen has reported. The text of the link says `mail.harbourline.lab`. To which computer does it really lead?

The mail is well made: the right name, a real problem, a little hurry. Only the address behind the link gives it away. You need this address, because all further searches begin with it.

- Open the mail "Your mailbox is almost full" in the Mailbox. Do not click on the link.
- Hover over the link and look at the bottom line, press "View source", or type `grep href ~/mail/sample.eml`.

**Answer:** `mail.harbourline-support.example`

### 2. Karen is never the only one. Into how many mailboxes was a mail from this sender **delivered** today?

One report, nine mailboxes. Eight people have said nothing. That is normal, and it is why you always ask this question.

- You need the log of the mail gateway, time range Today.
- `index=mail sender=*harbourline-support.example`. Then look at the field `action`.

**Answer:** `9`

### 3. The mails came from the address `203.0.113.201`. The same address sent more mails this morning, from another domain. Which one?

The attacker changes his clothes, but not his car. A new domain costs little and is quick to get, a server is more work. So the address tells you more than the name.

- Search for the address itself instead of the domain.
- `index=mail src=203.0.113.201`, and look at the field `sender`.

**Answer:** `harbourline-help.example`

## Four people

### 4. Now the web proxy. How many people have opened one of the two pages?

Now it becomes smaller and more serious. The proxy knows every page that somebody opened, with name and time.

- `sourcetype=proxy:web`, and the field `domain`. A star helps to find both pages.
- `sourcetype=proxy:web domain=mail.harbourline-*.example`, Today. How many values has `user`?

**Answer:** `4`

### 5. Opening is not the worst. Two of them have also sent something **to** the page. Who?

Paige and Jason looked, and closed the page. Two others filled in the form. From this minute on, their passwords belong to somebody else.

- Sending a form has another method than opening a page.
- Add `method=POST` to your search.

**Answer:** `simon, nancy`

### 6. The stranger has tried both passwords at the VPN. One telephone said no, one said yes. At what time did he get in?

Nine minutes after Simon had typed his password, somebody used it. Attackers do not wait, because they know that somebody like Karen may report it.

- The address is the same one as before. Another log: the VPN.
- `index=vpn src=203.0.113.201`, Today. There are two lines: one failure, one success.

**Answer:** `08:19`

### 7. What did he do with Simon's mailbox? How many mails about a **new bank account** went out to partners?

This is what it was all about. Not Simon, not his mails, but five partners who trust him, and a bank account.

- Look at everything that Simon sent after 08:19.
- `index=mail sender=simon.hale@harbourline.lab`, Today. Look at the subject.

**Answer:** `5`

## Stop it

### 8. Make a case, so that nothing gets lost. Add at least these indicators: both domains and the address

You have collected several traces by now. In a case they are safe, others can use them, and Watchroom shows you to whom they belong.

- You may also paste the safe form, `harbourline-support[.]example`.

### 9. Throw him out. Simon **and** Nancy: their passwords are known to him

First the accounts. As long as he has them, he can come back from any address in the world, and send the next five mails.

- The same again for `nancy`.

### 10. Close the door: block the address of the false pages, so that nobody else can type anything there

Seven others still have the mail in their mailbox, and not everybody reads warnings. If the page cannot be reached, nothing can be typed.

- Block `203.0.113.201`, or both domains.

### 11. The mails are still in the mailboxes. Take the mails of **both** senders out

A mail that is no longer there cannot be opened on Friday evening. Do not forget the second wave.

- Then again with `harbourline-help.example`.

## People

### 12. Martin asks what must happen first now. Answer him in the **Mailbox**

Inside the house it is quiet again. Outside, five people have a mail from a man they trust, and one of them is about to pay. Think of those who do not know it yet.

- "Call the five partners, before they pay to a false account".

### 13. And Karen? She is still waiting for an answer

Without her mail you would have heard of it when the first partner missed his money. Two sentences now decide whether she writes again.

- "Thank her, and say what follows".
