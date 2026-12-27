# Rate, choose and prove

## What you'll learn
- How to give a threat two numbers that others can follow
- The four responses to a threat
- How to tell a good measure from a pretty one
- When a threat is really closed

## Two numbers
Seven threats, two developers, two weeks. Somebody must decide what comes first. The usual way: two numbers from 1 to 5, multiplied.

**Likelihood:** how often will this happen?

| | |
|---|---|
| 1 | Once in many years |
| 2 | Once in some years |
| 3 | Every year |
| 4 | Every month |
| 5 | Every week |

**Impact:** how bad is it when it happens?

| | |
|---|---|
| 1 | A bad hour |
| 2 | A bad day |
| 3 | A bad month |
| 4 | It threatens the company |
| 5 | People are hurt, or the company ends |

Score 1 to 4 is low, 5 to 9 medium, 10 to 16 high, and 20 to 25 critical. You know this from the risk register of module 19. The difference: a register is about the whole company and is kept by one office. Here, a team rates the threats of **one system**, so that it knows what to build next.

### Facts first
A number without a reason is an opinion. Look for facts before you choose:

- **How often?** The log, the incidents of the last years, a report about your trade. How easy is it, and who would like to do it?
- **How bad?** Ask the people who would have the work. How many customers? How many hours? What would the newspaper write?

And write the facts beside the number. In half a year, somebody will ask why you chose a 3.

### The limits of numbers
Two times three is not twice as bad as one times three. The numbers only put things in order. If two people rate the same threat very differently, do not take the average. Ask both for their facts.

There are other ways. The **OWASP Risk Rating Methodology** asks sixteen small questions. **DREAD** was used at Microsoft with five letters, and was given up, because everybody gave different points. **CVSS**, from module 23, rates holes that exist already, in products of others. For a design on paper it is too fine.

## Four responses
For each threat there are four possible responses:

| Response | It means | Example |
|---|---|---|
| **Eliminate** | Take away the thing that makes it possible | Do not send the address at all |
| **Mitigate** | Build something against it, so that it is rarer or less bad | Check on the server who may do this |
| **Transfer** | Somebody else does the work or pays the damage | A provider filters the traffic. An insurance |
| **Accept** | Live with it, on purpose | One hour of work a year |

Ask in this order. Can we leave it out? That is the best and the cheapest answer, and hardly anybody thinks of it. Only then: what can we build?

**Transfer** moves work and money, never the responsibility. If your provider sleeps, your customers still call you.

**Accept** needs three things: a person who **may** decide it, a reason, and a date for looking again. In this company, only the product owner may do it. A developer who says "that never happens" has accepted nothing. He has forgotten something.

## Does the measure really work?
Many measures feel good and change nothing. Ask of each one: **does the attacker still get what he wants?**

| Sounds good | But |
|---|---|
| We remove the link to the page | The page is still there |
| The browser hides the button | The browser belongs to the visitor |
| We write it into the terms | The attacker does not read them |
| We tell the people to be careful | They already are, until one bad day |
| We put up a camera | It tells you who it was. That can help, but it stops nobody |

What works usually has this shape: **the server** checks, for **every** request, something that the attacker **cannot make up**. Or the thing that he wants is not there, or cannot be read.

Some standard answers for the six letters:

| Letter | What helps |
|---|---|
| S | Good sign-in, second factor, signatures under messages |
| T | Checks on the server, signatures, encryption on the way |
| R | Logs that nobody can change, receipts |
| I | Encryption, fewer data, checks who may read |
| D | Limits, reserve, filters at the provider |
| E | Checks of the rights for each request, small rights |

## Did we do a good job?
This is the fourth question of threat modelling, and the one that is skipped most often. A measure can be planned, built, installed, switched on and working. These are five different things.

So a threat is closed when somebody has **shown** it:

- **Try the attack yourself**, on your own test system. As a customer, open the page for refunds. The answer must be `403`. And then as a member of the office: `200`. Otherwise you have stopped the work, too.
- **Look at the thing itself.** `lsblk` shows whether a disk is encrypted.
- Best of all: make a **test** from it that runs with each new version. Lab 10 shows how.

Keep the proof beside the threat. And give every open threat an **owner**, one person and not a team. What belongs to everybody is done by nobody.

After the measure, rate again if you like: what is left is called the **residual risk**. It is rarely zero.

## Walkthrough
1. Threat 4: likelihood 5, impact 3. Score 15.
2. Stolen passwords: 4 and 3. False message: 3 and 3.
3. The disk: 2 and 4. The flood: 3 and 2.
4. The confirmation: 2 and 1. "Never ordered": 3 and 1.
5. Only the refunds (15) and the stolen passwords (12) have 10 or more: **2**.
6. Mitigate: the server checks for every request.
7. Mitigate both: second factor and no stolen passwords, and the signature of Tidepay.
8. Transfer: the provider filters.
9. Eliminate: no name and no address in the mail.
10. Response `Accept`, status `Accepted`, owner `Paige Riley`.
11. Mitigate: encrypt the disk.
12. `refund.txt` shows 403 for customers and 200 for the office: `Mitigated`. `disk.txt` shows `ext4` without encryption: it stays `Open`.
13. Choose an owner for each of the five open ones.

## Further reading
- [OWASP Risk Rating Methodology](https://owasp.org/www-community/OWASP_Risk_Rating_Methodology)
- [OWASP Cheat Sheet: Threat Modeling, responses](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)
- [NIST SP 800-30, Guide for Conducting Risk Assessments](https://csrc.nist.gov/pubs/sp/800/30/r1/final)
