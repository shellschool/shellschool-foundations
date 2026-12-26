# Scheduled tasks and other hiding places

## What you'll learn
- How to let Windows do something at a given time
- Where programs hide so that they start by themselves
- How to read a hidden command
- How to clean up without destroying evidence

## A task has parts
A **scheduled task** runs a program at a time or after an event. It is the cron of Windows.

| Part | Says | Command |
|---|---|---|
| **Action** | What to run | `New-ScheduledTaskAction -Execute powershell.exe -Argument "-File C:\Scripts\report.ps1"` |
| **Trigger** | When | `New-ScheduledTaskTrigger -Daily -At 7:30am` |
| **Principal** | As whom | `New-ScheduledTaskPrincipal -UserId SYSTEM -RunLevel Highest` |

Then put it together:
```
$a = New-ScheduledTaskAction -Execute powershell.exe -Argument "-File C:\Scripts\report.ps1"
$t = New-ScheduledTaskTrigger -Daily -At 7:30am
Register-ScheduledTask "Morning report" -Action $a -Trigger $t
```

| Trigger | Runs |
|---|---|
| `-Once -At ...` | One time |
| `-Daily -At 6pm` | Every day |
| `-Weekly -DaysOfWeek Monday -At 9am` | Every Monday |
| `-AtLogOn` | When somebody signs in |
| `-AtStartup` | When the computer starts |

The classic program does it in one line:
```
schtasks /create /tn "Morning report" /tr "powershell -File C:\Scripts\report.ps1" /sc daily /st 07:30
```

## Look after them
| Command | Does |
|---|---|
| `Get-ScheduledTask` | Lists all |
| `Get-ScheduledTaskInfo name` | Last run, last result, next run |
| `(Get-ScheduledTask name).Actions` | What does it run? |
| `Start-ScheduledTask name` | Runs it now |
| `Disable-ScheduledTask name` | Keeps it, but it does not run |
| `Unregister-ScheduledTask name` | Deletes it |

| Last result | Means |
|---|---|
| 0 | It worked |
| 1 | The program reported an error |
| 2 | A file was not found |
| 267011 | It has not run yet |
| 267009 | It is running right now |

## Where programs hide
Attackers want to come back after a restart. This is called **persistence**. Look at these places:

| Place | Who can write there? |
|---|---|
| Scheduled tasks | Everybody for themselves, administrators for SYSTEM |
| Services | Administrators |
| `HKCU\...\Run`, `RunOnce` | The person who is signed in |
| `HKLM\...\Run`, `RunOnce` | Administrators |
| Startup folder of a person: `AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup` | This person |
| Startup folder for all: `C:\ProgramData\Microsoft\Windows\Start Menu\Programs\Startup` | Administrators |
| `HKLM\...\Windows NT\CurrentVersion\Winlogon`, values `Shell` and `Userinit` | Administrators |
| WMI event subscriptions | Administrators |

A quick look at the common ones:
```
Get-CimInstance Win32_StartupCommand | Format-List Name, Command, Location, User
```
On a real computer, the free tool **Autoruns** from Microsoft's Sysinternals shows nearly all of them, and marks programs without a signature.

`Shell` must be `explorer.exe` and nothing else. `Userinit` must be `C:\Windows\system32\userinit.exe,` with the comma at the end.

## What makes a task suspicious?
- It is in the folder of Microsoft, but the **author** is somebody else
- No description
- It runs PowerShell, `cmd`, `wscript`, `mshta` or `rundll32`
- The program lives in `AppData`, `Temp`, `ProgramData` or `Users\Public`
- Options such as `-w hidden`, `-enc`, `-ep bypass`
- It runs every few minutes, as SYSTEM

## Hidden commands
PowerShell accepts a command in **Base64**, with `-EncodedCommand`, or `-enc` for short. Base64 is only another way of writing. There is no key, and everybody can turn it back:

```
$a = "IwAgAGwAYQBiAA=="
[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($a))
```
PowerShell uses Unicode with two bytes for each character. That is why the encoded text has so many `A` letters in it.

Never run it to find out what it does. Decode it and read.

## Clean up
1. **Look at everything first.** Several hiding places often repair each other.
2. **Save the evidence**: `Export-ScheduledTask`, `reg export`, hashes, times.
3. **Disable, then delete.** All of them in one go.
4. **Restart and look again.**
5. Compare with a list from a clean day, a **baseline**.

## Walkthrough
1. The three lines above, with `Register-ScheduledTask "Morning report"`
2. `Start-ScheduledTask "Morning report"`, `Get-Content C:\Reports\today.txt`
3. `Get-ScheduledTaskInfo "Morning report"`: LastTaskResult 0
4. `Get-ScheduledTask | Select-Object TaskPath, TaskName, Author`: Display Driver Check
5. `(Get-ScheduledTask "Display Driver Check").Principal`: SYSTEM
6. `(Get-ScheduledTask "Display Driver Check").Actions.Arguments`, then decode: 203.0.113.80
7. `Disable-ScheduledTask "Display Driver Check"`
8. `Get-ChildItem` in the Startup folder: welcome.vbs
9. `Get-ItemProperty HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run`: AudioHelper
10. `Remove-Item` for the file, `Remove-ItemProperty` for the value
11. `(Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon').Shell`: C:\ProgramData\w.exe
12. `Set-ItemProperty` with `Shell explorer.exe`
13. `Get-ScheduledTask | Select-Object TaskPath, TaskName, State, Author | Export-Csv C:\Reports\tasks.csv -NoTypeInformation`

## Further reading
- [Register-ScheduledTask](https://learn.microsoft.com/en-us/powershell/module/scheduledtasks/register-scheduledtask)
- [Autoruns](https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns)
- [MITRE ATT&CK: Persistence](https://attack.mitre.org/tactics/TA0003/)
