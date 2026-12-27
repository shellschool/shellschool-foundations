# Advanced functions and errors

Turn a quick function into a tool that behaves like a real cmdlet, with checked parameters, pipeline input and objects, and handle errors so that one failure does not stop the whole job.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/11-advanced-functions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## From a plain function to a tool

### 1. Write a plain function `Test-Port` with two parameters, a computer and a port, that answers True or False. Ask it about web01 on port 443

A function gives a name to lines you type often. `param()` lists what it needs. `Test-NetConnection` already knows how to try a port; your function only makes it shorter and gives a plain True or False.

```
function Test-Port { param([string]$ComputerName, $Port) Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet }
Test-Port web01 443
```

### 2. Give `$Port` the type `[int]` and call `Test-Port web01 -Port https`. To which .NET type can PowerShell not convert https?

A type in front of a parameter is a check that costs nothing. PowerShell tries to convert the value, and when it cannot, it stops before your code runs and names the type it wanted.

- Define the function again with `[int]$Port`, then call it with a word as the port.
- `Test-Port web01 -Port https`, and read the part after "to type".

**Answer:** `System.Int32`

### 3. Make it an advanced function with `[CmdletBinding()]`, and make `-ComputerName` mandatory. Call `Test-Port` with nothing at all

`[CmdletBinding()]` makes the function advanced, and `[Parameter(Mandatory)]` makes a parameter required. A missing value is no longer an empty string that fails later: PowerShell asks for it right away.

```
function Test-Port { [CmdletBinding()] param([Parameter(Mandatory)][string]$ComputerName, [int]$Port = 443) Test-NetConnection $ComputerName -Port $Port -InformationLevel Quiet }
Test-Port
```

### 4. Replace `-Port` with `-Service`, which only takes ssh, smb, http, https or rdp, and https by default. Prove that `-Service telnet` is refused

People do not remember port numbers, but they know the names. `[ValidateSet()]` lists the values you allow, so typos and strange ideas are refused at the door, and a hash table turns the name into the port.

```
function Test-Port { [CmdletBinding()] param([Parameter(Mandatory)][string]$ComputerName, [ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https') $ports = @{ ssh = 22; smb = 445; http = 80; https = 443; rdp = 3389 }; Test-NetConnection $ComputerName -Port $ports[$Service] -InformationLevel Quiet }
Test-Port web01 -Service ssh
Test-Port web01 -Service telnet
```

## The pipeline

### 5. Let `-ComputerName` take values from the pipeline, but do not add a `process` block yet. Pipe `'web01','files01','mail'` into it. How many answers come back?

`[Parameter(Mandatory, ValueFromPipeline)]` lets the parameter take objects from the pipeline. But a function body without blocks runs only once, after everything has arrived. See for yourself.

- Change the attribute to `[Parameter(Mandatory, ValueFromPipeline)]` and leave the body as it is.
- Then `'web01','files01','mail' | Test-Port`, and count the lines.

**Answer:** `1`

### 6. Put the work into a `process` block, and give back one object per computer with ComputerName, Service, Port and Open. Pipe the three names again

Setting up goes into `begin`, the work for each object into `process`. A `[pscustomobject]` per computer turns the answers into rows that the next command can filter.

```
function Test-Port {
[CmdletBinding()]
param([Parameter(Mandatory, ValueFromPipeline)][string]$ComputerName, [ValidateSet('ssh', 'smb', 'http', 'https', 'rdp')][string]$Service = 'https')
begin { $ports = @{ ssh = 22; smb = 445; http = 80; https = 443; rdp = 3389 } }
process {
$port = $ports[$Service]
Write-Verbose "Trying $ComputerName on port $port"
$open = Test-NetConnection $ComputerName -Port $port -InformationLevel Quiet
[pscustomobject]@{ ComputerName = $ComputerName; Service = $Service; Port = $port; Open = $open }
}
}
'web01','files01','mail' | Test-Port
```

### 7. Feed it every name in `C:\Scripts\hosts.txt`, and keep only the open ones. Which computer answers on rdp?

Because your tool returns objects, the rest is ordinary PowerShell. `Get-Content` gives one line per host, the pipeline does the rest, and `Where-Object Open` keeps the rows where Open is true.

- `Get-Content C:\Scripts\hosts.txt | Test-Port -Service rdp`
- Add `| Where-Object Open` at the end. Ignore the yellow warnings for the closed ones.

