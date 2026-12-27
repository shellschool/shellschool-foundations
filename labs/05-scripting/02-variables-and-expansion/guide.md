# Quotes decide
## assign > Variables and assignment
An assignment is one word: name, `=`, value, with no spaces. A value with a space in it needs quotes, or bash ends the assignment at the space and runs the rest as a command. Double quotes around the `$` keep the value whole when you use it.
? First store the value, then print a sentence that uses it.
? `place="berth 4"`. Then `echo` a sentence with `$place` inside double quotes.
? `place="berth 4"`, then `echo "Ship goes to $place"`.
! place="berth 4"
! echo "Ship goes to $place"
~ cmd /^place\s+=/: With spaces around `=`, bash runs a command called place. Write `place="berth 4"` as one word.
~ cmd /^place=berth 4/: Without quotes the assignment ends at the space, and bash tries to run `4`. Put quotes around the value.
~ cmd /^echo\s+'[^']*\$place/: Single quotes print `$place` as it is. Use double quotes.
## single > Quotes
Double quotes let bash replace variables and `$( )`, but keep spaces. Single quotes switch off every kind of expansion: what you type is exactly what you get. Use them for text with a `$` that must stay a `$`, like prices or regex patterns.
? Run both commands and compare. One of them replaces `$USER` with your name.
? Single quotes leave everything as typed.
? `echo 'Hello $USER'` prints **Hello $USER**.
~ ans Hello learner: That is what the double quotes print. Look at the line from the single quotes.
~ ans Hello: Run `echo 'Hello $USER'` and copy the whole line it prints.
## count > Word splitting
The script uses `$report` without quotes. bash replaces it with the value and then splits that value at every space, so `wc` receives several file names instead of one. Each one that does not exist gets its own error.
? Run the command with the quotes, exactly as written, and count the lines that say No such file.
? The path has two spaces in it. How many pieces does that make?
? `/srv/reports/berth`, `4` and `summary.txt`: **3** names.
! ./scripts/lines.sh "/srv/reports/berth 4 summary.txt"
~ ans 1: You gave the script one argument, but the script splits it again. Count the "No such file" lines.
~ ans 2: Count the pieces between the spaces once more, the first one included.
~ ans 0: Run `scripts/lines.sh "/srv/reports/berth 4 summary.txt"` and read what wc prints.
## quotefix > Word splitting
Quotes around the variable stop the splitting: `"$report"` stays one word, spaces and all. ShellCheck reports the unquoted form as SC2086. Quoting every `$` is the habit that prevents a whole family of bugs.
? The quotes on the command line were right. The problem is inside the script.
? Change `wc -l $report` to `wc -l "$report"`.
? Make the last line `wc -l "$report"`, save, then run `scripts/lines.sh "/srv/reports/berth 4 summary.txt"`. It prints 6 and the name.
! sed -i 's/ \$report$/ "$report"/' scripts/lines.sh
! ./scripts/lines.sh "/srv/reports/berth 4 summary.txt"
~ if has(/home/learner/scripts/lines.sh, /wc -l "\$\{?report\}?"/): The quotes are in. Run it again with the same path.
~ if has(/home/learner/scripts/lines.sh, /report="\$1"/): Quoting the assignment does not help here: an assignment never splits. Quote the `$report` on the `wc` line.
~ cmd /^\S*lines\.sh\s+\/srv\/reports\/berth 4/: Without quotes on the command line the path is three arguments already. Keep `"..."` around it.
## subst > Command substitution
`$( )` runs a command and gives you its output as text, ready to store in a variable. Many tools print extra things around the value. `wc -l file` adds the file name, but with `< file` it reads its input and prints the number alone.
? Store the output of a `wc -l` in `n` with `n=$( ... )`, then `echo "$n"`.
? If the name comes out too, give wc the file with `<` instead of as an argument.
? `n=$(wc -l < logs/crane-2026-12-02.log)`, then `echo "$n"` prints 7.
! n=$(wc -l < logs/crane-2026-12-02.log)
! echo "$n"
~ cmd /^n=\$\(\s*wc -l [^<]/: With a file name, wc prints the name as well. Write `wc -l < logs/crane-2026-12-02.log` to get only the number.
~ cmd /^n=\s*wc/: That runs wc with n set for it. Wrap the command: `n=$(wc -l < logs/crane-2026-12-02.log)`.
~ cmd /^n=`/: Backticks work, but the task asks for `$( )`, which is easier to read and nest.
## math > Arithmetic
`$(( ))` does the sum and gives the result as text. bash only knows whole numbers: a division drops whatever is left over, without rounding. The rest is available with `%`.
? Work it out in your head first, then let bash do it.
? 21 + 19 + 24 is 64, and 64 / 3 is not a whole number. bash cuts off the part after the point.
? `echo $(( (21 + 19 + 24) / 3 ))` prints **21**.
~ ans 21.33: bash has no decimals. Run the command and see.
~ ans 21.3: bash has no decimals. Run the command and see.
~ ans 22: bash does not round up, it cuts off. Run the command.
~ ans 64: That is the sum. The division by 3 comes after it.
## octal > Arithmetic
For bash, a number that starts with 0 is octal, base 8, where 8 and 9 do not exist. Months and days like 08 and 09 then break the sum. `10#$m` says that the number is base 10, whatever it starts with.
? Run the script with the date and read the error. Then look at the line with `$((`.
? Put `10#` straight in front of `$m` inside the `$(( ))`.
? The line becomes `next=$(( 10#$m % 12 + 1 ))`. Then `scripts/nextmonth.sh 2026-08-15` prints next month: 9.
! sed -i 's/\$(( \$m/$(( 10#$m/' scripts/nextmonth.sh
! ./scripts/nextmonth.sh 2026-08-15
~ if has(/home/learner/scripts/nextmonth.sh, /10#/): The base is set. Run `scripts/nextmonth.sh 2026-08-15` again.
~ cmd /nextmonth\.sh\s+2026-0?[1-7]-/: Months before August work by luck. Try 2026-08-15, where the 08 is a problem.
## strip > Removing patterns
`%` removes a pattern from the end of the value, `#` from the start. One sign takes the shortest match, two signs the longest. With `%%-*` the longest match of "a dash and anything after it" starts at the first dash.
? Set the variable, then run the `echo`.
? `%%` removes the longest match from the end. Where does the longest "-anything" begin?
? It begins at the first dash, so **crane** is left.
~ ans crane-2026-12: That is `${f%-*}` with one `%`, the shortest match. Two signs take the longest.
~ ans 2026-12-02.log: That would be `${f#*-}`, cutting the front. `%` cuts the end.
~ ans crane-2026-12-02: That is `${f%.log}`. Run the command with `%%-*`.
## rename > Removing patterns
`${f%.log}` is the name without its extension, so `"${f%.log}.txt"` is the new name. No `sed`, no `basename`, no typing mistakes, and with quotes it works for names with spaces too.
? Store the old name in `f`, then `mv` it to a name built from `$f`.
? The new name is `"${f%.log}.txt"`. From your home folder the old one is `logs/gate-2026-12-02.log`.
? `f=logs/gate-2026-12-02.log`, then `mv "$f" "${f%.log}.txt"`.
! f=logs/gate-2026-12-02.log
! mv "$f" "${f%.log}.txt"
~ cmd /^mv\s+\S+\s+\S*gate-2026-12-02\.txt/: That works, but the point is to build the new name from the old one with `${f%.log}`.
~ if exists(/home/learner/logs/gate-2026-12-02.txt): The file has its new name. Do it with `mv "$f" "${f%.log}.txt"` so the task counts. Rename it back first.
## where > Removing patterns
`${1%/*}` cuts the last slash and everything after it, which leaves the folder. `${1##*/}` cuts everything up to the last slash, which leaves the file name. Both run inside bash, so they are fast even in a loop over thousands of paths.
? Create the file with two `echo` lines, one for the folder and one for the name. `$1` is the path.
? The folder is `${1%/*}`, the name is `${1##*/}`.
? Write `#!/bin/bash`, `echo "folder: ${1%/*}"` and `echo "file: ${1##*/}"` into `scripts/where.sh`, then run `bash scripts/where.sh /srv/manifests/2026/today.csv`.
! printf '#!/bin/bash\necho "folder: ${1%%/*}"\necho "file: ${1##*/}"\n' > scripts/where.sh
! bash scripts/where.sh /srv/manifests/2026/today.csv
~ if has(/home/learner/scripts/where.sh, /basename|dirname/): The task is to do it without those programs. Use `${1%/*}` and `${1##*/}`.
~ cmd /^\.?\/?scripts\/where\.sh/: If it says Permission denied, run it with `bash scripts/where.sh ...` or `chmod +x` it first.
~ if has(/home/learner/scripts/where.sh, /\$\{1#\*\/\}/): One `#` removes only up to the first slash. Use `##` for the longest match.
## code > Default values
`${1:?message}` stops a script that got no argument, with the name and your message, before it does anything wrong. `^^` turns the code to capitals, `${code// /}` removes every space, and substrings cut out the owner (4 letters) and the serial number.
? Start with `code=${1:?usage: code.sh CONTAINER}`. Then change `code` step by step: capitals, no spaces.
? `code=${code^^}` and `code=${code// /}`. Then the owner is `${code:0:4}` and the serial `${code:4}`.
? Lines: `#!/bin/bash`, `code=${1:?usage: code.sh CONTAINER}`, `code=${code^^}`, `code=${code// /}`, `echo "$code owner=${code:0:4} serial=${code:4}"`. Run `bash scripts/code.sh "hlxu 448120"` and `bash scripts/code.sh`.
! printf '#!/bin/bash\ncode=${1:?usage: code.sh CONTAINER}\ncode=${code^^}\ncode=${code// /}\necho "$code owner=${code:0:4} serial=${code:4}"\n' > scripts/code.sh
! bash scripts/code.sh "hlxu 448120"
! bash scripts/code.sh
~ cmd /code\.sh\s+hlxu 448120/: Without quotes the code is two arguments, and `$1` is only hlxu. Write `"hlxu 448120"`.
~ if has(/home/learner/scripts/code.sh, /\$\{1:-/): `:-` gives a default and carries on. `:?` is the one that stops with a message.
~ if exists(/home/learner/scripts/code.sh) && !has(/home/learner/scripts/code.sh, /\$\{1:\?/): The script also needs `${1:?...}`, so that it refuses to run without a code.
## export > Environment and export
A plain assignment makes a shell variable, which stays in your shell. A script is a new process and only gets a copy of the **environment**. `export` moves the variable there. Note that the script itself uses `${HARBOUR_SITE:-unknown}` as a default.
? Set the variable and run the script first, to see it fail.
? One word in front of the assignment puts the variable into the environment.
? `HARBOUR_SITE=berth4`, `scripts/site.sh` (unknown), then `export HARBOUR_SITE`, and `scripts/site.sh` prints site is berth4.
! HARBOUR_SITE=berth4
! ./scripts/site.sh
! export HARBOUR_SITE
! ./scripts/site.sh
~ cmd /^source\s+\S*site\.sh|^\.\s+\S*site\.sh/: Sourcing runs it in your own shell, so it sees everything. The task is to hand the value to a child process: use `export`.
~ cmd /^export\s+\$/: `export` wants the name, without the `$`: `export HARBOUR_SITE`.
## printfv > declare, readonly and printf -v
`printf -v name` stores the formatted text in a variable instead of printing it. `%02d` pads a number to two digits with zeros, which is how you build file names that sort well, like BERTH-04 before BERTH-10.
? The format is `'BERTH-%02d'` and the number is 4.
? `printf -v label 'BERTH-%02d' 4`, then `echo "$label"`.
? `printf -v label 'BERTH-%02d' 4` stores it. `echo "$label"` prints BERTH-04.
! printf -v label 'BERTH-%02d' 4
! echo "$label"
~ cmd /^label=\$\(printf/: That works too, but it starts a subshell. The task asks for `printf -v label ...`.
~ cmd /^printf\s+'BERTH/: That prints it. Put `-v label` before the format to store it instead.
## ro > declare, readonly and printf -v
`readonly` locks a variable: no new value, no `unset`, until the shell ends. Scripts use it for settings that must not change halfway, like the port or the folder a cleanup is allowed to touch.
? `readonly PORT=4`, then try to assign a new value.
? Read the end of the error line, after the name.
? `readonly PORT=4; PORT=5` prints bash: PORT: **readonly variable**.
~ ans PORT: That is the name in the middle. What comes after it?
~ ans 5: The new value was refused. Copy the end of the message.
~ ans 4: That is the value it keeps. The task asks for the message.
