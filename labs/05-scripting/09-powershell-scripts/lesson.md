# PowerShell scripts and parameters

## What you'll learn
- What a `.ps1` file is, and why Windows refuses to run it at first
- What the execution policy really protects, and why attackers laugh at it
- How to run a script from the current folder, from a path with spaces, and by dot-sourcing
- How to give a script parameters with types, defaults, switches and mandatory values
- How to reject bad input, and tell the caller with an exit code
- Which of `Write-Output`, `Write-Host` and `Write-Verbose` to use, and why it matters

## What a script is
A PowerShell script is a plain text file whose name ends with **.ps1**. It holds the same lines you would type at the prompt, one after the other. Anything that works at the prompt works in a script, and the other way round.

```
# Get-Uptime.ps1: how long this laptop has been running
$boot = (Get-CimInstance Win32_OperatingSystem).LastBootUpTime
$days = ((Get-Date) - $boot).Days
Write-Output "Up for $days days"
```

Lines that start with `#` are comments. Name scripts like commands, **Verb-Noun** with an approved verb (`Get`, `Set`, `Test`, `New`...), so that colleagues can guess what they do.

The `1` in `.ps1` is not a version. PowerShell 2, 5.1 and 7 all use `.ps1`.

## The execution policy
Double-click a `.ps1` file and it opens in Notepad. Type its path and you get this:

```
.\Get-Uptime.ps1 : File C:\Users\miso\Get-Uptime.ps1 cannot be loaded because running
scripts is disabled on this system.
```

The **execution policy** decides which scripts PowerShell will load. On Windows 10 and 11 the default is `Restricted`.

| Policy | Runs |
|---|---|
| `Restricted` | No scripts at all, only typed commands. Default on Windows clients |
| `AllSigned` | Only scripts signed by a publisher you trust |
| `RemoteSigned` | Your own scripts; files from the internet only when signed. Default on Windows Server |
| `Unrestricted` | Everything, with a warning for files from the internet |
| `Bypass` | Everything, without a warning |
| `Undefined` | Nothing set in this scope |

A policy can be set in five **scopes**. The first one that is not `Undefined` wins, from top to bottom:

| Scope | Set by | Lives |
|---|---|---|
| `MachinePolicy`, `UserPolicy` | Group Policy, usually from the domain admins | Until they change it |
| `Process` | `-ExecutionPolicy` or `-Scope Process` | Only in this PowerShell window |
| `CurrentUser` | `Set-ExecutionPolicy -Scope CurrentUser` | For this account, no admin needed |
| `LocalMachine` | `Set-ExecutionPolicy`, as administrator | For everybody on this computer |

```
Get-ExecutionPolicy -List                            every scope
Get-ExecutionPolicy                                  the one that wins
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned  your scripts run, for you only
```

"From the internet" means the file carries the **mark of the web**, the `Zone.Identifier` stream that browsers and mail programs add. You met it in module 4: read the script, then `Unblock-File`.

## A safety belt, not a lock
Microsoft says it in its own help: the execution policy is **not a security system**. It stops you from running a script by accident. It does not stop anyone who wants to run one:

```
powershell -ExecutionPolicy Bypass -File .\tool.ps1      one run, no setting changed
Set-ExecutionPolicy -Scope Process Bypass                this window only
Invoke-Expression (Get-Content .\tool.ps1 -Raw)          the lines, as typed commands
```

That is why `-ExecutionPolicy Bypass` (often shortened to `-ep bypass` or `-exec bypass`), together with `-WindowStyle Hidden` and `-EncodedCommand`, is one of the most common sights in malicious command lines. To a defender these words are a reason to look closer, not a proof of evil: plenty of installers use them too. What really stops attackers is logging (script block logging, event 4104), application control such as AppLocker or WDAC, and Defender, which scans every script before it runs.

## Running a script
PowerShell does **not** run programs or scripts from the current folder by name, even when you stand right next to them. You must say where the file is:

