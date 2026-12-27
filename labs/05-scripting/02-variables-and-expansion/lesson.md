# Variables, quotes and expansion

## What you'll learn
- How to assign variables, and the one rule about spaces
- What single quotes, double quotes and no quotes do, and the bug that word splitting causes
- Command substitution and whole-number arithmetic
- Parameter expansion: defaults, length, substrings, trimming, replacing and case
- `declare`, `readonly`, `printf -v`, and the difference between shell and environment variables

## Variables and assignment
```bash
site=berth4         # no spaces
place="berth 4"     # keeps the space
echo "$site"        # use it with $
echo "${site}_old"  # name ends at }
```
| You type | bash understands |
|---|---|
| `site=berth4` | Store berth4 in site |
| `site = berth4` | Run a command called `site` with the arguments `=` and `berth4` |
| `site=berth 4` | Run the command `4` with site=berth set just for it |
| `echo $site_old` | The variable `site_old`, which is empty |

Names are letters, digits and `_`, and they cannot start with a digit. Upper case is the custom for environment variables (`PATH`, `HOME`), lower case for your own, so that you never overwrite one by accident.

## Quotes
| Form | `$var` and `$( )` inside | Spaces and `*` | Example |
|---|---|---|---|
| `'single'` | Not expanded, printed as typed | Kept | `'Cost: $5'` |
| `"double"` | Expanded | Kept | `"Ship goes to $place"` |
| no quotes | Expanded | Split into words, `*` becomes file names | `$place` |
| `$'...'` | Not expanded, but `\n`, `\t`, `\e` become real characters | Kept | `$'a\tb'` |

Inside double quotes, `\$`, `\"` and `\\` stand for the character itself. To put a single quote inside single quotes, close them first: `'it'\''s'`, or use `"it's"`.

## Word splitting
After bash replaces `$var` with its value, it splits that value at spaces, tabs and new lines (the characters in `IFS`), and then expands `*` and `?` into file names. Quotes stop both.

```bash
report="/srv/reports/berth 4 summary.txt"
wc -l $report     # 3 names for wc
wc -l "$report"   # 1 name
```
The rule that saves you most bugs: **put double quotes around every `$`**, unless you want splitting on purpose. That includes `"$@"` and `"$(cmd)"`. An attacker who can choose a file name can choose one with spaces or a `*` in it.

## Command substitution
`$(command)` runs the command and puts its output in place, with the last new lines removed.

```bash
today=$(date +%F)       # 2026-12-02
n=$(wc -l < crane.log)  # only the number
echo "Report of $(hostname) on $today"
```
`wc -l file` prints the number and the name. With `< file` wc reads from its input, does not know the name and prints only the number. The old form with backticks does the same, but cannot be nested without escapes, so prefer `$( )`.

## Arithmetic
| Form | Does | Example |
|---|---|---|
| `$(( expr ))` | Calculates and puts the result in place | `echo $(( 7 / 2 ))` gives 3 |
| `(( expr ))` | Calculates, no output, exit code 0 unless the result is 0 | `(( n++ ))` |
| `let n=n+1` | The old form of `(( ))` | |
| `declare -i n` | Every assignment to n is calculated | `n="3+4"` stores 7 |

Operators: `+ - * / % **`, `++ --`, `+= -=`, comparisons and `? :`. Inside `(( ))` you can leave out the `$` of variable names.

- **Whole numbers only.** `7 / 2` is 3, `$(( 7.5 * 2 ))` is a syntax error. Use `awk` or `bc` for decimals.
- **64 bits.** The largest number is 9223372036854775807. One more, and real bash wraps round to the most negative number without a warning.
- **A leading 0 means octal.** `$(( 08 + 1 ))` fails with "value too great for base", which bites with months and days from `date`. Write `10#08` to say base 10. `16#ff` and `2#101` work the same way, and `0x1f` is hex.
- `n=$a+1` does no maths at all: it stores the text `5+1`.

## Default values
| Form | When `v` is unset or empty |
|---|---|
| `${v:-text}` | Use text, leave v as it is |
| `${v:=text}` | Use text and also store it in v |
| `${v:?message}` | Print `name: message` and stop the script |
| `${v:+text}` | The opposite: text only when v **has** a value |

Without the colon (`${v-text}`), only an unset variable counts, not an empty one. `${1:?usage: code.sh CONTAINER}` is the shortest way to make a script refuse to run without its argument, and it works together with `set -u`.

## Length and substrings
| Form | `f=crane-2026-12-02.log` gives |
|---|---|
| `${#f}` | 20, the length |
| `${f:0:5}` | `crane`, 5 characters from position 0 |
| `${f:6:10}` | `2026-12-02` |
| `${f:6}` | `2026-12-02.log`, from 6 to the end |
| `${f: -3}` | `log`, the last 3. The space keeps it apart from `:-` |
| `${f:(-6):2}` | `02`, 2 characters from 6 before the end |

Positions start at 0.

