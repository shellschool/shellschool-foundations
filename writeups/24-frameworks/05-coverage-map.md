# A map of what you can see

Northgate Foods wants to know which attacks you would notice. Colour the ATT&CK matrix with your own alarms, put the ways of the attackers over it, and let the map show you the holes. Then find an honest sentence for it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/05-coverage-map) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Their sheet

### 1. Open the layer of the harbour association, `~/layers/carriers.json`, in the **Coverage Map**

The harbour association has done good work: it read the reports of four members and coloured every way of attack that was used. Put this sheet on the map first. It answers the question what you have to expect.

- Press `Open` beside `~/layers/carriers.json`.

### 2. How many techniques were seen in the attacks on carriers?

The coloured fields are spread over the whole matrix, and some of them are hidden below their parents. You could search for them with your eyes. But behind the picture is a file, and a file can be counted.

- The list in the file is called `techniques`.
- `jq '.techniques | length' ~/layers/carriers.json`

**Answer:** `18`

### 3. Hold the mouse over a coloured field, or read the file: how many of the four members have met T1105, Ingress Tool Transfer?

A colour says yes or no. The comment says why. The association has written into each field how many members met this way of attack. T1105 stands for loading a tool from outside. Fields with a comment have a yellow underline.

- T1105 is called Ingress Tool Transfer. It stands in the column Command and Control.
- Hold the mouse over it, or ask the file: `jq '.techniques[] | select(.techniqueID == "T1105")' ~/layers/carriers.json`

**Answer:** `3`

## Our sheet

### 4. Now your own layer. Create a new one, and call it `ours`

Now the other side: what would you notice yourselves? For this you make a second sheet. Its name matters, because soon there will be several of them open, and nobody remembers what "layer1" was.

- Write `ours` into the field `Layer name`, and leave it with Tab or Enter.

### 5. Give all eight techniques from `~/alarms/README` the score 1

Martin has written down eight alarms, each with its number. Select all eight, then give them the score 1 together. The search is the quickest way, because you do not have to look for the fields in the matrix.

- When eight fields are selected, press `Scoring` in the group technique controls, write 1, and press `Apply`.

### 6. The colours are made for scores from 0 to 100. Change the high value to 1, and look at your fields

Your fields look red, as if something were wrong. The reason: a new layer expects scores from 0 to 100, and 1 is very near to 0. Tell the map what your numbers mean.

- Write 1 into `High value` and leave the field with Tab.

### 7. One of the alarms has a limit. Write a comment with the word *servers* into this field

Read the README once more. One alarm does not work everywhere. If you say nothing, your map tells a lie, although every single field is right. A comment is enough to repair it.

- Press `Comment` in the group technique controls, write "only on the servers", and press `Apply`.

### 8. Save the layer. Which version of ATT&CK does the file name, in `versions`?

Save your sheet, so that others can use it. Then look into the file. It remembers with which version of ATT&CK it was made. This one line saves somebody a lot of trouble in two years.

- The button `Download layer as JSON` is in the group layer controls.
- `jq .versions ~/layers/ours.json`

**Answer:** `20`

## One over the other

### 9. Create a layer from both: all techniques that carriers have met and that you do *not* notice. Call it `gaps`

Now put both sheets over each other. You want to see what remains when you take away everything that you notice. Look at the letters in the tabs: the sheet of the association is probably a, yours is b.

- Name `gaps`, score expression `a and not b`, then `Create`.
- If your letters are different, use yours.

### 10. Save it, and count with `jq`: how many gaps have the score 1?

How large is the hole? For the answer to Northgate you need a number. Watch out: the new layer also has entries with the score 0, for everything that you notice already.

- Save the layer `gaps` first.
- `jq '[.techniques[] | select(.score == 1)] | length' ~/layers/gaps.json`

**Answer:** `12`

### 11. Martin has a layer from 2025, `martin-2025.json`. When you open it, one number is missing. What is its number today?

Martin made a sheet a year ago with his wishes. When you open it, the program complains: one number does not exist any more. The wish behind it is still a good one, so find its new number.

- Open `martin-2025.json` and read the message. Or compare the file with ATT&CK yourself.
- The missing number is T1070.001. Search for it in the Technique Library.

**Answer:** `T1685.005`

## What we say about it

### 12. Which source of data closes the most gaps? And what does one coloured field mean? Answer the first and the last question in **Decisions**

Twelve gaps, and money for one thing. The map does not decide for you, but it asks the right question: which data would make most of these ways visible? And before you show the map to anybody, think about what one coloured field promises.

- Starts of programs on all laptops, with the command line.
- And for the last entry: a comment in the field, or a lower score.

### 13. Choose the sentence for Northgate Foods in **Decisions**

Four drafts lie on the table. One promises everything, one says nothing, one uses a number in a wrong way, and one is honest. The security team of Northgate reads such letters every week. They know the difference.

- Send `Draft B`.
