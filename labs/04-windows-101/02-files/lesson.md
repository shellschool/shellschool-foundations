# Files, folders and what they hide

## What you'll learn
- How to work with files and folders in PowerShell
- Where Windows keeps what
- How files can be hidden, and how to see them
- How to check whether a download is genuine

## The map of C:
| Folder | Holds |
|---|---|
| `C:\Users\miso` | Everything of one person: Desktop, Documents, Downloads |
| `C:\Users\miso\AppData` | Settings and data of programs. Hidden. A favourite place of malware, because no administrator rights are needed |
| `C:\Users\Public` | For everybody on this computer |
| `C:\Program Files` | Installed programs, 64-bit |
| `C:\Program Files (x86)` | Installed programs, 32-bit |
| `C:\ProgramData` | Data of programs for all users. Hidden |
| `C:\Windows` | Windows itself |
| `C:\Windows\System32` | Its programs and libraries, 64-bit in spite of the name |
| `C:\Windows\Temp` | Temporary files |

An ordinary user can write into the own profile, but not into `C:\Windows` or `C:\Program Files`. That border protects the system.

## Everyday commands
| Command | Short | Does |
|---|---|---|
| `Get-Location` | `pwd` | Where am I? |
| `Set-Location Documents` | `cd` | Go there |
| `Get-ChildItem` | `ls`, `dir` | List the folder |
| `New-Item notes.txt` | `ni` | New file |
| `New-Item Data -ItemType Directory` | `mkdir Data` | New folder |
| `Copy-Item *.csv Data` | `cp` | Copy |
| `Move-Item a.txt Data` | `mv` | Move |
| `Rename-Item old.txt new.txt` | `ren` | Rename |
| `Remove-Item a.txt` | `rm`, `del` | Delete, without a recycle bin |

A folder with everything inside needs `-Recurse`. Paths with spaces go in quotes: `cd "C:\Program Files"`.

**Before you delete with a star, use `-WhatIf`.** PowerShell then only says what it would do:
```
Remove-Item *.tmp -WhatIf
What if: Performing the operation "Remove File" on target "C:\...\~draft1.tmp".
```

## Read and search
| Command | Shows |
|---|---|
| `Get-Content notes.txt` | The whole file |
| `Get-Content app.log -Tail 5` | The last five lines |
| `Get-Content app.log -Wait` | New lines as they come |
| `Select-String ERROR app.log` | Lines with a word, with their numbers |
| `(Select-String ERROR app.log).Count` | How many |
| `Get-ChildItem -Recurse *.txt \| Select-String password` | Search in all text files |
| `Get-ChildItem C:\ -Recurse -Filter *.kdbx` | Find files by name |

## Hidden files
Every file has **attributes**: Hidden, System, Read-only, Archive. The desktop and `Get-ChildItem` leave out hidden files.

| Command | Shows |
|---|---|
| `Get-ChildItem -Force` | Everything, also hidden and system files |
| `Get-ChildItem -Hidden` | Only the hidden ones |
| `attrib` | The attributes of each file, `attrib -h name` removes "hidden" |

In the first column, `-a-h-` means: archive and hidden.

## Hidden streams
The file system **NTFS** can keep more than one content in a file. The normal one is called `:$DATA`. Others are **alternate data streams**. They do not show up in the size, and not in the list.

```
Get-Item setup.exe -Stream *
Get-Content setup.exe -Stream Zone.Identifier
```

The most important one is **Zone.Identifier**, also called the **Mark of the Web**. Browsers and mail programs write it when they save a file.

| ZoneId | Means |
|---|---|
| 0 | This computer |
| 1 | The local network |
| 2 | Trusted sites |
| 3 | The internet |
| 4 | Restricted sites |

Because of ZoneId 3, Windows warns before it starts the file, and office programs open it in a protected view. `Unblock-File` deletes the mark. Attackers try to get rid of it as well, for example by packing files into containers that lose it.

## Is it genuine?
Three questions before you start a download:

| Question | Command |
|---|---|
| Where did it come from? | `Get-Content file -Stream Zone.Identifier` |
| Is it the file that the maker published? | `Get-FileHash file`, compare with the maker's website |
| Who signed it? | `Get-AuthenticodeSignature file` |

A **hash** is a fingerprint: change one bit, and all of it changes. `Get-FileHash` uses SHA-256.

A **signature** connects the file with its maker. The status tells you:

| Status | Means |
|---|---|
| `Valid` | Signed, and unchanged since |
| `NotSigned` | No signature. Be careful |
| `HashMismatch` | It was changed after signing. Do not start it |

A valid signature says who made it. It does not say that the maker is honest.

## Pack and unpack
```
Compress-Archive Berth4 Berth4.zip
Expand-Archive Berth4.zip C:\Temp\Berth4
```

## Walkthrough
1. `cd Documents`
2. `Get-ChildItem -Hidden`: door-codes.txt
3. `mkdir Berth4`
4. `Copy-Item *.csv Berth4`
5. `Rename-Item old-rota.txt rota-2025.txt`
6. `Get-Content arrivals.log -Tail 1`: MV Halcyon
7. `(Select-String ERROR C:\ProgramData\ShipSync\sync.log).Count`
8. `Remove-Item *.tmp -WhatIf`, then without `-WhatIf`
9. `cd ..\Downloads`, `Get-Content tidetable-setup-fast.exe -Stream Zone.Identifier`: free-soft-mirror.example
10. `Get-FileHash *.exe`, `Get-Content checksums.txt`: tidetable-setup.exe is genuine
11. `Get-AuthenticodeSignature *.exe`: NotSigned
12. `Remove-Item tidetable-setup-fast.exe`
13. `cd ..\Documents`, `Compress-Archive Berth4 Berth4.zip`

## Further reading
- [Get-ChildItem](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-childitem)
- [File streams in NTFS](https://learn.microsoft.com/en-us/windows/win32/fileio/file-streams)
- [MITRE ATT&CK: Mark-of-the-Web Bypass](https://attack.mitre.org/techniques/T1553/005/)
