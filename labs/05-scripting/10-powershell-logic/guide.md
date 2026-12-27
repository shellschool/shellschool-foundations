# Compare and decide
## filter > Operators on a collection
`Get-Content` gives the lines of a file as a collection. Put a collection on the left of a comparison, and it returns only the items that match. `.Count` then says how many.
? Read the log into a variable: `$lines = Get-Content Documents\arrivals.log`. Every line ends with the berth.
? `-like` with a star in front: `$lines -like '*berth 4'`.
? `($lines -like '*berth 4').Count` gives **3**.
~ ans 4: Did you count a line that only contains a 4 somewhere? Filter with `-like '*berth 4'`.
~ ans 1: `-like` without a star wants the whole line to be the pattern. Use `'*berth 4'`.
~ cmd /-eq\s+'?\*?berth 4/i: `-eq` compares the whole line. For a pattern use `-like '*berth 4'`.
~ cmd /^\(?\$?\w*\s*-like\s+'berth 4'/i: Without a star, the line must be exactly "berth 4". Write `'*berth 4'`.
## case > Large and small letters
All comparison operators ignore case unless you add a **c**: `-ceq`, `-clike`, `-cmatch`. That is how you find a typing mistake, a hash in the wrong case or a Linux file name.
? With `-match 'TUG'` you get every tug. Which operator cares about case?
? `(Get-Content Documents\arrivals.log) -cmatch 'TUG'`
? `-cmatch 'TUG'` finds one line: **TUG Osprey**.
~ ans tug kestrel: Kestrel is written `Tug`, with small letters. Use `-cmatch 'TUG'`.
~ cmd /-match\s+'TUG'/: `-match` ignores case, so it finds all tugs. Put a `c` in front: `-cmatch`.
## shift > if, elseif and else
`if` tests the conditions from the top and runs only the first block that is true. Times written as `HH:mm` compare correctly as text, so `'05:30' -lt '06:00'` is True. `continue` skips the comment lines.
? Loop with `foreach ($l in Get-Content Documents\arrivals.log) { ... }`. The time is `$l.Substring(11, 5)`.
? Start the loop with `if ($l -like '#*') { continue }`. Then `if ($time -lt '06:00') { ... } elseif ($time -lt '18:00') { ... } else { ... }`, and print the line with the shift.
? `foreach ($l in Get-Content Documents\arrivals.log) { if ($l -like '#*') { continue }; $time = $l.Substring(11, 5); if ($time -lt '06:00') { $s = 'night' } elseif ($time -lt '18:00') { $s = 'day' } else { $s = 'evening' }; "$l $s" }`
! foreach ($l in Get-Content Documents\arrivals.log) {
!     if ($l -like '#*') { continue }
!     $time = $l.Substring(11, 5)
!     if ($time -lt '06:00') { $shift = 'night' }
!     elseif ($time -lt '18:00') { $shift = 'day' }
!     else { $shift = 'evening' }
!     "$time $($l.Substring(17, 16)) $shift"
! }
~ if said(/\belseif\b/i, /#/): The comment lines are still in the output. Skip them first: `if ($l -like '#*') { continue }`.
~ cmd /\belse\s*if\b/i: In PowerShell it is one word: `elseif`.
~ cmd /\$time\s*<\s*'?\d/: `<` is not a comparison here. Write `-lt`.
## night > if, elseif and else
Once each line has its shift, counting is one more `if`. Or let `Where-Object` count for you.
? Count the lines that your loop marked `night`.
? A counter: `$n = 0` before the loop, `$n++` in the night branch, `$n` at the end.
? 04:40, 05:30, 01:35 and 04:55: **4** arrivals.
~ ans 5: Did a comment line slip in? Skip lines that start with `#`.
~ ans 3: 05:30 is also before 06:00. Count again.
## kind > switch
`switch -Wildcard` compares with `*` patterns, like `-like`, and ignores case unless you add `-CaseSensitive`. `default` catches everything that no case took. The vessel starts at position 17 of the line.
? Inside the loop: `switch -Wildcard ($l.Substring(17)) { 'MV*' { ... } 'Tug*' { ... } default { ... } }`.
? Count in the default branch: `$n = 0` before the loop, `default { $n++ }`. Skip the comment lines.
? The barge Tern 7 and the pilot boat Gannet: **2**. `TUG Osprey` counts as a tug, because switch ignores case.
~ ans 3: `TUG Osprey` is a tug too: `-Wildcard` ignores case unless you add `-CaseSensitive`.
~ ans 4: The two comment lines landed in `default`. Skip lines that start with `#`.
~ ans 0: Did you switch on the whole line? It starts with the date. Use `$l.Substring(17)`.
## count > Hash tables
A hash table holds one counter per key. `$count[$b]++` creates the key the first time and adds one after that. `GetEnumerator()` hands out the pairs, so that you can sort them and print them with `-f`.
? `$count = @{}`. In the loop, `if ($l -match 'berth (\d)$') { $count[$Matches[1]]++ }`.
? Then `$count.GetEnumerator() | Sort-Object Name | ForEach-Object { 'berth {0}: {1} arrivals' -f $_.Key, $_.Value }`.
? Run the loop, then the line above. Berth 2 is the busiest with 5.
! $count = @{}
! foreach ($l in Get-Content Documents\arrivals.log) {
!     if ($l -match 'berth (\d)$') { $count[$Matches[1]]++ }
! }
! $count.GetEnumerator() | Sort-Object Name | ForEach-Object { 'berth {0}: {1} arrivals' -f $_.Key, $_.Value }
~ cmd /^\$count\s*$/i: That is the table itself, in no particular order. Sort its pairs: `$count.GetEnumerator() | Sort-Object Name`.
~ if said(/getenumerator|foreach/i, /berth berth/i): The key already contains the word berth. Use `'{0}: {1} arrivals'`, or capture only the number.
# Objects and reports
## rows > Building objects
Assign a loop to a variable, and everything it leaves on the output is collected. `[pscustomobject]@{ ... }` makes one row with named columns, in the order you write them. `-NoTypeInformation` keeps the `#TYPE` line out of the file.
? In the loop, after skipping comments: `[pscustomobject]@{ Date = $l.Substring(0, 10); Time = $l.Substring(11, 5); Vessel = $l.Substring(17, 16).Trim(); Berth = [int]$l.Substring(39) }`.
? `$rows = foreach ($l in Get-Content Documents\arrivals.log) { ... }`, then `$rows | Export-Csv Reports\arrivals.csv -NoTypeInformation`.
? Build `$rows` as above, export it with `-NoTypeInformation`, and check with `Get-Content Reports\arrivals.csv`.
! $rows = foreach ($l in Get-Content Documents\arrivals.log) {
!     if ($l -like '#*') { continue }
!     [pscustomobject]@{
!         Date   = $l.Substring(0, 10)
!         Time   = $l.Substring(11, 5)
!         Vessel = $l.Substring(17, 16).Trim()
!         Berth  = [int]$l.Substring(39)
!     }
! }
! $rows | Export-Csv Reports\arrivals.csv -NoTypeInformation
~ if wLike(C:\Users\mira\Reports\arrivals.csv, /#TYPE/): The first line is `#TYPE ...`. Export again with `-NoTypeInformation`.
~ if wLike(C:\Users\mira\Reports\arrivals.csv, /night shift|Arrivals at/i): A comment line became a row. Skip lines that start with `#`.
~ if wLike(C:\Users\mira\Reports\arrivals.csv, /"berth \d"/i): The berth should be only the number. Use `[int]$l.Substring(39)`, or capture the digit with `-match`.
~ cmd /\+=\s*\[pscustomobject\]/i: That works, but `+=` copies the whole array each round. Assign the loop instead: `$rows = foreach (...) { ... }`.
## group > Sorting, grouping and measuring
`Import-Csv` turns each line back into an object, with the header as property names. `Group-Object` puts equal values together; the number of groups is the number of different values.
? `Import-Csv Reports\arrivals.csv | Group-Object Vessel`
? Put it in brackets and ask for `.Count`.
? `(Import-Csv Reports\arrivals.csv | Group-Object Vessel).Count` gives **12**. Tug Kestrel and MV Aurelia came twice.
~ ans 14: That is the number of arrivals. Two vessels came twice. Count the groups.
~ ans 2: That is how many came twice. The question asks for all different vessels.
## svc > Sorting, grouping and measuring
`Get-Service` gives objects too, and `StartType` is one of their properties. Grouping by it shows how a computer starts in one look, and a list to compare with next month.
? `Get-Service | Group-Object StartType`
? Read the Count of the group called Automatic.
? There are **19** services with Automatic.
~ ans 21: That is the number of services running now. The task asks for the start type.
~ ans 8: That is Manual.
# The weighing list
## sort > CSV and JSON
A CSV file has no types: every value that `Import-Csv` reads is text. Text is sorted letter by letter, so "9.7" comes after "30.9", because 9 comes after 3.
? `Import-Csv Documents\containers.csv | Sort-Object weighed_t -Descending`
? Read the first row, and its weight. Is it really the heaviest?
? It is **TGHU 310457** with 9.7 t, the lightest but one. With `Sort-Object { [double]$_.weighed_t } -Descending` TCLU 662931 comes first, as it should.
~ ans tclu 662931: That is the right answer to a better question. Sort as it comes, without a conversion, and look again.
~ ans msku 903377: That is the second. Look at the first row.
## first > break and continue
`break` leaves a loop at once. With `[double]` the text from the CSV becomes a number, and the test is "weighed more than declared times 1.05".
? `foreach ($c in Import-Csv Documents\containers.csv) { ... }`, with an `if` inside.
? The test: `[double]$c.weighed_t -gt [double]$c.declared_t * 1.05`. In the `if`: print `$c.container`, then `break`.
? The first one in the file is **MSKU 902114**: 26.1 t instead of 24.0.
~ ans hlxu 448120: It weighs 0.2 t more, less than 5 percent. Compare with declared times 1.05.
~ ans hlxu 451002: That one is overweight too, but it comes later in the file. Stop at the first.
~ ans cmau 778210: 28.4 against 27.5 is only 3 percent. Use 1.05, and compare numbers.
## report > Building objects
A report has columns that a reader understands. Convert once, at the start of each round, and keep numbers as numbers: then sorting, JSON and Excel all work.
? In a loop over the CSV: `$d = [double]$c.declared_t; $w = [double]$c.weighed_t`, and an `if ($w -gt $d * 1.05)`.
? In the `if`: `[pscustomobject]@{ Container = $c.container; Berth = [int]$c.berth; Declared = $d; Weighed = $w; OverPct = [math]::Round(($w / $d - 1) * 100, 1) }`. Collect it in `$over`.
? `$over = foreach (...) { ... }`, then `$over | Export-Csv Reports\overweight.csv -NoTypeInformation`.
! $over = foreach ($c in Import-Csv Documents\containers.csv) {
!     $d = [double]$c.declared_t
!     $w = [double]$c.weighed_t
!     if ($w -gt $d * 1.05) {
!         [pscustomobject]@{ Container = $c.container; Berth = [int]$c.berth; Declared = $d; Weighed = $w; OverPct = [math]::Round(($w / $d - 1) * 100, 1) }
!     }
! }
! $over | Export-Csv Reports\overweight.csv -NoTypeInformation
~ if wLike(C:\Users\mira\Reports\overweight.csv, /CMAU|TCLU/): Containers within 5 percent are in the file. Compare as numbers: `[double]$c.weighed_t -gt [double]$c.declared_t * 1.05`.
~ if wLike(C:\Users\mira\Reports\overweight.csv, /#TYPE/): Export again with `-NoTypeInformation`.
## json > CSV and JSON
`ConvertTo-Json` turns objects into JSON text, the language of web services and most other programs. Unlike CSV, it keeps numbers as numbers. `Set-Content` writes the text to a file.
? You already have the objects in `$over`. Pipe them to `ConvertTo-Json`.
? `$over | ConvertTo-Json | Set-Content Reports\overweight.json`
? Run `$over | ConvertTo-Json | Set-Content Reports\overweight.json`, then read the file.
! $over | ConvertTo-Json | Set-Content Reports\overweight.json
~ cmd /export-csv.*\.json/i: That writes CSV with a .json name. Use `ConvertTo-Json`, then `Set-Content`.
~ cmd /convertto-json\s*>\s*/i: That works too, in UTF-16 in Windows PowerShell 5.1. `Set-Content` writes plainer text.
## total > Sorting, grouping and measuring
`Measure-Object -Sum` adds up numbers that come down the pipeline. Work out the difference for each container first, with `ForEach-Object`.
? `$over | ForEach-Object { $_.Weighed - $_.Declared }` gives the three differences.
? Add `| Measure-Object -Sum` and read Sum.
? 2.1 + 2.1 + 1.2 is **5.4** tonnes.
~ ans 75.9: That is how much they weigh altogether. The question asks for how much too much.
~ ans 6.4: Count again: 26.1 minus 24.0, 20.3 minus 18.2, and 9.6 minus 8.4.
