# Requirements and abuse stories

"The shop must be secure" is a wish that nobody can test. Learn to think like somebody who means harm, and turn each bad idea into one sentence that a tester can check.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/02-security-requirements) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From wishes to requirements

### 1. There are three security requirements in the **Backlog**. Only one of them can be tested as it stands. Which?

Read the three sentences and ask one question: could two testers come to different results? If yes, it is a wish. The yellow number beside an item says how many remarks the careful reader has.

- Choose `Security requirement` in the field `Show`, to see only these.
- Which one has a number in the sentence, and a test under `Acceptance`?

**Answer:** `CH-109`

### 2. Rewrite `CH-106`. Say exactly which encryption every connection needs, and how somebody can test it

"Good" changes with the years. A name and a number do not. The usual rule for the web today is TLS 1.2 or newer. Version 1.0 and 1.1 were withdrawn in 2021. Your test can be simple: try an old version, and nothing may answer.

- Text: `Every connection must use TLS 1.2 or newer.` Acceptance: `A connection with TLS 1.1 is refused.`

### 3. Rewrite `CH-107`: how must the passwords be stored?

A password must never be readable, not for a thief and not for you. So the shop keeps a **hash**: a value that can be compared and not turned back. Module 20 shows why it must be a slow one, made for passwords.

- Text: `The shop must store passwords only as a hash made with Argon2id.` Acceptance: `The column password in the database begins with $argon2id$ in every line.`

### 4. `CH-108` is a story of a thief. Answer it with a new security requirement, linked to `CH-108`, with a number in it

The thief has a list from another website, because many people use one password everywhere. He needs thousands of tries. Your sentence takes the tries away. The number is a decision: too small annoys people, too large helps him.

- Text: `The shop must refuse an account for 15 minutes after 5 wrong passwords.` Acceptance: `Type 5 wrong passwords, then the right one: the sign-in is refused.`

## Where they come from

### 5. Nobody has to invent everything. `~/sources/catalogue.csv` is a catalogue. How many requirements of level 1 are there about signing in?

A catalogue contains what others have learned. The level says for whom: level 1 is for every shop. The real catalogue for websites is the OWASP ASVS, with hundreds of lines. This is a small one of the same shape.

- `cat ~/sources/catalogue.csv`. The second column is the level, the third one the area.
- `grep ',1,sign-in,' ~/sources/catalogue.csv`

**Answer:** `3`

### 6. Requirements also stand in contracts. How fast must the shop tell Tidepay when a live key is stolen?

Paige signed this contract two years ago, and nobody in the team has read it. What stands in it is a requirement all the same, and it comes with a clock. Paragraph 4.2 will help you in a later task.

- `cat ~/sources/tidepay-contract.txt`
- Look for the paragraph about a lost or stolen key.

**Answer:** `24`

## Think like somebody who means harm

### 7. Your turn. Read the story `CH-102`, look at the address in its acceptance, and write the **abuse story** of a curious customer. Link it to `CH-102`

Look at the address `/orders/4711`. It contains a number, and numbers have neighbours. No tool is needed for this idea, only curiosity. This is one of the most frequent holes of the web, and it begins as a missing sentence.

- `As a curious customer, I want to change the number in the address so that I see the orders of others.` Link it to `CH-102`.

### 8. Answer your abuse story with a requirement, linked to it: who may see an order?

The number may stay in the address. What is missing is a check. It must happen on the server, for each request, because whatever happens in the browser belongs to the visitor. The requirement is linked to your abuse story, and that one to the user story.

- `The server must check for each order that it belongs to the customer who is signed in.` Acceptance: `Sign in as Lily and open an order of Tyler: the page says 404.`

### 9. `CH-104` gives money away. Who could abuse this, perhaps from inside? Write an abuse story and a requirement that stops it

Here nobody has to break in. The person sits in the office and has the form in front of him, and "the money leaves at once". Good rules protect the honest ones, too: whoever cannot do it alone cannot be suspected.

- Requirement, linked to it: `The shop must send money back only to the card with which the order was paid.` Acceptance: `The form has no field for a card number.`

### 10. `CH-105` takes files from strangers. Again: one abuse story, one requirement

Somebody in the office opens every file that a stranger sends. The word "photo" stands only in the story, not in the code. Decide what is allowed, not what is forbidden: the list of allowed things is short, and the other one never ends.

- Requirement, linked to it: `The shop must refuse every file that is not a JPEG or PNG of at most 5 MB.` Acceptance: `Upload a text file with the name photo.png: it is refused.`

## Nothing forgotten

### 11. `~/backlog.csv` is a copy of the list. Which story has no abuse story yet?

Now read the chain in the other direction. A story to which no abuse story is linked is one that nobody has looked at with bad eyes. This one can wait until lab 7, but now everybody can see the gap.

- `cat ~/backlog.csv`. The second column is the kind, the fourth one the links.
- `grep ,abuse, ~/backlog.csv` shows which stories have one. Which of CH-101 to CH-105 is missing?

**Answer:** `CH-103`

### 12. The next sprint begins. Take **See an order** into it, together with the security requirement that belongs to it

Four items would fit into this sprint, and the team begins with one story. It is finished only when its requirement is fulfilled as well. So both go in together.

- In the field `Show`, the entry `This sprint` shows whether both are there.
