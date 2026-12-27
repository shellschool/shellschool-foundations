# Command-line tools

Turn a script into a tool that others like to use. Options with help, pipes, exit codes, JSON for other programs, and commands of its own, without the hole that lets a guest run anything he likes.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/14-command-line-tools) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## One tool, step by step

### 1. Ask `tides.py` for its help. How many days does it show when you do not say it?

A good tool explains itself. Before you write one, look at one as a user. `tides.py` knows `-h`, although its author has not written a line for that. The text comes from the descriptions of the options.

- The option is the same as for most Linux commands.
- `python3 tides.py -h`.

**Answer:** `3`

### 2. Start your own tool, `hunt.py`. Step 1: with `argparse` it takes a `file` and prints how many lines have `Failed password`

You start small, and the tool grows with every task. **argparse** needs three steps: make a parser, tell it what you expect, let it read. Whoever forgets the file gets a friendly message and code 2, for free.

```
cat > hunt.py << 'EOF'
import argparse
import re


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("file")
    args = parser.parse_args()

    count = 0
    with open(args.file) as f:
        for line in f:
            if re.search("Failed password", line):
                count += 1
    print(count)


if __name__ == "__main__":
    main()
EOF
python3 hunt.py logs/auth.log
python3 hunt.py
```

### 3. Step 2: `hunt.py` prints address and number of failures, the highest first, but only from `-t N` or `--threshold N` failures on. Without it, N is 5

Everybody mistypes a password sometimes. Many failures from one address are an attack. How many are many? The user should decide, and a default helps those who do not know. `type=int` refuses words before your code even starts.

```
cat > hunt.py << 'EOF'
#!/usr/bin/env python3
import argparse
import re
from collections import Counter


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("file")
    parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N")
    args = parser.parse_args()

    with open(args.file) as f:
        lines = f.readlines()

    counts = Counter()
    for line in lines:
        hit = re.search(r"Failed password for .* from (\S+)", line)
        if hit:
            counts[hit[1]] += 1
    found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
    for ip, n in found:
        print(ip, n)


if __name__ == "__main__":
    main()
EOF
python3 hunt.py logs/auth.log
python3 hunt.py -t 2 logs/auth.log
```

### 4. Step 3: give the tool a description, and both arguments a help text

In half a year, you will be the colleague who does not know what `-t` means. The help stands right next to the option in your code, so it is hard to forget when you change something. Then type `-h` and read it with fresh eyes.

```
cat > hunt.py << 'EOF'
#!/usr/bin/env python3
"""Find addresses that fail to log in again and again."""
import argparse
import re
from collections import Counter


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", help="the auth log to read")
    parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N",
                        help="report from N failures on (default: %(default)s)")
    args = parser.parse_args()

    with open(args.file) as f:
        lines = f.readlines()

    counts = Counter()
    for line in lines:
        hit = re.search(r"Failed password for .* from (\S+)", line)
        if hit:
            counts[hit[1]] += 1
    found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
    for ip, n in found:
        print(ip, n)


if __name__ == "__main__":
    main()
EOF
python3 hunt.py -h
```

### 5. Step 4: without a file, or with `-`, it reads from the pipe

Now the tool can stand in the middle of a pipe: after `zcat`, `grep` or `ssh server cat ...`. People use it in ways that you never thought of. This is the idea behind all Linux commands.

```
cat > hunt.py << 'EOF'
#!/usr/bin/env python3
"""Find addresses that fail to log in again and again."""
import argparse
import re
import sys
from collections import Counter


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", nargs="?", default="-", help="the auth log to read, or - for standard input")
    parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N",
                        help="report from N failures on (default: %(default)s)")
    args = parser.parse_args()

    if args.file == "-":
        lines = sys.stdin.readlines()
    else:
        with open(args.file) as f:
            lines = f.readlines()

    counts = Counter()
    for line in lines:
        hit = re.search(r"Failed password for .* from (\S+)", line)
        if hit:
            counts[hit[1]] += 1
    found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
    for ip, n in found:
        print(ip, n)


if __name__ == "__main__":
    main()
EOF
grep files01 logs/auth.log | python3 hunt.py
```

### 6. Step 5: exit code 1 when it found something, 0 when not, and 2 when the file cannot be read

Every night a script calls your tool. It does not read, it only looks at the **exit code**. A traceback ends with 1, and that would look like "attack found". So trouble needs a code of its own.

```
cat > hunt.py << 'EOF'
#!/usr/bin/env python3
"""Find addresses that fail to log in again and again."""
import argparse
import re
import sys
from collections import Counter


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", nargs="?", default="-", help="the auth log to read, or - for standard input")
    parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N",
                        help="report from N failures on (default: %(default)s)")
    args = parser.parse_args()

    try:
        if args.file == "-":
            lines = sys.stdin.readlines()
        else:
            with open(args.file) as f:
                lines = f.readlines()
    except OSError as error:
        print(f"{args.file}: {error.strerror}", file=sys.stderr)
        return 2

    counts = Counter()
    for line in lines:
        hit = re.search(r"Failed password for .* from (\S+)", line)
        if hit:
            counts[hit[1]] += 1
    found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
    for ip, n in found:
        print(ip, n)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
EOF
python3 hunt.py logs/auth.log; echo $?
python3 hunt.py nowhere.log; echo $?
```

