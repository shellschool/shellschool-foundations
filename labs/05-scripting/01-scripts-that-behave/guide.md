# Run it right
## perm > Running a script
To run a file as a program, Linux needs two things: a first line that names the interpreter, and the **x** permission. Without the permission the shell finds the file but refuses to start it, and says so with a special exit code.
? Run the script first. Then ask for the exit code straight away, before any other command.
? The code is in `$?`. Read it with `echo $?`. It is the code for "found, but not allowed to run".
? `./scripts/report.sh`, then `echo $?`. It prints **126**.
~ ans 127: That one means not found. This file exists, it just may not run. Read `$?` right after the failed start.
~ ans 1: Close, but the shell has a special code for "found, not executable". Run `echo $?` straight after the script.
~ ans 0: 0 means success, and the script did not start. Run `./scripts/report.sh` first, then `echo $?`.
## run > Running a script
`chmod +x` gives the file the execute permission. `ls -l` shows it as an **x** in the first column. After that, `./` in front of the name tells the shell to look for it in this folder.
? Change the permission with `chmod`, then start it the same way as before.
? `chmod +x scripts/report.sh`
? `chmod +x scripts/report.sh`, then `./scripts/report.sh`.
! chmod +x scripts/report.sh
! ./scripts/report.sh
~ cmd /^chmod 777/: That works, but it also lets everybody change the script. `chmod +x` or `chmod 755` is enough.
~ cmd /^bash \S*report\.sh/: That runs it without the permission. The task is to make the file itself runnable.
~ if mode(/home/learner/scripts/report.sh, 755): It is runnable now. Start it with `./scripts/report.sh`.
## nf > Exit codes
When the shell cannot find a command anywhere in your PATH, it prints "command not found" and sets its own exit code for that case. Scripts check for it to see whether a tool is installed.
? Type a name that is not a program, then `echo $?`.
? Try `crane-status`, then read `$?` on the next line.
? `crane-status; echo $?` prints **127**.
~ ans 126: That is "found but not allowed". This program does not exist at all.
~ ans 1: Run the missing program and read `$?` straight after it.
## src > Running a script
`bash file` and `./file` start a **new** shell. It reads the file and forgets everything when it ends. `source file`, or its short form `. file`, runs the lines in **your** shell, so the variables stay.
? Run `bash scripts/settings.sh`, then `echo $SITE`. Then try the other way.
? After `bash`, the variable was set in a shell that has already ended.
? With **source**: `source scripts/settings.sh`, then `echo $SITE` prints berth4.
! source scripts/settings.sh
~ ans bash: After `bash scripts/settings.sh` the variable lived in another shell that ended. Try `echo $SITE` after each one.
~ ans ./settings.sh: That starts a new shell too, and it needs the x permission. Try `source`.
## args > Arguments
Inside a script, `$#` is the number of arguments and `"$@"` is all of them, each one kept whole. What counts as one argument is decided when you type the command: quotes hold words together.
? Run it exactly as written, quotes included, and read the second line.
? The quotes turn `berth 4` into one argument.
? `scripts/args.sh "berth 4" crane` prints "You gave me **2** arguments".
~ ans 3: That is what happens without the quotes. Type them: `"berth 4"`.
## lie > Exit codes
A script ends with the exit code of its **last** command, unless it calls `exit` itself. When the last line is an `echo`, the code says success, whatever happened before.
? Run `scripts/backup.sh`, then `echo $?`. Read the error above the message too.
? The copy failed, but `echo` worked, and that was the last command.
? `scripts/backup.sh; echo $?` prints **0**. The script lies.
~ ans 1: That would be honest. Run it and read `$?`: the last command was an echo that worked.
## strict > Strict mode
`set -e` stops a script at the first command that fails. Together with `-u` for unset variables and `-o pipefail` for pipelines, it is called strict mode, and it belongs under the shebang of almost every script.
? Add one line under `#!/bin/bash`, save, and run the script again.
? The line is `set -euo pipefail`. You can edit the file in the Text Editor or with nano.
? Put `set -euo pipefail` on line 2 of `scripts/backup.sh`, then run `./scripts/backup.sh`. It now stops after the cp error.
! sed -i '2i set -euo pipefail' scripts/backup.sh
! ./scripts/backup.sh
~ if has(/home/learner/scripts/backup.sh, /^set -[a-z]*e/m): The line is in the file. Run `./scripts/backup.sh` again and look at the last line it prints.
~ cmd /^set -e/: That changes your own shell, not the script. Write the line into `backup.sh`.
## now > Exit codes
With `set -e`, a script that stops early hands on the exit code of the command that failed. `cp` uses 1 for "could not copy".
? Run the script again and read `$?` right after it.
? It is the code that cp gave when it failed.
? `./scripts/backup.sh; echo $?` prints **1**.
~ ans 0: That was before the fix. Run it again with `set -e` in the file.
# Find mistakes early
## syn > Checking before running
`bash -n` reads a script and checks the grammar without running a single line. It reports the line where bash noticed the problem. For a missing closing word, that is often the end of the file.
? Use bash with the option that only reads.
? `bash -n scripts/broken.sh`, and read the number after "line".
? It complains about **line 8**: unexpected end of file. An `if` is still open.
! bash -n scripts/broken.sh
~ ans 4: That is where the `if` starts. bash only notices the problem at the end of the file. Read the message.
~ ans 7: Read the message of `bash -n scripts/broken.sh`: it names the line after the last one.
## fix > Checking before running
Every `if` ends with `fi`, every `do` with `done`, every `case` with `esac`. Indentation shows where a block should end, but bash only reads the words.
? Find the `if` and decide which lines belong inside it.
? Add a line with `fi` after the second echo, before `echo "checked"`.
? Add `fi` on its own line after `echo "Time to rotate it"`. Then `bash -n scripts/broken.sh` prints nothing, and `./scripts/broken.sh` runs.
! sed -i '6a fi' scripts/broken.sh
! bash -n scripts/broken.sh
! ./scripts/broken.sh
~ if has(/home/learner/scripts/broken.sh, /^fi/m): The `fi` is there. Check with `bash -n scripts/broken.sh`, then run it.
## trace > Checking before running
`bash -x` prints every command before it runs, with the variables already replaced by their values. When a value is empty where it should not be, compare that line with the script.
? Run `bash -x scripts/greet.sh` and look at the line that starts with `+ echo`. Then `cat scripts/greet.sh`.
? The script sets one name and prints another.
? It sets NAME, but prints **NAEM**.
~ ans NAME: That is the one it sets. Look closely at the one it prints.
## nounset > Strict mode
`set -u` turns an unset variable into an error. Instead of printing an empty greeting, the script stops and names the variable it could not find. Default values like `${1:-crew}` still work.
? Add the option under the shebang and run the script.
? `set -u` on line 2, or the full `set -euo pipefail`.
? Put `set -euo pipefail` on line 2 of `scripts/greet.sh`, then run `./scripts/greet.sh`. It stops with "NAEM: unbound variable".
! sed -i '2i set -euo pipefail' scripts/greet.sh
! ./scripts/greet.sh
~ if has(/home/learner/scripts/greet.sh, /^set -[a-z]*u/m): The option is in. Run `./scripts/greet.sh` to see what it does with the typo.
# A second pair of eyes
## lint > Linting
**ShellCheck** reads a script and lists the problems it sees, each with a code and an explanation. It is a package, so install it first with apt.
? Install it with apt, which needs sudo. Then give it the script.
? `sudo apt install shellcheck`, password shellschool.
? `sudo apt install -y shellcheck`, then `shellcheck scripts/report.sh`.
! sudo apt install -y shellcheck
! shellcheck scripts/report.sh
~ cmd /^apt install/: Installing needs root. Put `sudo` in front.
~ cmd /^shellcheck/: Read what it says. Every finding has a code that you can look up.
## clean > Linting
ShellCheck asks for two changes here. Backticks become `$( )`, which is easier to read and can be nested. Variables get double quotes, so that spaces and stars in their values stay as they are.
? Change the line with the backticks first, then add quotes where ShellCheck points.
? `host=$(hostname)`, `echo "Report for $host"` and `echo "$disk"`.
? The script becomes: `host=$(hostname)`, `disk=$(df -h /srv | tail -1)`, `echo "Report for $host"`, `echo "$disk"`. Then `shellcheck scripts/report.sh` prints nothing.
! printf '#!/bin/bash\n# A short report about this server\nhost=$(hostname)\ndisk=$(df -h /srv | tail -1)\necho "Report for $host"\necho "$disk"\n' > scripts/report.sh
! shellcheck scripts/report.sh
~ if has(/home/learner/scripts/report.sh, /`/): The backticks are still there. Use `$(hostname)`.
~ if has(/home/learner/scripts/report.sh, /echo [^"]*\$/): One `echo` still has an unquoted variable.
