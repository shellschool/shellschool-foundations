# What could go wrong?

You cannot protect what you do not know. Complete the inventory of the company, find the box that nobody wrote down, and build your first risks out of four parts.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/19-security-concepts/02-assets-and-risk) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The list of everything

### 1. One asset in the **Asset Inventory** has no owner. Read the notes, and give it the right one

In the inventory, every line is something that the company needs. One line has nobody who feels responsible for it. Three people talk about it in the notes. Look for the one who **decides** about it and has to **answer** for it.

- Choose **Tyler Marsh** in the field `Owner`.

### 2. The network knows devices that the inventory does not. Which address in `/var/lib/dhcp/dhcpd.leases` is missing in the inventory?

The inventory was written by people, and people forget. The DHCP server forgets nothing: every device that ever asked for an address is in its list. Compare the two.

- `grep '^lease' /var/lib/dhcp/dhcpd.leases` shows all addresses.
- `cat ~/inventory.csv` shows what we know. The laptops are 10.20.4.31 to 10.20.4.66.

**Answer:** `10.20.4.77`

### 3. What is this device, and since which year does it stand there?

Its name in the network is `OWEN-BOX`. A name like this is a hint, not a proof. Somebody walked through the building yesterday, and wrote down what he saw.

- The notes are in the folder `notes` in your home.
- `cat ~/notes/walk-around.txt`

**Answer:** `2024`

### 4. Add it to the inventory: with its address, as hardware, and with Owen as the owner

Owen did not want to do any harm. The portal was slow, and he helped himself. This is called shadow IT, and it is a sign that something was missing. For now, make it visible: put it into the inventory.

- Fill in all four fields and press `Save`.

## What is it worth?

### 5. Rate the **customer database**: confidentiality, integrity and availability

The worth of data is the damage if you lose it. Paige knows this database best, so read her words in the notes. Low means a bad day, Medium means thousands of pounds, High threatens people or the company.

- Confidentiality `High`, integrity `Medium`, availability `Low`.

### 6. Rate the **crane control** in the same way

The same three questions, and the answers are the other way round. That is why you should never give an asset only one single number for "important".

- Confidentiality `Low`, integrity `High`, availability `High`.

### 7. And the **public price list**

Public does not mean unimportant. This list is on the website, and everybody may read it. But remember what happened when one zero was missing.

- Confidentiality `Low`, integrity `Medium`, availability `Low`.

## Stories with four parts

### 8. Open the **Risk Register**. Describe the risk of the box under the desk

Now you build a risk. It is a short story: a **threat** uses a **vulnerability**, reaches an **asset** and does **damage**. If one part is missing, it is only a feeling and not a risk.

- The copy of the customer database, a data thief, a storage box without a password, the contracts are for sale.
- Then press `Check and save`.

### 9. Two more stories are hidden in the lists. Nobody attacks in either of them. Find both

A threat does not have to be a person with a plan. In both of the other stories, nobody wants to harm you, and both of them can cost a lot. The rest of the parts in the lists does not matter for anybody.

- And: the backups, a fire, only one room for the servers and their copies, everything is gone.

### 10. Open risk R1 and take its parts away, one after the other. At the end, only the part that you can repair is taken away

Three parts must come together. In the register you can take each of them away and see what is left of the risk. Try all three. Then ask yourself which one is in your hands.

- Press only on `Vulnerability`, so that it is crossed out.
- The other two must be present.

## Numbers

### 11. Rate all three risks: likelihood and impact, by the facts

Every risk has facts in it. Turn them into two numbers with the scale from the lesson. If a number does not fit the facts, the register tells you why. In real life nobody does that, so write down your reasons.

- R1: likelihood 4, impact 4.
- R2: likelihood 4, impact 2.
- R3: likelihood 1, impact 5.

### 12. Look at the **Matrix**. Which risk do you treat first?

The matrix shows all risks at once: likely ones at the top, expensive ones on the right. The top right corner is where nobody wants to be.

- Open the tab `Matrix`.
- Each mark is one risk. The number in the field is its score.

**Answer:** `R1`
