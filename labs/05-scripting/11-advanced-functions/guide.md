# From a plain function to a tool
## plain > From a plain function to an advanced one
A function gives a name to lines you type often. `param()` lists what it needs. `Test-NetConnection` already knows how to try a port; your function only makes it shorter and gives a plain True or False.
? Start with `function Test-Port { param(...) ... }`. The two parameters are `$ComputerName` and `$Port`.
? Inside: `Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet`.
? `function Test-Port { param([string]$ComputerName, [int]$Port) Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet }`, then `Test-Port web01 443`. It prints True.
! function Test-Port { param([string]$ComputerName, $Port) Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet }
! Test-Port web01 443
~ cmd /^function\s+Test-Port/i: The function exists now. Call it: `Test-Port web01 443`.
~ cmd /^Test-Port\s+web01\s*$/i: It needs the port as well: `Test-Port web01 443`.
~ cmd /^function\s+(Check|Scan|Probe)-/i: That works, but it is not an approved verb. A function that answers True or False starts with `Test`.
## type > Parameters
A type in front of a parameter is a check that costs nothing. PowerShell tries to convert the value, and when it cannot, it stops before your code runs and names the type it wanted.
? Define the function again with `[int]$Port`, then call it with a word as the port.
? `Test-Port web01 -Port https`, and read the part after "to type".
? It cannot convert "https" to type **System.Int32**, which is what `[int]` stands for.
! function Test-Port { param([string]$ComputerName, [int]$Port) Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet }
! Test-Port web01 -Port https
~ ans int: That is the short name you wrote. The error gives the full .NET name.
~ ans String: That is what you gave it. Which type did it want?
~ ans System.String: That is the type of "https". Read which type it could not convert to.
## must > From a plain function to an advanced one
`[CmdletBinding()]` makes the function advanced, and `[Parameter(Mandatory)]` makes a parameter required. A missing value is no longer an empty string that fails later: PowerShell asks for it right away.
? Write `[CmdletBinding()]` just before `param(`, and `[Parameter(Mandatory)]` just before `[string]$ComputerName`.
? Then call `Test-Port` alone. PowerShell asks: "ComputerName:". Type web01 and press Enter.
? `function Test-Port { [CmdletBinding()] param([Parameter(Mandatory)][string]$ComputerName, [int]$Port = 443) Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet }`, then `Test-Port`.
! function Test-Port { [CmdletBinding()] param([Parameter(Mandatory)][string]$ComputerName, [int]$Port = 443) Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet }
! Test-Port
~ cmd /Mandatory\s*=\s*\$false/i: That says the opposite. `[Parameter(Mandatory)]` alone means required.
~ cmd /^Test-Port\s+\S/i: Call it with nothing at all, so that PowerShell has to ask.
## set > Parameters
People do not remember port numbers, but they know the names. `[ValidateSet()]` lists the values you allow, so typos and strange ideas are refused at the door, and a hash table turns the name into the port.
? Replace `[int]$Port = 443` with `[ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https'`.
? Inside, `$ports = @{ ssh = 22; smb = 445; http = 80; https = 443; rdp = 3389 }` and `$ports[$Service]` give the number. Call it once with a good service and once with telnet.
? Define it, then `Test-Port web01 -Service ssh` (True) and `Test-Port web01 -Service telnet` (refused).
! function Test-Port { [CmdletBinding()] param([Parameter(Mandatory)][string]$ComputerName, [ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https') $ports = @{ ssh = 22; smb = 445; http = 80; https = 443; rdp = 3389 }; Test-NetConnection $ComputerName -Port $ports[$Service] -InformationLevel Quiet }
! Test-Port web01 -Service ssh
! Test-Port web01 -Service telnet
~ if said(/-Service\s+telnet/i, /does not belong to the set/): telnet is refused. Now call it once with a service that is allowed, like `Test-Port web01 -Service ssh`.
~ cmd /ValidateSet\(\s*ssh/i: The values need quotes: `[ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')]`.
# The pipeline
## pipe > The pipeline: begin, process and end
`[Parameter(Mandatory, ValueFromPipeline)]` lets the parameter take objects from the pipeline. But a function body without blocks runs only once, after everything has arrived. See for yourself.
? Change the attribute to `[Parameter(Mandatory, ValueFromPipeline)]` and leave the body as it is.
? Then `'web01','files01','mail' | Test-Port`, and count the lines.
? Only **1** answer comes back: the one for mail, the last name.
! function Test-Port { [CmdletBinding()] param([Parameter(Mandatory, ValueFromPipeline)][string]$ComputerName, [ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https') $ports = @{ ssh = 22; smb = 445; http = 80; https = 443; rdp = 3389 }; Test-NetConnection $ComputerName -Port $ports[$Service] -InformationLevel Quiet }
! 'web01','files01','mail' | Test-Port
~ ans 3: That is what you would expect, and what a process block gives you. Without one, count again.
~ ans 0: Pipe the three names in and count the True and False lines.
## proc > The pipeline: begin, process and end
Setting up goes into `begin`, the work for each object into `process`. A `[pscustomobject]` per computer turns the answers into rows that the next command can filter.
? `begin { $ports = @{ ... } }` and `process { ... }`. Inside process, make `[pscustomobject]@{ ComputerName = ...; Service = ...; Port = ...; Open = ... }`.
? The lesson has the whole function under "The pipeline: begin, process and end". Type it or write it into `C:\Scripts\Tools.ps1` and load it with `. C:\Scripts\Tools.ps1`.
? Then `'web01','files01','mail' | Test-Port`. You get a table with three rows.
! function Test-Port {
! [CmdletBinding()]
! param([Parameter(Mandatory, ValueFromPipeline)][string]$ComputerName, [ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https')
! begin { $ports = @{ ssh = 22; smb = 445; http = 80; https = 443; rdp = 3389 } }
! process {
! $port = $ports[$Service]
! Write-Verbose "Trying $ComputerName on port $port"
! $open = Test-NetConnection $ComputerName -Port $port -InformationLevel Quiet
! [pscustomobject]@{ ComputerName = $ComputerName; Service = $Service; Port = $port; Open = $open }
! }
! }
! 'web01','files01','mail' | Test-Port
~ cmd /^\s*\.\s*\S*Tools\.ps1/i: The file is loaded. Now pipe the three names into `Test-Port`.
~ cmd /^C:\\Scripts\\Tools\.ps1|^\.\\Tools\.ps1/i: Without the dot and the space in front, the functions vanish when the script ends. Load it with `. C:\Scripts\Tools.ps1`.
~ if said(/\|\s*Test-Port/i, /^\s*(True|False)\s*$/m): That is still True and False. Give back a `[pscustomobject]` with the four properties instead.
## rdp > Objects, not text
Because your tool returns objects, the rest is ordinary PowerShell. `Get-Content` gives one line per host, the pipeline does the rest, and `Where-Object Open` keeps the rows where Open is true.
? `Get-Content C:\Scripts\hosts.txt | Test-Port -Service rdp`
? Add `| Where-Object Open` at the end. Ignore the yellow warnings for the closed ones.
? Only **dc01** answers on rdp, port 3389. A domain controller with remote desktop open is worth a note in the ticket.
~ ans web01: web01 has ssh, http and https open. Ask it about rdp.
~ ans files01: files01 answers on ssh and smb. Ask about rdp.
~ cmd /Where-Object\s+Open\s+-eq\s+True\b/i: Without the `$` that is the word True, which is always true. Write `$true`, or just `Where-Object Open`.
## splat > Splatting
When a call has many parameters, a hash table reads better than a long line. The keys are the parameter names; `@` instead of `$` spreads them over the call.
? Build the table: `$probe = @{ ComputerName = 'mail'; Port = 587 }`.
? Then hand it over with `@probe`, not `$probe`.
? `$probe = @{ ComputerName = 'mail'; Port = 587 }`, then `Test-NetConnection @probe`. TcpTestSucceeded is True.
! $probe = @{ ComputerName = 'mail'; Port = 587 }
! Test-NetConnection @probe
~ cmd /^Test-NetConnection\s+\$\w+/i: With `$` the whole table is passed as the computer name. Use `@probe`.
~ cmd /@\{\s*-?ComputerName\s*=.*-Port/i: Inside the table the keys have no dash and are separated by `;`: `@{ ComputerName = 'mail'; Port = 587 }`.
## stale > Scriptblocks are values
Accounts of people who left are a favourite way in. Your function compares each last sign-in with a date `$Days` ago. `throw` stops it early with your own message when the number makes no sense.
? `Get-LocalUser` gives Enabled and LastLogon. `(Get-Date).AddDays(-$Days)` is the date to compare with.
? `function Get-StaleAccount { param([int]$Days = 90) if ($Days -lt 1) { throw "Days must be 1 or more, not $Days" } Get-LocalUser | Where-Object { $_.Enabled -and $_.LastLogon -lt (Get-Date).AddDays(-$Days) } }`
? `Get-StaleAccount` finds **martin**. He left in October 2025 and his account still works. `Get-StaleAccount -Days 0` throws your message.
~ ans oldkiosk: That account is old, but it is already disabled. The function keeps only enabled ones.
~ ans jason: Jason signed in 40 days ago. Try the default of 90 days.
~ ans paige: Paige signed in nine days ago. Who has been gone longest?
# Errors that do not surprise you
## kind > Two kinds of errors
`Get-Item` reports a missing file and carries on, so `try` sees nothing to catch. The error is kept anyway, in `$Error`, and it knows its own type. That type is what you write after `catch`.
? Run the line from the task, then ask the newest error for its type.
? `$Error[0].Exception.GetType().FullName`
? It is **System.Management.Automation.ItemNotFoundException**.
! try { Get-Item C:\Evidence\nope.txt } catch { 'caught' }
! $Error[0].Exception.GetType().FullName
~ ans RuntimeException: That is the type of an error made with `throw`. Run `Get-Item` on the missing file again, then ask `$Error[0]`.
~ ans ErrorRecord: That is the wrapper around every error. Ask its `.Exception` for the type.
~ ans System.Management.Automation.ErrorRecord: That is the wrapper. `$Error[0].Exception.GetType().FullName` gives the type inside.
## stop > try, catch and finally
`-ErrorAction Stop` turns this one error into a terminating one, so `catch` gets it. Name the type in square brackets to catch only that, and let anything else go to a plain `catch` or up to the caller.
? Add `-ErrorAction Stop` to `Get-Item`, and write the type in brackets after `catch`.
? Inside the catch block, `$_` is the error: `"Missing: $($_.Exception.Message)"`.
? `try { Get-Item C:\Evidence\nope.txt -ErrorAction Stop } catch [System.Management.Automation.ItemNotFoundException] { "Missing: $($_.Exception.Message)" }`
! try { Get-Item C:\Evidence\nope.txt -ErrorAction Stop } catch [System.Management.Automation.ItemNotFoundException] { "Missing: $($_.Exception.Message)" }
~ cmd /^try(?!.*(-ErrorAction|-ea)\s+Stop)(?!.*ErrorActionPreference)/i: Without `-ErrorAction Stop` the error is not terminating, and catch never sees it.
~ cmd /catch\s*\[ItemNotFoundException\]/i: PowerShell needs the full name here: `[System.Management.Automation.ItemNotFoundException]`.
~ cmd /\$_\.Message/i: `$_` is the error record. The sentence is in `$_.Exception.Message`.
## copy > Failing well
A copy job for a ticket must not stop at the first missing file, and it must not hide it either. Catch the error inside `process`, so that each path gets its own try, and return an object either way.
? Two parameters: `[Parameter(Mandatory, ValueFromPipeline)][string]$Path` and `[Parameter(Mandatory)][string]$Destination`. Make the folder in `begin`.
? In `process`: `try { Copy-Item -Path $Path -Destination $Destination -ErrorAction Stop; [pscustomobject]@{ Path = $Path; Copied = $true; Problem = '' } } catch { [pscustomobject]@{ Path = $Path; Copied = $false; Problem = $_.Exception.Message } }`
? Then `Get-Content C:\Scripts\evidence.txt | Copy-Evidence -Destination C:\Evidence\2311`. notes-old.txt is missing and agent.log is denied; the other three are copied.
! function Copy-Evidence {
! [CmdletBinding()]
! param([Parameter(Mandatory, ValueFromPipeline)][string]$Path, [Parameter(Mandatory)][string]$Destination)
! begin { New-Item $Destination -ItemType Directory -Force | Out-Null }
! process {
! try {
! Copy-Item -Path $Path -Destination $Destination -ErrorAction Stop
! [pscustomobject]@{ Path = $Path; Copied = $true; Problem = '' }
! }
! catch {
! [pscustomobject]@{ Path = $Path; Copied = $false; Problem = $_.Exception.Message }
! }
! }
! }
! Get-Content C:\Scripts\evidence.txt | Copy-Evidence -Destination C:\Evidence\2311
~ if wexists(C:\Evidence\2311\gate-log.txt) && !wexists(C:\Evidence\2311\shift-notes.txt): It stopped at the first failure. The `try` and `catch` belong inside `process`, around each copy.
~ cmd /\$ErrorActionPreference\s*=\s*['"]?SilentlyContinue/i: That hides the failures. The ticket needs to know which files are missing.
~ cmd /^\[psadmin\]|Start-Process.*-Verb\s+RunAs/i: As administrator agent.log would copy, but the task is a tool that reports what it could not do.
# Slow work and other computers
## job > Slow work in the background
A scriptblock is a value: keep the scan in a variable, try it once by hand, then give the same value to `Start-Job`. The job runs in its own PowerShell, so everything it needs must be inside the block.
? `$scan = { Get-Content C:\Scripts\hosts.txt | ForEach-Object { [pscustomobject]@{ Host = $_; Smb = (Test-NetConnection $_ -Port 445 -InformationLevel Quiet) } } }`
? `$scan.Invoke()` runs it once. Then `$j = Start-Job -ScriptBlock $scan`.
? `Receive-Job $j -Wait` collects the rows, `Remove-Job $j` cleans up. `Get-Job` shows what is still there.
! $scan = { Get-Content C:\Scripts\hosts.txt | ForEach-Object { [pscustomobject]@{ Host = $_; Smb = (Test-NetConnection $_ -Port 445 -InformationLevel Quiet) } } }
! $scan.Invoke()
! $j = Start-Job -ScriptBlock $scan
! Receive-Job $j -Wait
! Remove-Job $j
~ cmd /Start-Job.*Test-Port/i: A job is a new PowerShell. It does not know the functions you loaded here. Put the plain commands into the scriptblock.
~ cmd /^\$\w+\.Invoke\s*$/i: Without brackets you only see the method. Write `.Invoke()`.
~ if typed(/Start-Job/) && !typed(/Remove-Job|-AutoRemoveJob/i): The job is finished but still in the list. `Receive-Job $j -Wait`, then `Remove-Job $j`.
## remote > Other computers
Remoting needs a service on the other computer that listens for PowerShell. When it is not there, the error is long, but one word in it says what is missing.
? Run the line and read the middle of the error.
? Look at the first sentence after "failed with the following error message". It starts with a short name in capitals.
? WS-14 does not answer with **WinRM**, the Windows Remote Management service. Catch `[System.Management.Automation.Remoting.PSRemotingTransportException]` to skip such a computer in a loop.
! Invoke-Command -ComputerName WS-14 -ScriptBlock { hostname }
~ ans firewall: A firewall may be the reason, but the error names the service that must answer. Which one?
~ ans RPC: That is the older way to manage Windows. Invoke-Command talks to another service.
~ ans PowerShell: PowerShell is there. Which service does it need to reach WS-14?
