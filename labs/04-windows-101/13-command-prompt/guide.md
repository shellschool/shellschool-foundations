# Files, the old way
## dir > Files
This is `cmd`, the Command Prompt. No objects, no verbs, only short words. Options begin with a slash. `dir` lists a folder, and leaves out hidden files.
? `cd Documents`, then `dir` with the option for all files.
? `dir /a` shows everything, `dir /a:h` only the hidden ones.
? The hidden file is called **.keys**.
~ cmd /^(ls|get-childitem)/i: This is the old Command Prompt. Here the command is `dir`.
~ cmd /^dir -a/i: Options begin with a slash here: `dir /a`.
~ ans desktop.ini: Not here. Try `dir /a:h` in Documents.
## type > Files
What is `cat` in Linux and `Get-Content` in PowerShell is called `type` here.
? The command is `type`, followed by the file.
? In Documents: `type ship-list.txt`
! cd C:\Users\miso\Documents
! type ship-list.txt
~ cmd /^(cat|gc|get-content)/i: Here it is called `type`.
## find > Search
`findstr` is the grep of Windows. With `/s` it looks into all subfolders, with `/m` it shows only the names of the files. Testers search for passwords like this. Do it yourself, before somebody else does.
? You need three options: subfolders, ignore large letters, only names.
? `findstr /s /i /m password *.txt`
? It is **router.txt** in the folder Notes. Luckily, the password itself is gone.
~ cmd /^findstr (?!.*\/s).*password/i: That looks only into this folder. Add `/s` for the subfolders.
~ cmd /^find /i: `find` cannot look into subfolders. Use `findstr /s /i /m password *.txt`.
## ren > Files
`ren` can do something that `mv` cannot: rename many files with a pattern. The star keeps the part of the name.
? The old pattern first, then the new one.
? `ren *.lst *.txt`
! ren *.lst *.txt
~ cmd /^(move|copy) \*\.lst/i: `move` does not know patterns for the new name. Use `ren *.lst *.txt`.
# Connect them
## red > Connect commands
With `>` the output of a command goes into a file. `tasklist` is the classic list of processes.
? The command, then `>`, then the name of the file.
? `tasklist > procs.txt`
! tasklist > procs.txt
~ cmd /^get-process/i: That is PowerShell. In cmd the command is `tasklist`.
## pipe > Search
`find` looks for a text, and `/c` counts the lines. The text must be in quotes. You can give it the file, or send it the output with a pipe.
? `find /c "browser.exe" procs.txt`
? Or directly: `tasklist | find /c "browser.exe"`.
? There are **3**.
~ cmd /^find [^"]*browser/i: `find` insists on quotes: `find /c "browser.exe" procs.txt`.
~ ans 0: Then the text did not match. Write it exactly like this: "browser.exe".
## var > Variables
Variables stand between percent signs. Windows fills in many of them by itself.
? `echo` prints a text and replaces the variables in it.
? `echo %COMPUTERNAME% %USERNAME%`
! echo %COMPUTERNAME% %USERNAME%
~ cmd /^echo \$/i: That is for Linux and PowerShell. Here: `echo %USERNAME%`.
# Batch files
## script > Batch files
A **batch file** is a list of commands in a text file. Many companies still have one that runs at each sign-in. Before you run a script, read it.
? `type C:\Scripts\logon.cmd`
? The line with `set` gives a variable its value. The next line uses it.
? It connects to **files01**.
~ ans %server%: That is the variable. Which value does it get, one line higher?
~ ans s:: That is the letter of the drive. Which server is behind it?
## log > Batch files
You have read it, it is harmless: it connects a drive, makes a folder if it is missing, and writes a line. You start a batch file with its name.
? Type the full path: `C:\Scripts\logon.cmd`.
? Then show the log: `type C:\Temp\logon.log`.
! C:\Scripts\logon.cmd
! type C:\Temp\logon.log
~ if script == /C/Scripts/logon.cmd: It has run. The line is in `C:\Temp\logon.log`. Show it with `type`.
## who > The classic programs
`net` is older than most people who use it. It shows users, groups, shares and services, on every Windows. This is why it is in every attack report.
? `net localgroup` lists the groups. Add the name of one.
? `net localgroup Administrators`
! net localgroup Administrators
~ cmd /^net user\s*$/i: Those are all users. You want the members of a group: `net localgroup Administrators`.
## for > Batch files
`for` repeats a command for each word in the brackets. The variable is one letter with a percent sign. In a batch file you would need two of them.
? The form is `for %i in (a b c) do command`.
? `for %i in (1 2 3 4) do mkdir week%i`
! for %i in (1 2 3 4) do mkdir week%i
~ cmd /^for i in/i: That is Linux. Here the variable needs a percent sign: `for %i in (...) do ...`.
~ cmd /^for .*%%/i: Two percent signs are for batch files. When you type it by hand, use one.
## own > Batch files
Now your own. `%1` stands for the first word that comes after the name of the script. You can write the file with the editor, or with `echo` and `>`.
? The file needs one or two lines: `@echo off` and `echo Hello %1`.
? In one step: `echo @echo Hello %1 > C:\Scripts\hello.cmd`. Then run it: `C:\Scripts\hello.cmd Miso`.
! echo @echo Hello %1 > C:\Scripts\hello.cmd
! C:\Scripts\hello.cmd Miso
~ if wexists(C:\Scripts\hello.cmd) && !script == /C/Scripts/hello.cmd: The file is there. Run it with a name: `C:\Scripts\hello.cmd Miso`.
~ if script == /C/Scripts/hello.cmd: It runs, but it does not use the name yet. `%1` is the first argument.
