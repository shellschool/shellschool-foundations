# Errors and debugging

Programs fail, and good programs fail well. Read long tracebacks, catch only what you expect, look inside a running program with the debugger, and never tell a visitor too much.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/07-errors-and-debugging) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read the message

### 1. Run `python3 cargo.py cargo.txt`. In which function did the error happen?

Three functions call each other here, so the traceback has a block for each. "Most recent call last" means that the last block is the place where it stopped. After `in` you read the name of the function.

- Run `python3 cargo.py cargo.txt`.
- Look at the last line that begins with `File`. What stands behind `in`?

**Answer:** `parse_weight`

### 2. Which text could not become a number? The last line tells you

A good error message shows the value that caused it. So you do not have to look at a thousand lines of data: you know what to search for. Somebody has typed the unit, too.

- It is in the last line, in quotes, after the colon.
- `invalid literal for int()` means: this text is not a whole number.

**Answer:** `12t`

### 3. One bad line should not stop the whole list. Let `cargo.py` print `skipped:` and the line, and go on with the rest

Lists that people type always have some bad lines. Skipping them is right here, but not in silence: a report that leaves something out must say so. Catch only the ValueError, so that a missing file is still an error.

```
python3 cargo.py cargo.txt
cat > cargo.py << 'EOF'
# Adds up the weights of a cargo list. Usage: python3 cargo.py FILE
import sys


def parse_weight(text):
    return int(text)


def parse_line(line):
    number, weight = line.split()
    return parse_weight(weight)


def total(path):
    tons = 0
    with open(path) as f:
        for line in f:
            try:
                tons += parse_line(line)
            except ValueError:
                print("skipped:", line.strip())
    return tons


print("Total:", total(sys.argv[1]))
EOF
python3 cargo.py cargo.txt
```

## Catch the right thing

### 4. `quiet.py` says `unknown server` for every name, `web01` too. Which error does it hide?

`except:` without a name catches everything and tells the same story each time. The program looks healthy and is not. A security tool with such a line reports "no findings" for years. To see the truth, let the error through.

- Run it with `web01`. The server is in the list, so something else goes wrong.
- Name the error that you expect: `except KeyError:`. Everything else is shown then.

**Answer:** `NameError`

### 5. Repair `quiet.py`. It should catch only the error of a server that is not in the list

Two repairs. The name was a typing mistake, and Python itself suggests the right one. And the `except` should name what it is made for, or the next typing mistake will hide in the same way.

```
sed -i 's/SERVER\[/SERVERS[/; s/except:/except KeyError:/' quiet.py
echo web01 | python3 quiet.py
```

### 6. Write `ask.py`: it asks `Port: ` until it gets a port from 1 to 65535, then prints `Using port` and the number

People type words where a number should be. Do not check every letter yourself: try `int()`, and catch the ValueError. Python programmers have a saying for this: it is easier to ask for forgiveness than for permission.

```
cat > ask.py << 'EOF'
while True:
    try:
        port = int(input("Port: "))
    except ValueError:
        print("not a number")
        continue
    if 1 <= port <= 65535:
        break
    print("not a port")
print("Using port", port)
EOF
printf 'ssh\n70000\n22\n' | python3 ask.py
```

### 7. Write `ports.py` with `parse_port(text)`: it returns the port as a number, or raises a `ValueError` when it is not between 1 and 65535

Now you are on the other side: your function finds out that something is wrong and has to tell the caller. It does not print, because it does not know who calls it. It raises an exception and lets the caller decide.

```
cat > ports.py << 'EOF'
def parse_port(text):
    port = int(text)
    if not 1 <= port <= 65535:
        raise ValueError(f"not a port: {port}")
    return port
EOF
python3 ports.py
```

## Look inside

### 8. `times.py` gives no error, but the result is wrong. Stop it in line 8 with the debugger. What is the value of `total` there?

The worst mistakes give no message. The average of 120, 80, 95 and 105 is 100, and the program says 70. A **debugger** stops the program where you want and shows you what it knows at this moment.

- In the editor: open `times.py`, click left of the 8, and start the debugger with F5. In the terminal: `python3 -m pdb times.py`.
- In the terminal, type `b 8` for a breakpoint, then `c` to run until there, then `p total`.

**Answer:** `280`

### 9. Now you know which number is missing. Repair `average()` in `times.py`

400 minus 280 is 120: the first value is missing. Now you do not have to guess any more. A list begins with number 0, and this loop does not. Loops with an index are a nest for such mistakes.

```
cat > times.py << 'EOF'
# Average answer time of the web server, in milliseconds


def average(values):
    total = 0
    for value in values:
        total = total + value
    return total / len(values)


if __name__ == "__main__":
    print("Average:", average([120, 80, 95, 105]))
EOF
python3 times.py
```

### 10. `sync.py` says that a server answered too late. Switch on its debug messages. Which server was it?

The author left good messages in the program, but nobody sees them: the level is set to WARNING, and they are DEBUG. You do not need new `print` lines, only one word in the line with `basicConfig`.

- Run it, then look at line 5. Which messages does it let through?
- Change the level to `logging.DEBUG` and run it again.

**Answer:** `files01`

### 11. Run `python3 gate.py db01`. A visitor learns far too much. Show him only `The database is not available`, and write the details into `gate.log`

One line of output gives away a host, an account and a password. Visitors need one sentence. You need the details, in a file that only you can read. And the password belongs in neither of them.

```
python3 gate.py db01
cat > gate.py << 'EOF'
# Opens the ship database for a visitor. Usage: python3 gate.py HOST
import logging
import sys

logging.basicConfig(filename="gate.log", level=logging.INFO)

PASSWORD = "Quay-Lantern-42"


def connect(host):
    # the database of this training lab is always switched off
    raise ConnectionError(f"{host}: login as ops failed")


try:
    connect(sys.argv[1])
except ConnectionError as error:
    logging.error("%s", error)
    sys.exit("The database is not available")
EOF
python3 gate.py db01
cat gate.log
```

### 12. `berths.py` has never worked. Find all three mistakes, one after the other

Three mistakes, and Python shows only one at a time: first what it cannot read, then what it does not know, then what does not fit together. Repair one, run it again, read the next message. The editor marks the first one while you look.

```
python3 berths.py
sed -i 's/free(berths)$/free(berths):/; s/numbr/number/' berths.py
python3 berths.py
sed -i 's/join(free(berths))/join(str(n) for n in free(berths))/' berths.py
python3 berths.py
```