| You type | What happens |
|---|---|
| `Get-DiskReport.ps1` | Not found, with a Suggestion to type `.\Get-DiskReport.ps1` |
| `.\Get-DiskReport.ps1` | Runs. `.\` means "in this folder" |
| `.\Get-DiskReport` | Runs too; the `.ps1` may be left out |
| `C:\Users\miso\Scripts\Get-DiskReport.ps1` | Runs, from anywhere |

The reason is safety. cmd.exe looks in the current folder first, so a file called `ping.bat` in your Downloads would run instead of the real ping. In PowerShell, a planted `Get-Process.ps1` never takes over the name of a real command.

## Paths with spaces
A path with a space needs quotes. But a quoted path on its own is only a string, and PowerShell prints it back to you. The **call operator** `&` turns the string into a command:

```
'C:\Users\miso\Port Tools\Show-Tides.ps1'      prints the text
& 'C:\Users\miso\Port Tools\Show-Tides.ps1'    runs the script
& $path -Name Ana                              also works with a variable, and with parameters
```

## Dot-sourcing
A script normally runs in its own **scope**. Its variables and functions live while it runs and are thrown away at the end. That protects your window from whatever the script does.

Sometimes you want to keep them: a file of settings, or a library of helper functions. Then you **dot-source** it, with a dot and a space in front:

```
.\Harbour.ps1      runs, and $Site is gone again afterwards
. .\Harbour.ps1    runs in your scope: $Site, $ReportDir and $Crane stay
```

Scripts dot-source their helpers too: `. "$PSScriptRoot\Harbour.ps1"` loads a file from the folder of the script itself, wherever it was started from.

## Parameters
Values that change from run to run should not be written into the script. A `param()` block turns them into parameters, just like the ones of a cmdlet. It must be the first statement of the script; only comments may stand before it.

```
param(
    [string]$Drive,
    [int]$WarnPercent = 80
)
```

| Part | Means |
|---|---|
| `$Drive` | The parameter is called `-Drive` |
| `[string]`, `[int]` | The type. PowerShell converts the value or refuses it: `-WarnPercent abc` is an error |
| `= 80` | The default, when the caller does not give one |
| Order | Without names, values are taken by position: `.\Get-DiskReport.ps1 C 50` |

Callers may shorten the names as long as they stay unique: `-Dr C -W 50`. In scripts that others read, write them in full.

## Mandatory parameters and switches
```
param(
    [Parameter(Mandatory)]
    [string]$Name,

    [switch]$Shout
)
```

A **mandatory** parameter must be given. When it is missing, PowerShell does not run the script with an empty value; it stops and asks:

```
cmdlet Hello.ps1 at command pipeline position 1
Supply values for the following parameters:
Name:
```

When nobody can answer, as in `powershell -NonInteractive`, the way many scheduled jobs run, the script fails instead of doing half a job. That is exactly what you want.

A **switch** is a parameter without a value. It is `$true` when the caller writes it and `$false` when not: `.\Hello.ps1 -Name Ana -Shout`. Never give a switch a default of `$true`; nobody could switch it off.

## Checking input
Check what comes in before the script does anything with it. Validation attributes do it for you, with a clear error message:

```
[ValidateSet('C','D')]
[string]$Drive
```
```
Cannot validate argument on parameter 'Drive'. The argument "E" does not belong to the set
"C,D" specified by the ValidateSet attribute.
```

Other attributes of the same family are `[ValidateRange(1,99)]`, `[ValidatePattern('^\d{6}$')]` and `[ValidateNotNullOrEmpty()]`. A bonus of `ValidateSet`: Tab completes the allowed values.

When a rule is too special for an attribute, check it yourself with `if`, say what is wrong, and stop with an exit code.

## $args
A script without a `param()` block still receives what you type after its name, in the automatic array **$args**:

```
# Show-Args.ps1
"You gave me $($args.Count) values"
foreach ($a in $args) { "[$a]" }
```
`.\Show-Args.ps1 'berth 4' crane` counts two: quotes hold words together, as in bash. `$args` has no names, types or checks, so use it only for quick throwaway scripts.

## Exit codes
Like every program, a script ends with an **exit code**: 0 for success, anything else for a problem. Whoever started it reads it: a scheduled task shows it as Last Run Result, another script reads it from `$LASTEXITCODE`.

```
if ($Berth -lt 1 -or $Berth -gt 4) {
    Write-Warning "There is no berth $Berth. Use 1 to 4."
    exit 2
}
```

| You type | You get |
|---|---|
| `exit 2` in a script | Ends the script at once, with code 2 |
| `$LASTEXITCODE` | The code of the last script that called `exit`, or of the last program like `ping.exe` |
| `$?` | `True` or `False`: did the last command work? |

Careful: `$LASTEXITCODE` only changes when a script says `exit` or a program ends. A script that simply runs to its last line leaves the old number in place. Scripts that others call should therefore end every path with a clear `exit`.

## Three kinds of output
| Command | Goes to | Can be piped and saved |
|---|---|---|
| `Write-Output 'x'`, or just `'x'` on a line | The output of the script | Yes |
| `Write-Host 'x'` | The screen, with colours if you like | No |
| `Write-Verbose 'x'` | Nowhere, unless verbose messages are switched on | No |
| `Write-Warning 'x'` | The screen, as `WARNING: x` | No |

Rule of thumb: **data** goes to the output, **messages for a person** go to the host. A report that uses `Write-Host` for its results cannot be saved with `>`, filtered with `Where-Object` or read by another script.

`Write-Verbose` is for details you only want while you look for a problem. Switch it on for your window with `$VerbosePreference = 'Continue'`, and off again with `'SilentlyContinue'`. In advanced scripts, which start with `[CmdletBinding()]` above `param()`, the caller asks for them with `-Verbose`.

## Writing a script
Two ways are enough for this lab:

```
notepad .\Hello.ps1                 opens it in Notepad, or offers to create it
Set-Content .\Hello.ps1 @'
param([string]$Name)
"Hello, $Name"
'@
```

The block between `@'` and `'@` is a **here-string**: many lines, taken exactly as they are, without expanding `$Name`. Each `@'` must be the last thing on its line, and `'@` the first thing on its own line. `Get-Content` shows what you wrote. Windows PowerShell 5.1 reads a script without a byte order mark as ANSI, so keep scripts in plain English letters, or save them as UTF-8 with BOM.

## Walkthrough
1. `.\Scripts\Get-DiskReport.ps1` is refused. `Get-ExecutionPolicy -List`: only **LocalMachine** says `Restricted`.
2. `powershell -ExecutionPolicy Bypass -File .\Scripts\Get-DiskReport.ps1` runs it; `Get-ExecutionPolicy` still says Restricted.
3. `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
4. `cd Scripts`, `Get-DiskReport.ps1` (not found, with a Suggestion), then `.\Get-DiskReport.ps1`.
5. Replace the two lines at the top with `param([string]$Drive, [int]$WarnPercent = 80)`, then `.\Get-DiskReport.ps1 -Drive C -WarnPercent 50`.
6. `.\Get-DiskReport.ps1`: **D** is 92 percent full.
7. Add `[ValidateSet('C','D')]` in front of `[string]$Drive`, then `.\Get-DiskReport.ps1 -Drive E`: **ParameterArgumentValidationError**.
8. `Hello.ps1` with `param([Parameter(Mandatory)][string]$Name)` and `"Good morning, $Name"`. `.\Hello.ps1` asks for the name.
9. Add `[switch]$Shout` and `if ($Shout) { $text = $text.ToUpper() }`. `.\Hello.ps1 -Name Ana -Shout`
10. `Test-Berth.ps1` ends with `exit 2` when the berth is not 1 to 4. `.\Test-Berth.ps1 -Berth 7`, then `$LASTEXITCODE` is 2.
11. `.\Hello.ps1 -Name Ana`, then `$LASTEXITCODE`: still **2**.
12. `. .\Harbour.ps1`, then `$ReportDir` is `C:\Users\miso\Reports`.
13. `& 'C:\Users\miso\Port Tools\Show-Tides.ps1'`: evening high water at **19:08**.
14. Change the three data lines from `Write-Host` to `Write-Output`, keep the title as it is, then `& 'C:\Users\miso\Port Tools\Show-Tides.ps1' > C:\Users\miso\Reports\tides.txt`.
