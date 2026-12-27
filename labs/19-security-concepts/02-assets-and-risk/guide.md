# The list of everything
## owner > Assets and owners
In the inventory, every line is something that the company needs. One line has nobody who feels responsible for it. Three people talk about it in the notes. Look for the one who **decides** about it and has to **answer** for it.
? Look at the column `Owner`. One field says `not set`.
? Open `Crane control` and read who decides when it runs.
? Choose **Tyler Marsh** in the field `Owner`.
~ if asset.crane.owner == "Martin Olson": Martin repairs it. That makes him the custodian. Who decides what the crane lifts?
~ if asset.crane.owner == "Mary Oakley": Mary is at the top of everything. But the owner should know the thing well enough to decide about it.
## missing > What nobody wrote down
The inventory was written by people, and people forget. The DHCP server forgets nothing: every device that ever asked for an address is in its list. Compare the two.
? `grep '^lease' /var/lib/dhcp/dhcpd.leases` shows all addresses.
? `cat ~/inventory.csv` shows what we know. The laptops are 10.20.4.31 to 10.20.4.66.
? One address is in no line of the inventory: **10.20.4.77**.
~ ans 10.20.4.41: This is the screen in the hall. It is in the inventory.
~ ans 10.20.4.58: This is a laptop. The inventory has the range 10.20.4.31 to 10.20.4.66.
~ prog grep
## what > What nobody wrote down
Its name in the network is `OWEN-BOX`. A name like this is a hint, not a proof. Somebody walked through the building yesterday, and wrote down what he saw.
? The notes are in the folder `notes` in your home.
? `cat ~/notes/walk-around.txt`
? Owen has copied all bookings to it since **2024**. Without a password.
~ prog cat
## add > What nobody wrote down
Owen did not want to do any harm. The portal was slow, and he helped himself. This is called shadow IT, and it is a sign that something was missing. For now, make it visible: put it into the inventory.
? In the Asset Inventory, press `Add asset`.
? Name: what you like. Type: `Hardware`. Owner: `Owen Price`. Address: `10.20.4.77`.
? Fill in all four fields and press `Save`.
~ if asset.added ~ /10\.20\.4\.77/: The address is right. Check the type and the owner. If something is wrong, open the entry, delete it and add it again.
~ if asset.added ~ /Owen Price/: The entry is there, but the address is not 10.20.4.77. Open it, delete it and add it again.
# What is it worth?
## customers > How much is it worth?
The worth of data is the damage if you lose it. Paige knows this database best, so read her words in the notes. Low means a bad day, Medium means thousands of pounds, High threatens people or the company.
? Open `Customer database` and read what Paige says, sentence by sentence.
? Half of the customers gone is a threat for the company. Some thousand pounds is the middle. A pencil for one day is a bad day.
? Confidentiality `High`, integrity `Medium`, availability `Low`.
~ if asset.customers.a == High || asset.customers.a == Medium: For availability, look at the sentence with the pencil.
~ if asset.customers.i == High: Wrong invoices for a week are expensive. But the company survives that.
## crane > How much is it worth?
The same three questions, and the answers are the other way round. That is why you should never give an asset only one single number for "important".
? Read what Henry says in the last lines of the notes.
? No secret, but a wrong weight can kill, and each hour without it costs 2,400 pounds.
? Confidentiality `Low`, integrity `High`, availability `High`.
~ if asset.crane.c == High || asset.crane.c == Medium: You can see it from the street, says Henry. So it is no secret.
## price > How much is it worth?
Public does not mean unimportant. This list is on the website, and everybody may read it. But remember what happened when one zero was missing.
? Open `Public price list` and read the notes.
? A mistake cost 8,000 pounds. That is more than a bad day, and it does not threaten the company.
? Confidentiality `Low`, integrity `Medium`, availability `Low`.
~ if asset.price.i == Low: A missing zero cost 8,000 pounds. That is not only a bad day.
# Stories with four parts
## first > Four words that people mix up
Now you build a risk. It is a short story: a **threat** uses a **vulnerability**, reaches an **asset** and does **damage**. If one part is missing, it is only a feeling and not a risk.
? Open the `Risk Register`. The tab `Describe a risk` has four lists.
? Which asset is on the box? Who would like to have it? What is the weakness of the box?
? The copy of the customer database, a data thief, a storage box without a password, the contracts are for sale. Then press `Check and save`.
~ if made.power || made.fire: This is a good one, too. But where is the box of Owen?
## others > Four words that people mix up
A threat does not have to be a person with a plan. In both of the other stories, nobody wants to harm you, and both of them can cost a lot. The rest of the parts in the lists does not matter for anybody.
? One story is about electricity, the other one about heat.
? The crane control, a power cut, a missing emergency battery, a container hangs in the air.
? And: the backups, a fire, only one room for the servers and their copies, everything is gone.
~ if made.power: One is found. What happens if the server room burns, and where are the copies?
~ if made.fire: One is found. What does a crane do when the light goes out?
## chain > Take one part away
Three parts must come together. In the register you can take each of them away and see what is left of the risk. Try all three. Then ask yourself which one is in your hands.
? In the tab `Register`, open R1. The three parts are buttons.
? You cannot remove all thieves of the world, and the company needs its customer data.
? Press only on `Vulnerability`, so that it is crossed out. The other two must be present.
~ if cut.r1 == threat: No thief, no problem. But do you decide about that? Bring the threat back, and try the vulnerability.
~ if cut.r1 == asset: This would work: delete the copy. But look for the part that needs a repair. Bring the asset back.
~ if cut.r1 == threat+weak || cut.r1 == weak+asset || cut.r1 == threat+asset || cut.r1 == threat+weak+asset: More than one part is taken away. Press on them again until only the vulnerability is crossed out.
# Numbers
## rate > Two numbers for each risk
Every risk has facts in it. Turn them into two numbers with the scale from the lesson. If a number does not fit the facts, the register tells you why. In real life nobody does that, so write down your reasons.
? Open each risk and read `What we know`.
? R1: twice in one year in this street, and half of the customers would leave. R3: once in 20 years, but it would be the end.
? R1: likelihood 4, impact 4. R2: likelihood 4, impact 2. R3: likelihood 1, impact 5.
~ if risk.r3.score > 5: A fire is terrible, but how often does the insurance expect one?
~ if risk.r1.score == 16 && risk.r3.score == 5: Two are right. For R2, count the power cuts, and calculate what three hours cost.
## top > Two numbers for each risk
The matrix shows all risks at once: likely ones at the top, expensive ones on the right. The top right corner is where nobody wants to be.
? Open the tab `Matrix`.
? Each mark is one risk. The number in the field is its score.
? **R1** has 16 points. R2 has 8 and R3 has 5. But do not forget R3: its impact is 5.
~ ans R3: It has the largest impact, but it is very rare: 1 times 5. Look for the largest score.
~ ans R2: It happens often, but it is cheap: 4 times 2. Look for the largest score.
