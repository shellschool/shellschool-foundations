# Variables, quotes and expansion

Store values, quote them so they survive spaces, do sums, and cut, trim and rewrite text with nothing but bash itself.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/02-variables-and-expansion) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Quotes decide

### 1. Store `berth 4` in a variable called `place`, then print `Ship goes to berth 4` with it

An assignment is one word: name, `=`, value, with no spaces. A value with a space in it needs quotes, or bash ends the assignment at the space and runs the rest as a command. Double quotes around the `$` keep the value whole when you use it.

```
place="berth 4"
echo "Ship goes to $place"
```

### 2. Run `echo "Hello $USER"` and then `echo 'Hello $USER'`. What does the second one print?

Double quotes let bash replace variables and `$( )`, but keep spaces. Single quotes switch off every kind of expansion: what you type is exactly what you get. Use them for text with a `$` that must stay a `$`, like prices or regex patterns.

- Run both commands and compare. One of them replaces `$USER` with your name.
- Single quotes leave everything as typed.

**Answer:** `Hello $USER`

### 3. Run `scripts/lines.sh "/srv/reports/berth 4 summary.txt"`. How many different names does `wc` say it cannot find?

The script uses `$report` without quotes. bash replaces it with the value and then splits that value at every space, so `wc` receives several file names instead of one. Each one that does not exist gets its own error.

- Run the command with the quotes, exactly as written, and count the lines that say No such file.
- The path has two spaces in it. How many pieces does that make?

**Answer:** `3`

### 4. Fix `lines.sh` so that it counts the lines of that report, then run it again

Quotes around the variable stop the splitting: `"$report"` stays one word, spaces and all. ShellCheck reports the unquoted form as SC2086. Quoting every `$` is the habit that prevents a whole family of bugs.

```
sed -i 's/ \$report$/ "$report"/' scripts/lines.sh
./scripts/lines.sh "/srv/reports/berth 4 summary.txt"
```

### 5. Put the number of lines of `logs/crane-2026-12-02.log` into a variable `n` with `$( )`, then print `$n`. Only the number should appear.

`$( )` runs a command and gives you its output as text, ready to store in a variable. Many tools print extra things around the value. `wc -l file` adds the file name, but with `< file` it reads its input and prints the number alone.

```
n=$(wc -l < logs/crane-2026-12-02.log)
echo "$n"
```

### 6. Crane 2 lifted boxes of 21, 19 and 24 tonnes. What does `echo $(( (21 + 19 + 24) / 3 ))` print?

`$(( ))` does the sum and gives the result as text. bash only knows whole numbers: a division drops whatever is left over, without rounding. The rest is available with `%`.

- Work it out in your head first, then let bash do it.
- 21 + 19 + 24 is 64, and 64 / 3 is not a whole number. bash cuts off the part after the point.

**Answer:** `21`

### 7. `scripts/nextmonth.sh 2026-08-15` should print `next month: 9`, but bash complains. Fix the script and run it with that date again.

For bash, a number that starts with 0 is octal, base 8, where 8 and 9 do not exist. Months and days like 08 and 09 then break the sum. `10#$m` says that the number is base 10, whatever it starts with.

```
sed -i 's/\$(( \$m/$(( 10#$m/' scripts/nextmonth.sh
./scripts/nextmonth.sh 2026-08-15
```

### 8. Set `f=crane-2026-12-02.log`. What does `echo ${f%%-*}` print?

`%` removes a pattern from the end of the value, `#` from the start. One sign takes the shortest match, two signs the longest. With `%%-*` the longest match of "a dash and anything after it" starts at the first dash.

- Set the variable, then run the `echo`.
- `%%` removes the longest match from the end. Where does the longest "-anything" begin?

**Answer:** `crane`

### 9. In `~/logs`, rename `gate-2026-12-02.log` to `gate-2026-12-02.txt` with `mv`, using `${f%.log}` for the new name

`${f%.log}` is the name without its extension, so `"${f%.log}.txt"` is the new name. No `sed`, no `basename`, no typing mistakes, and with quotes it works for names with spaces too.

```
f=logs/gate-2026-12-02.log
mv "$f" "${f%.log}.txt"
```

### 10. Write `scripts/where.sh`. For `/srv/manifests/2026/today.csv` it prints `folder: /srv/manifests/2026` and then `file: today.csv`. No `basename` or `dirname` allowed.

`${1%/*}` cuts the last slash and everything after it, which leaves the folder. `${1##*/}` cuts everything up to the last slash, which leaves the file name. Both run inside bash, so they are fast even in a loop over thousands of paths.

```
printf '#!/bin/bash\necho "folder: ${1%%/*}"\necho "file: ${1##*/}"\n' > scripts/where.sh
bash scripts/where.sh /srv/manifests/2026/today.csv
```

### 11. Write `scripts/code.sh`. `scripts/code.sh "hlxu 448120"` prints `HLXU448120 owner=HLXU serial=448120`, and without an argument it stops with a usage message from `${1:?...}`.

`${1:?message}` stops a script that got no argument, with the name and your message, before it does anything wrong. `^^` turns the code to capitals, `${code// /}` removes every space, and substrings cut out the owner (4 letters) and the serial number.

```
printf '#!/bin/bash\ncode=${1:?usage: code.sh CONTAINER}\ncode=${code^^}\ncode=${code// /}\necho "$code owner=${code:0:4} serial=${code:4}"\n' > scripts/code.sh
bash scripts/code.sh "hlxu 448120"
bash scripts/code.sh
```

### 12. Set `HARBOUR_SITE=berth4` and run `scripts/site.sh`. It still says unknown. Make the script see the value.

A plain assignment makes a shell variable, which stays in your shell. A script is a new process and only gets a copy of the **environment**. `export` moves the variable there. Note that the script itself uses `${HARBOUR_SITE:-unknown}` as a default.

```
HARBOUR_SITE=berth4
./scripts/site.sh
export HARBOUR_SITE
./scripts/site.sh
```

### 13. Use `printf -v` to store `BERTH-04` in a variable called `label`, built from the number `4`, then print `$label`

`printf -v name` stores the formatted text in a variable instead of printing it. `%02d` pads a number to two digits with zeros, which is how you build file names that sort well, like BERTH-04 before BERTH-10.

```
printf -v label 'BERTH-%02d' 4
echo "$label"
```

### 14. Make `PORT=4` read-only, then try `PORT=5`. What does the error message end with?

`readonly` locks a variable: no new value, no `unset`, until the shell ends. Scripts use it for settings that must not change halfway, like the port or the folder a cleanup is allowed to touch.

- `readonly PORT=4`, then try to assign a new value.
- Read the end of the error line, after the name.

**Answer:** `readonly variable`
