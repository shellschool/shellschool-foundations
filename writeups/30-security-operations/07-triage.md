# Eight alerts before coffee

Eight alerts have come in overnight. Most of them are planned work, one is a clumsy rule, and two belong to somebody who is in the network right now. Find him before he is finished.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/07-triage) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The loudest one

### 1. Eight alerts, one of you. Sort them by severity. Which one do you open first?

Severity is only a guess of the rule, but it is a good first order. Later you may change it.

- On the page Alerts there is a menu for the order.
- Choose "Most severe first".

**Answer:** `A-2105`

### 2. Is it as bad as it sounds? Check `~/changes.txt`, look at the events, and close A-2105

A new member in Domain Admins is as if somebody had copied the master key. It is right that this makes noise. Now find out whether it was agreed, and whether the key is back in its box.

- Verdict: "Benign positive".
- Reason, for example: `Planned as HL-219, account was taken out again at 16:58`.

## The quiet one

### 3. Two alerts say "Sign-in from another country". Look at the one of Peter, A-2104. How many times did he say **no** on his telephone before somebody got in?

Same rule, same severity as the alert of Paige. Only the events show the difference. This is why you never close an alert after reading only its title.

- Open A-2104 and press "Look at the events".
- Look at the field `mfa`. Click on it on the left: how often is each value there?

**Answer:** `14`

### 4. To whom does the address `203.0.113.66` belong? Watchroom knows it: click on the address

A person travels, a server does not. If the address belongs to a hosting provider, nobody is sitting there in a hotel room.

- In the alert A-2104, click on `203.0.113.66`.

### 5. This is real. Raise the severity of A-2104 to critical, and make a new case from it

The rule said high. You know more now: it worked, he is inside, and it is not Peter. Correct it, so that everybody sees at once what is important this morning.

- For example `Stranger signed in as Peter after 14 requests`.

### 6. It is quarter past nine, and he is still signed in. Lock the account `peter`

Six hours he has had already. Everything else can wait for two minutes. For an account you may decide alone, and it can be opened again in seconds if you were wrong.

- Target: `peter`.
- Then "Do it now".

### 7. Another alert of this night belongs to the same visitor. Put it into the same case

The alert says only "medium", and there is no name in it, only an address of the VPN. This is how the important half of a story gets lost.

- Open A-2108, "Put into a case...", and choose the same case.

### 8. Write a note into the case with what you know, and give the case to Daniel Price

Daniel has just come in and knows nothing. In two minutes he must know everything that you know, and also what you do not know.

- Note: `14 push requests denied, the 15th approved at 03:12, from 203.0.113.66 (VN). 1.9 GB from files01 until 03:41.
- Account locked.` Then choose Daniel Price as owner.

## The rest

### 9. Now the quiet ones. Close A-2103, Paige

The same rule as with Peter, another country, another story. Compare: one attempt each time, one approval, from a hotel, and the list knows about it.

- "Benign positive", for example `Trade fair in Le Havre, address of a hotel there, approved at once`.

### 10. Close A-2101 (Karen) and A-2102 (sec01)

Two short ones. With some practice, each of them takes a minute. But look at the events every time, also if you think that you know them.

- Both are "Benign positive".
- Karen: `Own laptop, signed in at 07:56`. sec01: `Extra scan, HL-222`.

### 11. Close A-2107, the tool for remote control. Which verdict helps Emma, who writes the rules?

This is the only one of the eight where the rule is wrong. If you close it as benign, it will come back tomorrow, and every day after that.

- "False positive", for example `No tool, the letters nc are in the name of a document`.

### 12. Close A-2106. Did the attack work? Correct the severity first, up or down

The attack is real, and the door held. Look at the status of every request before you say that. In lab 11 you will see one where it did not hold.

- Severity Low, then close it as "True positive", for example `Three attempts, all refused with status 400`.
