# The old Command Prompt

## What you'll learn
- How cmd differs from PowerShell and Linux
- The commands you need on any Windows
- How to read and write a batch file
- Which classic programs everybody in security knows

## Why learn it?
`cmd.exe` goes back to MS-DOS from 1981. It is slow to change, and that is its strength: what you learn here works on a Windows from 2003 and on one from today. Old scripts use it, the repair console uses it, and attackers use it.

```
C:\Users\miso>
```
There is no `PS` in front. That is how you know where you are.

## Files
| Command | Does | Linux |
|---|---|---|
| `dir` | List | `ls` |
| `dir /a` | Also hidden files | `ls -a` |
| `dir /b /s *.txt` | Only names, with subfolders | `find` |
| `cd folder`, `cd ..` | Move | `cd` |
| `cd /d D:\Data` | Move to another drive, too | |
| `type file` | Show a text | `cat` |
| `more file` | Show it page by page | `less` |
| `copy a b` | Copy | `cp` |
| `move a b` | Move | `mv` |
| `ren *.txt *.bak` | Rename, also many at once | |
| `del file` | Delete | `rm` |
| `md`, `rd /s /q` | Make a folder, remove one with everything in it | `mkdir`, `rm -r` |
| `cls` | Clear the screen | `clear` |

Options start with a slash. `command /?` shows the help. Large and small letters are the same.

## Search
| Command | Does |
|---|---|
| `find "text" file` | Lines with this text. The quotes are needed |
| `find /c "text"` | Only count |
| `findstr /i word file` | Ignore large and small letters |
| `findstr /s /i /m password *.txt` | All subfolders, show only the names of the files |

## Connect commands
| Sign | Does |
|---|---|
| `>` | Output into a file, new |
| `>>` | Output to the end of a file |
| `2>nul` | Throw errors away. `nul` is the black hole |
| `\|` | Output to the next command, as text |
| `a & b` | First a, then b |
| `a && b` | b only if a worked |
| `a \|\| b` | b only if a failed |

## Variables
```
set SHIP=Solveig
echo The ship is %SHIP%
```
There must be **no spaces** around the equals sign.

| Variable | Holds |
|---|---|
| `%USERNAME%`, `%COMPUTERNAME%` | You and the computer |
| `%USERPROFILE%` | Your folder |
| `%PATH%` | Where programs are searched |
| `%TEMP%` | The folder for temporary files |
| `%DATE%`, `%TIME%` | Now |
| `%ERRORLEVEL%` | 0 if the last command worked |

`setx` stores a variable for good. New windows will know it.

## Batch files
A **batch file** is a text with commands, ending with `.cmd` or `.bat`.

```
@echo off
rem This line is a comment
set NAME=%1
if "%NAME%"=="" (
  echo Please give a name
  exit /b 1
)
echo Hello %NAME%
```

| Part | Means |
|---|---|
| `@echo off` | Do not show each command before it runs |
| `rem` or `::` | A comment |
| `%1`, `%2`, `%*` | The arguments: first, second, all |
| `if exist file command` | Only if the file is there |
| `if not exist folder mkdir folder` | Only if it is missing |
| `goto end` and `:end` | Jump |
| `exit /b 1` | Leave with an error number |

Write one with the editor, or with `echo ... > file`. In front of a percent sign or a `>` that you mean literally, put `^`.

A loop looks like this:
```
for %i in (1 2 3) do mkdir week%i
for /l %i in (1,1,10) do echo %i
for %f in (*.txt) do type %f
```
**In a batch file, write two percent signs**: `%%i`. `/l` counts: start, step, end.

## The classic programs
Testers and attackers type these first on a new computer, so defenders know them, too:

| Command | Tells you |
|---|---|
| `whoami /all` | Who am I, with which rights? |
| `hostname`, `systeminfo` | Which computer is this, which updates are missing? |
| `net user`, `net localgroup Administrators` | Who is here, who is powerful? |
| `net share`, `net use` | Shares |
| `ipconfig /all`, `arp -a`, `route print` | The network |
| `netstat -ano` | Connections and open ports |
| `tasklist /svc` | Processes and services |
| `schtasks /query /fo list /v` | Scheduled tasks |
| `where name` | Where is this program? |

Several of them within a minute, by an account that never does this, is a good alarm.

## Walkthrough
1. `cd Documents`, `dir /a`: .keys
2. `type ship-list.txt`
3. `findstr /s /i /m password *.txt`: Notes\router.txt
4. `ren *.lst *.txt`
5. `tasklist > procs.txt`
6. `find /c "browser.exe" procs.txt`: 3
7. `echo %COMPUTERNAME% %USERNAME%`
8. `type C:\Scripts\logon.cmd`: files01
9. `C:\Scripts\logon.cmd`, `type C:\Temp\logon.log`
10. `net localgroup Administrators`
11. `for %i in (1 2 3 4) do mkdir week%i`
12. `echo @echo Hello %1 > C:\Scripts\hello.cmd`, `C:\Scripts\hello.cmd Miso`

## Further reading
- [Windows commands from A to Z](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands)
- [MITRE ATT&CK: Windows Command Shell](https://attack.mitre.org/techniques/T1059/003/)
