# Processes and impostors

## What you'll learn
- How to see what runs, and what it costs
- Which processes belong to Windows
- How to unmask a program that only pretends to
- How to end and start programs

## List them
| Command | Shows |
|---|---|
| `Get-Process` | All processes |
| `Get-Process browser` | Only those with this name |
| `Get-Process -Id 4112` | The one with this number |
| `Get-Process \| Sort-Object CPU -Descending` | Who has used the most processor time? |
| `Get-Process -IncludeUserName` | With the account. Administrator window only |
| `tasklist /svc` | The classic program, with the services inside each process |

| Column | Means |
|---|---|
| `Handles` | Open files, keys and other things |
| `NPM`, `PM` | Memory that the program has asked for |
| `WS` | **Working set**: memory in use right now |
| `CPU(s)` | Seconds of processor time since the start |
| `Id` | The process number, also called PID |
| `SI` | Session. 0 is for services, 1 and more for people |

In a normal window, much is empty: Windows shows path and maker only for your own processes. A window with administrator rights sees more.

## The normal family
Defenders know these by heart, because an attacker likes to use the same names.

| Process | Started by | Runs from | How many |
|---|---|---|---|
| `System` | nobody | no file | 1, always number 4 |
| `smss.exe` | System | System32 | 1 |
| `csrss.exe` | smss.exe, which has ended | System32 | 2 or more |
| `wininit.exe` | smss.exe | System32 | 1 |
| `services.exe` | wininit.exe | System32 | 1 |
| `lsass.exe` | wininit.exe | System32 | 1. Checks passwords |
| `svchost.exe` | services.exe | System32 | Many |
| `explorer.exe` | userinit.exe, which has ended | `C:\Windows` | 1 for each person |

**svchost.exe** is a host. Many Windows services are not programs but libraries, and svchost runs them in groups. `-k netsvcs` in its command line is the name of the group.

## Who are you really?
A name proves nothing. Five questions unmask an impostor:

| Question | Command |
|---|---|
| Where does the file live? | `(Get-Process -Id 5148).Path` |
| Who started it? | `Get-CimInstance Win32_Process -Filter "ProcessId=5148"`, look at ParentProcessId |
| With which command line? | the same command, `.CommandLine` |
| Is it signed? | `Get-AuthenticodeSignature path` |
| Whom does it talk to? | `Get-NetTCPConnection -OwningProcess 5148` |

Typical tricks: a real name in the wrong folder, a similar name (`scvhost.exe`, `lsasss.exe`), or a real Windows program with a strange command line.

An office program that starts PowerShell, cmd or an unknown program is one of the loudest alarms there is. It usually means that a document ran a **macro**, a small program inside the document.

## The Task Manager
Press Ctrl+Shift+Esc on a real computer. It shows processes, performance and the programs that start by themselves. The view as a tree shows who started whom. Right-click a process for its details and the folder of its file.

## End a program
| Command | Does |
|---|---|
| `Stop-Process -Name tidetable` | Ends all with this name |
| `Stop-Process -Id 5148` | Ends exactly this one |
| `... -Force` | Does not ask, also for processes of others |
| `... -WhatIf` | Only says what would happen |
| `taskkill /im name.exe /f /t` | The classic program, `/t` with all children |

There is no friendly way as with Linux signals: the program ends at once, and unsaved work is lost. **By name is dangerous** when the name also belongs to Windows. Use the number.

If a critical process such as `csrss` or `lsass` ends, Windows stops with a blue screen.

## Start a program
```
notepad notes.txt
Start-Process notepad notes.txt
Start-Process powershell -Verb RunAs
& "C:\Program Files\DocWriter\docwriter.exe"
```
`-Verb RunAs` asks for administrator rights. A path with spaces needs quotes and the sign `&` in front, which means "run this".

## If you find a real one
1. Write down path, parent, command line, hash, connections and time.
2. Take the computer off the network. Leave it switched on.
3. Tell the security team.
4. Only then end processes and remove files, if you have been told to.

## Walkthrough
1. `Get-Process | Sort-Object CPU -Descending | Select-Object -First 3`: tidetable
2. `Stop-Process -Name tidetable`
3. Task Manager, tick "Show as a tree"
4. `tasklist /svc`: Dnscache is in 1236
5. `Get-Process svchost | Select-Object Id, Path`: 5148 has another path
6. The folder is `C:\Users\Public\Libraries`
7. `Get-CimInstance Win32_Process -Filter "ProcessId=5148" | Format-List *`: the parent is 4688, docwriter
8. In the same output: 203.0.113.50
9. `Get-AuthenticodeSignature C:\Users\Public\Libraries\svchost.exe`: NotSigned
10. PowerShell (Admin): `Get-Process shipsync -IncludeUserName`: SYSTEM
11. `Stop-Process -Id 5148`
12. `Stop-Process -Name browser -WhatIf`

## Further reading
- [Get-Process](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-process)
- [MITRE ATT&CK: Match Legitimate Name or Location](https://attack.mitre.org/techniques/T1036/005/)
- [NIST SP 800-61, incident response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
