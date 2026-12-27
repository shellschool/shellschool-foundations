# JSON, CSV and logs

Tools talk to each other in a few formats. Read inventories, staff lists and logs the way they are meant to be read, write files that others can use, and find the hour that somebody cut out of a log.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/10-json-csv-and-logs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## JSON

### 1. Load `hosts.json` at the prompt with the module `json`. What is the address of the third host in the list?

**JSON** becomes normal Python data: a list of dictionaries, in this case. After loading you can forget where it came from. The third entry has the number 2, as always.

- `python3`, then `import json`. The function that reads a file is `json.load`.
- `hosts = json.load(open("hosts.json"))`. Then the third entry, and from it the key `ip`.

**Answer:** `10.20.4.25`

### 2. Check `settings.json` with `python3 -m json.tool settings.json`. In which line does Python see the mistake?

Broken settings are a classic reason why a service does not start after a change. Python has a small checker on board. It says where it was when it could not go on. The mistake is often a little before that place.

- Type the command from the task, in the shell and not in Python.
- The message has the form `...: line N column N (char N)`.

**Answer:** `6`

### 3. Repair `settings.json` and check it again

A comma means: something follows. After the last entry nothing follows. Python forgives this comma in its own lists, and JSON does not. So people who write Python make this mistake in JSON all the time.

```
python3 -m json.tool settings.json
sed -i 's/\],$/]/' settings.json
python3 -m json.tool settings.json
```

### 4. Write `old.py DATE`: it reads `hosts.json` and prints date and name of all servers that were last patched before this day, the oldest first

Which servers have waited too long for their updates? Dates in the form year, month, day can be compared like text. This is a good reason to use this form everywhere, in names of files too.

```
cat > old.py << 'EOF'
import json
import sys

with open("hosts.json") as f:
    hosts = json.load(f)

late = [h for h in hosts if h["patched"] < sys.argv[1]]
for h in sorted(late, key=lambda h: h["patched"]):
    print(h["patched"], h["name"])
EOF
python3 old.py 2026-10-01
```

### 5. Write `close.py HOST PORT`: it removes a port from the list of this server and saves `hosts.json`. Then close 3389 on web01

Load, change, save: that is how you maintain an inventory. Remote desktop on port 3389 has no business on a web server. Read everything before you open the file for writing, because mode `"w"` empties it at once.

```
cat > close.py << 'EOF'
import json
import sys

name, port = sys.argv[1], int(sys.argv[2])
with open("hosts.json") as f:
    hosts = json.load(f)

for h in hosts:
    if h["name"] == name and port in h["ports"]:
        h["ports"].remove(port)

with open("hosts.json", "w") as f:
    json.dump(hosts, f, indent=2)
EOF
python3 close.py web01 3389
cat hosts.json
```

## CSV

### 6. How many pieces do you get from the line of Lily Bright in `staff.csv` with `line.split(",")`?

The quick way is the wrong way here. "Bright, Lily" is one value with a comma inside. After `split(",")`, every column behind it has moved by one, and the room becomes the account. Nobody gets an error message.

- Look at the line first: `grep lily staff.csv`.
- Copy the line into Python, in single quotes, and call `.split(",")`. Count the pieces with `len()`.

**Answer:** `6`

### 7. Write `nomfa.py FILE`: it prints account and name of every administrator without MFA, like `martin - Martin`

Administrators without **MFA**, a second factor, are the first thing that attackers look for. So look for them first. With `DictReader` you use the names of the columns, and the program still works when somebody adds a new column.

```
cat > nomfa.py << 'EOF'
import csv
import sys

with open(sys.argv[1], newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        if row["admin"] == "yes" and row["mfa"] == "no":
            print(row["account"], "-", row["name"])
EOF
python3 nomfa.py staff.csv
```

### 8. Write `logins.py FILE`: it turns an auth log into `logins.csv` with the columns time, result, account, address

Now the other way: from a log to a table that your boss can open. Let `csv.writer` do the quotes. An attacker may choose a user name with a comma, and with your own `","` in between, the columns would move.

```
cat > logins.py << 'EOF'
import csv
import re
import sys

pattern = re.compile(r"(\d\d:\d\d:\d\d) .*(Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+)")
with open(sys.argv[1]) as log, open("logins.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["time", "result", "account", "address"])
    for line in log:
        hit = pattern.search(line)
        if hit:
            writer.writerow(hit.groups())
EOF
python3 logins.py logs/auth.log
cat logins.csv
```

### 9. Write `cells.py` with `safe_cell(text)`: a text that begins with `=`, `+`, `-` or `@` gets a `'` in front

Somebody opens your export in a spreadsheet. If a user name begins with an equals sign, the program calculates instead of showing it. With **CSV injection**, a name in your log can attack your own colleague. One sign in front stops it.

```
cat > cells.py << 'EOF'
def safe_cell(text):
    if text[:1] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text
EOF
python3 cells.py
```

## Logs and time

### 10. `logs/api.jsonl` has one JSON object in each line. Write `errors.py FILE`: it counts answers with status 500 and higher for each path, like `3 /v2/tickets`

Here every line is a complete JSON object. No pattern, no guessing: read the line and ask for the key. Status 500 and above means that the server failed. Which part of the service needs help first?

```
cat > errors.py << 'EOF'
import json
import sys
from collections import Counter

counts = Counter()
with open(sys.argv[1]) as f:
    for line in f:
        if not line.strip():
            continue
        entry = json.loads(line)
        if entry["status"] >= 500:
            counts[entry["path"]] += 1
for path, number in counts.most_common():
    print(number, path)
EOF
python3 errors.py logs/api.jsonl
```

### 11. Write `gaps.py FILE MINUTES`: it prints every place where more time than this lies between two lines, as `2026-11-18 00:15:00 -> 2026-11-18 01:45:00`

A deleted line leaves no trace, but a regular rhythm shows it. Your program remembers the time of the line before and looks at the difference. `datetime` knows about midnight, months and leap years, so you do not have to.

```
cat > gaps.py << 'EOF'
import sys
from datetime import datetime, timedelta

limit = timedelta(minutes=int(sys.argv[2]))
before = None
with open(sys.argv[1]) as f:
    for line in f:
        now = datetime.strptime(line[:19], "%Y-%m-%d %H:%M:%S")
        if before and now - before > limit:
            print(before, "->", now)
        before = now
EOF
python3 gaps.py logs/door.log 45
```

### 12. The guard writes a line every 30 minutes. How many minutes are missing in the hole of `logs/door.log`? Subtract the two times

Rounds 5, 6, 7 and 8 are missing too. Somebody took lines out, or the guard slept. Now ask other sources: the camera, the alarm system, the copy of the log on another server. A hole is a question and not yet a proof.

- Run `python3 gaps.py logs/door.log 45`. It prints the two times.
- From 00:01:40 to 02:46:40. How many hours and minutes are that?

**Answer:** `165`
