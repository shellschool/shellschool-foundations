# Look for it
## long > Finding card numbers
Begin with the simplest net: 16 digits in a row. It catches cards, but also booking references. And it misses every number that somebody has written with spaces. So the result is only a first look. Learn what it catches and what it lets through.
? `-r` goes through all folders, `-h` hides the file names, `-o` prints only the match.
? `grep -rhoE '[0-9]{16}' ~/share | wc -l`
? There are **12**: eight booking references and four cards.
~ ans 8: These are the references of the bookings. Count all numbers with 16 digits.
~ ans 4: These are the cards. Count all numbers with 16 digits.
~ prog grep
## real > Finding card numbers
Now a net that thinks. The last digit of a card number is calculated from all the others, so most long numbers can be sorted out. The tool also understands spaces and dashes. Compare: some numbers that `grep` has found disappear, and new ones turn up.
? `cardscan ~/share` checks the whole folder. `cardscan -a ~/share` also shows what it has sorted out.
? The last line has the sum.
? There are **8** card numbers in 3 files.
~ ans 16: These are all long numbers. How many of them are cards?
~ ans 3: This is the number of files. How many card numbers are in them?
~ ans 4: `grep` has missed the numbers with spaces and dashes.
## sad > Two kinds of card data
A card number may be stored if there is a reason and good protection. Other parts of a card may never be stored once the payment is done, no matter how well you hide them. With these, a thief can shop at once. Look into the files that the scanner has named.
? `cardscan -l ~/share` names the files. Read them with `cat`.
? Look for the code from the back of the card.
? It is **phone-orders.txt** in the folder `support`.
~ ans shop-debug.log: Card number and expiry date are cardholder data. Is the code from the back in it, too?
~ ans refunds-2019.csv: Full card numbers, and that is bad enough. But the code from the back is somewhere else.
# Clean up
## burn > Finding card numbers
Somebody wanted to be helpful and wrote everything down. The payments are done, so there is no reason to keep the file. A normal `rm` only takes the name out of the folder, and the content may stay on the disk for a long time. Overwrite it first.
? The command is `shred`. Without an option, it overwrites the file and leaves it there.
? `-u` also removes the file afterwards.
? `shred -u ~/share/support/phone-orders.txt`
! shred -u ~/share/support/phone-orders.txt
~ if gone(/home/learner/share/support/phone-orders.txt) && !typed(/^shred/): The file is gone, but it was not overwritten. Reset the lab and use `shred -u`, so that you have done it once.
~ prog shred
## mask > Finding card numbers
Grace needs this list for the tax office: who got how much back? She does not need the cards. Six digits at the front and four at the end are enough to recognise a card on an invoice, and useless for a thief. The new list of 2026 already looks like this.
? With `sed -E`, brackets remember a part of the text. `\1` and `\2` put it back.
? Remember six digits, skip six, remember four: `([0-9]{6})[0-9]{6}([0-9]{4})`
? `sed -E -i 's/([0-9]{6})[0-9]{6}([0-9]{4})/\1******\2/' ~/share/exports/refunds-2019.csv`
! sed -E -i 's/([0-9]{6})[0-9]{6}([0-9]{4})/\1******\2/' ~/share/exports/refunds-2019.csv
~ if gone(/home/learner/share/exports/refunds-2019.csv): Grace needs this file for the tax office. Reset the lab, and only mask the cards.
~ if tried(/sed .*refunds-2019/) && !nopan(/home/learner/share/exports/refunds-2019.csv): The numbers are still there. Did you write `-i`? Without it, `sed` only shows the result.
~ prog sed
## clean > Finding card numbers
Run the scanner again: one file is left. In October 2025, somebody switched on debug messages for an hour, to look for a mistake. The mistake is long gone. The log is still here, with everything that customers typed into the form.
? `cardscan -l ~/share` names it.
? Nobody needs a debug log from last year. Delete it in the same way as before.
? `shred -u ~/share/logs/shop-debug.log`, and then `cardscan ~/share` once more.
! shred -u ~/share/logs/shop-debug.log
! cardscan ~/share
~ if gone(/home/learner/share/logs/shop.log): The normal log has only the last four digits. That one was allowed. Reset the lab.
# Draw the border
## sort > What is in scope?
Files are one thing, systems are another. Click on each system, read what it does, and follow its lines. Two questions decide. Does card data pass here, or stand in the same network without a wall? If not: is there a permitted way to such a system?
? Begin with the easy ones: which systems have a red line or a red point?
? In the office, two systems have card data. The third stands beside them, in the same network. For the servers it is the same.
? Office and servers: `With card data`. Yard computers: `Connected`. Cameras: `Out of scope`. Harbour Bank and Coinpier: `Provider`.
~ if scope.look == db01: No card data in it. But who are its neighbours, and what stands between them?
~ if scope.look == yardpc: They have a network of their own. Is there a way to a system with card data?
## smaller > Smaller is better
Seven systems with card data, and most of them for no good reason. Three small changes are enough. Close what nobody reads, give the front desk a better way, and let the booking database move out. If somebody loses something important, the map says so in red.
? Look at `files01`. Who reads the list of refunds?
? At the front desk, the way must not only be closed: the customers still want to pay. There is a button for it.
? `files01`: close `List of refunds`. Front desk: `Send the customer a payment link`. `db01`: move to `Booking network, empty`.
~ if scope.broken >= 1: Somebody cannot work any more. Open this way again, and look for a better solution.
~ if scope.files01 == out && scope.in >= 6: The office is clean. Now look at the servers: which one has no card data and stands in the wrong network?
## wall > What is in scope?
The map says that the database is separated. Is it true? Assessors do not believe maps, they try it. This server has its own firewall, and rule 2 is a relic: everybody may connect to the database. First let the right one in, then take the old rule away.
? `sudo ufw status numbered` shows the rules with numbers.
? `sudo ufw allow from 10.20.9.5 to any port 5432` adds the narrow rule.
? Then delete the old one, number 2: `sudo ufw delete 2`, and answer `y`.
! sudo ufw allow from 10.20.9.5 to any port 5432
! sudo ufw delete 2
~ if onlyfrom(5432, 10.20.9.5) && !onlyfrom(22, 10.20.4.21): The database is right. But the rule for port 22 has changed, and Martin cannot get in any more.
~ if tried(/ufw deny 5432/): The first rule that fits decides. As long as the old "Anywhere" stands above it, your new rule does nothing. Delete the old one.
~ prog ufw
# Give it away
## provider > Smaller is better
You have built a good wall around the payment server. Now ask the best question of all: do we need this server? If the customer pays on the page of a provider, we never see his card. Change the website first. After that, the old server has nothing left to do.
? Choose `web01`. There is a button for the payment page of Coinpier.
? Then choose `pay01`, and switch it off.
? `web01`: `Send the customer to the payment page of Coinpier`. `pay01`: `Delete the card data and switch the server off`.
~ if scope.pay01.way == gone && scope.web.way != hosted: Now the website has nobody to send the cards to. Give it the new payment page first.
~ if scope.web.way == hosted && scope.pay01 == cde: The website is free of cards. The old server still has all the stored ones.
## saq > The yearly proof
Nobody comes to a shop of our size for two weeks. We answer a questionnaire, honestly, and Mary signs it. But there are several, from about 30 questions to more than 200. All the work of today pays off here: the smaller the scope, the shorter the questionnaire.
? Look at the table of questionnaires in the lesson.
? It is the one for shops where only a provider touches card data.
? It is **SAQ A**.
~ ans SAQ D: This was the one until this morning, with all requirements. Now we have no card data any more.
~ ans SAQ A-EP: This is for shops whose own page influences the payment. Ours sends the customer away to the provider.
## bank > The yearly proof
Joan has heard about the change, and she wants to hear it from you. She is friendly, and she knows the rules better than anybody. Answer like somebody who has done the work: what we do ourselves, what the provider does, and what is still our duty.
? 9,000 payments a year is little. For Coinpier, trust is not enough.
? Our website still decides where a customer is sent. So somebody has to look at it regularly.
? `We fill in a self-assessment questionnaire`, `We ask for its attestation every year`, `Yes. An approved scanning vendor`.
~ if fol.bank.miss >= 2: Read the section "The yearly proof" again. All three answers are there.
