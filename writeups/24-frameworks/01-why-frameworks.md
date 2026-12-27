# One language for security

Four companies tell the same story, and every time it sounds different. Find out what common names are good for, which framework answers which question, and what none of them can promise.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/01-why-frameworks) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Three letters

### 1. Read the three letters in the **Mailbox**: the insurer, the customer and the harbour association

Three people ask how safe Harbourline is, and each of them means something else. Do not think about solutions yet. While you read, look for the one sentence in bold: what does this person really want to know?

- Open all three: `Harbour Mutual`, `Northgate Foods` and `Harbour association`.

### 2. What do they want? Answer the three letters in **Letters and promises**

One wants to see the whole company, one asks about ways of attack, and one looks for a good order of work. These are three different questions, so they need three different frameworks. The table in the lesson helps.

- Insurer: the profile of the NIST CSF.
- Customer: ATT&CK techniques that we can notice.
- Association: CIS Controls, first group.

## Four reports, one trick

### 3. The harbour association has collected four reports. In how many of them does the word *phishing* stand?

Here you see why common names were invented. You want to know how often phishing happened, so you search for the word. It is a natural first idea, and it gives a wrong picture.

- `grep` with `-i` ignores big and small letters, and with `-l` it shows only the names of the files.
- `grep -il phishing ~/reports/*.txt`

**Answer:** `1`

### 4. Read all four. In how many cases did the attack really begin with a mail and its attachment?

Now use your head instead of a search. Read the first sentence of each report, and ask: did it begin with a mail that had a file? Watch out for jargon. A *maldoc* is a malicious document, and *SMTP* is the protocol for mail.

- `cat ~/reports/*.txt` shows all four.
- Seaham: phishing. Tidewell: an infected attachment. Calder: maldoc via SMTP. And Moorfield?

**Answer:** `3`

### 5. Now search for a number instead of a word: how many reports have `T1566.001`?

Two of the writers added a number in brackets. For these two it does not matter which words they chose. This is the whole idea: agree on the number, then write in your own way.

- The same command as before, with the number instead of the word.
- `grep -l T1566.001 ~/reports/*.txt`

**Answer:** `2`

### 6. Which number stands in the report of Seaham and also in the report of Moorfield?

Seaham was tricked by a mail, Moorfield lost a password. The beginnings are different, but the two reports have one number in common. Find it, and you know what both of them suffered at the end.

- Show only the numbers of a file: `grep -oE 'T[0-9]{4}(\.[0-9]{3})?' ~/reports/seaham.txt`
- Do it for `moorfield.txt` as well, and compare the two lists.

**Answer:** `T1486`

### 7. Tidewell used no numbers. Which one belongs to its first sentence, *a clerk opened an infected attachment of an e-mail*?

The report of Tidewell is well written, but nobody will ever find it with a search. Help them: which number belongs to the first sentence? This is called **mapping**, and you will do a lot of it in lab 4.

- Two other reports began in the same way. Which number did they write?
- In the Technique Library, search for `attachment`.

**Answer:** `T1566.001`

## Which one for what

### 8. Which framework answers which question? Sort the first board in the **Sorting Board**

Eight questions as they come up in a normal week. Take a card, then choose the column, or drag it there. Read the small text on the card. If a card is wrong, the line in the middle tells you what to think about.

- "How far": kill chain. "How exactly" and "Which tricks": ATT&CK. "What can we set against": D3FEND. "Forgotten a whole area" and "explain to the management": NIST CSF. "Monday": CIS Controls. "New colleague": NICE.

### 9. And what kind of text is it? Sort the second board

The second board is about the texts themselves. This matters in practice: somebody who treats a description like a duty wastes a lot of work, and somebody who treats a duty like a recommendation gets into trouble.

- ATT&CK and kill chain: Describes.
- NIST CSF: Sets goals.
- CIS Controls: Says what to do.
- GDPR and the contract: You must.

## Read it critically

### 10. These lists change. Which version of ATT&CK does the **Technique Library** have?

A map from last year shows old roads. ATT&CK gets a new version about every half year. Numbers are added, move, or are replaced. So a serious report always says which version it used. Look up which one you have here.

- Open the `Technique Library`. At the top there are five pages.
- The page `About` has the version and all the counts.

**Answer:** `20.2`

### 11. Three promises from advertisements. What is wrong with each of them? Answer in **Letters and promises**

Frameworks are free, so other people like to earn money with their names. Three sentences from advertisements and letters. Each one sounds good, and each one has a hole. Whoever can find it is worth a lot to a company.

- Promise 1: ATT&CK gives no certificate.
- Promise 2: ask how a green field was tested.
- Promise 3: a framework helps to think of everything, it does not stop anybody.

### 12. Mary has written again. Answer her question in the **Mailbox**

Mary has understood the letters, and now she wants to buy a framework, best the largest one. It is a normal reaction of somebody who has to decide. Give her an answer with which she can work.

- Choose `First the question, then the framework`.
