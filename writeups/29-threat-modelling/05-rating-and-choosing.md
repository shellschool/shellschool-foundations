# Rate, choose and prove

Seven threats, two developers and a release in two weeks. Give every threat two numbers, choose one of four answers for each, and close only what is proved.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/05-rating-and-choosing) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Two numbers for each

### 1. Open threat 4, the customer with the refunds. Read `What we know`, and rate likelihood and impact

Do not trust your feeling, and do not trust the name of the threat. Under `What we know` stand facts from the people who have the work. Each number follows from one of them. If a number does not fit, the window tells you why.

- Likelihood `5: Every week`, impact `3: A bad month`.

### 2. Rate the two threats of type **Spoofing**: the stolen passwords and the false message of Tidepay

Both have the same letter and very different facts. In one case, your own log knows how often. In the other one, a supplier tells you what it sees in thousands of shops. Both are better than a feeling.

- Stolen passwords: 4 and 3.
- The message in the name of Tidepay: 3 and 3.

### 3. Rate the disk that is carried away, and the 10,000 orders a minute

One is rare and terrible, the other one comes every year and is over in the evening. This is where feeling and numbers disagree most. Nobody forgets a burglary, and nobody talks about four lost hours.

- The disk: 2 and 4.
- The flood: 3 and 2.

### 4. Rate the last two: the confirmation, and the customer who has never ordered

Small threats belong into the list as well. Only when they have a number, too, can you say with good reason: this one can wait. Otherwise somebody will bring them up in every meeting.

- The confirmation: 2 and 1. "Never ordered": 3 and 1.

### 5. Read the rules of the house in `~/notes/limits.txt`. How many of the threats must be answered before the next release?

A limit saves you a discussion for each threat. Mary has fixed it before she saw the numbers. That is the right order: whoever chooses the limit afterwards chooses the result.

- `cat ~/notes/limits.txt`. The list is sorted by score.
- Which threats have 10 points or more?

**Answer:** `2`

## Four responses

### 6. Begin at the top. Choose the response and a measure for the refunds that really stops it

Ask of every measure: does the attacker still get what he wants? He knows the address of the page. He controls his own browser. There is only one place that he does not control.

- `Mitigate`, and `The server checks for every request whether this person belongs to the office`.

### 7. The same for the two threats of type Spoofing

In both cases somebody is not who he says he is. A password alone is no proof any more when it stands in a list. And a message that says "I am Tidepay" is no proof either. Both need something that a stranger cannot make up.

- Both `Mitigate`: the second factor with the check for stolen passwords, and the check of the signature.

### 8. Martin cannot stop the flood of orders himself. Which response fits, and which measure?

Martin is right: when the line is full, no setting on the server helps. Somebody who sits in front of the line must do it. This costs money each month, and it moves the work, not the responsibility.

- `Transfer`, and `The provider filters the traffic before it reaches us, by contract`.

### 9. What we do not send cannot be read by anybody. Choose the response and the measure for the confirmation

The cheapest answer to a threat is often a question: do we need this at all? The mail contains the address, because somebody once found it nice. Nobody has asked for it, and the customer knows where he lives.

- `Eliminate`, and `Leave name and address out of the mail, and send only a link to the order`.

### 10. One threat is so small that the answer costs more than the damage. Accept it: response, status, and the owner who may decide this

One hour a year is cheaper than any protection. But "we do nothing" must be a decision of somebody who may decide it. Otherwise it looks in a year as if it had been forgotten. The rules of the house say who that is.

- Response `Accept`, status `Accepted`, owner `Paige Riley`.

### 11. Choose response and measure for the disk

A thief who has the disk in his hands can take all the time in the world. No sign-in protects it then. So the data itself must be useless for him. The copies must stay: you need them when the server breaks.

- `Mitigate`, and `Encrypt the disk`.

## Prove it

### 12. Nora and Martin both say: done. Read the two files in `~/proof`. Set the status `Mitigated` only for the threat that is proved, and leave the other one open

Two people say "done", and both believe it. The files show what a test and a look at the disk say. For the page, somebody has tried the attack, and has also checked that the office can still work. For the disk, there is only an old picture.

- Set threat 4 to `Mitigated`.
- The disk stays `Open`.

### 13. Every threat that is still open needs a name beside it. Give each of them an owner

A threat without a name beside it will still be there next year. The owner does not have to do the work himself. He has to know how it stands. One person, never "the team".

- For example: Nora for the passwords, Jason for Tidepay and the mail, Martin for the flood and the disk.
