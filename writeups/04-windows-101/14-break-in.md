# Case file: break-in on WS-12

This morning, Mary opened an invoice. Find out what happened after that click, stop it, clean up, and write the report.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/14-break-in) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look

### 1. Which running program lives in a folder where no program should be?

Start with what is running right now. Names can lie, folders rarely do. Programs belong into `C:\Windows` or `C:\Program Files`. Use the administrator window, because it sees everything.

- Ask for the path as well: `Get-Process | Select-Object Id, Name, Path`.
- Or let PowerShell leave out the normal ones: `Where-Object Path -notlike "C:\Windows\*"`.

**Answer:** `winhost`

### 2. Which address on the internet is it connected to?

Malware wants to talk to somebody. The connection tells you to whom, and later you can search the whole company for this address.

- `Get-NetTCPConnection` can show only one process.
- `Get-NetTCPConnection -OwningProcess 6244`

**Answer:** `203.0.113.50`

### 3. Its parent has already ended. Event 4688 still knows: which program started it?

Who started it? The parent has ended, so the process list cannot tell. But this laptop records each start of a program: event **4688**, with the parent and the command line. You switched that on yourself, two labs ago.

- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} | Format-List TimeCreated, Message`
- Find the event in which winhost.exe is the New Process. Its Creator Process is the parent.

**Answer:** `powershell`

### 4. That PowerShell had an encoded command. Decode it. From which web address did it load the program?

PowerShell was started with `-w hidden` and `-enc`. You know that trick. Copy the long text behind `-enc`, decode it, and read what it was told to do.

- The text is in the event for powershell.exe, at Process Command Line. Put it into a variable: `$a = "..."`.
- `[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($a))`

**Answer:** `http://203.0.113.50/inv`

### 5. And who started PowerShell? Which document was open at that moment?

One more step back. The parent of PowerShell is not a person but a text program. And its command line says which document it had opened.

- Look at the event before that one, with docwriter.exe.
- The document stands at the end of the command line.

**Answer:** `invoice-7731.docm`

### 6. From which website did this document come?

Now you are at the beginning. Windows has marked the document with its origin, in the stream `Zone.Identifier`.

- `Get-Content` with `-Stream Zone.Identifier`.
- `Get-Content C:\Users\mary\Downloads\invoice-7731.docm -Stream Zone.Identifier`

**Answer:** `invoices.example`

## What else did they do?

### 7. The attacker made an account, to be able to come back. What is it called?

The attacker worked with Mary's rights for more than an hour. A new account with administrator rights is a comfortable way back, even when the malware is gone.

- Event 4720 means that an account was created. Or compare the list of accounts with what you know.
- `Get-LocalGroupMember Administrators`, or `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720} | Format-List`

**Answer:** `svc_backup`

### 8. At what time did a file leave this laptop?

The worst question comes last: did something leave the company? Look at the programs that winhost itself started.

- Look at the newest event 4688. The parent is winhost.exe.
- `curl.exe -T` sends a file. The time stands above it.

**Answer:** `08:10`

## Contain

### 9. Stop it: end the program, and block its address in the firewall, outgoing

You know enough, now act. First end the program, then block its address. For something that goes out, a rule needs a direction, the address of the other side, and an action.

```
Stop-Process -Name winhost
New-NetFirewallRule -DisplayName "Block attacker" -Direction Outbound -RemoteAddress 203.0.113.50 -Action Block
```

## Clean

### 10. It comes back every 15 minutes. Disable the scheduled task that starts it

A program that dies and comes back has a helper. This one is a **scheduled task**, and it even runs as SYSTEM. Its name sounds like a program you know.

```
Disable-ScheduledTask "Tide Sync Helper"
```

### 11. And it starts with Mary's sign-in. Remove this entry as well

The second way back is in the registry, in Mary's **Run** key. Remove the value of the attacker and leave the mail program alone.

```
Remove-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run WinHost
```

### 12. Lock the attacker's account

The third way back is the account. Lock it, and keep it for the investigation: its security ID connects it with files and events.

```
Disable-LocalUser svc_backup
```

### 13. Defender was told to look away. Undo that, and let it scan

Event 5007 in the Defender log shows it: at 07:54, the folder of the malware was excluded from all checks. Take that back. Then Defender will find by itself what is lying there.

```
Remove-MpPreference -ExclusionPath C:\Users\Public
Start-MpScan
```

## Learn

### 14. Write the incident report

Nobody will remember the details in three months. The **report** will. Open Incident Report and fill in what you have found. Each field tells you if it does not match the evidence.

- The answers: a document with a macro, invoice-7731.docm, 203.0.113.50, a zip file with documents, change them from another computer, blocking macros in files from the internet.
