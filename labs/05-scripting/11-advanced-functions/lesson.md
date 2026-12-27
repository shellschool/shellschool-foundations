# Advanced functions and errors

## What you'll learn
- How a plain function becomes an advanced one that behaves like a cmdlet
- How to type, require and check parameters before your code runs
- How `begin`, `process` and `end` handle input from the pipeline
- Why a tool should return objects, not sentences
- Splatting, and scriptblocks as values
- The two kinds of errors, and how to catch the one you mean
- Background jobs for slow work, and what `Invoke-Command` needs on the other side

## The job
Paige from IT keeps typing the same lines: is this port open, who has not signed in for months, copy these files for a ticket. Today you turn those lines into tools in `C:\Scripts\Tools.ps1`, so that the whole team can load them with one line and trust what they do.

## From a plain function to an advanced one
A plain function is a name for a few lines:
```
function Test-Port {
    param([string]$ComputerName, [int]$Port)
    Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet
}
Test-Port web01 443
```
Put `[CmdletBinding()]` in front of `param()` and it becomes an **advanced function**. It now accepts the common parameters of every cmdlet, and its parameters can carry attributes:
```
function Test-Port {
    [CmdletBinding()]
    param([Parameter(Mandatory)][string]$ComputerName, [int]$Port = 443)
    Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet
}
```
Type functions straight into the console, or write them into a file and load the file with a dot and a space: `. C:\Scripts\Tools.ps1`. Without the dot, the functions vanish when the script ends.

## Names: Verb-Noun
Cmdlets are called **verb-noun**, with a singular noun: `Get-Service`, `Stop-Process`. Your functions should follow the same rule, so that people can guess them. PowerShell has a list of approved verbs, and `Get-Verb` prints it.

| Verb | For |
|---|---|
| `Get` | Read something, change nothing |
| `Test` | Answer True or False |
| `Set`, `New`, `Remove` | Change, create, delete |
| `Start`, `Stop` | Begin or end something that runs |
| `Copy`, `Export`, `Import` | Move data around |
| `Invoke` | Run an action that fits no other verb |

`Check-Port` works, but a module with such names makes `Import-Module` warn you. `Get-Command -Verb Test` lists everything that tests something.

## Parameters
| Write | Means |
|---|---|
| `[int]$Port` | PowerShell converts the value to a number, or refuses it |
| `[Parameter(Mandatory)]` | PowerShell asks for the value when it is missing |
| `[ValidateSet('ssh','smb')]` | Only these values, checked before your code runs; Tab completes them |
| `$Service = 'https'` | A default, used when nobody gives a value |
| `[Parameter(ValueFromPipeline)]` | The parameter takes objects from the pipeline |
| `[switch]$Force` | On or off, no value |

A type is the cheapest check there is. `Test-Port web01 -Port https` fails at the door, with a message that names the type, instead of somewhere in the middle of your code.

```
param(
    [Parameter(Mandatory, ValueFromPipeline)][string]$ComputerName,
    [ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https'
)
```

## The pipeline: begin, process and end
When objects come through the pipeline, a function runs in three parts:

| Block | Runs | Use it for |
|---|---|---|
| `begin` | Once, before the first object | Setting up: a table, a counter, a folder |
| `process` | Once **per object**, with it in the parameter and in `$_` | The real work |
| `end` | Once, after the last object | A summary |

A function with none of the three puts everything into `end`. Pipe three names into it and it runs **once**, with the last name. That is the most common bug in a first pipeline function.

```
function Test-Port {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory, ValueFromPipeline)][string]$ComputerName,
        [ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https'
    )
    begin { $ports = @{ ssh = 22; smb = 445; http = 80; https = 443; rdp = 3389 } }
    process {
        $port = $ports[$Service]
        Write-Verbose "Trying $ComputerName on port $port"
        $open = Test-NetConnection $ComputerName -Port $port -InformationLevel Quiet
        [pscustomobject]@{ ComputerName = $ComputerName; Service = $Service; Port = $port; Open = $open }
    }
}
Get-Content C:\Scripts\hosts.txt | Test-Port -Service ssh | Where-Object Open
```

