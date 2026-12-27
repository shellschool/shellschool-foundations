# Options, errors and cleanup

Grow a draft into a tool that others can trust. It explains how to use it, takes options with getopts, checks its input, cleans up after itself, reports errors clearly and can safely run twice.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/07-robust-scripts) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A tool that explains itself

### 1. Run `scripts/rotate-logs.sh` without a folder. Which variable does bash call unbound?

`set -u` stops a script that reads a variable nobody set. That protects the files, but the message is written for the author, not for the person who called the script. It does not say what was missing or how to call it.

- Run the script with nothing after its name and read the last part of the error.
- Inside a script, the first argument is called `$1`.

**Answer:** `$1`

### 2. Give `rotate-logs.sh` a `usage` function that prints how to call it to stderr and exits with 2. Call it when the number of arguments is wrong

A `usage` function prints how to call the script, to stderr, and exits with 2, the usual code for wrong use. Check the number of arguments before you read `$1`, so `set -u` never has to step in.

```
cat > scripts/rotate-logs.sh <<'EOF'
#!/bin/bash
# rotate-logs.sh: compress .log files that have not changed for some days
set -euo pipefail
usage() {
  echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
  exit 2
}
(( $# == 1 )) || usage
folder=$1
days=7
mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
for f in "${old[@]}"; do
  echo "would compress $f"
done
EOF
./scripts/rotate-logs.sh
```

### 3. Run `scripts/opts-demo.sh -n` without a name. Which branch of the `case` answers, `\?` or `:`?

A colon at the very start of the option string switches getopts to silent mode. It then reports problems to the script instead of printing them: `\?` for an unknown option, `:` for an option whose value is missing. Either way the letter is in `$OPTARG`.

- Run `scripts/opts-demo.sh -n` and read which case printed the message.
- `-n` needs a name, and none came after it.

**Answer:** `:`

### 4. Remove the colon at the start of `":vn:o:"` in `opts-demo.sh` and run `scripts/opts-demo.sh -x`. What does getopts itself print after the script name?

Without the leading colon, getopts prints its own message to stderr and puts `?` into the variable, for every kind of problem. The message is short and in the style of the old Unix tools. Silent mode lets you write better ones.

- Edit the getopts line of `scripts/opts-demo.sh` so that the string reads `"vn:o:"`, then run it with `-x`.
- `sed -i 's/":vn:o:"/"vn:o:"/' scripts/opts-demo.sh`, then `scripts/opts-demo.sh -x`.

**Answer:** `illegal option -- x`

### 5. Run `scripts/opts-demo.sh -v -n crane berth4 berth5`. How many arguments are left after the shift?

`OPTIND` holds the number of the next argument getopts would read. `shift "$((OPTIND - 1))"` drops all the options, so that `$1` is the first real argument and `$#` counts only those.

- Run the command and read the last line.
- Four words are options and their values: `-v`, `-n`, `crane`. What is left?

**Answer:** `2`

### 6. Teach `rotate-logs.sh` the options `-d DAYS` and `-n` with getopts

The option string `":d:n"` says: `-d` takes a value, `-n` is a flag, and getopts stays quiet. After the loop, the shift leaves only the folder. The values start as defaults, so the options are optional.

```
cat > scripts/rotate-logs.sh <<'EOF'
#!/bin/bash
# rotate-logs.sh: compress .log files that have not changed for some days
set -euo pipefail
usage() {
  echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
  exit 2
}
days=7
dry=0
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
(( $# == 1 )) || usage
folder=$1
mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
for f in "${old[@]}"; do
  echo "would compress $f"
done
EOF
./scripts/rotate-logs.sh -d 10 /srv/gantry/logs
./scripts/rotate-logs.sh -n /srv/gantry/logs
```

### 7. Stop with a clear message when DAYS is not a whole number or the folder does not exist

Everything from outside is checked before any work starts. A pattern test like `[[ $days =~ ^[0-9]+$ ]]` makes sure DAYS is a whole number, and `[[ -d $folder ]]` that the folder exists. `die` gives each problem a clear sentence and exit code 1.

```
cat > scripts/rotate-logs.sh <<'EOF'
#!/bin/bash
# rotate-logs.sh: compress .log files that have not changed for some days
set -euo pipefail
usage() {
  echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
  exit 2
}
log() {
  echo "rotate-logs: $*" >&2
}
die() {
  log "ERROR: $*"
  exit 1
}
days=7
dry=0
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
(( $# == 1 )) || usage
folder=$1
[[ $days =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, not '$days'"
[[ -d $folder ]] || die "not a folder: $folder"
mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
for f in "${old[@]}"; do
  echo "would compress $f"
done
EOF
./scripts/rotate-logs.sh -d ten /srv/gantry/logs
./scripts/rotate-logs.sh /srv/gantry/nope
```

