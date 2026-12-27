# Text and numbers

## What you'll learn
- Which types of values Python knows, and how to change one into the other
- How to calculate, with whole numbers and with fractions
- How to cut, clean and search text
- How to print a result that people can read

## Types
Every value has a **type**. It decides what you can do with the value.

| Type | What it is | Examples |
|---|---|---|
| `int` | A whole number | `22`, `-5`, `10_000` |
| `float` | A number with a point | `3.5`, `0.1` |
| `str` | Text, called a **string** | `"ssh"`, `'443'` |
| `bool` | True or false | `True`, `False` |
| `NoneType` | "Nothing here" | `None` |

`type(value)` tells you which one it is. Look at `"443"` and `443`: people see the same thing, but for Python one is text with three characters and the other is a number.

```
>>> type(443)
<class 'int'>
>>> "443" + 1
TypeError: can only concatenate str (not "int") to str
```

**Concatenate** means "glue together". Python does not guess whether you want to add or to glue. You say it, by changing the type:

| You write | You get |
|---|---|
| `int("443")` | `443` |
| `float("2.5")` | `2.5` |
| `str(443)` | `"443"` |
| `int("ssh")` | An error: `ValueError: invalid literal for int()` |

Everything that comes from outside is text: what a person types, a line of a file, an answer from a server. Remember `int(input("Port: "))`.

## Calculate
| Sign | Does | Example |
|---|---|---|
| `/` | Divides. The result is always a `float` | `10 / 4` is `2.5` |
| `//` | Divides and throws the fraction away | `10 // 4` is `2` |
| `%` | The rest of the division, called **modulo** | `10 % 4` is `2` |
| `**` | To the power of | `2 ** 8` is `256` |
| `+=` | Adds to the value that is stored | `n += 1` |

You may write `_` in long numbers to make them readable: `10_000_000`. Whole numbers can be as big as you like. A `float` is only exact to about 16 digits, so `0.1 + 0.2` gives `0.30000000000000004`. Never compare two floats with `==`.

`round(3.14159, 2)` gives `3.14`, `abs(-5)` gives `5`, `max(3, 9)` gives `9`.

## Cut text apart
A string is a row of characters, and every character has a number, the **index**. It begins with **0**.

```
 f   i   l   e   s   0   1
 0   1   2   3   4   5   6
-7  -6  -5  -4  -3  -2  -1
```

| You write | With `host = "files01"` |
|---|---|
| `host[0]` | `"f"` |
| `host[-1]` | `"1"`, the last one |
| `host[0:5]` | `"files"`: from 0 up to 5, and 5 is not included |
| `host[:5]` | The same. Without a number it starts at the beginning |
| `host[5:]` | `"01"`, to the end |
| `len(host)` | `7`, the length |

A piece like `[0:5]` is a **slice**. A slice outside the text gives an empty string. A single index outside the text gives `IndexError: string index out of range`.

`split()` cuts at a sign and gives you a **list** of the parts. You take one with its index:

```
>>> "ops@harbourline.lab".split("@")
['ops', 'harbourline.lab']
>>> "ops@harbourline.lab".split("@")[0]
'ops'
>>> user, domain = "ops@harbourline.lab".split("@")
```

The last line stores both parts at once. That works only when there are exactly two. Without anything in the brackets, `split()` cuts at spaces.

## Clean and search text
A **method** is a function that belongs to a value. You write it after a point.

| Method | Does |
|---|---|
| `s.strip()` | Removes spaces and line ends around the text |
| `s.lower()`, `s.upper()` | Small letters, capital letters |
| `s.replace("a", "b")` | Every a becomes a b |
| `s.startswith("ssh")`, `s.endswith(".lab")` | True or False |
| `"root" in s` | Is it somewhere inside? True or False |
| `s.find("@")` | At which index? `-1` when it is not there |
| `s.count("a")` | How often? |
| `s.isdigit()` | Only digits? |

You can put several in a row: `s.strip().lower()`. A string itself never changes. Every method gives you a **new** string, and it is gone if you do not store it: `s = s.strip()`.

Why is this security work? A block list with `evil.example` does not find `Evil.EXAMPLE `. Clean first, compare then. This step is called **normalising**.

## Special characters
A backslash in a string starts an **escape sequence**, which stands for one character:

| You write | It means |
|---|---|
| `\n` | A new line |
| `\t` | A tab |
| `\"` | A quote inside of quotes |
| `\\` | One backslash |

Windows paths are a trap: in `"C:\new"` there is a new line in the middle. Write an **r** before the quotes for a **raw string**, where a backslash is only a backslash: `r"C:\new"`. Three quotes `"""` make a text with several lines.

## Print it nicely
An **f-string** has an `f` before the quotes. Python puts in the value of everything that stands between `{ }`:

```python
host = "files01"
used = 0.6666
print(f"{host} is {used * 100:.1f} % full")   # files01 is 66.7 % full
```

After a colon you say how the value should look:

| Format | Does | Example |
|---|---|---|
| `:.1f` | One digit after the point, rounded | `66.7` |
| `:,` | Commas in long numbers | `1,000,000` |
| `:>8` | On the right side, 8 characters wide | `"     ssh"` |
| `:<8` | On the left side | `"ssh     "` |
| `:03d` | With zeros in front | `007` |
| `:x`, `:b` | As hexadecimal or binary number | `ff`, `101` |

`{port=}` prints the name too: `port=22`. That is handy when you look for a mistake.

## Never print a whole secret
Tools print things that end up in log files, screenshots and tickets. A password or an API token must not be among them. A usual way is to show the first few characters, so that people can tell two tokens apart, and to hide the rest. Anybody who needs only the length gets only the length.

## Walkthrough
1. `type("443")`: it is `str`
2. `int("443") + 1`
3. `10000 % 750` is 250
4. `python3 -i samples.py`, then `len(token)`: 21
5. `banner.split()[0][8:]`, or `banner[8:21]`
6. `messy.strip().lower()`
7. `len("C:\new")` is 5, because `\n` is one character
8. In `containers.py`: `int(input(...))`
9. `mask.py`: `secret[:4]` and `len(secret)` in an f-string
10. `mail.py`: `strip()`, `lower()`, then `split("@")`
11. `disk.py`: two times `float(input(...))`, and `:.1f`
12. `crack.py`: `26 ** length`, and `:,`

## Further reading
- [An informal introduction to numbers and text](https://docs.python.org/3.12/tutorial/introduction.html)
- [All methods of strings](https://docs.python.org/3.12/library/stdtypes.html#string-methods)
- [Everything that can stand after the colon in an f-string](https://docs.python.org/3.12/library/string.html#format-specification-mini-language)
