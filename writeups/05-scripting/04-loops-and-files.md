# Loops and reading files

Repeat a job for every file, every line and every server. Read files line by line without losing spaces or backslashes, and find out why a counter in a pipe stays at zero.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/04-loops-and-files) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Loops that count

### 1. Make one folder for every month of 2026 in `~/archive`, from `2026-01` to `2026-12`

A brace range like `{01..12}` is filled in by the shell before anything runs. The leading zero tells bash to pad every number to the same width, which keeps the folders in the right order when you list them.

```
for m in {01..12}; do mkdir -p "archive/2026-$m"; done
ls archive
```

### 2. A crane gets a safety check every 45 minutes, from minute 0 of an 8 hour shift (480 minutes) until the shift ends. Count the checks with a C-style `for` loop. How many are there?

A C-style `for` has three parts: where to start, when to stop and how to step. Here the step is 45, and the test `m<480` stops it before the end of the shift.

- Start at `m=0`, stop while `m<480`, step with `m+=45`, and count the rounds.
- `n=0; for (( m=0; m<480; m+=45 )); do (( n++ )); done; echo $n`

**Answer:** `11`

## Loops over files

### 3. There are four logs in `~/logs`. Run `for f in $(ls logs); do echo "[$f]"; done`. How many lines does it print?

`$(ls)` hands the loop plain text, and the shell splits unquoted text at every space. A name like `crane 1.txt` becomes two rounds. The square brackets show where each round starts and ends.

- Run the loop exactly as written and count the lines in brackets.
- Three of the four names have a space in them.

**Answer:** `7`

### 4. Rename every `.txt` file in `~/logs` to `.log` with one loop, spaces and all

A glob hands each name over whole. Quote `"$f"` everywhere you use it, or the spaces split it again. `${f%.txt}` cuts the old extension off the end, and `--` stops `mv` from reading a name as an option.

```
for f in logs/*.txt; do mv -- "$f" "${f%.txt}.log"; done
ls logs
```

### 5. `~/inbox` is empty. Run `for f in inbox/*.csv; do echo "Processing $f"; done`. What is in `$f`?

When a pattern matches nothing, bash leaves it alone. The loop runs once, and the variable holds the pattern itself. Every command in the body then works on a file that does not exist.

- Run the loop and read what it prints after Processing.
- There are no csv files, so nothing replaces the pattern.

**Answer:** `inbox/*.csv`

### 6. Change that loop so that it prints nothing when the folder is empty

`[ -e "$f" ]` asks whether the name exists. When it does not, `continue` starts the next round, and in an empty folder there is none. This works in every shell. `shopt -s nullglob` is the other way, see the lesson.

```
for f in inbox/*.csv; do [ -e "$f" ] || continue; echo "Processing $f"; done
```

### 7. Loop over the logs, and inside that over the words `ERROR` and `WARN`, and count each. Which log has more WARN lines than ERROR lines?

A loop inside a loop runs the inner body for every pair: four logs times two words is eight counts. `grep -c` counts the matching lines in one file.

- The outer loop runs over `logs/*`, the inner one over `ERROR WARN`. Print the file, the word and `$(grep -c "$level" "$f")`.
- `for f in logs/*; do for level in ERROR WARN; do echo "$f $level $(grep -c "$level" "$f")"; done; done`

**Answer:** `reefer`

## Reading files

### 8. Read `notes/shares.txt` with a plain `while read line` and print each line. How many backslashes are left in the first line?

Without `-r`, `read` treats a backslash as an escape: `\\` becomes one backslash, and `\b` becomes a plain b. Windows share paths are full of backslashes, so they come out wrong.

- `while read line; do echo "$line"; done < notes/shares.txt`, and look at the first line.
- Compare with `cat notes/shares.txt`. The file has four backslashes in the first line.

**Answer:** `1`

### 9. Read `/etc/passwd` with `IFS=: read -r` and print the name of every account whose shell is not `nologin`

`/etc/passwd` has seven fields split by colons. With `IFS=:` and seven names, `read` puts each field in its own variable. `_` takes the fields you do not need, and the last name gets the shell.

```
while IFS=: read -r user _ _ _ _ _ shell; do [[ $shell == */nologin ]] && continue; echo "$user"; done < /etc/passwd
```

### 10. Add up the weights in `manifests/north.csv` with a `while IFS=, read -r` loop and print the total in kg

A CSV header is not a number. `read -r` once before the loop reads it and throws it away. Grouping with `{ }` lets both reads share one file, and `(( total += weight ))` adds whole numbers.

```
total=0; { read -r; while IFS=, read -r container berth weight status; do (( total += weight )); done; } < manifests/north.csv; echo "Total: $total kg"
```

### 11. Run `scripts/count-shells.sh`. Which number does it print?

Each part of a pipe runs in its own subshell, a copy of your shell. The loop counts in the copy. When the pipe ends, the copy is gone, and the echo after it reads the old value.

- Run the script and read the number at the start of its line.
- Look at the script with `cat scripts/count-shells.sh`. Where is `count` set, and where is it read?

**Answer:** `0`

### 12. Repair `count-shells.sh` so that the count survives the loop, and run it

`done < <(cmd)` feeds the loop from a process substitution. The loop runs in your shell, not in a copy, so the counter keeps its value after `done`.

```
printf '%s\n' '#!/bin/bash' '# Count the accounts that log in with bash' 'count=0' 'while read -r line; do' '  count=$((count + 1))' "done < <(grep '/bin/bash\$' /etc/passwd)" 'echo "$count users with bash"' > scripts/count-shells.sh
scripts/count-shells.sh
```

## Checking servers

### 13. Ping each server in `servers.txt` once and print a counter, the name and up or down, like `[1/7] 10.20.4.1 up`

`wc -l < file` gives the number of lines for the counter. `ping -c 1` returns 0 when the host answers, so it can sit in an `if`. Its output goes to `/dev/null`, so that only your line is printed.

```
total=$(wc -l < servers.txt); n=0; while read -r h; do (( n++ )); if ping -c 1 -W 1 "$h" >/dev/null 2>&1; then s=up; else s=down; fi; printf '[%d/%d] %-12s %s\n' "$n" "$total" "$h" "$s"; done < servers.txt
```

### 14. Make the loop stop at the first server that does not answer. Which one is it?

`break` leaves the loop at once. Put it in the branch that runs when ping fails, and the loop stops at the first host that is down. The rest of the list is never tried.

- Use `ping ... || { echo "$h"; break; }` inside the `while read` loop.
- `while read -r h; do ping -c 1 -W 1 "$h" >/dev/null 2>&1 || { echo "$h"; break; }; done < servers.txt`

**Answer:** `10.20.4.33`
