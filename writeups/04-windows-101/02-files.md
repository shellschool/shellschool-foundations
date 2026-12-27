# Files, folders and what they hide

Move, copy, search and delete with PowerShell, then find out where a download came from and whether it is genuine.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/02-files) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Find your way

### 1. Go to the folder Documents

You start in the folder of the user, `C:\Users\mary`. Windows writes paths with a backslash. `cd` works as everywhere, and Tab completes the names of folders.

```
cd Documents
```

### 2. There is a hidden file in this folder. What is it called?

Windows does not start hidden names with a dot, as Linux does. A file is hidden when it has the attribute Hidden. The list leaves it out until you ask for it.

- `Get-ChildItem` has a parameter that forces it to show everything.
- `Get-ChildItem -Force` shows all, `Get-ChildItem -Hidden` only the hidden ones. Look for an `h` in the first column.

**Answer:** `door-codes.txt`

### 3. Make a folder called `Berth4` in Documents

A folder is an item like a file. `New-Item` makes both, and `-ItemType` says which. For folders there is a short way.

```
mkdir Berth4
```

### 4. Copy both CSV files into it, with one command

A star stands for any text. `*.csv` means every file that ends with .csv. So one command is enough for a hundred files.

```
Copy-Item *.csv Berth4
```

### 5. `old-rota.txt` has a bad name. Call it `rota-2025.txt`

Good names save time. `Rename-Item` gets the old name, then the new one.

```
Rename-Item old-rota.txt rota-2025.txt
```

## Read and search

### 6. Which ship arrived last? Show only the last line of `arrivals.log`

Logs grow at the end, so the last lines are the interesting ones. `Get-Content` can show only those.

- `Get-Content` has a parameter for the end of a file. An animal has one, too.
- Type `Get-Content arrivals.log -Tail 1`.

**Answer:** `mv halcyon`

### 7. How many lines of `C:\ProgramData\ShipSync\sync.log` contain ERROR?

`Select-String` searches text, like grep. It gives back objects, so you can count them: put the command in brackets and ask for `.Count`.

- `Select-String` gets the word and the file.
- `Select-String ERROR C:\ProgramData\ShipSync\sync.log` shows the lines. Now count them.

**Answer:** `11`

### 8. Delete the three `.tmp` files. First let PowerShell say what it would do

The command line has no recycle bin. A star in the wrong place can cost a day of work. `-WhatIf` lets you see the result before it happens.

```
Remove-Item *.tmp -WhatIf
Remove-Item *.tmp
```

## Can you trust a download?

### 9. Two setup files are in Downloads. From which website came `tidetable-setup-fast.exe`?

A file can have more than one content. The second one is called a **stream**, and it does not show in the list. Browsers write the origin of a download into the stream **Zone.Identifier**.

- Go to Downloads: `cd ..\Downloads`. `Get-Item *.exe -Stream *` lists the streams.
- `Get-Content` can read a stream, with `-Stream` and its name.

**Answer:** `free-soft-mirror.example`

### 10. The maker published a checksum. Which of the two files is the genuine one?

A **hash** is a fingerprint of a file. The maker of this program has published it. If your file gives the same one, it is the same file, bit by bit.

- `Get-Content checksums.txt` shows the right fingerprint. `Get-FileHash` calculates the one of a file.
- `Get-FileHash *.exe` does both files at once. Compare the first five or six characters, then the last ones.

**Answer:** `tidetable-setup.exe`

### 11. What does Windows say about the signature of the other one?

A **digital signature** connects a program with its maker, and breaks when somebody changes the file. Serious makers sign their programs.

- The command is `Get-AuthenticodeSignature`. Tab helps with the long word.
- `Get-AuthenticodeSignature *.exe` shows both. Look at the column Status.

**Answer:** `notsigned`

### 12. Delete the file that is not genuine

Something that fails all three questions does not stay on the computer. In a company, you would keep a copy for the security team and tell them the address.

```
Remove-Item C:\Users\mary\Downloads\tidetable-setup-fast.exe
```

### 13. Pack the folder `Berth4` into `Berth4.zip`

PowerShell can make zip files without any other program. The command gets the folder and the name of the new file.

```
cd C:\Users\mary\Documents
Compress-Archive Berth4 Berth4.zip
```