## Objects, not text
`"web01 is open"` is nice to read and useless to the next command. `[pscustomobject]@{ ... }` gives properties that `Where-Object`, `Sort-Object`, `Export-Csv` and `Measure-Object` understand. Let the person who calls your tool decide how to show it.

| Write | Goes to |
|---|---|
| An object or `Write-Output` | The pipeline: the result |
| `Write-Verbose` | Only shown with `-Verbose` |
| `Write-Warning` | Yellow, beside the results |
| `Write-Error` | A non-terminating error |
| `Write-Host` | The screen only. It cannot be piped or saved |

## The common parameters
`[CmdletBinding()]` gives your function the parameters that every cmdlet has:

| Parameter | Does |
|---|---|
| `-Verbose` | Shows the `Write-Verbose` lines for this one call |
| `-ErrorAction Stop` | Turns errors inside into terminating ones |
| `-ErrorVariable name` | Also keeps the errors in `$name` |
| `-WarningAction SilentlyContinue` | Hides warnings |
| `-WhatIf`, `-Confirm` | Only when you also write `SupportsShouldProcess` |

`$VerbosePreference = 'Continue'` shows verbose lines for the whole session instead.

## Splatting
Long commands get hard to read. Put the parameters into a hash table and hand it over with `@` instead of `$`:
```
$probe = @{ ComputerName = 'mail'; Port = 587; InformationLevel = 'Detailed' }
Test-NetConnection @probe
```
The keys are the parameter names. You can build the table step by step, with `if`, before the call.

## Scriptblocks are values
Anything in `{ }` is a **scriptblock**: code you can keep in a variable and run later.

| Write | Does |
|---|---|
| `$rule = { param($u) $u.Enabled }` | Keeps the code, runs nothing |
| `$rule.Invoke($user)` | Runs it now and returns the result |
| `& $rule $user` | The same, with the call operator |
| `Where-Object $rule`, `Start-Job $rule` | Hands it to a cmdlet that runs it |

`Where-Object { ... }` and `ForEach-Object { ... }` have used scriptblocks all along.

## Two kinds of errors
| Kind | What happens | Example |
|---|---|---|
| **Non-terminating** | The cmdlet writes red text and carries on with the next item | `Get-Item` with a missing path |
| **Terminating** | The whole statement stops; `try` can catch it | `throw`, a wrong type, `-ErrorAction Stop` |

`try` only catches terminating errors. That is why `try { Get-Item C:\nope } catch { 'caught' }` prints red text and never says caught. Make the error terminating for that one call with `-ErrorAction Stop`, or for everything with `$ErrorActionPreference`:

| `-ErrorAction` / `$ErrorActionPreference` | Does |
|---|---|
| `Continue` | Shows the error and carries on (the default) |
| `SilentlyContinue` | Hides the error and carries on. It is still kept in `$Error` |
| `Stop` | Turns it into a terminating error |
| `Inquire` | Asks you |

## try, catch and finally
```
try {
    Get-Item C:\Evidence\nope.txt -ErrorAction Stop
}
catch [System.Management.Automation.ItemNotFoundException] {
    "Missing: $($_.Exception.Message)"
}
catch {
    "Something else went wrong: $($_.Exception.Message)"
}
finally {
    'This line runs either way'
}
```
- Catch blocks are tried from top to bottom. Put the specific types first and a plain `catch` last.
- Inside `catch`, `$_` is the error. `$_.Exception.Message` is the sentence, `$_.Exception.GetType().FullName` the type, `$_.TargetObject` what it was about.
- `finally` runs even after an error: close files, remove temporary folders there.
- `throw "Days must be 1 or more"` makes your own terminating error.

Every error of the session goes into `$Error`, newest first. `$Error[0]` is the last one, and `$Error[0].Exception.GetType().FullName` tells you what to write after `catch`.

