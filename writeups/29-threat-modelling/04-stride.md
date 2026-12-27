# STRIDE: what can go wrong?

Six letters help you to find threats without waiting for a brilliant idea. Sort the notes of a workshop, element by element, and then write threats of your own.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/04-stride) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The first letters

### 1. Open the tab `STRIDE`. How many of the six letters fit an external entity, for example the customer?

This table goes through your drawing, line by line. Where the field is striped, the letter does not fit. A customer is not a part of our system: we cannot protect him from everything. But two bad things begin with him.

- The tab `STRIDE` is beside `Threats`.
- Look at the line `Customer`. How many fields have a circle?

**Answer:** `2`

### 2. Go to `Threats`, `New threat`, and take the first note from the workshop: the stranger with the password of Tyler. Which element, which type?

Many people use the same password everywhere, and lists of them are for sale. The shop sees the right password and says: hello, Tyler. Ask yourself which element is not what it seems to be.

- Element `Customer`, type `Spoofing`.

### 3. Next note: somebody changes the delivery address on the way

The order leaves the browser in good health, and arrives with another address. So it happened between the two. Threats on the way belong to an arrow, not to a circle. Arrows are named by their two ends.

- Element `Customer > Web shop`, type `Tampering`.

### 4. Next note: Tyler says that he has never ordered 40 life jackets

Perhaps Tyler lies. Perhaps somebody used his account. Perhaps his son was at the computer. The threat is not what happened, but that you cannot show it. This letter is forgotten most often.

- Element `Customer`, type `Repudiation`.

### 5. Against this kind of threat, only traces help. From which address came the order with the 40 life jackets?

Now you see what a log is good for. It says who, when, from where and what. It does not prove that Tyler sat at the computer. But together with the address of his earlier orders, it tells a story.

- `cat ~/logs/orders.log`, or search for the number 40.
- `grep x40 ~/logs/orders.log`

**Answer:** `198.51.100.23`

### 6. This log is missing in the drawing. Add the store `Log`, let the web shop write into it, and mark it as a log. Then write down a threat for it: somebody removes his traces

If a log decides who is right, then it is worth something, and somebody will want to change it. So it belongs into the drawing. For a store that is a log, the letter R wakes up in the table.

- Type `Repudiation`, own words: `Somebody deletes the lines about his order, and nobody can prove it.`

## On the way and in the shop

### 7. Next note: the confirmation can be read on its way

In the last lab, the report showed one arrow without encryption. Here is the reason why this matters. A letter that is sent as a postcard can be read by everybody who carries it.

- Element `Mail sender > Customer`, type `Information disclosure`.

### 8. Next note: 10,000 orders a minute

Nobody steals anything, and the data is right. Still, the company loses money every minute. Availability is a part of security, too. The attacker can be a program, and sometimes it is only a very good advertisement on television.

- Element `Web shop`, type `Denial of service`.

### 9. Next note: a customer gives himself money back

He signs in with his own name and his own password. Up to here, everything is in order. Then he types the address of a page that he should never see. The shop does not ask whether he may.

- Element `Web shop`, type `Elevation of privilege`.

### 10. Two notes are about the order copies. They sound alike, and have different letters. File both

Both are about the same store, and both people have access to it. One of them only wants to read. The other one wants something worse: you find out only on the day on which you need the copies.

- The intruder: `Order copies`, `Tampering`.

## Order in the list

### 11. Somebody has already written down threat 1, with the wrong letter. Open it and correct the type

Threat 1 has the type Repudiation. Read the sentence: does anybody deny anything? Tidepay itself is out of scope, but the shop must decide whether it believes a message. This is one of the most expensive mistakes that a shop can make.

- The type is `Spoofing`.

### 12. Threat 2 comes from Jason's old drawing. Look at the new one: can this still happen? Set the status that fits

In Jason's drawing, an arrow went from the store directly to the customer. You have corrected it, because it was never true. The threat stays in the list, so that nobody has to discuss it again.

- The status is `Not applicable`.

### 13. Now you. The `Web shop` is a process, so all six letters fit. In the tab `STRIDE`, no circle may be left in its line. Write the missing threats in your own words

Go through the letters for the most important circle of the drawing. For each one, ask: how could this happen here? A full sentence says who does what, and what happens then. There are no wrong answers, only empty fields.

- D and E have a threat from the notes.
- Write one for every letter that still has a circle, and press `Save threat` each time.
