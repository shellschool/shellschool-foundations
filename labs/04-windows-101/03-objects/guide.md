# Look inside
## gm > Text or objects
The screen shows three columns of a service, but there is much more inside. **Get-Member** lists the names of everything an object has. You hand the services over with a pipe, the sign `|`.
? First `Get-Service`, then a pipe, then `Get-Member`.
? Type `Get-Service | Get-Member`. The short name is `gm`.
! Get-Service | Get-Member
~ cmd /^get-member\s*$/i: It needs something to look at. Give it the services: `Get-Service | Get-Member`.
~ cmd /^get-member get-service/i: The other way round, with a pipe: `Get-Service | Get-Member`.
## fl > Text or objects
`Format-List *` shows every property with its value. The star means "all". Some properties are worth gold: this one tells you what else stops working when a service is missing.
? Get only this service: `Get-Service Spooler`. Then a pipe and `Format-List *`.
? Look for the property ServicesDependedOn.
? It is **RpcSs**, Remote Procedure Call. Nearly everything in Windows depends on it.
~ cmd /^get-service spooler\s*$/i: Those are only three properties. Add `| Format-List *`.
~ ans spooler: That is the service itself. Look at ServicesDependedOn in `Get-Service Spooler | Format-List *`.
## sel > The pipeline
`Select-Object` chooses which properties you want. The names are separated by a comma. It makes long lists readable.
? The number of a process is called `Id`.
? Type `Get-Process | Select-Object Name, Id`.
! Get-Process | Select-Object Name, Id
~ cmd /select(-object)? \w+ \w+\s*$/i: There must be a comma between the two names: `Name, Id`.
~ cmd /pid/i: In PowerShell the property is called `Id`.
# Ask questions
## where > Filter
`Where-Object` lets only those objects pass that match. The comparison is `-eq`, for "equal". With brackets around everything and `.Count` you get the number.
? The property is `Status`, the value is `Stopped`.
? `Get-Service | Where-Object Status -eq Stopped` lists them. Count them, or let PowerShell do it.
? `(Get-Service | Where-Object Status -eq Stopped).Count` says **7**.
~ cmd /where(-object)?.*(=|==) ?['"]?stopped/i: PowerShell compares with `-eq`, not with an equals sign.
~ ans 21: Those are the running ones. Try `Stopped`.
## sort > The pipeline
`WS` is the **working set**, the memory that a process uses right now. Sorting starts with the smallest, so turn it round and take only the top of the list.
? `Sort-Object WS -Descending` puts the largest first.
? Add `| Select-Object -First 5` for a short list.
? At the top is **browser**, as on nearly every computer.
~ ans docwriter: Third place. Sort with `-Descending` and look at the first line.
~ ans msmpeng: Second place, that is the virus scanner. Who is above it?
## group > Count and group
A long list is hard to read, a few groups are easy. `Group-Object` puts equal values together and counts them. Without administrator rights, you see the maker only for your own programs. The others are in the group without a name.
? Group the processes by the property `Company`.
? `Get-Process | Group-Object Company | Sort-Object Count -Descending`. The first column is the number.
? Tide Software has **4**: three for the browser and one for the mail program.
~ ans 3: Those are the ones called browser. Tide Software makes another program, too. Group by `Company`.
~ ans 1: A single browser starts several processes. Group by `Company` and read the first column.
# Tables and files
## csv > CSV and JSON
**Import-Csv** turns a table in a file into objects. The names in the first line become properties. Then everything works as before: filter, and add up.
? `Import-Csv crane-jobs.csv` shows the jobs. Keep those where `Crane` is 1.
? Add them up with `Measure-Object Tons -Sum`.
? `Import-Csv crane-jobs.csv | Where-Object Crane -eq 1 | Measure-Object Tons -Sum`: the sum is **1365**.
~ ans 410: That is only the first job. Crane 1 had three.
~ ans 3695: That is the sum of all cranes. Keep only crane 1: `Where-Object Crane -eq 1`.
~ cmd /^get-content crane/i: That is text. With `Import-Csv crane-jobs.csv` you get objects.
## json > CSV and JSON
**JSON** holds objects inside of objects. `ConvertFrom-Json` turns the text into an object, and dots lead you deeper and deeper.
? Read the file with `Get-Content gate.json -Raw`, and pipe it to `ConvertFrom-Json`.
? The camera has its own properties. Put everything in brackets and add `.camera`.
? `(Get-Content gate.json -Raw | ConvertFrom-Json).camera.port` is **8554**.
~ ans 554: One digit is missing. `(Get-Content gate.json -Raw | ConvertFrom-Json).camera.port`
## exp > CSV and JSON
A list of all services from today is a **baseline**. If the computer behaves strangely next month, compare. What is new is suspicious.
? The opposite of Import is Export.
? `Get-Service | Export-Csv services.csv -NoTypeInformation`
! Get-Service | Export-Csv services.csv -NoTypeInformation
~ cmd /format-(table|list).*export-csv/i: Format commands destroy the objects. Leave them out before an export.
~ cmd /^get-service > /i: That saves the picture on the screen, not the data. Use `| Export-Csv services.csv`.
# Do more
## each > Do something with each
`ForEach-Object` runs a block of commands for each object. Inside the curly brackets, `$_` is the current one.
? `1..5` makes five numbers. Send them through a pipe.
? The block is `{ $_ * 12 }`.
? Type `1..5 | ForEach-Object { $_ * 12 }`.
! 1..5 | ForEach-Object { $_ * 12 }
~ cmd /^1\.\.5 ?\* ?12/i: That repeats the list twelve times. Use a pipe and a block: `1..5 | ForEach-Object { $_ * 12 }`.
## diff > Compare
`Compare-Object` puts two lists side by side and shows only the differences. The arrow points to the side where the line was found.
? It needs two things, each in brackets: `(Get-Content ships-monday.txt)` and the other.
? `Compare-Object (Get-Content ships-monday.txt) (Get-Content ships-tuesday.txt)`. Look for `=>`.
? New on Tuesday is **MV Nightjar**.
~ ans mv halcyon: That one has gone, the arrow points to the left. Which one points to the right?
~ cmd /^compare-object ships-monday\.txt ships-tuesday\.txt/i: That compares the two names, not the contents. Use `(Get-Content ...)` for each.
## calc > Your own columns
Bytes are hard to read. With a **calculated property** you make your own column: `n` is its name, `e` is the calculation. The curly brackets are correct, really.
? Start with what you know: sort by `WS`, take the first 3, and choose `Name`.
? The new column: `@{n='MB'; e={ $_.WS / 1MB }}`. It stands behind a comma.
? `Get-Process | Sort-Object WS -Descending | Select-Object -First 3 Name, @{n='MB'; e={ $_.WS / 1MB }}`
! Get-Process | Sort-Object WS -Descending | Select-Object -First 3 Name, @{n='MB'; e={ $_.WS / 1MB }}
~ cmd /@\{(?!.*;).*\}/i: Between the name and the expression there is a semicolon: `@{n='MB'; e={...}}`.
~ if tried(/1mb/i) && !tried(/-first 3/i): The column works. Now only the three largest: `Select-Object -First 3 Name, @{...}`.
