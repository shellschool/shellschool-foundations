# Tests and safe code

How do you know that your tool works, also next month? Let tests watch over it, throw random input at it, and learn the handful of Python functions that hand your computer to a stranger.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/06-python/15-tests-and-safe-code) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Tests

### 1. Run the tests with `python3 -m unittest test_shiptools`. How many of the 5 do not pass?

Somebody has written down what the helpers should do, as a program. Now you do not have to believe the docstrings, you can ask. Read the summary at the top first: one sign for each test.

- `python3 -m unittest test_shiptools`, without `.py` at the end.
- Dots are fine. Count the letters F and E in the first line, or the blocks below.

**Answer:** `2`

### 2. Repair `shiptools.py`, not the tests, until all 5 pass

Do not touch the tests: they say what is right. One helper forgets the zero in front, and the other one divides by nothing. Repair one, run the tests, repair the next. The dots are your progress.

```
python3 -m unittest test_shiptools
sed -i 's/{number}/{number:02d}/; s/^    return sum(values)/    if not values:\n        return 0\n&/' shiptools.py
python3 -m unittest test_shiptools
```

### 3. Write `test_ports.py` with tests for `parse_ports()`: a range with both ends, order and repeats, and a port that does not exist

Now you are the author. `ports.py` is right, but will it stay so? The lab secretly breaks the function in three ways and looks whether your tests shout. A test that never fails is only decoration.

```
cat > test_ports.py << 'EOF'
import unittest

from ports import parse_ports


class PortsTest(unittest.TestCase):
    def test_range_has_both_ends(self):
        self.assertEqual(parse_ports("8000-8003"), [8000, 8001, 8002, 8003])

    def test_sorted_and_only_once(self):
        self.assertEqual(parse_ports("80,22,80"), [22, 80])

    def test_ports_that_do_not_exist(self):
        with self.assertRaises(ValueError):
            parse_ports("70000")


if __name__ == "__main__":
    unittest.main()
EOF
python3 test_ports.py
```

### 4. `test_cert.py` has tests for a file that does not exist yet. Write `cert.py`, so that they pass

**Test-driven development**: the tests exist, the code does not. They are the exact order of your customer. Expired certificates have already switched off big websites, so a tool like this belongs in every company.

```
cat > cert.py << 'EOF'
from datetime import date


def days_left(expires, today):
    """Give the number of days until a certificate expires."""
    return (date.fromisoformat(expires) - date.fromisoformat(today)).days


def state(days):
    """Sort the number of days into ok, soon and expired."""
    if days < 0:
        return "expired"
    if days <= 14:
        return "soon"
    return "ok"
EOF
python3 -m unittest test_cert
```

## A class

### 5. Write `guard.py` with a class `LoginGuard(limit=3)` and the methods `failed(user)`, `succeeded(user)` and `is_locked(user)`

Three functions that share a memory: a good reason for a **class**. This one is the answer to brute force, which you wrote yourself some labs ago. The counters belong to the object, so two guards never mix.

```
cat > guard.py << 'EOF'
class LoginGuard:
    """Counts failed logins and locks an account at the limit."""

    def __init__(self, limit=3):
        self.limit = limit
        self.failures = {}

    def failed(self, user):
        self.failures[user] = self.failures.get(user, 0) + 1

    def succeeded(self, user):
        self.failures[user] = 0

    def is_locked(self, user):
        return self.failures.get(user, 0) >= self.limit
EOF
python3 guard.py
```

## Dangerous code

### 6. `calc.py` uses `eval()`. Type something in place of the weights that shows you the content of `secret.txt`

`eval` calculates `12+8+30`, because that is valid Python. But so is everything else. Whoever may type here can do what you may do. If this program ran on a web server, the whole server would be open.

```
echo 'open("secret.txt").read()' | python3 calc.py
```

### 7. Repair `calc.py`: it adds numbers with `+` between them, and ends with a clear message for anything else

You do not need a calculator that can do everything. You need a sum. Take the text apart yourself and let `float()` decide what a number is. Whatever is not a number is refused with one sentence.

```
cat > calc.py << 'EOF'
# Adds weights, for example 12+8+30
import sys

text = input("Weights: ")
try:
    total = sum(float(part) for part in text.split("+"))
except ValueError:
    sys.exit("Please type numbers with + between them")
print("Total:", total)
EOF
echo 12+8+30 | python3 calc.py
echo 'open("secret.txt").read()' | python3 calc.py
```

### 8. `door.py` lets only mary and paige in. Get in as `guest`, without changing the file

`assert` looks like a check, but it is a note for programmers. Python has a mode in which all these notes are skipped, to be a little faster. Then this door has no lock any more, and nobody has touched the file.

```
python3 door.py guest
python3 -O door.py guest
```

### 9. Repair `door.py`, so that this trick does not work any more

Use `assert` for what can never happen, and `if` for rules. An `if` cannot be switched off from outside. Search old programs for `assert` in the neighbourhood of words like user, admin and password. You will find some.

```
cat > door.py << 'EOF'
# Opens the server room. Usage: python3 door.py NAME
import sys


def open_door(name):
    if name not in ("mary", "paige"):
        sys.exit("not allowed")
    print("The door opens for", name)


open_door(sys.argv[1])
EOF
python3 -O door.py guest
```

### 10. Run `fuzz.py`. Which kind of error does it find, that `read_tag()` should never give?

The docstring promises: anything else is a ValueError. So callers catch the ValueError and feel safe. The **fuzzer** checks this promise with 3000 random texts, and it needs only a moment. It also shows you the text that did it.

- `python3 fuzz.py`. Read the whole line.
- The last word is the kind of error.

**Answer:** `IndexError`

### 11. Repair `tag.py` and run `fuzz.py` again, until there is no surprise

The text shown ends with the colon, so the weight is empty. `weight[-1]` asks for the last character of nothing. A method that answers False for an empty text would not have this problem. Then let the fuzzer run again.

```
python3 fuzz.py
sed -i 's/if weight\[-1\] != "t":/if not weight.endswith("t"):/' tag.py
python3 fuzz.py
```

### 12. Write `danger.py FILE`: it prints number and text of every line with `eval(`, `exec(`, `os.system(`, `pickle.load(`, `pickle.loads(` or `shell=True`

Somebody sends you a helper from a forum. Before you run it, you read it, and a program helps you to find the places. It does not decide: it says where to look. The word border `\b` avoids false alarms with names like `evaluate`.

```
cat > danger.py << 'EOF'
import re
import sys

RISKY = re.compile(r"\beval\(|\bexec\(|\bos\.system\(|\bpickle\.loads?\(|shell\s*=\s*True")

found = 0
with open(sys.argv[1]) as f:
    for number, line in enumerate(f, start=1):
        if RISKY.search(line):
            print(f"{number}: {line.strip()}")
            found += 1
sys.exit(1 if found else 0)
EOF
python3 danger.py inbox/helper.py
```
