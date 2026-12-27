# Scripts that behave

## What you'll learn
- Three ways to run a script, and why they behave differently
- What exit codes say, and how a script can lie with one
- Strict mode: stop at the first error and at the first typo
- How to find mistakes before a script runs

## Running a script
| Command | What happens |
|---|---|
| `./backup.sh` | Runs it as a program. Needs the x permission and a shebang |
| `bash backup.sh` | A new bash reads the file. No x permission needed |
| `source settings.sh` or `. settings.sh` | Your own shell runs the lines. Variables and `cd` stay |

The first line, `#!/bin/bash`, is the **shebang**. It tells Linux which program reads the rest. `#!/usr/bin/env bash` does the same, but looks for bash in your `PATH`, which helps on systems where bash lives elsewhere.

A script that is run gets its own copy of the shell. Whatever it sets disappears when it ends. That is why settings files are **sourced**, and real programs are **run**.

## Exit codes
Every command ends with a number in `$?`. Zero means success. Anything from 1 to 255 means some kind of failure.

| Code | Usually means |
|---|---|
| 0 | Success |
| 1 | General failure |
| 2 | Wrong use, like a bad option or a syntax error |
| 126 | Found, but cannot be started, for example no x permission |
| 127 | Command not found |
| 130 | Stopped with Ctrl+C (128 + signal 2) |

A script returns the code of the **last** command it ran, unless it calls `exit` with a number. If the last line is an `echo`, the script reports success even when everything before it failed. Cron, other scripts and your colleagues all believe that code.

`cmd && echo ok || echo failed` reacts to the code on the same line.

## Arguments
| Inside a script | Is |
|---|---|
| `$0` | The name the script was started with |
| `$1` to `$9`, `${10}` | The arguments |
| `$#` | How many there are |
| `"$@"` | All of them, each one kept whole |
| `$*` | All of them as one text |

Quotes on the command line decide what one argument is: `./args.sh "berth 4" crane` gives two, without the quotes it gives three. Inside the script, always write `"$@"` with quotes.

## Strict mode
```bash
#!/bin/bash
set -euo pipefail
```
| Option | Effect |
|---|---|
| `-e` | Stop as soon as a command fails |
| `-u` | Treat an unset variable as an error, not as empty text |
| `-o pipefail` | A pipeline fails when any part of it fails, not only the last |
| `-x` | Print every command before it runs (for debugging) |

`-e` ignores failures that the script tests on purpose: in `if`, after `||` and `&&`, and with `!`. Write `cmd || true` when a failure is fine.

## Checking before running
| Command | Does |
|---|---|
| `bash -n script.sh` | Reads the script for syntax errors and runs nothing |
| `bash -x script.sh` | Runs it and shows each line, with the values filled in |
| `set -x` and `set +x` | Trace only part of a script |

`bash -n` reports the line where bash noticed the problem. For a missing `fi` or `done` that is often the end of the file, so look upwards from there.

## Linting
**ShellCheck** reads a script and explains what can go wrong, with a code like SC2086 for each finding and a page about it on its wiki. It is not installed here yet: `sudo apt install shellcheck`.

| Common finding | Fix |
|---|---|
| SC2086, quote to prevent word splitting | `"$var"` instead of `$var` |
| SC2006, legacy backticks | `$(cmd)` instead of `` `cmd` `` |
| SC2164, cd may fail | `cd /dir \|\| exit` |
| SC2034, variable appears unused | Remove it, or fix the typo where you meant it |
| SC2154, referenced but not assigned | Usually a typo in a name |

Run it on every script before you trust it, the same way you would let a colleague read it.

## Walkthrough
1. `./scripts/report.sh` says Permission denied, and `echo $?` prints 126. `chmod +x scripts/report.sh` fixes it.
2. `crane-status; echo $?` prints 127.
3. `bash scripts/settings.sh; echo $SITE` prints nothing. `source scripts/settings.sh; echo $SITE` prints berth4.
4. `scripts/args.sh "berth 4" crane` counts 2 arguments.
5. `scripts/backup.sh; echo $?` shows the cp error, Backup finished, and 0. After `set -euo pipefail` it stops after the error and exits with 1.
6. `bash -n scripts/broken.sh` complains about line 8. Add `fi` after the second `echo` inside the `if`.
7. `greet.sh` sets NAME but prints NAEM. With `set -u` the script stops with "NAEM: unbound variable". Fix the name.
8. `sudo apt install shellcheck`, then `shellcheck scripts/report.sh`. Replace the backticks with `$(hostname)` and quote both variables.
