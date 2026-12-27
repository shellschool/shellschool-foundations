# The way through the shop
## prices > Prices are estimates
A thief also calculates. He has an evening, a computer and little patience. Nora and Martin have estimated what each step costs him. The numbers are rough, and that is enough: you only want to see which way is cheap.
? Choose a step in the tree. The field for the price appears on the right.
? The numbers stand below, in the notes.
? 20 for the orders by number, 300 for the search field.
~ if price(Open every order by its number, 300): This is the number of the other step. One evening with a browser is cheap.
~ if price(Open every order by its number, 20): One price is there. Now choose the second step.
## cheap > Which way does he take?
The program has already calculated: both steps are ways through the shop, and one of them is enough. The first line above the tree says the result, and the way is marked. It is not a pleasant number for the addresses of 3,100 people.
? Look at the line above the tree.
? For OR, the smaller number counts.
? The cheapest way costs **20** pounds.
~ ans 320: He does not need both. One of the two is enough, so nothing is added.
~ ans 300: He can choose. Why should he take the dearer way?
## live > From the tree to the real world
Before you go on, look out of the window. The log of the web shop shows who opened which page. A normal customer looks at one order, perhaps two. Look for somebody who counts.
? `cat ~/logs/web.log`. The address stands at the beginning of each line, the page in the middle.
? `cut -d' ' -f1 ~/logs/web.log | sort | uniq -c`
? **198.51.100.61** opens 4701 to 4706, one every two seconds.
~ ans 203.0.113.8: This is Lily with her own order, and then the catalogue. Look for somebody who goes up one by one.
~ prog cut
~ prog grep
# Two more ways
## disk > One goal, all ways
Somebody who knows nothing about computers can still have the addresses, because they lie on a disk. This way has steps that belong together. First add the way itself below the goal, then its steps below the way.
? Choose the goal at the top. On the right, take `Take the disk with the copies` from the notes and press `Add`.
? Then choose this new line, and add the steps below it, not below the goal.
? The steps: into the building at night, open the lock of the server room, plug the disk into another computer.
~ if under(Get into the building at night, Get the addresses of all customers): This step lies directly below the goal. With the field `Belongs to` you can move it below `Take the disk with the copies`.
~ if node(Take the disk with the copies): The way is there. Choose it before you add its steps.
## and > OR and AND
Being in the building is not enough, and an open server room is of no use to somebody who stands in the street. Ask for each step: is he through when he can do only this one?
? Choose `Take the disk with the copies`. On the right there are two buttons.
? He needs all three steps. And the prices stand in the notes.
? `AND`, and the prices 700, 250 and 0. Enter the 0 as well.
~ if kind(Take the disk with the copies, or) && price(Plug the disk into another computer, 0): With OR, plugging in the disk would be enough, and it costs nothing. But how does he get the disk?
~ if kind(Take the disk with the copies, and) && !price(Plug the disk into another computer, 0): A step that costs nothing still needs its number: 0. An empty field means that nobody has thought about it.
## sum > OR and AND
Now the numbers are added up, because he has to pay for each step. The price stands behind the line of the way. The goal has not changed: his sofa is still cheaper than your window.
? Look at the number behind `Take the disk with the copies`.
? 700 for the building, 250 for the lock, nothing for the cable.
? **950** pounds.
~ ans 250: That is the cheapest one of the steps. But he needs all of them.
~ ans 0: That is the cheapest one of the steps. But he needs all of them.
## person > OR and AND
The third way needs neither a computer nor a crowbar, but a person. Here both kinds are mixed: he can choose between money and a trick, and the trick has two steps. Think about each node by itself.
? Below the goal: `Through a person in the office`. Below that: `Bribe somebody in the office` and `Take over an account by mail`.
? Below the account: the false mail, and the code on the telephone. He needs both.
? The office is OR, the account is AND. Prices: 2,000 for the bribe, 100 for the mail, 900 for the code.
~ if kind(Take over an account by mail, or) && node(Get past the code on the telephone): The mail brings him the password. Is he through then? The account also asks for a code.
~ if under(Write a false mail that looks real, Through a person in the office): The mail is a step of `Take over an account by mail`. Move it with `Belongs to`.
~ if node(Through a person in the office): Go on from the top to the bottom: choose a line, then add what lies below it.
# Spend the money well
## door > Which way does he take?
A steel door is solid, and everybody can see it. That is why such things are bought. The tree shows whether a thief would notice it. Buy it, and compare the first line before and after.
? Below the tree stands what you can do. Press on the steel door.
? The way to the disk becomes dearer. But which way is marked?
? The first line still says 20 pounds. The difference is **0**.
~ ans 1150: That is what the way to the disk costs more. But he does not take this way.
~ ans 1500: That is what the door costs us. What does it cost the thief?
## first > Which way does he take?
The cheapest way decides. It is also the one on which somebody is walking right now, as the log has shown. The answer is the requirement that you wrote in lab 2, and it costs less than a third of the door.
? Press on the door once more to give it back.
? Which measure closes `Open every order by its number`?
? Only `Check for each order who may see it`. The first line then says 300.
~ if bought(door): The door is still bought. Press on it to give it back.
~ if bought(check) && tree.spent > 400: Right measure. Give the others back for now, to see what this one does alone.
## next > Which way does he take?
The thief does not give up, he takes the next way. This is normal, and no reason to be sad: each step makes it dearer for him. Close this way, too, and see where he goes then.
? The marked way leads through the search field.
? Which measure is about text and the database?
? Buy `Hand text to the database only as a parameter`. The disk is marked then, with 950 pounds.
~ if bought(param) && !bought(check): The first measure must stay. Otherwise the way for 20 pounds is open again.
## raise > Closing an AND is easier
The whole shop is closed, and people and the building are left. You have 1,300 pounds. For an AND way it is enough to close one step. Look for the one that costs you least. For the way through people, both parts must become dearer.
? For the disk: what costs 100 pounds and makes the last step useless?
? For the office: one measure against the bribe, one against the stolen code.
? Encryption (100), security keys (600) and two people for an export (500). With the first two, this is 1,900.
~ if bought(door): The door takes three quarters of your money. For the disk, there is something for 100 pounds.
~ if bought(crypt) && tree.cost < 5000: The disk is useless now. Which way is marked? Both ways through the office need an answer.
~ if tree.spent > 1900: You are near the end of the budget. Look for the measure that is not on a marked way.
## own > From the tree to the real world
A tree contains only what somebody has thought of. An attacker does not read it. So go through the company in your mind: who else has the addresses? The post, the printer of the catalogues, an old laptop, a helper who left last year.
? Choose the goal, and type into the field `Own words`.
? Who else gets the list with all addresses, once a year or once a month?
? For example: `Buy the list from the company that prints our catalogues`. Then `Add`.
