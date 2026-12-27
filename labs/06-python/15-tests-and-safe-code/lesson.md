# Tests and safe code

## What you'll learn
- How to run tests and how to write your own
- How tests help you to change code without fear
- What a class is, and when it helps
- Which functions of Python are dangerous, and what to use

## Why tests
You change one line, and something else breaks. You notice it three weeks later, when it matters. A **test** is a small program that uses your function and compares the result with what it should be. A hundred tests run in a second, every time you change something.

Python has the module **unittest** on board. The file name begins with `test_`:

```python
import unittest
from crane import reach

class CraneTest(unittest.TestCase):
    def test_reach_of_the_big_crane(self):
        self.assertEqual(reach("big"), 42)

    def test_unknown_crane(self):
        with self.assertRaises(KeyError):
            reach("pink")

if __name__ == "__main__":
    unittest.main()
```

Every method whose name begins with `test_` is one test. The name should say what it checks: you will read it when it fails.

| You write | It checks |
|---|---|
| `self.assertEqual(a, b)` | a is the same as b |
| `self.assertTrue(x)`, `self.assertFalse(x)` | x is true, x is false |
| `self.assertIn(x, group)` | x is in it |
| `with self.assertRaises(ValueError):` | The block raises this error |

| Command | Does |
|---|---|
| `python3 -m unittest` | Runs all files `test_*.py` in this folder |
| `python3 -m unittest test_crane` | Runs one of them |
| `python3 -m unittest -v` | Shows every test by name |
| `python3 test_crane.py` | The same as one, because of `unittest.main()` |

The first line of the result has one sign per test: `.` is fine, `F` means **FAIL**: the result was another one. `E` means **ERROR**: something crashed. Below you see for each what was expected and what came. Many projects use the package `pytest`, which is shorter to write. The idea is the same.

## What to test
- The normal case, once or twice
- The **borders**: the first, the last, zero, empty
- Bad input: does it raise the error that you promise?
- Every bug that you have found

A test that cannot fail is worth nothing. So break the code on purpose for a moment, and see whether a test notices. This is what this lab does with yours.

You can also write the tests **first** and the code after them. This is called **test-driven development**. The tests are then a precise description of what you want.

## Classes
A **class** bundles data with the functions that work on it. You have used many: `Path`, `Counter`, `Session`. A class of your own helps when several functions share a memory.

```python
class Tank:
    def __init__(self, size=100):
        self.size = size
        self.level = 0

    def fill(self, litres):
        self.level = min(self.size, self.level + litres)

    def is_full(self):
        return self.level == self.size

north = Tank(50)
north.fill(30)
north.is_full()       # False
```

| Word | Means |
|---|---|
| `class Tank:` | The plan |
| `north = Tank(50)` | An **object** made from the plan. `__init__` runs now |
| `self` | This object. Python hands it over by itself |
| `self.level` | An **attribute**: it belongs to this object and stays |
| `north.fill(30)` | Calls the **method**, with `north` as `self` |

Each object has its own attributes. Every method needs `self` as its first parameter, and `self.` in front of each attribute.

## Try it with nonsense
People test what they think of. **Fuzzing** tests what nobody thinks of: a loop throws thousands of random texts at a function. An error that you have promised, like `ValueError`, is fine. Any other one is a find. With `random.seed(4)` you get the same random texts every time, so you can repeat the find. With this simple idea, thousands of holes were found in browsers and in Linux.

## Dangerous functions
Some functions do much more than people think:

| Function | Danger | Better |
|---|---|---|
| `eval(text)`, `exec(text)` | Runs any Python code in the text | `int()`, `float()`, `json.loads()` |
| `pickle.load()`, `pickle.loads()` | The data can bring code that runs while loading | JSON |
| `os.system(text)`, `shell=True` | A shell understands `;` and `$( )` | `subprocess.run([...])` with a list |
| `random` for secrets | Can be predicted | `secrets` |
| `assert` for rules | Disappears with `python3 -O` | `if` and `raise` |
| `except: pass` | Hides every problem | Name the error, and report it |

With `eval`, the text `open("secret.txt").read()` is as welcome as `1+1`. From there, everything is possible that you may do on this computer. This is code injection, CWE-95. There is no reliable way to filter such a text. Do not run it.

`python3 -O` starts Python in a mode that skips all `assert` lines. Whoever starts the program decides about that, or the variable `PYTHONOPTIMIZE`.

## Read code of others
Before you use a helper from the internet, search it for these functions. A tool for this job is `bandit`, and you will write a very small one. Such tools make mistakes in both directions: a hit can be harmless, and a clean file can still be dangerous. They show you where to look first.

## Walkthrough
1. `python3 -m unittest test_shiptools`: one FAIL, one ERROR, so 2
2. `f"B{number:02d}"`, and `if not values: return 0`
3. `test_ports.py`: `8000-8003`, `80,22,80`, and `70000` with `assertRaises`
4. `cert.py`: `date.fromisoformat`, `.days`, and two `if`
5. `guard.py`: `self.limit` and `self.failures` in `__init__`
6. `open("secret.txt").read()` as input for `calc.py`
7. `sum(float(part) for part in text.split("+"))`, and `except ValueError`
8. `python3 -O door.py guest`
9. `if name not in (...)`: `sys.exit("not allowed")`
10. `python3 fuzz.py`: IndexError
11. `if not weight.endswith("t"):`
12. `danger.py`: one pattern with `\b`, and the exit code

## Further reading
- [unittest in the Python documentation](https://docs.python.org/3.12/library/unittest.html)
- [Classes, in the Python Tutorial](https://docs.python.org/3.12/tutorial/classes.html)
- [Security considerations: which modules need care](https://docs.python.org/3.12/library/security_warnings.html)
- [Bandit, a tool that searches for security problems in Python](https://bandit.readthedocs.io/)
