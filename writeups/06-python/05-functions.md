# Functions

Write your own commands for Python. Give a piece of work a name, test it on its own, use it in the next tool, and avoid the three traps that every beginner falls into.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/05-functions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Give and take

### 1. Load `shout.py` with `python3 -i shout.py` and type `x = shout("ship ahoy")`. What is `x` now? Look with `print(x)`

A function can **show** something or **give back** something. For you at the prompt it looks almost the same. For a program it is a big difference, because it can only go on with what it gets back.

- `python3 -i shout.py`, then the line from the task. Something appears on the screen.
- The text was printed. But what was stored in `x`? Type `print(x)`.

**Answer:** `None`

### 2. Write `net.py` with a function `is_internal(address)`: it returns True for addresses that begin with `10.20.4.` and False for all others

Your first own function. It answers one question, and its name says which one. Every log tool needs it: is this address one of ours, or does it come from outside? The tests import your file and call the function.

```
cat > net.py << 'EOF'
def is_internal(address):
    return address.startswith("10.20.4.")
EOF
python3 net.py
```

### 3. Write `safe.py` with `mask(secret, show=4)`: it returns the first `show` characters and `...`

A **default value** makes a function easy for most people and flexible for the rest. Here, four characters are the normal case. Think of short secrets as well: if you show four of four characters, nothing is hidden.

```
cat > safe.py << 'EOF'
def mask(secret, show=4):
    """Give the first characters of a secret and hide the rest."""
    if len(secret) <= show:
        return "..."
    return secret[:show] + "..."
EOF
python3 safe.py
```

### 4. At the prompt, import `mask` and call it so that it shows 2 characters of `Quay-Lantern-42`. Name the argument

You can give arguments by position or by name. With the name, everybody understands the call without looking up the function. It also lets you skip other parameters that have a default.

```
python3
from safe import mask
mask("Quay-Lantern-42", show=2)
```

### 5. Give `mask` a docstring, then read it with `help(mask)` in a new Python prompt

In half a year you will not remember what your function does with short secrets. One sentence in the right place helps you, your colleagues, `help()` and the editor. It says what comes back.

```
exit()
cat > safe.py << 'EOF'
def mask(secret, show=4):
    """Give the first characters of a secret and hide the rest."""
    if len(secret) <= show:
        return "..."
    return secret[:show] + "..."
EOF
python3 safe.py
python3
from safe import mask
help(mask)
```

### 6. Write `target.py` with `split_target(text)`: `web01:443` gives `('web01', 443)`, and `web01` alone gives `('web01', 80)`

Tools accept `web01` and `web01:443`. One function understands both and gives back two values, so that the rest of the program does not have to think about it. The port must be a number, because `connect` will want one.

```
exit()
cat > target.py << 'EOF'
def split_target(text):
    if ":" in text:
        host, port = text.split(":")
        return host, int(port)
    return text, 80
EOF
python3 target.py
```

## Three traps

### 7. Run `yard.py`. What kind of error is it? Give the word at the start of the last line

Read the message well: it says that `total` has no value, although `total = 0` stands in line 2. Both are true. Because the function assigns to `total`, Python makes a **local** name of it, and that one is empty.

- Run the file: `python3 yard.py`.
- The kind of error stands in front of the colon in the last line.

**Answer:** `UnboundLocalError`

### 8. Repair `yard.py`, so that `weigh()` works for any number of ships

You could write `global total`, and the error would be gone. But then the second ship begins with the weight of the first. A function should get everything through its arguments and start fresh each time.

```
cat > yard.py << 'EOF'
# Adds up the weight of all containers on a ship, in tons


def weigh(containers):
    total = 0
    for tons in containers:
        total += tons
    return total


print("On board:", weigh([12, 8, 30]), "tons")
EOF
python3 yard.py
```

### 9. Run `notes.py`. Why does api have a finding of web01? Repair the function `note()`

api has a finding that belongs to web01. In a real report, this mistake would send somebody to the wrong server. The default list is made once, when Python reads the `def` line, and all calls share it.

```
python3 notes.py
cat > notes.py << 'EOF'
# Puts a finding on a list. Without a list, it should begin a new one


def note(finding, findings=None):
    if findings is None:
        findings = []
    findings.append(finding)
    return findings


print("web01:", note("old nginx"))
print("api:", note("no login needed"))
EOF
python3 notes.py
```

## Build with them

### 10. Write `policy.py` with `problems(password)`: it returns a list with `too short` (under 12 characters), `company name` (harbour, in any spelling) and `only digits`

In the lab about loops, this check asked questions and printed. Now it takes a password and returns what is wrong, all of it at once. People hate forms that show a new mistake after each try. And a web page can use this function as well.

```
cat > policy.py << 'EOF'
def problems(password):
    found = []
    if len(password) < 12:
        found.append("too short")
    if "harbour" in password.lower():
        found.append("company name")
    if password.isdigit():
        found.append("only digits")
    return found
EOF
python3 policy.py
```

### 11. Write `pick.py` with `pick(lines, test)`: it returns the lines for which the function `test` gives True

You do not know what the caller is looking for, and you do not have to. The caller hands you a function that decides. `sorted(..., key=...)` works like that, and many libraries do too.

```
cat > pick.py << 'EOF'
def pick(lines, test):
    return [line for line in lines if test(line)]
EOF
python3 pick.py
```

### 12. `morning.py` only wants the function of `report.py`, but gets its whole report. Change `report.py`, then run both files

Python runs a file from top to bottom when it is imported. So `morning.py` gets a report that nobody asked for. Real tools could start a scan or delete something in this way. One line tells the two situations apart.

```
python3 morning.py
sed -i 's/^print/    print/; s/^    print("Report/if __name__ == "__main__":\n&/' report.py
cat report.py
python3 report.py
python3 morning.py
```
