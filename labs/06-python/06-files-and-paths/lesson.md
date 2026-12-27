# Files and paths

## What you'll learn
- How to read a file, line by line or as a whole
- How to write and to add, without losing what was there
- How to walk through folders with `pathlib`
- How a program can be tricked into opening the wrong file, and how to prevent it

## Read a file
```python
with open("ports.txt") as f:
    for line in f:
        print(line.rstrip())
```

- `open()` gives you a **file object**. Without a second argument it opens for reading.
- `with` closes the file at the end of the block, even when an error happens in between.
- The loop gives you one line after the other. That works for a file of 20 GB too, because only one line is in memory.
- Each line still has its line end `\n`. `rstrip()` removes it. Without that, `print` makes an empty line after each one.

| You write | You get |
|---|---|
| `f.read()` | Everything as one text |
| `f.readlines()` | A list of all lines, with their line ends |
| `f.readline()` | The next line |
| `for number, line in enumerate(f, start=1):` | Lines with their numbers |

A file object remembers how far it has read. After `read()` it stands at the end, and a second `read()` gives an empty text. Open the file again, or go back with `f.seek(0)`.

## Arguments from the command line
`python3 tool.py ports.txt 22` puts the words into a list: `sys.argv` is `["tool.py", "ports.txt", "22"]`. So the first argument is `sys.argv[1]`. All of them are text. You need `import sys`. In the lab about command-line tools you will meet a comfortable way.

`sys.exit("text")` ends the program, prints the text to the error output, and gives the shell the exit code 1. `sys.exit()` alone means: all is well, code 0.

## Write a file
| Mode | Does | If the file exists |
|---|---|---|
| `"r"` | Reads. This is the default | Fine. If not: `FileNotFoundError` |
| `"w"` | Writes a new file | **It is emptied at once** |
| `"a"` | Adds at the end | The old content stays |
| `"x"` | Writes a new file | `FileExistsError` |
| `"rb"`, `"wb"` | The same, with bytes and not text | For pictures, archives, malware samples |

```python
with open("ports.txt") as source, open("web.txt", "w") as result:
    for line in source:
        if line.startswith("80"):
            result.write(line)
```

`write()` takes text only and adds no line end. Write `result.write(name + "\n")`, or use `print(name, file=result)`.

## Paths with pathlib
The module **pathlib** knows about paths, so that you do not have to glue text together.

```python
from pathlib import Path

folder = Path("/var/log")
file = folder / "nginx" / "access.log"     # / joins paths
```

| You write | You get, for `/var/log/nginx/access.log` |
|---|---|
| `file.name` | `access.log` |
| `file.stem` | `access` |
| `file.suffix` | `.log` |
| `file.parent` | `/var/log/nginx` |
| `file.exists()`, `file.is_file()`, `file.is_dir()` | True or False |
| `file.stat().st_size` | The size in bytes |
| `file.read_text()` | The whole content, opened and closed for you |
| `file.read_text().splitlines()` | A list of the lines, without their line ends |
| `file.write_text("...")` | Writes a new file, like mode w |
| `file.with_suffix(".old")` | The same path with another ending |
| `file.rename(new)` | Renames it |
| `file.unlink()` | Deletes it |

Two methods look for files:

| You write | Finds |
|---|---|
| `folder.glob("*.log")` | All `.log` files directly in the folder |
| `folder.rglob("*.log")` | The same, and in all folders below |

`rglob("*")` finds folders too, so ask `p.is_file()`. To pick one path from a list, `max()` and `min()` take a `key`, as `sorted()` does: `max(files, key=lambda p: len(p.name))` gives the path with the longest name. On Linux, `*.log` and `*.LOG` are different.

## Settings files
Many programs keep their settings as `key = value`, with comments after `#`. Read such a file line by line: strip it, skip empty lines and comments, and cut at the **first** equals sign with `line.split("=", 1)`. The 1 means "cut once", so a value like `x=1` stays whole. For bigger settings there are ready modules: `configparser` for files with `[sections]`, `tomllib` for TOML.

## When the file is not text as you know it
A file holds bytes. An **encoding** says which bytes stand for which letter. Today it is nearly always **UTF-8**. Old files from Windows or from machines may use **latin-1**, also called ISO 8859-1. Then you see:

```
UnicodeDecodeError: 'utf-8' codec can't decode byte 0xeb in position 11: invalid continuation byte
```

| You write | Use it when |
|---|---|
| `open(name, encoding="utf-8")` | Always good: it says what you mean |
| `open(name, encoding="latin-1")` | An old Western European file. It never gives an error, but maybe wrong letters |
| `open(name, errors="replace")` | You do not care about odd letters: they become `\ufffd`, shown as a question mark |

Log files contain what attackers send, and that is often not valid UTF-8. A log tool that dies there misses the attack. `errors="replace"` is a good habit for logs.

## The way out of the folder
A program gets a file name from outside and glues it to a folder:

```python
open("/srv/files/" + name)
```

`..` means "one folder up". With the name `../../etc/passwd`, the program leaves its folder. This is **path traversal**, number CWE-22, and one of the oldest holes on the web. It is part of "Broken Access Control", place 1 of the OWASP Top 10 of 2021.

Repairing the text does not help. If you remove `../`, then `....//` turns into `../`. The safe way has three steps:

```python
base = Path("/srv/files").resolve()
wanted = (base / name).resolve()       # works out every .. and every link
if not wanted.is_relative_to(base):
    sys.exit("not allowed")
```

Do not compare with `startswith` on text: `/srv/files-secret` begins with `/srv/files` too. And do not forget that `base / "/etc/passwd"` is `/etc/passwd`: a complete path on the right side wins.

## Walkthrough
1. `len(open("logs/auth.log").readlines())` is 13
2. The second `read()` gives 0 characters
3. `head.py`: `enumerate(f, start=1)`, stop after 5, `line.rstrip()`
4. `failed.py`: two files in one `with`, the second with mode `"w"`
5. `journal.py`: mode `"a"`, and `+ "\n"`
6. `conf.py`: skip comments, `split("=", 1)`, strip both parts
7. `show.py`: `if not path.exists(): sys.exit(...)`
8. `open("logs/crew.txt", encoding="latin-1").read()`: Zoë Barker
9. `biggest.py`: `rglob("*")`, `is_file()`, and `max` with `st_size`
10. `lower.py`: `path.rename(path.with_suffix(".log"))`, then run it on `archive`
11. `python3 serve.py ../private/salaries.txt`
12. `serve.py`: `resolve()` and `is_relative_to()`

## Further reading
- [Reading and writing files, in the Python Tutorial](https://docs.python.org/3.12/tutorial/inputoutput.html#reading-and-writing-files)
- [pathlib: all methods](https://docs.python.org/3.12/library/pathlib.html)
- [CWE-22: path traversal](https://cwe.mitre.org/data/definitions/22.html)
