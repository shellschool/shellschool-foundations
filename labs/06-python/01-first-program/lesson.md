# Your first program

## What you'll learn
- How to try things at the Python prompt
- How to write a program in an editor and run it
- How to ask the user for something
- How to read an error message, so that it helps you

## Why Python
Python is a **programming language**: a way to write down steps that a computer then follows. It is the language you will meet most often in security work. Many tools are written in it, it is on almost every Linux server, and short programs are easy to read, also for the colleague who gets yours at three in the morning.

The program that reads and runs your text is called the **interpreter**. On Linux it is the command `python3`.

| Command | What it does |
|---|---|
| `python3 --version` | Shows the version, and nothing else |
| `python3` | Starts the prompt |
| `python3 hello.py` | Runs the program in this file |
| `python3 -c 'print(2 + 2)'` | Runs one line, without a file |

This course uses Python 3.12. Old texts on the internet sometimes show Python 2, which ended in 2020. You recognise it by `print "hello"` without brackets, and that is an error today.

## The Python prompt
Type `python3`, and you get a **prompt** of its own:

```
Python 3.12.3 (main, ...) on linux
Type "help", "copyright", "credits" or "license" for more information.
>>> 2 + 3
5
```

You type one line, Python answers at once. That is perfect for trying things.

| You see | It means |
|---|---|
| `$` at the end | You are in the shell. Linux commands work here |
| `>>>` | You are in Python. Python works here, `ls` does not |
| `...` | Python waits for the rest. Finish the line, or press Enter on an empty line |

The prompt shows the value of what you typed. In a program that does not happen: there you need `print()`.

To **leave**, type `exit()` or press Ctrl+D on an empty line. The arrow keys bring back earlier lines, as in the shell.

## Calculate and remember
| Sign | Does | Example |
|---|---|---|
| `+` `-` `*` `/` | plus, minus, times, divided by | `7 / 2` is `3.5` |
| `**` | to the power of | `2 ** 10` is `1024` |
| `( )` | first this | `(1 + 2) * 3` is `9` |

A **variable** is a name for a value. One equals sign stores it:

```
>>> port = 22
>>> port
22
>>> port + 1
23
```

Read `port = 22` as "port becomes 22". It is not a question and not mathematics. A name may have letters, digits and `_`, but it cannot start with a digit. Capitals matter: `port` and `Port` are two names.

Text stands in quotes, `"like this"` or `'like this'`. Without quotes, Python takes a word for a name.

## Getting help
`help(print)` explains a function. A long text opens in a reader that you leave with `q`. `help()` works for everything: `help(len)`, `help(str.split)`, and for your own functions too.

A **function** is a ready-made piece of work with a name. You **call** it with round brackets, and the values between the brackets are its **arguments**: `print("Berth", 4)`. An argument with a name looks like this: `print("a", "b", sep="-")` prints `a-b`.

## Write a program
A **program** is a text file with lines of Python. The name ends in `.py`. Python runs it from the top to the bottom.

```python
# My first program. Text after # is a comment: for people, Python skips it
city = "Hamburg"
print("Ships from", city)
print("Done")
```

Write it in the **Code Editor**: File, New File, then Ctrl+S to save. Run it with `python3 ships.py` in the terminal, or with the green arrow. The editor writes the same command into its own terminal for you.

`print()` writes its values with a space between them and starts a new line at the end.

## Ask the user
```python
name = input("What is your name? ")
print("Welcome aboard,", name)
```

`input()` shows the text in the brackets, waits until somebody types a line and presses Enter, and gives you that line. It is always **text**, even when it looks like a number.

## When it breaks
Every programmer sees error messages all day. They are not a punishment. They tell you exactly where to look. This is a **traceback**:

```
Traceback (most recent call last):
  File "/home/learner/depot.py", line 3, in <module>
    print(prot + 1)
          ^^^^
NameError: name 'prot' is not defined. Did you mean: 'port'?
```

Read it from the bottom:

1. **The last line** says what went wrong: the kind of error, and a sentence about it.
2. **The line with `^^^^`** marks the place in the text.
3. **`line 3`** is the line number in the file.

| Kind | Usually means |
|---|---|
| `NameError` | A name that nobody has given a value. Often a typing mistake |
| `SyntaxError` | Python cannot read the line: a missing quote, bracket or colon. Nothing of the program has run |
| `IndentationError` | Wrong spaces at the start of a line |
| `TypeError` | The right thing with the wrong kind of value, like text plus a number |

The line that Python names is where it noticed the problem. With a missing bracket, the mistake can be one line earlier.

## Start it like a command
Shell scripts begin with a line that names their interpreter. Python programs can do the same:

```python
#!/usr/bin/env python3
```

This is the **shebang** line, and it must be the very first line. Then `chmod +x ships.py` makes the file executable, and `./ships.py` starts it.

## What is different here
This Python is a simulation that runs in your browser. The language, the messages and the most used modules behave as in Python 3.12. A few big things are missing, for example graphics, `async` and complex numbers. When you use a module that is not here, Python says so.

## Walkthrough
1. `python3 --version`
2. `python3`, then `17 + 25`
3. `26 ** 8`
4. `port = 22`, then `port + 1`
5. `help(print)`: the argument is `sep`
6. `exit()`
7. In the editor: `print("Hello, Harbourline")`, save as `hello.py`, run it
8. `name = input("What is your name? ")` and `print("Welcome aboard,", name)`, save as `greet.py`, run it
9. `python3 berth.py`, and read `line 4`
10. Change `shp` to `ship` in line 4
11. Put `#!/usr/bin/env python3` in line 1 of `hello.py`, `chmod +x hello.py`, `./hello.py`

## Further reading
- [The Python Tutorial, from the people who make Python](https://docs.python.org/3.12/tutorial/)
- [Using the Python interpreter](https://docs.python.org/3.12/tutorial/interpreter.html)
- [Built-in functions: the complete list](https://docs.python.org/3.12/library/functions.html)
