# A report that others can use

Martin has written a report about the night on WS-12. It is honest, angry, full of old numbers, and with live links to the attacker. Turn it into something that a manager, a partner and a colleague can work with.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/10-attack-report) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The draft

### 1. Read the draft of Martin, `~/report/draft.md`

Martin wrote this at four in the afternoon after a bad night, and it shows. Read it once like Mary, once like the security team of Northgate, and once like somebody who shall repair the laptop. What is missing for each of them?

```
cat ~/report/draft.md
```

### 2. What does a good finding look like? Choose the best of three versions in **Before it goes out**

There are two ways to use ATT&CK badly: only numbers, or no numbers at all. Three versions of the same finding lie on the table. Look for the one with which another team could check whether the same thing happened to them.

- Version `C`.

### 3. Repair the table: four numbers in the **Mapping Table** are wrong or old

Now the numbers. Martin wrote them down from memory, and he learned them two years ago. A wrong number is worse than none, because the reader looks for the wrong thing. Four of nine must be corrected. Read each line and ask for the goal.

- `T1110.001`, `T1133`, `T1685` and `T1567.002`.

### 4. Make a Markdown table from `mapping.csv`, with time, number and name, and write it into `~/report/table.md`

A table in the report gives the overview in ten seconds. The Mapping Table has saved your corrected version as CSV. Let the computer turn it into Markdown, because whoever types numbers by hand makes mistakes.

```
echo '| Time | Technique | Name |' > ~/report/table.md
echo '|---|---|---|' >> ~/report/table.md
awk -F, 'NR > 1 {print "| " $1 " | " $2 " | " $3 " |"}' ~/report/mapping.csv >> ~/report/table.md
```

## What can go out

### 5. Recommendations come from the mitigations. Which one is listed for the guessed password *and* for the open door?

"More security", writes Martin at the end. Mary cannot order that anywhere. Look for a measure that helps against the first two steps at once: the guessed password, and the service that was open. Both pages have a list.

- Open T1110.001 in the library and scroll to `Mitigations`. Then do the same with T1133.
- Only one number stands in both lists.

**Answer:** `M1032`

### 6. Make the addresses harmless, so that nobody can click on them: write a defanged copy into `~/report/iocs.txt`

The addresses of the attacker must go out, because the others shall look for them. But as they stand there, every mail program makes links of them. Pull their teeth: `http` becomes `hxxp`, and points get brackets.

```
sed 's/http/hxxp/; s/\./[.]/g' ~/report/iocs-raw.txt > ~/report/iocs.txt
```

### 7. Write `~/report/final.md`: the text of the draft, but without blaming anybody. No *Martin*, no *stupid*, no *as always*, and the router stays in

Martin is angry with himself, and a little with Mary. In the report this helps nobody. What was the cause? A rule in the router that nobody else has checked. Make a new file, `final.md`, in which this stands, and in which no person is blamed.

```
sed 's/Martin made a stupid mistake in the router/A wrong rule in the router was not noticed/; s/ as always//' ~/report/draft.md > ~/report/final.md
```

### 8. In `final.md`, the live links must go as well. Defang them there too

The report itself has two live links as well. In a normal text you cannot put brackets around every full stop, or it becomes unreadable. It is enough here to change the beginning of the address.

```
sed -i 's/http/hxxp/g' ~/report/final.md
```

## How sure, and for whom

### 9. *This was certainly a foreign state.* What may stand there instead?

"This was certainly a foreign state." It sounds strong, and it is the weakest sentence of the whole report. If a reader asks "how do you know that?", there is no answer. Look at what you really know.

- The second one: it is likely that it belongs together with Calder Marine, because address and tool are the same.
- Who sits behind it, we do not know.

### 10. Take the sentence with *certainly* out of `final.md`, and write which version of ATT&CK you used

Now bring your report into order. The sentence with "certainly" goes out. And a line comes in that will save somebody a lot of time in two years: with which version of ATT&CK did you work?

```
sed -i '/certainly/d' ~/report/final.md
echo 'Mapped to MITRE ATT&CK for Enterprise, version 20.2.' >> ~/report/final.md
```

### 11. Three versions for three readers. Give each one its **TLP** label

Three readers get three versions. Each of them must know how far he may pass it on. If nobody says anything, one of them puts it on a website, and another one does not even dare to tell his own boss.

- Association: `TLP:GREEN`.
- Northgate: `TLP:AMBER`.
- Meeting: `TLP:RED`.

### 12. Now page 1 for Mary: fill in the **Incident Report**

At last the page that is written at the end and read at the beginning. Mary has two minutes. No numbers of techniques, no jargon. What happened, how, how long, what we did not see, and what comes first.

- Got into the laptop and stole documents.
- Open remote access with a guessed password.
- `25` minutes.
- `0` steps noticed.
- Second proof first, and close it to the internet.
