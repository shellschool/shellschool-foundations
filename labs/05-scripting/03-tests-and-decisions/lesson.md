# Tests and decisions

## What you'll learn
- Why exit codes are bash's true and false
- `if`, `elif` and `else`, and the difference between `[ ]` and `[[ ]]`
- Tests for strings, numbers and files
- Pattern matching, regular expressions and `BASH_REMATCH`
- The trap in `a && b || c`, and `case` for many choices

## Exit codes as truth
bash has no true or false values. `if` runs a command and looks at its exit code: **0 is true**, anything else is false. So any command can be a condition.

```bash
if grep -q HLXU manifest.csv; then
  echo "HLXU on board"
fi
if ping -c1 -W1 10.20.0.1 >/dev/null; then
  echo "gateway up"
fi
```
| Command | Exit code |
|---|---|
| `true` | 0 |
| `false` | 1 |
| `[[ 5 -gt 3 ]]` | 0 |
| `(( 3 - 3 ))` | 1, because the result is 0 |
| `(( 7 ))` | 0, because the result is not 0 |
| `! cmd` | The opposite of cmd |

Careful: inside `(( ))` the rule of mathematics holds (0 is false), but the exit code it leaves follows the shell rule (0 is success). They meet in the middle: a result of 0 gives exit code 1.

## if, elif and else
```bash
if (( load > 30 )); then
  echo heavy
elif (( load > 10 )); then
  echo normal
else
  echo light
fi
```
`then` must come after a `;` or on a new line. The tests are tried from the top, and the first true one wins, so put the narrowest one first. Every `if` ends with `fi`.

## test, [ ] and [[ ]]
| Form | What it is | Notes |
|---|---|---|
| `test -f x` | A command | The oldest form |
| `[ -f x ]` | The same command under another name | The `]` must be its last argument, so spaces matter: `[ -f x ]` |
| `[[ -f x ]]` | Part of bash's own grammar | No word splitting, no file names from `*`, has `==` patterns, `=~`, `&&`, `\|\|` |
| `(( x > 3 ))` | Arithmetic | For numbers |

Because `[` is a command, its arguments go through word splitting first. An empty variable without quotes simply disappears:

```bash
target=""
[ $target = "" ]     # [ sees only: = ""
[ "$target" = "" ]   # works
[[ $target = "" ]]   # works
[[ -z $target ]]     # clearest
```
After the error, `[` returns 2, which counts as false, so the script carries on with the empty value. In bash scripts prefer `[[ ]]`. Use `[ ]` with quotes only when the script must also run in plain `sh`.

## String tests
| Test | True when |
|---|---|
| `[[ -z $s ]]` | s is empty |
| `[[ -n $s ]]` | s is not empty |
| `[[ $a = $b ]]` or `==` | Equal (with `[[ ]]`, the right side is a pattern unless quoted) |
| `[[ $a != $b ]]` | Not equal |
| `[[ $a < $b ]]` | a sorts before b, as text |
| `[[ -v name ]]` | The variable is set, even when empty |

`<` and `>` compare **text**, letter by letter, so `10` comes before `9`, just as "ab" comes before "b". In `[ ]` they must be written `\<` and `\>`, or the shell sees a redirection: `[ 10 > 9 ]` quietly creates a file called 9 and is always true.

## Number tests
| `[[ ]]` | `(( ))` | Means |
|---|---|---|
| `-eq` | `==` | equal |
| `-ne` | `!=` | not equal |
| `-lt` | `<` | less than |
| `-le` | `<=` | less or equal |
| `-gt` | `>` | greater than |
| `-ge` | `>=` | greater or equal |

`(( ))` reads better and allows sums: `(( used * 100 / total > 90 ))`. With `-eq` in `[ ]`, a value that is not a number gives "integer expression expected".

## File tests
| Test | True when the path |
|---|---|
| `-e` | exists, whatever it is |
| `-f` | is a regular file |
| `-d` | is a directory |
| `-L` | is a symbolic link |
| `-s` | exists and is not empty |
| `-r` `-w` `-x` | can be read, written, run (or entered, for a directory) by you |
| `a -nt b` | a is newer than b (by the time it was changed) |
| `a -ot b` | a is older than b |

Tests follow links, except `-L`. `-r` asks about **you**: a file can exist, be full and still be unreadable. Order the tests from general to specific: first does it exist, then is it empty, then can I read it.

## Patterns
On the right of `==` inside `[[ ]]`, `*`, `?` and `[...]` work as in file names, and match the whole value.