## Removing patterns
The patterns are the same as for file names: `*` any text, `?` one character, `[0-9]` one of a set.

| Form | Removes | `p=/srv/manifests/2026/today.csv` gives |
|---|---|---|
| `${p#*/}` | The shortest match at the start | `srv/manifests/2026/today.csv` |
| `${p##*/}` | The longest match at the start | `today.csv`, like `basename` |
| `${p%/*}` | The shortest match at the end | `/srv/manifests/2026`, like `dirname` |
| `${p%%.*}` | The longest match at the end | `/srv/manifests/2026/today` |

`#` is on the left of `$` on a US keyboard and cuts the front, `%` is on the right and cuts the end. One sign is shortest, two are longest. With these, renaming needs no extra program:

```bash
f=gate-2026-12-02.log
mv "$f" "${f%.log}.txt"   # gate-2026-12-02.txt
```
For a name without any slash, `${p%/*}` returns the name unchanged, where `dirname` would say `.`. Check for that case when it matters.

## Search and replace
| Form | `v="HLXU 448120 HLXU"` gives |
|---|---|
| `${v/HLXU/MSKU}` | The first match: `MSKU 448120 HLXU` |
| `${v//HLXU/MSKU}` | Every match: `MSKU 448120 MSKU` |
| `${v// /}` | Every space removed: `HLXU448120HLXU` |
| `${v/#HLXU/X}` | Only at the start |
| `${v/%HLXU/X}` | Only at the end |

## Upper and lower case
| Form | `v=hlxu` gives |
|---|---|
| `${v^^}` | `HLXU`, all upper |
| `${v^}` | `Hlxu`, the first letter |
| `${v,,}` | all lower |
| `declare -u v` / `declare -l v` | Every value stored in v is turned to upper or lower case |

## More forms
| Form | Does |
|---|---|
| `${!ref}` | Indirect: the value of the variable whose **name** is in ref. With `ref=place`, `${!ref}` is the value of place |
| `${v@Q}` | The value quoted so that it can be pasted back into bash |
| `$'tab\there'` | A real tab. Also `\n`, `\e` (escape for colours) and `\x41` |

## declare, readonly and printf -v
| Command | Does |
|---|---|
| `declare -p v` | Shows how v is defined, with its flags |
| `declare -i n` | Integer: assignments are calculated |
| `readonly PORT=4` or `declare -r PORT=4` | Cannot be changed or unset any more. Trying gives "PORT: readonly variable" |
| `printf -v label 'BERTH-%02d' 4` | Stores the formatted text in label instead of printing it |
| `unset v` | Removes the variable |

`printf -v` is quicker than `label=$(printf ...)` because no subshell is started, and it keeps trailing new lines. `%02d` pads a number with zeros to 2 digits, `%-8s` pads text on the right to 8 characters.

## Environment and export
A **shell variable** lives only in your shell. An **environment variable** is copied into every program that the shell starts, scripts included.

| Command | Does |
|---|---|
| `HARBOUR_SITE=berth4` | A shell variable. Child programs do not see it |
| `export HARBOUR_SITE` | Puts it into the environment |
| `export HARBOUR_SITE=berth4` | Both in one go |
| `HARBOUR_SITE=berth4 ./site.sh` | Only for this one command |
| `env` or `printenv` | Lists the environment |
| `declare -x` | Lists exported variables, in bash's own format |

A child gets a **copy**. Whatever a script changes in its environment is gone when it ends, and the parent never sees it. That is why settings are loaded with `source`.

## Walkthrough
1. `place="berth 4"`, then `echo "Ship goes to $place"`.
2. `echo 'Hello $USER'` prints Hello $USER, untouched.
3. `scripts/lines.sh "/srv/reports/berth 4 summary.txt"`: wc cannot find 3 names. Change the last line to `wc -l "$report"` and it prints 6.
4. `n=$(wc -l < logs/crane-2026-12-02.log)`, then `echo "$n"` prints 7.
5. `$(( (21 + 19 + 24) / 3 ))` is 21: 64 / 3 without the rest.
6. In `nextmonth.sh`, write `$(( 10#$m % 12 + 1 ))`. Then `scripts/nextmonth.sh 2026-08-15` prints next month: 9.
7. `f=crane-2026-12-02.log; echo ${f%%-*}` prints crane.
8. `f=logs/gate-2026-12-02.log; mv "$f" "${f%.log}.txt"`.
9. `where.sh`: `echo "folder: ${1%/*}"` and `echo "file: ${1##*/}"`.
10. `code.sh`: `code=${1:?usage: code.sh CONTAINER}`, `code=${code^^}`, `code=${code// /}`, `echo "$code owner=${code:0:4} serial=${code:4}"`.
11. `export HARBOUR_SITE=berth4`, then `scripts/site.sh` prints site is berth4.
12. `printf -v label 'BERTH-%02d' 4; echo "$label"`.
13. `readonly PORT=4; PORT=5` prints bash: PORT: readonly variable.
