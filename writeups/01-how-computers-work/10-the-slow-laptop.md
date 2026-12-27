# Case file: the slow laptop

Mary's laptop is hot, loud and slow. Use everything you have learned to find out why.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/10-the-slow-laptop) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Find it

### 1. Find the process using the most CPU

Start with what is unusual. A busy fan means something is using the processor, so sort the list to bring the greediest process to the top.

- Click **CPU** at the top of the list.
- The first row is now the process that works the hardest.

### 2. Open its details. Check the name, the path and the publisher

Three quick checks tell you a lot: the exact spelling, the folder and the publisher. Read the name one letter at a time.

- Double-click **svch0st.exe**.
- It has a zero instead of the letter o, it is not signed, and it runs from Mary's own folder.

## Look inside

### 3. Look inside the program with the Hex Viewer

Never run a suspicious file to see what it does. Open its folder from Task Manager and look at the bytes instead.

- Right-click **svch0st.exe** and choose **Open in Hex Viewer**.
- It starts with MZ, so it is a program.

### 4. Find the flag in its data

The readable text inside a program often gives away servers, accounts and settings. Search for a word you expect to find.

- Use the search box in the Hex Viewer.
- Search for the word that every flag starts with. Read what stands around it as well: `pool` and `wallet` are strong hints.

**Answer:** `SHELLSCHOOL{one_zero_too_many}`

## Remove it completely

### 5. Stop it, and make sure it stays stopped

Malware often has a helper that restarts it. Look at **Started by** in the details to find out who. End the helper, or the whole tree.

- The parent is **powershell.exe**.
- Right-click it and choose **End process tree**.
- That ends the helper and everything it started.

### 6. Remove the way it starts with the computer

Whatever starts with the computer will come back after a restart. Check the list of start-up apps for something without a publisher.

- Press **Turn off** beside **System Updater**.
- The name sounds official, and the folder gives it away.

### 7. Delete the program

Now that nothing is using the file, you can delete it from its folder.

- Right-click **svch0st.exe** and choose **Delete**.

## Write it down

### 8. Submit the incident report

A finding that nobody can read is a finding that nobody will fix. You can check every answer in the tools you already used.

- svch0st.exe, powershell.exe, docwriter.exe, Updater, 203.0.113.50, a start-up entry called System Updater, mining cryptocurrency.
