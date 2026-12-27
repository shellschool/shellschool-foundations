# Objects and the pipeline

Ask precise questions with a few short commands. Filter, sort, count, group and compare anything Windows knows.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/04-windows-101/03-objects) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look inside

### 1. Which parts does a service have? Ask with `Get-Member`

The screen shows three columns of a service, but there is much more inside. **Get-Member** lists the names of everything an object has. You hand the services over with a pipe, the sign `|`.

```
Get-Service | Get-Member
```

### 2. On which other service does the Print Spooler depend? Show **all** its properties

`Format-List *` shows every property with its value. The star means "all". Some properties are worth gold: this one tells you what else stops working when a service is missing.

- Get only this service: `Get-Service Spooler`. Then a pipe and `Format-List *`.
- Look for the property ServicesDependedOn.

**Answer:** `rpcss`

### 3. List all processes, but only with their name and their number

`Select-Object` chooses which properties you want. The names are separated by a comma. It makes long lists readable.

```
Get-Process | Select-Object Name, Id
```

## Ask questions

### 4. How many services are stopped right now?

`Where-Object` lets only those objects pass that match. The comparison is `-eq`, for "equal". With brackets around everything and `.Count` you get the number.

- The property is `Status`, the value is `Stopped`.
- `Get-Service | Where-Object Status -eq Stopped` lists them. Count them, or let PowerShell do it.

**Answer:** `7`

### 5. Which program needs the most memory? Sort by `WS`

`WS` is the **working set**, the memory that a process uses right now. Sorting starts with the smallest, so turn it round and take only the top of the list.

- `Sort-Object WS -Descending` puts the largest first.
- Add `| Select-Object -First 5` for a short list.

**Answer:** `browser`

### 6. How many of your processes were made by Tide Software?

A long list is hard to read, a few groups are easy. `Group-Object` puts equal values together and counts them. Without administrator rights, you see the maker only for your own programs. The others are in the group without a name.

- Group the processes by the property `Company`.
- `Get-Process | Group-Object Company | Sort-Object Count -Descending`. The first column is the number.

**Answer:** `4`

## Tables and files

### 7. `crane-jobs.csv` lists ten jobs. How many tons did crane 1 lift in total?

**Import-Csv** turns a table in a file into objects. The names in the first line become properties. Then everything works as before: filter, and add up.

- `Import-Csv crane-jobs.csv` shows the jobs. Keep those where `Crane` is 1.
- Add them up with `Measure-Object Tons -Sum`.

**Answer:** `1365`

### 8. At which port does the camera of the north gate listen? Read `gate.json` as an object

**JSON** holds objects inside of objects. `ConvertFrom-Json` turns the text into an object, and dots lead you deeper and deeper.

- Read the file with `Get-Content gate.json -Raw`, and pipe it to `ConvertFrom-Json`.
- The camera has its own properties. Put everything in brackets and add `.camera`.

**Answer:** `8554`

### 9. Save all services as `services.csv`, so that you can compare them next week

A list of all services from today is a **baseline**. If the computer behaves strangely next month, compare. What is new is suspicious.

```
Get-Service | Export-Csv services.csv -NoTypeInformation
```

## Do more

### 10. Print the numbers 1 to 5, each multiplied by 12

`ForEach-Object` runs a block of commands for each object. Inside the curly brackets, `$_` is the current one.

```
1..5 | ForEach-Object { $_ * 12 }
```

### 11. Compare the ships of Monday and Tuesday. Which one is new?

`Compare-Object` puts two lists side by side and shows only the differences. The arrow points to the side where the line was found.

- It needs two things, each in brackets: `(Get-Content ships-monday.txt)` and the other.
- `Compare-Object (Get-Content ships-monday.txt) (Get-Content ships-tuesday.txt)`. Look for `=>`.

**Answer:** `mv nightjar`

### 12. Show the three largest processes with their memory in megabytes

Bytes are hard to read. With a **calculated property** you make your own column: `n` is its name, `e` is the calculation. The curly brackets are correct, really.

```
Get-Process | Sort-Object WS -Descending | Select-Object -First 3 Name, @{n='MB'; e={ $_.WS / 1MB }}
```
