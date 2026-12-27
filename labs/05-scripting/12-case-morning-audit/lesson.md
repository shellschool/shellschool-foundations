# Case file: the morning audit

## What you'll learn
- How to turn a list of manual checks into one script that anyone can run
- How to collect findings as objects, show them, export them and count them
- How to keep a script going when one check fails, and report that too
- How an exit code tells a task or a tool whether somebody has to look
- How to compare today with yesterday, and run the whole thing every morning

## The call
Priya Raman runs IT at Harbourline. Last month WS-12 was broken into, and you found it because Mira called. Every way back in was something a script could have seen: a new administrator, a Run key, a scheduled task, Defender told to look away. Priya wants one script, `C:\Scripts\Invoke-MorningAudit.ps1`, that looks at all of that every morning and tells her what needs attention before she has finished her coffee.

The file is already there, with her list of checks at the top in a comment. Open it with `notepad C:\Scripts\Invoke-MorningAudit.ps1`, or type the parts into the console with `Add-Content`.

## What the script checks
| Check | Command | A finding is |
|---|---|---|
| Administrators | `Get-LocalGroupMember Administrators` | Anyone but Administrator and mira |
| Services | `Get-Service` | StartType Automatic, but not Running |
| Run keys | `Get-Item HKLM:\...\Run`, `HKCU:\...\Run` | A program outside Program Files and Windows |
| Scheduled tasks | `Get-ScheduledTask` | A task outside `\Microsoft\` with such a program |
| Failed sign-ins | `Get-WinEvent`, event **4625** | Five or more in the last day |
| Defender | `Get-MpComputerStatus` | Real-time protection off, or signatures older than 3 days |

These are known places, so they make a good **baseline**: what this laptop should look like. Anything else is a finding, and each finding is one object with three properties: which check, which item, and a sentence about it.

## The shape of the script
```
param([string]$OutFile = "C:\Reports\morning-audit-$(Get-Date -Format 'yyyy-MM-dd').csv")
$findings = [System.Collections.Generic.List[object]]::new()
function Add-Finding {
    param([string]$Check, [string]$Item, [string]$Detail)
    $f = [pscustomobject]@{ Check = $Check; Item = $Item; Detail = $Detail }
    $findings.Add($f)
    $f
}
```
- `param()` comes first in a script. With a default, the script runs alone, and a test can still give it another path.
- The list keeps every finding for the CSV and for the exit code at the end.
- `Add-Finding` both stores the object and outputs it, so the findings also appear on the screen as one table.
- A function inside a script must be defined before the lines that call it.

Run a script by its path: `C:\Scripts\Invoke-MorningAudit.ps1`, or `.\Invoke-MorningAudit.ps1` in its folder. The execution policy of this laptop is RemoteSigned, so your own scripts may run.

## Check 1: administrators
```
$expected = 'WS-12\Administrator', 'WS-12\mira'
foreach ($m in Get-LocalGroupMember Administrators) {
    if ($m.Name -notin $expected) { Add-Finding 'Admins' $m.Name 'Not on the list of expected administrators' }
}
```
`-notin` asks whether a value is missing from a list. The names come with the computer in front, so the list must have it too.

## Check 2: services
```
Get-Service | Where-Object { $_.StartType -eq 'Automatic' -and $_.Status -ne 'Running' } | ForEach-Object {
    Add-Finding 'Services' $_.Name "$($_.DisplayName) is set to Automatic but is $($_.Status)"
}
```
A backup agent that should run and does not is a quiet disaster: nobody notices until the day the backup is needed. `Get-CimInstance Win32_Service` gives the same with StartMode and State.

## Check 3: things that start by themselves
| Place | Read it with |
|---|---|
| `HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run` | `(Get-Item $key).Property` for the names, `.GetValue($name)` for each command |
| `HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run` | The same, for the signed-in user |
| Scheduled tasks | `Get-ScheduledTask`, with `.Actions[0].Execute` and `.Author` |

```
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
```
Programs belong in Program Files or Windows, where only administrators may write. A program in `Temp`, `AppData` or `C:\Users\Public` can be replaced by anyone who can write there. In a regular expression a backslash must be doubled, and `^"?` allows the quote that many Run commands start with.

## Check 4: failed sign-ins
Event **4625** means that a sign-in failed. One is a typo. Many in a row, for one account, from one computer, is somebody guessing.
```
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
```
Only administrators may read the Security log. Run as Mira, `Get-WinEvent` fails, and that failure is a finding of its own: the check **did not run**. Without `try`, Priya would see red text in a log nobody reads. With `catch` and nothing in it, she would see a false all clear.

