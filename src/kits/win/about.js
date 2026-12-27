// The about_ help topics that scripting labs lean on, written in the layout of the real ones.
const T = {
  Functions: ['Describes how to create and use functions in PowerShell.', `A function is a named block of code. You call it like a cmdlet.

    function Get-Greeting {
        param([string]$Name = 'World')
        "Hello, $Name"
    }
    Get-Greeting -Name Ana

  Use a Verb-Noun name with an approved verb (Get-Verb lists them).
  Everything that a function outputs and does not capture goes to the
  pipeline. That includes the results of method calls, so pipe unwanted
  values to Out-Null.

  A function with begin, process and end blocks works on pipeline input:
  begin runs once, process once for each object ($_), end once at the end.`],
  Functions_Advanced_Parameters: ['Explains how to add validation and pipeline input to parameters.', `Put attributes in front of a parameter:

    param(
        [Parameter(Mandatory)][string]$Path,
        [ValidateSet('Low','High')][string]$Level = 'Low',
        [Parameter(ValueFromPipeline)]$InputObject
    )

  Mandatory makes PowerShell ask for a missing value. ValidateSet rejects
  anything outside the list before your code runs. [CmdletBinding()] before
  param() adds -Verbose, -ErrorAction and the other common parameters.`],
  Scripts: ['Describes how to run and write scripts in PowerShell.', `A script is a text file with the .ps1 extension. Run it by its path:

    .\\Backup-Logs.ps1 -Days 7

  PowerShell does not run scripts from the current folder by name alone,
  so the .\\ is required. Scripts take parameters with a param() block on
  their first lines, exactly like functions. The execution policy decides
  whether scripts may run at all (see about_Execution_Policies). End a
  script with exit <number> to give the caller an exit code; it appears
  in $LASTEXITCODE.`],
  Execution_Policies: ['Describes the PowerShell execution policies and how to manage them.', `The execution policy sets the conditions under which scripts run.

    Restricted     No scripts at all. The default on Windows clients.
    AllSigned      Only scripts signed by a trusted publisher.
    RemoteSigned   Local scripts run. Downloaded scripts need a signature.
    Unrestricted   Everything runs, with a warning for downloads.
    Bypass         Nothing is blocked and nothing warns.

    Get-ExecutionPolicy -List
    Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

  The policy is a safety belt, not a security boundary: a user can always
  paste the same commands into the console.`],
  Try_Catch_Finally: ['Describes how to use try, catch and finally to handle errors.', `    try   { Get-Item C:\\missing.txt -ErrorAction Stop }
    catch [System.Management.Automation.ItemNotFoundException] { "Not there" }
    catch { "Something else: $($_.Exception.Message)" }
    finally { "Always runs" }

  catch only sees terminating errors. Most cmdlet errors are non-terminating,
  so add -ErrorAction Stop, or set $ErrorActionPreference = 'Stop'.
  Inside catch, $_ is the error record. throw raises your own error.`],
  If: ['Describes a language command you can use to run statement lists based on the results of conditional tests.', `    if ($disk.FreeSpace -lt 1GB) { "Low" }
    elseif ($disk.FreeSpace -lt 10GB) { "Getting full" }
    else { "Fine" }

  The condition is any expression. $null, 0, '' and empty arrays are false.
  Comparison operators start with a hyphen: -eq -ne -gt -lt -like -match.`],
  Foreach: ['Describes a language command you can use to traverse all the items in a collection.', `    foreach ($file in Get-ChildItem *.log) { $file.Length }

  The foreach statement loads the whole collection first. ForEach-Object
  (alias %) works on one pipeline object at a time with $_. Use break to
  leave a loop and continue to jump to the next item.`],
  Switch: ['Explains how to use a switch to handle multiple conditions.', `    switch -Regex ($line) {
        '^ERROR'  { $errors++ }
        '^WARN'   { $warnings++ }
        default   { }
    }

  switch tests a value against many conditions and runs every block that
  matches, unless a block uses break. -Wildcard and -Regex change how the
  conditions compare. switch -File reads a file line by line.`],
  Variables: ['Describes how variables store values that can be used in PowerShell.', `Variables start with $ and keep any object: $count = 3, $p = Get-Process.

    [int]$n = '42'        # a typed variable converts and stays an int
    $env:PATH             # environment variables live on the env: drive
    $script:total         # scopes: global, script, local, private

  Get-Variable lists them. Automatic variables such as $_, $?, $Error,
  $LASTEXITCODE, $PSScriptRoot and $args are filled in by PowerShell.`],
  Comparison_Operators: ['Describes the operators that compare values in PowerShell.', `    -eq -ne -gt -ge -lt -le     equal, not equal, greater, less
    -like -notlike              wildcards: 'report*.txt'
    -match -notmatch            regular expressions, fills $Matches
    -contains -in               membership in a collection
    -is -isnot                  type tests

  They ignore case. Put a c in front for case-sensitive ones: -ceq, -cmatch.
  On a collection on the left, they filter: (1,5,9) -gt 4 gives 5 and 9.`],
  Splatting: ['Describes how to use splatting to pass parameters to commands in PowerShell.', `Keep the parameters in a hash table and pass it with @ instead of $:

    $p = @{ Path = 'C:\\Logs'; Filter = '*.log'; Recurse = $true }
    Get-ChildItem @p

  Long command lines become readable, and the same set can be reused.`],
  Hash_Tables: ['Describes how to create, use and sort hash tables in PowerShell.', `    $h = @{ Server = 'WS-12'; Port = 443 }
    $h.Port; $h['Server']; $h.Add('Owner', 'IT'); $h.Remove('Port')
    $h.Keys; $h.ContainsKey('Owner')
    [ordered]@{ a = 1; b = 2 }     # keeps the order of the keys
    [pscustomobject]@{ Name = 'x' } # an object with properties`],
  Jobs: ['Provides information about how PowerShell background jobs run a command in the background.', `    $j = Start-Job { Get-ChildItem C:\\ -Recurse | Measure-Object }
    Get-Job                 # State: Running, then Completed
    Receive-Job $j -Wait    # collect the output
    Remove-Job $j

  Output stays in the job until you receive it once. -Keep keeps it.`],
  Pipelines: ['Combining commands into pipelines in PowerShell.', `The pipeline passes objects, not text, from one command to the next:

    Get-Process | Where-Object CPU -gt 10 | Sort-Object CPU -Descending | Select-Object -First 5

  Each object travels down the line as soon as it exists. Format-* cmdlets
  belong at the very end, because they turn objects into display text.`],
};
export const ABOUT = Object.fromEntries(Object.entries(T).map(([k, [s, l]]) => ['about_' + k, `\nTOPIC\n    about_${k}\n\nSHORT DESCRIPTION\n    ${s}\n\nLONG DESCRIPTION\n  ${l.replace(/\n/g, '\n')}\n\nSEE ALSO\n    ${Object.keys(T).filter((x) => x !== k).slice(0, 4).map((x) => 'about_' + x).join('\n    ')}\n`]));
