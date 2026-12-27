# Find the logs
## list > The logs
Windows keeps many logs. You will need only a few of them, but it is good to know that the others exist. `Get-WinEvent` is the command for all of them.
? `Get-WinEvent` has a parameter that lists the logs instead of the events.
? Type `Get-WinEvent -ListLog *`.
! Get-WinEvent -ListLog *
~ prog get-winevent
## new > Search with PowerShell
A log can hold a million events, so always say how many you want. The newest come first. The **System** log tells you about services, drivers and restarts.
? Say which log with `-LogName`, and how many with `-MaxEvents`.
? `Get-WinEvent -LogName System -MaxEvents 10`
! Get-WinEvent -LogName System -MaxEvents 10
~ cmd /^get-winevent (-logname )?system\s*$/i: That is the whole log. Add `-MaxEvents 10`.
## deny > The logs
The **Security** log holds who signed in, when and from where. That is nobody's business but the administrator's. So the normal window is refused.
? The same command as before, with another name of the log, in the normal window.
? `Get-WinEvent -LogName Security -MaxEvents 10`
! [powershell] Get-WinEvent -LogName Security -MaxEvents 10
# What happened last night?
## count > Numbers to know
Everything has a number. **4625** means: a sign-in failed. One or two are normal, because people mistype. Twenty at night are not. The filter in `@{...}` asks the log for exactly this number.
? The filter has two parts: `LogName='Security'` and `Id=4625`, with a semicolon between them.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625}` lists them. Put brackets around it and add `.Count`.
? There are **23**.
~ cmd /filterhashtable @\{.*,.*id/i: Between the parts there is a semicolon, not a comma: `@{LogName='Security'; Id=4625}`.
~ cmd /filterhashtable \(/i: The filter needs curly brackets with an @ in front: `@{LogName='Security'; Id=4625}`.
~ ans 22: Those are the ones from last night. One more happened before, when Mira mistyped.
## ip > Search with PowerShell
The table shows only the first line of each event. `Format-List` shows all of it: which account, from which address, and why it failed.
? Take the newest one and look at it in full: `-MaxEvents 1 | Format-List`.
? Look for Source Network Address at the end of the message.
? It is **10.20.4.66**, the computer KIOSK-2. The one in the lobby?
~ ans 127.0.0.1: That was Mira herself, at the keyboard. Look at the newest event.
~ ans kiosk-2: That is the name of the computer. Its address stands next to it.
## type > Logon types
The **logon type** says how somebody tried to come in: at the keyboard, over the network, with Remote Desktop. It is one of the first things to look at.
? It stands in the same event, under Logon Information.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 1 | Format-List`
? It is type **3**: over the network, for example through a shared folder.
~ ans 2: That was Mira at her keyboard. Look at the ones from the night.
~ ans 10: That one comes later, with event 4624. Look at the failed ones.
## gui > Search with PowerShell
The **Event Viewer** does the same with the mouse. It is slower for counting, but good for reading. Its filter understands the same numbers.
? Open the Event Viewer, and choose Security under Windows Logs on the left.
? Open **Action > Filter Current Log...** in the menu, or the same entry in the pane Actions on the right. Write 4625 into Event IDs, and press OK.
~ if ev-log == Security: Now Action > Filter Current Log... Write 4625 into the field Event IDs.
## in > Two patterns of guessing
Twenty-two wrong passwords in fifteen minutes: somebody was guessing. The important question is what came next. **4624** is a successful sign-in. The address can be a part of the filter.
? Use the same filter with `Id=4624`, and add `; IpAddress='10.20.4.66'`.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624; IpAddress='10.20.4.66'}`. The oldest one is at the bottom.
? At **02:31** the password of Priya was right. From this moment on, somebody else was working with her account.
~ ans 02:44: That is the second success, with another account. The first one is at the bottom of the list.
~ ans 02:14: That is when the guessing began. When did it succeed? Event 4624.
## acc > Numbers to know
Attackers like to have a second way in, in case the first one is closed. Event **4720** means: an account was created.
? The same filter, with `Id=4720`. Add `| Format-List`.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4720} | Format-List`
? The new account is **helpdesk2**. The name sounds harmless on purpose.
~ ans priya: Her account was used to do it. Look at New Account in the event.
## grp > Numbers to know
Event **4732** says that somebody was put into a group. Together with 4720 it tells the whole story: create an account, and give it power.
? The same filter, with `Id=4732`.
? Look for Group Name at the end of the event.
? It is the group **Administrators**.
~ ans users: Ordinary users are no use to an attacker. Look at event 4732.
# Cover your tracks
## clr > The log itself
Who clears the Security log usually has something to hide. Windows writes the name of the person into the new, empty log. This event cannot be avoided.
? The number is 1102.
? `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=1102} | Format-List`
? It was **marcus**. He left the company a year ago. So who used his account? Another question for the report.
~ ans mira: Look at Account Name in event 1102.
# Record more
## aud > Record more
Something important is missing in this log: which **programs** the attacker started. Windows does not record it unless you ask. `auditpol` shows and changes what is recorded.
? Look at the list first: `auditpol /get /category:*`.
? Two parts: `/subcategory:"Process Creation"` and `/success:enable`.
? `auditpol /set /subcategory:"Process Creation" /success:enable`
! [psadmin] auditpol /set /subcategory:"Process Creation" /success:enable
~ cmd /^auditpol \/set.*process creation"?\s*$/i: And what should happen? Add `/success:enable`.
## cmdl > Record more
"powershell.exe was started" helps nobody. The **command line** tells you what it did. This switch is a number in the registry. Then start something, and look at your own event.
? First make the key and set the value to 1. The three lines are in the lesson, under Record more.
? Then start a program, for example `ipconfig`, and look for `Id=4688` in the Security log.
? `$k = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit'`, `New-Item $k -Force`, `Set-ItemProperty $k ProcessCreationIncludeCmdLine_Enabled 1 -Type DWord`, `ipconfig`, then `Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} -MaxEvents 1 | Format-List`.
! [psadmin] $k = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit'
! [psadmin] New-Item $k -Force
! [psadmin] Set-ItemProperty $k ProcessCreationIncludeCmdLine_Enabled 1 -Type DWord
! [psadmin] ipconfig
! [psadmin] Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4688} -MaxEvents 1 | Format-List
~ if reg(HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit, ProcessCreationIncludeCmdLine_Enabled, 1): The switch is on. Start `ipconfig`, then look for event 4688.
## sbl > Record more
PowerShell can write down every block of code before it runs, even if it was hidden with Base64. This is **script block logging**, and it has solved many cases. It is another switch in the registry.
? It works like the last task, with another key: `...\PowerShell\ScriptBlockLogging`.
? The value is called `EnableScriptBlockLogging`.
? `$k = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging'`, `New-Item $k -Force`, `Set-ItemProperty $k EnableScriptBlockLogging 1 -Type DWord`
! [psadmin] $k = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging'
! [psadmin] New-Item $k -Force
! [psadmin] Set-ItemProperty $k EnableScriptBlockLogging 1 -Type DWord
