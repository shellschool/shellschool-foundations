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
  Functions_Advanced: ['Introduces advanced functions that work like cmdlets.', `An advanced function is a function with [CmdletBinding()] (or a
  [Parameter()] attribute on any parameter). PowerShell then gives it the
  common parameters, such as -Verbose and -ErrorAction, for free.

    function Get-DiskReport {
        [CmdletBinding()]
        param(
            [Parameter(Mandatory)]
            [string]$Drive
        )
        Write-Verbose "Checking $Drive"
        Get-PSDrive -Name $Drive
    }

  Inside an advanced function, $PSCmdlet gives you cmdlet methods such as
  $PSCmdlet.ShouldProcess() when you add SupportsShouldProcess.`],
  CommonParameters: ['Describes the parameters that can be used with any cmdlet.', `The common parameters work on every cmdlet and every advanced function:

    -Verbose            show Write-Verbose messages
    -Debug              show Write-Debug messages
    -ErrorAction        what to do on an error: Continue, Stop,
                        SilentlyContinue, Inquire, Ignore
    -WarningAction      the same, for warnings
    -ErrorVariable      also store the errors in this variable (+name appends)
    -WarningVariable    also store the warnings in this variable
    -OutVariable        also store the output in this variable

  -WhatIf and -Confirm are there when the command supports ShouldProcess.
  -ErrorAction Stop turns an error into one that try/catch can catch.`],
  Comment_Based_Help: ['Describes how to write comment-based help topics for functions and scripts.', `Put a <# ... #> block at the start of a function body or a script and
  Get-Help reads it:

    <#
    .SYNOPSIS
    One line about what it does.
    .DESCRIPTION
    More detail.
    .PARAMETER Drive
    What the parameter means.
    .EXAMPLE
    Get-DiskReport -Drive C
    #>

  Keywords start with a dot and are not case-sensitive.`],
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

// Get-Help for a function or a script, from its comment-based help (or just its syntax).
const TN = (t) => { if (!t) return 'Object'; const l = t.toLowerCase(); return { string: 'String', int: 'Int32', int32: 'Int32', int64: 'Int64', long: 'Int64', double: 'Double', bool: 'Boolean', switch: 'SwitchParameter', datetime: 'DateTime', 'string[]': 'String[]', 'int[]': 'Int32[]', hashtable: 'Hashtable', scriptblock: 'ScriptBlock', securestring: 'SecureString', object: 'Object' }[l] ?? t.replace(/^System\./i, ''); };
export function cbHelp(name, b, o = {}) {
  const txt = b.text ?? ''; const m = /<#([\s\S]*?)#>/.exec(txt); const H = {}; const PD = {}; const EX = []; if (m) { let cur = null, arg = null; for (const l of m[1].split('\n')) { const k = /^\s*\.(\w+)\s*(.*)$/.exec(l); if (k) { cur = k[1].toUpperCase(); arg = k[2].trim(); if (cur === 'EXAMPLE') EX.push([]); else if (cur === 'PARAMETER') PD[arg.toLowerCase()] = []; else H[cur] ??= []; continue; } if (!cur) continue; const t = l.replace(/^\s{0,4}/, ''); if (cur === 'EXAMPLE') EX.at(-1).push(t); else if (cur === 'PARAMETER') PD[arg.toLowerCase()].push(t); else H[cur].push(t); } }
  const J = (L) => (L ?? []).join('\n').trim(); const ind = (s, n = 4) => s.split('\n').map((l) => (l ? ' '.repeat(n) + l : '')).join('\n');
  const P = (b.param ?? []).map((p) => ({ n: p.name, t: TN(p.type), sw: /^switch$/i.test(p.type ?? ''), must: /mandatory/i.test(p.attr ?? ''), def: p.def, pipe: /ValueFromPipeline/i.test(p.attr ?? '') }));
  const adv = !!b.cb || (b.param ?? []).some((p) => /Parameter/i.test(p.attr ?? ''));
  const syn = `${name} ${P.map((p) => (p.sw ? `[-${p.n}]` : p.must ? `[-${p.n}] <${p.t}>` : `[[-${p.n}] <${p.t}>]`)).join(' ')}${adv ? ' [<CommonParameters>]' : ''}`.replace(/\s+$/, '');
  const pblock = (p, i) => `    -${p.n}${p.sw ? ' [<SwitchParameter>]' : ` <${p.t}>`}\n${J(PD[p.n.toLowerCase()]) ? ind(J(PD[p.n.toLowerCase()]), 8) + '\n        \n' : ''}        Required?                    ${p.must}\n        Position?                    ${p.sw ? 'named' : i + 1}\n        Default value                ${p.def ? (o.src?.(p.def) ?? '') : p.sw ? 'False' : ''}\n        Accept pipeline input?       ${p.pipe ? 'true (ByValue)' : 'false'}\n        Accept wildcard characters?  false\n`;
  const exs = EX.map((e, i) => { const L = e.filter((x, j) => x.trim() || j < e.length - 1); const [c0, ...rest] = L; return `    -------------------------- EXAMPLE ${i + 1} --------------------------\n    \n    PS C:\\>${(c0 ?? '').trim()}\n${rest.length ? '    \n' + ind(rest.join('\n').trim()) + '\n' : ''}    \n`; }).join('    \n');
  if (o.parameter) { const R = P.map((p, i) => [p, i]).filter(([p]) => o.parameter.test(p.n)); return '\n' + R.map(([p, i]) => pblock(p, i)).join('    \n') + '\n'; }
  if (!m) return `\nNAME\n    ${name}\n    \nSYNTAX\n    ${syn}\n    \n\nALIASES\n    None\n    \n\nREMARKS\n    None\n\n`;
  let t = `\nNAME\n    ${name}\n    \nSYNOPSIS\n${ind(J(H.SYNOPSIS) || name)}\n    \n    \n`;
  if (o.examples) return t + exs + '\n';
  t += `SYNTAX\n    ${syn}\n    \n    \n`; if (J(H.DESCRIPTION)) t += `DESCRIPTION\n${ind(J(H.DESCRIPTION))}\n    \n\n`;
  if (o.full || o.detailed) { t += `PARAMETERS\n${P.map(pblock).join('    \n')}${adv ? '    <CommonParameters>\n        This cmdlet supports the common parameters: Verbose, Debug,\n        ErrorAction, ErrorVariable, WarningAction, WarningVariable,\n        OutBuffer, PipelineVariable, and OutVariable. For more information, see\n        about_CommonParameters (https:/go.microsoft.com/fwlink/?LinkID=113216).\n    \n' : ''}`; if (o.full) { if (J(H.INPUTS)) t += `INPUTS\n${ind(J(H.INPUTS))}\n    \n    \n`; if (J(H.OUTPUTS)) t += `OUTPUTS\n${ind(J(H.OUTPUTS))}\n    \n    \n`; } if (J(H.NOTES)) t += `NOTES\n${ind(J(H.NOTES))}\n    \n`; if (exs) t += exs; }
  t += `RELATED LINKS\n${J(H.LINK) ? ind(J(H.LINK)) + '\n' : ''}\nREMARKS\n    To see the examples, type: "get-help ${name} -examples".\n    For more information, type: "get-help ${name} -detailed".\n    For technical information, type: "get-help ${name} -full".\n\n`;
  return t;
}
