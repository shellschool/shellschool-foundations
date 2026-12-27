# Functions and libraries

Turn repeated lines into functions, keep their variables to themselves, separate status from data, and share helpers between scripts with a small library.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/06-functions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Your first functions

### 1. Define a function `berth` in your shell that prints `Berth` and its first argument. Call it as `berth 4`

A function is a small command that you name yourself. Define it once with `name() { ...; }`, then call it by name with arguments, like any program. On one line, the spaces inside the braces and the `;` before `}` are required.

```
berth() { echo "Berth $1"; }
berth 4
```

### 2. Run `scripts/fn-args.sh crane`. Inside the function, what is `$1`?

A function gets its own `$1`, `$2` and `$#`, filled by the call. While it runs, the script's arguments are out of sight. That is why the same `$1` means two things in one file.

- Run the script with the argument `crane` and compare the two lines it prints.
- The first line is the script's view, the second line the function's view.

**Answer:** `berth4`

### 3. Run `scripts/leak.sh`. How many containers does the last line say there are?

Variables in bash are global. A function that sets `count` without `local` writes into the same `count` that the rest of the script uses. Bugs like this hide well, because both parts look right on their own.

- Run `scripts/leak.sh` and read the last line.
- The script set `count=10` at the start, but `tally` set its own `count` on the way.

**Answer:** `2`

### 4. Fix `leak.sh` so that the helper keeps its counter to itself, then run it again

`local count=0` makes a new variable that lives only while the function runs. The script's `count` stays untouched. Use `local` for every variable that a function needs for itself, and the loop variable too.

```
sed -i 's/^  count=0/  local count=0/' scripts/leak.sh
./scripts/leak.sh
```

### 5. Run `scripts/ret.sh`. The function `odd` asks for `return 300`. What does `$?` really give?

`return` sets the status of a function, like the exit code of a program. It is one byte, so it only goes from 0 to 255, and bigger numbers wrap around. Data never travels through `return`, only through output.

- Run `scripts/ret.sh` and read the last line.
- 300 does not fit in one byte. bash keeps the rest after taking away 256.

**Answer:** `44`

### 6. `walk.sh` calls itself for every folder it meets. Run it on `/srv/gate`. Which file lies deepest?

`walk` lists a folder and calls itself on every subfolder it finds, one indent deeper each time. Its variables are `local`, so an inner call cannot spoil the loop of the outer one. The most indented line is the deepest.

- Run `scripts/walk.sh /srv/gate` and look for the line with the most spaces in front.
- Follow archive, then 2026, then 11, then one more folder.

**Answer:** `gate-2026-11-12.log`

## Helpers every script needs

### 7. Give `gate-check.sh` a `log` function that writes a time stamp and the message to stderr, and use it for the status lines

A `log` function gives every message the same shape and sends it to stderr with `>&2`. stdout keeps only the result, so another program, a file or a pipe gets clean data while people still see what happens.

```
cat > scripts/gate-check.sh <<'EOF'
#!/bin/bash
# Morning check of the gate log
set -euo pipefail
log() {
  printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2
}
logfile=${1:-/srv/gate/gate.log}
log "Checking $logfile"
opened=$(grep -c ' OPEN ' "$logfile")
echo "Gate opened $opened times"
log "Done"
EOF
./scripts/gate-check.sh
./scripts/gate-check.sh 2>/dev/null
```

### 8. Add a `die` function that logs an ERROR line and ends the script with exit code 1. Stop early when the log cannot be read

`die` logs the reason and ends the whole script with exit code 1, because `exit` inside a function leaves the script, not only the function. `[[ -r $logfile ]] || die "..."` checks the input before anything else runs.

```
cat > scripts/gate-check.sh <<'EOF'
#!/bin/bash
# Morning check of the gate log
set -euo pipefail
log() {
  printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2
}
die() {
  log "ERROR: $*"
  exit 1
}
logfile=${1:-/srv/gate/gate.log}
[[ -r $logfile ]] || die "cannot read $logfile"
log "Checking $logfile"
opened=$(grep -c ' OPEN ' "$logfile")
echo "Gate opened $opened times"
log "Done"
EOF
./scripts/gate-check.sh /srv/gate/nope.log
```

### 9. `sort-ips.sh` calls `is_internal_ip`, which does not exist yet. Write it, so that private addresses return 0 and all others 1

