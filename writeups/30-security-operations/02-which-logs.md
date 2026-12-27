# Which logs do we have?

You can only find what somebody has written down. Learn which log answers which question, find the computer that has gone silent, and close the worst blind spots with a small budget.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/02-which-logs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who has stopped talking?

### 1. Open **Sources** in Watchroom. One computer has gone silent. Which one?

Before you trust a search, check that everybody still talks. A silent source makes no noise and no alert. That is what makes it dangerous.

- The page Sources puts the silent ones on top, with a red mark.
- Its last line came days ago, and the others talked minutes ago.

**Answer:** `fin01`

### 2. When did its last line come?

Write the time down exactly. From this minute on you are blind for this server, and in a report you must say so.

- Click on fin01 in the list.
- The line "Last line" shows date and time.

**Answer:** `2026-11-15 02:17:01`

### 3. What do you know about this server now, and what do you do first? **Case Files**, "A computer has gone silent"

The invoice server is one of the most valuable ones. It may be a stopped service, or it may be somebody who did not want to be seen. From here you cannot know.

- "I cannot say anything about this server since that night", and "Call the owner of the server today, and check the server itself".

## Which log knows it?

### 4. "Which log knows it?": six questions, six logs

Every log is a witness who saw only one corner of the street. Good analysts know which witness to ask, and do not ask the wrong ones.

- Passwords: Sign-in log.
- DocWriter: Process log. /prices: Web server log.
- False invoice: Mail gateway.
- Gigabytes: Firewall.
- Name: DNS log.

### 5. Now use them. On 16 November at 13:39, Owen started a script with his administrator account `adm-owen`. What is the name of the file?

Started programs of administrators are worth a look: this is normal work, and an attacker who has stolen the account would look nearly the same. Knowing the normal scripts helps you to see the strange one.

- Which index has started programs? The lesson has an example with this account.
- Search `user=adm-owen EventID=1` in the last 7 days, and find 16 November, 13:39.

**Answer:** `user-report.ps1`

### 6. Lily has a complaint of a customer, see the **Mailbox**. Which page showed the error?

A complaint without details is normal. The log has the details, if you know the time. The error rate of a web server is also an early sign of attacks, as you will see in lab 11.

- The mail says Monday, 16 November, a minute or two after 17:00.
- Search `index=web status=500` in the last 7 days. Which one has this time?

**Answer:** `/prices`

### 7. How often did a computer ask for a name that does not exist, yesterday? The answer in the log is then `NXDOMAIN`

**NXDOMAIN** means "this name does not exist". Most of them are typing errors. Hundreds of them from one computer are a sign of malware that tries out names.

- You need the DNS log. It is in the index `network`. Choose the time range Yesterday.
- Search `index=network answer=NXDOMAIN`. The number of events stands above the bars.

**Answer:** `9`

## How well do we see?

### 8. The laptops report every started program (`sourcetype=win:sysmon`). How many started programs of `dc01` are there in the last 7 days?

This is the most dangerous number in a SOC. Zero events, but not because it is quiet: this server does not send its started programs at all. And it holds the passwords of everybody.

- Search `sourcetype=win:sysmon host=dc01` in the last 7 days.
- Compare with `sourcetype=win:sysmon host=ws-25`. There is a lot.

**Answer:** `0`

### 9. How far back can you look? On which day was the oldest line written that Watchroom still has?

Watchroom keeps one week for Harbourline. If an attack began earlier, its beginning is gone. Now you know what to say when Mary asks "how did they get in?".

- Choose the time range All time.
- Search `* | stats earliest(_time) as _time`.

**Answer:** `2026-11-11`

### 10. Logs cost money by size. Which index has the most events in the last 7 days?

The biggest box is rarely the most useful one. But it is the one that you pay for. When money is short, look here first for lines that nobody has ever needed.

- `top` counts the values of a field and puts the biggest one first.
- Search `* | top index` in the last 7 days.

**Answer:** `network`

### 11. Martin has four questions that nobody can answer today, see the **Mailbox**. In **Sources**, connect what you need for them, with at most 8 GB a day

You do not need everything. You need answers. For each of the four questions there is one source in the list, and together they fit into the budget.

- Connect "Started programs on dc01", "Sign-ins to the mail in the browser", "Audit log of Tallybook on fin01" and "Crane controller, through its gateway".
- That is 6 GB.

### 12. Some things must never stand in a log. **Case Files**, "What must not be in a log?"

A log is read by many people and copied to many places. Treat it as if a stranger could read it one day, and then write only what this stranger may know.

- Line 1 is good.
- Lines 2 and 3 must be changed.
- Instead of the card number: the order number, and at most the last four digits.