## Strict mode without surprises

### 8. Count the files: `count=0` before the loop, `(( count++ ))` inside it, and the total on stderr after it. Run `scripts/rotate-logs.sh -n /srv/gantry/logs`. How many files does it list now?

`(( expr ))` returns 1 when the expression is worth 0. `count++` hands back the old value before it adds one, so the first time it is worth 0. To `set -e` that looks like a failed command, and the script stops without a word.

- Add the three lines, run the dry run and count the would compress lines. Then `echo $?`.
- The first time round, `count++` is worth 0.

**Answer:** `1`

### 9. Make the counter safe under `set -e`, so that the dry run lists all three files and reports 3

`count=$((count + 1))` is an assignment, and assignments always succeed. `(( ++count ))` also works, because it hands back the new value, which is 1 the first time. `(( count++ )) || true` hides the problem instead of fixing it.

```
cat > scripts/rotate-logs.sh <<'EOF'
#!/bin/bash
# rotate-logs.sh: compress .log files that have not changed for some days
set -euo pipefail
usage() {
  echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
  exit 2
}
log() {
  echo "rotate-logs: $*" >&2
}
die() {
  log "ERROR: $*"
  exit 1
}
days=7
dry=0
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
(( $# == 1 )) || usage
folder=$1
[[ $days =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, not '$days'"
[[ -d $folder ]] || die "not a folder: $folder"
mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
count=0
for f in "${old[@]}"; do
  echo "would compress $f"
  count=$((count + 1))
done
log "$count old files"
EOF
./scripts/rotate-logs.sh -n /srv/gantry/logs
```

### 10. Save the plan of a dry run in `~/plan.txt`. The file must hold only the file names, while the count still shows on the screen

stdout is for results, stderr for messages. A redirect with `>` only catches stdout, so the plan lands in the file while `log` and `die` still talk to the person at the screen. That is what makes the output usable by other programs.

```
./scripts/rotate-logs.sh -n /srv/gantry/logs > ~/plan.txt
cat ~/plan.txt
```

## Clean up, report, repeat

### 11. Now let it really compress: through a temporary file from `mktemp`, with a `trap` that removes it on EXIT and a trap for INT. Then run it on `/srv/gantry/logs`

gzip writes into a temporary file first, and only a finished file is moved to its real name. If the script stops halfway, the EXIT trap removes the leftover. The INT trap turns Ctrl+C into `exit 130`, which runs the EXIT trap too.

```
cat > scripts/rotate-logs.sh <<'EOF'
#!/bin/bash
# rotate-logs.sh: compress .log files that have not changed for some days
set -euo pipefail
usage() {
  echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
  exit 2
}
log() {
  echo "rotate-logs: $*" >&2
}
die() {
  log "ERROR: $*"
  exit 1
}
days=7
dry=0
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
(( $# == 1 )) || usage
folder=$1
[[ $days =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, not '$days'"
[[ -d $folder ]] || die "not a folder: $folder"
tmp=""
cleanup() {
  if [[ -n $tmp && -e $tmp ]]; then
    rm -f "$tmp"
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
if (( ${#old[@]} == 0 )); then
  log "nothing to do"
  exit 0
fi
count=0
for f in "${old[@]}"; do
  if (( dry )); then
    echo "would compress $f"
  else
    tmp=$(mktemp "$f.gz.XXXXXX")
    gzip -c "$f" > "$tmp"
    mv "$tmp" "$f.gz"
    rm "$f"
    echo "compressed $f"
  fi
  count=$((count + 1))
done
log "$count old files"
EOF
./scripts/rotate-logs.sh /srv/gantry/logs
```

### 12. Add an ERR trap that says `failed with exit code` and the code. Run the script on `/srv/gantry/locked`, where one log belongs to root

The ERR trap runs whenever a command fails where `set -e` would stop. Inside it, `$?` still holds the code of the failed command. One line turns a silent stop into a message that says the script did not finish.

```
sed -i "/^trap 'exit 130' INT$/a trap 'log \"failed with exit code \$?\"' ERR" scripts/rotate-logs.sh
./scripts/rotate-logs.sh /srv/gantry/locked
```

### 13. Run the real rotation on `/srv/gantry/logs` a second time. It must change nothing, say `nothing to do` and exit with 0

A second run finds no old .log files, because the first run turned them into .gz files. The script must notice that, say so and exit with 0: nothing to do is a success, not an error.

```
./scripts/rotate-logs.sh /srv/gantry/logs
```

### 14. Install `shellcheck` and fix `rotate-logs.sh` until it finds nothing

ShellCheck reads the finished tool and points at what is still fragile, like a missing quote or a variable that is set but never used. Aim for no findings at all, so that a new one stands out the day it appears.

```
sudo apt install -y shellcheck
shellcheck scripts/rotate-logs.sh
```
