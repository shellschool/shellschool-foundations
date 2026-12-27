# Scheduled tasks and other hiding places

Let Windows work while you sleep. Then search all the places where a program can hide so that it always comes back.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/10-autostart) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Work while you sleep

### 1. `C:\Scripts\report.ps1` writes a short report. Let it run every day at 7:30, as a task called `Morning report`

A **scheduled task** needs two things: an action (what) and a trigger (when). You build each part with its own command, keep it in a variable, and put them together at the end.

```
$a = New-ScheduledTaskAction -Execute powershell.exe -Argument "-File C:\Scripts\report.ps1"
$t = New-ScheduledTaskTrigger -Daily -At 7:30am
Register-ScheduledTask "Morning report" -Action $a -Trigger $t
```

### 2. Do not wait until tomorrow. Run the task now, and read the report

Never leave a task alone that you have not seen running. You can start it by hand, at any time. The script writes its report into a file.

```
Start-ScheduledTask "Morning report"
Get-Content C:\Reports\today.txt
```

### 3. Which number does Windows give for "it worked" as the last result?

A task has no window, so nobody sees when it fails. Windows keeps the last result as a number. It is the first thing to look at when something was not done.

- `Get-ScheduledTaskInfo` shows the last run, the result and the next run.
- `Get-ScheduledTaskInfo "Morning report"`, the line LastTaskResult.

**Answer:** `0`

## The task that does not belong

### 4. One task sits among those of Microsoft, but Mary's account is its author. What is it called?

Real tasks of Windows are in folders under `\Microsoft\Windows`, and their author is Microsoft. Attackers put theirs into the same place, because nobody reads such a long list. But the **author** often gives them away.

- Choose the interesting columns: TaskPath, TaskName, Author.
- `Get-ScheduledTask | Select-Object TaskPath, TaskName, Author`. Which one in the folder of Microsoft was not made by Microsoft?

**Answer:** `display driver check`

### 5. As which account does it run?

A task can run with other rights than the person who made it. The part is called **Principal**. SYSTEM is the strongest account there is.

- Look at the property Principal of the task.
- `(Get-ScheduledTask "Display Driver Check").Principal`

**Answer:** `system`

### 6. Its command is encoded with Base64. Decode it. Which address is in it?

The task starts PowerShell with `-w hidden`, so that no window opens, and with `-enc`, so that nobody can read the command. **Base64** is no secret, only another way of writing. Turn it back, and do not run it.

- First get the text: `(Get-ScheduledTask "Display Driver Check").Actions.Arguments`. The long part behind `-enc` is the command.
- Put it into a variable: `$a = (Get-ScheduledTask "Display Driver Check").Actions.Arguments.Split(' ')[-1]`.

**Answer:** `203.0.113.80`

### 7. Stop this task from running, but keep it as evidence

The task must not run again. But it also tells a story: when it was made, by whom, what it does. So switch it off, and leave it where it is.

```
Disable-ScheduledTask "Display Driver Check"
```

## Other hiding places

### 8. What else starts when Mary signs in? A file in her **Startup** folder does. What is it called?

Everything in the **Startup** folder starts when the person signs in. It is the oldest place of all, and it still works. A file ending with .vbs is a script.

- The folder is deep inside of AppData. In the normal window, start with `cd AppData\Roaming\Microsoft\Windows`, and let Tab help you.
- `Get-ChildItem "C:\Users\mary\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup"`

**Answer:** `welcome.vbs`

### 9. And the `Run` key of the computer? Which value starts a program from a public folder?

You know the `Run` key of a person. The one in **HKLM** is for everybody who signs in on this computer. Look at the folder of each program.

- `Get-ItemProperty HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run`
- Or all at once: `Get-CimInstance Win32_StartupCommand | Format-List Name, Command`.

**Answer:** `audiohelper`

### 10. Remove both: the file and the value

Remove exactly these two. The value SecurityHealth next to it belongs to Windows and must stay. In a real case, you would export the key and keep a copy of the file first.

```
Remove-Item "C:\Users\mary\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\welcome.vbs"
Remove-ItemProperty HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run AudioHelper
```

### 11. The value `Shell` under `Winlogon` starts the desktop. Which second program does it start here?

After the sign-in, Windows starts the program in the value **Shell**. That is the desktop, explorer.exe. If there is a comma, it starts what comes after it as well. Few people look here.

- The key is `HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon`. Mind the space, and use quotes.
- `(Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon').Shell`

**Answer:** `C:\ProgramData\w.exe`

### 12. Set `Shell` back to what it should be

Be careful here: with a wrong value, the next person who signs in sees an empty screen. The right value is one word.

```
Set-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon' Shell explorer.exe
```

### 13. Save a list of all tasks as `C:\Reports\tasks.csv`, to compare it next month

Now the computer is clean. This is the best moment for a **baseline**: a list of what is normal. Next month, `Compare-Object` shows you in seconds what is new.

```
Get-ScheduledTask | Select-Object TaskPath, TaskName, State, Author | Export-Csv C:\Reports\tasks.csv -NoTypeInformation
```
