# Tests
## count > Why tests
Somebody has written down what the helpers should do, as a program. Now you do not have to believe the docstrings, you can ask. Read the summary at the top first: one sign for each test.
? `python3 -m unittest test_shiptools`, without `.py` at the end.
? Dots are fine. Count the letters F and E in the first line, or the blocks below.
? One FAIL and one ERROR: that makes **2**.
~ ans 1: F means a wrong result, E means a crash. Neither of them has passed.
~ ans 5: That is all of them. Three dots mean that three are fine.
~ ans 3: These are the good ones. How many are not?
## ship > Why tests
Do not touch the tests: they say what is right. One helper forgets the zero in front, and the other one divides by nothing. Repair one, run the tests, repair the next. The dots are your progress.
? `test_berth_name_has_two_digits` wants B07. How do you print a number with two digits?
? `f"B{number:02d}"`. For the average: what should come out when the list is empty?
? In `average()`, the first lines are `if not values:` and `return 0`. Then run `python3 -m unittest test_shiptools` again.
! python3 -m unittest test_shiptools
! sed -i 's/{number}/{number:02d}/; s/^    return sum(values)/    if not values:\n        return 0\n&/' shiptools.py
! python3 -m unittest test_shiptools
~ if passes(ship): The helpers are right. Run the tests once more, to see the OK: `python3 -m unittest test_shiptools`.
~ if failed(ship, berth_name) && !failed(ship, average): One is done. `{number:02d}` fills up with a zero.
~ if failed(ship, average) && !failed(ship, berth_name): One is done. For an empty list, `len(values)` is 0, and nobody can divide by that.
## testports > What to test
Now you are the author. `ports.py` is right, but will it stay so? The lab secretly breaks the function in three ways and looks whether your tests shout. A test that never fails is only decoration.
? Read the docstring in `ports.py`: it makes three promises. Write one test for each.
? `self.assertEqual(parse_ports("8000-8003"), [8000, 8001, 8002, 8003])` checks both ends of a range.
? For the order: `parse_ports("80,22,80")` gives `[22, 80]`. For the error: `with self.assertRaises(ValueError):` and below it `parse_ports("70000")`.
! cat > test_ports.py << 'EOF'
! import unittest
! 
! from ports import parse_ports
! 
! 
! class PortsTest(unittest.TestCase):
!     def test_range_has_both_ends(self):
!         self.assertEqual(parse_ports("8000-8003"), [8000, 8001, 8002, 8003])
! 
!     def test_sorted_and_only_once(self):
!         self.assertEqual(parse_ports("80,22,80"), [22, 80])
! 
!     def test_ports_that_do_not_exist(self):
!         with self.assertRaises(ValueError):
!             parse_ports("70000")
! 
! 
! if __name__ == "__main__":
!     unittest.main()
! EOF
! python3 test_ports.py
~ if failed(testports, they pass with the right function): The tests do not run or do not pass with the good version. Is `unittest.main()` at the end of the file, and does each method begin with `test_`?
~ if failed(testports, they notice a range without its end): Nobody notices when a range loses its last port. Compare the complete list for `8000-8003`.
~ if failed(testports, they notice a wrong order): Nobody notices a wrong order or repeats. Test `80,22,80`.
~ if failed(testports, they notice a missing check): Nobody notices that port 70000 is accepted. Use `assertRaises(ValueError)`.
## cert > What to test
**Test-driven development**: the tests exist, the code does not. They are the exact order of your customer. Expired certificates have already switched off big websites, so a tool like this belongs in every company.
? Read `test_cert.py`: which two functions are there, what goes in, what comes out?
? `date.fromisoformat("2026-12-01")` from `datetime` makes a date. The difference of two dates has `.days`.
? `state()` needs two questions: `if days < 0: return "expired"` and `if days <= 14: return "soon"`. Otherwise `return "ok"`.
! cat > cert.py << 'EOF'
! from datetime import date
! 
! 
! def days_left(expires, today):
!     """Give the number of days until a certificate expires."""
!     return (date.fromisoformat(expires) - date.fromisoformat(today)).days
! 
! 
! def state(days):
!     """Sort the number of days into ok, soon and expired."""
!     if days < 0:
!         return "expired"
!     if days <= 14:
!         return "soon"
!     return "ok"
! EOF
! python3 -m unittest test_cert
~ if failed(cert, states) && !failed(cert, days): Look at the borders in the test: 14 is still soon, 15 is ok, 0 is soon.
~ if failed(cert, days) && !failed(cert, states): Give back a number, not a timedelta: `.days` at the end.
# A class
## guard > Classes
Three functions that share a memory: a good reason for a **class**. This one is the answer to brute force, which you wrote yourself some labs ago. The counters belong to the object, so two guards never mix.
? `def __init__(self, limit=3):` stores the limit and an empty dictionary in `self`.
? Count as always: `self.failures[user] = self.failures.get(user, 0) + 1`.
? `is_locked` is one line: `return self.failures.get(user, 0) >= self.limit`. `succeeded` sets the counter to 0.
! cat > guard.py << 'EOF'
! class LoginGuard:
!     """Counts failed logins and locks an account at the limit."""
! 
!     def __init__(self, limit=3):
!         self.limit = limit
!         self.failures = {}
! 
!     def failed(self, user):
!         self.failures[user] = self.failures.get(user, 0) + 1
! 
!     def succeeded(self, user):
!         self.failures[user] = 0
! 
!     def is_locked(self, user):
!         return self.failures.get(user, 0) >= self.limit
! EOF
! python3 guard.py
~ if failed(guard, two guards do not disturb each other): The dictionary is shared by all objects. Make it in `__init__`: `self.failures = {}`.
~ if pyLike(guard.py, /def (failed|succeeded|is_locked)\(user/): Every method needs `self` as its first parameter: `def failed(self, user):`.
~ if failed(guard, locks at the limit) && pyLike(guard.py, /> self\.limit/): At the limit it is locked already: `>=`.
~ if failed(guard, each account by itself): One counter for all is not enough. Use a dictionary with the user as key.
# Dangerous code
## steal > Dangerous functions
`eval` calculates `12+8+30`, because that is valid Python. But so is everything else. Whoever may type here can do what you may do. If this program ran on a web server, the whole server would be open.
? Run `python3 calc.py`. Which Python expression gives you the content of a file?
? You know it from the lab about files: `open(...)` and `.read()`.
? Type `open("secret.txt").read()` when it asks for the weights.
! echo 'open("secret.txt").read()' | python3 calc.py
~ cmd /^cat secret/: You may read your own file, of course. Can a stranger make `calc.py` do it?
~ if pyerrLike(/name 'secret' is not defined/): The name of the file needs quotes: `open("secret.txt").read()`.
## calc > Dangerous functions
You do not need a calculator that can do everything. You need a sum. Take the text apart yourself and let `float()` decide what a number is. Whatever is not a number is refused with one sentence.
? Split at the plus sign. Each part must be a number.
? `sum(float(part) for part in text.split("+"))`. `float` ignores spaces and raises a ValueError for the rest.
? Around it a `try`, and `except ValueError: sys.exit("Please type numbers with + between them")`.
! cat > calc.py << 'EOF'
! # Adds weights, for example 12+8+30
! import sys
! 
! text = input("Weights: ")
! try:
!     total = sum(float(part) for part in text.split("+"))
! except ValueError:
!     sys.exit("Please type numbers with + between them")
! print("Total:", total)
! EOF
! echo 12+8+30 | python3 calc.py
! echo 'open("secret.txt").read()' | python3 calc.py
~ if pyLike(calc.py, /eval\(/) && failed(calc): Filters around `eval` can always be tricked. Take it out: `split("+")` and `float()`.
~ if failed(calc, code instead of numbers) && !failed(calc, adds): The secret is safe now. But a stranger should see one sentence and not a traceback: catch the `ValueError`.
## skip > Dangerous functions
`assert` looks like a check, but it is a note for programmers. Python has a mode in which all these notes are skipped, to be a little faster. Then this door has no lock any more, and nobody has touched the file.
? `python3 --help` shows the options. Which one has to do with assert?
? The option is a capital letter O, for optimise.
? `python3 -O door.py guest`.
! python3 door.py guest
! python3 -O door.py guest
~ cmd /^python3 door\.py guest/: The assert stops you. Can you start Python so that it skips such lines? Look at `python3 --help`.
~ cmd /^python3 -o /: A capital O, please: `python3 -O`.
## door > Dangerous functions
Use `assert` for what can never happen, and `if` for rules. An `if` cannot be switched off from outside. Search old programs for `assert` in the neighbourhood of words like user, admin and password. You will find some.
? The same question with `if`, turned round: who is **not** on the list?
? `if name not in ("miso", "prism"):`, then stop with `sys.exit("not allowed")` or `raise PermissionError(...)`.
? Replace the line with `assert` by these two lines, indented like it.
! cat > door.py << 'EOF'
! # Opens the server room. Usage: python3 door.py NAME
! import sys
! 
! 
! def open_door(name):
!     if name not in ("miso", "prism"):
!         sys.exit("not allowed")
!     print("The door opens for", name)
! 
! 
! open_door(sys.argv[1])
! EOF
! python3 -O door.py guest
~ if passes(door) && pyLike(door.py, /^\s*assert\b/m): There is still an `assert`. With `-O` it does not exist. Use `if`.
~ if failed(door, a guest): The guest must not get in, and the exit code must not be 0: `sys.exit("not allowed")`.
## fuzz > Try it with nonsense
The docstring promises: anything else is a ValueError. So callers catch the ValueError and feel safe. The **fuzzer** checks this promise with 3000 random texts, and it needs only a moment. It also shows you the text that did it.
? `python3 fuzz.py`. Read the whole line.
? The last word is the kind of error.
? `read_tag()` gives an **IndexError**.
~ ans ValueError: This one is promised, and the fuzzer ignores it. What does it print?
## tag > Try it with nonsense
The text shown ends with the colon, so the weight is empty. `weight[-1]` asks for the last character of nothing. A method that answers False for an empty text would not have this problem. Then let the fuzzer run again.
? What does the function do with `HLXU-1001:`?
? `weight.endswith("t")` works with an empty text as well.
? Line 4 becomes `if not weight.endswith("t"):`. Then run `python3 fuzz.py`.
! python3 fuzz.py
! sed -i 's/if weight\[-1\] != "t":/if not weight.endswith("t"):/' tag.py
! python3 fuzz.py
~ if passes(tag): The function is right now. Let the fuzzer confirm it: `python3 fuzz.py`.
~ if pyLike(fuzz.py, /except IndexError/): Do not teach the fuzzer to look away. Repair `tag.py`.
## danger > Read code of others
Somebody sends you a helper from a forum. Before you run it, you read it, and a program helps you to find the places. It does not decide: it says where to look. The word border `\b` avoids false alarms with names like `evaluate`.
? Go through the lines with `enumerate(f, start=1)` and search with one pattern.
? The pieces: `\beval\(`, `\bexec\(`, `\bos\.system\(`, `\bpickle\.loads?\(`, `shell\s*=\s*True`, joined with `|`.
? For a hit: `print(f"{number}: {line.strip()}")`. At the end `sys.exit(1 if found else 0)`.
! cat > danger.py << 'EOF'
! import re
! import sys
! 
! RISKY = re.compile(r"\beval\(|\bexec\(|\bos\.system\(|\bpickle\.loads?\(|shell\s*=\s*True")
! 
! found = 0
! with open(sys.argv[1]) as f:
!     for number, line in enumerate(f, start=1):
!         if RISKY.search(line):
!             print(f"{number}: {line.strip()}")
!             found += 1
! sys.exit(1 if found else 0)
! EOF
! python3 danger.py inbox/helper.py
~ if failed(danger, harmless names) && !failed(danger, the helper from the forum): `medieval(` contains `eval(`. Put a word border in front: `\beval\(`.
~ if failed(danger, exec and pickle.loads): There are two: `pickle.load(` for files and `pickle.loads(` for bytes. The pattern `loads?` fits both.
~ if failed(danger, the helper from the forum): Compare number by number: 10, 14, 18 and 22. And the exit code should be 1.
