# Options, errors and cleanup

## What you'll learn
- How a script explains its own use, and why wrong use gets exit code 2
- `getopts` for flags and values, silent mode and `shift`
- Checking numbers and paths before any work starts
- `mktemp` and `trap`, so nothing is left behind, even after Ctrl+C
- An ERR trap that says what went wrong
- The places where `set -euo pipefail` surprises you
- stdout for results, stderr for messages, exit codes as a promise
- Scripts that are safe to run twice

## Usage and wrong use
A script that others run starts by checking how it was called. When something is missing, it prints a short usage text to **stderr** and exits with **2**.

```bash
usage() {
  echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
  exit 2
}
(( $# == 1 )) || usage
```

| Check | Means |
|---|---|
| `(( $# == 1 ))` | Exactly one argument |
| `(( $# >= 1 ))` | At least one |
| `[[ -n ${1:-} ]]` | The first one is there and not empty |
| `folder=${1:?usage: rotate-logs.sh FOLDER}` | Stops with that text if `$1` is missing. Quick, but the message looks like an error of bash |

Without a check, `set -u` still stops the script, but with `$1: unbound variable`, which tells the user nothing.

## Exit codes as a contract
An exit code is a promise to whoever calls the script: a person, cron, a CI pipeline or another script. Write the promise down in the usage text and keep it.

| Code | rotate-logs.sh promises |
|---|---|
| 0 | Done, or nothing to do |
| 1 | Something failed while working |
| 2 | Wrong use: bad option, missing folder, wrong number of arguments |
| 130 | Stopped with Ctrl+C (128 + signal 2) |

`grep` is a famous example: 0 found, 1 not found, 2 error. A script that sometimes exits 0 after a failure breaks the promise for everyone who builds on it.

## Options with getopts
`getopts` reads options one at a time. The option string lists the letters. A letter followed by `:` takes a value, which arrives in `$OPTARG`.

```bash
days=7 dry=0
OPTIND=1
while getopts ":d:n" opt; do
  case $opt in
    d) days=$OPTARG ;;
    n) dry=1 ;;
    :) echo "option -$OPTARG needs a value" >&2; usage ;;
    \?) echo "unknown option -$OPTARG" >&2; usage ;;
  esac
done
shift "$((OPTIND - 1))"
```

| Piece | Means |
|---|---|
| `"d:n"` | `-d` takes a value, `-n` is a flag |
| Leading `:` in `":d:n"` | Silent mode: getopts prints nothing and reports problems to you |
| `\?` | Unknown option. Its letter is in `OPTARG` |
| `:` | Option without its value. Its letter is in `OPTARG` |
| `OPTIND` | Number of the next argument to read |
| `OPTIND=1` | Start at the first argument. Needed when getopts ran before in the same shell, for example in a function |
| `shift "$((OPTIND - 1))"` | Throws away the options, so `$1` is the first real argument |

Without the leading colon, getopts prints its own message, like `illegal option -- x`, and gives `?` for both kinds of problem. getopts understands `-nd 10` and `-n -d 10` alike, but no long options like `--dry-run`. It stops at the first argument that does not start with `-`, so options come before the folder.

## Checking input
Check everything that comes from outside before the first command that changes something.

| Input | Test |
|---|---|
| A whole number | `[[ $days =~ ^[0-9]+$ ]]` |
| A number with a range | `[[ $n =~ ^[0-9]+$ ]] && (( n >= 1 && n <= 365 ))` |
| A folder | `[[ -d $folder ]]` |
| A file you will read | `[[ -f $file && -r $file ]]` |
| A word from a list | `case $mode in fast\|slow) ;; *) usage ;; esac` |

```bash
[[ $days =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, not '$days'"
[[ -d $folder ]] || die "not a folder: $folder"
```

Test the number with a pattern first. `(( days > 0 ))` on its own would treat a text like `ten` as a variable name, and some values even run code inside `(( ))`.

## Temporary files and trap
`mktemp` makes a new file with a name nobody can guess and permissions for you alone. A fixed name like `/tmp/list.txt` can clash with another run, or be prepared by another user.

| Command | Makes |
|---|---|
| `mktemp` | `/tmp/tmp.Xa7Kq2Lm9w` |
| `mktemp -d` | A temporary folder |
| `mktemp "$f.gz.XXXXXX"` | A file next to `$f`, the X become random letters |

`trap` runs a command when the script receives a signal or ends.

```bash
tmp=""
cleanup() {
  if [[ -n $tmp && -e $tmp ]]; then rm -f "$tmp"; fi
}
trap cleanup EXIT
trap 'exit 130' INT
```

