# Loops that count
## months > Loops over a list
A brace range like `{01..12}` is filled in by the shell before anything runs. The leading zero tells bash to pad every number to the same width, which keeps the folders in the right order when you list them.
? A `for` loop over a brace range does it, and so does a single `mkdir` with braces.
? `for m in {01..12}; do mkdir -p "archive/2026-$m"; done`
? `mkdir -p archive/2026-{01..12}`, then `ls archive` shows twelve folders.
! for m in {01..12}; do mkdir -p "archive/2026-$m"; done
! ls archive
~ if exists(/home/learner/archive/2026-9): Those names have one digit, like `2026-9`, and sort as 1, 10, 11, 12, 2. Write the range as `{01..12}` and remove the others with `rmdir archive/2026-?`.
~ cmd /\{1\.\.12\}/: `{1..12}` gives 1 to 12 without padding. Write `{01..12}`.
~ cmd /\{01\.\.\$/: Brace ranges cannot use variables. Write the numbers, or use a C-style loop.
## shift > Counting loops
A C-style `for` has three parts: where to start, when to stop and how to step. Here the step is 45, and the test `m<480` stops it before the end of the shift.
? Start at `m=0`, stop while `m<480`, step with `m+=45`, and count the rounds.
? `n=0; for (( m=0; m<480; m+=45 )); do (( n++ )); done; echo $n`
? The checks fall at 0, 45, 90 ... 450, which is **11** checks.
~ ans 10: 480 divided by 45 is 10 and a bit, but the check at minute 0 counts too. Run the loop.
~ ans 12: Minute 495 is after the shift. Run the loop and count.
# Loops over files
## words > Loops over files
`$(ls)` hands the loop plain text, and the shell splits unquoted text at every space. A name like `crane 1.txt` becomes two rounds. The square brackets show where each round starts and ends.
? Run the loop exactly as written and count the lines in brackets.
? Three of the four names have a space in them.
? It prints **7** lines: `[crane]`, `[1.txt]`, `[crane]`, `[2.txt]`, `[gate]`, `[north.txt]` and `[reefer.txt]`.
~ ans 4: That is what a glob gives: `for f in logs/*`. With `$(ls)` the names are split at the spaces. Run it and count.
~ ans 8: Count again: `reefer.txt` has no space, so it stays one line.
## rename > Loops over files
A glob hands each name over whole. Quote `"$f"` everywhere you use it, or the spaces split it again. `${f%.txt}` cuts the old extension off the end, and `--` stops `mv` from reading a name as an option.
? Loop over `logs/*.txt` and build the new name with `${f%.txt}.log`.
? Use `mv -- "$f" "${f%.txt}.log"` inside the loop. The quotes keep the spaces.
? `for f in logs/*.txt; do mv -- "$f" "${f%.txt}.log"; done`, then `ls logs`.
! for f in logs/*.txt; do mv -- "$f" "${f%.txt}.log"; done
! ls logs
~ cmd /\$\(ls/: That splits the names at the spaces again, and mv gets `crane` and `1.txt`. Loop over `logs/*.txt`.
~ cmd /mv\s+(--\s+)?\$f/: Without quotes, `$f` is split at the spaces. Write `"$f"`.
~ cmd /for\s+\w+\s+in\s+\*\.txt/: You are in your home folder. The files are in `logs/`, so loop over `logs/*.txt`.
## empty > Empty folders
When a pattern matches nothing, bash leaves it alone. The loop runs once, and the variable holds the pattern itself. Every command in the body then works on a file that does not exist.
? Run the loop and read what it prints after Processing.
? There are no csv files, so nothing replaces the pattern.
? It prints Processing **inbox/*.csv**: the pattern itself.
~ ans nothing: That is what you would expect, but bash keeps a pattern that matches nothing. Run the loop.
## guard > Empty folders
`[ -e "$f" ]` asks whether the name exists. When it does not, `continue` starts the next round, and in an empty folder there is none. This works in every shell. `shopt -s nullglob` is the other way, see the lesson.
? Test for the file at the start of the body, and skip the round when it is missing.
? `[ -e "$f" ] || continue` as the first command inside the loop.
? `for f in inbox/*.csv; do [ -e "$f" ] || continue; echo "Processing $f"; done` prints nothing.
! for f in inbox/*.csv; do [ -e "$f" ] || continue; echo "Processing $f"; done
~ cmd /^\s*shopt -s nullglob/: That is a good habit in scripts. Here, test with `[ -e "$f" ] || continue` so that it works in every shell.
~ cmd /\[\s*-e\s+\$f/: Quote the variable: `[ -e "$f" ]`. A name with a space would break the test.
## nested > Nested loops
A loop inside a loop runs the inner body for every pair: four logs times two words is eight counts. `grep -c` counts the matching lines in one file.
? The outer loop runs over `logs/*`, the inner one over `ERROR WARN`. Print the file, the word and `$(grep -c "$level" "$f")`.
? `for f in logs/*; do for level in ERROR WARN; do echo "$f $level $(grep -c "$level" "$f")"; done; done`
? Only **reefer** has more WARN (1) than ERROR (0). The other three have at least as many errors.
~ ans crane 2: That one has the most errors, 3. The question is about more WARN than ERROR lines.
~ ans gate north: gate north has 2 of each. Look for one with more WARN.
# Reading files
## raw > Reading a file line by line
Without `-r`, `read` treats a backslash as an escape: `\\` becomes one backslash, and `\b` becomes a plain b. Windows share paths are full of backslashes, so they come out wrong.
? `while read line; do echo "$line"; done < notes/shares.txt`, and look at the first line.
? Compare with `cat notes/shares.txt`. The file has four backslashes in the first line.
? Plain `read` leaves **1** backslash: `\fs02berth4plans`. With `IFS= read -r` all four stay.
~ ans 4: That is what the file holds, and what `read -r` keeps. Try the plain `read` without `-r`.
~ ans 2: Only the double one at the start turns into a single backslash. The others vanish. Run the loop.
## shells > Splitting lines into fields
`/etc/passwd` has seven fields split by colons. With `IFS=:` and seven names, `read` puts each field in its own variable. `_` takes the fields you do not need, and the last name gets the shell.
? Read with `while IFS=: read -r user _ _ _ _ _ shell; do ... done < /etc/passwd`.
? Inside the loop: `[[ $shell == */nologin ]] && continue`, then `echo "$user"`.
? `while IFS=: read -r user _ _ _ _ _ shell; do [[ $shell == */nologin ]] && continue; echo "$user"; done < /etc/passwd` prints root, learner, ops, prism, marble and deploy.
! while IFS=: read -r user _ _ _ _ _ shell; do [[ $shell == */nologin ]] && continue; echo "$user"; done < /etc/passwd
~ cmd /read -r user \w+ \w+\s*;/: With only a few names, the last one gets the rest of the line. Give `read` seven names, one per field.
~ cmd /^(grep|cut|awk)\b/: That works too, but this task is about splitting with `read`. Try `while IFS=: read -r ...`.
~ cmd /IFS=:\s*$/: That changes IFS for the whole shell. Put it in front of `read` instead: `while IFS=: read -r ...`.
## total > Splitting lines into fields
A CSV header is not a number. `read -r` once before the loop reads it and throws it away. Grouping with `{ }` lets both reads share one file, and `(( total += weight ))` adds whole numbers.
? Read the header once, then loop over the rest: `{ read -r; while IFS=, read -r ...; done; } < manifests/north.csv`.
? Name the four fields: `container berth weight status`, and add with `(( total += weight ))`.
? `total=0; { read -r; while IFS=, read -r container berth weight status; do (( total += weight )); done; } < manifests/north.csv; echo "Total: $total kg"` prints 160500.
! total=0; { read -r; while IFS=, read -r container berth weight status; do (( total += weight )); done; } < manifests/north.csv; echo "Total: $total kg"
~ if printed(/(syntax error in expression|recursion level exceeded) \(error token is/): The header line ended up in the sum: `weight (kg)` is not a number. Read the first line on its own before the loop, or use `tail -n +2`.
~ cmd /IFS=,\s+read -r \w+ \w+\s*;/: The second field is the berth. Give `read` a name for each of the four columns.
## lost > Reading the output of a command
Each part of a pipe runs in its own subshell, a copy of your shell. The loop counts in the copy. When the pipe ends, the copy is gone, and the echo after it reads the old value.
? Run the script and read the number at the start of its line.
? Look at the script with `cat scripts/count-shells.sh`. Where is `count` set, and where is it read?
? It prints **0** users with bash, although five accounts use bash.
~ ans 5: That is the right count, but not what the script prints. Run `scripts/count-shells.sh`.
~ ans 6: Six accounts can log in, but marble uses zsh. And the script prints something else anyway. Run it.
## fix > Reading the output of a command
`done < <(cmd)` feeds the loop from a process substitution. The loop runs in your shell, not in a copy, so the counter keeps its value after `done`.
? Take the grep away from the start, and put it after `done` as `< <(grep ...)`.
? The loop becomes `while read -r line; do ... done < <(grep '/bin/bash$' /etc/passwd)`.
? Rewrite the script with `printf` or in the editor so that the loop ends with `done < <(grep '/bin/bash$' /etc/passwd)`, then run `scripts/count-shells.sh`. It prints 5 users with bash.
! printf '%s\n' '#!/bin/bash' '# Count the accounts that log in with bash' 'count=0' 'while read -r line; do' '  count=$((count + 1))' "done < <(grep '/bin/bash\$' /etc/passwd)" 'echo "$count users with bash"' > scripts/count-shells.sh
! scripts/count-shells.sh
~ if has(/home/learner/scripts/count-shells.sh, /done\s*<\(/): Put a space between the two `<`: `done < <(grep ...)`. Without it, bash reads `<(` as something else.
~ if has(/home/learner/scripts/count-shells.sh, /\|\s*while/): The pipe into `while` is still there. Move the grep behind `done`.
~ if !has(/home/learner/scripts/count-shells.sh, /while\b/): The count is right with `grep -c`, but keep the loop: this task is about loops that keep their variables.
# Checking servers
## sweep > Progress counters
`wc -l < file` gives the number of lines for the counter. `ping -c 1` returns 0 when the host answers, so it can sit in an `if`. Its output goes to `/dev/null`, so that only your line is printed.
? Count the lines first with `total=$(wc -l < servers.txt)`, then read the file with `while read -r h`.
? Inside: `(( n++ ))`, then `if ping -c 1 -W 1 "$h" >/dev/null 2>&1; then s=up; else s=down; fi`, then `printf '[%d/%d] %s %s\n' "$n" "$total" "$h" "$s"`.
? `total=$(wc -l < servers.txt); n=0; while read -r h; do (( n++ )); if ping -c 1 -W 1 "$h" >/dev/null 2>&1; then s=up; else s=down; fi; printf '[%d/%d] %-12s %s\n' "$n" "$total" "$h" "$s"; done < servers.txt`
! total=$(wc -l < servers.txt); n=0; while read -r h; do (( n++ )); if ping -c 1 -W 1 "$h" >/dev/null 2>&1; then s=up; else s=down; fi; printf '[%d/%d] %-12s %s\n' "$n" "$total" "$h" "$s"; done < servers.txt
~ cmd /ping\s+(?![\s\S]*-c)/: Without `-c 1`, ping goes on forever. Press Ctrl+C and add `-c 1 -W 1`.
~ cmd /wc -l servers\.txt/: `wc -l servers.txt` prints the name too. `wc -l < servers.txt` prints only the number.
## first > break and continue
`break` leaves the loop at once. Put it in the branch that runs when ping fails, and the loop stops at the first host that is down. The rest of the list is never tried.
? Use `ping ... || { echo "$h"; break; }` inside the `while read` loop.
? `while read -r h; do ping -c 1 -W 1 "$h" >/dev/null 2>&1 || { echo "$h"; break; }; done < servers.txt`
? The loop stops at **10.20.4.33**, the fourth line.
~ ans db01: db01 is down too, but it comes later in the list. With `break`, the loop never gets that far.
~ ans 10.20.4.71: That one is last. Which down host comes first in the file?
