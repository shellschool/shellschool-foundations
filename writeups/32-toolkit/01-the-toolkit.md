# What belongs in a toolkit

Take over a tool collection, clean it up, learn the rules for using it, and build a guard that refuses every target without permission.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/01-the-toolkit) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is on this computer?

### 1. Read `inventory.csv`. How many tools have the purpose `recon`?

Before you use a tool collection, you have to know it. The inventory is a CSV file: one line for each tool, the columns separated by commas. **Recon** is short for reconnaissance, the first look at a target.

- `cat inventory.csv` shows the whole table. The second column is the purpose.
- Count the lines with `recon` as the purpose. `grep -c` counts for you.

**Answer:** `3`

### 2. Which tool must not be used for paid work, because of its licence?

A licence is a contract. "Free" often means free for private use. You are paid by a client, so such a tool can cause a bill or a court case for your firm.

- Look at the column `licence`.
- One licence says that it is not for commercial use.

**Answer:** `formtide`

### 3. Which tool has had no update for the longest time?

A tool without updates may still work, but nobody repairs its mistakes. Look for a follower, or read its source before you trust it.

- The date is in the last column, written so that sorting works: year first.
- `sort -t, -k6 inventory.csv` sorts by the sixth column.

**Answer:** `mooring`

### 4. Compare the folder `bin` with the inventory. Besides `guard`, one program is on no list. Which one?

Now the other way round: what lies on the disk that nobody has written down? That is how you find forgotten things, and unwanted ones.

- `ls bin` shows the programs. Search for each name in the inventory.
- A loop can do it: for every file in `bin`, ask `grep -q "^name," inventory.csv`.

**Answer:** `quickfix`

### 5. Read it, but do not start it. From which address does it fetch a program that it runs unseen?

Curiosity is good, but not by starting it. A script is a text, so read it.

- Use `cat` with the path `bin/quickfix`.
- The last line fetches something with `curl` and gives it straight to `bash`.

**Answer:** `203.0.113.66`

### 6. Nobody knows this program, and nobody should. Delete it

Nobody can say what it does, so it has no place on a computer that will hold the data of clients. If it had ever been started, you would rebuild the whole machine. Lab 14 shows how.

```
rm bin/quickfix
```

## The rules

### 7. **Case Desk**, `May I?`: decide the eight situations

Eight situations, as they really happen. Think of one question each time: who owns this system, and has that person agreed?

- Yes: your own virtual machine, and reading the documentation.
- No: the password of a friend, and keeping access.
- All others: only with written permission.

### 8. Now a real job. Read `~/northpier/permission.txt`. On which day does the permission end?

A permission has a beginning and an end. One day later, the same scan is an attack.

- Read the file with `cat ~/northpier/permission.txt`.
- Look for the line that begins with `Until`.

**Answer:** `2026-11-27`

## The guard

### 9. Simon has typed a list of targets, `~/northpier/targets.txt`. One address is not in `scope.txt`. Which one?

Compare two lists by eye, and you will see what you expect. A computer sees what is there.

- You need the lines of `targets.txt` that are **not** in `scope.txt`.
- `grep` can take its search words from a file with `-f`, and turn the result round with `-v`.

**Answer:** `198.51.100.48`

### 10. Repair `bin/guard`: if the address is not in the scope, it must say no and end with an exit code that is not 0

At the moment, the guard says yes to everything. It must look into the scope, and it must answer with an **exit code**: 0 for yes, 1 for no. Other programs read only that number.

```
printf '#!/bin/bash\nscope=~/northpier/scope.txt\nif grep -qxF -- "$1" "$scope"; then\n  echo "$1: go ahead"\nelse\n  echo "$1: NOT in the scope" >&2\n  exit 1\nfi\n' > bin/guard
bin/guard 198.51.100.80
bin/guard 198.51.100.8; echo "exit code $?"
```

### 11. Put the guard in front of a tool: run `keel` on `198.51.100.80`, but only if `guard` agrees

`&&` means: go on only if that went well. So the scan cannot start when the guard refuses. This is the habit that you want to have before the first engagement.

```
bin/guard 198.51.100.80 && keel -host 198.51.100.80
```

### 12. Clean up the inventory: take `formtide` out, since you may not use it here, and write `guard` in, with all six columns

An inventory is only worth something if it is true today. Two changes: out with the tool that you may not use, in with the one that you have just written.

```
sed -i '/^formtide,/d' inventory.csv
echo 'guard,safety,own,1.0,MIT,2026-11-18' >> inventory.csv
```