| Trap | Runs when |
|---|---|
| `EXIT` | The script ends, in any way: last line, `exit`, an error under `set -e` |
| `INT` | Ctrl+C. `exit 130` there ends the script, and the EXIT trap cleans up |
| `TERM` | `kill` asked the script to stop |
| `ERR` | A command fails, in the same places where `set -e` would stop |

Use single quotes around the trap command, so that `$tmp` is read when the trap runs, not when it is set. Write the result into a temporary file first and move it into place with `mv` at the end: then a crash never leaves a half-written file that looks finished.

## The ERR trap
An ERR trap turns a silent stop into a message.

```bash
trap 'log "failed with exit code $?"' ERR
```

Inside the trap, `$?` is the exit code of the command that failed. Bash also has `$LINENO` and `$BASH_COMMAND` for the line and the command, which make the message even more useful in big scripts. The trap runs in the same places where `set -e` stops, so not inside `if` tests or after `||`.

## Pitfalls of strict mode
`set -euo pipefail` catches many bugs, but it has a few surprises.

| Line | Problem | Write instead |
|---|---|---|
| `(( count++ ))` | When count is 0, the expression is worth 0, so `(( ))` returns 1 and the script stops | `count=$((count + 1))` or `(( ++count ))` |
| `n=$(grep -c ERROR log)` | grep finds nothing, exits 1, and the script stops | `n=$(grep -c ERROR log \|\| true)` |
| `grep x f \| wc -l` | With pipefail, a grep that finds nothing fails the pipeline | `grep -c x f \|\| true` |
| `[[ -f $f ]] && echo found` as the last line | When the test is false, the script exits with 1 | `if [[ -f $f ]]; then echo found; fi` |
| `local x=$(cmd)` | `local` succeeds, so a failing `cmd` goes unnoticed | `local x; x=$(cmd)` |
| `echo "$UNSET_VAR"` | Stops with unbound variable | `"${UNSET_VAR:-}"` for optional ones |

## Messages and results
| Goes to | What | How |
|---|---|---|
| stdout | Results that other programs read: a list, a CSV, a plan | `echo` |
| stderr | Messages for people: progress, warnings, errors, usage | `echo ... >&2`, a `log` function |

Then `rotate-logs.sh -n /srv/gantry/logs > plan.txt` puts only the plan in the file, and the count still shows on the screen. A `-v` flag that makes the messages more detailed is a common next step.

## Safe to run twice
A script is **idempotent** when running it again after it worked does no harm and changes nothing more. Cron jobs run twice by mistake, and people run scripts again when they are not sure whether it worked.

| Instead of | Write |
|---|---|
| `mkdir /srv/x` | `mkdir -p /srv/x` |
| `gzip "$f"` without a check | Skip `$f` when `$f.gz` already exists |
| `echo "line" >> config` | `grep -qxF "line" config \|\| echo "line" >> config` |
| `ln -s target name` | `ln -sfn target name` |
| A loop that fails on an empty list | `(( ${#list[@]} )) \|\| { log "nothing to do"; exit 0; }` |

## Linting
`shellcheck rotate-logs.sh` reads the finished script and points at what is still fragile. Aim for no findings at all, so a new finding stands out the day it appears. Disable a check only with a comment that says why: `# shellcheck disable=SC2034  # read by the caller`.

## Walkthrough
1. Without a folder, bash stops with `$1: unbound variable`. Add `usage()` and `(( $# == 1 )) || usage`.
2. `scripts/opts-demo.sh -n` answers in the `:` branch. Without the leading colon, `-x` makes getopts print `illegal option -- x`. `-v -n crane berth4 berth5` leaves 2 arguments.
3. Add the getopts loop for `-d:` and `n`, then `shift "$((OPTIND - 1))"`. With `-d 10`, two files are left.
4. Check `[[ $days =~ ^[0-9]+$ ]]` and `[[ -d $folder ]]` with `die`.
5. `(( count++ ))` stops the dry run after one file. `count=$((count + 1))` fixes it, and the count reaches 3.
6. `scripts/rotate-logs.sh -n /srv/gantry/logs > ~/plan.txt`: the file holds three lines, the count is on the screen.
7. For each file: `tmp=$(mktemp "$f.gz.XXXXXX")`, `gzip -c "$f" > "$tmp"`, `mv "$tmp" "$f.gz"`, `rm "$f"`, with `trap cleanup EXIT` and `trap 'exit 130' INT`.
8. `trap 'log "failed with exit code $?"' ERR`. On `/srv/gantry/locked` gzip is denied and the trap reports code 1.
9. A second run finds no old .log files and says nothing to do. `shellcheck scripts/rotate-logs.sh` then prints nothing.
