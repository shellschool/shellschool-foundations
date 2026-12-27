# From wishes to requirements
## good > A wish is not a requirement
Read the three sentences and ask one question: could two testers come to different results? If yes, it is a wish. The yellow number beside an item says how many remarks the careful reader has.
? Choose `Security requirement` in the field `Show`, to see only these.
? Which one has a number in the sentence, and a test under `Acceptance`?
? `CH-106` says "good", `CH-107` says "safely". **CH-109** says 30 minutes.
~ ans CH-106: "A good encryption": good for whom? A tester cannot try that.
~ ans CH-107: "Should be stored safely": what would the tester look for?
~ ans CH-108: This is an abuse story. Look for the kind `Security requirement`.
## conn > A wish is not a requirement
"Good" changes with the years. A name and a number do not. The usual rule for the web today is TLS 1.2 or newer. Version 1.0 and 1.1 were withdrawn in 2021. Your test can be simple: try an old version, and nothing may answer.
? Open `CH-106`. The remarks below the fields disappear when the sentence is good.
? Replace "a good encryption" by the name of the protocol and the smallest version that is allowed.
? Text: `Every connection must use TLS 1.2 or newer.` Acceptance: `A connection with TLS 1.1 is refused.`
~ if itemLike(req, CH-101, /encrypt/i) && !itemLike(req, CH-101, /tls/i): Which protocol exactly? The s in https stands for it.
## pw > A wish is not a requirement
A password must never be readable, not for a thief and not for you. So the shop keeps a **hash**: a value that can be compared and not turned back. Module 20 shows why it must be a slow one, made for passwords.
? Replace `should` by `must`, and `safely` by the name of a method.
? Methods for passwords are Argon2id, scrypt and bcrypt.
? Text: `The shop must store passwords only as a hash made with Argon2id.` Acceptance: `The column password in the database begins with $argon2id$ in every line.`
~ if itemLike(req, CH-101, /encrypt.*password|password.*encrypt/i): Who can encrypt can also decrypt, and so can a thief who finds the key. For passwords we use a hash.
## limit > Every bad idea gets an answer
The thief has a list from another website, because many people use one password everywhere. He needs thousands of tries. Your sentence takes the tries away. The number is a decision: too small annoys people, too large helps him.
? `New item`, kind `Security requirement`. At the bottom, press on `CH-108` to link it.
? What happens after how many wrong passwords, and for how long?
? Text: `The shop must refuse an account for 15 minutes after 5 wrong passwords.` Acceptance: `Type 5 wrong passwords, then the right one: the sign-in is refused.`
~ if item(req, CH-108): The sentence is clean and linked. Does it say what the shop does after how many tries?
~ if itemLike(req, CH-101, /wrong password|tries|attempts/i): The answer belongs to the abuse story. Link it to `CH-108`.
# Where they come from
## catalogue > You do not have to invent everything
A catalogue contains what others have learned. The level says for whom: level 1 is for every shop. The real catalogue for websites is the OWASP ASVS, with hundreds of lines. This is a small one of the same shape.
? `cat ~/sources/catalogue.csv`. The second column is the level, the third one the area.
? `grep ',1,sign-in,' ~/sources/catalogue.csv`
? C-01, C-02 and C-03 are **3** lines. C-04 is level 2.
~ ans 4: One of the four has level 2. Look at the second column.
~ prog grep
## contract > You do not have to invent everything
Paige signed this contract two years ago, and nobody in the team has read it. What stands in it is a requirement all the same, and it comes with a clock. Paragraph 4.2 will help you in a later task.
? `cat ~/sources/tidepay-contract.txt`
? Look for the paragraph about a lost or stolen key.
? Paragraph 4.3 says within **24** hours.
~ prog cat
# Think like somebody who means harm
## snoop > The story of somebody who means harm
Look at the address `/orders/4711`. It contains a number, and numbers have neighbours. No tool is needed for this idea, only curiosity. This is one of the most frequent holes of the web, and it begins as a missing sentence.
? `New item`, kind `Abuse story`. It needs: As a ..., I want to ... so that ...
? What does a curious customer do with the number in the address?
? `As a curious customer, I want to change the number in the address so that I see the orders of others.` Link it to `CH-102`.
~ if itemLike(abuse, , /order/i) && !item(abuse, CH-102): The story is good, but it is not linked to `CH-102`. Open it, and press on `CH-102` under `Linked to`.
## owner > Every bad idea gets an answer
The number may stay in the address. What is missing is a check. It must happen on the server, for each request, because whatever happens in the browser belongs to the visitor. The requirement is linked to your abuse story, and that one to the user story.
? The shop knows who is signed in, and to whom the order belongs. What must it compare?
? Kind `Security requirement`, linked to the number of **your** abuse story, not to `CH-102`.
? `The server must check for each order that it belongs to the customer who is signed in.` Acceptance: `Sign in as Lily and open an order of Tyler: the page says 404.`
~ if itemLike(req, CH-102, /./): The requirement is linked to the user story. Link it to your abuse story: that is the bad idea which it answers.
## refund > Every bad idea gets an answer
Here nobody has to break in. The person sits in the office and has the form in front of him, and "the money leaves at once". Good rules protect the honest ones, too: whoever cannot do it alone cannot be suspected.
? Who may use this form? What if he types in an order of a friend, or a very large amount?
? Abuse story, linked to `CH-104`: `As a member of the office, I want to send money to my own card so that I earn more.`
? Requirement, linked to it: `The shop must send money back only to the card with which the order was paid.` Acceptance: `The form has no field for a card number.`
~ if item(abuse, CH-104) && !chainLike(CH-104, /./): The abuse story stands. Now write the requirement and link it to the number of that story.
~ if chainLike(CH-104, /./): Your chain is complete, but does the sentence stop the money? Think of a second person, an amount, the original card, or a log.
## photo > The story of somebody who means harm
Somebody in the office opens every file that a stranger sends. The word "photo" stands only in the story, not in the code. Decide what is allowed, not what is forbidden: the list of allowed things is short, and the other one never ends.
? What else can a file be, if nobody checks it? And how large?
? Abuse story, linked to `CH-105`: `As a stranger, I want to upload a program instead of a photo so that somebody in the office starts it.`
? Requirement, linked to it: `The shop must refuse every file that is not a JPEG or PNG of at most 5 MB.` Acceptance: `Upload a text file with the name photo.png: it is refused.`
~ if item(abuse, CH-105) && !chainLike(CH-105, /./): The abuse story stands. The requirement must be linked to it, not to `CH-105`.
# Nothing forgotten
## trace > Every bad idea gets an answer
Now read the chain in the other direction. A story to which no abuse story is linked is one that nobody has looked at with bad eyes. This one can wait until lab 7, but now everybody can see the gap.
? `cat ~/backlog.csv`. The second column is the kind, the fourth one the links.
? `grep ,abuse, ~/backlog.csv` shows which stories have one. Which of CH-101 to CH-105 is missing?
? **CH-103**, Pay by card.
~ ans CH-101: The thief with the million passwords belongs to it: `CH-108`.
~ prog grep
## sprint > Into the sprint, together
Four items would fit into this sprint, and the team begins with one story. It is finished only when its requirement is fulfilled as well. So both go in together.
? Open the story `CH-102` and press `Put into the sprint`.
? Then open the requirement that answers your abuse story about the orders, and do the same.
? In the field `Show`, the entry `This sprint` shows whether both are there.
~ if insprint(CH-102): The story is in. Without its requirement, it goes live without the check. Put that one in as well.
