# A tool that explains itself
## bare > Usage and wrong use
`set -u` stops a script that reads a variable nobody set. That protects the files, but the message is written for the author, not for the person who called the script. It does not say what was missing or how to call it.
? Run the script with nothing after its name and read the last part of the error.
? Inside a script, the first argument is called `$1`.
? bash says **$1**: unbound variable.
~ ans folder: The script calls it folder later, but bash complains about the argument itself. Read the error once more.
~ ans $folder: bash stops one step earlier, on the right side of `folder=$1`.
## usage > Usage and wrong use
A `usage` function prints how to call the script, to stderr, and exits with 2, the usual code for wrong use. Check the number of arguments before you read `$1`, so `set -u` never has to step in.
? Add a function that echoes a line starting with `Usage:` to `>&2` and then runs `exit 2`.
? Before `folder=$1`, add `(( $# == 1 )) || usage`.
? Write the version below, then run `./scripts/rotate-logs.sh` without a folder. It prints the usage line, and `echo $?` gives 2.
! cat > scripts/rotate-logs.sh <<'EOF'
! #!/bin/bash
! # rotate-logs.sh: compress .log files that have not changed for some days
! set -euo pipefail
! usage() {
!   echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
!   exit 2
! }
! (( $# == 1 )) || usage
! folder=$1
! days=7
! mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
! for f in "${old[@]}"; do
!   echo "would compress $f"
! done
! EOF
! ./scripts/rotate-logs.sh
~ if has(/home/learner/scripts/rotate-logs.sh, /usage\s*\(\)/) && !has(/home/learner/scripts/rotate-logs.sh, /exit 2/): The usage function should end the script with `exit 2`, the code for wrong use.
~ if has(/home/learner/scripts/rotate-logs.sh, /echo "?Usage[^>]*$/m): The usage line goes to stderr: add `>&2` at the end of the echo.
~ if has(/home/learner/scripts/rotate-logs.sh, /usage\s*\(\)/): Now run `./scripts/rotate-logs.sh` without a folder and look for the Usage line.
## colon > Options with getopts
A colon at the very start of the option string switches getopts to silent mode. It then reports problems to the script instead of printing them: `\?` for an unknown option, `:` for an option whose value is missing. Either way the letter is in `$OPTARG`.
? Run `scripts/opts-demo.sh -n` and read which case printed the message.
? `-n` needs a name, and none came after it.
? The branch **:** answers: case :, option -n needs a value.
~ ans \?: That one is for options that getopts does not know. `-n` is known, its value is missing.
~ ans ?: That one is for options that getopts does not know. `-n` is known, its value is missing.
## loud > Options with getopts
Without the leading colon, getopts prints its own message to stderr and puts `?` into the variable, for every kind of problem. The message is short and in the style of the old Unix tools. Silent mode lets you write better ones.
? Edit the getopts line of `scripts/opts-demo.sh` so that the string reads `"vn:o:"`, then run it with `-x`.
? `sed -i 's/":vn:o:"/"vn:o:"/' scripts/opts-demo.sh`, then `scripts/opts-demo.sh -x`.
? getopts prints the script name and **illegal option -- x**.
~ ans unknown option -x: That is the script's own message from silent mode. Remove the colon first, then run it again.
~ ans case \?: unknown option -x: That is the script's message. Without the colon, getopts adds a line of its own above it.
## shift > Options with getopts
`OPTIND` holds the number of the next argument getopts would read. `shift "$((OPTIND - 1))"` drops all the options, so that `$1` is the first real argument and `$#` counts only those.
? Run the command and read the last line.
? Four words are options and their values: `-v`, `-n`, `crane`. What is left?
? **2** arguments are left: berth4 and berth5.
~ ans 5: That is before the shift. The last line shows what is left after it.
~ ans 4: `-n crane` counts as two words, and both are gone after the shift.
## opts > Options with getopts
The option string `":d:n"` says: `-d` takes a value, `-n` is a flag, and getopts stays quiet. After the loop, the shift leaves only the folder. The values start as defaults, so the options are optional.
? Set `days=7`, `dry=0` and `OPTIND=1` first. Then a `while getopts ":d:n" opt` loop with a `case` for `d`, `n`, `:` and `\?`.
? After the loop: `shift "$((OPTIND - 1))"`, then the check for one argument, then `folder=$1`.
? Write the version below and run `./scripts/rotate-logs.sh -d 10 /srv/gantry/logs` and `./scripts/rotate-logs.sh -n /srv/gantry/logs`.
! cat > scripts/rotate-logs.sh <<'EOF'
! #!/bin/bash
! # rotate-logs.sh: compress .log files that have not changed for some days
! set -euo pipefail
! usage() {
!   echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
!   exit 2
! }
! days=7
! dry=0
! OPTIND=1
! while getopts ":d:n" opt; do
!   case $opt in
!     d) days=$OPTARG ;;
!     n) dry=1 ;;
!     :) echo "option -$OPTARG needs a value" >&2; usage ;;
!     \?) echo "unknown option -$OPTARG" >&2; usage ;;
!   esac
! done
! shift "$((OPTIND - 1))"
! (( $# == 1 )) || usage
! folder=$1
! mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
! for f in "${old[@]}"; do
!   echo "would compress $f"
! done
! EOF
! ./scripts/rotate-logs.sh -d 10 /srv/gantry/logs
! ./scripts/rotate-logs.sh -n /srv/gantry/logs
~ cmd /rotate-logs\.sh\s+\S+\s+-[dn]/: getopts stops at the first word that is not an option. Put the options before the folder.
~ if has(/home/learner/scripts/rotate-logs.sh, /getopts/) && !has(/home/learner/scripts/rotate-logs.sh, /shift/): After the loop, `shift "$((OPTIND - 1))"`, or `$1` is still the first option.
~ if has(/home/learner/scripts/rotate-logs.sh, /getopts\s+["']?:?d?n:?d?["']?\s/) && !has(/home/learner/scripts/rotate-logs.sh, /getopts\s+["']?:?(n?d:n?)["']?\s/): `-d` takes a value, so its letter needs a colon after it: `":d:n"`.
~ if has(/home/learner/scripts/rotate-logs.sh, /getopts/): Now prove it: `./scripts/rotate-logs.sh -d 10 /srv/gantry/logs` should list only two files.
## valid > Checking input
Everything from outside is checked before any work starts. A pattern test like `[[ $days =~ ^[0-9]+$ ]]` makes sure DAYS is a whole number, and `[[ -d $folder ]]` that the folder exists. `die` gives each problem a clear sentence and exit code 1.
? Add `log` and `die` functions that write to stderr, as in the lab about functions.
? After `folder=$1`: `[[ $days =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, not '$days'"` and `[[ -d $folder ]] || die "not a folder: $folder"`.
? Write the version below and try `./scripts/rotate-logs.sh -d ten /srv/gantry/logs` and `./scripts/rotate-logs.sh /srv/gantry/nope`.
! cat > scripts/rotate-logs.sh <<'EOF'
! #!/bin/bash
! # rotate-logs.sh: compress .log files that have not changed for some days
! set -euo pipefail
! usage() {
!   echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
!   exit 2
! }
! log() {
!   echo "rotate-logs: $*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 1
! }
! days=7
! dry=0
! OPTIND=1
! while getopts ":d:n" opt; do
!   case $opt in
!     d) days=$OPTARG ;;
!     n) dry=1 ;;
!     :) echo "option -$OPTARG needs a value" >&2; usage ;;
!     \?) echo "unknown option -$OPTARG" >&2; usage ;;
!   esac
! done
! shift "$((OPTIND - 1))"
! (( $# == 1 )) || usage
! folder=$1
! [[ $days =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, not '$days'"
! [[ -d $folder ]] || die "not a folder: $folder"
! mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
! for f in "${old[@]}"; do
!   echo "would compress $f"
! done
! EOF
! ./scripts/rotate-logs.sh -d ten /srv/gantry/logs
! ./scripts/rotate-logs.sh /srv/gantry/nope
~ cmd /rotate-logs\.sh\s.*-d\s+ten/: If find complains, the check is missing or comes too late. It belongs before the `mapfile` line.
~ if has(/home/learner/scripts/rotate-logs.sh, /=~\s*"\^/): Do not quote the pattern after `=~`. With quotes, bash compares plain text.
~ if has(/home/learner/scripts/rotate-logs.sh, /=~/): Now try both bad inputs: `-d ten`, and the folder `/srv/gantry/nope`.
# Strict mode without surprises
## zero > Pitfalls of strict mode
`(( expr ))` returns 1 when the expression is worth 0. `count++` hands back the old value before it adds one, so the first time it is worth 0. To `set -e` that looks like a failed command, and the script stops without a word.
? Add the three lines, run the dry run and count the would compress lines. Then `echo $?`.
? The first time round, `count++` is worth 0.
? It lists **1** file, then stops with exit code 1 and no message.
~ ans 3: That is what it should list. Add `(( count++ ))` after the echo in the loop and run the dry run again.
~ ans 4: Only three files are old enough. Run `./scripts/rotate-logs.sh -n /srv/gantry/logs` with the counter in it.
## fixcount > Pitfalls of strict mode
`count=$((count + 1))` is an assignment, and assignments always succeed. `(( ++count ))` also works, because it hands back the new value, which is 1 the first time. `(( count++ )) || true` hides the problem instead of fixing it.
? Replace `(( count++ ))` with an assignment.
? `count=$((count + 1))`, then run the dry run again.
? Write the version below, then `./scripts/rotate-logs.sh -n /srv/gantry/logs`. It lists three files and reports 3 old files.
! cat > scripts/rotate-logs.sh <<'EOF'
! #!/bin/bash
! # rotate-logs.sh: compress .log files that have not changed for some days
! set -euo pipefail
! usage() {
!   echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
!   exit 2
! }
! log() {
!   echo "rotate-logs: $*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 1
! }
! days=7
! dry=0
! OPTIND=1
! while getopts ":d:n" opt; do
!   case $opt in
!     d) days=$OPTARG ;;
!     n) dry=1 ;;
!     :) echo "option -$OPTARG needs a value" >&2; usage ;;
!     \?) echo "unknown option -$OPTARG" >&2; usage ;;
!   esac
! done
! shift "$((OPTIND - 1))"
! (( $# == 1 )) || usage
! folder=$1
! [[ $days =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, not '$days'"
! [[ -d $folder ]] || die "not a folder: $folder"
! mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
! count=0
! for f in "${old[@]}"; do
!   echo "would compress $f"
!   count=$((count + 1))
! done
! log "$count old files"
! EOF
! ./scripts/rotate-logs.sh -n /srv/gantry/logs
~ if has(/home/learner/scripts/rotate-logs.sh, /\(\(\s*count\+\+\s*\)\)(?!\s*\|\|)/): `(( count++ ))` is still there. Change it to `count=$((count + 1))`.
~ if has(/home/learner/scripts/rotate-logs.sh, /count/): Run the dry run: `./scripts/rotate-logs.sh -n /srv/gantry/logs`.
## streams > Messages and results
stdout is for results, stderr for messages. A redirect with `>` only catches stdout, so the plan lands in the file while `log` and `die` still talk to the person at the screen. That is what makes the output usable by other programs.
? Run the dry run with `> ~/plan.txt` at the end, then `cat ~/plan.txt`.
? If the count ends up in the file, the line that prints it is missing `>&2`. `log` adds it for you.
? `./scripts/rotate-logs.sh -n /srv/gantry/logs > ~/plan.txt` shows rotate-logs: 3 old files on the screen, and the file holds the three would compress lines.
! ./scripts/rotate-logs.sh -n /srv/gantry/logs > ~/plan.txt
! cat ~/plan.txt
~ if has(/home/learner/plan.txt, /old files|\b3\b/): The count ended up in the file. Print it with `log`, or add `>&2`, and run the command again.
~ cmd /rotate-logs\.sh.*2>/: `2>` sends stderr into the file. The task wants stdout in the file, so a plain `>`.
# Clean up, report, repeat
## real > Temporary files and trap
gzip writes into a temporary file first, and only a finished file is moved to its real name. If the script stops halfway, the EXIT trap removes the leftover. The INT trap turns Ctrl+C into `exit 130`, which runs the EXIT trap too.
? Set `tmp=""` and a `cleanup` function that removes `$tmp` if it exists, then `trap cleanup EXIT` and `trap 'exit 130' INT`.
? In the loop: if `dry` is 1, echo would compress. Otherwise `tmp=$(mktemp "$f.gz.XXXXXX")`, `gzip -c "$f" > "$tmp"`, `mv "$tmp" "$f.gz"`, `rm "$f"`. When the list is empty, log nothing to do and exit 0.
? Write the version below and run `./scripts/rotate-logs.sh /srv/gantry/logs`.
! cat > scripts/rotate-logs.sh <<'EOF'
! #!/bin/bash
! # rotate-logs.sh: compress .log files that have not changed for some days
! set -euo pipefail
! usage() {
!   echo "Usage: rotate-logs.sh [-d DAYS] [-n] FOLDER" >&2
!   exit 2
! }
! log() {
!   echo "rotate-logs: $*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 1
! }
! days=7
! dry=0
! OPTIND=1
! while getopts ":d:n" opt; do
!   case $opt in
!     d) days=$OPTARG ;;
!     n) dry=1 ;;
!     :) echo "option -$OPTARG needs a value" >&2; usage ;;
!     \?) echo "unknown option -$OPTARG" >&2; usage ;;
!   esac
! done
! shift "$((OPTIND - 1))"
! (( $# == 1 )) || usage
! folder=$1
! [[ $days =~ ^[0-9]+$ ]] || die "DAYS must be a whole number, not '$days'"
! [[ -d $folder ]] || die "not a folder: $folder"
! tmp=""
! cleanup() {
!   if [[ -n $tmp && -e $tmp ]]; then
!     rm -f "$tmp"
!   fi
! }
! trap cleanup EXIT
! trap 'exit 130' INT
! mapfile -t old < <(find "$folder" -maxdepth 1 -name '*.log' -mtime +"$days" | sort)
! if (( ${#old[@]} == 0 )); then
!   log "nothing to do"
!   exit 0
! fi
! count=0
! for f in "${old[@]}"; do
!   if (( dry )); then
!     echo "would compress $f"
!   else
!     tmp=$(mktemp "$f.gz.XXXXXX")
!     gzip -c "$f" > "$tmp"
!     mv "$tmp" "$f.gz"
!     rm "$f"
!     echo "compressed $f"
!   fi
!   count=$((count + 1))
! done
! log "$count old files"
! EOF
! ./scripts/rotate-logs.sh /srv/gantry/logs
~ if has(/home/learner/scripts/rotate-logs.sh, /trap\s+"[^"]*\$tmp/): With double quotes, `$tmp` is filled in when the trap is set, while it is still empty. Use single quotes or a function.
~ if exists(/srv/gantry/logs/gantry-2026-11-01.log.gz) && exists(/srv/gantry/logs/gantry-2026-11-01.log): The .gz is there, but the original is too. Remove `$f` after the move.
~ if gone(/srv/gantry/logs/gantry-2026-11-12.log): A log that is only 6 days old was compressed. The script should only touch files older than DAYS.
~ if has(/home/learner/scripts/rotate-logs.sh, /mktemp/) && has(/home/learner/scripts/rotate-logs.sh, /trap\s.*EXIT/): Run it for real now, without `-n`: `./scripts/rotate-logs.sh /srv/gantry/logs`.
## err > The ERR trap
The ERR trap runs whenever a command fails where `set -e` would stop. Inside it, `$?` still holds the code of the failed command. One line turns a silent stop into a message that says the script did not finish.
? Add `trap 'log "failed with exit code $?"' ERR` under the other traps.
? Then run the script on `/srv/gantry/locked`. gzip cannot read the root log there.
? `sed -i "/^trap 'exit 130' INT$/a trap 'log \"failed with exit code \$?\"' ERR" scripts/rotate-logs.sh`, then `./scripts/rotate-logs.sh /srv/gantry/locked`. It shows Permission denied, then failed with exit code 1.
! sed -i "/^trap 'exit 130' INT$/a trap 'log \"failed with exit code \$?\"' ERR" scripts/rotate-logs.sh
! ./scripts/rotate-logs.sh /srv/gantry/locked
~ cmd /^sudo .*rotate-logs/: With sudo it would work, but the task is to see the script fail well. Run it as yourself.
~ if has(/home/learner/scripts/rotate-logs.sh, /trap\s+"log/): With double quotes, `$?` is filled in when the trap is set. Use single quotes around the trap command.
~ if has(/home/learner/scripts/rotate-logs.sh, /trap\s.*ERR/): Now run it on the locked folder: `./scripts/rotate-logs.sh /srv/gantry/locked`.
## again > Safe to run twice
A second run finds no old .log files, because the first run turned them into .gz files. The script must notice that, say so and exit with 0: nothing to do is a success, not an error.
? Run the same command as before, without `-n`, and read the last line. Then `echo $?`.
? If it fails, stop before the loop when the list is empty: `(( ${#old[@]} == 0 ))`, then log nothing to do and `exit 0`.
? `./scripts/rotate-logs.sh /srv/gantry/logs` prints rotate-logs: nothing to do, and `echo $?` gives 0.
! ./scripts/rotate-logs.sh /srv/gantry/logs
~ if !has(/home/learner/scripts/rotate-logs.sh, /nothing to do/): Add the check for an empty list before the loop, with log "nothing to do" and `exit 0`.
## lint > Linting
ShellCheck reads the finished tool and points at what is still fragile, like a missing quote or a variable that is set but never used. Aim for no findings at all, so that a new one stands out the day it appears.
? Install it with `sudo apt install shellcheck`, password shellschool. Then give it the script.
? Read each finding, fix it in the script, and run `shellcheck` again.
? `sudo apt install -y shellcheck`, then `shellcheck scripts/rotate-logs.sh` until it prints nothing.
! sudo apt install -y shellcheck
! shellcheck scripts/rotate-logs.sh
~ cmd /^apt install/: Installing needs root. Put `sudo` in front.
~ cmd /^shellcheck/: Every finding has a code like SC2086. The line under the code shows where.