### 7. Step 6: `--json` prints a list of objects with `address` and `failures`. `-v` says on the error output how many lines it read

Text is for people, JSON for programs. Both should come from the same tool. And messages about the work go to the error output, so that `hunt --json -v` still gives clean JSON to the next program.

```
cat > hunt.py << 'EOF'
#!/usr/bin/env python3
"""Find addresses that fail to log in again and again."""
import argparse
import json
import re
import sys
from collections import Counter


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", nargs="?", default="-", help="the auth log to read, or - for standard input")
    parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N",
                        help="report from N failures on (default: %(default)s)")
    parser.add_argument("--json", action="store_true", help="print JSON for other programs")
    parser.add_argument("-v", "--verbose", action="store_true", help="say what happens")
    args = parser.parse_args()

    try:
        if args.file == "-":
            lines = sys.stdin.readlines()
        else:
            with open(args.file) as f:
                lines = f.readlines()
    except OSError as error:
        print(f"{args.file}: {error.strerror}", file=sys.stderr)
        return 2
    if args.verbose:
        print(f"read {len(lines)} lines", file=sys.stderr)

    counts = Counter()
    for line in lines:
        hit = re.search(r"Failed password for .* from (\S+)", line)
        if hit:
            counts[hit[1]] += 1
    found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
    if args.json:
        print(json.dumps([{"address": ip, "failures": n} for ip, n in found]))
    else:
        for ip, n in found:
            print(ip, n)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main())
EOF
python3 hunt.py --json -v logs/auth.log
```

### 8. Make it a command: put it into the folder `~/bin` as `hunt`, make it executable, add the folder to `PATH`, and run `hunt logs/auth.log`

Now nobody sees any more that it is a Python program. This is how your collection of tools begins, and you will take it with you from job to job. The folder `~/bin` is an old custom for such things.

```
mkdir -p ~/bin
cp hunt.py ~/bin/hunt
chmod +x ~/bin/hunt
export PATH="$HOME/bin:$PATH"
hunt logs/auth.log
```

## Bigger and safer

### 9. Write `hosts.py` with two commands: `add NAME ADDRESS` stores a computer in `hosts.json`, and `list` prints them all, sorted by name

`git add`, `apt install`, `systemctl status`: one tool, many commands. Each one has its own arguments and its own help. With `required=True`, a call without any command is wrong use, and gets code 2.

```
cat > hosts.py << 'EOF'
import argparse
import json
from pathlib import Path

STORE = Path("hosts.json")


def load():
    return json.loads(STORE.read_text()) if STORE.exists() else {}


def main():
    parser = argparse.ArgumentParser(description="Keep a small list of computers.")
    commands = parser.add_subparsers(dest="command", required=True)
    add = commands.add_parser("add", help="add a computer")
    add.add_argument("name")
    add.add_argument("address")
    commands.add_parser("list", help="show all computers")
    args = parser.parse_args()

    hosts = load()
    if args.command == "add":
        hosts[args.name] = args.address
        STORE.write_text(json.dumps(hosts, indent=2))
    else:
        for name in sorted(hosts):
            print(name, hosts[name])


if __name__ == "__main__":
    main()
EOF
python3 hosts.py add web01 10.20.4.20
python3 hosts.py add api 10.20.4.25
python3 hosts.py list
```

### 10. `look.py` gives a word to `grep`. Find a word that makes it run the command `id` as well

`look.py` glues your word into a line and gives it to a shell. The shell does not know which part came from you. What does `;` mean for a shell? This hole is **command injection**. In a web form, the whole server would belong to the guest.

```
python3 look.py martin
python3 look.py 'root logs/auth.log; id #'
```

### 11. Close the hole in `look.py`. It should still find words

Do not search for evil signs in the input. Take the shell away. With a list, the program gets your word as one argument, and a `;` is only a character. `-e` tells grep that the next thing is a pattern, even when it begins with a dash.

```
cat > look.py << 'EOF'
# Shows log lines with a word. Usage: python3 look.py WORD
import subprocess
import sys

result = subprocess.run(["grep", "-e", sys.argv[1], "logs/auth.log"])
sys.exit(result.returncode)
EOF
python3 look.py 'root logs/auth.log; id #'
python3 look.py martin
```

### 12. Which exit code does `python3 hunt.py --colour logs/auth.log` have? This option does not exist

A tool that ignores unknown options is dangerous: `--dry-rum` with a typing mistake would really delete. `argparse` refuses politely. The shell shows the code of the last command with `echo $?`.

- Type the command, and then `echo $?`.
- The message begins with `usage:` and ends with `unrecognized arguments`.

**Answer:** `2`
