# PowerShell logic, loops and objects

## What you'll learn
- Which comparison operator to use, and when large and small letters matter
- How one operator filters a whole collection
- How to decide with `if` and `switch`, and repeat with every kind of loop
- How to count with a hash table
- How to build your own objects in a loop, then sort, group and measure them
- How to save a report as CSV and JSON, and why a CSV forgets what a number is

## Comparison operators
PowerShell does not use `=`, `<` or `>` to compare. `=` assigns, and `>` redirects into a file. Comparisons are words with a dash:

| Operator | True when | Example |
|---|---|---|
| `-eq`, `-ne` | equal, not equal | `$berth -eq 4` |
| `-gt`, `-ge`, `-lt`, `-le` | greater, greater or equal, less, less or equal | `$weight -gt 30` |
| `-like`, `-notlike` | matches a wildcard pattern: `*` any text, `?` one character | `$name -like 'MV*'` |
| `-match`, `-notmatch` | matches a regular expression; the parts land in `$Matches` | `$line -match 'berth (\d)'` |
| `-contains`, `-notcontains` | the collection on the left holds the value on the right | `$open -contains 3` |
| `-in`, `-notin` | the value on the left is in the collection on the right | `3 -in $open` |

```
'HLXU 448120' -match '^(\w{4}) (\d{6})$'    True
$Matches[1]                                 HLXU
$Matches[2]                                 448120
```

Strings are compared as text, letter by letter. That works for times written as `HH:mm`, because `'05:30' -lt '06:00'` compares the same way as the clock. It does not work for numbers stored as text: `'9.7' -gt '30.9'` is True.

## Large and small letters
By default every comparison ignores case: `'Berth' -eq 'berth'` is True. Put a **c** after the dash to make it case-sensitive, or an **i** to say out loud that case does not matter.

| Ignores case | Case-sensitive |
|---|---|
| `-eq`, `-ieq` | `-ceq` |
| `-like`, `-ilike` | `-clike` |
| `-match`, `-imatch` | `-cmatch` |
| `-contains` | `-ccontains` |

Case matters for passwords and hashes, for Linux file names, and when you look for a typing mistake like `TUG` among `Tug`.

## Operators on a collection
Put a collection on the left, and a comparison stops returning True or False. It returns the items that match. That makes it a filter without a loop:

```
$lines = Get-Content arrivals.log
$lines -like '*berth 4'                 only the lines that end with berth 4
($lines -like '*berth 4').Count         how many
1, 5, 9, 12 -gt 4                       5, 9, 12
$lines -notmatch '^#'                   everything but the comments
```

The same filter with a cmdlet is `$lines | Where-Object { $_ -like '*berth 4' }`. The operator is shorter and faster, `Where-Object` works on any property of any object.

## if, elseif and else
```
if ($time -lt '06:00') {
    $shift = 'night'
} elseif ($time -lt '18:00') {
    $shift = 'day'
} else {
    $shift = 'evening'
}
```
PowerShell tests from the top and runs only the first block whose condition is true. Combine conditions with `-and`, `-or` and `-not` (or `!`): `if ($berth -lt 1 -or $berth -gt 4)`.

Values that count as false: `$false`, `0`, `''`, `$null` and an empty collection. Everything else is true, also the string `'False'`.

## switch
`switch` compares one value, or every item of a collection, with a list of cases:

```
switch -Wildcard ($vessel) {
    'MV*'   { 'ship' }
    'Tug*'  { 'tug' }
    default { 'other' }
}
```

| Form | Compares with |
|---|---|
| `switch ($x)` | equality, ignoring case |
| `switch -Wildcard ($x)` | `*` and `?` patterns, like `-like` |
| `switch -Regex ($x)` | regular expressions, with `$Matches`, like `-match` |
| `switch -CaseSensitive` | add it to any of them |
| `{ $_ -gt 30 }` as a case | any test you write; `$_` is the value |

Two things surprise people who know other languages. First, **every** matching case runs, not just the first one; end a case with `break` when one is enough. Second, give `switch` a collection, and it runs once for each item: `switch -Regex (Get-Content arrivals.log) { ... }` is a loop over the file.

