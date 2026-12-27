# The first letters
## grid > Element by element
This table goes through your drawing, line by line. Where the field is striped, the letter does not fit. A customer is not a part of our system: we cannot protect him from everything. But two bad things begin with him.
? The tab `STRIDE` is beside `Threats`.
? Look at the line `Customer`. How many fields have a circle?
? S and R: **2**.
~ ans 6: Six letters fit a process, such as the web shop. Look at the line of the customer.
~ ans 3: Three letters fit an arrow. The customer is a rectangle.
## spoof > Six kinds of bad things
Many people use the same password everywhere, and lists of them are for sale. The shop sees the right password and says: hello, Tyler. Ask yourself which element is not what it seems to be.
? The notes stand in the field `From the notes of the workshop`.
? Somebody pretends to be somebody else. Which letter is this, and who is imitated?
? Element `Customer`, type `Spoofing`.
~ if sd.threats >= 3 && !card(stolen): The threat is in the list. Open it and read the remark below `Type`: is it on the right element, with the right letter?
## tamper > Element by element
The order leaves the browser in good health, and arrives with another address. So it happened between the two. Threats on the way belong to an arrow, not to a circle. Arrows are named by their two ends.
? Which arrow carries the order from the customer to the shop?
? Data is changed. Which letter is this?
? Element `Customer > Web shop`, type `Tampering`.
~ if threat(Web shop > Customer, T): This arrow goes in the other direction. Take the one that carries the order.
## deny > Letters that are easy to mix up
Perhaps Tyler lies. Perhaps somebody used his account. Perhaps his son was at the computer. The threat is not what happened, but that you cannot show it. This letter is forgotten most often.
? Which letter is about denying?
? Who denies? It is an external entity.
? Element `Customer`, type `Repudiation`.
## proof > Letters that are easy to mix up
Now you see what a log is good for. It says who, when, from where and what. It does not prove that Tyler sat at the computer. But together with the address of his earlier orders, it tells a story.
? `cat ~/logs/orders.log`, or search for the number 40.
? `grep x40 ~/logs/orders.log`
? The address is **198.51.100.23**.
~ ans 203.0.113.77: This is Owen, who ordered lamps and ropes. Look for the life jackets.
~ prog grep
## log > Element by element
If a log decides who is right, then it is worth something, and somebody will want to change it. So it belongs into the drawing. For a store that is a log, the letter R wakes up in the table.
? In the tab `Diagram`: `Data store`, name `Log`. Then an arrow from `Web shop` to `Log`.
? Choose the store and tick `This is a log`. Then press `New threat` at the bottom.
? Type `Repudiation`, own words: `Somebody deletes the lines about his order, and nobody can prove it.`
~ if el(store, Log) && !link(Web shop > Log): The store is there. Who writes into it? Draw the arrow.
~ if el(store, Log) && link(Web shop > Log) && !prop(Log, log): Choose the store and tick `This is a log`.
~ if prop(Log, log) && link(Web shop > Log): The log is in the drawing. Now a threat for it, of type `Repudiation` or `Tampering`, with a full sentence.
# On the way and in the shop
## info > Six kinds of bad things
In the last lab, the report showed one arrow without encryption. Here is the reason why this matters. A letter that is sent as a postcard can be read by everybody who carries it.
? Nothing is changed and nobody pretends anything. Somebody reads.
? The arrow goes from `Mail sender` to `Customer`.
? Element `Mail sender > Customer`, type `Information disclosure`.
## dos > Six kinds of bad things
Nobody steals anything, and the data is right. Still, the company loses money every minute. Availability is a part of security, too. The attacker can be a program, and sometimes it is only a very good advertisement on television.
? Which letter is about a service that is not there any more?
? What breaks down: the customer, or the program that answers?
? Element `Web shop`, type `Denial of service`.
## eop > Letters that are easy to mix up
He signs in with his own name and his own password. Up to here, everything is in order. Then he types the address of a page that he should never see. The shop does not ask whether he may.
? He pretends nothing. He does more than he may.
? Which program should have said no?
? Element `Web shop`, type `Elevation of privilege`.
~ if threat(Web shop, S): Spoofing means a false identity. This customer uses his own.
## copies > Letters that are easy to mix up
Both are about the same store, and both people have access to it. One of them only wants to read. The other one wants something worse: you find out only on the day on which you need the copies.
? One reads, one changes. The element is the same.
? The cleaner: `Order copies`, `Information disclosure`.
? The intruder: `Order copies`, `Tampering`.
~ if card(disk): One is done. The other person changes the copies. Which letter is that?
~ if card(old): One is done. The cleaner changes nothing. What does he do?
# Order in the list
## wrong > Letters that are easy to mix up
Threat 1 has the type Repudiation. Read the sentence: does anybody deny anything? Tidepay itself is out of scope, but the shop must decide whether it believes a message. This is one of the most expensive mistakes that a shop can make.
? In the tab `Threats`, choose threat 1. You can change the field `Type`.
? A program speaks in the name of Tidepay.
? The type is `Spoofing`.
~ if threat(Tidepay, R): It still has the old type. Open it, and choose another one in the field `Type`.
## na > Write a threat down
In Jason's drawing, an arrow went from the store directly to the customer. You have corrected it, because it was never true. The threat stays in the list, so that nobody has to discuss it again.
? Open threat 2. The last field is the status.
? `Mitigated` would mean that you have built something against it. Have you?
? The status is `Not applicable`.
~ if card(direct, status, mitigated): Nobody has built anything. This way has never existed. There is another status for this.
~ if card(direct, status, accepted): Accepted means: it can happen, and we live with it. Can it happen?
## own > Write a threat down
Go through the letters for the most important circle of the drawing. For each one, ask: how could this happen here? A full sentence says who does what, and what happens then. There are no wrong answers, only empty fields.
? In the tab `STRIDE`, press a circle in the line `Web shop`. The form opens with element and type.
? Ideas. S: a false copy of our shop asks for passwords. T: a visitor changes the price in the order form. R: the office changes a price, and nobody knows who it was. I: an error message shows the addresses of others.
? D and E have a threat from the notes. Write one for every letter that still has a circle, and press `Save threat` each time.
~ if threat(Web shop, S) && threat(Web shop, T): Two more letters. Who could deny something here (R), and what could the shop tell to the wrong person (I)?
