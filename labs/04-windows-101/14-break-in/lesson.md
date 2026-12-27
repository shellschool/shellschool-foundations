# Case file: break-in on WS-12

## What you'll learn
- How to rebuild an attack step by step
- In which order to act
- How to find every way back in
- What belongs in a report

## The call
It is 9:14. Mary opened an invoice before eight, a black window flashed, and since then her laptop is slow. She calls you at once. That is the best thing she could have done.

You have everything you need from this module: processes, files, the registry, accounts, event logs, tasks, the network, Defender.

## The four phases
| Phase | Question | Here |
|---|---|---|
| **Look** | What is going on? | Processes, connections, logs |
| **Contain** | How do we stop it from getting worse? | End the program, block the address |
| **Clean** | How did they plan to come back? | Tasks, Run keys, accounts, exclusions |
| **Learn** | What do we change? | The report |

This follows the guide of NIST, SP 800-61. In a company, you would isolate the laptop from the network first, and leave it switched on, so that its memory is not lost.

**Look before you act.** If you delete the first bad thing you see, you warn the attacker and lose the trail to the second.

## The chain
Most attacks on office computers have the same links:

1. A mail with a document or a link
2. The person opens it and allows the **macro**, a small program in the document
3. The macro starts PowerShell or cmd, hidden
4. This loads the real malware from the internet
5. The malware makes sure that it starts again
6. It collects files and passwords, and sends them away

Each link leaves traces. You can enter the chain anywhere and follow it in both directions.

| Link | Where the trace is |
|---|---|
| The document | `Downloads`, stream `Zone.Identifier` |
| Programs that were started | Security log, event **4688**, with parent and command line |
| The malware | `Get-Process` with the path, `Get-NetTCPConnection` |
| Coming back | `Get-ScheduledTask`, Run keys, services, `Get-LocalUser` |
| Looking away | `Get-MpPreference`, Defender log, event 5007 |

## Useful lines
```
Get-Process | Where-Object Path -notlike "C:\Windows\*" | Select-Object Id, Name, Path
Get-NetTCPConnection -OwningProcess 6244
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} | Format-List TimeCreated, Message
[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($a))
```

Turn times into a **timeline**. It is the backbone of each report:

| Time | What |
|---|---|
| 07:48 | Document downloaded |
| 07:52 | Document opened, PowerShell, malware |
| 07:54 | Scheduled task, exclusion in Defender |
| 07:55 | New account, administrator |
| 08:10 | A file is sent away |

## Contain
End the program, then block the address, so that a second copy cannot call home:
```
Stop-Process -Id 6244
New-NetFirewallRule -DisplayName "Block attacker" -Direction Outbound -RemoteAddress 203.0.113.50 -Action Block
```
Block it on the firewall of the company as well, and search the logs there: who else talked to this address?

## Clean
Close **all** ways back, in one go. Then restart and look again.

Because nobody can be sure to have found everything, most companies install such a computer again from a clean image. And every password that was used on it counts as stolen: change it, **from another computer**.

## The report
A good report answers, in plain words: what happened, when, what was affected, what did we do, what is still open, what do we change. Facts and guesses are kept apart. Nobody is blamed.

**What would have prevented it?** Macros in files from the internet can be blocked for everybody, and newer office programs do so by default. A rule that forbids office programs to start other programs would have stopped the second link.

## Walkthrough
1. `Get-Process | Select-Object Id, Name, Path`: winhost in C:\Users\Public
2. `Get-NetTCPConnection -OwningProcess 6244`: 203.0.113.50
3. `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} | Format-List TimeCreated, Message`: started by powershell.exe
4. Decode the text behind `-enc`: http://203.0.113.50/inv
5. PowerShell was started by docwriter.exe with invoice-7731.docm
6. `Get-Content C:\Users\mary\Downloads\invoice-7731.docm -Stream Zone.Identifier`: invoices.example
7. Event 4720: svc_backup
8. The last 4688 with curl.exe: 08:10
9. `Stop-Process -Name winhost`, `New-NetFirewallRule -DisplayName "Block attacker" -Direction Outbound -RemoteAddress 203.0.113.50 -Action Block`
10. `Disable-ScheduledTask "Tide Sync Helper"`
11. `Remove-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run WinHost`
12. `Disable-LocalUser svc_backup`
13. `Remove-MpPreference -ExclusionPath C:\Users\Public`, `Start-MpScan`
14. The report

## Further reading
- [NIST SP 800-61, incident response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [Macros from the internet are blocked by default](https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked)
- [MITRE ATT&CK: Spearphishing Attachment](https://attack.mitre.org/techniques/T1566/001/)