A test function returns 0 for yes and 1 for no, and prints nothing. Then it reads like a question in `if is_internal_ip "$ip"; then`. A `case` with patterns is the clearest way to compare the address with the private ranges.

```
cat > scripts/sort-ips.sh <<'EOF'
#!/bin/bash
# Mark every visitor address as internal or external
set -euo pipefail
is_internal_ip() {
  case $1 in
    10.*|192.168.*|172.1[6-9].*|172.2[0-9].*|172.3[01].*) return 0 ;;
    *) return 1 ;;
  esac
}
while IFS= read -r ip; do
  if is_internal_ip "$ip"; then
    echo "$ip internal"
  else
    echo "$ip external"
  fi
done < /srv/gate/visitors.txt
EOF
./scripts/sort-ips.sh
```

### 10. How many addresses in `visitors.txt` are internal?

With a function that answers yes or no, counting is a matter of the right pipe. `grep -c internal` counts the lines that the script printed with that word.

- Run `./scripts/sort-ips.sh` and count the internal lines, or pipe it into `grep -c internal`.
- Two start with 10, one with 192.168 and one with 172.20.

**Answer:** `4`

## Share them

### 11. Move `log`, `die` and `is_internal_ip` into `scripts/harbour-lib.sh`, and let both scripts load it with `source`

A library is a file of functions that scripts load with `source`. Change a helper once, and every script that loads it gets the fix. `"$(dirname "$0")"` finds the library next to the script, wherever you start it from.

```
cat > scripts/harbour-lib.sh <<'EOF'
#!/bin/bash
# harbour-lib.sh: shared helpers. Load it with: source harbour-lib.sh
log() {
  printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2
}
die() {
  log "ERROR: $*"
  exit 1
}
is_internal_ip() {
  case $1 in
    10.*|192.168.*|172.1[6-9].*|172.2[0-9].*|172.3[01].*) return 0 ;;
    *) return 1 ;;
  esac
}
EOF
cat > scripts/sort-ips.sh <<'EOF'
#!/bin/bash
# Mark every visitor address as internal or external
set -euo pipefail
source "$(dirname "$0")/harbour-lib.sh"
while IFS= read -r ip; do
  if is_internal_ip "$ip"; then
    echo "$ip internal"
  else
    echo "$ip external"
  fi
done < /srv/gate/visitors.txt
EOF
cat > scripts/gate-check.sh <<'EOF'
#!/bin/bash
# Morning check of the gate log
set -euo pipefail
source "$(dirname "$0")/harbour-lib.sh"
logfile=${1:-/srv/gate/gate.log}
[[ -r $logfile ]] || die "cannot read $logfile"
log "Checking $logfile"
opened=$(grep -c ' OPEN ' "$logfile")
echo "Gate opened $opened times"
log "Done"
EOF
./scripts/sort-ips.sh
./scripts/gate-check.sh
```

### 12. Load the library into your own shell. What does `type -t is_internal_ip` print?

`type` tells you what a name really is: a function, an alias, a builtin or a program on disk. After `source`, the library's functions live in your own shell and you can call or inspect them there.

- Load the library with `source scripts/harbour-lib.sh`. Then ask `type -t`.
- `type -t is_internal_ip` prints one word.

**Answer:** `function`

## Your own shell

### 13. Running `scripts/shell-helpers.sh` does nothing useful. Guard it, so that it refuses to run and says how to load it

When a file of functions is run as a program, it defines its functions in a new shell that ends at once, and nothing says so. A guard compares `${BASH_SOURCE[0]}`, the file bash is reading, with `$0`, the program that was started, and stops with a hint.

```
cat >> scripts/shell-helpers.sh <<'EOF'
if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  echo "shell-helpers.sh holds functions. Load it with: source ~/scripts/shell-helpers.sh" >&2
  exit 1
fi
EOF
./scripts/shell-helpers.sh
```

### 14. Load `shell-helpers.sh` from your `~/.bashrc`, reload it, and let `mkcd` make and enter `~/case/2026-11`

`~/.bashrc` runs in every new interactive shell. One `source` line there loads your helpers everywhere. `mkcd` has to be a function, because a script would change the folder of its own shell and leave yours where it was.

```
echo 'source ~/scripts/shell-helpers.sh' >> ~/.bashrc
source ~/.bashrc
mkcd ~/case/2026-11
```