## Loops
| Loop | Use it for |
|---|---|
| `foreach ($l in $lines) { }` | Each item of a collection you already have. The fastest |
| `$lines \| ForEach-Object { $_ }` | Items that come down a pipeline, one by one, also from huge files |
| `$lines.ForEach({ $_ })` | A short form of the same, on a collection |
| `for ($i = 0; $i -lt 10; $i++) { }` | Counting, or when you need the position |
| `while ($x -lt 10) { }` | Repeat as long as a condition is true; maybe never |
| `do { } until ($ok)` | Run at least once, stop when the condition becomes true |
| `do { } while ($more)` | Run at least once, go on while the condition is true |

```
foreach ($n in 1..3) { $n * 2 }          2 4 6
1..3 | ForEach-Object { $_ * 2 }         2 4 6
(1..3).ForEach({ $_ * 2 })               2 4 6
for ($i = 0; $i -lt $lines.Count; $i++) { "{0}: {1}" -f ($i + 1), $lines[$i] }
```

Do not confuse the statement `foreach` with `ForEach-Object`, whose short alias is also `foreach`. At the start of a line with `(... in ...)` it is the statement; after a `|` it is the cmdlet.

## break and continue
| Word | In a loop | In a switch |
|---|---|---|
| `continue` | Skip the rest of this round, go on with the next item | Skip to the next item of the switch |
| `break` | Leave the loop | Leave the switch |

```
foreach ($l in Get-Content arrivals.log) {
    if ($l -like '#*') { continue }       comment: skip it
    if ($l -like '*berth 9') { break }    no such berth: stop reading
    $l
}
```

In `ForEach-Object` these words do not do what you expect: `break` stops the whole pipeline, and to skip one item you write `return`. Use the `foreach` statement when you need them.

## Hash tables
A **hash table** stores pairs of a key and a value. It answers "what belongs to this key?" at once, however many pairs it holds.

| You type | You get |
|---|---|
| `$count = @{}` | An empty table |
| `$agent = @{ 'MV Solveig' = 'Nordkap Lines'; 'MV Aurelia' = 'Tidewell' }` | A table with two pairs |
| `$count['2'] = 1` or `$count.Add('2', 1)` | A new pair. `.Add` refuses a key that exists |
| `$count['2']++` | Adds one. A missing key counts as 0 first |
| `$count['2']` or `$count.'2'` | The value |
| `$count.ContainsKey('2')` | True or False |
| `$count.Remove('2')` | Takes the pair out |
| `$count.Keys`, `$count.Values`, `$count.Count` | All keys, all values, how many pairs |

A table does not keep its order. To loop over it in order, take its pairs with `GetEnumerator()` and sort them:

```
foreach ($e in $count.GetEnumerator() | Sort-Object Name) {
    'berth {0}: {1} arrivals' -f $e.Key, $e.Value
}
```

`[ordered]@{ ... }` makes a table that keeps the order in which you added the keys.

## Building objects
For a report, a table of text lines is not enough. Build an **object** for each row, with named properties, and collect them all in one variable:

```
$rows = foreach ($l in Get-Content arrivals.log) {
    if ($l -like '#*') { continue }
    [pscustomobject]@{
        Date   = $l.Substring(0, 10)
        Time   = $l.Substring(11, 5)
        Vessel = $l.Substring(17, 16).Trim()
        Berth  = [int]$l.Substring(39)
    }
}
```

Whatever a loop leaves on the output is collected when you assign the loop to a variable. That is simpler and much faster than `$rows += ...` in every round, which copies the whole array each time. The properties appear in the order you write them, and `[int]` makes the berth a real number.

## Sorting, grouping and measuring
| You type | You get |
|---|---|
| `$rows \| Sort-Object Berth, Time` | Sorted by berth, then by time |
| `$rows \| Sort-Object Time -Descending` | Last first |
| `$rows \| Sort-Object { [double]$_.Weight }` | Sorted by a value you work out, here as a number |
| `$rows \| Group-Object Berth` | One group per berth, with `Count`, `Name` and the rows in `Group` |
| `$rows \| Group-Object Berth -NoElement` | Only the counts |
| `$rows \| Measure-Object` | How many |
| `$rows \| Measure-Object Weight -Sum -Average -Maximum` | Totals of one property |
| `$rows \| Select-Object -First 3` | The first three |

