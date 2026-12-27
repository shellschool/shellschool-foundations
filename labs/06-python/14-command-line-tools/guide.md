# One tool, step by step
## tides > Help is part of the tool
A good tool explains itself. Before you write one, look at one as a user. `tides.py` knows `-h`, although its author has not written a line for that. The text comes from the descriptions of the options.
? The option is the same as for most Linux commands.
? `python3 tides.py -h`, or with `--help`.
? Next to `--days` stands "default: 3", so it is **3**.
~ ans 6: These are the lines: two tides for each day. How many days?
## file > argparse
You start small, and the tool grows with every task. **argparse** needs three steps: make a parser, tell it what you expect, let it read. Whoever forgets the file gets a friendly message and code 2, for free.
? `parser = argparse.ArgumentParser()`, `parser.add_argument("file")`, `args = parser.parse_args()`.
? Then `args.file` is the name. Open it and count the lines that have `Failed password`.
? Put it all into `def main():` and end the file with `if __name__ == "__main__":` and `main()`.
! cat > hunt.py << 'EOF'
! import argparse
! import re
! 
! 
! def main():
!     parser = argparse.ArgumentParser()
!     parser.add_argument("file")
!     args = parser.parse_args()
! 
!     count = 0
!     with open(args.file) as f:
!         for line in f:
!             if re.search("Failed password", line):
!                 count += 1
!     print(count)
! 
! 
! if __name__ == "__main__":
!     main()
! EOF
! python3 hunt.py logs/auth.log
! python3 hunt.py
~ if failed(file, without a file) && pyLike(hunt.py, /sys\.argv/): Let `argparse` read the command line, not `sys.argv`. It writes the usage by itself.
~ if pyerrLike(/'Namespace' object has no attribute/) && failed(file): The attribute has the name from `add_argument`: `"file"` gives `args.file`.
## threshold > argparse
Everybody mistypes a password sometimes. Many failures from one address are an attack. How many are many? The user should decide, and a default helps those who do not know. `type=int` refuses words before your code even starts.
? Count for each address with `Counter`. The address is a group: `from (\S+)`.
? `parser.add_argument("-t", "--threshold", type=int, default=5)`. The value is `args.threshold`.
? `for ip, n in counts.most_common():`, and print only `if n >= args.threshold`.
! cat > hunt.py << 'EOF'
! #!/usr/bin/env python3
! import argparse
! import re
! from collections import Counter
! 
! 
! def main():
!     parser = argparse.ArgumentParser()
!     parser.add_argument("file")
!     parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N")
!     args = parser.parse_args()
! 
!     with open(args.file) as f:
!         lines = f.readlines()
! 
!     counts = Counter()
!     for line in lines:
!         hit = re.search(r"Failed password for .* from (\S+)", line)
!         if hit:
!             counts[hit[1]] += 1
!     found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
!     for ip, n in found:
!         print(ip, n)
! 
! 
! if __name__ == "__main__":
!     main()
! EOF
! python3 hunt.py logs/auth.log
! python3 hunt.py -t 2 logs/auth.log
~ if pyerrLike(/not supported between instances of 'int' and 'str'/) && failed(threshold): The threshold is text. Add `type=int`.
~ if failed(threshold, five by default) && pyLike(hunt.py, /n > args/): From 5 on means that 5 counts too: `>=`.
~ if failed(threshold, five by default): One line for each address: the address, a space, the number. No other lines.
## help > Help is part of the tool
In half a year, you will be the colleague who does not know what `-t` means. The help stands right next to the option in your code, so it is hard to forget when you change something. Then type `-h` and read it with fresh eyes.
? The parser takes `description="..."`, and each `add_argument` takes `help="..."`.
? `%(default)s` in a help text shows the default value.
? For example `help="report from N failures on (default: %(default)s)"`. Do not forget the text for `file`.
! cat > hunt.py << 'EOF'
! #!/usr/bin/env python3
! """Find addresses that fail to log in again and again."""
! import argparse
! import re
! from collections import Counter
! 
! 
! def main():
!     parser = argparse.ArgumentParser(description=__doc__)
!     parser.add_argument("file", help="the auth log to read")
!     parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N",
!                         help="report from N failures on (default: %(default)s)")
!     args = parser.parse_args()
! 
!     with open(args.file) as f:
!         lines = f.readlines()
! 
!     counts = Counter()
!     for line in lines:
!         hit = re.search(r"Failed password for .* from (\S+)", line)
!         if hit:
!             counts[hit[1]] += 1
!     found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
!     for ip, n in found:
!         print(ip, n)
! 
! 
! if __name__ == "__main__":
!     main()
! EOF
! python3 hunt.py -h
~ if failed(help, a sentence about the tool) && !failed(help, a text for the file): The sentence at the top is missing: `argparse.ArgumentParser(description="...")`.
~ if pyerrLike(/incomplete format|unsupported format character|not enough arguments for format/) && failed(help): A percent sign has a meaning in help texts. Write `%%` for a real one.
## stdin > Pipes
Now the tool can stand in the middle of a pipe: after `zcat`, `grep` or `ssh server cat ...`. People use it in ways that you never thought of. This is the idea behind all Linux commands.
? The file may be missing now: `nargs="?"`. What should stand in its place?
? `default="-"`. When `args.file` is `"-"`, read from `sys.stdin`.
? `if args.file == "-": lines = sys.stdin.readlines()`, in two lines, and otherwise open the file as before.
! cat > hunt.py << 'EOF'
! #!/usr/bin/env python3
! """Find addresses that fail to log in again and again."""
! import argparse
! import re
! import sys
! from collections import Counter
! 
! 
! def main():
!     parser = argparse.ArgumentParser(description=__doc__)
!     parser.add_argument("file", nargs="?", default="-", help="the auth log to read, or - for standard input")
!     parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N",
!                         help="report from N failures on (default: %(default)s)")
!     args = parser.parse_args()
! 
!     if args.file == "-":
!         lines = sys.stdin.readlines()
!     else:
!         with open(args.file) as f:
!             lines = f.readlines()
! 
!     counts = Counter()
!     for line in lines:
!         hit = re.search(r"Failed password for .* from (\S+)", line)
!         if hit:
!             counts[hit[1]] += 1
!     found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
!     for ip, n in found:
!         print(ip, n)
! 
! 
! if __name__ == "__main__":
!     main()
! EOF
! grep files01 logs/auth.log | python3 hunt.py
~ if failed(stdin, with a single dash) && !failed(stdin, without a file): A `-` is a name for standard input, and not a file called `-`.
~ if failed(stdin, a file still works): The pipe works. But with a file name, the tool must read this file.
## codes > Two outputs and a code
Every night a script calls your tool. It does not read, it only looks at the **exit code**. A traceback ends with 1, and that would look like "attack found". So trouble needs a code of its own.
? Let `main()` return a number, and write `sys.exit(main())` at the end.
? `return 1 if found else 0` at the end of `main()`. For a file that cannot be read: `except OSError as error:`.
? In the `except`: `print(f"{args.file}: {error.strerror}", file=sys.stderr)` and `return 2`.
! cat > hunt.py << 'EOF'
! #!/usr/bin/env python3
! """Find addresses that fail to log in again and again."""
! import argparse
! import re
! import sys
! from collections import Counter
! 
! 
! def main():
!     parser = argparse.ArgumentParser(description=__doc__)
!     parser.add_argument("file", nargs="?", default="-", help="the auth log to read, or - for standard input")
!     parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N",
!                         help="report from N failures on (default: %(default)s)")
!     args = parser.parse_args()
! 
!     try:
!         if args.file == "-":
!             lines = sys.stdin.readlines()
!         else:
!             with open(args.file) as f:
!                 lines = f.readlines()
!     except OSError as error:
!         print(f"{args.file}: {error.strerror}", file=sys.stderr)
!         return 2
! 
!     counts = Counter()
!     for line in lines:
!         hit = re.search(r"Failed password for .* from (\S+)", line)
!         if hit:
!             counts[hit[1]] += 1
!     found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
!     for ip, n in found:
!         print(ip, n)
!     return 1 if found else 0
! 
! 
! if __name__ == "__main__":
!     sys.exit(main())
! EOF
! python3 hunt.py logs/auth.log; echo $?
! python3 hunt.py nowhere.log; echo $?
~ if failed(codes, something found) && pyLike(hunt.py, /return 1/) && !pyLike(hunt.py, /exit\(main\(\)\)/): `main()` returns the number, but nobody hands it over. The last line must be `sys.exit(main())`.
~ if failed(codes, a missing file) && !failed(codes, something found): The missing file must give one sentence on the error output and the code 2. Catch `OSError`.
## json > Two outputs and a code
Text is for people, JSON for programs. Both should come from the same tool. And messages about the work go to the error output, so that `hunt --json -v` still gives clean JSON to the next program.
? Two switches with `action="store_true"`.
? `json.dumps([{"address": ip, "failures": n} for ip, n in found])` makes the text. Print it even when the list is empty.
? `if args.verbose: print(f"read {len(lines)} lines", file=sys.stderr)`, in two lines.
! cat > hunt.py << 'EOF'
! #!/usr/bin/env python3
! """Find addresses that fail to log in again and again."""
! import argparse
! import json
! import re
! import sys
! from collections import Counter
! 
! 
! def main():
!     parser = argparse.ArgumentParser(description=__doc__)
!     parser.add_argument("file", nargs="?", default="-", help="the auth log to read, or - for standard input")
!     parser.add_argument("-t", "--threshold", type=int, default=5, metavar="N",
!                         help="report from N failures on (default: %(default)s)")
!     parser.add_argument("--json", action="store_true", help="print JSON for other programs")
!     parser.add_argument("-v", "--verbose", action="store_true", help="say what happens")
!     args = parser.parse_args()
! 
!     try:
!         if args.file == "-":
!             lines = sys.stdin.readlines()
!         else:
!             with open(args.file) as f:
!                 lines = f.readlines()
!     except OSError as error:
!         print(f"{args.file}: {error.strerror}", file=sys.stderr)
!         return 2
!     if args.verbose:
!         print(f"read {len(lines)} lines", file=sys.stderr)
! 
!     counts = Counter()
!     for line in lines:
!         hit = re.search(r"Failed password for .* from (\S+)", line)
!         if hit:
!             counts[hit[1]] += 1
!     found = [(ip, n) for ip, n in counts.most_common() if n >= args.threshold]
!     if args.json:
!         print(json.dumps([{"address": ip, "failures": n} for ip, n in found]))
!     else:
!         for ip, n in found:
!             print(ip, n)
!     return 1 if found else 0
! 
! 
! if __name__ == "__main__":
!     sys.exit(main())
! EOF
! python3 hunt.py --json -v logs/auth.log
~ if failed(json, messages do not disturb) && !failed(json, JSON): The message stands in the middle of the data. Send it to `file=sys.stderr`.
~ if failed(json, JSON when nothing is found) && !failed(json, JSON): Without findings, `--json` must print `[]`, not nothing.
~ if failed(json, JSON) && pyLike(hunt.py, /print\(found\)|str\(found\)/): That is Python, not JSON. Use `json.dumps(...)`.
## bin > A command of your own
Now nobody sees any more that it is a Python program. This is how your collection of tools begins, and you will take it with you from job to job. The folder `~/bin` is an old custom for such things.
? Copy the file: `mkdir -p ~/bin` and `cp hunt.py ~/bin/hunt`. Does it have the first line with `#!`?
? `chmod +x ~/bin/hunt`, and `export PATH="$HOME/bin:$PATH"`.
? Then `hunt logs/auth.log` works in every folder.
! mkdir -p ~/bin
! cp hunt.py ~/bin/hunt
! chmod +x ~/bin/hunt
! export PATH="$HOME/bin:$PATH"
! hunt logs/auth.log
~ cmd /^hunt/: "Permission denied" means that `chmod +x` is missing. "Command not found" means that `~/bin` is not in PATH. If bash complains about `import`, the first line `#!/usr/bin/env python3` is missing.
~ if exists(/home/learner/bin/hunt) && !pyLike(bin/hunt, /^#!/): The first line has to say who runs it: `#!/usr/bin/env python3`.
# Bigger and safer
## hosts > Commands inside a tool
`git add`, `apt install`, `systemctl status`: one tool, many commands. Each one has its own arguments and its own help. With `required=True`, a call without any command is wrong use, and gets code 2.
? `commands = parser.add_subparsers(dest="command", required=True)`, then `add = commands.add_parser("add")`.
? `add` gets two arguments: name and address. `list` gets none. `args.command` tells you which one was typed.
? Load `hosts.json` when it exists, otherwise start with `{}`. For `add`: `hosts[args.name] = args.address`, then save with `json.dumps`.
! cat > hosts.py << 'EOF'
! import argparse
! import json
! from pathlib import Path
! 
! STORE = Path("hosts.json")
! 
! 
! def load():
!     return json.loads(STORE.read_text()) if STORE.exists() else {}
! 
! 
! def main():
!     parser = argparse.ArgumentParser(description="Keep a small list of computers.")
!     commands = parser.add_subparsers(dest="command", required=True)
!     add = commands.add_parser("add", help="add a computer")
!     add.add_argument("name")
!     add.add_argument("address")
!     commands.add_parser("list", help="show all computers")
!     args = parser.parse_args()
! 
!     hosts = load()
!     if args.command == "add":
!         hosts[args.name] = args.address
!         STORE.write_text(json.dumps(hosts, indent=2))
!     else:
!         for name in sorted(hosts):
!             print(name, hosts[name])
! 
! 
! if __name__ == "__main__":
!     main()
! EOF
! python3 hosts.py add web01 10.20.4.20
! python3 hosts.py add api 10.20.4.25
! python3 hosts.py list
~ if failed(hosts, add without a file): The first time, there is no `hosts.json`. Ask `STORE.exists()` and begin with an empty dictionary.
~ if failed(hosts, no command) && !failed(hosts, list): Without a command it should complain: `add_subparsers(dest="command", required=True)`.
## inject > Start other programs
`look.py` glues your word into a line and gives it to a shell. The shell does not know which part came from you. What does `;` mean for a shell? This hole is **command injection**. In a web form, the whole server would belong to the guest.
? The line becomes `grep WORD logs/auth.log`. Your word may have spaces and special signs, if you put it in quotes.
? After `;` a new command begins. A `#` makes a comment of everything behind it.
? `python3 look.py 'root logs/auth.log; id #'`.
! python3 look.py marcus
! python3 look.py 'root logs/auth.log; id #'
~ cmd /look\.py [^'"]*;/: Without quotes, your own shell takes the `;`. Put the whole word in single quotes.
~ cmd /look\.py ["'][^;|&$`]*["']\s*$/: Grep only searches for this. Which sign ends a command in the shell and starts a new one?
## look > Start other programs
Do not search for evil signs in the input. Take the shell away. With a list, the program gets your word as one argument, and a `;` is only a character. `-e` tells grep that the next thing is a pattern, even when it begins with a dash.
? `subprocess.run` takes a list: the program, then every argument by itself.
? `["grep", "-e", sys.argv[1], "logs/auth.log"]`. Without `shell=True`.
? `result = subprocess.run(["grep", "-e", sys.argv[1], "logs/auth.log"])`, then `sys.exit(result.returncode)`.
! cat > look.py << 'EOF'
! # Shows log lines with a word. Usage: python3 look.py WORD
! import subprocess
! import sys
! 
! result = subprocess.run(["grep", "-e", sys.argv[1], "logs/auth.log"])
! sys.exit(result.returncode)
! EOF
! python3 look.py 'root logs/auth.log; id #'
! python3 look.py marcus
~ if pyLike(look.py, /shell ?= ?True/): `shell=True` brings the shell back, and the hole too. Leave it out and use a list.
~ if pyLike(look.py, /replace\(|in sys\.argv\[1\]/) && failed(look): Filtering signs is a race that you lose: there is also `$( )`, `|` and `&`. Use a list without a shell.
~ if failed(look, two words): A text with a space must stay one argument. Give `subprocess.run` a list, not a text.
## abbrev > argparse
A tool that ignores unknown options is dangerous: `--dry-rum` with a typing mistake would really delete. `argparse` refuses politely. The shell shows the code of the last command with `echo $?`.
? Type the command, and then `echo $?`.
? The message begins with `usage:` and ends with `unrecognized arguments`.
? The code is **2**, as for every wrong use.
~ ans 1: That is the code for findings. Here the tool did not even start to work.
~ ans 0: 0 means success. Type `echo $?` directly after the command.
