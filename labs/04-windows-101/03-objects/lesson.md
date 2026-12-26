# Objects and the pipeline

## What you'll learn
- What is inside an object
- How to filter, sort, count and group
- How to read and write CSV and JSON
- How to compare two states of a computer

## Text or objects
In Linux, `ps | grep` works with lines of text. If a column moves, the command breaks. In PowerShell, each result is an **object** with named **properties**. You ask for a property by its name, wherever it stands on the screen.

What you see is only a small part of an object. The screen shows the most useful properties.

| Command | Shows |
|---|---|
| `Get-Service Spooler` | Three properties |
| `Get-Service Spooler \| Format-List *` | All of them, with values |
| `Get-Service \| Get-Member` | The names of all properties and **methods** (things it can do) |

## The pipeline
The sign `|` hands objects to the next command. Read it as "and then":

```
Get-Process | Sort-Object CPU -Descending | Select-Object -First 5
```
Get the processes, *and then* sort them by CPU, the largest first, *and then* take the first five.

| Command | Short | Does |
|---|---|---|
| `Where-Object` | `where`, `?` | Keeps what matches |
| `Sort-Object` | `sort` | Sorts, `-Descending` turns it round |
| `Select-Object` | `select` | Chooses properties, or `-First 5`, `-Last 5` |
| `Measure-Object` | `measure` | Counts, `-Sum`, `-Average`, `-Maximum` |
| `Group-Object` | `group` | Makes groups and counts them |
| `ForEach-Object` | `foreach`, `%` | Does something with each one |
| `Compare-Object` | `compare` | Shows differences |

## Filter
There are two forms. The short one is enough for a single condition.

```
Get-Service | Where-Object Status -eq Running
Get-Process | Where-Object { $_.WS -gt 100MB -and $_.Name -like "b*" }
```
In the long form, `$_` is the object that is being looked at. PowerShell knows `KB`, `MB` and `GB`.

| Operator | Means |
|---|---|
| `-eq`, `-ne` | Equal, not equal |
| `-gt`, `-ge`, `-lt`, `-le` | Greater, greater or equal, less, less or equal |
| `-like` | With a star: `"files01" -like "files*"` |
| `-match` | With a regular expression |
| `-contains`, `-in` | Is it in the list? |
| `-and`, `-or`, `-not` | Join conditions |

The signs `>` and `<` do **not** compare. `>` writes into a file.

**Filter as early as you can.** `Get-Process browser` is faster than getting everything and filtering afterwards.

## Count and group
```
(Get-Service).Count
Get-Process | Group-Object Company | Sort-Object Count -Descending
Get-ChildItem | Measure-Object Length -Sum
```
Group-Object is the best friend of everybody who reads logs. A thousand lines become five groups, and the odd one stands out.

## CSV and JSON
**CSV** is a table as text. The first line has the names of the columns. `Import-Csv` makes one object of each line, with the columns as properties.

```
Import-Csv jobs.csv | Where-Object Crane -eq 1 | Measure-Object Tons -Sum
Get-Service | Export-Csv services.csv -NoTypeInformation
```

**JSON** is used by web services and settings. It can hold lists and objects in objects.

```
$g = Get-Content gate.json -Raw | ConvertFrom-Json
$g.camera.address
$g.guards[0]
```
`-Raw` reads the file as one piece. Lists start to count at 0.

Do not put `Format-Table` or `Format-List` before an export. They prepare the output for the screen and throw the objects away.

## Do something with each
```
1..5 | ForEach-Object { $_ * 12 }
Get-ChildItem *.txt | ForEach-Object { Rename-Item $_ "old-$($_.Name)" -WhatIf }
```
`1..5` makes the numbers from 1 to 5.

## Your own columns
A **calculated property** has a name and an expression:

```
Get-Process | Select-Object Name, @{n='MB'; e={ [math]::Round($_.WS / 1MB) }}
```
`n` is the name of the column, `e` is how to calculate it.

## Compare
```
Compare-Object (Get-Content monday.txt) (Get-Content tuesday.txt)
```

| Sign | Means |
|---|---|
| `=>` | Only in the second one: it is new |
| `<=` | Only in the first one: it has gone |

This is how defenders find changes: save a list of services, tasks and programs on a clean computer (a **baseline**), and compare it later.

## Walkthrough
1. `Get-Service | Get-Member`
2. `Get-Service Spooler | Format-List *`: RpcSs
3. `Get-Process | Select-Object Name, Id`
4. `(Get-Service | Where-Object Status -eq Stopped).Count`: 7
5. `Get-Process | Sort-Object WS -Descending | Select-Object -First 1`: browser
6. `Get-Process | Group-Object Company | Sort-Object Count -Descending`: Tide Software has 4
7. `Import-Csv crane-jobs.csv | Where-Object Crane -eq 1 | Measure-Object Tons -Sum`: 1365
8. `(Get-Content gate.json -Raw | ConvertFrom-Json).camera`: 8554
9. `Get-Service | Export-Csv services.csv -NoTypeInformation`
10. `1..5 | ForEach-Object { $_ * 12 }`
11. `Compare-Object (Get-Content ships-monday.txt) (Get-Content ships-tuesday.txt)`: MV Nightjar
12. `Get-Process | Sort-Object WS -Descending | Select-Object -First 3 Name, @{n='MB'; e={$_.WS / 1MB}}`

## Further reading
- [About pipelines](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines)
- [About comparison operators](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_comparison_operators)
