# Read a drawing
## stores > Five shapes
Circles work, rectangles are strangers, and between two parallel lines data rests. A store can be a database, a file or a log. Look at the shapes, not at the names: a name can be misleading.
? A store has a line above and a line below, and no sides.
? `Orders` is one of them. Is there another one further down?
? **2**: Orders and Order copies.
~ ans 3: A circle is a process. Look for two parallel lines.
~ ans 5: These are all elements together. How many of them are stores?
## broken > The rules
Before you draw anything new, see what is wrong. The check knows the grammar of these diagrams. Each remark can be pressed, and shows the place. Read all of them: they tell you what Jason has forgotten.
? The button is in the bar above the drawing.
? The list appears on the right, below the title of the model.
? The list has **4** remarks.
~ ans 5: Have you changed something already? At the beginning, there are four.
~ ans 3: One remark is about a store that nobody reads. Count again.
## direct > The rules
In the drawing, the customer reads in our database. Is that true? Nora's notes say no: the web shop reads, and shows only the status. If this arrow were real, it would be the largest hole in the shop.
? Choose the arrow between `Orders` and `Customer` and press `Delete`.
? Then choose `Orders`. Below `New flow from here`, choose `Web shop`, and name the data.
? You need two new arrows: `Orders` to `Web shop` (order), and `Web shop` to `Customer` (order status).
~ if link(Orders > Customer) && link(Orders > Web shop): The old arrow is still there. Choose it and press `Delete`.
~ if nolink(Orders > Customer) && link(Orders > Web shop) && nolink(Web shop > Customer): Now the shop knows the status. How does the customer get it?
~ if nolink(Orders > Customer) && nolink(Orders > Web shop) && link(Web shop > Customer): Where does the web shop read the status? An arrow from the store is missing.
## copy > The rules
Between two stores there is always a program that does the work. It has rights, it can fail, and it can be attacked. If it is missing in the picture, nobody asks about it. And a copy that nobody ever reads back is no backup.
? Delete the arrow between the stores. Then press `Process` in the bar and type the name.
? Three arrows: from `Orders` to the program, from the program to `Order copies`, and one for bringing back.
? The third one goes from `Order copies` to `Nightly copy`, for example with the name `copies to restore`.
~ if el(store, Nightly copy) || el(actor, Nightly copy): The nightly copy is a program that does something. Which shape is that?
~ if link(Nightly copy > Order copies) && nolink(Order copies > Nightly copy): The copies are written. Paragraph 5 also says how they come back.
~ if link(Orders > Order copies) && el(process, Nightly copy): The old arrow between the two stores is still there. Delete it.
## mail > Five shapes
Two mistakes at one place. A process without an output is a black hole. And the name `data` says nothing. In the next lab you will ask whether a stranger may read this. For a mail address, everybody knows the answer.
? Paragraph 4 of the notes says what the mail sender gets, and to whom it sends.
? Choose the arrow between `Web shop` and `Mail sender`, and change its name.
? Name: `mail address and order number`. New arrow: from `Mail sender` to `Customer`, for example `confirmation`.
~ if link(Mail sender > Customer) && linkLike(Web shop > Mail sender, /^\s*data\s*$/i): The mail goes out. Now the arrow that is still called `data`.
~ if link(Mail sender > Customer) && !linkLike(Web shop > Mail sender, /mail|address|order|number/i): Say exactly what moves on this arrow. Nora's notes name two things in paragraph 4.
~ if linkLike(Web shop > Mail sender, /mail|address|order/i): The name is good. Now the way of the mail to the customer.
# Complete it
## tidepay > Five shapes
Tidepay runs programs and stores of its own. But we do not see them, and we cannot change them. For us it is a box: something goes in, something comes out. What is not ours gets the shape of a stranger.
? Which shape is for everything that we do not control?
? `External entity`, with the name `Tidepay`.
? Arrows: `Web shop` to `Tidepay` (payment request), and `Tidepay` to `Web shop` (result).
~ if el(process, Tidepay): A process is a program of ours. Does Harbourline run Tidepay?
~ if link(Web shop > Tidepay) && nolink(Tidepay > Web shop): A question and its answer are two arrows. How does the shop learn that the money has come?
## ware > Five shapes
The people in the warehouse see a list of what they must pack. Again: a program reads the store, and shows something to people. The people themselves are an external entity, although they work here. The program cannot control what they do.
? The screen is a process, and the team is an external entity.
? `Orders` to `Warehouse screen` (open orders), `Warehouse screen` to `Warehouse team` (packing list).
? Add both shapes, then choose `Orders` and draw the first arrow, then the screen and draw the second one.
~ if el(process, Warehouse team): People are not a program of ours. Which shape is for persons?
~ if el(store, Warehouse screen): The screen keeps nothing. It reads and shows.
~ if link(Orders > Warehouse team): People do not read directly in a store. The screen stands in between.
## clean > The rules
Now the grammar is right. This does not mean that the picture is complete. Nora would look at it and say: "What about the test server?" In a real project, you now show the drawing to everybody who runs a part of it.
? Press `Check the diagram`. Each remark can be pressed.
? Typical leftovers: an arrow without a name, or an element with only one arrow.
? Give every arrow a name that says which data moves, and press the button once more.
~ if sd.checked > 0 && sd.checked < 4: Only a few remarks are left. Press on one of them, and the place in the drawing is chosen.
# Where trust ends
## zone > Where trust ends
Everything inside this box is run by us: we choose the programs, the updates and the people with a key. Whatever comes from outside may be a lie. The box is no wall. It shows where one is needed.
? Press `Trust boundary` in the bar and type the name `Our servers`.
? Pull it by the green corner over the elements. Or choose an element, and use the field `Inside the boundary`.
? Inside: Web shop, Orders, Order copies, Nightly copy, Mail sender, Warehouse screen. Outside: Customer, Tidepay, Warehouse team.
~ if inside(Customer, Our servers) || inside(Tidepay, Our servers) || inside(Warehouse team, Our servers): Somebody is inside who does not belong there. Do we run the customer, Tidepay, or the people in the warehouse?
~ if inside(Web shop, Our servers) && !inside(Order copies, Our servers): Some of our parts still stand outside. Choose each one, and look at the field `Inside the boundary`.
## office > Where trust ends
The office has guests, private phones and a printer that nobody knows. It deserves more trust than the internet, and less than the server room. So it gets a boundary of its own, and the packing list must cross two lines.
? Add another `Trust boundary` and name it `Office network`.
? Only the `Warehouse team` belongs inside.
? Choose `Warehouse team`, and in the field `Inside the boundary` choose `Office network`.
~ if inside(Warehouse team, Our servers): The team sits in the office, not in the server room.
~ if el(zone, Office network) && !inside(Warehouse team, Office network): The boundary exists. Bring the team inside.
## public > Where trust ends
Nora writes that you talk to customers and to Tidepay with https. So these arrows go over a public network, and they are encrypted. A small green lock appears beside them. What has no lock is worth a question.
? Choose an arrow. On the right there are two boxes to tick.
? Customer to Web shop, Web shop to Customer, Web shop to Tidepay, Tidepay to Web shop.
? Tick `Encrypted on the way` and `Over a public network` for each of these four.
~ if prop(Customer > Web shop, pub) && !prop(Web shop > Customer, pub): There are two arrows between the customer and the shop. The way back needs the same marks.
~ if prop(Customer > Web shop, pub) && prop(Web shop > Customer, pub) && !prop(Tidepay > Web shop, pub): The customer is done. Now both arrows between the web shop and Tidepay.
## scope > Out of scope
Leaving something out is allowed, if you say so. Whoever reads the model in a year should see a decision, not a gap. The arrows to and from Tidepay stay in: what you send there, and whether you believe the answer, is your business.
? Choose `Tidepay` and tick `Out of scope`.
? A field appears: why do we not look at it?
? For example: `Another company runs it, and the contract says how they protect it.`
~ if prop(Tidepay, out) && !outside(Tidepay): The mark is there. Now write the reason, in at least a few words.
## report > Where trust ends
The report lists every arrow that crosses a boundary, and says whether it is encrypted. Lists show what the eye does not see. One of them goes to people on the internet, and nobody has thought about it. Whether this is bad depends on what stands in the mail.
? Tab `Report`, then `Save as a file`. Read the part about flows across a boundary.
? `NOT encrypted` stands at two arrows. One of them ends in the office, not on the internet.
? The answer is **Mail sender > Customer**.
~ ans Warehouse screen > Warehouse team: This one is not encrypted either, but it ends in our own office network. Which one leaves the house?
~ ans Mail sender: Right place. Write the arrow with both ends, like: from > to.
