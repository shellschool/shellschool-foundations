# Who started whom?

The word processor at the reception has started a hidden program. Read the family tree of the processes, find out what it does and where else it is, and clean two computers in the right order.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/30-security-operations/10-suspicious-program) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The tree

### 1. Open the detection of 14:06 in **Bulkhead**, "Office program starts PowerShell". Which program started `powershell.exe`?

The alert speaks of PowerShell, but the important word is the one above it. A word processor writes letters. It has no reason to start a shell, and even less to hide it.

- In Bulkhead, click on the detection "Office program starts PowerShell with a hidden command". The process tree opens.
- The line of `powershell.exe` is marked. Its parent stands above it, one step to the left.

**Answer:** `docwriter.exe`

### 2. One step further back: which document had Tyler opened?

It began with a click. This is not Tyler's fault: a delivery note at a reception is the most normal thing in the world. That is why it was chosen.

- Click on `docwriter.exe` in the tree, and read the line "Command".
- Behind the program stands the file that it opened.

**Answer:** `Delivery_note_8841.docm`

### 3. The command is encoded so that nobody can read it. The encoded part is in `~/command.txt`. Decode it. From which **domain** does it fetch a file?

Base64 looks like a secret, and is only a costume. You take it off without running anything. The result is one short line, and it tells you where the trail goes on.

- `base64 -d ~/command.txt` decodes. The output looks strange, because every second byte is a zero.
- `iconv` turns UTF-16 into normal text: `base64 -d ~/command.txt | iconv -f UTF-16LE -t UTF-8`.

**Answer:** `cdn-sync.example`

### 4. In the tree there is exactly one program that nobody has signed. What is its name?

The name wants to be boring: "tide-update" sounds like Tidebrowser. But the real updater lies in C:\Program Files and is signed. This one lies in Temp, and nobody vouches for it.

- In the tree, one line has a red edge.
- Click on it. The details show "not signed", and the folder.

**Answer:** `tide-update.exe`

## What does it want?

### 5. It has looked around on the computer and in the network. For the members of which **group** did it ask?

Three questions within five seconds: who am I, who is the boss here, how does the network look? No person types that fast. It is preparing the next step.

- Below `tide-update.exe` there are several small programs. One of them asks about groups.
- Click on `net.exe` and read the command.

**Answer:** `domain admins`

### 6. It wants to be there after a restart, too. Under which name has it made a scheduled task?

If you only end the program now, it is back in half an hour. Look for this door before you begin to clean.

- `schtasks.exe` makes scheduled tasks. Click on it, or open the tab Autostart.
- Behind `/tn` stands the name of the task.

**Answer:** `tide update`

### 7. In **Watchroom**, look at the connections of ws-21 (10.20.4.121) to this domain. Every how many minutes does the program call home?

230 small messages since yesterday, also at night, when nobody sits at the reception. Not people, but a heartbeat. In lab 6 the same rhythm was a friend.

- In Watchroom: `sourcetype=proxy:web src=10.20.4.121 domain=cdn-sync.example`.
- Compare the times of three events that follow each other.

**Answer:** `5`

## Act

### 8. Cut `ws-21` off from the network. Tyler can drink a coffee

One click, and the program calls into the void. It is still running, and all its traces are still there. This is why isolation comes first.

- Confirm it with "Do it".

### 9. Before you end or delete anything on `ws-21`: save the evidence, also what is only in memory

What is in memory may be the only proof: passwords that it has read, commands that it has received. Memory is lost first, so it is saved first.

- Press "Collect evidence".

### 10. Search **all** computers for this file, by its hash. Where else has it run?

The most important question after the first find. The answer is often unpleasant. Better you find it now than somebody else on Friday.

- Click on tide-update.exe in the tree. At the bottom there is a button for the search.
- Or open the page Hunt and paste the SHA-256.

**Answer:** `ws-34`

### 11. How did it get there? From which folder in the network was it started on that second computer?

Nobody sent Alan a mail. He opened a file in a folder that he uses every day, because it was there. So one laptop became two.

- Click on ws-34, then on the program without a signature. Read the line "File".
- On ws-21 you can see at 15:31 how it was written there.

**Answer:** `\\files01\dispatch`

### 12. Clean both computers: isolate the second one as well, lock the file away, and remove what would start it again

Now you know everything that you need: two computers, one file, two tasks. Remove them in one go, so that no part can bring back another one.

- Check: no program without a signature is running any more, and Autostart is empty on both.

### 13. Nobody else shall reach this server. Block the domain or its address in **Watchroom**

Perhaps there is a third document on its way to a fourth person. If the server cannot be reached, the next click leads nowhere.

- Target: `cdn-sync.example`, or `203.0.113.88`.
