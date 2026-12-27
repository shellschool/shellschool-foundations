# Case file: one night shift

Friday, five to ten in the evening. You are alone until six. Most of what comes in is nothing. One small line about a service account is the end of a story that began an hour earlier, and somebody is trying to delete the backups.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/16-night-shift) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Quiet

### 1. Your shift begins. Read `~/tonight.txt`. Then press **Wait for the next alert** on the page Alerts, and decide about the first one, A-2501

Most of a night is this: small things with a small reason. Take them seriously all the same, because the habit of looking is what you need two hours later.

- "Benign positive", for example `Own laptop, he works late, signed in at 22:10`.

## Something is wrong

### 2. Wait for the next one: `svc-backup`, an account of a program, has signed in from the address 10.20.4.123. Whose computer is that? Give its name

One line, half past eleven at night. A program has no laptop. So somebody else is using its name. You have the end of a thread in your hand. Now pull.

- "Wait for the next alert", and open A-2502.
- Click on the address 10.20.4.123.

**Answer:** `ws-23`

### 3. What did this account try to delete on `backup01`? Give the first folder

Now you know that this is no accident and no small thing. Nobody deletes backups for fun. It is the last step before something much worse.

- "Look at the events" in A-2502. There are lines of `sudo` on backup01.
- The field `command` shows what was tried. The older line is at 23:32:15.

**Answer:** `/backups/files01`

### 4. Look at this laptop in **Bulkhead**. Which program without a signature is running there?

The laptop has not reported anything yet, but its events are there. It stands at the quay, where the wireless network is weak. A sensor can be late. That does not mean that it saw nothing.

- Bulkhead, page Computers, ws-23.
- In the list there is one program with the mark "not signed". Click on it to see the tree.

**Answer:** `berth-view.exe`

### 5. How did it get to the account of the backup? In the tree there is a Windows program that lists for which computers Windows has stored a password. Which one?

In summer, somebody was in a hurry and let Windows remember a password. For four months it lay there and harmed nobody. Tonight it was the bridge from a laptop to the most important server.

- Look at the small programs below berth-view.exe.
- One of them is not in the tree of lab 10. Its command ends with `/list`.

**Answer:** `cmdkey.exe`

## Stop him

### 6. Cut the laptop off, and save the evidence before you do anything else on it

Does the crane need this laptop? You have looked it up at ten o'clock: no, it has a controller of its own. This is why one reads such lists before anything happens.

- Then "Collect evidence", before you end or lock away anything.

### 7. The stolen account still works, on every server. Lock it, although you know what else depends on it

The laptop is cut off, but the password is not. Whoever has it can come through the VPN, or from another laptop. So this account must go. In two and a half hours somebody will miss it. Remember that.

- "Lock an account, close its sessions", target `svc-backup`.

### 8. Three people have got the mail with the document. Search all computers for the **program** (hash or name). On how many **other** laptops has it run?

A result of zero is a result, too, if you have really looked. Write it down: "searched on all laptops, found only on ws-23".

- In Bulkhead, click on berth-view.exe, "Search all computers for this file".
- Or the page Hunt, and `berth-view.exe`.

**Answer:** `0`

### 9. Block the server of the attacker, and take his mails out of the mailboxes

Alan was careful. Nancy will read her mails tomorrow at breakfast. She must not find this one.

- "Respond...", "Take mails from a sender out of all mailboxes": `crane-servlce.example`.
- With an l.

### 10. One story, one case: put A-2502, A-2503 and A-2504 into it, severity critical, and add the laptop, the account and the domain as indicators

Three alerts, three different logs, no common word in their titles. Only you know that they are one story. If you go home without writing it down, nobody knows it.

- Under "Indicators and people", add `ws-23`, `svc-backup` and `berth-plan.example`.

## Until morning

### 11. The night goes on. Wait for the others, and decide about A-2505 (the website) and A-2508 (Ruth)

It is hard to look carefully at small things after a big one. That is exactly when mistakes happen. Two alerts, two questions: did it work, and was it expected?

- A-2505: "True positive", `Two attempts, both refused with 400`.
- A-2508: "Benign positive", `She is in Boston, address of a hotel`.

### 12. At 02:45 there is an alert that you have caused yourself. Close it, and tell Owen in the **Mailbox** what he must do

There it is, the price. Three hours ago you decided this, and it was right. Now it needs a second half: the backup must run all the same, tonight, and without the old password.

- Owen: "New password, run it by hand now, and check yesterday's copies".

### 13. Six o'clock. Hand over to Daniel, page **Shift**

Daniel has slept well and knows nothing. In four lines he must be able to go on. And you must be able to sleep.

- State: `ws-23 isolated, svc-backup locked, domain blocked, evidence saved`.
- Next: `Ask Owen whether the backup is complete, ws-23 stays isolated until he sets it up again`.
- Who: `Daniel, with Owen`.
- Until: `08:00`.
- To watch: `The backup runs by hand until 05:10`.

### 14. Last thing before you sleep: the **Incident Report**

The night in nine lines. For Mary, the last one is the most important: what must change? Not a person, but a password on a laptop.

- A document in a mail, ws-23, 22:29, svc-backup, Delete the backups, No (sudo refused), 64, The backup did not run at 02:00, No passwords of service accounts on laptops.
