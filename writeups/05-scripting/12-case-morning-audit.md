# Case file: the morning audit

IT never wants to find out by luck again. Write one PowerShell script that checks WS-12 every morning for the things that went wrong last month, reports objects and a CSV, keeps going when a check fails, and says with its exit code whether somebody has to look.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/12-case-morning-audit) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Build it

### 1. Start `C:\Scripts\Invoke-MorningAudit.ps1`: a `param()` for the CSV path, a list for the findings, and a function `Add-Finding` that adds one object to it. Run it once

A script that others rely on starts with its parameters, then a place to collect results. The helper `Add-Finding` makes every check one short line, and every finding the same kind of object.

```
$b = @'
param([string]$OutFile = "C:\Reports\morning-audit-$(Get-Date -Format 'yyyy-MM-dd').csv")
$findings = [System.Collections.Generic.List[object]]::new()
function Add-Finding {
param([string]$Check, [string]$Item, [string]$Detail)
$f = [pscustomobject]@{ Check = $Check; Item = $Item; Detail = $Detail }
$findings.Add($f)
$f
}
'@
Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
C:\Scripts\Invoke-MorningAudit.ps1
```

### 2. Check 1: every member of the local Administrators group who is not `Administrator` or `mary` is a finding

Every administrator can undo every other check. So the first question is who they are. The list of who should be there is short, and everyone else is a finding.

```
$b = @'
# 1. Administrators
$expected = 'WS-12\Administrator', 'WS-12\mary'
foreach ($m in Get-LocalGroupMember Administrators) {
if ($m.Name -notin $expected) { Add-Finding 'Admins' $m.Name 'Not on the list of expected administrators' }
}
'@
Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
C:\Scripts\Invoke-MorningAudit.ps1
```

### 3. Check 2: a service that is set to start automatically but is not running is a finding

A service that is meant to start by itself but is not running is either broken or stopped on purpose. Both are worth a line in the morning.

```
$b = @'
# 2. Services that should run
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } | ForEach-Object {
Add-Finding 'Services' $_.Name "$($_.DisplayName) is set to Automatic but is $($_.Status)"
}
'@
Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
C:\Scripts\Invoke-MorningAudit.ps1
```

### 4. Check 3: a Run key entry or a scheduled task outside `\Microsoft\` whose program is not under Program Files or Windows is a finding

Last month the attacker came back through a Run key and a scheduled task. Real programs live in Program Files or Windows; a command that starts anywhere else is worth a look.

```
$b = @'
# 3. Programs that start by themselves
$safe = '^"?(C:\\Program Files|C:\\Windows|%windir%|%ProgramFiles%)'
foreach ($key in 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run', 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run') {
$k = Get-Item $key
foreach ($name in $k.Property) {
$cmd = $k.GetValue($name)
if ($cmd -notmatch $safe) { Add-Finding 'Autostart' $name "Run key: $cmd" }
}
}
Get-ScheduledTask | Where-Object TaskPath -notlike '\Microsoft\*' | ForEach-Object {
$exe = $_.Actions[0].Execute
if ($exe -notmatch $safe) { Add-Finding 'Autostart' $_.TaskName "Task by $($_.Author): $exe" }
}
'@
Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
C:\Scripts\Invoke-MorningAudit.ps1
```

### 5. Check 4: five or more failed sign-ins (event 4625) in the last day are a finding. Run it as Mary: it must say that it could not read the log, without red text

This check needs a right that Mary does not have. A good audit says so and carries on with the other checks. That is what `try` with `-ErrorAction Stop` and a `catch` for the exact type are for.

