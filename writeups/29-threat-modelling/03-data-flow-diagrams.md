# Draw how the data flows

Nobody can protect what nobody has drawn. Repair a wrong picture of the web shop, complete it with five simple shapes, and mark the lines where trust ends.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/29-threat-modelling/03-data-flow-diagrams) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read a drawing

### 1. Look at the drawing in **Soundings**. How many data stores does it have?

Circles work, rectangles are strangers, and between two parallel lines data rests. A store can be a database, a file or a log. Look at the shapes, not at the names: a name can be misleading.

- A store has a line above and a line below, and no sides.
- `Orders` is one of them. Is there another one further down?

**Answer:** `2`

### 2. Press `Check the diagram`. How many remarks does the list have?

Before you draw anything new, see what is wrong. The check knows the grammar of these diagrams. Each remark can be pressed, and shows the place. Read all of them: they tell you what Jason has forgotten.

- The button is in the bar above the drawing.
- The list appears on the right, below the title of the model.

**Answer:** `4`

### 3. In Jason's drawing, the customer reads directly from the store. Correct it: the web shop reads from `Orders`, and shows the customer the status

In the drawing, the customer reads in our database. Is that true? Nora's notes say no: the web shop reads, and shows only the status. If this arrow were real, it would be the largest hole in the shop.

- You need two new arrows: `Orders` to `Web shop` (order), and `Web shop` to `Customer` (order status).

### 4. Data cannot walk from store to store. Add the process `Nightly copy` between `Orders` and `Order copies`, with all of its flows

Between two stores there is always a program that does the work. It has rights, it can fail, and it can be attacked. If it is missing in the picture, nobody asks about it. And a copy that nobody ever reads back is no backup.

- The third one goes from `Order copies` to `Nightly copy`, for example with the name `copies to restore`.

### 5. The mail sender swallows everything. Where does its mail go? And one flow is only called `data`: give it a name that says what moves there

Two mistakes at one place. A process without an output is a black hole. And the name `data` says nothing. In the next lab you will ask whether a stranger may read this. For a mail address, everybody knows the answer.

- Name: `mail address and order number`.
- New arrow: from `Mail sender` to `Customer`, for example `confirmation`.

## Complete it

### 6. Add `Tidepay` with the right shape, and both flows between it and the web shop

Tidepay runs programs and stores of its own. But we do not see them, and we cannot change them. For us it is a box: something goes in, something comes out. What is not ours gets the shape of a stranger.

- Arrows: `Web shop` to `Tidepay` (payment request), and `Tidepay` to `Web shop` (result).

### 7. Add the warehouse: the `Warehouse screen`, the `Warehouse team`, and the two flows of paragraph 6

The people in the warehouse see a list of what they must pack. Again: a program reads the store, and shows something to people. The people themselves are an external entity, although they work here. The program cannot control what they do.

- Add both shapes, then choose `Orders` and draw the first arrow, then the screen and draw the second one.

### 8. Check the diagram again, until no remark is left

Now the grammar is right. This does not mean that the picture is complete. Nora would look at it and say: "What about the test server?" In a real project, you now show the drawing to everybody who runs a part of it.

- Give every arrow a name that says which data moves, and press the button once more.

## Where trust ends

### 9. Now the first **trust boundary**. Name it `Our servers`, and bring everything inside that Harbourline runs itself

Everything inside this box is run by us: we choose the programs, the updates and the people with a key. Whatever comes from outside may be a lie. The box is no wall. It shows where one is needed.

- Inside: Web shop, Orders, Order copies, Nightly copy, Mail sender, Warehouse screen.
- Outside: Customer, Tidepay, Warehouse team.

### 10. The warehouse team is not on the internet, and not in the server room. Draw a second boundary, `Office network`, around the team

The office has guests, private phones and a printer that nobody knows. It deserves more trust than the internet, and less than the server room. So it gets a boundary of its own, and the packing list must cross two lines.

- Choose `Warehouse team`, and in the field `Inside the boundary` choose `Office network`.

### 11. Four flows between the web shop and the outside use the internet. Mark each of them as `Over a public network` and `Encrypted on the way`

Nora writes that you talk to customers and to Tidepay with https. So these arrows go over a public network, and they are encrypted. A small green lock appears beside them. What has no lock is worth a question.

- Tick `Encrypted on the way` and `Over a public network` for each of these four.

### 12. We cannot look into Tidepay and cannot change it. Mark it as `Out of scope`, and write down the reason

Leaving something out is allowed, if you say so. Whoever reads the model in a year should see a decision, not a gap. The arrows to and from Tidepay stay in: what you send there, and whether you believe the answer, is your business.

- For example: `Another company runs it, and the contract says how they protect it.`

### 13. Save the **Report** as a file. Which flow leaves our servers over the internet and is not encrypted?

The report lists every arrow that crosses a boundary, and says whether it is encrypted. Lists show what the eye does not see. One of them goes to people on the internet, and nobody has thought about it. Whether this is bad depends on what stands in the mail.

- Tab `Report`, then `Save as a file`. Read the part about flows across a boundary.
- `NOT encrypted` stands at two arrows. One of them ends in the office, not on the internet.

**Answer:** `Mail sender > Customer`
