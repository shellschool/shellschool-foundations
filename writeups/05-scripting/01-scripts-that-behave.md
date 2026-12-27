# Scripts that behave

Run scripts the right way, read their exit codes, and turn a script that lies about success into one you can trust.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/01-scripts-that-behave) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Run it right

### 1. Run `./scripts/report.sh`. It does not start. Which exit code does it leave in `$?`?

To run a file as a program, Linux needs two things: a first line that names the interpreter, and the **x** permission. Without the permission the shell finds the file but refuses to start it, and says so with a special exit code.

- Run the script first. Then ask for the exit code straight away, before any other command.
- The code is in `$?`. Read it with `echo $?`. It is the code for "found, but not allowed to run".

**Answer:** `126`

### 2. Make `report.sh` runnable and run it

`chmod +x` gives the file the execute permission. `ls -l` shows it as an **x** in the first column. After that, `./` in front of the name tells the shell to look for it in this folder.

```
chmod +x scripts/report.sh
./scripts/report.sh
```

### 3. Run a program that does not exist, like `crane-status`. Which exit code means not found?

When the shell cannot find a command anywhere in your PATH, it prints "command not found" and sets its own exit code for that case. Scripts check for it to see whether a tool is installed.

- Type a name that is not a program, then `echo $?`.
- Try `crane-status`, then read `$?` on the next line.

**Answer:** `127`

### 4. Run `settings.sh` once with `bash` and once with `source`. After which one does `echo $SITE` print berth4?

`bash file` and `./file` start a **new** shell. It reads the file and forgets everything when it ends. `source file`, or its short form `. file`, runs the lines in **your** shell, so the variables stay.

- Run `bash scripts/settings.sh`, then `echo $SITE`. Then try the other way.
- After `bash`, the variable was set in a shell that has already ended.

**Answer:** `source`

### 5. Run `scripts/args.sh "berth 4" crane`, with the quotes. How many arguments does it count?

Inside a script, `$#` is the number of arguments and `"$@"` is all of them, each one kept whole. What counts as one argument is decided when you type the command: quotes hold words together.

- Run it exactly as written, quotes included, and read the second line.
- The quotes turn `berth 4` into one argument.

**Answer:** `2`

### 6. Run `scripts/backup.sh`. It says it finished. What is its exit code?

A script ends with the exit code of its **last** command, unless it calls `exit` itself. When the last line is an `echo`, the code says success, whatever happened before.

- Run `scripts/backup.sh`, then `echo $?`. Read the error above the message too.
- The copy failed, but `echo` worked, and that was the last command.

**Answer:** `0`

### 7. Make `backup.sh` stop at the first failure, then run it again

`set -e` stops a script at the first command that fails. Together with `-u` for unset variables and `-o pipefail` for pipelines, it is called strict mode, and it belongs under the shebang of almost every script.

```
sed -i '2i set -euo pipefail' scripts/backup.sh
./scripts/backup.sh
```

### 8. Now `backup.sh` admits the problem. Which exit code does it give this time?

With `set -e`, a script that stops early hands on the exit code of the command that failed. `cp` uses 1 for "could not copy".

- Run the script again and read `$?` right after it.
- It is the code that cp gave when it failed.

**Answer:** `1`

## Find mistakes early

### 9. Check `broken.sh` without running it. On which line does bash give up?

`bash -n` reads a script and checks the grammar without running a single line. It reports the line where bash noticed the problem. For a missing closing word, that is often the end of the file.

- Use bash with the option that only reads.
- `bash -n scripts/broken.sh`, and read the number after "line".

**Answer:** `line 8`

### 10. Repair `broken.sh` so that `bash -n` is silent, then run it

Every `if` ends with `fi`, every `do` with `done`, every `case` with `esac`. Indentation shows where a block should end, but bash only reads the words.

```
sed -i '6a fi' scripts/broken.sh
bash -n scripts/broken.sh
./scripts/broken.sh
```

### 11. `greet.sh` greets nobody. Watch it with `bash -x`, then compare with the script. Which variable name is wrong?

`bash -x` prints every command before it runs, with the variables already replaced by their values. When a value is empty where it should not be, compare that line with the script.

- Run `bash -x scripts/greet.sh` and look at the line that starts with `+ echo`. Then `cat scripts/greet.sh`.
- The script sets one name and prints another.

**Answer:** `NAEM`

### 12. Add `set -u` to `greet.sh`, so that a typo like this stops the script with an error

`set -u` turns an unset variable into an error. Instead of printing an empty greeting, the script stops and names the variable it could not find. Default values like `${1:-crew}` still work.

```
sed -i '2i set -euo pipefail' scripts/greet.sh
./scripts/greet.sh
```

## A second pair of eyes

### 13. Install `shellcheck` and let it read `report.sh`

**ShellCheck** reads a script and lists the problems it sees, each with a code and an explanation. It is a package, so install it first with apt.

```
sudo apt install -y shellcheck
shellcheck scripts/report.sh
```

### 14. Fix `report.sh` until `shellcheck` finds nothing at all

ShellCheck asks for two changes here. Backticks become `$( )`, which is easier to read and can be nested. Variables get double quotes, so that spaces and stars in their values stay as they are.

```
printf '#!/bin/bash\n# A short report about this server\nhost=$(hostname)\ndisk=$(df -h /srv | tail -1)\necho "Report for $host"\necho "$disk"\n' > scripts/report.sh
shellcheck scripts/report.sh
```
