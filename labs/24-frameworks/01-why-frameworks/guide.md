# Three letters
## mails > Six frameworks, six questions
Three people ask how safe Harbourline is, and each of them means something else. Do not think about solutions yet. While you read, look for the one sentence in bold: what does this person really want to know?
? The Mailbox is open already. Three letters came before nine o'clock.
? Open all three: `Harbour Mutual`, `Northgate Foods` and `Harbour association`.
~ if mail.insurer.read && mail.customer.read: One is missing: the letter of the harbour association.
~ if mail.insurer.read: Good. Now the other two letters.
## letters > Six frameworks, six questions
One wants to see the whole company, one asks about ways of attack, and one looks for a good order of work. These are three different questions, so they need three different frameworks. The table in the lesson helps.
? Open the window `Letters and promises`. The first three entries are the letters.
? The insurer wants today and in a year, for the management. Northgate wants "the usual numbers". The association asks for first, second and third.
? Insurer: the profile of the NIST CSF. Customer: ATT&CK techniques that we can notice. Association: CIS Controls, first group.
~ if case.insurer == ok && case.customer == ok: Two are right. What helps small companies that want to begin?
~ if case.customer == ok: Right for Northgate. The insurer does not want to read technical numbers.
# Four reports, one trick
## word > The same story in four versions
Here you see why common names were invented. You want to know how often phishing happened, so you search for the word. It is a natural first idea, and it gives a wrong picture.
? `grep` with `-i` ignores big and small letters, and with `-l` it shows only the names of the files.
? `grep -il phishing ~/reports/*.txt`
? Only seaham.txt has the word. The answer is **1**.
~ ans 4: Four is the number of reports. Search for the word in them.
~ ans 0: Use `-i`, so that Phishing and phishing are both found.
~ prog grep
## mail > The same story in four versions
Now use your head instead of a search. Read the first sentence of each report, and ask: did it begin with a mail that had a file? Watch out for jargon. A *maldoc* is a malicious document, and *SMTP* is the protocol for mail.
? `cat ~/reports/*.txt` shows all four.
? Seaham: phishing. Tidewell: an infected attachment. Calder: maldoc via SMTP. And Moorfield?
? Moorfield began with a stolen password. So the answer is **3**.
~ ans 4: Read the first sentence of Moorfield again. There was no mail.
~ ans 2: One report hides it behind jargon: "maldoc via SMTP".
~ ans 1: This is what the search for the word said. Read what happened.
## number > The same story in four versions
Two of the writers added a number in brackets. For these two it does not matter which words they chose. This is the whole idea: agree on the number, then write in your own way.
? The same command as before, with the number instead of the word.
? `grep -l T1566.001 ~/reports/*.txt`
? seaham.txt and calder.txt: **2**.
~ ans 3: Three began with a mail, but one of the writers did not use numbers.
~ prog grep
## both > The same story in four versions
Seaham was tricked by a mail, Moorfield lost a password. The beginnings are different, but the two reports have one number in common. Find it, and you know what both of them suffered at the end.
? Show only the numbers of a file: `grep -oE 'T[0-9]{4}(\.[0-9]{3})?' ~/reports/seaham.txt`
? Do it for `moorfield.txt` as well, and compare the two lists.
? Both have **T1486**. In the library it is called Data Encrypted for Impact: ransomware.
~ ans T1566.001: This one is in Seaham and Calder. We look for Seaham and Moorfield.
~ prog grep
## tidewell > The same story in four versions
The report of Tidewell is well written, but nobody will ever find it with a search. Help them: which number belongs to the first sentence? This is called **mapping**, and you will do a lot of it in lab 4.
? Two other reports began in the same way. Which number did they write?
? In the Technique Library, search for `attachment`.
? It is **T1566.001**, Spearphishing Attachment. T1204.002, Malicious File, is right as well: it stands for the moment in which the clerk opens it.
~ ans T1566: The right family. The sentence says that there was an attachment, so you can be more exact.
~ ans T1566.002: This is phishing with a link. Here it was a file.
~ ans T1059.001: This is PowerShell. It belongs to the second sentence, perhaps.
# Which one for what
## boards > Six frameworks, six questions
Eight questions as they come up in a normal week. Take a card, then choose the column, or drag it there. Read the small text on the card. If a card is wrong, the line in the middle tells you what to think about.
? Is the question about an attacker, about a defence, about the company, or about people?
? ATT&CK gets two cards, the NIST CSF gets two cards, and all others get one.
? "How far": kill chain. "How exactly" and "Which tricks": ATT&CK. "What can we set against": D3FEND. "Forgotten a whole area" and "explain to the management": NIST CSF. "Monday": CIS Controls. "New colleague": NICE.
~ if lane.which.n >= 6: Nearly. Look at the cards with a red border.
~ if lane.which.n >= 3: Good start. For each card ask: attacker, defence, company or people?
## kinds > Describe, aim, do, must
The second board is about the texts themselves. This matters in practice: somebody who treats a description like a duty wastes a lot of work, and somebody who treats a duty like a recommendation gets into trouble.
? Choose the tab `What kind of text is it?` at the top of the Sorting Board.
? Read the quotes on the cards. Who acts in them, and is there a choice?
? ATT&CK and kill chain: Describes. NIST CSF: Sets goals. CIS Controls: Says what to do. GDPR and the contract: You must.
~ if lane.kind.csf == todo: The sentence about backups says what should be true. Does it say how, and how often?
~ if lane.kind.n >= 4: Nearly. Look at the red cards.
# Read it critically
## version > What no framework can do
A map from last year shows old roads. ATT&CK gets a new version about every half year. Numbers are added, move, or are replaced. So a serious report always says which version it used. Look up which one you have here.
? Open the `Technique Library`. At the top there are five pages.
? The page `About` has the version and all the counts.
? It is version **20.2**.
~ ans 20: This is the large version. Write the number after the point as well.
~ ans 15: This is the number of tactics.
## promises > What no framework can do
Frameworks are free, so other people like to earn money with their names. Three sentences from advertisements and letters. Each one sounds good, and each one has a hole. Whoever can find it is worth a lot to a company.
? They are in `Letters and promises`, below the letters.
? Remember: ATT&CK describes attackers. One green field can mean one rule or a hundred. And no list stops anybody.
? Promise 1: ATT&CK gives no certificate. Promise 2: ask how a green field was tested. Promise 3: a framework helps to think of everything, it does not stop anybody.
~ if case.cert == ok && case.full == ok: The last one: look at the word "therefore".
~ if case.cert == ok: Right. Now the two other promises.
## mary > Six frameworks, six questions
Mary has understood the letters, and now she wants to buy a framework, best the largest one. It is a normal reaction of somebody who has to decide. Give her an answer with which she can work.
? Her mail came after you had answered the letters. Press `Reply`.
? The size of a framework is no quality. What did you do yourself, before you chose one?
? Choose `First the question, then the framework`.
~ if mail.mary.reply == big: The most entries are not the best answer. Read what Mary wrote back, and choose again.
~ if mail.mary.reply == none: And what shall she write to the insurer? Choose again.
