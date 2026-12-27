# Find your way
## go > Everyday commands
You start in the folder of the user, `C:\Users\mary`. Windows writes paths with a backslash. `cd` works as everywhere, and Tab completes the names of folders.
? The command is the same as in Linux.
? Type `cd Documents`. The prompt shows where you are.
! cd Documents
~ cmd /^cd \/|^cd ~\//i: PowerShell understands both kinds of slashes, but this folder is right here: `cd Documents`.
## hid > Hidden files
Windows does not start hidden names with a dot, as Linux does. A file is hidden when it has the attribute Hidden. The list leaves it out until you ask for it.
? `Get-ChildItem` has a parameter that forces it to show everything.
? `Get-ChildItem -Force` shows all, `Get-ChildItem -Hidden` only the hidden ones. Look for an `h` in the first column.
? The file is called **door-codes.txt**. Hiding is not protecting: everybody can read it.
~ cmd /^(ls|dir|gci) -(la|a|al)\b/i: That is Linux. Here it is `ls -Force`.
~ cmd /^dir \/a/i: That is for the old Command Prompt. In PowerShell: `dir -Force`.
~ ans desktop.ini: Not in this folder. Try `Get-ChildItem -Hidden`.
## mk > Everyday commands
A folder is an item like a file. `New-Item` makes both, and `-ItemType` says which. For folders there is a short way.
? `New-Item` with `-ItemType Directory`, or the short name you know from Linux.
? Type `mkdir Berth4`, inside Documents.
! mkdir Berth4
~ cmd /^(new-item|ni) berth4\s*$/i: That makes a file. For a folder: `New-Item Berth4 -ItemType Directory`. Delete the file first with `rm Berth4`.
## cp > Everyday commands
A star stands for any text. `*.csv` means every file that ends with .csv. So one command is enough for a hundred files.
? `Copy-Item` needs two things: what, and where to.
? Type `Copy-Item *.csv Berth4`.
! Copy-Item *.csv Berth4
~ cmd /^(move-item|mv|mi)\b.*csv/i: That moves them away. The originals must stay: use `Copy-Item`.
~ cmd /^(copy-item|cp|copy) \S+\.csv berth4/i: One is there. `*.csv` takes both at once.
## ren > Everyday commands
Good names save time. `Rename-Item` gets the old name, then the new one.
? `Rename-Item`, the old name, the new name.
? Type `Rename-Item old-rota.txt rota-2025.txt`. `mv` does it as well.
! Rename-Item old-rota.txt rota-2025.txt
# Read and search
## tail > Read and search
Logs grow at the end, so the last lines are the interesting ones. `Get-Content` can show only those.
? `Get-Content` has a parameter for the end of a file. An animal has one, too.
? Type `Get-Content arrivals.log -Tail 1`.
? The last line names **MV Halcyon**, at 04:55 this morning.
~ cmd /^tail /i: There is no `tail` here, but `Get-Content arrivals.log -Tail 1`.
~ ans mv corvina: That was yesterday evening. Look at the last line: `Get-Content arrivals.log -Tail 1`.
~ ans solveig: That one is at the top, the oldest. New lines are added at the end.
## find > Read and search
`Select-String` searches text, like grep. It gives back objects, so you can count them: put the command in brackets and ask for `.Count`.
? `Select-String` gets the word and the file.
? `Select-String ERROR C:\ProgramData\ShipSync\sync.log` shows the lines. Now count them.
? `(Select-String ERROR C:\ProgramData\ShipSync\sync.log).Count` says **11**.
~ cmd /^grep/i: The PowerShell word for it is `Select-String`, or `sls` for short.
## del > Everyday commands
The command line has no recycle bin. A star in the wrong place can cost a day of work. `-WhatIf` lets you see the result before it happens.
? `Remove-Item` with a star, and `-WhatIf` at the end.
? First `Remove-Item *.tmp -WhatIf`. Read the three lines. Then press the arrow key and take `-WhatIf` away.
? `Remove-Item *.tmp -WhatIf`, then `Remove-Item *.tmp`.
! Remove-Item *.tmp -WhatIf
! Remove-Item *.tmp
~ if wgone(C:\Users\mary\Documents\~draft1.tmp) && !typed(/-wh/i): They are gone, and it went well this time. Try the safe way once: `Remove-Item *.csv -WhatIf`, with tmp instead of csv.
~ cmd /-wh/i: Nothing has been deleted yet. If the list looks right, run it again without `-WhatIf`.
# Can you trust a download?
## zone > Hidden streams
A file can have more than one content. The second one is called a **stream**, and it does not show in the list. Browsers write the origin of a download into the stream **Zone.Identifier**.
? Go to Downloads: `cd ..\Downloads`. `Get-Item *.exe -Stream *` lists the streams.
? `Get-Content` can read a stream, with `-Stream` and its name.
? `Get-Content tidetable-setup-fast.exe -Stream Zone.Identifier`: the HostUrl is **free-soft-mirror.example**. That is not the maker.
~ ans tidetables.example: That is where the other file came from. Look at the one with "fast" in its name.
~ cmd /^get-content \S*fast\.exe\s*$/i: That is the program itself. Add `-Stream Zone.Identifier`.
## hash > Is it genuine?
A **hash** is a fingerprint of a file. The maker of this program has published it. If your file gives the same one, it is the same file, bit by bit.
? `Get-Content checksums.txt` shows the right fingerprint. `Get-FileHash` calculates the one of a file.
? `Get-FileHash *.exe` does both files at once. Compare the first five or six characters, then the last ones.
? The published hash belongs to **tidetable-setup.exe**.
~ ans tidetable-setup-fast.exe: Compare again. Its hash is not the one in checksums.txt.
## sign > Is it genuine?
A **digital signature** connects a program with its maker, and breaks when somebody changes the file. Serious makers sign their programs.
? The command is `Get-AuthenticodeSignature`. Tab helps with the long word.
? `Get-AuthenticodeSignature *.exe` shows both. Look at the column Status.
? It is **NotSigned**. An unknown website, another hash, and no signature: three reasons to delete it.
~ ans valid: That is the genuine one. What about the one with "fast" in its name?
~ ans unsigned: Right idea. How does PowerShell write it in the column Status?
## rm > Everyday commands
Something that fails all three questions does not stay on the computer. In a company, you would keep a copy for the security team and tell them the address.
? `Remove-Item` and the name of the file.
? In Downloads, type `Remove-Item tidetable-setup-fast.exe`.
! Remove-Item C:\Users\mary\Downloads\tidetable-setup-fast.exe
~ cmd /^(remove-item|rm|del|ri) \*\.exe/i: Careful, that takes the good one as well. Write the whole name.
## zip > Pack and unpack
PowerShell can make zip files without any other program. The command gets the folder and the name of the new file.
? The verb is `Compress`, the noun is `Archive`.
? Back in Documents, type `Compress-Archive Berth4 Berth4.zip`.
! cd C:\Users\mary\Documents
! Compress-Archive Berth4 Berth4.zip
~ cmd /^zip /i: In PowerShell the command is `Compress-Archive Berth4 Berth4.zip`.
