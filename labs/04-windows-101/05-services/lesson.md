# Services, the invisible workers

## What you'll learn
- What a service is, and how to control it
- How to find out why one does not start
- How to judge a service that you do not know
- Why services matter to attackers

## What is a service?
A **service** is a program that runs in the background. It has no window and starts with the computer, before anybody signs in. The printer queue, Windows Update, the firewall and most agents are services. On Linux they are called daemons.

The **Service Control Manager**, `services.exe`, starts and watches them.

| Start type | Means |
|---|---|
| Automatic | Starts with the computer |
| Automatic (Delayed Start) | Starts about two minutes later, so that the start is faster |
| Manual | Starts when a person or a program asks for it |
| Disabled | Cannot be started |

## Control them
| Command | Does |
|---|---|
| `Get-Service` | Lists all |
| `Get-Service Spooler \| Format-List *` | Everything about one |
| `Start-Service`, `Stop-Service`, `Restart-Service` | As the names say |
| `Set-Service Name -StartupType Disabled` | Changes the start type |
| `Get-Service RpcSs -DependentServices` | Which ones need it? |

Looking is free for everybody. Changing needs an **administrator window**. Without it you read: "Cannot open Spooler service on computer '.'." The dot is this computer.

A service has a short name (`Spooler`) and a display name (`Print Spooler`). Commands use the short one.

The window **Services** (`services.msc`) does the same with the mouse.

## The rest of the story
PowerShell does not show the program behind a service. Two other ways do:

```
Get-CimInstance Win32_Service -Filter "Name='Spooler'" | Format-List *
sc.exe qc Spooler
```
In PowerShell, write `sc.exe`, because `sc` alone means `Set-Content`.

| Property | Tells you |
|---|---|
| `PathName` | Which program, with which options |
| `StartName` | As which account |
| `ProcessId` | Which process it is right now |

| Account | Rights |
|---|---|
| LocalSystem | Nearly everything on this computer |
| NetworkService, LocalService | Few. Good for services that talk to the network |
| A user account | Those of the account. Its password is stored |

## It does not start
1. `Get-Service` shows Automatic, but Stopped.
2. `Start-Service Name` fails with a short message.
3. The reason is in the **System** log: event 7000, from the Service Control Manager.

```
Get-WinEvent -FilterHashtable @{LogName='System'; Id=7000} -MaxEvents 3 | Format-List
```

| Event | Means |
|---|---|
| 7000, 7009 | A service did not start |
| 7031, 7034 | A service ended unexpectedly |
| 7036 | A service started or stopped |
| 7040 | The start type was changed |
| 7045 | A **new service** was installed |

On the page Recovery you decide what happens after a crash. With the command line:
```
sc.exe failure GateCam reset= 86400 actions= restart/60000
```
The space after `=` is needed.

## Fewer is safer
Each running service can have weaknesses. The Print Spooler is an example: in 2021 a hole in it, called PrintNightmare, let attackers take over whole networks. A server that does not print does not need it. Disable what nobody uses, but look first at who depends on it.

`RemoteRegistry` is disabled here, and that is right: it lets others read and change the registry over the network.

## Services and attackers
A new service is a wish come true for an attacker: it starts by itself, survives a restart, and runs as SYSTEM. So look closely when you see

- a path outside of `C:\Windows` and `C:\Program Files`, for example in `ProgramData`, `Users` or `Temp`
- a name that sounds like Windows, without a description
- a program without a signature
- event 7045 at a strange hour

**Unquoted paths** are another classic. If the path has spaces and no quotes, Windows tries several files:
```
C:\Program Files\Tide Kiosk\helper.exe
   1. C:\Program.exe
   2. C:\Program Files\Tide.exe
   3. C:\Program Files\Tide Kiosk\helper.exe
```
Whoever may create number 1 or 2 gets the rights of the service. Quotes solve it.

## Remove one
```
Stop-Service WinUpdHelper
sc.exe delete WinUpdHelper
```
Windows PowerShell 5.1 has no `Remove-Service`. The file stays. Keep a copy as evidence before you delete it.

## Walkthrough
1. `Get-Service Spooler`
2. Normal window: `Restart-Service Spooler` fails
3. PowerShell (Admin): `Restart-Service Spooler`
4. `Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -eq 'Stopped' }`: GateCam
5. `Get-WinEvent -FilterHashtable @{LogName='System'; Id=7000} -MaxEvents 1 | Format-List`: gatecam.ini
6. `Rename-Item "C:\Program Files\Harbourline\GateCam\gatecam.old" gatecam.ini`, `Start-Service GateCam`
7. `sc.exe failure GateCam reset= 86400 actions= restart/60000`
8. `Get-Service RpcSs -DependentServices`: Spooler
9. `Set-Service TideKiosk -StartupType Disabled`
10. `Get-CimInstance Win32_Service | Select-Object Name, PathName`: WinUpdHelper
11. `Get-WinEvent -FilterHashtable @{LogName='System'; Id=7045}`: two days ago
12. `Stop-Service WinUpdHelper`, `sc.exe delete WinUpdHelper`

## Further reading
- [Services in Windows](https://learn.microsoft.com/en-us/windows/win32/services/about-services)
- [MITRE ATT&CK: Windows Service](https://attack.mitre.org/techniques/T1543/003/)
- [CWE-428: Unquoted Search Path](https://cwe.mitre.org/data/definitions/428.html)