```bash
[[ $f == *.log ]]       # ends in .log
[[ $host == 10.20.* ]]  # in 10.20.x.x
[[ $f == "*.log" ]]     # the text *.log
```
Write patterns precisely. `10.20*` also matches 10.200.1.5, a different network. The dot in `10.20.*` is what makes the match end at a full number.

## Regular expressions
`=~` matches an extended regular expression (the same kind as `grep -E`). It is true when the regex is found anywhere, so anchor it with `^` and `$` to match the whole value. Each group in `( )` lands in the array `BASH_REMATCH`.

```bash
re='^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$'
if [[ $ip =~ $re ]]; then
  echo "first part: ${BASH_REMATCH[1]}"
fi
```
| Element | Holds |
|---|---|
| `${BASH_REMATCH[0]}` | The whole match |
| `${BASH_REMATCH[1]}` | The first group |
| `${#BASH_REMATCH[@]}` | Number of elements, groups plus one |

- Keep the regex in a variable and leave it **unquoted** after `=~`. Quoted, it is plain text.
- A regex checks the shape, not the meaning. `[0-9]{1,3}` also accepts 999, so check the values afterwards with `(( ))`.
- A part like `08` is octal inside `(( ))`. Write `10#${BASH_REMATCH[1]}` when leading zeros are possible.

## && and ||
| Chain | Runs b when |
|---|---|
| `a && b` | a succeeded |
| `a \|\| b` | a failed |
| `a && b \|\| c` | c runs when a failed **or when b failed** |

`a && b || c` looks like if/then/else but is not one. `||` looks at the command right before it, which is b. When b can fail, like `grep -q`, the "else" part runs although a worked. Use a real `if` for anything but the simplest cases.

A common guard at the top of a script:
```bash
[[ -f $f ]] || { echo "no file" >&2; exit 1; }
```

## case
`case` compares one value with patterns, from the top, and runs the first branch that matches. `|` separates alternatives, `;;` ends a branch, `*)` catches the rest.

```bash
case $1 in
  *.csv)          echo "$1: manifest" ;;
  *.log|*.txt)    echo "$1: log" ;;
  *.tar.gz|*.tgz) echo "$1: archive" ;;
  *)              echo "$1: unknown" ;;
esac
```
The patterns are file name patterns, not regex. `case` is the usual way to build a menu or to run the right command for each kind of file or each option. The word `esac` is `case` backwards, like `fi` for `if`.

## nocasematch
`shopt -s nocasematch` makes `==`, `=~` and `case` ignore upper and lower case, until `shopt -u nocasematch`. Inside a script it only changes that script.

```bash
shopt -s nocasematch
if [[ $answer == y || $answer == yes ]]; then echo deleting; fi
```
Without it, compare `${answer,,}` instead, the value in lower case.

## Walkthrough
1. `(( 3 - 3 )); echo $?` prints 1.
2. `load.sh`: `if (( $1 > 30 )); then echo heavy; elif (( $1 > 10 )); then echo normal; else echo light; fi`.
3. `scripts/check-target.sh` prints `[: =: unary operator expected` and then backs up to nowhere.
4. Change the test to `if [[ -z $target ]]; then`. Run it without and with `BACKUP_TARGET=/srv/backup`.
5. `[[ 10 < 9 ]]` compares text, so it prints yes.
6. `ready.sh`: `if [[ ! -e $1 ]]; then echo missing; elif [[ ! -s $1 ]]; then echo empty; elif [[ ! -r $1 ]]; then echo "not readable"; else echo ready; fi`.
7. `[[ /srv/drop/manifest.csv -nt /srv/backup/manifest.csv ]]` is true: /srv/drop.
8. In `zone.sh`: `if [[ $host == 10.20.* ]]; then echo "internal $host"; else echo "external $host"; fi`.
9. `isip.sh`: the regex above, then `(( BASH_REMATCH[1] <= 255 && BASH_REMATCH[2] <= 255 && BASH_REMATCH[3] <= 255 && BASH_REMATCH[4] <= 255 ))`.
10. `line=$(grep -m1 DENY /var/log/harbour/gate.log)`, `re='\[([^:]+):([0-9]{2}:[0-9]{2})'`, `[[ $line =~ $re ]] && echo "${BASH_REMATCH[1]} ${BASH_REMATCH[2]}"`.
11. The manifest has no MSKU, so `grep -q` fails and it prints no manifest.
12. `sort-inbox.sh`: the `case` above.
13. `confirm.sh`: `shopt -s nocasematch`, then the `if` above with `$1`.
