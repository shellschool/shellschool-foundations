# Event logs, the black box

## What you'll learn
- Which logs exist, and what they hold
- How to search them in seconds
- The event numbers that matter in security
- How to switch on recording that is off by default

## The logs
| Log | Holds |
|---|---|
| **System** | Windows itself: services, drivers, restarts, updates |
| **Application** | Programs |
| **Security** | Sign-ins, accounts, rights. Only administrators may read it |
| Setup | Installation of Windows parts |
| Microsoft-Windows-PowerShell/Operational | What PowerShell did |
| Microsoft-Windows-Windows Defender/Operational | What the virus protection found |

There are hundreds more under "Applications and Services". The files are in `C:\Windows\System32\winevt\Logs` and end with `.evtx`.

Each event has a time, a source, a level, and a number: the **Event ID**. The number tells you what happened.

## Search with PowerShell
```
Get-WinEvent -ListLog *
Get-WinEvent -LogName System -MaxEvents 10
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}
```
The filter in `@{...}` is a **hashtable**: names with values, separated by semicolons. It is fast, because the log service does the searching.

| In the filter | Example |
|---|---|
| `LogName` | `'Security'` |
| `Id` | `4625`, or several: `4624,4625` |
| `StartTime`, `EndTime` | `(Get-Date).AddHours(-12)` |
| `Level` | `2` for errors, `3` for warnings |
| a field of the event | `TargetUserName='paige'`, `IpAddress='10.20.4.66'` |

A table shows only the first line of the message. For everything, add `| Format-List`:
```
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 1 | Format-List
```
The details are also in `Properties`, as a list. So you can group them:
```
... | ForEach-Object { $_.Properties[4].Value } | Group-Object
```

The **Event Viewer** (`eventvwr.msc`) shows the same with the mouse. **Action > Filter Current Log...** takes the same numbers, ranges like `4720-4726`, and a minus sign to leave numbers out. **Find...** searches the text.

## Numbers to know
| ID | Means |
|---|---|
| **4624** | Somebody signed in |
| **4625** | A sign-in failed |
| 4648 | Sign-in with other credentials, for example `runas` |
| 4672 | The person who signed in has administrator rights |
| **4688** | A program was started. Off by default |
| 4698 | A scheduled task was created |
| **4720** | An account was created |
| 4724, 4725, 4726 | Password reset, account disabled, account deleted |
| **4732** | Somebody was added to a local group |
| 4740 | An account was locked |
| **1102** | The Security log was cleared |
| 7045 (System) | A service was installed |
| 4104 (PowerShell) | The text of a PowerShell script |

## Logon types
| Type | Means |
|---|---|
| 2 | At the keyboard |
| 3 | Over the network: shared folders, printers |
| 4, 5 | A scheduled task, a service |
| 7 | The screen was unlocked |
| 10 | Remote Desktop |

A sign-in of type 3 at two o'clock in the morning is a different story than type 2 at nine.

## Two patterns of guessing
| Name | Looks like |
|---|---|
| **Brute force** | Many failures for one account, in a short time |
| **Password spraying** | One failure for each of many accounts, then a pause |

Look for the success after the failures. It is the moment when the story changes from "somebody tried" to "somebody is in".

## Record more
Windows is modest by default. Three settings change what you can see later.

**1. Which programs were started?**
```
auditpol /set /subcategory:"Process Creation" /success:enable
```

**2. With which command line?** Without it, you only see that PowerShell was started, not what it did.
```
$k = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit'
New-Item $k -Force
Set-ItemProperty $k ProcessCreationIncludeCmdLine_Enabled 1 -Type DWord
```

**3. What did PowerShell run?** This is called **script block logging**. It even shows text that was hidden with Base64, because PowerShell decodes it first.
```
$k = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging'
New-Item $k -Force
Set-ItemProperty $k EnableScriptBlockLogging 1 -Type DWord
```
Command lines can contain passwords. So the logs need protection, too.

`auditpol /get /category:*` shows what is recorded now. In a company, all this is set once with a group policy.

## The log itself
A log has a maximum size. When it is full, the oldest events disappear. A busy Security log may reach back only a few hours. So send events to another computer: with Windows Event Forwarding, or with the agent of a **SIEM**, a system that collects logs from everywhere.

Clearing the Security log always leaves event 1102, with a name. There is nearly never a good reason for it.

## Walkthrough
1. `Get-WinEvent -ListLog *`
2. `Get-WinEvent -LogName System -MaxEvents 10`
3. Normal window: `Get-WinEvent -LogName Security -MaxEvents 10` is refused
4. Administrator: `(Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}).Count`: 23
5. `... -MaxEvents 1 | Format-List`: 10.20.4.66
6. In the same event: Logon Type 3
7. Event Viewer, Security, Action, Filter Current Log..., Event IDs 4625
8. `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624; IpAddress='10.20.4.66'}`: 02:31
9. `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720} | Format-List`: helpdesk2
10. The same with 4732: Administrators
11. The same with 1102: martin
12. `auditpol /set /subcategory:"Process Creation" /success:enable`
13. The two lines for the command line, then `ipconfig`, then `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} -MaxEvents 1 | Format-List`
14. The two lines for script block logging

## Further reading
- [Get-WinEvent](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent)
- [Events to monitor](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/appendix-l--events-to-monitor)
- [Script block logging](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows)
