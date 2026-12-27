# Loops and reading files

## What you'll learn
- The four loops of bash: `for` over a list, C-style `for`, `while` and `until`
- How to loop over files safely, also when names have spaces or nothing matches
- How to read a file line by line, and split each line into fields
- Why a variable changed inside `cmd | while` is gone afterwards, and how to keep it
- How `break` and `continue` steer a loop, and how to show progress

## Loops over a list
`for` takes a list of words and runs the body once for each, with the word in the variable.

```bash
for host in web01 backup01 files01; do
  echo "Checking $host"
done
```

| List | Gives |
|---|---|
| `alpha "beta gamma" delta` | 3 rounds: quotes keep `beta gamma` together |
| `{1..5}` | 1 2 3 4 5 |
| `{01..12}` | 01 02 ... 12, padded to two digits |
| `{10..0..5}` | 10 5 0, the third number is the step |
| `{a..e}` | a b c d e |
| `*.log` | Every matching file name, each one whole |
| `"$@"` | Every argument of the script, each one whole |

Brace ranges are filled in before the loop starts, so they cannot use variables: `{1..$n}` stays as it is. Use a C-style loop for that. Braces work outside loops too: `mkdir 2026-{01..12}` makes twelve folders.

## Counting loops
The C-style `for` has a start, a test and a step, like C or JavaScript. Inside `(( ))` you can write variables without `$`.

```bash
for (( i=0; i<5; i++ )); do echo "round $i"; done
for (( m=0; m<60; m+=15 )); do echo "minute $m"; done
```

`while` runs as long as its command succeeds, `until` as long as it fails.

```bash
n=1
while (( n <= 3 )); do echo "try $n"; (( n++ )); done

tries=0
until ping -c 1 -W 1 backup01 >/dev/null || (( ++tries == 5 )); do
  sleep 2
done
```

| Loop | Use it for |
|---|---|
| `for x in list` | A known list: words, files, arguments |
| `for (( ; ; ))` | Counting with numbers you only know at run time |
| `while cmd` | Repeat while something is true, or read lines |
| `until cmd` | Wait for something, like a server that comes back |
| `while true` | Forever, until a `break` |

Bash only counts in whole numbers. `$(( 7 / 2 ))` is 3, and `21.4` is a syntax error. Keep weights in kg, not tonnes.

## Loops over files
A glob like `*.log` is expanded by the shell into the matching names. Each name arrives whole, even with spaces, as long as you quote the variable when you use it.

```bash
for f in logs/*.txt; do
  mv -- "$f" "${f%.txt}.log"
done
```

`${f%.txt}` removes `.txt` from the end. The `--` tells `mv` that no options follow, which protects you from a file called `-rf`.

Never loop over `$(ls)`. Its output is plain text, and unquoted text is split at every space, tab and newline. A file called `crane 1.txt` turns into two rounds: `crane` and `1.txt`.

| Wrong | Right |
|---|---|
| `for f in $(ls logs)` | `for f in logs/*` |
| `for f in $(find . -name '*.log')` | `for f in *.log` or `**/*.log` with `shopt -s globstar` |
| `mv $f $new` | `mv -- "$f" "$new"` |

## Empty folders
A pattern that matches nothing is not removed. It stays as it is, so the loop runs once with the text `inbox/*.csv` in `$f`. The next command then fails with "No such file or directory", or worse, creates a file called `*.csv`.

Two ways to protect a loop:

```bash
for f in inbox/*.csv; do
  [ -e "$f" ] || continue    # skip the pattern itself
  echo "Processing $f"
done
```

```bash
shopt -s nullglob            # a pattern that matches nothing becomes nothing
for f in inbox/*.csv; do echo "Processing $f"; done
```

The first works in every shell. The second is shorter, but it changes every pattern after it in the script, also in `ls *.csv`, which then lists the whole folder.

## Reading a file line by line
`while read` reads one line per round. The file goes in at the end, after `done`.

```bash
while IFS= read -r line; do
  echo "[$line]"
done < notes.txt
```

| Part | Why |
|---|---|
| `read` | Reads one line into the variable. Fails at the end of the file, which ends the loop |
| `-r` | Keeps backslashes. Without it `\\fs02` becomes `\fs02` and `\b` becomes `b` |
| `IFS=` | Keeps spaces at the start and the end of the line |
| `< file` | Feeds the whole loop from the file |

Forget `-r` and Windows paths lose their backslashes. Forget `IFS=` and indented lines lose their indent. ShellCheck warns about a missing `-r` (SC2162).

A last line without a newline at the end is skipped by `read`. `while IFS= read -r line || [[ -n $line ]]` catches it too.

