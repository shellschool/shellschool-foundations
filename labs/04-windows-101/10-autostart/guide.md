# Work while you sleep
## make > A task has parts
A **scheduled task** needs two things: an action (what) and a trigger (when). You build each part with its own command, keep it in a variable, and put them together at the end.
? Look at the three lines in the lesson. They start with `$a =`, `$t =` and `Register-ScheduledTask`.
? The program is `powershell.exe`, and its argument is `-File C:\Scripts\report.ps1`.
? `$a = New-ScheduledTaskAction -Execute powershell.exe -Argument "-File C:\Scripts\report.ps1"`, `$t = New-ScheduledTaskTrigger -Daily -At 7:30am`, `Register-ScheduledTask "Morning report" -Action $a -Trigger $t`. The window Task Scheduler can do it as well.
! $a = New-ScheduledTaskAction -Execute powershell.exe -Argument "-File C:\Scripts\report.ps1"
! $t = New-ScheduledTaskTrigger -Daily -At 7:30am
! Register-ScheduledTask "Morning report" -Action $a -Trigger $t
~ if task(Morning report) && !taskat(Morning report, 07:30): The task is there, but at another time. Make it again with `-At 7:30am` and `-Force` at the end.
~ if task(Morning report) && !taskLike(Morning report, /report/): It does not run the script. The argument must be `-File C:\Scripts\report.ps1`. Make it again with `-Force`.
~ cmd /register-scheduledtask(?!.*-trigger)/i: When should it run? Add `-Trigger $t`.
## run > Look after them
Never leave a task alone that you have not seen running. You can start it by hand, at any time. The script writes its report into a file.
? The verb is `Start`, the noun is `ScheduledTask`.
? `Start-ScheduledTask "Morning report"`, then `Get-Content C:\Reports\today.txt`.
! Start-ScheduledTask "Morning report"
! Get-Content C:\Reports\today.txt
~ if task-ran == Morning report && wexists(C:\Reports\today.txt): It has run. Now read the report: `Get-Content C:\Reports\today.txt`.
~ cmd /start-scheduledtask morning report/i: The name has a space, so it needs quotes.
## res > Look after them
A task has no window, so nobody sees when it fails. Windows keeps the last result as a number. It is the first thing to look at when something was not done.
? `Get-ScheduledTaskInfo` shows the last run, the result and the next run.
? `Get-ScheduledTaskInfo "Morning report"`, the line LastTaskResult.
? The number for success is **0**, as in nearly every system.
~ ans 1: That would be an error. Look at LastTaskResult.
~ ans 267011: That means that it has not run yet. Start it first.
# The task that does not belong
## odd > What makes a task suspicious?
Real tasks of Windows are in folders under `\Microsoft\Windows`, and their author is Microsoft. Attackers put theirs into the same place, because nobody reads such a long list. But the **author** often gives them away.
? Choose the interesting columns: TaskPath, TaskName, Author.
? `Get-ScheduledTask | Select-Object TaskPath, TaskName, Author`. Which one in the folder of Microsoft was not made by Microsoft?
? It is **Display Driver Check**. The author is Miso's account.
~ ans tidebrowser update: That one keeps the browser up to date, and it is not in the folder of Microsoft.
~ ans morning report: That is your own. Look into the folder `\Microsoft\Windows\`.
## as > What makes a task suspicious?
A task can run with other rights than the person who made it. The part is called **Principal**. SYSTEM is the strongest account there is.
? Look at the property Principal of the task.
? `(Get-ScheduledTask "Display Driver Check").Principal`
? The UserId is **SYSTEM**, with the highest privileges.
~ ans miso: She is the author. Under which account does it run? Look at the Principal.
## dec > Hidden commands
The task starts PowerShell with `-w hidden`, so that no window opens, and with `-enc`, so that nobody can read the command. **Base64** is no secret, only another way of writing. Turn it back, and do not run it.
? First get the text: `(Get-ScheduledTask "Display Driver Check").Actions.Arguments`. The long part behind `-enc` is the command.
? Put it into a variable: `$a = (Get-ScheduledTask "Display Driver Check").Actions.Arguments.Split(' ')[-1]`.
? `[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($a))` shows the text, with **203.0.113.80** in it.
~ cmd /encoding\]::(utf8|ascii)/i: Nearly. PowerShell uses two bytes for each character: `[Text.Encoding]::Unicode`.
~ cmd /^powershell.*-e/i: Never run it to find out what it does. This one is harmless, but the next one will not be. Decode it.
## off > Clean up
The task must not run again. But it also tells a story: when it was made, by whom, what it does. So switch it off, and leave it where it is.
? The verb is `Disable`.
? `Disable-ScheduledTask "Display Driver Check"`
! Disable-ScheduledTask "Display Driver Check"
~ if notask(Display Driver Check): It is gone, and the evidence with it. Press Reset, and use `Disable-ScheduledTask`.
# Other hiding places
## folder > Where programs hide
Everything in the **Startup** folder starts when the person signs in. It is the oldest place of all, and it still works. A file ending with .vbs is a script.
? The folder is deep inside of AppData. In the normal window, start with `cd AppData\Roaming\Microsoft\Windows`, and let Tab help you.
? `Get-ChildItem "C:\Users\miso\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup"`
? It is called **welcome.vbs**.
~ ans desktop.ini: Not here. List the folder `...\Start Menu\Programs\Startup`.
## runk > Where programs hide
You know the `Run` key of a person. The one in **HKLM** is for everybody who signs in on this computer. Look at the folder of each program.
? `Get-ItemProperty HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run`
? Or all at once: `Get-CimInstance Win32_StartupCommand | Format-List Name, Command`.
? **AudioHelper** starts `C:\Users\Public\ah.exe`. Audio has never lived there.
~ ans securityhealth: That one belongs to Windows and lives in system32. Which one is in C:\Users\Public?
~ ans mailbox: That one is in Miso's own key and lives in C:\Program Files. Look for C:\Users\Public.
~ ans ah.exe: That is the program. What is the value called?
## clean > Clean up
Remove exactly these two. The value SecurityHealth next to it belongs to Windows and must stay. In a real case, you would export the key and keep a copy of the file first.
? A file goes with `Remove-Item`, a value with `Remove-ItemProperty`.
? The path of the file has spaces, so put it in quotes.
? `Remove-Item "C:\Users\miso\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\welcome.vbs"`, `Remove-ItemProperty HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run AudioHelper`
! Remove-Item "C:\Users\miso\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\welcome.vbs"
! Remove-ItemProperty HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run AudioHelper
~ if noregkey(HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Run): The whole key is gone, with the entry of Windows. Press Reset and use `Remove-ItemProperty`.
~ if noreg(HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Run, AudioHelper): The value is gone. Now the file in the Startup folder.
~ if wgone(C:\Users\miso\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\welcome.vbs): The file is gone. Now the value AudioHelper: `Remove-ItemProperty`.
## shell > Where programs hide
After the sign-in, Windows starts the program in the value **Shell**. That is the desktop, explorer.exe. If there is a comma, it starts what comes after it as well. Few people look here.
? The key is `HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon`. Mind the space, and use quotes.
? `(Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon').Shell`
? Behind the comma stands **C:\ProgramData\w.exe**.
~ ans explorer.exe: That one is right. What stands behind the comma?
## fix > Where programs hide
Be careful here: with a wrong value, the next person who signs in sees an empty screen. The right value is one word.
? `Set-ItemProperty`: path, name, new data.
? The new data is `explorer.exe`.
? `Set-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon' Shell explorer.exe`
! Set-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon' Shell explorer.exe
~ cmd /remove-itemproperty.*shell/i: Without this value, no desktop would start. Set it: `Set-ItemProperty ... Shell explorer.exe`.
## base > Clean up
Now the computer is clean. This is the best moment for a **baseline**: a list of what is normal. Next month, `Compare-Object` shows you in seconds what is new.
? Choose some columns, then `Export-Csv`.
? `Get-ScheduledTask | Select-Object TaskPath, TaskName, State, Author | Export-Csv C:\Reports\tasks.csv -NoTypeInformation`
! Get-ScheduledTask | Select-Object TaskPath, TaskName, State, Author | Export-Csv C:\Reports\tasks.csv -NoTypeInformation
~ cmd /export-csv (?!.*reports)/i: Put it into the folder Reports: `C:\Reports\tasks.csv`.
