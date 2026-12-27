# PCI DSS: where is the card data?

Card numbers spread like glitter: into logs, notes and old exports. Find them all, throw away what nobody may keep, draw the border of the card data environment, and then make this environment as small as possible.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/05-pci-scope) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look for it

### 1. Card numbers have 13 to 19 digits, most of them 16. How many numbers with 16 digits **in a row** are in `~/share`?

Begin with the simplest net: 16 digits in a row. It catches cards, but also booking references. And it misses every number that somebody has written with spaces. So the result is only a first look. Learn what it catches and what it lets through.

- `-r` goes through all folders, `-h` hides the file names, `-o` prints only the match.
- `grep -rhoE '[0-9]{16}' ~/share | wc -l`

**Answer:** `12`

### 2. Not every long number is a card. `cardscan` tests the check digit, and it also finds numbers with spaces. How many **real card numbers** are below `~/share`?

Now a net that thinks. The last digit of a card number is calculated from all the others, so most long numbers can be sorted out. The tool also understands spaces and dashes. Compare: some numbers that `grep` has found disappear, and new ones turn up.

- `cardscan ~/share` checks the whole folder. `cardscan -a ~/share` also shows what it has sorted out.
- The last line has the sum.

**Answer:** `8`

### 3. One file holds something that nobody may keep after a payment, not even encrypted. Which file?

A card number may be stored if there is a reason and good protection. Other parts of a card may never be stored once the payment is done, no matter how well you hide them. With these, a thief can shop at once. Look into the files that the scanner has named.

- `cardscan -l ~/share` names the files. Read them with `cat`.
- Look for the code from the back of the card.

**Answer:** `phone-orders.txt`

## Clean up

### 4. Delete this file, and overwrite it at the same time

Somebody wanted to be helpful and wrote everything down. The payments are done, so there is no reason to keep the file. A normal `rm` only takes the name out of the folder, and the content may stay on the disk for a long time. Overwrite it first.

```
shred -u ~/share/support/phone-orders.txt
```

### 5. The accounts need `exports/refunds-2019.csv`, but not the card numbers. Keep the first six and the last four digits, and put `******` between them

Grace needs this list for the tax office: who got how much back? She does not need the cards. Six digits at the front and four at the end are enough to recognise a card on an invoice, and useless for a thief. The new list of 2026 already looks like this.

```
sed -E -i 's/([0-9]{6})[0-9]{6}([0-9]{4})/\1******\2/' ~/share/exports/refunds-2019.csv
```

### 6. One place is left. Deal with it, until `cardscan ~/share` finds no card number any more

Run the scanner again: one file is left. In October 2025, somebody switched on debug messages for an hour, to look for a mistake. The mistake is long gone. The log is still here, with everything that customers typed into the form.

```
shred -u ~/share/logs/shop-debug.log
cardscan ~/share
```

## Draw the border

### 7. Now the systems. Open the **Scope Map**, and sort all eleven of them

Files are one thing, systems are another. Click on each system, read what it does, and follow its lines. Two questions decide. Does card data pass here, or stand in the same network without a wall? If not: is there a permitted way to such a system?

- Office and servers: `With card data`.
- Yard computers: `Connected`.
- Cameras: `Out of scope`.
- Harbour Bank and Coinpier: `Provider`.

### 8. Eight of our nine systems are in scope. Make it smaller: at most **five** systems in scope, and nobody may lose something that he needs for his work

Seven systems with card data, and most of them for no good reason. Three small changes are enough. Close what nobody reads, give the front desk a better way, and let the booking database move out. If somebody loses something important, the map says so in red.

- `files01`: close `List of refunds`.
- Front desk: `Send the customer a payment link`.
- `db01`: move to `Booking network, empty`.

### 9. A line on a map is no wall. Look at the firewall of this server: who may reach the database on port 5432? Change it, so that only web01 (`10.20.9.5`) can

The map says that the database is separated. Is it true? Assessors do not believe maps, they try it. This server has its own firewall, and rule 2 is a relic: everybody may connect to the database. First let the right one in, then take the old rule away.

```
sudo ufw allow from 10.20.9.5 to any port 5432
sudo ufw delete 2
```

## Give it away

### 10. The biggest step: use the payment page of Coinpier, and give up our own form and the payment server. No system of ours may have card data any more

You have built a good wall around the payment server. Now ask the best question of all: do we need this server? If the customer pays on the page of a provider, we never see his card. Change the website first. After that, the old server has nothing left to do.

- `web01`: `Send the customer to the payment page of Coinpier`.
- `pay01`: `Delete the card data and switch the server off`.

### 11. Which self-assessment questionnaire is the right one now? We sell over a website, and all card data is handled by a provider on its own page

Nobody comes to a shop of our size for two weeks. We answer a questionnaire, honestly, and Mary signs it. But there are several, from about 30 questions to more than 200. All the work of today pays off here: the smaller the scope, the shorter the questionnaire.

- Look at the table of questionnaires in the lesson.
- It is the one for shops where only a provider touches card data.

**Answer:** `SAQ A`

### 12. Joan Barker from the bank is on the telephone. Open **The bank calls**

Joan has heard about the change, and she wants to hear it from you. She is friendly, and she knows the rules better than anybody. Answer like somebody who has done the work: what we do ourselves, what the provider does, and what is still our duty.

- `We fill in a self-assessment questionnaire`, `We ask for its attestation every year`, `Yes.
- An approved scanning vendor`.