```
$b = @'
# 4. Failed sign-ins in the last day
try {
$events = Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddDays(-1) } -ErrorAction Stop
if ($events.Count -ge 5) { Add-Finding 'Sign-ins' 'Security log' "$($events.Count) failed sign-ins in the last day" }
}
catch [System.UnauthorizedAccessException] {
Add-Finding 'Sign-ins' 'Security log' 'Could not read the Security log. Run the audit as administrator.'
}
catch {
if ($_.Exception.Message -notmatch 'No events were found') { Add-Finding 'Sign-ins' 'Security log' $_.Exception.Message }
}
'@
Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
C:\Scripts\Invoke-MorningAudit.ps1
```

## Run it for real

### 6. Now run the audit in PowerShell (Admin). How many sign-ins failed in the last day?

In the administrator window the same script may read the Security log. Now the check really runs, and the number is the finding.

- Open PowerShell (Admin) and run `C:\Scripts\Invoke-MorningAudit.ps1` there.
- Read the line with Sign-ins.

**Answer:** `18`

### 7. Check 5: Defender with real-time protection off, or with signatures older than 3 days, is a finding

Last month Defender was told to look away. Two properties of `Get-MpComputerStatus` say whether it is watching and how fresh its knowledge is.

```
$b = @'
# 5. Microsoft Defender
try {
$mp = Get-MpComputerStatus -ErrorAction Stop
if (-not $mp.RealTimeProtectionEnabled) { Add-Finding 'Defender' 'Real-time protection' 'Off' }
if ($mp.AntivirusSignatureAge -gt 3) { Add-Finding 'Defender' 'Signatures' "$($mp.AntivirusSignatureAge) days old" }
}
catch {
Add-Finding 'Defender' 'Status' "Could not ask Defender: $($_.Exception.Message)"
}
'@
Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
C:\Scripts\Invoke-MorningAudit.ps1
```

### 8. At the end, export the findings to the CSV of the day, like `C:\Reports\morning-audit-2026-11-18.csv`, and leave with exit code 1 when there are any, 0 when there are none. Run it and read `$LASTEXITCODE`

Paige reads the CSV; Task Scheduler and her monitoring read the exit code. Both come from the same list. `exit` ends the whole script, so it is the very last line.

```
$b = @'
# Results
New-Item (Split-Path $OutFile) -ItemType Directory -Force | Out-Null
$findings | Export-Csv $OutFile -NoTypeInformation
if ($findings.Count -gt 0) { exit 1 }
exit 0
'@
Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
C:\Scripts\Invoke-MorningAudit.ps1
$LASTEXITCODE
```

### 9. Compare today's CSV with yesterday's, `C:\Reports\morning-audit-2026-11-17.csv`, on Check and Item. Which service was a finding yesterday and is fine today?

A finding that was there yesterday is known work. What changed overnight is the news. `Compare-Object` shows the rows that are only on one side.

- `$old = Import-Csv C:\Reports\morning-audit-2026-11-17.csv`, `$new = Import-Csv C:\Reports\morning-audit-2026-11-18.csv`.
- `Compare-Object $old $new -Property Check, Item`. `<=` means only yesterday.

**Answer:** `Spooler`

## Every morning

### 10. Let it run every morning at 6:30, as SYSTEM, as a task called `Morning audit`

A script nobody starts is a script nobody runs. As a task for SYSTEM it runs at 6:30 whether anybody is signed in or not, with the right to read every log.

```
[psadmin] $a = New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -File C:\Scripts\Invoke-MorningAudit.ps1'
[psadmin] $t = New-ScheduledTaskTrigger -Daily -At 6:30am
[psadmin] $p = New-ScheduledTaskPrincipal -UserId SYSTEM -RunLevel Highest
[psadmin] Register-ScheduledTask 'Morning audit' -Action $a -Trigger $t -Principal $p
```

### 11. Write the morning report for Paige

The script points, you look closer. Most answers are in today's findings. For the sign-ins, group the events by account and computer, as the lesson shows, in the administrator window.

- tmp_support, HLBackup, PrintHelper, Printer Status Check by tmp_support, 18, Administrator from KIOSK-3, signatures 9 days old, and the script reported the log and carried on.
