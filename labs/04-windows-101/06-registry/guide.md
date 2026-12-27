# Look around
## cd > With PowerShell
In PowerShell the registry is a drive, like C:. **HKCU** holds the settings of the person who is signed in. Keys are like folders, so the commands are the ones you know.
? Change the "folder" with `cd`. The drive is called `HKCU:`, with a colon.
? Type `cd HKCU:\Software`, then `ls`.
! cd HKCU:\Software
! Get-ChildItem
~ cmd /^cd hkcu\\/i: There must be a colon after the name of a drive: `cd HKCU:\Software`.
~ cmd /^cd hkcu:\\?\s*$/i: Good. One step deeper: `cd HKCU:\Software`.
## own > Useful places
**HKLM** holds the settings of the computer. Everybody may read most of it. The values of a key are its properties, and `Get-ItemProperty` shows them.
? The path has a space in "Windows NT", so it needs quotes.
? `Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion'`
? RegisteredOwner is **Harbourline IT**.
~ ans miso: She uses it, but the owner is somebody else. Look for the line RegisteredOwner.
~ cmd /^get-childitem .*windows nt/i: That lists the keys below. The values are shown by `Get-ItemProperty`.
## typ > Types
Every value has a type. Switches are usually numbers: 0 is off, 1 is on. The classic program `reg` shows the type in the middle column.
? `reg query` and the path. No colon after HKLM here.
? `reg query HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System`
? In the middle stands **REG_DWORD**, a number with 32 bits.
~ ans reg_sz: That is for text. Look at the line with EnableLUA.
~ ans 0x1: Those are the data. The type stands in front of them.
# Change something
## ext > Traces of people
A file called `invoice.pdf.exe` looks like `invoice.pdf` when Windows hides the endings. That trick has worked since the year 2000. So switch the hiding off. This key belongs to Miso, and she may change it.
? The command is `Set-ItemProperty`: path, name, new data.
? The path is `HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced`. Tab completes each part.
? `Set-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced HideFileExt 0`
! Set-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced HideFileExt 0
~ cmd /hidefileext 1/i: 1 means: hide them. You want 0.
~ cmd /^get-itemproperty.*advanced/i: Now you see the values. To change one: `Set-ItemProperty`, the same path, then `HideFileExt 0`.
## new > With PowerShell
Programs keep their settings in a key of their own, under Software. You make one in two steps: first the key, then the value in it.
? `New-Item` makes a key, as it makes a folder.
? `New-Item HKCU:\Software\Harbourline`, then `Set-ItemProperty HKCU:\Software\Harbourline Berth 4`.
! New-Item HKCU:\Software\Harbourline
! Set-ItemProperty HKCU:\Software\Harbourline Berth 4
~ if regkey(HKCU\SOFTWARE\Harbourline) && noreg(HKCU\SOFTWARE\Harbourline, Berth): The key is there. Now the value: `Set-ItemProperty HKCU:\Software\Harbourline Berth 4`.
~ cmd /^mkdir hkcu/i: That works, too. Now the value: `Set-ItemProperty HKCU:\Software\Harbourline Berth 4`.
## no > One big database
HKLM is for the whole computer, so only administrators may change it. Try it in the normal window. This border is the reason why an attacker with a normal account goes for HKCU first.
? The same command as before, but with `HKLM:`.
? `New-Item HKLM:\SOFTWARE\Harbourline`. The answer is: access is not allowed.
! New-Item HKLM:\SOFTWARE\Harbourline
~ if regkey(HKLM\SOFTWARE\Harbourline): You used the administrator window, and it worked. Now try it in the normal one.
# Read the traces
## soft > Useful places
Every program that was installed properly leaves a key under **Uninstall**, with name, version and maker. That is how tools make a list of the software on a thousand computers.
? List the keys: `Get-ChildItem HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall`.
? Read the values of one: `Get-ItemProperty` and the path with `\ShipSync` at the end.
? DisplayVersion is **2.3.0**.
~ ans 131.0.2: That is the browser. Look at the key ShipSync.
## run > Starting by itself
Programs in a **Run** key start when the person signs in. Two of them are here. The mail program lives in `C:\Program Files`, where it belongs. And the other one?
? `Get-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run`
? AppData is hidden, and every program may write there without asking.
? The value **TideSync** starts `C:\Users\miso\AppData\Roaming\tsync.exe`.
~ ans mailbox: That one lives in C:\Program Files. Look at the path of the other one.
~ ans tsync.exe: That is the program. What is the name of the value, on the left?
~ ans securityhealth: That one is in HKLM and belongs to Windows. Look into HKCU.
## rmrun > With PowerShell
Delete only the value, not the key. If you removed the key Run, the mail program would not start any more either.
? A value is an ItemProperty. The verb for deleting is `Remove`.
? `Remove-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run TideSync`
! Remove-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run TideSync
~ if noregkey(HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Run): The whole key is gone, with the mail program in it. Press Reset at the top and try again with `Remove-ItemProperty`.
~ cmd /^remove-item .*\\run\s*$/i: Stop! That deletes the whole key. You want `Remove-ItemProperty`, with the name TideSync at the end.
## mru > Traces of people
Windows remembers what people type after Windows+R. Every entry has a letter, and **MRUList** gives the order, the newest first. This helps to answer: what did the person do before it happened?
? In the Registry Editor, open the arrows step by step, or paste the path into the line at the top.
? MRUList is `cbda`. So the newest entry is the one with the letter c.
? Entry c is **\\files01\share**. The `\1` at the end belongs to Windows.
~ ans cmd: That is entry a. The order stands in MRUList: which letter is first?
~ ans services.msc: That is entry b, the second newest. Which letter is first in MRUList?
~ ans cbda: That is the order. The first letter is c. What does entry c say?
## rdp > Useful places
With **Remote Desktop**, somebody can work on this computer from another one. It is a favourite way in for attackers. The value is called "deny connections", so read it carefully: 1 means yes, deny them.
? Read the value: `Get-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server'`.
? fDenyTSConnections is 1. Deny? Yes.
? So the answer is **no**, nobody may connect.
~ ans yes: Read the name once more. It asks: *deny* connections? 1 means yes, deny.
# Safety net
## exp > With reg
There is no undo in the registry. A **.reg file** is a backup of a key as plain text. Make one before every change that you are not sure about.
? PowerShell has no command for this, but `reg export` does it.
? `reg export`, the key without a colon, then the name of the file.
? `reg export HKCU\Software\Harbourline C:\Users\miso\harbourline.reg`
! reg export HKCU\Software\Harbourline C:\Users\miso\harbourline.reg
~ cmd /reg export hkcu:/i: `reg` writes the names without a colon: `HKCU\Software\Harbourline`.
~ cmd /^reg export \S+\s*$/i: It needs the name of a file as well, for example `harbourline.reg`.
~ if at(/HKCU): You are still inside the registry. Give the file a full path: `C:\Users\miso\harbourline.reg`.
## imp > With reg
Only a backup that you have tested is a backup. So delete the key and bring it back.
? `Remove-Item` deletes a key. `reg import` reads the file.
? `Remove-Item HKCU:\Software\Harbourline`, then `reg import` with the file from the last task.
! Remove-Item HKCU:\Software\Harbourline
! reg import C:\Users\miso\harbourline.reg
~ if noregkey(HKCU\SOFTWARE\Harbourline): It is gone. Bring it back: `reg import C:\Users\miso\harbourline.reg`.
