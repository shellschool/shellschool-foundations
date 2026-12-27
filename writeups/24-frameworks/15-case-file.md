# Case file: the trial week

A trial week in the early shift of Northgate Foods, and on the third day a supplier calls for help. Read the traces, map them, find the gaps in your own alarms, write a rule, connect the case with another one, and hand over a report. Everything from this module, in one morning.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/15-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The way in

### 1. Read the mail of Larkfield. Then find out in `~/case/web.log`: from which address did somebody ask for `/backup.zip`?

Ruth Larkin has three questions, and no idea of technique. Read her mail first, so that you know for whom you work. Then begin at the edge of the network: the web server. Somebody looked for forgotten files there. A backup that lies around would be a present for him.

- Open the Mailbox, then `cat ~/case/README`.
- `grep '/backup.zip' ~/case/web.log`

**Answer:** `192.0.2.201`

### 2. A few hours later he came back. Which file on the web server runs his commands?

On the evening he only looked. One of his 14 requests got the answer 200: the page for uploads exists. Three hours later he is back. Follow his address through the log and see what he does with this page, and what comes after it.

- `grep '192.0.2.201' ~/case/web.log` shows everything he did.
- After the POST he always asks for the same file, with something behind `?c=`.

**Answer:** `logo2.php`

### 3. Map how he got in: the first three lines of the **Mapping Table**

Now give these three steps their numbers. Ask for the goal each time. First he is still outside and only looks. Then he uses a hole. Then something stays on the server.

- `T1595.003` (or `.002`), `T1190` and `T1505.003`.

## On the server

### 4. Map how he looked around and settled in: lines four to seven

He is on the web server, and works quickly: less than ten minutes for four things. He looks around, brings his own tool, makes sure that it starts again and again, and finds a password. Compare `web.log`, `process.csv` and `crontab.txt`.

- `T1087.001`, `T1105`, `T1053.003` and `T1552.001`.

### 5. Map the way to the data: the last three lines

A day later, at two in the morning, he goes on. With the password from config.php he gets to the server that he wanted from the beginning. The last three lines are the way to the data and out of the house.

- `T1021.004`, `T1560.001` and `T1041`.

## What about us?

### 6. Make a layer from your table, and open it in the **Coverage Map** together with the alarms of Northgate

Now comes the part for which Alison gave you this case. Larkfield is a supplier, and Northgate also has a web shop. Would you have noticed the same attack? Put both sheets on the map: what he did, and what your alarms see.

- Open `larkfield.json`, then a new tab, then `northgate.json`.

### 7. Create the layer `gaps`: everything that he did, and that Northgate would not notice

You know this step from lab 5. One layer shows what he did, the other one what you notice. Take one away from the other, and what remains is the list of your homework.

- Name `gaps`, expression `a and not b`, if a is larkfield.
- Otherwise `b and not a`.

### 8. How many gaps are there?

Count them. Alison will ask for the number, and it also belongs in the report. In the picture some of them are folded in, so better count in the file, or read the line at the bottom right and think.

- The new layer also has entries with the score 0. Do not count these.
- Save the layer, then `jq '[.techniques[] | select(.score == 1)] | length' ~/layers/gaps.json`

**Answer:** `7`

### 9. Close one of them. **Rule Bench**: find all four commands of the web shell, without a false alarm

Seven gaps, and time for one. The web shell is a good choice: it stands at the beginning, and nearly all attackers of websites use one. Write the rule. But the shop itself also starts a shell now and then, for a harmless reason.

- Exception: `command contains /usr/bin/convert`.
- Then run the rule.

## Hand it over

### 10. The association has collected three other cases in `~/association`. In which one was the same server used?

One more question before you write: does this case stand alone? The association has three reports. Take the trace that is rarest: his server. A tool such as curl would connect you with half of the world.

- `grep` with `-l` shows the files in which something stands.
- `grep -l 203.0.113.80 ~/association/*.txt`

**Answer:** `moorfield`

### 11. Answer Ruth and the others: four decisions in **What follows from it?**

Ruth wants to know what she shall do now. The management wants one word. And the other members want to know what to look for. Four decisions, and for each of them you have learned something in this module.

- Take the server off the network, save its disk, lock the account.
- Only signed-in users, only pictures, nothing runs.
- `Detect`.
- Draft `B`.

### 12. Write the **Incident Report**

Now bring everything together on one page. You have the table, the times, the gaps and the other case. Take care with the last field: there it shows whether somebody can live with "not known".

- Upload page.
- `logo2.php`.
- `stock`.
- `25` hours.
- `3`.
- Not known, the same server was seen at Moorfield Crane Hire.

### 13. Alison has one last question. Answer her in the **Mailbox**

The report is on its way, and Ruth has said thank you. Then Alison asks a small question that she asks everybody. There is no trick in it. But the answer tells her whether you will be better in the next case than in this one.

- `Ask earlier, and write down from the beginning`