## Splitting lines into fields
Give `read` more than one name, and it splits the line at the characters in `IFS`. The last name gets the rest of the line. `_` is a name for the fields you do not need.

```bash
while IFS=: read -r user _ uid _ _ home shell; do
  [[ $shell == */nologin ]] && continue
  echo "$user $uid $shell"
done < /etc/passwd
```

`IFS=:` before `read` changes the separator for that one command only, so the rest of the script is not affected.

For a CSV file, split at the comma and skip the header line first:

```bash
total=0
{
  read -r                       # the header, thrown away
  while IFS=, read -r container berth weight status; do
    (( total += weight ))
  done
} < manifests/north.csv
echo "Total: $total kg"
```

`tail -n +2 file` gives the same without the header. Plain splitting at commas breaks on quoted fields like `"Smith, J"`, so use it for simple exports only.

## Reading the output of a command
A pipe into `while` looks natural, but each part of a pipe runs in its own subshell. The loop changes a copy of the variable, and the copy disappears when the pipe ends.

```bash
count=0
grep '/bin/bash$' /etc/passwd | while read -r line; do
  (( count++ ))
done
echo "$count"                   # prints 0
```

Feed the loop with **process substitution** instead. `<(cmd)` looks like a file to the loop, and the loop itself runs in your shell.

```bash
count=0
while read -r line; do
  (( count++ ))
done < <(grep '/bin/bash$' /etc/passwd)
echo "$count"                   # prints 5
```

| Form | Loop runs in | Variables after the loop |
|---|---|---|
| `cmd \| while read` | A subshell | Lost |
| `while read ... done < file` | Your shell | Kept |
| `while read ... done < <(cmd)` | Your shell | Kept |
| `while read ... done <<< "$text"` | Your shell | Kept |

The space between the two `<` matters: `< <(cmd)` is a redirect from a process substitution.

## break and continue
| Word | Does |
|---|---|
| `continue` | Skips the rest of this round and starts the next |
| `break` | Leaves the loop at once |
| `break 2` or `continue 2` | The same for the loop around this one |

```bash
while read -r h; do
  [[ -z $h || $h == \#* ]] && continue     # skip empty lines and comments
  if ! ping -c 1 -W 1 "$h" >/dev/null 2>&1; then
    echo "First host down: $h"
    break
  fi
done < servers.txt
```

## Nested loops
A loop inside a loop runs its body for every pair. Give each loop its own variable name.

```bash
for f in logs/*.log; do
  for level in ERROR WARN; do
    printf '%-20s %-5s %s\n' "$f" "$level" "$(grep -c "$level" "$f")"
  done
done
```

## Progress counters
`printf` prints exactly what you ask for and pads columns. `%d` is a number, `%-12s` is text padded to 12 characters on the left, `%5s` on the right.

```bash
total=$(wc -l < servers.txt)
n=0
while read -r h; do
  (( n++ ))
  printf '[%d/%d] %-12s\n' "$n" "$total" "$h"
done < servers.txt
```

For a counter that updates on one line, start with `\r` and no `\n`: `printf '\r%d/%d' "$n" "$total"`, then `echo` once at the end.

## Commands inside a while read loop
A command in the loop that reads from standard input eats the rest of the file. `ssh` is the usual one: the loop stops after the first host. Give such a command its own input with `ssh -n` or `< /dev/null`, or read the file through another channel.

## Walkthrough
1. `mkdir -p archive/2026-{01..12}`, or `for m in {01..12}; do mkdir -p "archive/2026-$m"; done`.
2. `n=0; for (( m=0; m<480; m+=45 )); do (( n++ )); done; echo $n` prints 11.
3. `for f in $(ls logs); do echo "[$f]"; done` prints 7 lines, because three names have a space.
4. `for f in logs/*.txt; do mv -- "$f" "${f%.txt}.log"; done`.
5. The empty loop prints `Processing inbox/*.csv`. Add `[ -e "$f" ] || continue` as the first line of the body.
6. Count ERROR and WARN in every log with two loops. Only `reefer.log` has more WARN (1) than ERROR (0).
7. Plain `read` leaves 1 backslash of the 4 in `\\fs02\berth4\plans`. `IFS= read -r` keeps all of them.
8. `while IFS=: read -r user _ _ _ _ _ shell; do [[ $shell == */nologin ]] || echo "$user"; done < /etc/passwd` lists root, learner, ops, paige, martin and deploy.
9. Skip the header and add up the weight column of `north.csv`: 160500 kg.
10. `count-shells.sh` prints 0. Replace the pipe with `done < <(grep '/bin/bash$' /etc/passwd)` and it prints 5.
11. The sweep loop shows 10.20.4.33, db01 and 10.20.4.71 as down. With `break`, it stops at 10.20.4.33.
