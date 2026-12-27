# PowerShell scripts and parameters

Turn a colleague's script with hard-coded values into a real tool, with parameters, checked input, honest exit codes and output that can be saved. And learn why the execution policy stops you, and why it does not stop an attacker.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/09-powershell-scripts) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Why the script will not run

### 1. Run `Scripts\Get-DiskReport.ps1`. PowerShell refuses. List the execution policy of every scope: which scope holds the setting that blocks it?

Windows PowerShell loads no scripts until somebody allows it. Which setting applies comes from five scopes, read from top to bottom, and the first one that is not `Undefined` wins.

- Run it first: `.\Scripts\Get-DiskReport.ps1`. Read the red text. Then ask for the policies.
- `Get-ExecutionPolicy -List` shows every scope. Only one line is not Undefined.

**Answer:** `LocalMachine`

### 2. Run the report once in a new PowerShell with `-ExecutionPolicy Bypass`, without changing any setting

`powershell` starts a new PowerShell inside this one. With `-ExecutionPolicy Bypass` it sets the Process scope of that new shell only, runs the file and ends. No setting is changed, no administrator is asked.

```
powershell -ExecutionPolicy Bypass -File .\Scripts\Get-DiskReport.ps1
```

### 3. Now allow local scripts properly, for Mary's account only: `RemoteSigned` in the scope `CurrentUser`

`RemoteSigned` for `CurrentUser` is the usual choice on a work laptop: your own scripts run, scripts with the mark of the web need a signature or `Unblock-File`. It needs no administrator, and it changes nothing for other accounts.

```
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Running scripts

### 4. Go into the `Scripts` folder and type the name of the report alone. Then run it the way PowerShell suggests

PowerShell runs nothing from the current folder by its bare name, even when you stand right next to it. That keeps a planted file from posing as a real command. The error is followed by a Suggestion that tells you exactly what to type.

```
cd Scripts
Get-DiskReport.ps1
.\Get-DiskReport.ps1
```

## Parameters

### 5. Turn the two values at the top into parameters `-Drive` and `-WarnPercent` (default 80). Then check drive C only, with a warning from 50 percent

A `param()` block turns fixed values into parameters, with a type and, if you like, a default. It must come first in the script, after the comments only. Then the same file serves every drive and every limit.

```
$f = 'C:\Users\mary\Scripts\Get-DiskReport.ps1'
(Get-Content $f) -replace '^\$Drive = .*', 'param([string]$Drive,' -replace '^\$WarnPercent = 80', '    [int]$WarnPercent = 80)' | Set-Content $f
.\Get-DiskReport.ps1 -Drive C -WarnPercent 50
```

### 6. Run the report without any parameter. Which drive gets a WARN with the default of 80 percent?

A default is what the script uses when the caller says nothing. An empty `$Drive` means all drives here, and 80 is the warning limit.

- Run it with nothing after its name.
- `.\Get-DiskReport.ps1` and look for the line that starts with WARN.

**Answer:** `D`

### 7. This laptop only has C and D. Let `-Drive` accept nothing else, then ask for drive E. Which FullyQualifiedErrorId does the error end with?

`[ValidateSet()]` lists the values a parameter accepts. Anything else is refused before a single line of the script runs, and Tab learns to complete the allowed values.

- Put `[ValidateSet('C','D')]` right in front of `[string]$Drive`, save, and run it with `-Drive E`.
- The error ends with a line `FullyQualifiedErrorId : ...`. Take the part before the comma.

**Answer:** `ParameterArgumentValidationError`

### 8. Write `Scripts\Hello.ps1`. It prints `Good morning, ` and a name, and the name is mandatory. Run it without a name

A mandatory parameter is never empty by accident: when it is missing, PowerShell stops and asks for it. A script that runs where nobody can answer then fails, instead of greeting nobody.

```
Set-Content C:\Users\mary\Scripts\Hello.ps1 @'
param(
    [Parameter(Mandatory)]
    [string]$Name
)
"Good morning, $Name"
'@
.\Hello.ps1
```

### 9. Give `Hello.ps1` a switch `-Shout` that prints the greeting in capital letters, and use it

A `[switch]` is a parameter without a value: present means `$true`, absent means `$false`. Inside the script you test it with `if`.

```
Set-Content C:\Users\mary\Scripts\Hello.ps1 @'
param(
    [Parameter(Mandatory)]
    [string]$Name,
    [switch]$Shout
)
$text = "Good morning, $Name"
if ($Shout) { $text = $text.ToUpper() }
Write-Output $text
'@
.\Hello.ps1 -Name Ana -Shout
```

## Exit codes and scopes

### 10. Write `Scripts\Test-Berth.ps1` with a parameter `-Berth`. Berths 1 to 4 are fine; anything else ends the script with exit code 2. Prove it with `$LASTEXITCODE`

`exit 2` ends the script at once and hands the number to whoever started it. Check the input first, say what is wrong with `Write-Warning`, then exit.

```
Set-Content C:\Users\mary\Scripts\Test-Berth.ps1 @'
param([int]$Berth)
if ($Berth -lt 1 -or $Berth -gt 4) {
    Write-Warning "There is no berth $Berth. Use 1 to 4."
    exit 2
}
"Berth $Berth is open"
'@
.\Test-Berth.ps1 -Berth 7
$LASTEXITCODE
```

### 11. Now run `.\Hello.ps1 -Name Ana`, which works, and read `$LASTEXITCODE` once more. What does it say?

`$LASTEXITCODE` is not "the result of the last command". Only `exit` and real programs change it. A script that runs to its last line without `exit` leaves the old number standing.

- Run `.\Hello.ps1 -Name Ana`. Then `$LASTEXITCODE`.
- Hello.ps1 has no `exit`. So who set the number you see?

**Answer:** `2`

### 12. `Scripts\Harbour.ps1` holds settings for all scripts. Load it so that `$ReportDir` is set in your own window

Run normally, a script gets its own scope, and its variables are gone when it ends. With a dot and a space in front, it runs in your scope, and everything it sets stays.

```
. C:\Users\mary\Scripts\Harbour.ps1
```

## Output that can be used

### 13. `Show-Tides.ps1` lies in `C:\Users\mary\Port Tools`, a folder with a space in its name. Run it by its full path. When is high water in the evening?

In quotes, a path is only a string, and PowerShell prints it back. The call operator `&` says: run this. You need it for every path with a space, and for paths in variables.

- Type the path in quotes, so the space does not split it. What happens?
- Put `&` and a space in front of the quoted path.

**Answer:** `19:08`

### 14. Save the three tide lines in `Reports\tides.txt`, while the title keeps showing on the screen only

`>` saves the output of a script in a file. `Write-Host` writes past it, straight to the screen. Data must go to `Write-Output`; messages for the person at the screen may stay with `Write-Host`.

```
$t = 'C:\Users\mary\Port Tools\Show-Tides.ps1'
(Get-Content $t) -replace "^Write-Host ('\d)", 'Write-Output $1' | Set-Content $t
& $t > C:\Users\mary\Reports\tides.txt
```