| Type | Comes from |
|---|---|
| `System.Management.Automation.ItemNotFoundException` | A path that does not exist |
| `System.UnauthorizedAccessException` | Access denied |
| `System.Management.Automation.Remoting.PSRemotingTransportException` | Remoting could not connect |
| `System.Management.Automation.RuntimeException` | `throw` with a string |

## Failing well
A tool that works on a list should not stop at the first bad item, and it should not hide it either. Catch the error per item, and return an object that says what happened:
```
process {
    try {
        Copy-Item -Path $Path -Destination $Destination -ErrorAction Stop
        [pscustomobject]@{ Path = $Path; Copied = $true; Problem = '' }
    }
    catch {
        [pscustomobject]@{ Path = $Path; Copied = $false; Problem = $_.Exception.Message }
    }
}
```
Now `Where-Object { -not $_.Copied }` lists every failure, and the ticket can say exactly which files are missing and why.

## Slow work in the background
A scan of many hosts can take minutes. A **job** runs it in the background while you keep working:

| Command | Does |
|---|---|
| `$j = Start-Job -ScriptBlock $scan` | Starts the job, returns at once |
| `Get-Job` | Lists jobs and their state |
| `Wait-Job $j` | Waits until it has finished |
| `Receive-Job $j -Wait` | Waits and hands over the results |
| `Remove-Job $j` | Throws the finished job away |

A job runs in a separate PowerShell. It does not know your variables or the functions you loaded, so give it everything it needs: the code inside the scriptblock, and values with `-ArgumentList`.

## Other computers
`Invoke-Command -ComputerName WS-14 -ScriptBlock { hostname }` runs a scriptblock on another computer. That needs **WinRM**, the Windows Remote Management service, listening on the other side and allowed by its firewall. When it is missing, the error says so, and it is a terminating `PSRemotingTransportException`, so you can catch it and move on to the next computer.

Attackers use the same remoting to move from one computer to the next, which is why defenders log it and allow it only from admin machines.

## Walkthrough
1. `function Test-Port { param([string]$ComputerName, [int]$Port) Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet }`, then `Test-Port web01 443`: True
2. `Test-Port web01 -Port https`: Cannot convert value "https" to type "System.Int32"
3. Add `[CmdletBinding()]` and `[Parameter(Mandatory)]`, then `Test-Port`: PowerShell asks for ComputerName
4. `[ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https'`; `Test-Port web01 -Service telnet` is refused
5. `ValueFromPipeline` without `process`: `'web01','files01','mail' | Test-Port` gives 1 answer
6. The version with `begin` and `process` from the lesson: three objects
7. `Get-Content C:\Scripts\hosts.txt | Test-Port -Service rdp | Where-Object Open`: dc01
8. `$probe = @{ ComputerName = 'mail'; Port = 587 }`, `Test-NetConnection @probe`
9. `Get-StaleAccount` with `Get-LocalUser` and `(Get-Date).AddDays(-$Days)`: martin
10. `$Error[0].Exception.GetType().FullName`: System.Management.Automation.ItemNotFoundException
11. `try { Get-Item C:\Evidence\nope.txt -ErrorAction Stop } catch [System.Management.Automation.ItemNotFoundException] { "Missing: $($_.Exception.Message)" }`
12. `Copy-Evidence` with `try` and `catch` in `process`, then `Get-Content C:\Scripts\evidence.txt | Copy-Evidence -Destination C:\Evidence\2311`: two failures
13. `$scan.Invoke()`, `$j = Start-Job -ScriptBlock $scan`, `Receive-Job $j -Wait`, `Remove-Job $j`
14. `Invoke-Command -ComputerName WS-14 ...`: WinRM

## Further reading
- [about_Functions_Advanced](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_functions_advanced)
- [Approved verbs for PowerShell commands](https://learn.microsoft.com/en-us/powershell/scripting/developer/cmdlet/approved-verbs-for-windows-powershell-commands)
- [Everything you wanted to know about exceptions](https://learn.microsoft.com/en-us/powershell/scripting/learn/deep-dives/everything-about-exceptions)
- [about_Jobs](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_jobs)
