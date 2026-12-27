# Write it down for the machine

You found the hidden program by hand. The next one must be found while you sleep. Write a detection rule in Sigma, test it against a week of real life, and tune it until only the attack is left.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/12-detection-rules) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read and repair

### 1. Read first. Open the rule **An administrator account was locked**. For which event number does it look?

Reading comes before writing. A rule is short: which log, what must stand there, and how bad is it. You can understand this one without knowing anything about Sigma.

- Page Rules. Click on the title of the rule.
- Look below `selection`.

**Answer:** `4740`

### 2. **Program without a signature, started from Temp** is a draft with a mistake. Press "Test it", read the message, repair it, and switch it on

The most common mistake of all: a name with a missing letter. A SIEM that does not check this would let the rule run for months, and it would never find anything.

- In the condition, write `selection` with an i.
- Then "Test it" again, and "Save and switch on".

## Your own rule

### 3. Now your own rule. It shall find **any shell that DocWriter starts**: the parent is `docwriter.exe`, the program `powershell.exe` or `cmd.exe`. Save it. How many events does it find in seven days?

You put a thought into words: a word processor starts a shell. Two fields, one of them with two possible values. No name of a file, no address, only behaviour.

- "New rule". The frame is already there. You need `ParentImage|endswith` and `Image|endswith`.
- Below `selection`: `ParentImage|endswith: \docwriter.exe`, and below `Image|endswith:` a list with `- \powershell.exe` and `- \cmd.exe`, each two spaces further in.

**Answer:** `16`

### 4. Only one of these is the attack. The others are the same harmless helper of DocWriter each time. Which file does it start?

Fifteen false alerts in a week, and one real one. If you leave it like this, somebody will switch the rule off on Friday, and with it the one real alert.

- Look at the list on the right. What is the same in almost all lines?
- They come from ws-28 and ws-29, Ruth and Simon, with `cmd.exe /c` and a file.

**Answer:** `merge.cmd`

### 5. Take the helper out with a **filter**, so that only the attack is left

Every filter is a hole in the net. This one is as small as it can be: one file in one folder in which normal users may not write.

- Press "Test it": 1 event is left, on ws-21.
- Then save.

### 6. Somebody will get this alert at three in the morning. Complete the rule: a level, `falsepositives`, and tags of ATT&CK

The person who gets this alert does not know you, and has not read this lab. Three lines help: how bad is it, what could it be otherwise, and where can I read more?

- Add `level: high`, below `falsepositives:` the line `  - form letters with another helper`, and below `tags:` the line `  - attack.t1059.001`.
- Save.

### 7. If this rule had been there last week: at what time would it have made its alert on 17 November?

Twelve seconds after the click on the document. A person was at the desk, and could have called Tyler before the program had looked around. That is what a rule is for.

- The list on the right shows the time of each event.
- Or search: `ParentImage=*docwriter.exe Image=*powershell.exe`.

**Answer:** `14:06`

## Better rules

### 8. Repair the rule **Tool for remote control: nc**. It shall look at the name of the program, not for two letters somewhere in the command

You know this rule from lab 7, where it took a document for a weapon. 147 false alerts a week. It asks the wrong question: two letters anywhere, instead of the name of a program.

- Replace the line, press "Test it" (0 events: nobody has used it, good), and save.

### 9. Now something that no single event shows: one address with failed VPN sign-ins for **10 or more different users** within an hour. Write it as a correlation

Now the rule that was missing in lab 9. No single line is suspicious. Only the count is: many different names, one address, one hour.

- The selection stays `action: failure`, `group-by` is `src`, `field` is `user`.
- Test, then save.

### 10. How many **alerts** does this rule make in the seven days, from its 71 events?

71 events, and only two lines in the queue. That is the second reason for correlations: the analyst sees one story, not 71 single lines.

- "Test it", and look at the two numbers on the right.
- The first one is the number of events, the second one the number of alerts.

**Answer:** `2`

### 11. **Several wrong passwords for one account** makes one alert too many: Grace, on Monday. Raise its limit, but only so far that it still finds the attack on `adm-owen`

Grace made four mistakes on a Monday, somebody else made six on an administrator account. The right limit lies between the two. One step further, and the attack is invisible.

- `gte: 5` or `gte: 6`: only adm-owen is left.
- Save.