`Get-WinEvent` also reports an error when nothing matches, "No events were found", and with `-ErrorAction Stop` it lands in `catch`. For this check that is good news, not a finding.

To look closer, read the account and the computer out of each message:
```
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4625; StartTime = (Get-Date).AddDays(-1) } |
    ForEach-Object { if ($_.Message -match 'Failed:[\s\S]*?Account Name:\s+(\S+)') { $Matches[1] } } | Group-Object -NoElement
```
Use `Workstation Name:` or `Source Network Address:` in the pattern for where they came from.

## Check 5: Defender
```
try {
    $mp = Get-MpComputerStatus -ErrorAction Stop
    if (-not $mp.RealTimeProtectionEnabled) { Add-Finding 'Defender' 'Real-time protection' 'Off' }
    if ($mp.AntivirusSignatureAge -gt 3) { Add-Finding 'Defender' 'Signatures' "$($mp.AntivirusSignatureAge) days old" }
}
catch {
    Add-Finding 'Defender' 'Status' "Could not ask Defender: $($_.Exception.Message)"
}
```
Signatures normally update several times a day. Old ones mean that updates are broken or blocked, and new malware gets through.

## Results: a CSV and an exit code
```
New-Item (Split-Path $OutFile) -ItemType Directory -Force | Out-Null
$findings | Export-Csv $OutFile -NoTypeInformation
if ($findings.Count -gt 0) { exit 1 }
exit 0
```
| Exit code | Means |
|---|---|
| `0` | All clear |
| `1` | Findings: somebody should look |
| Anything else | Your choice, for example `2` when the audit itself could not run |

After a script ends, `$LASTEXITCODE` holds its code. Task Scheduler shows it as the Last Run Result, and a monitoring tool can raise an alert on anything but 0 without reading a single line.

`exit` ends the whole script, so put it at the very end. Inside a function, use `return`.

## Today and yesterday
One file per day makes the past easy to ask:
```
$old = Import-Csv C:\Reports\morning-audit-2026-11-17.csv
$new = Import-Csv C:\Reports\morning-audit-2026-11-18.csv
Compare-Object $old $new -Property Check, Item
```
| SideIndicator | Means |
|---|---|
| `=>` | Only today: new |
| `<=` | Only yesterday: solved, or the check did not run |

Compare on Check and Item, not on Detail: "8 days old" and "9 days old" are the same finding.

## Every morning
Register the script as a task that runs as **SYSTEM**, so that it may read everything and runs even when nobody is signed in. Only the administrator window may do that.
```
$a = New-ScheduledTaskAction -Execute powershell.exe -Argument '-NoProfile -File C:\Scripts\Invoke-MorningAudit.ps1'
$t = New-ScheduledTaskTrigger -Daily -At 6:30am
$p = New-ScheduledTaskPrincipal -UserId SYSTEM -RunLevel Highest
Register-ScheduledTask 'Morning audit' -Action $a -Trigger $t -Principal $p
```
`-NoProfile` keeps a profile script from changing what the audit does. A script that runs as SYSTEM must live where only administrators can write, or whoever can edit it runs code as SYSTEM every morning. That is exactly the trick that Printer Status Check uses.

## The report
The script points; you still look. Open the Report window and answer from the findings, and where a finding is only a number, from a closer look in the administrator window.

## Walkthrough
1. Add the `param()`, the list and `Add-Finding` to `C:\Scripts\Invoke-MorningAudit.ps1`, run it: nothing
2. Check 1: tmp_support
3. Check 2: HLBackup, Harbourline Backup Agent
4. Check 3: PrintHelper from Temp, Printer Status Check from C:\Users\Public
5. Check 4 in `try` and `catch`; as Mira: "Could not read the Security log"
6. In PowerShell (Admin): 18 failed sign-ins
7. Check 5: signatures 9 days old
8. `Export-Csv`, `exit 1`; `$LASTEXITCODE` is 1
9. `Compare-Object $old $new -Property Check, Item`: Spooler is solved, HLBackup and the sign-ins are new
10. `Register-ScheduledTask 'Morning audit'` as SYSTEM at 6:30
11. The report: tmp_support, HLBackup, PrintHelper, Printer Status Check by tmp_support, 18, Administrator, KIOSK-3, signatures 9 days old, reported and carried on

## Further reading
- [NIST SP 800-137, continuous monitoring](https://csrc.nist.gov/pubs/sp/800/137/final)
- [Event 4625: an account failed to log on](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4625)
- [about_Scripts](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_scripts)
- [Compare-Object](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/compare-object)
