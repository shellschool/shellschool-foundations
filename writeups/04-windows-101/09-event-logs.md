# Event logs, the black box

Somebody was busy on this laptop last night. Windows wrote it all down. Learn to ask for the right lines, and switch on the recording that is missing.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/09-event-logs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Find the logs

### 1. Which event logs are there? List them

Windows keeps many logs. You will need only a few of them, but it is good to know that the others exist. `Get-WinEvent` is the command for all of them.

```
Get-WinEvent -ListLog *
```

### 2. Show the 10 newest events of the `System` log

A log can hold a million events, so always say how many you want. The newest come first. The **System** log tells you about services, drivers and restarts.

```
Get-WinEvent -LogName System -MaxEvents 10
```

### 3. Now try the `Security` log, in the normal window

The **Security** log holds who signed in, when and from where. That is nobody's business but the administrator's. So the normal window is refused.

```
[powershell] Get-WinEvent -LogName Security -MaxEvents 10
```

## What happened last night?

### 4. Event **4625** is a failed sign-in. How many are there?

Everything has a number. **4625** means: a sign-in failed. One or two are normal, because people mistype. Twenty at night are not. The filter in `@{...}` asks the log for exactly this number.

- The filter has two parts: `LogName='Security'` and `Id=4625`, with a semicolon between them.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}` lists them. Put brackets around it and add `.Count`.

**Answer:** `23`

### 5. Nearly all of them come from one address. Which one?

The table shows only the first line of each event. `Format-List` shows all of it: which account, from which address, and why it failed.

- Take the newest one and look at it in full: `-MaxEvents 1 | Format-List`.
- Look for Source Network Address at the end of the message.

**Answer:** `10.20.4.66`

### 6. What is the **Logon Type** of these attempts?

The **logon type** says how somebody tried to come in: at the keyboard, over the network, with Remote Desktop. It is one of the first things to look at.

- It stands in the same event, under Logon Information.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 1 | Format-List`

**Answer:** `3`

### 7. Open the **Event Viewer** and filter the Security log for event 4625

The **Event Viewer** does the same with the mouse. It is slower for counting, but good for reading. Its filter understands the same numbers.

- Open **Action > Filter Current Log...** in the menu, or the same entry in the pane Actions on the right.
- Write 4625 into Event IDs, and press OK.

### 8. Did they get in? At what time did a sign-in from this address succeed for the first time?

Twenty-two wrong passwords in fifteen minutes: somebody was guessing. The important question is what came next. **4624** is a successful sign-in. The address can be a part of the filter.

- Use the same filter with `Id=4624`, and add `; IpAddress='10.20.4.66'`.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624; IpAddress='10.20.4.66'}`. The oldest one is at the bottom.

**Answer:** `02:31`

### 9. Five minutes later, a new account was created. What is it called?

Attackers like to have a second way in, in case the first one is closed. Event **4720** means: an account was created.

- The same filter, with `Id=4720`. Add `| Format-List`.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720} | Format-List`

**Answer:** `helpdesk2`

### 10. Into which group was it put?

Event **4732** says that somebody was put into a group. Together with 4720 it tells the whole story: create an account, and give it power.

- The same filter, with `Id=4732`.
- Look for Group Name at the end of the event.

**Answer:** `administrators`

## Cover your tracks

### 11. Somebody emptied the Security log on 16 November. Who?

Who clears the Security log usually has something to hide. Windows writes the name of the person into the new, empty log. This event cannot be avoided.

- The number is 1102.
- `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=1102} | Format-List`

**Answer:** `martin`

## Record more

### 12. Windows does not record which programs are started. Switch it on: `Process Creation`

Something important is missing in this log: which **programs** the attacker started. Windows does not record it unless you ask. `auditpol` shows and changes what is recorded.

```
[psadmin] auditpol /set /subcategory:"Process Creation" /success:enable
```

### 13. Record the command lines as well, start any program, and find its event 4688

"powershell.exe was started" helps nobody. The **command line** tells you what it did. This switch is a number in the registry. Then start something, and look at your own event.

```
[psadmin] $k = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit'
[psadmin] New-Item $k -Force
[psadmin] Set-ItemProperty $k ProcessCreationIncludeCmdLine_Enabled 1 -Type DWord
[psadmin] ipconfig
[psadmin] Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} -MaxEvents 1 | Format-List
```

### 14. Let PowerShell write down every command it runs: script block logging, event 4104

PowerShell can write down every block of code before it runs, even if it was hidden with Base64. This is **script block logging**, and it has solved many cases. It is another switch in the registry.

```
[psadmin] $k = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging'
[psadmin] New-Item $k -Force
[psadmin] Set-ItemProperty $k EnableScriptBlockLogging 1 -Type DWord
```
