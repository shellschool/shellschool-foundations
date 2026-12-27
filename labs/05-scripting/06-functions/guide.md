# Your first functions
## def > Defining a function
A function is a small command that you name yourself. Define it once with `name() { ...; }`, then call it by name with arguments, like any program. On one line, the spaces inside the braces and the `;` before `}` are required.
? Start with the name, then `()`, then the commands in braces. `$1` is the first argument.
? `berth() { echo "Berth $1"; }`
? Type `berth() { echo "Berth $1"; }`, then `berth 4`. It prints Berth 4.
! berth() { echo "Berth $1"; }
! berth 4
~ cmd /^berth\s*\(\)\s*\{[^}]*[^;\s]\s*\}/: bash needs a `;` or a new line before the closing `}`. Write `berth() { echo "Berth $1"; }`.
~ cmd /^berth\s*\(\)\s*\{\S/: bash needs a space after `{`.
~ cmd /^berth\s*$/: The function printed no number, because you called it without an argument. Try `berth 4`.
## args > Arguments in a function
A function gets its own `$1`, `$2` and `$#`, filled by the call. While it runs, the script's arguments are out of sight. That is why the same `$1` means two things in one file.
? Run the script with the argument `crane` and compare the two lines it prints.
? The first line is the script's view, the second line the function's view.
? The function was called as `show berth4 gate7 crane2`, so its `$1` is **berth4**.
~ ans crane: That is the script's `$1`. Look at the line that starts with function.
~ ans 3: That is `$#` inside the function. The task asks for `$1`.
## leak > Local variables
Variables in bash are global. A function that sets `count` without `local` writes into the same `count` that the rest of the script uses. Bugs like this hide well, because both parts look right on their own.
? Run `scripts/leak.sh` and read the last line.
? The script set `count=10` at the start, but `tally` set its own `count` on the way.
? It says **2**: tally overwrote the script's 10.
~ ans 10: That is what it should say. Run it and read what it really prints.
## local > Local variables
`local count=0` makes a new variable that lives only while the function runs. The script's `count` stays untouched. Use `local` for every variable that a function needs for itself, and the loop variable too.
? Change the line `count=0` inside `tally`.
? Put the word `local` in front of it: `local count=0`.
? `sed -i 's/^  count=0/  local count=0/' scripts/leak.sh`, then `./scripts/leak.sh`. The last line says 10.
! sed -i 's/^  count=0/  local count=0/' scripts/leak.sh
! ./scripts/leak.sh
~ if has(/home/learner/scripts/leak.sh, /^local count=10/m): `local` only works inside a function. Put it on the `count=0` line in `tally`.
~ if has(/home/learner/scripts/leak.sh, /\blocal\s+count\b/): The local is in. Run `./scripts/leak.sh` to see the 10.
## ret > Return codes and output
`return` sets the status of a function, like the exit code of a program. It is one byte, so it only goes from 0 to 255, and bigger numbers wrap around. Data never travels through `return`, only through output.
? Run `scripts/ret.sh` and read the last line.
? 300 does not fit in one byte. bash keeps the rest after taking away 256.
? It prints "odd returned **44**".
~ ans 300: A status cannot be bigger than 255. Run the script and read the last line.
~ ans 255: It does not stop at the top, it wraps around. Run the script.
~ ans 0: Read the last line of `scripts/ret.sh` once more.
## walk > Recursion
`walk` lists a folder and calls itself on every subfolder it finds, one indent deeper each time. Its variables are `local`, so an inner call cannot spoil the loop of the outer one. The most indented line is the deepest.
? Run `scripts/walk.sh /srv/gate` and look for the line with the most spaces in front.
? Follow archive, then 2026, then 11, then one more folder.
? The deepest file is **gate-2026-11-12.log**, in `archive/2026/11/week46`.
~ ans week46: That is the folder. The task asks for the file inside it.
~ ans gate-2026-11-01.log: That one lies one folder higher. Look inside week46.
# Helpers every script needs
## log > Logging and dying
A `log` function gives every message the same shape and sends it to stderr with `>&2`. stdout keeps only the result, so another program, a file or a pipe gets clean data while people still see what happens.
? Write `log() { printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2; }` near the top, then use `log` instead of `echo` for Checking and Done.
? Keep `echo "Gate opened $opened times"` as it is. That line is the result.
? Rewrite the script as below, run `./scripts/gate-check.sh`, then `./scripts/gate-check.sh 2>/dev/null`. The second run prints only Gate opened 3 times.
! cat > scripts/gate-check.sh <<'EOF'
! #!/bin/bash
! # Morning check of the gate log
! set -euo pipefail
! log() {
!   printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2
! }
! logfile=${1:-/srv/gate/gate.log}
! log "Checking $logfile"
! opened=$(grep -c ' OPEN ' "$logfile")
! echo "Gate opened $opened times"
! log "Done"
! EOF
! ./scripts/gate-check.sh
! ./scripts/gate-check.sh 2>/dev/null
~ if has(/home/learner/scripts/gate-check.sh, /^\s*log\b/m) && !has(/home/learner/scripts/gate-check.sh, />&2/): The log function needs `>&2` at the end of its printf, or its lines go to stdout with the data.
~ if has(/home/learner/scripts/gate-check.sh, /log\s+"?Gate opened/): The count is the result. Print it with `echo`, so it stays on stdout.
~ if has(/home/learner/scripts/gate-check.sh, /^\s*log\b/m): Now prove it: run `./scripts/gate-check.sh`, then `./scripts/gate-check.sh 2>/dev/null`.
## die > Logging and dying
`die` logs the reason and ends the whole script with exit code 1, because `exit` inside a function leaves the script, not only the function. `[[ -r $logfile ]] || die "..."` checks the input before anything else runs.
? Write `die() { log "ERROR: $*"; exit 1; }` under `log`.
? Before the first `log`, add `[[ -r $logfile ]] || die "cannot read $logfile"`.
? The full script is below. Then run `./scripts/gate-check.sh /srv/gate/nope.log`. It prints a time, ERROR: cannot read /srv/gate/nope.log, and `echo $?` gives 1.
! cat > scripts/gate-check.sh <<'EOF'
! #!/bin/bash
! # Morning check of the gate log
! set -euo pipefail
! log() {
!   printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 1
! }
! logfile=${1:-/srv/gate/gate.log}
! [[ -r $logfile ]] || die "cannot read $logfile"
! log "Checking $logfile"
! opened=$(grep -c ' OPEN ' "$logfile")
! echo "Gate opened $opened times"
! log "Done"
! EOF
! ./scripts/gate-check.sh /srv/gate/nope.log
~ cmd /gate-check\.sh\s+\S*nope/: Read the last line. Without the check, grep complains instead of your script, and the message has no time stamp.
~ if has(/home/learner/scripts/gate-check.sh, /^\s*die\b/m) && !has(/home/learner/scripts/gate-check.sh, /exit 1/): `die` must end the script with `exit 1`. A `return` would only leave the function.
~ if has(/home/learner/scripts/gate-check.sh, /^\s*die\b/m): Now try it on a file that does not exist: `./scripts/gate-check.sh /srv/gate/nope.log`.
## ip > Return codes and output
A test function returns 0 for yes and 1 for no, and prints nothing. Then it reads like a question in `if is_internal_ip "$ip"; then`. A `case` with patterns is the clearest way to compare the address with the private ranges.
? Run the script first. bash cannot find the function, and the `if` takes that as no, so every address counts as external.
? Define the function at the top of the script, before the loop. `case $1 in 10.*|192.168.*) return 0 ;; esac` is the start.
? The ranges for 172 need three patterns: `172.1[6-9].*`, `172.2[0-9].*` and `172.3[01].*`. The full script is below. Then run `./scripts/sort-ips.sh`.
! cat > scripts/sort-ips.sh <<'EOF'
! #!/bin/bash
! # Mark every visitor address as internal or external
! set -euo pipefail
! is_internal_ip() {
!   case $1 in
!     10.*|192.168.*|172.1[6-9].*|172.2[0-9].*|172.3[01].*) return 0 ;;
!     *) return 1 ;;
!   esac
! }
! while IFS= read -r ip; do
!   if is_internal_ip "$ip"; then
!     echo "$ip internal"
!   else
!     echo "$ip external"
!   fi
! done < /srv/gate/visitors.txt
! EOF
! ./scripts/sort-ips.sh
~ cmd /sort-ips\.sh/: Read the first line of the output: `command not found` means the function is missing or defined after the line that calls it.
~ if has(/home/learner/scripts/sort-ips.sh, /is_internal_ip\s*\(\)/) && !has(/home/learner/scripts/sort-ips.sh, /172/): 10.x and 192.168.x are not the only private ranges. 172.16.0.0 to 172.31.255.255 is the third.
~ if has(/home/learner/scripts/sort-ips.sh, /is_internal_ip\s*\(\)[\s\S]*echo\s+(0|1|true|yes)\b/): A test function says yes or no with `return 0` or `return 1`, not with echo.
## count > Return codes and output
With a function that answers yes or no, counting is a matter of the right pipe. `grep -c internal` counts the lines that the script printed with that word.
? Run `./scripts/sort-ips.sh` and count the internal lines, or pipe it into `grep -c internal`.
? Two start with 10, one with 192.168 and one with 172.20.
? There are **4** internal addresses.
~ ans 3: Did your function know 172.20.1.9? 172.16 to 172.31 is private too.
~ ans 8: Some of those are documentation addresses that look like the internet: 203.0.113, 198.51.100 and 192.0.2 are external.
# Share them
## lib > Libraries and source
A library is a file of functions that scripts load with `source`. Change a helper once, and every script that loads it gets the fix. `"$(dirname "$0")"` finds the library next to the script, wherever you start it from.
? Create `scripts/harbour-lib.sh` with the three functions. It needs no `set -euo pipefail`, because it only defines functions.
? In each script, replace the functions with the line `source "$(dirname "$0")/harbour-lib.sh"`, right under `set -euo pipefail`.
? Use the commands below: they write the library and the two shorter scripts. Then run both scripts.
! cat > scripts/harbour-lib.sh <<'EOF'
! #!/bin/bash
! # harbour-lib.sh: shared helpers. Load it with: source harbour-lib.sh
! log() {
!   printf '%s %s\n' "$(date '+%H:%M:%S')" "$*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 1
! }
! is_internal_ip() {
!   case $1 in
!     10.*|192.168.*|172.1[6-9].*|172.2[0-9].*|172.3[01].*) return 0 ;;
!     *) return 1 ;;
!   esac
! }
! EOF
! cat > scripts/sort-ips.sh <<'EOF'
! #!/bin/bash
! # Mark every visitor address as internal or external
! set -euo pipefail
! source "$(dirname "$0")/harbour-lib.sh"
! while IFS= read -r ip; do
!   if is_internal_ip "$ip"; then
!     echo "$ip internal"
!   else
!     echo "$ip external"
!   fi
! done < /srv/gate/visitors.txt
! EOF
! cat > scripts/gate-check.sh <<'EOF'
! #!/bin/bash
! # Morning check of the gate log
! set -euo pipefail
! source "$(dirname "$0")/harbour-lib.sh"
! logfile=${1:-/srv/gate/gate.log}
! [[ -r $logfile ]] || die "cannot read $logfile"
! log "Checking $logfile"
! opened=$(grep -c ' OPEN ' "$logfile")
! echo "Gate opened $opened times"
! log "Done"
! EOF
! ./scripts/sort-ips.sh
! ./scripts/gate-check.sh
~ if has(/home/learner/scripts/sort-ips.sh, /source\s+"?harbour-lib/): `source harbour-lib.sh` only works when you start the script from inside `scripts`. Use `source "$(dirname "$0")/harbour-lib.sh"`.
~ if has(/home/learner/scripts/sort-ips.sh, /is_internal_ip\s*\(\)/): The script still has its own copy of `is_internal_ip`. Delete it, the library has one now.
~ if !exists(/home/learner/scripts/harbour-lib.sh): Create the library first: `scripts/harbour-lib.sh`.
## type > Looking at functions
`type` tells you what a name really is: a function, an alias, a builtin or a program on disk. After `source`, the library's functions live in your own shell and you can call or inspect them there.
? Load the library with `source scripts/harbour-lib.sh`. Then ask `type -t`.
? `type -t is_internal_ip` prints one word.
? It prints **function**.
~ ans file: That would be a program on disk. Source the library first, then ask again.
~ ans builtin: Builtins are part of bash itself. This name comes from your library.
# Your own shell
## guard > Guarding a library
When a file of functions is run as a program, it defines its functions in a new shell that ends at once, and nothing says so. A guard compares `${BASH_SOURCE[0]}`, the file bash is reading, with `$0`, the program that was started, and stops with a hint.
? First run `./scripts/shell-helpers.sh`. It ends without a word, and `mkcd` still does not exist in your shell.
? At the end of the file add `if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then`, an echo to `>&2`, `exit 1` and `fi`.
? Append the guard with the command below, then run `./scripts/shell-helpers.sh`. It now says how to load it.
! cat >> scripts/shell-helpers.sh <<'EOF'
! if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
!   echo "shell-helpers.sh holds functions. Load it with: source ~/scripts/shell-helpers.sh" >&2
!   exit 1
! fi
! EOF
! ./scripts/shell-helpers.sh
~ if has(/home/learner/scripts/shell-helpers.sh, /BASH_SOURCE/) && !has(/home/learner/scripts/shell-helpers.sh, /source/): Let the message say how to load the file, with the word source in it.
~ if has(/home/learner/scripts/shell-helpers.sh, /BASH_SOURCE/): The guard is in. Run `./scripts/shell-helpers.sh` to see it work.
## bashrc > Functions in your shell
`~/.bashrc` runs in every new interactive shell. One `source` line there loads your helpers everywhere. `mkcd` has to be a function, because a script would change the folder of its own shell and leave yours where it was.
? Append `source ~/scripts/shell-helpers.sh` to `~/.bashrc`.
? Then `source ~/.bashrc`, so the open shell reads it again.
? `echo 'source ~/scripts/shell-helpers.sh' >> ~/.bashrc`, `source ~/.bashrc`, then `mkcd ~/case/2026-11`. `pwd` shows the new folder.
! echo 'source ~/scripts/shell-helpers.sh' >> ~/.bashrc
! source ~/.bashrc
! mkcd ~/case/2026-11
~ cmd /^mkcd/: If bash says command not found, the shell has not read the helpers yet. Run `source ~/.bashrc` first.
~ cmd /^echo [^>]*[^>]>\s*~\/\.bashrc/: One `>` replaces the whole file. Use `>>` to add a line.
~ if has(/home/learner/.bashrc, /shell-helpers/): The line is in `~/.bashrc`. Load it with `source ~/.bashrc`, then try `mkcd ~/case/2026-11`.
