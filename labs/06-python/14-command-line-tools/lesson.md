# Command-line tools

## What you'll learn
- How to give a program options, like real Linux commands have them
- How to work together with pipes and scripts
- How to make a command of your own
- How to start other programs, without opening a hole

## What makes a good tool
Think of commands that you like, such as `grep`. They have things in common:

- `-h` or `--help` explains them.
- Options change what they do, with sensible defaults.
- They read a file or a pipe.
- Data goes to the normal output, messages to the error output.
- The exit code says how it ended.

With this, people can use your tool without asking you, and programs can use it too.

## argparse
Until now you took `sys.argv` apart yourself. The module **argparse** does it for you, checks everything, and writes the help.

```python
import argparse

parser = argparse.ArgumentParser(description="Paint a crane.")
parser.add_argument("crane", type=int, help="number of the crane")
parser.add_argument("-c", "--colour", default="green", help="which colour (default: %(default)s)")
parser.add_argument("-q", "--quiet", action="store_true", help="say nothing")
args = parser.parse_args()

print(args.crane, args.colour, args.quiet)
```

| You see | It is |
|---|---|
| A name without dashes | An **argument**. It is required, and its place counts |
| A name with dashes | An **option**. You may leave it out, and the order does not matter |

| You write | Does |
|---|---|
| `type=int` | Makes a number of it, or ends with an error message |
| `default=5` | The value when the option is missing |
| `action="store_true"` | A switch without a value |
| `choices=["m", "ft"]` | Only these are allowed |
| `metavar="N"` | The name of the value in the help |
| `nargs="?"` | The argument may be missing |
| `nargs="+"` | One or more, as a list |

The result has an attribute for each: the long name without dashes, and `-` inside becomes `_`. So `--dry-run` is `args.dry_run`.

Wrong use ends with a short message and exit code **2**. You do not have to write anything for it.

## Help is part of the tool
`description=` is the sentence at the top, `help=` stands next to each argument. `%(default)s` fills in the default value. Many people use the docstring of the file as the description: `description=__doc__`.

Write the help for a colleague at three in the morning. What does it do, what does it need, what do the exit codes mean?

## Pipes
A tool that reads standard input fits into a pipe:

```python
if args.file == "-":
    lines = sys.stdin.readlines()
else:
    with open(args.file) as f:
        lines = f.readlines()
```

A single `-` for "standard input" is an old habit of Linux tools. With `nargs="?", default="-"` it also works without any name.

## Two outputs and a code
| Channel | For | In Python |
|---|---|---|
| Normal output | The data | `print(...)` |
| Error output | Messages, warnings, progress | `print(..., file=sys.stderr)` |
| Exit code | A number for scripts | `sys.exit(number)` |

Search tools have a custom that comes from `grep`: something found, nothing found, and trouble are three different codes. In `grep`, 0 means found. Security checks often turn it round: 0 means "nothing to worry about", 1 means "look at this", 2 means "I could not do my work". Choose one and write it into the help.

A useful pattern: the function `main()` returns the code, and the last line hands it over:

```python
if __name__ == "__main__":
    sys.exit(main())
```

For other programs, add an option like `--json`. Then nobody has to take your lines apart with patterns. Print valid JSON in every case, also when the list is empty.

## Commands inside a tool
`git add`, `git commit`, `git log`: big tools have **subcommands**, each with its own arguments.

```python
commands = parser.add_subparsers(dest="command", required=True)
paint = commands.add_parser("paint", help="paint a crane")
paint.add_argument("crane")
commands.add_parser("status", help="show all cranes")

args = parser.parse_args()
if args.command == "paint":
    ...
```

## A command of your own
Three things turn a file into a command:

1. The first line `#!/usr/bin/env python3`
2. The permission to execute: `chmod +x tool`
3. A place that the shell knows: a folder in `PATH`

The place for your own commands is `~/bin`. `export PATH="$HOME/bin:$PATH"` adds it for this session. Put the line into `~/.bashrc` to keep it. The ending `.py` is not needed for a command.

## Start other programs
The module **subprocess** starts other programs and gives you their output:

```python
import subprocess
result = subprocess.run(["uname", "-r"], capture_output=True, text=True)
print(result.stdout.strip(), result.returncode)
```

The command is a **list**: the program, then each argument by itself. The list goes to the program directly, without a shell.

`os.system(text)` and `shell=True` are different: they give one text to a shell, and the shell understands `;`, `|`, `$( )` and more. If a part of this text comes from outside, a stranger can add his own commands. This is **command injection**, CWE-78, part of "Injection" in the OWASP Top 10.

| Input | `os.system("echo " + text)` runs |
|---|---|
| `hello` | `echo hello` |
| `hello; whoami` | `echo hello`, and then `whoami` |

Do not try to filter dangerous signs. There are always more than you think. Use a list. If the text could begin with a dash, the program might take it for an option: `grep` has `-e` for "here comes the pattern", and many tools understand `--` as "no more options".

## Walkthrough
1. `python3 tides.py -h`: the default is 3 days
2. `parser.add_argument("file")`, then count
3. `-t`, `--threshold` with `type=int, default=5`, and a `Counter`
4. `description=` and two times `help=`
5. `nargs="?", default="-"`, and `sys.stdin`
6. `return 1 if found else 0`, and `except OSError` with `return 2`
7. `--json` and `-v` with `action="store_true"`
8. `mkdir -p ~/bin`, copy, `chmod +x`, `export PATH="$HOME/bin:$PATH"`
9. `hosts.py`: `add_subparsers`
10. `python3 look.py 'root logs/auth.log; id #'`
11. `subprocess.run(["grep", "-e", word, "logs/auth.log"])`
12. An option that does not exist: code 2

## Further reading
- [argparse tutorial](https://docs.python.org/3.12/howto/argparse.html)
- [subprocess, with a part about security](https://docs.python.org/3.12/library/subprocess.html)
- [Command Line Interface Guidelines](https://clig.dev/)
- [CWE-78: command injection](https://cwe.mitre.org/data/definitions/78.html)
