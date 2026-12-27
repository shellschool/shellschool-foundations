# Functions

## What you'll learn
- How to write a function, with arguments and a result
- How default values and named arguments work
- Which names a function can see
- How a file can be a tool and a building block at the same time

## Why functions
A **function** is a piece of work with a name. You have called many: `len()`, `print()`, `opens()`. Now you write your own. Three reasons:

- You write something once and use it many times.
- A good name explains the program: `if is_internal(address):` reads like a sentence.
- You can test a small piece alone. When all pieces are right, the whole is usually right too.

## Write a function
```python
def area(width, length):
    square = width * length
    return square

print(area(3, 4))      # 12
```

| Part | Means |
|---|---|
| `def` | Here I define a function |
| `area` | Its name. Small letters, words joined with `_` |
| `width, length` | The **parameters**: names for the values that come in |
| `:` and the indented block | The **body**. It runs only when somebody calls the function |
| `return` | Ends the function and gives this value back |

`return` ends the function at once. So you can deal with special cases first and leave:

```python
def average(numbers):
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)
```

## Return is not print
This is the mix-up number one. `print()` shows something to a person. `return` gives a value to the program. A function without `return` gives back `None`.

```
>>> def add(a, b):
...     print(a + b)
...
>>> x = add(2, 3)
5
>>> print(x)
None
```

The 5 was on the screen, but nobody can calculate with it. As a rule: functions return, and only the outermost part of a program prints.

A function can return several values. They come as a **tuple**, and you can take them apart at once:

```python
def ends(numbers):
    return min(numbers), max(numbers)

low, high = ends([80, 22, 443])
```

## Default values and names
A parameter can have a **default value**, for callers who do not care:

```python
def knock(host, port=80, tries=1):
    ...

knock("web01")                    # port 80, one try
knock("web01", 443)               # by position
knock("web01", tries=5)           # by name: port stays 80
```

Parameters with a default come last. Names make calls readable: what does `knock("web01", 443, 5)` mean, a year from now?

### The trap with a list
```python
def add_host(name, hosts=[]):     # wrong
    hosts.append(name)
    return hosts
```

Python makes the default value **once**, when it reads the `def` line. All calls share this one list, and it grows and grows. The usual way out:

```python
def add_host(name, hosts=None):
    if hosts is None:
        hosts = []
    hosts.append(name)
    return hosts
```

The same trap waits with `{}` and with every other default value that can change.

## Which names a function sees
Names that get a value inside a function are **local**. They exist only there and only until the function ends. That is good: two functions can both use `i` without disturbing each other.

A function can **read** names from outside. But as soon as it assigns to a name anywhere in its body, this name is local in the whole function:

```python
hits = 0

def count():
    hits += 1      # UnboundLocalError: hits has no value here yet
```

There is a word `global` that allows it. Good programs hardly ever need it. Give the function what it needs as arguments, and take the result from `return`. Then every call starts fresh.

## Say what it does
A text in triple quotes directly below the `def` line is the **docstring**. `help()` shows it, and editors show it while you type.

```python
def area(width, length):
    """Give the size of a rectangle in square metres."""
    return width * length
```

Write what the function gives back, not how it works. You will also see **type hints**: `def area(width: int, length: int) -> int:`. They are notes for people and tools. Python does not check them when the program runs.

## Functions are values
A function without brackets is a value, like a number. You can hand it to another function. You did this with `sorted(counts, key=counts.get)`.

```python
def longest(words, measure):
    best = words[0]
    for word in words:
        if measure(word) > measure(best):
            best = word
    return best

longest(["ssh", "https"], len)                 # 'https'
longest(["ssh", "https"], lambda w: w.count("s"))   # 'ssh'
```

`lambda w: ...` makes a small function without a name, for one use.

## Tool and module
When you import a file, Python runs it from the top to the bottom. If it prints or asks something, that happens too. To avoid this, put the working part behind a question:

```python
def area(width, length):
    return width * length

def main():
    print(area(int(input("Width: ")), int(input("Length: "))))

if __name__ == "__main__":
    main()
```

`__name__` is a variable that Python sets. In the file that you start it is `"__main__"`. In a file that is imported it is the name of the file. So `main()` runs only when you start this file yourself. From now on, finish all your tools like this.

## Walkthrough
1. `x` is None, because `shout()` prints and does not return
2. `net.py`: `return address.startswith("10.20.4.")`
3. `safe.py`: `def mask(secret, show=4):`, first the short secrets, then `secret[:show] + "..."`
4. `mask("Quay-Lantern-42", show=2)`
5. A line in triple quotes below `def`, then `help(mask)`
6. `target.py`: `if ":" in text`, `split(":")`, `int(port)`, and otherwise `return text, 80`
7. `python3 yard.py`: UnboundLocalError
8. `total = 0` moves into the function
9. `findings=None`, and `if findings is None: findings = []`
10. `policy.py`: a list, three times `if`, `return found`
11. `pick.py`: `[line for line in lines if test(line)]`
12. `if __name__ == "__main__":` above the two print lines of `report.py`

## Further reading
- [Defining functions, in the Python Tutorial](https://docs.python.org/3.12/tutorial/controlflow.html#defining-functions)
- [Why are default values shared between objects?](https://docs.python.org/3.12/faq/programming.html#why-are-default-values-shared-between-objects)
- [`__main__`, explained](https://docs.python.org/3.12/library/__main__.html)
