# Case file: the night visitor

Something on the web server calls a stranger every ten minutes. You have four files of evidence and Python. Find out who came in, how, what he left behind and what he took, with tools that work in the next case too.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/16-case-night-visitor) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who came in?

### 1. Read `ticket-2318.txt`. Then check the evidence in `case` against `manifest.txt`

Read the ticket to the end: it says what you must find out, and what you must not do. Then compare the hashes. If somebody asks in half a year whether the files are real, you will have an answer.

```
cat ticket-2318.txt
cd ~/case
sha256sum -c manifest.txt
cd ~
```

### 2. How many failed passwords are in `case/auth.log`?

First get a feeling for the size. If there were ten thousand, you would think about speed. There are few, so one look at the file is a good idea too: `less case/auth.log`. Who comes how often?

- Every wrong password writes one line with `Failed password`.
- In Python: `open("case/auth.log").read().count("Failed password")`. `grep -c` does it too.

**Answer:** `23`

### 3. Write `intruder.py LOG [-t N]`: it prints time, address and account of every login that came after at least N failures from the same address. N is 5 without the option

Failures are noise, a success after failures is news. Go through the log in its order, keep a counter for each address, and look at it when a login works. This tool is good for every server that you will ever look after.

```
cat > intruder.py << 'EOF'
"""Find logins that worked after many failures from the same address."""
import argparse
import re
import sys
from collections import Counter

LINE = re.compile(r"(\d\d:\d\d:\d\d) .*(Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+)")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("log", help="the auth log")
    parser.add_argument("-t", "--threshold", type=int, default=5, help="failures before the login (default: %(default)s)")
    args = parser.parse_args()

    failures = Counter()
    found = 0
    with open(args.log) as f:
        for line in f:
            hit = LINE.search(line)
            if not hit:
                continue
            time, result, user, address = hit.groups()
            if result == "Failed":
                failures[address] += 1
            elif failures[address] >= args.threshold:
                print(time, address, user)
                found += 1
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
EOF
python3 intruder.py case/auth.log
```

## What did he do?

### 4. Write `visits.py FILE ADDRESS`: it prints what an address did on the website, like `02:18:02 GET /admin 200`

You have an address. Now follow it into the next log. Everything he did on the website stands there, with the second. Compare the value of `ip` and not a piece of the line, or you accuse the neighbour.

```
cat > visits.py << 'EOF'
import json
import sys

with open(sys.argv[1]) as f:
    for line in f:
        entry = json.loads(line)
        if entry["ip"] == sys.argv[2]:
            print(entry["time"][11:19], entry["method"], entry["path"], entry["status"])
EOF
python3 visits.py case/web.jsonl 198.51.100.23
```

### 5. At what time did the intruder send a file to the website?

Reading leaves no trace on a server, but sending does. One of his five requests has another method and the status 201, "created". Seconds later he checks whether his file is there. That is a careful person.

- Run `visits.py` for his address, and look at the method.
- `POST` sends something. There is only one.

**Answer:** `02:19:05`

## What did he leave?

### 6. `updater.py` hides its setting in `BLOB`: Base64, and below it XOR with `KEY`. Write `unhide.py FILE`: it reads both from the file and prints the setting, without running the file

Do not run it and do not import it. It is a text, and you can read. The setting has two layers, and you take them off in the other direction: first Base64, then XOR. Take key and blob from the file, so that your tool can read the next one, too.

```
cat > unhide.py << 'EOF'
import base64
import re
import sys

with open(sys.argv[1]) as f:
    text = f.read()

key = int(re.search(r"^KEY = (\w+)", text, re.MULTILINE)[1], 0)
blob = re.search(r'^BLOB = "([^"]+)"', text, re.MULTILINE)[1]
data = bytes(byte ^ key for byte in base64.b64decode(blob))
print(data.decode())
EOF
python3 unhide.py case/updater.py
```

### 7. To which address does `updater.py` want to connect?

Now you have a second address, and you know what the program was after. Do not connect to it, not even to look. The owner would notice, and you have no permission. Look for it in your own data instead.

- Run your tool on `case/updater.py`.
- The output is JSON. Which value belongs to the key `server`?

**Answer:** `203.0.113.77`

### 8. Write `rhythm.py FILE`: it finds pairs of source and target that connect like a clock, and prints both and the seconds between two connections, sorted

Now imagine that you had never found the file. Would the network have told you? People are irregular, machines are not. Collect the times for each pair, work out the pauses, and see whether they are all the same.

```
cat > rhythm.py << 'EOF'
import csv
import sys
from datetime import datetime

times = {}
with open(sys.argv[1], newline="") as f:
    for row in csv.DictReader(f):
        pair = row["source"], row["target"]
        times.setdefault(pair, []).append(datetime.fromisoformat(row["time"]))

for (source, target), when in sorted(times.items()):
    gaps = [(b - a).total_seconds() for a, b in zip(when, when[1:])]
    if len(when) >= 5 and max(gaps) - min(gaps) <= 10:
        print(source, target, round(sum(gaps) / len(gaps)))
EOF
python3 rhythm.py case/flows.csv
```

### 9. How many bytes went to the hidden server altogether?

Most of the connections have about 300 bytes: "I am here, any orders?" Around five in the morning, three are much bigger. The sum says how much left the house, and this number decides whom you have to inform.

- Add the column `bytes` of all rows with this target.
- `sum(int(row["bytes"]) for row in csv.DictReader(open("case/flows.csv")) if row["target"] == "203.0.113.77")`.

**Answer:** `117169847`

## Hand it over

### 10. Write `case/iocs.json` for Paige, with the keys `addresses` (a list of both hostile addresses), `account`, and `sha256` of `updater.py`. Check it with `python3 -m json.tool`

Paige needs values that she can paste into the firewall and search for on other servers. A program will read them, so write JSON, with Python or in the editor. An **IOC** without a mistake is worth more than three pages of text.

```
cat > iocs.py << 'EOF'
import hashlib
import json
from pathlib import Path

data = {
    "addresses": ["198.51.100.23", "203.0.113.77"],
    "account": "martin",
    "sha256": hashlib.sha256(Path("case/updater.py").read_bytes()).hexdigest(),
}
Path("case/iocs.json").write_text(json.dumps(data, indent=2) + "\n")
EOF
python3 iocs.py
python3 -m json.tool case/iocs.json
```

### 11. Submit the incident report

Open the report from the menu Applications. Every answer stands in the evidence or in the output of your tools. Separate what you know from what you suppose: his account was used, but nobody says that Martin did it.

- Intruder 198.51.100.23 as martin at 02:16:40, upload at 02:19:05, server 203.0.113.77, customers.db, 117 million bytes.
- Then take web01 off the network and inform the others.
