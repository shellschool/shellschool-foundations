# Files and paths

Logs, lists and settings live in files. Read them line by line, write results that stay, walk through whole folders, and close the hole that lets a visitor read files he should not see.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/06-files-and-paths) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read

### 1. How many lines does `logs/auth.log` have? Let Python count them

`open()` gives you a file object, and `readlines()` makes a list of its lines. For small files that is the quickest way. For big ones you use a loop, which keeps only one line in memory.

- Start `python3`. The file name is text, so it stands in quotes.
- `open("logs/auth.log").readlines()` is a list. You know the function that counts.

**Answer:** `13`

### 2. At the prompt: `f = open("ship.conf")`, then `len(f.read())`, and then the same once more. What is the second number?

A file object is like a finger in a book: it stays where you stopped. After reading everything it stands at the end. This surprises people who read a file once to count and a second time to search.

- Type the lines one after the other. The first number is the size of the file.
- What is left to read after you have read everything?

**Answer:** `0`

### 3. Write `head.py FILE`: it prints the first 5 lines of a file, each with its number, like `1: Nov 18 ...`

Now a tool that takes the file name from the command line, as real tools do. `enumerate()` gives you the number together with each line. Do not read the whole file for five lines: leave the loop.

```
cat > head.py << 'EOF'
import sys

with open(sys.argv[1]) as f:
    for number, line in enumerate(f, start=1):
        if number > 5:
            break
        print(f"{number}: {line.rstrip()}")
EOF
python3 head.py logs/auth.log
```

## Write

### 4. Write `failed.py FILE`: it copies all lines with `Failed` into a new file `failed.txt`, and prints how many there were

Taking out the interesting lines makes a small file that you can send to a colleague. You can open both files in one `with` line. Mode `"w"` begins a new file every time, so a second run does not double everything.

```
cat > failed.py << 'EOF'
import sys

count = 0
with open(sys.argv[1]) as source, open("failed.txt", "w") as result:
    for line in source:
        if "Failed" in line:
            result.write(line)
            count += 1
print(count, "lines")
EOF
python3 failed.py logs/auth.log
cat failed.txt
```

### 5. Write `journal.py TEXT`: it adds the text as a new line at the end of `journal.txt`

A journal of what you did, and when, is worth gold after an incident. New entries go to the end, and the old ones must never disappear. That is what mode `"a"` is for, from the word append.

```
cat > journal.py << 'EOF'
import sys

with open("journal.txt", "a") as f:
    f.write(sys.argv[1] + "\n")
EOF
python3 journal.py "replaced the disk in backup01"
cat journal.txt
```

### 6. Write `conf.py FILE KEY`: it prints the value of one setting. `python3 conf.py ship.conf port` prints 8873

Most Linux programs keep their settings in small text files. You will read such files to check whether a server is set up safely. The trick is to be generous with spaces and strict with everything else.

```
cat > conf.py << 'EOF'
import sys
from pathlib import Path

wanted = sys.argv[2]
for line in Path(sys.argv[1]).read_text().splitlines():
    line = line.strip()
    if not line or line.startswith("#"):
        continue
    key, value = line.split("=", 1)
    if key.strip() == wanted:
        print(value.strip())
EOF
python3 conf.py ship.conf port
```

## When files are difficult

### 7. `show.py` ends with a traceback when the file does not exist. Let it say `no such file: NAME` and end with an error code

A traceback is for the person who wrote the program. The person who uses it needs one clear sentence. And the shell needs an exit code that is not 0, so that a script can notice that something went wrong.

```
python3 show.py nowhere.txt
cat > show.py << 'EOF'
# Prints a file. Usage: python3 show.py FILE
import sys
from pathlib import Path

path = Path(sys.argv[1])
if not path.exists():
    sys.exit(f"no such file: {path}")
print(path.read_text(), end="")
EOF
python3 show.py nowhere.txt
```

### 8. `logs/crew.txt` is an old file, and Python cannot read it as UTF-8. Read it at the prompt with the right encoding. Who works on crane 1?

In 1998 nobody at the harbour had heard of UTF-8. The error names the byte that does not fit: `0xeb`. In the encoding latin-1 this byte is a letter. `open()` takes the encoding as a named argument.

- Try `open("logs/crew.txt").read()` first and read the last line of the error.
- Add an argument: `encoding=` with the name of the old Western European encoding.

**Answer:** `Zoë Barker`

### 9. Write `biggest.py FOLDER`: it prints the name and the size of the biggest file in this folder and all folders below

A full disk is a common reason why servers stop, and the first question is always: which file is it? `rglob()` walks through a folder and everything below. This is `find`, in one line of Python.

```
cat > biggest.py << 'EOF'
import sys
from pathlib import Path

files = [p for p in Path(sys.argv[1]).rglob("*") if p.is_file()]
top = max(files, key=lambda p: p.stat().st_size)
print(top.name, top.stat().st_size)
EOF
python3 biggest.py archive
```

### 10. Write `lower.py FOLDER`: it renames all files that end in `.LOG` to `.log`, also in the folders below. Then run it on `archive`

On Linux, `crane.LOG` and `crane.log` are two names, and a search for `*.log` misses the first one. So a rule for names is more than tidiness. Before you rename for real, let the program print what it would do.

```
cat > lower.py << 'EOF'
import sys
from pathlib import Path

for path in Path(sys.argv[1]).rglob("*.LOG"):
    path.rename(path.with_suffix(".log"))
EOF
python3 lower.py archive
ls -R archive
```

## The way out of the folder

### 11. `serve.py` should only give out files from the folder `public`. Get `private/salaries.txt` out of it

Look at `serve.py` as an attacker would: a name comes from outside and is glued to a folder. What if the name is not only a name? This hole is called **path traversal**. Try it on this program, which is yours, and never on a website of somebody else.

```
python3 serve.py menu.txt
python3 serve.py ../private/salaries.txt
```

### 12. Close the hole in `serve.py`: files in `public` still work, everything else ends with an error code

Do not try to clean the name. Work out where the path really leads, and then ask one question: is this place inside of the folder? `resolve()` removes every `..` and follows links, and `is_relative_to()` answers.

```
cat > serve.py << 'EOF'
# Gives visitors a file from the folder public. Usage: python3 serve.py NAME
import sys
from pathlib import Path

public = Path("/home/learner/public").resolve()
path = (public / sys.argv[1]).resolve()
if not path.is_relative_to(public):
    sys.exit("not allowed")
print(path.read_text(), end="")
EOF
python3 serve.py menu.txt
python3 serve.py ../private/salaries.txt
```
