# Pain and diamonds

You block the address of an attacker, and tomorrow he has another one. Find out which of your alarms really hurt him. Then use the second classic of this work, the diamond, and discover that three companies were attacked by the same hand.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/07-pain-and-diamond) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What hurts him?

### 1. Do as Martin did: in the **Pyramid of Pain**, block only *Hash values*, and let three waves come

Martin did what nearly everybody does first: he took the fingerprint of the file and blocked it. Do exactly the same here, and look at what the attacker does. The clock at the top shows how much work each side has.

- After every wave, the log on the right says what happened.

### 2. How many of these three waves got through?

The first wave was stopped, and Martin was happy. Then the attacker changed one byte. How long did he need for that, and how long did your block help you?

- The clock at the top has a field `Got through`.
- The first wave was stopped, the second and the third had another fingerprint.

**Answer:** `2`

### 3. Ten things that Martin knows. Sort them by level on the **Sorting Board**

What else do you know about him? Quite a lot. Ten things lie on the board. For each of them ask only one question: what must he do, if you recognise it from now on?

- SHA-256 and MD5: hash values.
- The number and the block: IP addresses. cdn...: domain names.
- Mozila and the folder: artefacts. kit.exe in all versions: tools.
- The last two: TTPs.

### 4. Start again, and find the block after which the attacker gives up

Start again, and choose better this time. You have two places. Somewhere in this pyramid is a level that costs him so much that he would rather look for another victim.

- Click on `TTPs`, then let a wave come.
- A second level beside it does no harm.

### 5. How many days does he need to learn a new way of working? The log on the right says it

Compare the two sides. Your rule for this way of working was the most expensive one for you, sixteen hours. But look at what he would have to invest. The log beside the pyramid has the number.

- Look at the last line in the log on the right.
- "He needs ... days to change that."

**Answer:** `21`

## Four corners

### 6. Now the **Diamond**. Describe the attack on Harbourline: put the five values to the four corners

Now another view. Forget the order of events, and look at a single one: the night at Harbourline. Five facts are known. Put each of them to its corner. Then you see what you know, and where your picture is still empty.

- `Laptop WS-12`: Victim.
- `203.0.113.50`: Infrastructure.
- `kit.exe` and `tar.exe`: Capability.
- `Works between 01:00 and 03:00`: Adversary.

### 7. Go on from the corner Infrastructure: in how many attacks was `203.0.113.50` used?

You stand on the corner Infrastructure. One server, one address. Now turn round and ask the other way: who else has met this server? The harbour association has collected the reports of its members.

- Press the small magnifying glass beside `203.0.113.50`, or write the address into the field `Pivot` on the left.
- In the terminal: `grep -l 203.0.113.50 ~/events/*.txt`

**Answer:** `2`

### 8. Follow the trail: which third company was attacked over a domain that the second one had met?

A new event has appeared in your list. It has a trace that Harbourline did not have: a domain. So do the same thing again from there. This is how investigators find attacks of which nobody knew that they belong together.

- Click on `Calder Marine` and look at its values.
- Search for `cdn.tide-update.example`.

**Answer:** `Seaham`

### 9. Pivot on `tar.exe` as well. Which company appears now?

It works so well that you go on with every value. Try tar.exe. A new company appears. Read its report carefully before you are happy.

- Search for `tar.exe` in the field `Pivot`.
- In the terminal: `grep -l tar.exe ~/events/*.txt`

**Answer:** `Fernhill`

### 10. Does this company belong to the same case? Judge it in **What follows from it?**

Two attacks, the same tool. A tempting thought: the fourth victim of the same group! But look at which tool it is, at the time of the day, and at who has admitted it.

- No.
- What everybody has connects nobody.

## What we do with it

### 11. Two more questions: who was it, and what do we pass on?

Two people wait for an answer. Mary wants a name, because the newspaper always has one. And the other members want to know what to look for. In both cases, say what you know, and mark what you do not know.

- Mary: three attacks belong together, who sits behind them we do not know.
- Warning: draft `B`.

### 12. Four models, six questions. Sort the second board

You have met four ways to look at an attack in the last labs. None of them is the best one. Sort six questions, and you will know which one to take next time.

- How far: Kill chain.
- How exactly, and which ways we do not notice: ATT&CK.
- Which values are worth the work: Pyramid of Pain.
- The same people, and what else has used this server: Diamond.
