# Build it
## skel > The shape of the script
A script that others rely on starts with its parameters, then a place to collect results. The helper `Add-Finding` makes every check one short line, and every finding the same kind of object.
? Open the file with `notepad C:\Scripts\Invoke-MorningAudit.ps1`, and write under the comment. Or add lines from the console with `Add-Content`.
? The lesson has the whole beginning under "The shape of the script": `param()`, `$findings = [System.Collections.Generic.List[object]]::new()` and `function Add-Finding { ... }`.
? Save, then run it with `C:\Scripts\Invoke-MorningAudit.ps1`. It prints nothing yet, and that is right.
! $b = @'
! param([string]$OutFile = "C:\Reports\morning-audit-$(Get-Date -Format 'yyyy-MM-dd').csv")
! $findings = [System.Collections.Generic.List[object]]::new()
! function Add-Finding {
! param([string]$Check, [string]$Item, [string]$Detail)
! $f = [pscustomobject]@{ Check = $Check; Item = $Item; Detail = $Detail }
! $findings.Add($f)
! $f
! }
! '@
! Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
! C:\Scripts\Invoke-MorningAudit.ps1
~ cmd /^Invoke-MorningAudit(\.ps1)?\s*$/i: PowerShell does not look in the current folder by itself. Use the full path, or `.\Invoke-MorningAudit.ps1` in C:\Scripts.
~ if wexists(C:\Scripts\Invoke-MorningAudit.ps1) && !wLike(C:\Scripts\Invoke-MorningAudit.ps1, /function\s+Add-Finding/i): The file has no `Add-Finding` yet. Did you save it?
~ cmd /^powershell(\.exe)?\s+.*-ExecutionPolicy\s+Bypass/i: There is no need to switch the policy off. RemoteSigned lets your own scripts run.
## admins > Check 1: administrators
Every administrator can undo every other check. So the first question is who they are. The list of who should be there is short, and everyone else is a finding.
? `Get-LocalGroupMember Administrators` lists them. Their names start with `WS-12\`.
? `$expected = 'WS-12\Administrator', 'WS-12\mira'`, then a `foreach` with `if ($m.Name -notin $expected)`.
? Add the block from "Check 1: administrators" to the end of the script and run it. It finds **tmp_support**.
! $b = @'
! # 1. Administrators
! $expected = 'WS-12\Administrator', 'WS-12\mira'
! foreach ($m in Get-LocalGroupMember Administrators) {
! if ($m.Name -notin $expected) { Add-Finding 'Admins' $m.Name 'Not on the list of expected administrators' }
! }
! '@
! Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
! C:\Scripts\Invoke-MorningAudit.ps1
~ if said(/Invoke-MorningAudit/i, /WS-12\\mira\b/i): Mira is on the list of expected administrators. Write the names with `WS-12\` in front, as `Get-LocalGroupMember` does.
~ cmd /-notin\s+\$expected/i: Run the script after saving, to see what it finds.
## svcs > Check 2: services
A service that is meant to start by itself but is not running is either broken or stopped on purpose. Both are worth a line in the morning.
? `Get-Service` gives Name, DisplayName, Status and StartType.
? `Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' }`, then `ForEach-Object { Add-Finding ... }`.
? Add the block from "Check 2: services" and run the script. It finds HLBackup, the Harbourline Backup Agent.
! $b = @'
! # 2. Services that should run
! Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } | ForEach-Object {
! Add-Finding 'Services' $_.Name "$($_.DisplayName) is set to Automatic but is $($_.Status)"
! }
! '@
! Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
! C:\Scripts\Invoke-MorningAudit.ps1
~ cmd /StartType\s+-eq\s+Auto\b/i: The value is spelt out: `'Automatic'`.
## auto > Check 3: things that start by themselves
Last month the attacker came back through a Run key and a scheduled task. Real programs live in Program Files or Windows; a command that starts anywhere else is worth a look.
? `$k = Get-Item 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run'`, then `$k.Property` gives the names and `$k.GetValue($name)` each command. Do the same for HKLM.
? For tasks: `Get-ScheduledTask | Where-Object TaskPath -notlike '\Microsoft\*'`, and `$_.Actions[0].Execute` for the program.
? Add the block from "Check 3: things that start by themselves". It finds PrintHelper and Printer Status Check, and not Mailbox or Tidebrowser.
! $b = @'
! # 3. Programs that start by themselves
! $safe = '^"?(C:\\Program Files|C:\\Windows|%windir%|%ProgramFiles%)'
! foreach ($key in 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run', 'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run') {
! $k = Get-Item $key
! foreach ($name in $k.Property) {
! $cmd = $k.GetValue($name)
! if ($cmd -notmatch $safe) { Add-Finding 'Autostart' $name "Run key: $cmd" }
! }
! }
! Get-ScheduledTask | Where-Object TaskPath -notlike '\Microsoft\*' | ForEach-Object {
! $exe = $_.Actions[0].Execute
! if ($exe -notmatch $safe) { Add-Finding 'Autostart' $_.TaskName "Task by $($_.Author): $exe" }
! }
! '@
! Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
! C:\Scripts\Invoke-MorningAudit.ps1
~ if said(/Invoke-MorningAudit/i, /Mailbox|Tidebrowser/i): Mailbox and Tidebrowser live in Program Files. Check your pattern: a backslash must be doubled, and some commands start with a quote, `^"?`.
~ cmd /Get-ItemProperty\s.*Run/i: `Get-ItemProperty` mixes the values with PSPath and friends. `(Get-Item $key).Property` gives only the names.
## logon > Check 4: failed sign-ins
This check needs a right that Mira does not have. A good audit says so and carries on with the other checks. That is what `try` with `-ErrorAction Stop` and a `catch` for the exact type are for.
? `Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddDays(-1) } -ErrorAction Stop`, inside `try`.
? `catch [System.UnauthorizedAccessException] { Add-Finding 'Sign-ins' 'Security log' 'Could not read the Security log. Run the audit as administrator.' }`
? Add the block from "Check 4: failed sign-ins" and run it in the normal window. No red, one finding about the log.
! $b = @'
! # 4. Failed sign-ins in the last day
! try {
! $events = Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddDays(-1) } -ErrorAction Stop
! if ($events.Count -ge 5) { Add-Finding 'Sign-ins' 'Security log' "$($events.Count) failed sign-ins in the last day" }
! }
! catch [System.UnauthorizedAccessException] {
! Add-Finding 'Sign-ins' 'Security log' 'Could not read the Security log. Run the audit as administrator.'
! }
! catch {
! if ($_.Exception.Message -notmatch 'No events were found') { Add-Finding 'Sign-ins' 'Security log' $_.Exception.Message }
! }
! '@
! Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
! C:\Scripts\Invoke-MorningAudit.ps1
~ if said(/Invoke-MorningAudit/i, /At line:/): There is still red text. Add `-ErrorAction Stop` to `Get-WinEvent`, and put it in `try` with a `catch`.
~ if said(/Invoke-MorningAudit/i, /\b18\b/): That ran as administrator. Run it once in the normal window too, to see how it handles the missing right.
~ cmd /catch\s*\{\s*\}/i: An empty catch hides that the check did not run. Report it with `Add-Finding`.
# Run it for real
## admin > Check 4: failed sign-ins
In the administrator window the same script may read the Security log. Now the check really runs, and the number is the finding.
? Open PowerShell (Admin) and run `C:\Scripts\Invoke-MorningAudit.ps1` there.
? Read the line with Sign-ins.
? It says **18** failed sign-ins in the last day. 17 of them came within a few minutes.
! [psadmin] C:\Scripts\Invoke-MorningAudit.ps1
~ ans 17: That is the guessing from one computer. The question is all failed sign-ins of the last day.
~ ans 19: One of the events is three days old. The check looks at the last day only.
~ ans 1: Run the audit in the administrator window, where it may read the log.
## mp > Check 5: Defender
Last month Defender was told to look away. Two properties of `Get-MpComputerStatus` say whether it is watching and how fresh its knowledge is.
? `$mp = Get-MpComputerStatus`, then `$mp.RealTimeProtectionEnabled` and `$mp.AntivirusSignatureAge`.
? Two `if` lines with `Add-Finding`, inside `try` and `catch` like check 4.
? Add the block from "Check 5: Defender" and run the script. Its signatures are 9 days old.
! $b = @'
! # 5. Microsoft Defender
! try {
! $mp = Get-MpComputerStatus -ErrorAction Stop
! if (-not $mp.RealTimeProtectionEnabled) { Add-Finding 'Defender' 'Real-time protection' 'Off' }
! if ($mp.AntivirusSignatureAge -gt 3) { Add-Finding 'Defender' 'Signatures' "$($mp.AntivirusSignatureAge) days old" }
! }
! catch {
! Add-Finding 'Defender' 'Status' "Could not ask Defender: $($_.Exception.Message)"
! }
! '@
! Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
! C:\Scripts\Invoke-MorningAudit.ps1
~ cmd /Update-MpSignature/i: That fixes the laptop, and you should, after the report. The task is to let the script notice.
## out > Results: a CSV and an exit code
Priya reads the CSV; Task Scheduler and her monitoring read the exit code. Both come from the same list. `exit` ends the whole script, so it is the very last line.
? `$findings | Export-Csv $OutFile -NoTypeInformation`, and make the folder first with `New-Item ... -Force`.
? `if ($findings.Count -gt 0) { exit 1 }`, then `exit 0`. Run the script, then `$LASTEXITCODE`.
? Add the block from "Results: a CSV and an exit code", run the script, then `$LASTEXITCODE` prints 1.
! $b = @'
! # Results
! New-Item (Split-Path $OutFile) -ItemType Directory -Force | Out-Null
! $findings | Export-Csv $OutFile -NoTypeInformation
! if ($findings.Count -gt 0) { exit 1 }
! exit 0
! '@
! Add-Content C:\Scripts\Invoke-MorningAudit.ps1 $b
! C:\Scripts\Invoke-MorningAudit.ps1
! $LASTEXITCODE
~ if said(/^\s*\$LASTEXITCODE\s*$/i, /^\s*0\s*$/m): 0 means all clear, and there are findings. Is the `exit 1` there, after the export?
~ cmd /^\$\?\s*$/i: `$?` only says whether the last command worked. The code itself is in `$LASTEXITCODE`.
~ cmd /Export-Csv(?!.*-NoTypeInformation)/i: Without `-NoTypeInformation`, Windows PowerShell writes a #TYPE line at the top of the file.
## diff > Today and yesterday
A finding that was there yesterday is known work. What changed overnight is the news. `Compare-Object` shows the rows that are only on one side.
? `$old = Import-Csv C:\Reports\morning-audit-2026-11-17.csv`, `$new = Import-Csv C:\Reports\morning-audit-2026-11-18.csv`.
? `Compare-Object $old $new -Property Check, Item`. `<=` means only yesterday.
? Yesterday **Spooler**, the Print Spooler, was stopped. Today it runs. HLBackup and the sign-ins are new.
! $old = Import-Csv C:\Reports\morning-audit-2026-11-17.csv
! $new = Import-Csv C:\Reports\morning-audit-2026-11-18.csv
! Compare-Object $old $new -Property Check, Item
~ ans HLBackup: That one is new today. Which service was only in yesterday's file?
~ ans BITS: BITS starts by hand on this laptop. Look at the rows with `<=`.
~ cmd /Compare-Object\s+\$old\s+\$new\s*$/i: Without `-Property` the whole rows are compared as text. Compare on `Check, Item`.
# Every morning
## sched > Every morning
A script nobody starts is a script nobody runs. As a task for SYSTEM it runs at 6:30 whether anybody is signed in or not, with the right to read every log.
? In PowerShell (Admin): an action with `-Execute powershell.exe -Argument '-NoProfile -File C:\Scripts\Invoke-MorningAudit.ps1'`.
? A trigger with `-Daily -At 6:30am`, and a principal with `-UserId SYSTEM -RunLevel Highest`.
? Then `Register-ScheduledTask 'Morning audit' -Action $a -Trigger $t -Principal $p`.
! [psadmin] $a = New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -File C:\Scripts\Invoke-MorningAudit.ps1'
! [psadmin] $t = New-ScheduledTaskTrigger -Daily -At 6:30am
! [psadmin] $p = New-ScheduledTaskPrincipal -UserId SYSTEM -RunLevel Highest
! [psadmin] Register-ScheduledTask 'Morning audit' -Action $a -Trigger $t -Principal $p
~ if task(Morning audit) && !task(Morning audit, SYSTEM): The task runs as Mira. Make it again with `-Principal $p` for SYSTEM, and `-Force`.
~ if task(Morning audit) && !taskat(Morning audit, 06:30): The task is there, but at another time. Make it again with `-At 6:30am` and `-Force`.
~ cmd /-Argument\s+['"]?C:\\Scripts/i: The program is powershell.exe. The script goes into its argument, after `-File`.
## rep > The report
The script points, you look closer. Most answers are in today's findings. For the sign-ins, group the events by account and computer, as the lesson shows, in the administrator window.
? Open the Report window. The first five answers are in the output of the script and in the details of Printer Status Check.
? For the sign-ins: `Get-WinEvent ... | ForEach-Object { if ($_.Message -match 'Workstation Name:\s+(\S+)') { $Matches[1] } } | Group-Object -NoElement`, and the same with the account name.
? tmp_support, HLBackup, PrintHelper, Printer Status Check by tmp_support, 18, Administrator from KIOSK-3, signatures 9 days old, and the script reported the log and carried on.
