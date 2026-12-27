# JSON
## owner > JSON
**JSON** becomes normal Python data: a list of dictionaries, in this case. After loading you can forget where it came from. The third entry has the number 2, as always.
? `python3`, then `import json`. The function that reads a file is `json.load`.
? `hosts = json.load(open("hosts.json"))`. Then the third entry, and from it the key `ip`.
? `hosts[2]["ip"]` gives **10.20.4.25**.
~ ans 10.20.4.60: That is number 3 for Python, the fourth entry. It counts from 0.
~ ans 10.20.4.20: That is the second entry. The third one has the number 2.
## badline > JSON
Broken settings are a classic reason why a service does not start after a change. Python has a small checker on board. It says where it was when it could not go on. The mistake is often a little before that place.
? Type the command from the task, in the shell and not in Python.
? The message has the form `...: line N column N (char N)`.
? Python 3.12 stops at line **6**, where it finds a closing brace instead of the next entry. The comma that causes it stands at the end of line 5. Both count.
~ ans 1: The first line is fine. Read the number after the word line.
## fix > JSON
A comma means: something follows. After the last entry nothing follows. Python forgives this comma in its own lists, and JSON does not. So people who write Python make this mistake in JSON all the time.
? Look at the end of line 5.
? The comma after the last `]` has to go.
? Remove it in the editor, or with `sed -i 's/\],$/]/' settings.json`. Then check again.
! python3 -m json.tool settings.json
! sed -i 's/\],$/]/' settings.json
! python3 -m json.tool settings.json
~ if has(/home/learner/settings.json, /"prism"\]\n\}/) && !typed(/json\.tool.*settings/): The file looks right. Run the check again: `python3 -m json.tool settings.json`.
~ cmd /^rm settings/: Repair it, please. ShipSync needs these settings.
## old > Dates as text
Which servers have waited too long for their updates? Dates in the form year, month, day can be compared like text. This is a good reason to use this form everywhere, in names of files too.
? Load the list, keep the late ones, sort them by date, print.
? The condition is `h["patched"] < sys.argv[1]`. Sort with `key=lambda h: h["patched"]`.
? `late = [h for h in hosts if h["patched"] < sys.argv[1]]`, then a loop over `sorted(late, key=lambda h: h["patched"])` with `print(h["patched"], h["name"])`.
! cat > old.py << 'EOF'
! import json
! import sys
! 
! with open("hosts.json") as f:
!     hosts = json.load(f)
! 
! late = [h for h in hosts if h["patched"] < sys.argv[1]]
! for h in sorted(late, key=lambda h: h["patched"]):
!     print(h["patched"], h["name"])
! EOF
! python3 old.py 2026-10-01
~ if pyLike(old.py, /<= ?sys\.argv/): A server that was patched on this very day is not late. Use `<`.
~ if pyLike(old.py, /json\.loads\(f\)|json\.loads\(open/): For a file it is `json.load`, without the s.
~ if failed(old, other servers) && !failed(old, since October): Sort by the date, and take the data from hosts.json.
## close > JSON
Load, change, save: that is how you maintain an inventory. Remote desktop on port 3389 has no business on a web server. Read everything before you open the file for writing, because mode `"w"` empties it at once.
? Find the server in a loop. Its ports are a list, and lists have `remove()`.
? Ports in JSON are numbers, and arguments are text. So you need `int(sys.argv[2])`.
? After the loop: `with open("hosts.json", "w") as f:` and `json.dump(hosts, f, indent=2)`. Then run `python3 close.py web01 3389`.
! cat > close.py << 'EOF'
! import json
! import sys
! 
! name, port = sys.argv[1], int(sys.argv[2])
! with open("hosts.json") as f:
!     hosts = json.load(f)
! 
! for h in hosts:
!     if h["name"] == name and port in h["ports"]:
!         h["ports"].remove(port)
! 
! with open("hosts.json", "w") as f:
!     json.dump(hosts, f, indent=2)
! EOF
! python3 close.py web01 3389
! cat hosts.json
~ if passes(close) && has(/home/learner/hosts.json, /3389/): The tests pass. Now close the port for real: `python3 close.py web01 3389`.
~ if failed(close, a port that is not there) && !failed(close, closes one port): `remove()` raises a ValueError when the port is not in the list. Ask `if port in h["ports"]` first.
~ if pyLike(close.py, /write\(str\(/): `str()` writes Python, with single quotes. Use `json.dump(hosts, f, indent=2)`.
# CSV
## pieces > CSV
The quick way is the wrong way here. "Bright, Lens" is one value with a comma inside. After `split(",")`, every column behind it has moved by one, and the room becomes the account. Nobody gets an error message.
? Look at the line first: `grep lens staff.csv`.
? Copy the line into Python, in single quotes, and call `.split(",")`. Count the pieces with `len()`.
? The name breaks into two pieces, so there are **6** and not 5.
~ ans 5: That is right for the table. But `split` does not know what quotes mean. Try it.
## nomfa > CSV
Administrators without **MFA**, a second factor, are the first thing that attackers look for. So look for them first. With `DictReader` you use the names of the columns, and the program still works when somebody adds a new column.
? `import csv`, open the file with `newline=""`, and loop over `csv.DictReader(f)`.
? Every row is a dictionary. All values are text: `row["admin"] == "yes"`.
? `if row["admin"] == "yes" and row["mfa"] == "no":` with `print(row["account"], "-", row["name"])`.
! cat > nomfa.py << 'EOF'
! import csv
! import sys
! 
! with open(sys.argv[1], newline="", encoding="utf-8") as f:
!     for row in csv.DictReader(f):
!         if row["admin"] == "yes" and row["mfa"] == "no":
!             print(row["account"], "-", row["name"])
! EOF
! python3 nomfa.py staff.csv
~ if failed(nomfa, columns in another order) && !failed(nomfa, the staff list): Another file can have another order. Use `csv.DictReader` and the names of the columns.
~ if pyLike(nomfa.py, /\.split\(["'],/): Names with a comma break this. Let `csv.DictReader` read the file.
## logins > CSV
Now the other way: from a log to a table that your boss can open. Let `csv.writer` do the quotes. An attacker may choose a user name with a comma, and with your own `","` in between, the columns would move.
? You have the pattern from the last lab. There is one more group: `(Failed|Accepted)`.
? Open two files: the log for reading, and `logins.csv` with `"w", newline=""`. First write the row with the names of the columns.
? The pattern is `(\d\d:\d\d:\d\d) .*(Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+)`. For each hit: `writer.writerow(hit.groups())`.
! cat > logins.py << 'EOF'
! import csv
! import re
! import sys
! 
! pattern = re.compile(r"(\d\d:\d\d:\d\d) .*(Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+)")
! with open(sys.argv[1]) as log, open("logins.csv", "w", newline="") as f:
!     writer = csv.writer(f)
!     writer.writerow(["time", "result", "account", "address"])
!     for line in log:
!         hit = pattern.search(line)
!         if hit:
!             writer.writerow(hit.groups())
! EOF
! python3 logins.py logs/auth.log
! cat logins.csv
~ if failed(logins, the auth log) && pyLike(logins.py, /password for/): prism came in with a key: the log says "Accepted publickey". Use `\w+` in place of `password`.
~ if failed(logins, a name with a comma) && !failed(logins, the auth log): Do not glue the columns yourself. `csv.writer` sets quotes where they are needed.
## cells > When a cell is a formula
Somebody opens your export in a spreadsheet. If a user name begins with an equals sign, the program calculates instead of showing it. With **CSV injection**, a name in your log can attack your own colleague. One sign in front stops it.
? Look at the first character of the text.
? `text[:1]` gives the first character, and an empty text when there is none. Compare it with several values by using `in`.
? `if text[:1] in ("=", "+", "-", "@"):` with `return "'" + text`, and below it `return text`.
! cat > cells.py << 'EOF'
! def safe_cell(text):
!     if text[:1] in ("=", "+", "-", "@", "\t", "\r"):
!         return "'" + text
!     return text
! EOF
! python3 cells.py
~ if failed(cells, an empty cell): An empty text has no first character. `text[:1]` works, `text[0]` does not. Also, `"" in "=+-@"` is True, so compare with a tuple.
~ if pyLike(cells.py, /replace\(/): `replace` changes signs in the middle too. Only the first character matters.
# Logs and time
## errors > Logs with structure
Here every line is a complete JSON object. No pattern, no guessing: read the line and ask for the key. Status 500 and above means that the server failed. Which part of the service needs help first?
? Loop over the lines and use `json.loads(line)`, with an s, because it is text.
? `Counter` from `collections` counts: `counts[entry["path"]] += 1`. `most_common()` sorts.
? `if entry["status"] >= 500:` count. Then `for path, number in counts.most_common():` with `print(number, path)`.
! cat > errors.py << 'EOF'
! import json
! import sys
! from collections import Counter
! 
! counts = Counter()
! with open(sys.argv[1]) as f:
!     for line in f:
!         if not line.strip():
!             continue
!         entry = json.loads(line)
!         if entry["status"] >= 500:
!             counts[entry["path"]] += 1
! for path, number in counts.most_common():
!     print(number, path)
! EOF
! python3 errors.py logs/api.jsonl
~ if pyerrLike(/Extra data/) && failed(errors): The file is not one JSON object, but one per line. Use `json.loads(line)` in a loop.
~ if failed(errors, an empty line in the file) && !failed(errors, the api log): An empty line is not JSON. Skip it: `if not line.strip(): continue`.
## gaps > Calculate with time
A deleted line leaves no trace, but a regular rhythm shows it. Your program remembers the time of the line before and looks at the difference. `datetime` knows about midnight, months and leap years, so you do not have to.
? The time stands in the first 19 characters: `line[:19]`.
? `datetime.strptime(line[:19], "%Y-%m-%d %H:%M:%S")` makes a time. Two times can be subtracted, and the result compares with `timedelta(minutes=...)`.
? In the loop: `if before and now - before > limit:` with `print(before, "->", now)`, and at the end of each round `before = now`.
! cat > gaps.py << 'EOF'
! import sys
! from datetime import datetime, timedelta
! 
! limit = timedelta(minutes=int(sys.argv[2]))
! before = None
! with open(sys.argv[1]) as f:
!     for line in f:
!         now = datetime.strptime(line[:19], "%Y-%m-%d %H:%M:%S")
!         if before and now - before > limit:
!             print(before, "->", now)
!         before = now
! EOF
! python3 gaps.py logs/door.log 45
~ if pyLike(gaps.py, /\.seconds/) && failed(gaps): `.seconds` forgets whole days. Compare with a `timedelta`, or use `.total_seconds()`.
~ if pyerrLike(/unconverted data remains|does not match format/) && failed(gaps): Give `strptime` only the time, `line[:19]`, and check the signs in the format.
~ if failed(gaps, exactly the limit): Use `>` and not `>=`: exactly 30 minutes is fine.
## hole > Holes in a log
Rounds 5, 6, 7 and 8 are missing too. Somebody took lines out, or the guard slept. Now ask other sources: the camera, the alarm system, the copy of the log on another server. A hole is a question and not yet a proof.
? Run `python3 gaps.py logs/door.log 45`. It prints the two times.
? From 00:01:40 to 02:46:40. How many hours and minutes are that?
? 2 hours and 45 minutes, so **165** minutes.
~ ans 135: That would be the time without the 30 minutes of a normal pause. Give the whole distance between the two lines.
~ ans 245: 2:45 means 2 hours and 45 minutes. How many minutes are that?
