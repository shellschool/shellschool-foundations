# Attack trees: the cheapest way in

STRIDE asks what can go wrong everywhere. An attack tree asks about one goal, and shows all ways to it. Build one, put prices on it, and close the ways that a thief would really take.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/06-attack-trees) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The way through the shop

### 1. In **Attack Trees**, the goal stands at the top. Two steps lie below `Through the web shop`. Enter what each of them costs a thief

A thief also calculates. He has an evening, a computer and little patience. Nora and Martin have estimated what each step costs him. The numbers are rough, and that is enough: you only want to see which way is cheap.

- 20 for the orders by number, 300 for the search field.

### 2. What does the cheapest way to the goal cost him now?

The program has already calculated: both steps are ways through the shop, and one of them is enough. The first line above the tree says the result, and the way is marked. It is not a pleasant number for the addresses of 3,100 people.

- Look at the line above the tree.
- For OR, the smaller number counts.

**Answer:** `20`

### 3. Is this only theory? Read `~/logs/web.log`. Which address is opening one order after the other?

Before you go on, look out of the window. The log of the web shop shows who opened which page. A normal customer looks at one order, perhaps two. Look for somebody who counts.

- `cat ~/logs/web.log`. The address stands at the beginning of each line, the page in the middle.
- `cut -d' ' -f1 ~/logs/web.log | sort | uniq -c`

**Answer:** `198.51.100.61`

## Two more ways

### 4. Second way: add `Take the disk with the copies` below the goal, and its three steps below it

Somebody who knows nothing about computers can still have the addresses, because they lie on a disk. This way has steps that belong together. First add the way itself below the goal, then its steps below the way.

- The steps: into the building at night, open the lock of the server room, plug the disk into another computer.

### 5. Is one of these three steps enough for the thief? Choose `OR` or `AND`, and enter the prices

Being in the building is not enough, and an open server room is of no use to somebody who stands in the street. Ask for each step: is he through when he can do only this one?

- `AND`, and the prices 700, 250 and 0.
- Enter the 0 as well.

### 6. What does the whole way to the disk cost him?

Now the numbers are added up, because he has to pay for each step. The price stands behind the line of the way. The goal has not changed: his sofa is still cheaper than your window.

- Look at the number behind `Take the disk with the copies`.
- 700 for the building, 250 for the lock, nothing for the cable.

**Answer:** `950`

### 7. Third way: `Through a person in the office`. He can bribe somebody, or take over an account by mail. For the account, he needs two steps. Build this part, with prices

The third way needs neither a computer nor a crowbar, but a person. Here both kinds are mixed: he can choose between money and a trick, and the trick has two steps. Think about each node by itself.

- The office is OR, the account is AND.
- Prices: 2,000 for the bribe, 100 for the mail, 900 for the code.

## Spend the money well

### 8. Martin wants the steel door. Buy it and look at the first line. By how many pounds does the cheapest way become dearer?

A steel door is solid, and everybody can see it. That is why such things are bought. The tree shows whether a thief would notice it. Buy it, and compare the first line before and after.

- Below the tree stands what you can do. Press on the steel door.
- The way to the disk becomes dearer. But which way is marked?

**Answer:** `0`

### 9. Give the door back. Close the way that is really the cheapest one, and nothing else

The cheapest way decides. It is also the one on which somebody is walking right now, as the log has shown. The answer is the requirement that you wrote in lab 2, and it costs less than a third of the door.

- Only `Check for each order who may see it`.
- The first line then says 300.

### 10. The thief takes the next way. Close it too, and look at which one is marked now

The thief does not give up, he takes the next way. This is normal, and no reason to be sad: each step makes it dearer for him. Close this way, too, and see where he goes then.

- Buy `Hand text to the database only as a parameter`.
- The disk is marked then, with 950 pounds.

### 11. Mary has 2,000 pounds. Choose the measures so that the cheapest way costs at least 5,000 pounds

The whole shop is closed, and people and the building are left. You have 1,300 pounds. For an AND way it is enough to close one step. Look for the one that costs you least. For the way through people, both parts must become dearer.

- Encryption (100), security keys (600) and two people for an export (500).
- With the first two, this is 1,900.

### 12. A tree is never complete. Which way has nobody thought of yet? Add at least one of your own, in your own words

A tree contains only what somebody has thought of. An attacker does not read it. So go through the company in your mind: who else has the addresses? The post, the printer of the catalogues, an old laptop, a helper who left last year.

- For example: `Buy the list from the company that prints our catalogues`.
- Then `Add`.