`Get-Service | Group-Object StartType` is the same idea on Windows itself: how many services start automatically, by hand, or never.

## CSV and JSON
| You type | Does |
|---|---|
| `$rows \| Export-Csv report.csv -NoTypeInformation` | One line per object, a header with the property names |
| `Import-Csv report.csv` | Objects again, one per line |
| `$rows \| ConvertTo-Json` | JSON text, for programs and web services |
| `$rows \| ConvertTo-Json \| Set-Content report.json` | The same, in a file |
| `Get-Content report.json -Raw \| ConvertFrom-Json` | Objects again |

Two traps. In Windows PowerShell 5.1, `Export-Csv` writes a first line `#TYPE System.Management.Automation.PSCustomObject` unless you add `-NoTypeInformation`. And a CSV file has no types: everything `Import-Csv` reads is **text**. Sort or compare such values as text and `9.7` comes after `30.9`. Convert them with `[int]` or `[double]` first.

JSON keeps numbers as numbers, and it can nest. `ConvertTo-Json` stops at a depth of 2 by default; give `-Depth 5` for deeper objects.

## Formatting text with -f
The format operator `-f` puts values into a template. `{0}` is the first value, `{1}` the second:

| Template | Values | Result |
|---|---|---|
| `'{0} is at berth {1}'` | `'MV Aurelia', 4` | `MV Aurelia is at berth 4` |
| `'{0:N1} t'` | `26.14` | `26.1 t` |
| `'{0:P0}'` | `0.875` | `88 %` |
| `'{0,-12}\|{1,5}'` | `'berth', 42` | `berth       \|   42` |
| `'{0:D3}'` | `7` | `007` |

After the comma comes a width (negative means left-aligned), after the colon a format: `N` with decimals, `P` percent, `D` digits.

## Walkthrough
1. `((Get-Content Documents\arrivals.log) -like '*berth 4').Count`: **3**.
2. `(Get-Content Documents\arrivals.log) -cmatch 'TUG'`: **TUG Osprey**.
3. `foreach ($l in Get-Content Documents\arrivals.log) { if ($l -like '#*') { continue }; $time = $l.Substring(11, 5); if ($time -lt '06:00') { $s = 'night' } elseif ($time -lt '18:00') { $s = 'day' } else { $s = 'evening' }; "$l $s" }`
4. Four of them are night: **4**.
5. `switch -Wildcard ($l.Substring(17)) { 'MV*' {} 'Tug*' {} default { $n++ } }` in the same loop: **2** (the barge and the pilot boat).
6. `$count = @{}`, then `foreach ($l in ...) { if ($l -match 'berth (\d)$') { $count[$Matches[1]]++ } }`, then `$count.GetEnumerator() | Sort-Object Name | ForEach-Object { 'berth {0}: {1} arrivals' -f $_.Key, $_.Value }`.
7. Build `[pscustomobject]@{ Date = ...; Time = ...; Vessel = ...; Berth = [int]... }` in a loop into `$rows`, then `$rows | Export-Csv Reports\arrivals.csv -NoTypeInformation`.
8. `(Import-Csv Reports\arrivals.csv | Group-Object Vessel).Count`: **12**.
9. `Get-Service | Group-Object StartType`: **19** Automatic.
10. `Import-Csv Documents\containers.csv | Sort-Object weighed_t -Descending`: **TGHU 310457** with 9.7 t, sorted as text.
11. `foreach ($c in Import-Csv Documents\containers.csv) { if ([double]$c.weighed_t -gt [double]$c.declared_t * 1.05) { $c.container; break } }`: **MSKU 902114**.
12. Build objects for the three overweight containers in `$over`, then `$over | Export-Csv Reports\overweight.csv -NoTypeInformation`.
13. `$over | ConvertTo-Json | Set-Content Reports\overweight.json`
14. `$over | ForEach-Object { $_.Weighed - $_.Declared } | Measure-Object -Sum`: **5.4** tonnes.
