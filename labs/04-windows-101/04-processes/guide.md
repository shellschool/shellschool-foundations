# Why is it so slow?
## top > List them
Every running program is a **process**. The column CPU(s) counts the seconds of work since it started. A program that nobody uses, but with a huge number there, is probably stuck in a loop.
? `Get-Process` shows all. Sort them by `CPU`, the largest first.
? `Get-Process | Sort-Object CPU -Descending | Select-Object -First 5`
? At the top is **tidetable**, with more than 1400 seconds.
~ ans browser: The browser needs the most memory. Sort by `CPU`, not by `WS`.
~ ans system: System needs a lot as well, but it belongs to Windows. Look for a program of Mira.
~ cmd /sort(-object)? cpu\s*$/i: Good. The largest are now at the bottom. Add `-Descending`.
## hung > End a program
A frozen program does not react to the mouse any more. PowerShell can end it. There is no question about unsaved work, so be sure that it is the right one.
? The verb is `Stop`, the noun is `Process`.
? `Stop-Process -Name tidetable`. The ending .exe is left out.
! Stop-Process -Name tidetable
~ cmd /^taskkill \/im tidetable\.exe\s*$/i: It ignores the friendly request. Add `/f`, for force.
~ cmd /tidetable\.exe/i: PowerShell uses the name without `.exe`: `Stop-Process -Name tidetable`.
~ cmd /^kill tidetable/i: `kill` expects a number here. Write `Stop-Process -Name tidetable`.
# The family tree
## tree > The Task Manager
The Task Manager shows the same processes with a mouse. As a tree, it shows who started whom: the **parent** and its children. In this picture, strange relatives are easy to see.
? Open the Task Manager with its icon on the desktop or in the taskbar.
? Above the list is a box: "Show as a tree". Tick it, and look at what stands below docwriter.exe.
## host > The normal family
**svchost.exe** is a host for the services of Windows. Many services are not programs of their own, so they live inside one of these hosts. `tasklist /svc` lists who lives where.
? Type `tasklist /svc`. The number stands behind the name.
? To find one line in a long list: `tasklist /svc | Select-String Dnscache`.
? Dnscache lives in process **1236**.
~ ans 1064: That one holds netsvcs, a large group. Look for the line with Dnscache.
~ cmd /^get-service dnscache/i: That shows the service, but not the process. Use `tasklist /svc`.
# The impostor
## imp > Who are you really?
Anybody can call a program svchost.exe. But the real ones always run from `C:\Windows\System32`. So look at the paths, not at the names. In your window, most paths are empty, because those processes belong to the system.
? `Get-Process svchost` has a property called `Path`.
? `Get-Process svchost | Select-Object Id, Path`. One line looks different.
? Number **5148** runs from a folder of the public user.
~ ans 1572: That one is in System32 and belongs to Windows. Which path does not begin with C:\Windows?
~ cmd /^get-process svchost\s*$/i: Here they all look the same. Ask for the path: `| Select-Object Id, Path`.
## path > Who are you really?
The folder is the first piece of evidence. `C:\Users\Public` can be written by everybody, so attackers like it. No part of Windows has ever lived there.
? You have already seen it in the last list, or ask only for this one: `Get-Process -Id 5148`.
? `(Get-Process -Id 5148).Path` shows the full path. The folder is everything before the file name.
? The folder is **C:\Users\Public\Libraries**.
~ ans c:\users\public: Nearly. There is one more folder: look at the full path.
## par > Who are you really?
Every process remembers who started it. The real svchost is always started by services.exe. `Get-CimInstance Win32_Process` knows the number of the parent.
? `Get-CimInstance Win32_Process -Filter "ProcessId=5148"` finds it. `| Format-List *` shows everything.
? ParentProcessId is 4688. Now ask who that is: `Get-Process -Id 4688`.
? The parent is **docwriter**, a text program. It probably opened a document with a macro.
~ ans 4688: That is the number. What is the name? `Get-Process -Id 4688`
~ ans explorer: That is the parent of the parent. Look at ParentProcessId of 5148.
## cmdl > Who are you really?
The **command line** is what was typed to start the program, with all options. Attackers often leave addresses there. For defenders it is the best source of all.
? It stands in the same object: the property is called `CommandLine`.
? `(Get-CimInstance Win32_Process -Filter "ProcessId=5148").CommandLine`
? It calls **203.0.113.50**, every 60 seconds. That is how a backdoor asks for orders.
~ ans 10.20.4.112: That is this laptop. Look in the command line of 5148.
## sig > Who are you really?
Everything that belongs to Windows is signed by Microsoft. A file without a signature, with the name of a Windows program, is the last proof you need.
? You did this in the lab about files: `Get-AuthenticodeSignature`, and the path.
? `Get-AuthenticodeSignature C:\Users\Public\Libraries\svchost.exe`
! Get-AuthenticodeSignature C:\Users\Public\Libraries\svchost.exe
~ cmd /signature.*system32/i: That is the real one, and it is valid. Check the file in `C:\Users\Public\Libraries`.
# Act
## who > List them
**User Account Control** gives you two windows: the normal one with small rights, and one for administrators. Only the second one may see who owns the processes of others.
? Open **PowerShell (Admin)** from the desktop, and answer Yes.
? There, `Get-Process` knows the parameter `-IncludeUserName`.
? `Get-Process shipsync -IncludeUserName` shows NT AUTHORITY\**SYSTEM**. This account may do everything on this computer.
~ ans mira: You started it neither by hand nor as Mira. Look at the column UserName in the administrator window.
~ cmd /includeusername/i: This needs administrator rights. Use the window PowerShell (Admin).
## kill > End a program
Now end the impostor. If you use the name, you also hit the real hosts, and Windows may stop. The number is unique.
? `Stop-Process` also takes `-Id`.
? Type `Stop-Process -Id 5148`.
! Stop-Process -Id 5148
~ cmd /stop-process.*-name svchost|^taskkill.*svchost/i: Dangerous! That name belongs to Windows as well. Use the number: `Stop-Process -Id 5148`.
## what > End a program
A browser has many processes. Before you end several at once, let PowerShell list them. `-WhatIf` changes nothing.
? `Stop-Process` with the name, and `-WhatIf` at the end.
? Type `Stop-Process -Name browser -WhatIf`.
! Stop-Process -Name browser -WhatIf
~ if noproc(browser.exe): Now all tabs are closed. You wanted to look first: `Stop-Process -Name mailbox -WhatIf` would have told you. Press Reset at the top, or start it again and ask with -WhatIf.
