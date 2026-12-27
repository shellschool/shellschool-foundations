# The registry, memory of Windows

## What you'll learn
- How the registry is built
- How to read and change it with PowerShell, `reg` and the Registry Editor
- Where programs hide so that they start again
- Which traces people leave behind

## One big database
Linux keeps its settings in text files under `/etc`. Windows has the **registry**: one database for Windows, for programs and for each person. It looks like a disk.

| Word | Is like | Example |
|---|---|---|
| **Key** | a folder | `HKCU\Software\Harbourline` |
| **Value** | a file in it | `Berth` |
| **Data** | its content | `4` |

There are five main keys. Two of them matter most.

| Short | Long | Holds |
|---|---|---|
| **HKLM** | HKEY_LOCAL_MACHINE | Settings of the computer. Only administrators may change them |
| **HKCU** | HKEY_CURRENT_USER | Settings of the person who is signed in. This person may change them |
| HKU | HKEY_USERS | All people who are signed in |
| HKCR | HKEY_CLASSES_ROOT | Which program opens which file |
| HKCC | HKEY_CURRENT_CONFIG | The current hardware |

On the disk, the registry is a handful of files, called **hives**: in `C:\Windows\System32\config` (SYSTEM, SOFTWARE, SAM, SECURITY), and `NTUSER.DAT` in the folder of each person. SAM holds the password hashes of the local accounts. Not even an administrator may open that key, only the system itself.

## Types
| Type | PowerShell | Holds |
|---|---|---|
| REG_SZ | String | Text |
| REG_EXPAND_SZ | ExpandString | Text with variables such as `%windir%` |
| REG_DWORD | DWord | A number, often 0 for off and 1 for on |
| REG_QWORD | QWord | A larger number |
| REG_MULTI_SZ | MultiString | Several lines |
| REG_BINARY | Binary | Raw bytes |

## With PowerShell
`HKLM:` and `HKCU:` are drives. You move in them as on a disk.

| Command | Does |
|---|---|
| `cd HKCU:\Software` | Go there |
| `Get-ChildItem` | List the keys below |
| `Get-ItemProperty path` | Show the values of a key |
| `(Get-ItemProperty path).Name` | Only the data of one value |
| `Set-ItemProperty path Name data` | Change a value |
| `New-Item path` | Make a key |
| `New-ItemProperty path -Name n -Value 1 -PropertyType DWord` | Make a value with a type |
| `Remove-ItemProperty path Name` | Delete a value |
| `Remove-Item path -Recurse` | Delete a key with everything below |

Paths with a space need quotes: `'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'`.

## With reg
The classic program works in every window, and it can export.

```
reg query HKCU\Software\Microsoft\Windows\CurrentVersion\Run
reg add HKCU\Software\Harbourline /v Berth /t REG_SZ /d 4
reg export HKCU\Software\Harbourline harbourline.reg
reg import harbourline.reg
```
There is no colon after HKCU here.

**There is no undo.** Export the key before you change it. A .reg file is plain text, and a double-click writes it into the registry. So never open one that somebody sent you.

## Starting by itself
Everything in these keys starts when somebody signs in:

| Key | For |
|---|---|
| `HKLM\Software\Microsoft\Windows\CurrentVersion\Run` | Everybody. Needs administrator rights |
| `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` | This person. No special rights needed |
| `...\RunOnce` | The same, but only once |

Look at the path of each program. `C:\Program Files` is normal. `AppData`, `Temp` or `Users\Public` deserve a second look, because everybody may write there. More hiding places come in the lab about autostart.

## Useful places
| Key below `HKLM\SOFTWARE\Microsoft` | Tells you |
|---|---|
| `Windows NT\CurrentVersion` | Version, build, owner |
| `Windows\CurrentVersion\Uninstall` | Installed programs. 32-bit programs are under `WOW6432Node` |
| `Windows\CurrentVersion\Policies\System` | User Account Control: `EnableLUA` |

| Other key | Tells you |
|---|---|
| `HKLM\SYSTEM\CurrentControlSet\Services` | All services and drivers |
| `HKLM\SYSTEM\CurrentControlSet\Control\Terminal Server` | Remote Desktop: `fDenyTSConnections`, 1 means forbidden |

## Traces of people
Windows remembers a lot, to be helpful. Investigators love it.

| Key below `HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer` | Remembers |
|---|---|
| `RunMRU` | What was typed after Windows+R |
| `TypedPaths` | Addresses typed into the file window |
| `RecentDocs` | Files that were opened |
| `Advanced` | How the file window looks: `Hidden`, `HideFileExt` |

**MRU** means "most recently used". In `RunMRU` each entry has a letter, and the value `MRUList` gives the order: `cbda` means that `c` was the last one. The `\1` at the end belongs to Windows.

## Walkthrough
1. `cd HKCU:\Software`, `Get-ChildItem`
2. `Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'`: Harbourline IT
3. `reg query HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System`: REG_DWORD
4. `Set-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced HideFileExt 0`
5. `New-Item HKCU:\Software\Harbourline`, `Set-ItemProperty HKCU:\Software\Harbourline Berth 4`
6. `New-Item HKLM:\SOFTWARE\Harbourline`: not allowed
7. `Get-ItemProperty HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\ShipSync`: 2.3.0
8. `Get-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run`: TideSync
9. `Remove-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run TideSync`
10. Registry Editor, RunMRU: the list begins with c, `\\files01\share`
11. `(Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server').fDenyTSConnections` is 1: no
12. `reg export HKCU\Software\Harbourline C:\Users\miso\harbourline.reg`
13. `Remove-Item HKCU:\Software\Harbourline`, `reg import C:\Users\miso\harbourline.reg`

## Further reading
- [Structure of the registry](https://learn.microsoft.com/en-us/windows/win32/sysinfo/structure-of-the-registry)
- [Run and RunOnce keys](https://learn.microsoft.com/en-us/windows/win32/setupapi/run-and-runonce-registry-keys)
- [MITRE ATT&CK: Registry Run Keys](https://attack.mitre.org/techniques/T1547/001/)
