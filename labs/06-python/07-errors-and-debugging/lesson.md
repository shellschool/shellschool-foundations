# Errors and debugging

## What you'll learn
- How to read a traceback that goes through several functions
- How to catch an error, and when you should not
- How to stop a program in the middle and look around
- What to tell a visitor, and what to tell the log

## Read a long traceback
```
Traceback (most recent call last):
  File "/home/learner/ship.py", line 12, in <module>
    print(load("tide.txt"))
          ^^^^^^^^^^^^^^^^
  File "/home/learner/ship.py", line 8, in load
    return parse(line)
           ^^^^^^^^^^^
  File "/home/learner/ship.py", line 3, in parse
    return float(text)
           ^^^^^^^^^^^
ValueError: could not convert string to float: 'high'
```

Read it from the bottom:

1. **What**: `ValueError`, with the text that caused it.
2. **Where**: the last block. Line 3, in the function `parse`.
3. **How did it get there**: `<module>` called `load`, and `load` called `parse`. "Most recent call last" says so in the first line.

`<module>` is the part of the file outside of all functions. The place where Python stops is not always the place of the mistake. Here `parse` is fine. The data was not.

| Kind | Typical reason |
|---|---|
| `ValueError` | The right type with a wrong content: `int("ssh")` |
| `TypeError` | The wrong type: `"port" + 22` |
| `NameError` | A name that does not exist, mostly a typing mistake |
| `KeyError`, `IndexError` | Not in the dictionary, not in the list |
| `AttributeError` | This value has no such method: `None.strip()` |
| `FileNotFoundError`, `PermissionError` | A file is missing, or closed to you |
| `ConnectionRefusedError`, `TimeoutError` | The network. You will see them soon |

## Catch an error
An error in Python is called an **exception**. You can catch it:

```python
try:
    age = float(text)
except ValueError:
    print("not a number:", text)
else:
    print("fine")          # only when there was no exception
finally:
    print("always")        # with or without one
```

`except ValueError as error:` stores the exception, and `print(error)` shows its message. For two kinds, write `except (KeyError, IndexError):`.

Three rules keep you out of trouble:

- **Name the exception.** `except:` alone catches everything: your typing mistakes, and even Ctrl+C. The program then tells lies about what went wrong.
- **Keep the `try` short.** Only the line that can fail belongs into it.
- **Do something useful.** Skip and report, ask again, use another value. If you cannot do anything useful, do not catch it.

`except ...: pass` means "I do not want to know". In security tools that is dangerous: a log checker that swallows its errors reports a quiet night, every night.

## Raise an error
A function that cannot do its work should say so loudly:

```python
def depth(text):
    metres = float(text)
    if metres < 0:
        raise ValueError(f"depth cannot be negative: {metres}")
    return metres
```

`raise` ends the function at once and hands the exception to the caller, who can catch it or not. That is better than `return None` or `return -1`, because nobody can overlook it.

`assert total >= 0, "text"` is a note to yourself: "this can never happen". Do not use `assert` to check input or permissions. With `python3 -O` all these lines are skipped.

## Look inside with the debugger
Some mistakes give no error, only a wrong result. You can add `print(f"{total=}")` lines. Or you use a **debugger**, stop the program and look at everything.

In the **Code Editor**, click left of a line number. A red point appears: a **breakpoint**. Start with the button next to Run that has the small bug, or with F5. The program stops there, and the panel at the side shows all variables.

In the terminal it is `python3 -m pdb times.py`. It stops at the first line and shows `(Pdb)`.

| Command | Does |
|---|---|
| `b 8` | Breakpoint in line 8 |
| `c` | Continue to the next breakpoint |
| `n` | Next line. Functions run as a whole |
| `s` | Step into the function |
| `p total` | Print this value |
| `l` | List the source around this place |
| `w` | Where am I? Shows the calls |
| `q` | Quit |

You can also write `breakpoint()` into your program: it stops there. Remove the line afterwards.

## Write a log
`print()` is for the result. For messages about the work, use the module **logging**:

```python
import logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")

logging.debug("tide table has %d lines", 48)      # not shown at level INFO
logging.info("start")
logging.warning("no wind data")
logging.error("cannot reach the buoy")
```

Every message has a **level**: DEBUG, INFO, WARNING, ERROR, CRITICAL. `basicConfig(level=...)` decides from which level on messages are shown. The default is WARNING. So you can leave debug messages in the program and switch them on when you need them. With `filename="ship.log"` the messages go into a file.

## What an error tells an attacker
Error messages are for you, and attackers read them too. A page that shows a traceback gives away folders, versions, account names and sometimes a password. This weakness is CWE-209.

| Who | Gets |
|---|---|
| The visitor | One sentence: what does not work, and perhaps what to do |
| The log | What, when, where: host, account, kind of error |
| Nobody | Passwords, tokens, complete card numbers |

A login page has the same rule. "Wrong user name or password" is right. "This user does not exist" helps somebody who collects accounts.

## Find a bug, step by step
1. **Make it happen again.** Find the smallest input that shows it.
2. **Read** the message, all of it, from the bottom.
3. **Guess** one reason, and check it: with the debugger, `print`, or at the prompt.
4. **Change one thing** and run it again.
5. **Keep the input** that broke it. In a later lab it becomes a test.

A `SyntaxError` comes before everything else, because Python cannot even start. So a program with three mistakes shows them one by one.

## Walkthrough
1. The last block of the traceback says `in parse_weight`
2. The last line shows `'12t'`
3. `cargo.py`: `try` around `tons += parse_line(line)`, and `except ValueError:`
4. Write `except KeyError:` in `quiet.py`, and you see the NameError
5. `SERVER` must be `SERVERS`
6. `ask.py`: `while True`, `try`, `except ValueError`, `continue`, `break`
7. `ports.py`: `raise ValueError(...)`
8. `python3 -m pdb times.py`, `b 8`, `c`, `p total`: 280
9. `for value in values:`
10. `level=logging.DEBUG` in `sync.py`: files01
11. `gate.py`: details without the password into the log, `sys.exit("The database is not available")`
12. `berths.py`: a colon, `number`, and `str(n)` in the join

## Further reading
- [Errors and exceptions, in the Python Tutorial](https://docs.python.org/3.12/tutorial/errors.html)
- [pdb, the debugger](https://docs.python.org/3.12/library/pdb.html)
- [Logging: a short introduction](https://docs.python.org/3.12/howto/logging.html)
- [CWE-209: error messages with sensitive information](https://cwe.mitre.org/data/definitions/209.html)
