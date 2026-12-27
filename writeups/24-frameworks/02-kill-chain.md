# The cyber kill chain

An attack is no single moment. It is a row of steps, and each one needs the one before it. Follow one attack through the logs, from the first look at the website to the stolen contracts, and find out where the chain could have been broken.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/24-frameworks/02-kill-chain) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The steps

### 1. Put the seven steps into the right order: **Sorting Board**, first board

Before you look into the logs, you need the map. Each step is only possible when the one before it has succeeded. So do not try to remember the order. Think it through: what must have happened already?

- Reconnaissance, Weaponization, Delivery, Exploitation, Installation, Command and control, Actions on objectives.

## He looks and sends

### 2. **Reconnaissance.** In the night of 9 November, long after the office had closed, somebody read five pages of the website. From which address?

Everybody may read a website, and that is no attack. But at 22 o'clock most customers of a shipping company are asleep, and five pages in three minutes is quick. Look at the hours in the log.

- The time stands in the brackets: day, month, year, hour.
- `grep '09/Nov/2026:22' ~/case/web.log`

**Answer:** `198.51.100.61`

### 3. Which page did he read first?

The order of the pages tells you what he wanted. Which one did he open first? It tells you why the mail went to Tyler and not to somebody else: on this page stands who works with the cranes.

- The lines of the log are sorted by time. Take the first one of this address.
- `grep '^198.51.100.61' ~/case/web.log | head -1`

**Answer:** `/team.html`

### 4. **Delivery.** On 12 November, a mail with a macro document reached Tyler. At what time?

Three days later the weapon arrives. How do you find it between all the normal mails? Look at the attachments. A delivery note has no reason to contain a program.

- A `.docm` is a document with macros. A `.docx` has none.
- `grep docm ~/case/mail.log`

**Answer:** `08:41`

## He settles in

### 5. **Exploitation.** Which program started PowerShell on his laptop?

Eleven minutes later, Tyler opened the attachment. The file `process.csv` shows which program started which other one. Read it from top to bottom like a story, with the third column as the parent and the fourth as the child.

- `cat ~/case/process.csv`
- Look for the line with powershell.exe in the fourth column. Who stands in the third?

**Answer:** `docwriter.exe`

### 6. **Installation.** Which program did the attacker put into a Run key, so that it starts at every sign-in?

When Tyler switches off his laptop, PowerShell ends. The attacker wants to be there tomorrow as well. So he puts a program into a place that Windows reads at every sign-in. You know it from Windows 101: the Run key.

- Look for `CurrentVersion\Run` in the commands.
- `grep Run ~/case/process.csv`

**Answer:** `tidesvc.exe`

### 7. **Command and control.** Which server did this program ask for orders?

His program is there, but it needs orders. It cannot be called from outside, because the firewall does not let anybody in. So it calls itself, from inside, like every browser does. That is why it stands in the log of the proxy.

- Normal surfing is GET. Programs that send something use POST.
- `grep POST ~/case/proxy.log | head`

**Answer:** `cdn.tide-update.example`

### 8. How many minutes lie between two of these requests?

Look at the times of these requests, one below the other. A person clicks when he wants to. This does not look like a person. Such a rhythm is one of the best signs of a program that calls home.

- `grep POST ~/case/proxy.log | head -5`
- 08:53:10, 09:03:10, 09:13:10 ...

**Answer:** `10`

### 9. **Actions on objectives.** How many bytes left the house in the largest request?

All these requests were small, 312 bytes each. One request is different. The last field shows how many bytes left the house. Sort by this field, and the theft stands at the end.

- `sort -n -k7` sorts by the seventh field, as numbers.
- `sort -n -k7 ~/case/proxy.log | tail -1`

**Answer:** `48210112`

## Look at the whole

### 10. Now put the whole case on the second board, *Our case*

You have a trace for nearly every step. Put them on the second board. One card is about the step that nobody sees: Martin found the time in the properties of the file.

- Reconnaissance: 22:14.
- Weaponization: 23:05.
- Delivery: 08:41.
- Exploitation: 08:52:30.
- Installation: 08:52:51.
- Command and control: from 08:53.
- Actions: both cards of 17 November.

### 11. From the delivery to the theft: how many full days did you have to break the chain?

From the opening of the file to the Run key it took 30 seconds. Nobody can react so fast. But after that, the attacker had time, and so did you. How much?

- Delivery: 12 November, 08:41. Theft: 17 November, 19:31.
- Count the days from the 12th to the 17th.

**Answer:** `5`

### 12. Next year three attacks will come. Choose measures in the **Control Board** so that each of them is stopped, and two measures wait for each

Now turn it round. Three attacks are planned for the next year, each on another way. Look for measures that stop an attack at a step which all three have in common. And because every measure fails sometimes, a second one shall wait behind it.

- Buy `Block unknown and new domains` and `Only allowed programs may start`, together 4,100 pounds.
- Then press `Start the year`.

### 13. Three cases that do not fit well into the chain. Judge them in **Does the chain fit?**

A model is a tool, and every tool is made for something. The chain was made for strangers with malware. Look at three cases, and say honestly where it does not help you.

- Colleague: only the last one.
- Password: no weapon, no malware, no installation.
- Two attacks: installation says nothing about how it was done.
