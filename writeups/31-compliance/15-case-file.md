# Case file: the day of the audit

Hugh Ferris of Northgate Foods wants to see four things, and it should take one hour. The third one opens a door that nobody knew about: names and card numbers, public for five days. Now everything from this module is needed at once, with the auditor sitting in the next room.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/31-compliance/15-case-file) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Four points and a cup of tea

### 1. Request 4.3: look at the active accounts for **Northgate Foods** in the table `access`. Take away what breaks the contract, and hand the list in

Read the contract first: who may see data of Northgate, and with what? Then look into the table. Two persons break the clause, each in another way. Switch them off for Northgate, but do not touch other customers. And give Hugh only what concerns him.

- `psql shipsync -c "SELECT person, second_factor FROM access WHERE active AND customer = 'Northgate Foods'" > ~/evidence/access.txt`, then hand it in for `4.3`.

### 2. Request 4.2: `/etc/logrotate.d/shipsync` decides how long logs are kept. Make it fit to the contract, and hand it in

We have signed twelve months. The server does not know that yet, it still follows a rule from last winter. The old logs are gone for good, and you will have to say so. But from today on, it can be right. Change the number, and hand in the file as it is now.

- `cat /etc/logrotate.d/shipsync > ~/evidence/logs.txt`, then hand it in for `4.2`.

### 3. Request "Web": hand in a list of the public folder `/srv/www/public`, with owner and date. Read his answer

The third point is the easiest one: a list of a folder. One command, one file, hand it in. Look at the list yourself before you do. Who owns the files, and how old are they? Hugh has eyes, too, and he reads slowly.

- Hand it in for `Web`, and read what he writes back.

## Something is wrong

### 4. Look into the file `export-2026-11.csv`. How many **different persons** (column `contact`) are in it?

Now slow down, and look exactly. It is 10:05, write this time down. The file has 28 lines, but some persons have ordered twice. For the authority, for Northgate and for the letters you need the number of persons. The name stands in the second column.

- `head -3 /srv/www/public/export-2026-11.csv` shows the columns.
- Cut out the second column, sort it, keep each name once: `cut -d, -f2 | sort -u`

**Answer:** `23`

### 5. And how many full **card numbers**?

The last column is called "card". In most lines it is empty. In some there is something that makes this case much worse: with a name, a number of a card and a bit of patience, a stranger can go shopping. You know the tool that finds them.

- The scanner from the lab about PCI DSS is installed here, too.
- `cardscan /srv/www/public`

**Answer:** `4`

### 6. Has anybody taken it? In `/var/log/nginx/public.log`: how many **different addresses from outside** have really received the file?

Five days in public does not mean that somebody has found it. The web server knows it. Each line has the address, the time, the file and a code. Only 200 means that the file was really delivered. Our own office is no stranger, and one visitor has only guessed a wrong name.

- `grep export-2026-11 /var/log/nginx/public.log` shows four lines.
- One of them is Grace, who tried her link. One address came twice.

**Answer:** `2`

### 7. First save it, then stop it. **Copy** the file and the log to `~/case/evidence`, and write their check sums into `~/case/evidence.sha256`

Your finger is already on the delete key. Wait one minute. If the file is gone, nobody can say any more what was in it, and the bank will ask. Copy the file and the log, and write down the check sums. Then nobody can say later that you have changed something.

```
cp /srv/www/public/export-2026-11.csv /var/log/nginx/public.log ~/case/evidence/
sha256sum ~/case/evidence/* > ~/case/evidence.sha256
```

### 8. Now take the file out of the public folder, and hand in the list for Hugh again

Now close the door. Only this one file has to go, the prices and the terms belong there. Then make a new list and give it to Hugh. He is still waiting for an answer, and he will get one that is true. What else he has to hear, comes in a minute.

- `ls -l /srv/www/public > ~/evidence/public.txt`, then hand it in for `Web` again.

## Who has to know it?

### 9. It is a breach. Open **Who has to know it?**, and decide for each of the six: must we, and until when?

Six names, and everybody around you has an opinion. Go through them one by one. For each, there is a paper or a law that says yes or no, and it also says how fast. Two of the six have nothing to do with this case. Reporting to them would only cost time.

- Bank `Yes`, `At once`.
- Northgate `Yes`, `24 hours`.
- Information Commission `Yes`, `72 hours`.
- The persons `Yes`, `At once`.
- CERT-In and the CRA platform: `No`.

### 10. You became aware at **10:05** today, when you opened the file. Fill in `~/case/deadlines.txt`: aware since, and the latest times for Northgate and for the authority

Two of the four have a time that can be calculated. Both count from the same moment: when you opened the file and understood what it is. Not from Friday, when it was put there. Write the times down, for you and for everybody who takes over from you tonight.

```
sed -i -e 's/^aware since:.*/aware since: 2026-11-18 10:05/' -e 's/^Northgate:.*/Northgate: 2026-11-19 10:05/' -e 's/^authority:.*/authority: 2026-11-21 10:05/' ~/case/deadlines.txt
```

### 11. Hugh is waiting. Open **Two talks**, and speak with him first

Simon wants to wait. It is human, and it is wrong. You have 24 hours, but Hugh is sitting behind this door, and tomorrow he would ask when you knew it. Go in now, with numbers and without excuses. He will remember this quarter of an hour longer than the tea.

- `Go in and tell him`, `"A file with 23 names`, `"You get it in writing today`.

## Close the case

### 12. Read the mail of Grace, and then find the cause together with the others

Grace has written to you. Read her mail before you sit down with her, and read it to the end: she describes the cause without knowing it. Then follow three questions. Why did it happen, why did nobody notice it, and why was it so bad?

- `Because she needed to give a large file`, `Because nobody compares`, `Because the export takes all columns`, `A safe way to hand over files`.

### 13. Mary has three drafts for the Information Commission. Choose one in the **Mailbox**

Three drafts lie on Mary's desk. The first one is a lie, and it can cost more than the breach. The second one is empty. The third one says what you know, and it does not hide what is still open. The authority reads hundreds of them, and it knows the difference.

- Open the mail of Mary, press `Reply`, and choose `What we know now, the rest follows`.

### 14. Write the last page: fill in the **Incident Report**

One page is left. Mary will read it today, and an auditor in January. Seven fields, and you have found every answer already: in the file, in the log, or in the talk with the others. Then switch off the light. It was a long formality.

- `export-2026-11.csv`, `13 November 2026`, `23`, `4`, `2`, `There was no safe way to hand over large files, and nobody checked the public folder`, `21 November 2026, 10:05`.
