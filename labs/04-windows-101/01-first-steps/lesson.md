# First steps in PowerShell

## What you'll learn
- What PowerShell is, and how it differs from the Linux shell
- How to find a command when you only know what you want
- How to read help pages and errors
- How to see which Windows a computer runs

## Three command lines
Windows has collected several command lines over the years.

| Window | Since | Good for |
|---|---|---|
| **Command Prompt** (`cmd`) | The 1980s, as part of MS-DOS | Old scripts, quick checks |
| **Windows PowerShell** 5.1 | 2006, part of every Windows | Managing Windows |
| **PowerShell** 7 | 2016, also for Linux and macOS | The newest features, must be installed |

This module uses Windows PowerShell 5.1, because it is on every Windows computer you will meet. Administrators love it, and so do attackers: it is powerful, and it is already there.

## Reading the prompt
```
PS C:\Users\mira>
```
`PS` means PowerShell. Then comes the folder you are in. Windows gives every drive a letter, and writes paths with a backslash: `C:\Users\mira`. Large and small letters are the same in names and commands.

## Verb and noun
Most commands have the form **Verb-Noun**. Such a command is called a **cmdlet** (say "command-let").

| Verb | Does | Example |
|---|---|---|
| `Get` | Shows, changes nothing | `Get-Process` |
| `Set` | Changes | `Set-Service` |
| `New`, `Remove` | Creates, deletes | `New-Item`, `Remove-Item` |
| `Start`, `Stop`, `Restart` | As the name says | `Restart-Service` |
| `Enable`, `Disable` | Switches on and off | `Disable-LocalUser` |
| `Test` | Checks, answers yes or no | `Test-Path` |

Commands that start with `Get` are safe to try. They only look.

## Find a command
| You type | You get |
|---|---|
| `Get-Command *user*` | Every command with "user" in its name |
| `Get-Command -Verb Get` | Everything that only looks |
| `Get-Help Get-Process` | What it does and how to write it |
| `Get-Help Get-Process -Examples` | Only the examples. Start here |
| `Get-Help Get-Process -Full` | Everything, with every parameter |

**Tab** completes names, parameters and paths. Type `Get-Comp`, press Tab, done. If there are several choices, press it again.

## Everything is an object
In Linux, commands print text. In PowerShell they give back **objects**: things with named parts. The parts are called **properties**. You reach them with a dot.

```
Get-Date                    the date as you know it
(Get-Date).Year             only the year
(Get-Date).DayOfWeek        only the weekday
(Get-Date 1969-07-20).DayOfWeek
```
The brackets mean: do this first, then take the part. You will use this all the time.

## Short names
Some commands have an **alias**, a second name. People who come from Linux or from the old Command Prompt feel at home.

| Alias | Command |
|---|---|
| `ls`, `dir`, `gci` | `Get-ChildItem` |
| `cd`, `sl` | `Set-Location` |
| `cat`, `type`, `gc` | `Get-Content` |
| `cp`, `mv`, `rm` | `Copy-Item`, `Move-Item`, `Remove-Item` |
| `ps`, `kill` | `Get-Process`, `Stop-Process` |
| `cls`, `clear` | `Clear-Host` |

Only the name is the same. The options are those of the PowerShell command: `ls -Recurse` works, `ls -la` does not. In scripts, write the full name.

## Variables
A **variable** keeps a result for later. Its name starts with a dollar sign.

```
$name = "Mira"
$pc = $env:COMPUTERNAME
"Hello $name, this is $pc"
```
Variables that start with `$env:` belong to the system: `$env:USERNAME`, `$env:COMPUTERNAME`, `$env:Path`.

## When it goes wrong
```
Get-Prozess : The term 'Get-Prozess' is not recognized as the name of a cmdlet...
At line:1 char:1
+ Get-Prozess
+ ~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (Get-Prozess:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException
```

| Line | Tells you |
|---|---|
| First | What is wrong, in plain words |
| `At line:1 char:1` | Where. Important in scripts |
| The one with `~~~` | The exact part of your line |
| `FullyQualifiedErrorId` | A name you can search for |

`$Error[0]` shows the last error once more.

## Which Windows is this?
| Command | Shows |
|---|---|
| `Get-ComputerInfo` | A long list: version, build, model, memory |
| `systeminfo` | The classic program for the same job |
| `(Get-CimInstance Win32_OperatingSystem).LastBootUpTime` | Since when it has been running |
| `Get-HotFix` | Installed updates |
| `winver` | A small window with the version |

The **build number** matters most in security, because updates and weaknesses are listed by build. Windows 11 version 24H2 has the build 26100. Get-ComputerInfo and other old places may still say "Windows 10" in some fields. Trust the build number.

## Walkthrough
1. `whoami`
2. `Get-Date`
3. `(Get-Date 2000-01-01).DayOfWeek`: Saturday
4. `Get-Comp`, Tab, Enter
5. `(Get-ComputerInfo).OsBuildNumber`: 26100
6. `Get-Command *hotfix*`: Get-HotFix
7. `Get-Help Get-Process -Examples`
8. `Get-Alias ls`: Get-ChildItem
9. `Get-Prozess`: CommandNotFoundException
10. `$pc = $env:COMPUTERNAME`
11. `Get-History`
12. `(Get-CimInstance Win32_OperatingSystem).LastBootUpTime`: two days ago

## Further reading
- [PowerShell documentation](https://learn.microsoft.com/en-us/powershell/)
- [Approved verbs for PowerShell commands](https://learn.microsoft.com/en-us/powershell/scripting/developer/cmdlet/approved-verbs-for-windows-powershell-commands)
