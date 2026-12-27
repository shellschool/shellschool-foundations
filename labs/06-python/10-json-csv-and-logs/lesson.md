# JSON, CSV and logs

## What you'll learn
- How to read and write JSON, the language of web services
- How to read and write CSV without breaking it
- How to work with logs that have one JSON object per line
- How to calculate with dates and times

## JSON
**JSON** is text that describes data. Nearly every web service and cloud tool speaks it. It looks like Python, with small differences:

| Python | JSON |
|---|---|
| `{"ship": "Petrel"}` | `{"ship": "Petrel"}`, always with **double** quotes |
| `[1, 2]`, and tuples | `[1, 2]` |
| `True`, `False` | `true`, `false` |
| `None` | `null` |
| A comma after the last entry is fine | **Not allowed** |
| `# comment` | No comments at all |

The module `json` translates in both directions:

| You write | Direction |
|---|---|
| `json.load(file)` | File to Python |
| `json.loads(text)` | Text to Python. The s means string |
| `json.dump(data, file, indent=2)` | Python to file |
| `json.dumps(data)` | Python to text |

```python
import json

with open("ship.json") as f:
    ship = json.load(f)
print(ship["crew"][0]["name"])
```

Read long paths from left to right: from `ship` take `crew`, from this list the first one, and from it the `name`. `indent=2` writes it so that people can read it.

To check a file, use the shell: `python3 -m json.tool ship.json` prints it neatly, or tells you the line with the mistake. In a program, a broken text raises `json.JSONDecodeError`.

To change a JSON file: load it, change the data in Python, write it again. Open the file for writing only **after** you have read it, because mode `"w"` empties it.

## Dates as text
Write dates as `2026-11-18`: year, month, day. Then the order of the text is the order of the time, and `"2026-06-09" < "2026-10-01"` is right without any calculation. This is the international standard **ISO 8601**. With `09.06.2026` it does not work.

## CSV
**CSV** is a table as text: one line per row, commas between the values. Every spreadsheet can read it. The first line often has the names of the columns.

```
berth,ship,note
1,Petrel,"heavy, needs crane 2"
2,Northwind,"called ""the old lady"""
```

A value with a comma stands in quotes. A quote inside of a value is written twice. So `split(",")` breaks such lines. The module `csv` knows the rules:

```python
import csv

with open("berths.csv", newline="") as f:
    for row in csv.DictReader(f):
        print(row["ship"], row["note"])
```

`DictReader` gives you a dictionary for each row, with the names from the first line. All values are text. `newline=""` belongs to every CSV file that you open: the module takes care of the line ends itself.

To write:

```python
with open("out.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["berth", "ship"])
    writer.writerow([1, "Petrel"])
```

### When a cell is a formula
A spreadsheet treats a cell that begins with `=`, `+`, `-` or `@` as a formula. If an attacker can choose a name that ends up in your export, he can put a formula there. Whoever opens the file runs it. This is **CSV injection**, number CWE-1236. The usual protection: put a single quote `'` in front of such values. Then the spreadsheet shows them as text.

## Logs with structure
In old logs, every program has its own sentences, and you need patterns to read them. New programs often write **JSON Lines**: one complete JSON object in each line. The file ending is often `.jsonl`.

```python
for line in f:
    entry = json.loads(line)
    if entry["ms"] > 1000:
        print(entry["path"])
```

`json.load(f)` for the whole file does not work here: it expects one object and complains about `Extra data`.

`Counter` from the module `collections` counts for you:

```python
from collections import Counter

counts = Counter()
counts["root"] += 1              # begins at 0 by itself
counts.most_common(3)            # the three highest, as pairs
```

The status of a web answer says who made the mistake: 400 to 499 is the visitor, 500 to 599 is the server.

## Calculate with time
```python
from datetime import datetime, timedelta

start = datetime.strptime("2026-11-18 08:15:00", "%Y-%m-%d %H:%M:%S")
end = datetime.fromisoformat("2026-11-18T09:45:30")
print(end - start)                       # 1:30:30
print(end - start > timedelta(hours=1))  # True
print(start.strftime("%H:%M"))           # 08:15
```

- `strptime` **p**arses text into a time. `strftime` **f**ormats a time as text.
- `%Y` year, `%m` month, `%d` day, `%H` hour, `%M` minute, `%S` second, `%b` a short month like Nov.
- The difference of two times is a `timedelta`. `.total_seconds()` gives a number.

Two traps: logs of different servers can be in different time zones, so write and compare in UTC. And the classic `Nov 18 03:17:42` has no year, so Python takes 1900.

## Holes in a log
Attackers like to remove their traces. MITRE calls it "Indicator Removal", T1070. A deleted line cannot be seen, but regular messages betray it: if a program writes every 30 minutes and is silent for hours, something has happened. It can also be a restart or a power cut. So a hole is a question, not a proof. The best protection is to send logs to another server at once.

## Walkthrough
1. `json.load(open("hosts.json"))[2]["ip"]`: 10.20.4.25
2. `python3 -m json.tool settings.json`: it names the line
3. Remove the comma after the last entry
4. `old.py`: compare the dates as text, sort by `patched`
5. `close.py`: load, `h["ports"].remove(port)`, dump. Then `python3 close.py web01 3389`
6. `split(",")` makes 6 pieces, because of the comma in the name
7. `nomfa.py`: `csv.DictReader`
8. `logins.py`: your pattern and `csv.writer`
9. `cells.py`: `text[:1] in ("=", "+", "-", "@")`
10. `errors.py`: `json.loads(line)` and `Counter`
11. `gaps.py`: `strptime(line[:19], ...)` and the line before
12. From 00:01:40 to 02:46:40 are 165 minutes

## Further reading
- [json in the Python documentation](https://docs.python.org/3.12/library/json.html)
- [csv in the Python documentation](https://docs.python.org/3.12/library/csv.html)
- [All signs for strptime and strftime](https://docs.python.org/3.12/library/datetime.html#strftime-and-strptime-format-codes)
- [OWASP: CSV injection](https://owasp.org/www-community/attacks/CSV_Injection)