**Answer:** `dc01`

### 8. Put the parameters for `Test-NetConnection` into a hash table and splat it: mail, port 587

When a call has many parameters, a hash table reads better than a long line. The keys are the parameter names; `@` instead of `$` spreads them over the call.

```
$probe = @{ ComputerName = 'mail'; Port = 587 }
Test-NetConnection @probe
```

### 9. Write `Get-StaleAccount` with a `-Days` parameter, 90 by default, that returns enabled accounts whose last sign-in is older. Make it `throw` for less than 1. Which account does it find with the default?

Accounts of people who left are a favourite way in. Your function compares each last sign-in with a date `$Days` ago. `throw` stops it early with your own message when the number makes no sense.

- `Get-LocalUser` gives Enabled and LastLogon. `(Get-Date).AddDays(-$Days)` is the date to compare with.
- `function Get-StaleAccount { param([int]$Days = 90) if ($Days -lt 1) { throw "Days must be 1 or more, not $Days" } Get-LocalUser | Where-Object { $_.Enabled -and $_.LastLogon -lt (Get-Date).AddDays(-$Days) } }`

**Answer:** `martin`

## Errors that do not surprise you

### 10. Run `try { Get-Item C:\Evidence\nope.txt } catch { 'caught' }`. It prints red text, not caught. Ask `$Error[0]` which exception type it was

`Get-Item` reports a missing file and carries on, so `try` sees nothing to catch. The error is kept anyway, in `$Error`, and it knows its own type. That type is what you write after `catch`.

- Run the line from the task, then ask the newest error for its type.
- `$Error[0].Exception.GetType().FullName`

**Answer:** `System.Management.Automation.ItemNotFoundException`

### 11. Make the error terminating, catch exactly that type, and print your own short line with `$_.Exception.Message`

`-ErrorAction Stop` turns this one error into a terminating one, so `catch` gets it. Name the type in square brackets to catch only that, and let anything else go to a plain `catch` or up to the caller.

```
try { Get-Item C:\Evidence\nope.txt -ErrorAction Stop } catch [System.Management.Automation.ItemNotFoundException] { "Missing: $($_.Exception.Message)" }
```

### 12. Write `Copy-Evidence`: it copies each path from the pipeline into `-Destination`, and reports a failure as an object instead of stopping. Copy the list in `C:\Scripts\evidence.txt` to `C:\Evidence\2311`

A copy job for a ticket must not stop at the first missing file, and it must not hide it either. Catch the error inside `process`, so that each path gets its own try, and return an object either way.

```
function Copy-Evidence {
[CmdletBinding()]
param([Parameter(Mandatory, ValueFromPipeline)][string]$Path, [Parameter(Mandatory)][string]$Destination)
begin { New-Item $Destination -ItemType Directory -Force | Out-Null }
process {
try {
Copy-Item -Path $Path -Destination $Destination -ErrorAction Stop
[pscustomobject]@{ Path = $Path; Copied = $true; Problem = '' }
}
catch {
[pscustomobject]@{ Path = $Path; Copied = $false; Problem = $_.Exception.Message }
}
}
}
Get-Content C:\Scripts\evidence.txt | Copy-Evidence -Destination C:\Evidence\2311
```

## Slow work and other computers

### 13. A scan of every host takes long. Put it into a scriptblock, try it once with `.Invoke()`, then run it as a background job, collect the results and remove the job

A scriptblock is a value: keep the scan in a variable, try it once by hand, then give the same value to `Start-Job`. The job runs in its own PowerShell, so everything it needs must be inside the block.

```
$scan = { Get-Content C:\Scripts\hosts.txt | ForEach-Object { [pscustomobject]@{ Host = $_; Smb = (Test-NetConnection $_ -Port 445 -InformationLevel Quiet) } } }
$scan.Invoke()
$j = Start-Job -ScriptBlock $scan
Receive-Job $j -Wait
Remove-Job $j
```

### 14. Run `Invoke-Command -ComputerName WS-14 -ScriptBlock { hostname }`. Which service does WS-14 not answer with?

Remoting needs a service on the other computer that listens for PowerShell. When it is not there, the error is long, but one word in it says what is missing.

- Run the line and read the middle of the error.
- Look at the first sentence after "failed with the following error message". It starts with a short name in capitals.

**Answer:** `WinRM`
