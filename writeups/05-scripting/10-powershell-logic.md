# PowerShell logic, loops and objects

Decide, repeat and count. Turn a gate log and a weighing list into tables, counts and reports that a colleague or another program can read.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/10-powershell-logic) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Compare and decide

### 1. `Documents\arrivals.log` lists the arrivals of three days. How many went to berth 4? Filter the lines with one comparison operator

`Get-Content` gives the lines of a file as a collection. Put a collection on the left of a comparison, and it returns only the items that match. `.Count` then says how many.

- Read the log into a variable: `$lines = Get-Content Documents\arrivals.log`. Every line ends with the berth.
- `-like` with a star in front: `$lines -like '*berth 4'`.

**Answer:** `3`

### 2. Somebody typed one vessel type in capital letters. Find it with a case-sensitive operator. Which vessel is it?

All comparison operators ignore case unless you add a **c**: `-ceq`, `-clike`, `-cmatch`. That is how you find a typing mistake, a hash in the wrong case or a Linux file name.

- With `-match 'TUG'` you get every tug. Which operator cares about case?
- `(Get-Content Documents\arrivals.log) -cmatch 'TUG'`

**Answer:** `Tug Osprey`

### 3. Go through the log line by line. Skip the comment lines, and print every arrival with its shift: `night` before 06:00, `day` until 18:00, `evening` after that

`if` tests the conditions from the top and runs only the first block that is true. Times written as `HH:mm` compare correctly as text, so `'05:30' -lt '06:00'` is True. `continue` skips the comment lines.

```
foreach ($l in Get-Content Documents\arrivals.log) {
    if ($l -like '#*') { continue }
    $time = $l.Substring(11, 5)
    if ($time -lt '06:00') { $shift = 'night' }
    elseif ($time -lt '18:00') { $shift = 'day' }
    else { $shift = 'evening' }
    "$time $($l.Substring(17, 16)) $shift"
}
```

### 4. How many arrivals came in the night shift?

Once each line has its shift, counting is one more `if`. Or let `Where-Object` count for you.

- Count the lines that your loop marked `night`.
- A counter: `$n = 0` before the loop, `$n++` in the night branch, `$n` at the end.

**Answer:** `4`

### 5. Sort the vessels with `switch -Wildcard`: `MV` is a ship, `Tug` a tug. How many arrivals are neither?

`switch -Wildcard` compares with `*` patterns, like `-like`, and ignores case unless you add `-CaseSensitive`. `default` catches everything that no case took. The vessel starts at position 17 of the line.

- Inside the loop: `switch -Wildcard ($l.Substring(17)) { 'MV*' { ... } 'Tug*' { ... } default { ... } }`.
- Count in the default branch: `$n = 0` before the loop, `default { $n++ }`. Skip the comment lines.

**Answer:** `2`

### 6. Count the arrivals per berth in a hash table. Print it sorted, one line per berth, like `berth 2: 5 arrivals`

A hash table holds one counter per key. `$count[$b]++` creates the key the first time and adds one after that. `GetEnumerator()` hands out the pairs, so that you can sort them and print them with `-f`.

```
$count = @{}
foreach ($l in Get-Content Documents\arrivals.log) {
    if ($l -match 'berth (\d)$') { $count[$Matches[1]]++ }
}
$count.GetEnumerator() | Sort-Object Name | ForEach-Object { 'berth {0}: {1} arrivals' -f $_.Key, $_.Value }
```

## Objects and reports

### 7. Turn every arrival into an object with `Date`, `Time`, `Vessel` and `Berth` (only the number), and save them all as `Reports\arrivals.csv` without a type line

Assign a loop to a variable, and everything it leaves on the output is collected. `[pscustomobject]@{ ... }` makes one row with named columns, in the order you write them. `-NoTypeInformation` keeps the `#TYPE` line out of the file.

```
$rows = foreach ($l in Get-Content Documents\arrivals.log) {
    if ($l -like '#*') { continue }
    [pscustomobject]@{
        Date   = $l.Substring(0, 10)
        Time   = $l.Substring(11, 5)
        Vessel = $l.Substring(17, 16).Trim()
        Berth  = [int]$l.Substring(39)
    }
}
$rows | Export-Csv Reports\arrivals.csv -NoTypeInformation
```

### 8. Read your CSV back with `Import-Csv` and group it by vessel. How many different vessels came?

`Import-Csv` turns each line back into an object, with the header as property names. `Group-Object` puts equal values together; the number of groups is the number of different values.

- `Import-Csv Reports\arrivals.csv | Group-Object Vessel`
- Put it in brackets and ask for `.Count`.

**Answer:** `12`

### 9. The same tools work on Windows itself. Group the services of this laptop by their start type. How many start automatically?

`Get-Service` gives objects too, and `StartType` is one of their properties. Grouping by it shows how a computer starts in one look, and a list to compare with next month.

- `Get-Service | Group-Object StartType`
- Read the Count of the group called Automatic.

**Answer:** `19`

## The weighing list

### 10. `Documents\containers.csv` holds the weighing list of the cranes. Import it and sort it by `weighed_t`, heaviest first, as it comes. Which container ends up on top?

A CSV file has no types: every value that `Import-Csv` reads is text. Text is sorted letter by letter, so "9.7" comes after "30.9", because 9 comes after 3.

- `Import-Csv Documents\containers.csv | Sort-Object weighed_t -Descending`
- Read the first row, and its weight. Is it really the heaviest?

**Answer:** `TGHU 310457`

### 11. The port accepts up to 5 percent more than the declared weight. Walk through the list in its order and stop at the first container that weighs more. Which is it?

`break` leaves a loop at once. With `[double]` the text from the CSV becomes a number, and the test is "weighed more than declared times 1.05".

- `foreach ($c in Import-Csv Documents\containers.csv) { ... }`, with an `if` inside.
- The test: `[double]$c.weighed_t -gt [double]$c.declared_t * 1.05`. In the `if`: print `$c.container`, then `break`.

**Answer:** `MSKU 902114`

### 12. Build an object for every overweight container, with `Container`, `Berth`, `Declared`, `Weighed` and `OverPct`, and save them as `Reports\overweight.csv` without a type line

A report has columns that a reader understands. Convert once, at the start of each round, and keep numbers as numbers: then sorting, JSON and Excel all work.

```
$over = foreach ($c in Import-Csv Documents\containers.csv) {
    $d = [double]$c.declared_t
    $w = [double]$c.weighed_t
    if ($w -gt $d * 1.05) {
        [pscustomobject]@{ Container = $c.container; Berth = [int]$c.berth; Declared = $d; Weighed = $w; OverPct = [math]::Round(($w / $d - 1) * 100, 1) }
    }
}
$over | Export-Csv Reports\overweight.csv -NoTypeInformation
```

### 13. The planning system of the terminal reads JSON. Save the same objects as `Reports\overweight.json`

`ConvertTo-Json` turns objects into JSON text, the language of web services and most other programs. Unlike CSV, it keeps numbers as numbers. `Set-Content` writes the text to a file.

```
$over | ConvertTo-Json | Set-Content Reports\overweight.json
```

### 14. How many tonnes too much do the overweight containers weigh together? Let `Measure-Object` add it up

`Measure-Object -Sum` adds up numbers that come down the pipeline. Work out the difference for each container first, with `ForEach-Object`.

- `$over | ForEach-Object { $_.Weighed - $_.Declared }` gives the three differences.
- Add `| Measure-Object -Sum` and read Sum.

**Answer:** `5.4`
