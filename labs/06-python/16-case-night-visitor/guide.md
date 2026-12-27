# Who came in?
## ev > Check the evidence
Read the ticket to the end: it says what you must find out, and what you must not do. Then compare the hashes. If somebody asks in half a year whether the files are real, you will have an answer.
? `cat ticket-2318.txt`. The manifest has one line for each file: hash and name.
? `sha256sum -c` reads such a list. The names in it are without a folder, so go into `case` first.
? `cd case`, `sha256sum -c manifest.txt`, `cd ..`. All four should say OK.
! cat ticket-2318.txt
! cd ~/case
! sha256sum -c manifest.txt
! cd ~
~ cmd /sha256sum -c case\/manifest/: It looks for the files in the current folder. Go there: `cd case`.
~ if printed(/web\.jsonl: OK/) && !read(/home/learner/ticket-2318.txt): The evidence is fine. Now read the ticket: `cat ticket-2318.txt`.
## fails > Who came in
First get a feeling for the size. If there were ten thousand, you would think about speed. There are few, so one look at the file is a good idea too: `less case/auth.log`. Who comes how often?
? Every wrong password writes one line with `Failed password`.
? In Python: `open("case/auth.log").read().count("Failed password")`. `grep -c` does it too.
? There are **23** lines.
~ ans 26: That is all lines of the log, also the successful ones. Count only `Failed password`.
## intruder > Who came in
Failures are noise, a success after failures is news. Go through the log in its order, keep a counter for each address, and look at it when a login works. This tool is good for every server that you will ever look after.
? One pattern for both cases: `(Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+)`, and the time in front.
? `Failed`: the counter of this address grows. `Accepted`: is the counter at least `args.threshold`? Then print.
? The core: `if result == "Failed": failures[address] += 1`, `elif failures[address] >= args.threshold: print(time, address, user)`. At the end, code 1 when something was found.
! cat > intruder.py << 'EOF'
! """Find logins that worked after many failures from the same address."""
! import argparse
! import re
! import sys
! from collections import Counter
! 
! LINE = re.compile(r"(\d\d:\d\d:\d\d) .*(Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+)")
! 
! 
! def main():
!     parser = argparse.ArgumentParser(description=__doc__)
!     parser.add_argument("log", help="the auth log")
!     parser.add_argument("-t", "--threshold", type=int, default=5, help="failures before the login (default: %(default)s)")
!     args = parser.parse_args()
! 
!     failures = Counter()
!     found = 0
!     with open(args.log) as f:
!         for line in f:
!             hit = LINE.search(line)
!             if not hit:
!                 continue
!             time, result, user, address = hit.groups()
!             if result == "Failed":
!                 failures[address] += 1
!             elif failures[address] >= args.threshold:
!                 print(time, address, user)
!                 found += 1
!     return 1 if found else 0
! 
! 
! if __name__ == "__main__":
!     sys.exit(main())
! EOF
! python3 intruder.py case/auth.log
~ if failed(intruder, a login before the failures) && !failed(intruder, the evidence): You count all failures first. Only those **before** the login matter, so do both in one pass.
~ if failed(intruder, the evidence) && pyoutLike(/02:16:40 198\.51\.100\.23 marble/): The line is right. What about the exit code? It must be 1 when something was found.
~ if failed(intruder, another threshold): `-t 2` should find two logins. Is `type=int` there, and `>=`?
# What did he do?
## visits > What did he do
You have an address. Now follow it into the next log. Everything he did on the website stands there, with the second. Compare the value of `ip` and not a piece of the line, or you accuse the neighbour.
? Every line is a JSON object: `json.loads(line)`.
? `if entry["ip"] == sys.argv[2]:`. The clock time is a slice of the time: `entry["time"][11:19]`.
? `print(entry["time"][11:19], entry["method"], entry["path"], entry["status"])`. Then `python3 visits.py case/web.jsonl 198.51.100.23`.
! cat > visits.py << 'EOF'
! import json
! import sys
! 
! with open(sys.argv[1]) as f:
!     for line in f:
!         entry = json.loads(line)
!         if entry["ip"] == sys.argv[2]:
!             print(entry["time"][11:19], entry["method"], entry["path"], entry["status"])
! EOF
! python3 visits.py case/web.jsonl 198.51.100.23
~ if failed(visits, an address that looks similar): `192.0.2.1` is a part of `192.0.2.10`. Compare the value: `entry["ip"] == sys.argv[2]`.
~ if failed(visits, the intruder) && pyLike(visits.py, /entry\["time"\](,|\))/): Only the clock time, please: `entry["time"][11:19]`.
## upload > What did he do
Reading leaves no trace on a server, but sending does. One of his five requests has another method and the status 201, "created". Seconds later he checks whether his file is there. That is a careful person.
? Run `visits.py` for his address, and look at the method.
? `POST` sends something. There is only one.
? `02:19:05 POST /admin/files 201`, so it was at **02:19:05**.
~ ans 02:19:31: That is when he looked at his file. When did he send it?
~ ans 07:59:30: That POST came from Miso's computer. Look at the address of the intruder.
# What did he leave?
## unhide > Read a strange file
Do not run it and do not import it. It is a text, and you can read. The setting has two layers, and you take them off in the other direction: first Base64, then XOR. Take key and blob from the file, so that your tool can read the next one, too.
? Read the file as text. Two patterns find what stands behind `KEY = ` and `BLOB = `.
? `int("0x2A", 0)` gives 42. `base64.b64decode(blob)` gives bytes, and `byte ^ key` takes off the second layer.
? `data = bytes(byte ^ key for byte in base64.b64decode(blob))`, then `print(data.decode())`. The patterns need `re.MULTILINE` for the `^`.
! cat > unhide.py << 'EOF'
! import base64
! import re
! import sys
! 
! with open(sys.argv[1]) as f:
!     text = f.read()
! 
! key = int(re.search(r"^KEY = (\w+)", text, re.MULTILINE)[1], 0)
! blob = re.search(r'^BLOB = "([^"]+)"', text, re.MULTILINE)[1]
! data = bytes(byte ^ key for byte in base64.b64decode(blob))
! print(data.decode())
! EOF
! python3 unhide.py case/updater.py
~ if pyLike(unhide.py, /import updater|from updater|exec\(|importlib/): Stop: importing runs the file. Read it with `open()` as text.
~ if failed(unhide, another file) && !failed(unhide, updater.py): It works for this file only. Take `KEY` and `BLOB` out of the text with `re.search`.
~ if pyerrLike(/invalid literal for int\(\) with base 10: '0x2A'/): The key is written in hex. `int(text, 0)` understands both ways.
## server > Read a strange file
Now you have a second address, and you know what the program was after. Do not connect to it, not even to look. The owner would notice, and you have no permission. Look for it in your own data instead.
? Run your tool on `case/updater.py`.
? The output is JSON. Which value belongs to the key `server`?
? It is **203.0.113.77**, on port 8443, every 600 seconds.
~ ans 198.51.100.23: From there he came in. Where does the program want to connect to?
~ ans 8443: That is the port. Which address?
## rhythm > The rhythm of a machine
Now imagine that you had never found the file. Would the network have told you? People are irregular, machines are not. Collect the times for each pair, work out the pauses, and see whether they are all the same.
? `csv.DictReader` reads the rows. A dictionary keeps a list of times for each pair: `times.setdefault(pair, []).append(...)`.
? The pauses: `[(b - a).total_seconds() for a, b in zip(when, when[1:])]`. Then compare `max(gaps) - min(gaps)` with 10.
? `if len(when) >= 5 and max(gaps) - min(gaps) <= 10: print(source, target, round(sum(gaps) / len(gaps)))`. Sort the pairs with `sorted(times.items())`.
! cat > rhythm.py << 'EOF'
! import csv
! import sys
! from datetime import datetime
! 
! times = {}
! with open(sys.argv[1], newline="") as f:
!     for row in csv.DictReader(f):
!         pair = row["source"], row["target"]
!         times.setdefault(pair, []).append(datetime.fromisoformat(row["time"]))
! 
! for (source, target), when in sorted(times.items()):
!     gaps = [(b - a).total_seconds() for a, b in zip(when, when[1:])]
!     if len(when) >= 5 and max(gaps) - min(gaps) <= 10:
!         print(source, target, round(sum(gaps) / len(gaps)))
! EOF
! python3 rhythm.py case/flows.csv
~ if pyerrLike(/max\(\) iterable argument is empty|max\(\) arg is an empty sequence/): With one connection there is no pause. Ask for the number of connections first: `len(when) >= 5 and ...`.
~ if failed(rhythm, regular and irregular) && !failed(rhythm, the evidence): Three connections are too few, and 10.0.0.2 has no rhythm. Check both conditions.
~ if failed(rhythm, over midnight): Use the whole time with its date: `datetime.fromisoformat(row["time"])`.
~ if failed(rhythm, the evidence) && pyoutLike(/600/): The seconds should be a whole number, `round(...)`, and the pairs sorted.
## bytes > The rhythm of a machine
Most of the connections have about 300 bytes: "I am here, any orders?" Around five in the morning, three are much bigger. The sum says how much left the house, and this number decides whom you have to inform.
? Add the column `bytes` of all rows with this target.
? `sum(int(row["bytes"]) for row in csv.DictReader(open("case/flows.csv")) if row["target"] == "203.0.113.77")`.
? Altogether **117169847** bytes, about 117 million.
~ ans 117158520: These are only the three big ones. The small ones count too.
# Hand it over
## iocs > Hand it over
Prism needs values that she can paste into the firewall and search for on other servers. A program will read them, so write JSON, with Python or in the editor. An **IOC** without a mistake is worth more than three pages of text.
? Three keys: `addresses` is a list with two texts, `account` is a text, `sha256` is the hash from the manifest.
? The hash of `updater.py` begins with bed62a8e. `json.dump(data, f, indent=2)` writes it all correctly.
? Write `case/iocs.json` with 198.51.100.23 and 203.0.113.77, marble and the hash. Then `python3 -m json.tool case/iocs.json`.
! cat > iocs.py << 'EOF'
! import hashlib
! import json
! from pathlib import Path
! 
! data = {
!     "addresses": ["198.51.100.23", "203.0.113.77"],
!     "account": "marble",
!     "sha256": hashlib.sha256(Path("case/updater.py").read_bytes()).hexdigest(),
! }
! Path("case/iocs.json").write_text(json.dumps(data, indent=2) + "\n")
! EOF
! python3 iocs.py
! python3 -m json.tool case/iocs.json
~ if has(/home/learner/case/iocs.json, /203\.0\.113\.45/): 203.0.113.45 never got in. Two addresses belong here: where he came from, and where the data went.
~ if exists(/home/learner/case/iocs.json) && !has(/home/learner/case/iocs.json, /bed62a8e4ade74202a9d85c5abf35922aade85e4332afd7529dabcb8183974d8/): The hash of `updater.py` is missing or not complete. It stands in `case/manifest.txt`.
~ if exists(/home/learner/case/iocs.json) && !tried(/json\.tool/): The file is there. Check it: `python3 -m json.tool case/iocs.json`.
## rep > Hand it over
Open the report from the menu Applications. Every answer stands in the evidence or in the output of your tools. Separate what you know from what you suppose: his account was used, but nobody says that Marble did it.
? Your tools give you address, account, time, server and bytes.
? If a field is wrong, the report tells you where to look.
? Intruder 198.51.100.23 as marble at 02:16:40, upload at 02:19:05, server 203.0.113.77, customers.db, 117 million bytes. Then take web01 off the network and inform the others.
~ if app(report): Fill in every field, then press the button at the end. Wrong fields get a hint.
