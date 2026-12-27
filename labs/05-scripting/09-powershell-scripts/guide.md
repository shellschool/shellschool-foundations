# Why the script will not run
## scope > The execution policy
Windows PowerShell loads no scripts until somebody allows it. Which setting applies comes from five scopes, read from top to bottom, and the first one that is not `Undefined` wins.
? Run it first: `.\Scripts\Get-DiskReport.ps1`. Read the red text. Then ask for the policies.
? `Get-ExecutionPolicy -List` shows every scope. Only one line is not Undefined.
? `Get-ExecutionPolicy -List`: the scope is **LocalMachine**, set to Restricted.
~ ans restricted: That is the policy itself. The question asks for the scope, the left column.
~ ans currentuser: CurrentUser is still Undefined here. Read the column on the right.
~ ans machinepolicy: That one would come from Group Policy, and it is Undefined on this laptop.
~ ans process: Process is Undefined until somebody starts PowerShell with `-ExecutionPolicy`.
~ cmd /^get-diskreport/i: Without a path PowerShell does not even look in the folder. Type `.\Scripts\Get-DiskReport.ps1`.
## bypass > A safety belt, not a lock
`powershell` starts a new PowerShell inside this one. With `-ExecutionPolicy Bypass` it sets the Process scope of that new shell only, runs the file and ends. No setting is changed, no administrator is asked.
? Start `powershell` with two options: the policy for this one run, and the file to run.
? The options are `-ExecutionPolicy Bypass` and `-File`, followed by the path of the script.
? `powershell -ExecutionPolicy Bypass -File .\Scripts\Get-DiskReport.ps1`. Then `Get-ExecutionPolicy` still says Restricted.
! powershell -ExecutionPolicy Bypass -File .\Scripts\Get-DiskReport.ps1
~ cmd /^set-executionpolicy.*-scope\s+process/i: That works too, but only for this window, and it is a setting. The task wants the one-run way: `powershell -ExecutionPolicy Bypass -File .\Scripts\Get-DiskReport.ps1`.
~ cmd /^set-executionpolicy/i: That changes a setting, and the task is to change none. Start `powershell -ExecutionPolicy Bypass -File ...` instead.
~ cmd /^powershell\b(?!.*-file)(?=.*bypass)/i: Give the script with `-File` in front of the path: `powershell -ExecutionPolicy Bypass -File .\Scripts\Get-DiskReport.ps1`.
## rs > The execution policy
`RemoteSigned` for `CurrentUser` is the usual choice on a work laptop: your own scripts run, scripts with the mark of the web need a signature or `Unblock-File`. It needs no administrator, and it changes nothing for other accounts.
? The command is `Set-ExecutionPolicy`, with the scope and the policy.
? Without a scope it tries LocalMachine, and that needs an administrator.
? `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
! Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
~ cmd /^set-executionpolicy\s+(-executionpolicy\s+)?remotesigned\s*$/i: Without `-Scope CurrentUser` it tries the whole computer. Add the scope.
~ cmd /set-executionpolicy.*(unrestricted|bypass)/i: That lets everything run, also from the internet. Choose `RemoteSigned`.
# Running scripts
## dot > Running a script
PowerShell runs nothing from the current folder by its bare name, even when you stand right next to it. That keeps a planted file from posing as a real command. The error is followed by a Suggestion that tells you exactly what to type.
? `cd Scripts`, then type `Get-DiskReport.ps1` alone and read the last lines.
? The Suggestion says to put `.\` in front.
? `cd Scripts`, `Get-DiskReport.ps1`, then `.\Get-DiskReport.ps1`.
! cd Scripts
! Get-DiskReport.ps1
! .\Get-DiskReport.ps1
~ if tried(/^get-diskreport(\.ps1)?\s*$/i): That is the refusal the task wanted. Now as the Suggestion says: `.\Get-DiskReport.ps1`.
~ cmd /^\.\\scripts\\get-diskreport/i: That works from your home folder. The task wants it from inside the folder: `cd Scripts` first.
# Parameters
## param > Parameters
A `param()` block turns fixed values into parameters, with a type and, if you like, a default. It must come first in the script, after the comments only. Then the same file serves every drive and every limit.
? Open the script with `notepad Get-DiskReport.ps1`. Replace the lines `$Drive = ''` and `$WarnPercent = 80` with a `param()` block, and save.
? The block is `param([string]$Drive, [int]$WarnPercent = 80)`. Then call it with `-Drive C -WarnPercent 50`.
? Save the script with `param([string]$Drive, [int]$WarnPercent = 80)` at the top, then `.\Get-DiskReport.ps1 -Drive C -WarnPercent 50`. C is 51 percent full, so it shows WARN.
! $f = 'C:\Users\miso\Scripts\Get-DiskReport.ps1'
! (Get-Content $f) -replace '^\$Drive = .*', 'param([string]$Drive,' -replace '^\$WarnPercent = 80', '    [int]$WarnPercent = 80)' | Set-Content $f
! .\Get-DiskReport.ps1 -Drive C -WarnPercent 50
~ if said(/get-diskreport/i, /Missing variable name in the parameter list/): This simulator still trips over a default value that is followed by another parameter. Give the default only to the last one: `param([string]$Drive, [int]$WarnPercent = 80)`.
~ if wLike(C:\Users\miso\Scripts\Get-DiskReport.ps1, /^\s*\$(Drive|WarnPercent)\s*=/im) && wLike(C:\Users\miso\Scripts\Get-DiskReport.ps1, /param\s*\(/i): The old lines `$Drive = ''` and `$WarnPercent = 80` are still in the script, and they overwrite your parameters. Delete them.
~ cmd /get-diskreport.*-warnpercent\s+50(?!.*-d)/i: That checks all drives. Add `-Drive C`.
## def > Parameters
A default is what the script uses when the caller says nothing. An empty `$Drive` means all drives here, and 80 is the warning limit.
? Run it with nothing after its name.
? `.\Get-DiskReport.ps1` and look for the line that starts with WARN.
? With 80 percent, only drive **D** warns: it is 92 percent full.
~ ans c: C is 51 percent full, below the default of 80. Run it without parameters and look again.
## vset > Checking input
`[ValidateSet()]` lists the values a parameter accepts. Anything else is refused before a single line of the script runs, and Tab learns to complete the allowed values.
? Put `[ValidateSet('C','D')]` right in front of `[string]$Drive`, save, and run it with `-Drive E`.
? The error ends with a line `FullyQualifiedErrorId : ...`. Take the part before the comma.
? `param([ValidateSet('C','D')][string]$Drive, ...)`, then `.\Get-DiskReport.ps1 -Drive E`. It is **ParameterArgumentValidationError**.
~ ans invaliddata: That is the CategoryInfo, one line higher. Read the very last line.
~ ans parentcontainserrorrecordexception: That is the type of the error. The question asks for the last line, FullyQualifiedErrorId.
~ cmd /get-diskreport.*-d\w*\s+'?e\b/i: If nothing at all appears, the ValidateSet is not in the script yet. Check with `Get-Content .\Get-DiskReport.ps1 -TotalCount 5`.
## mand > Mandatory parameters and switches
A mandatory parameter is never empty by accident: when it is missing, PowerShell stops and asks for it. A script that runs where nobody can answer then fails, instead of greeting nobody.
? Write a `param()` block with one parameter, `$Name`, marked `[Parameter(Mandatory)]`. The script prints `"Good morning, $Name"`.
? `notepad Hello.ps1`, or `Set-Content .\Hello.ps1` with a here-string. Then run `.\Hello.ps1` with nothing after it, and type a name when asked.
? `param([Parameter(Mandatory)][string]$Name)` on the first line, `"Good morning, $Name"` on the second. Then `.\Hello.ps1`.
! Set-Content C:\Users\miso\Scripts\Hello.ps1 @'
! param(
!     [Parameter(Mandatory)]
!     [string]$Name
! )
! "Good morning, $Name"
! '@
! .\Hello.ps1
~ cmd /^\.\\hello(\.ps1)?\s+\S/i: With a name it cannot show what happens without one. Run `.\Hello.ps1` alone.
~ if wexists(C:\Users\miso\Scripts\Hello.ps1) && !wLike(C:\Users\miso\Scripts\Hello.ps1, /Mandatory/i): The script exists, but `$Name` is not mandatory yet. Put `[Parameter(Mandatory)]` in front of it.
## shout > Mandatory parameters and switches
A `[switch]` is a parameter without a value: present means `$true`, absent means `$false`. Inside the script you test it with `if`.
? Add `[switch]$Shout` to the `param()` block, with a comma after `$Name`.
? In the script: `$text = "Good morning, $Name"`, then `if ($Shout) { $text = $text.ToUpper() }`, then `Write-Output $text`.
? Write those lines, then run `.\Hello.ps1 -Name Ana -Shout`.
! Set-Content C:\Users\miso\Scripts\Hello.ps1 @'
! param(
!     [Parameter(Mandatory)]
!     [string]$Name,
!     [switch]$Shout
! )
! $text = "Good morning, $Name"
! if ($Shout) { $text = $text.ToUpper() }
! Write-Output $text
! '@
! .\Hello.ps1 -Name Ana -Shout
~ if said(/hello/i, /Missing variable name in the parameter list/): This simulator still trips over a default value that is followed by another parameter. Put the parameter with the default last.
~ cmd /-shout\s+\$?true/i: A switch takes no value. `-Shout` alone is enough.
# Exit codes and scopes
## exit > Exit codes
`exit 2` ends the script at once and hands the number to whoever started it. Check the input first, say what is wrong with `Write-Warning`, then exit.
? `param([int]$Berth)`, then `if ($Berth -lt 1 -or $Berth -gt 4) { ... exit 2 }`, then the normal line.
? Run it with a bad berth, like `-Berth 7`, and type `$LASTEXITCODE` straight after.
? Write the script, then `.\Test-Berth.ps1 -Berth 7` and `$LASTEXITCODE`, which prints 2.
! Set-Content C:\Users\miso\Scripts\Test-Berth.ps1 @'
! param([int]$Berth)
! if ($Berth -lt 1 -or $Berth -gt 4) {
!     Write-Warning "There is no berth $Berth. Use 1 to 4."
!     exit 2
! }
! "Berth $Berth is open"
! '@
! .\Test-Berth.ps1 -Berth 7
! $LASTEXITCODE
~ cmd /^\$\?\s*$/: `$?` only says True or False. The number is in `$LASTEXITCODE`.
~ cmd /^echo \$\?|^\$\?/i: In PowerShell the exit code is in `$LASTEXITCODE`.
~ cmd /^return\s+2/i: `return` leaves a function or script, but sets no exit code. Use `exit 2`.
## last > Exit codes
`$LASTEXITCODE` is not "the result of the last command". Only `exit` and real programs change it. A script that runs to its last line without `exit` leaves the old number standing.
? Run `.\Hello.ps1 -Name Ana`. Then `$LASTEXITCODE`.
? Hello.ps1 has no `exit`. So who set the number you see?
? It still says **2**, from Test-Berth.ps1. `$?` would say True.
~ ans 0: That would make sense, but a script without `exit` leaves the number alone. Run `$LASTEXITCODE` and look.
~ ans true: That is `$?`. The question asks for `$LASTEXITCODE`.
## src > Dot-sourcing
Run normally, a script gets its own scope, and its variables are gone when it ends. With a dot and a space in front, it runs in your scope, and everything it sets stays.
? First run it normally and type `$ReportDir`. Empty. Now load it the other way.
? Put a dot and a space in front of the path: `. .\Harbour.ps1`.
? `. .\Harbour.ps1`, then `$ReportDir` shows `C:\Users\miso\Reports`.
! . C:\Users\miso\Scripts\Harbour.ps1
~ cmd /^\.\\harbour(\.ps1)?\s*$/i: That ran it in its own scope, which is gone now. Put a dot and a space in front: `. .\Harbour.ps1`.
~ cmd /^\.\.\\harbour/i: Almost. The dot needs a space after it: `. .\Harbour.ps1`.
~ cmd /^\$reportdir\s*\=/i: That sets it by hand. The task is to load the settings file.
# Output that can be used
## amp > Paths with spaces
In quotes, a path is only a string, and PowerShell prints it back. The call operator `&` says: run this. You need it for every path with a space, and for paths in variables.
? Type the path in quotes, so the space does not split it. What happens?
? Put `&` and a space in front of the quoted path.
? `& 'C:\Users\miso\Port Tools\Show-Tides.ps1'`. The evening high water is at **19:08**.
~ cmd /^['"]c:\\users\\miso\\port tools/i: That only printed the text back. Put `&` and a space in front of it.
~ cmd /^c:\\users\\miso\\port tools/i: The space splits the path in two. Put the path in quotes, and `&` in front.
~ ans 06:42: That is the morning. Look at the last line.
~ ans 4.6: That is the height. The question asks for the time.
## host > Three kinds of output
`>` saves the output of a script in a file. `Write-Host` writes past it, straight to the screen. Data must go to `Write-Output`; messages for the person at the screen may stay with `Write-Host`.
? Try it first: `& 'C:\Users\miso\Port Tools\Show-Tides.ps1' > C:\Users\miso\Reports\tides.txt`, then read the file. It is empty.
? Change only the three lines with times from `Write-Host` to `Write-Output`. Keep the title line, then save the output again.
? In Notepad, turn `Write-Host '06:42 ...'` and the two lines below it into `Write-Output`. Then `& 'C:\Users\miso\Port Tools\Show-Tides.ps1' > C:\Users\miso\Reports\tides.txt`.
! $t = 'C:\Users\miso\Port Tools\Show-Tides.ps1'
! (Get-Content $t) -replace "^Write-Host ('\d)", 'Write-Output $1' | Set-Content $t
! & $t > C:\Users\miso\Reports\tides.txt
~ if wLike(C:\Users\miso\Reports\tides.txt, /Tide table/i): The title went into the file too. Leave the title line with `Write-Host`, so it stays on the screen.
~ if wexists(C:\Users\miso\Reports\tides.txt) && !wLike(C:\Users\miso\Reports\tides.txt, /\d\d:\d\d/): The file is empty: `Write-Host` went past it. Change the three time lines to `Write-Output`.
~ cmd /\*>|6>/: In Windows PowerShell 5.1 that would catch the host messages too, but it does not fix the script. Change the data lines to `Write-Output`.
