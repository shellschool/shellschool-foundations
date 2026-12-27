# Look before you build
## ev > A plan
Read the ticket first, so you know what the tool must do. Then copy the log and take its checksum. The script will be tested on the copy, and the checksum proves later that the evidence did not change.
? `cat ticket-2311.txt` shows the requirements. Then make the folder.
? `mkdir ~/case`, then copy the log into it. Your account is in the group adm, so it may read auth.log.
? `cat ticket-2311.txt`, `mkdir ~/case`, `cp /var/log/auth.log ~/case/`, `sha256sum ~/case/auth.log`.
! cat ticket-2311.txt
! mkdir ~/case
! cp /var/log/auth.log ~/case/
! sha256sum ~/case/auth.log
~ if exists(/home/learner/case/auth.log) && !read(/home/learner/ticket-2311.txt): Read the ticket too: `cat ticket-2311.txt`.
~ if exists(/home/learner/case/auth.log): The copy is there. Now `sha256sum ~/case/auth.log`.
~ cmd /^mv\s/: Moving the log takes it away from the system. Copy it with `cp`.
## fails > Brute force in auth.log
Before you write a parser, look at the lines by hand. Every wrong password writes one line with Failed password. Invalid user lines come in addition, so they are not counted.
? grep can count the lines that match instead of printing them.
? `grep -c 'Failed password'` on the log or your copy.
? `grep -c 'Failed password' ~/case/auth.log` prints **40**.
~ ans 68: That is the whole log. Count only the lines with Failed password.
~ ans 61: That count includes the Invalid user lines. Every guess has exactly one Failed password line.
# Build the tool
## skel > A plan
Every tool starts with the same frame: strict mode, a `usage` for wrong use, `log` and `die` for messages, getopts for the options, and checks on the input. The real work comes last, so it can rely on clean input.
? Copy the frame of `rotate-logs.sh` from the last lab: usage, log, die, getopts, checks. Here the options are `-t:` and `-o:`, and the log is an optional argument.
? `logfile=${1:-/var/log/auth.log}` gives the default. `[[ $threshold =~ ^[0-9]+$ ]] || die "..."` checks the number.
? Write the version below, make it runnable, then try `scripts/bf-report.sh -x` and `scripts/bf-report.sh -t many`.
! cat > scripts/bf-report.sh <<'EOF'
! #!/bin/bash
! # bf-report.sh: find SSH password guessing in an auth log
! # Exit codes: 0 nothing above the threshold, 1 needs attention, 2 wrong use
! set -euo pipefail
! usage() {
!   echo "Usage: bf-report.sh [-t FAILURES] [-o CSV] [LOG]" >&2
!   echo "  -t FAILURES  flag addresses with at least this many failures (default 5)" >&2
!   echo "  -o CSV       write the report here (default bf-report.csv)" >&2
!   exit 2
! }
! log() {
!   echo "bf-report: $*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 2
! }
! threshold=5
! out=bf-report.csv
! OPTIND=1
! while getopts ":t:o:" opt; do
!   case $opt in
!     t) threshold=$OPTARG ;;
!     o) out=$OPTARG ;;
!     :) log "option -$OPTARG needs a value"; usage ;;
!     \?) log "unknown option -$OPTARG"; usage ;;
!   esac
! done
! shift "$((OPTIND - 1))"
! (( $# <= 1 )) || usage
! logfile=${1:-/var/log/auth.log}
! [[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number, not '$threshold'"
! [[ -r $logfile ]] || die "cannot read $logfile"
! log "reading $logfile, threshold $threshold, report to $out"
! EOF
! chmod +x scripts/bf-report.sh
! scripts/bf-report.sh -x
! scripts/bf-report.sh -t many
~ cmd /bf-report\.sh/: If it says Permission denied, run `chmod +x scripts/bf-report.sh` first.
~ if has(/home/learner/scripts/bf-report.sh, /getopts\s+["']?:?t:?o:?["']?\s/) && !has(/home/learner/scripts/bf-report.sh, /getopts\s+["']?:?t:o:["']?\s/): Both options take a value, so both letters need a colon: `":t:o:"`.
~ if has(/home/learner/scripts/bf-report.sh, /getopts/) && !has(/home/learner/scripts/bf-report.sh, /=~/): Check `-t` with a pattern: `[[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number"`.
## count > Counting with an associative array
`declare -A fails` makes an array with text keys. Each Failed password line adds one to the key of its address. At the end, one line per key goes through `sort` with the counts as numbers, highest first.
? Match each line against `fail_re='Failed password for (invalid user )?([^ ]+) from ([0-9.]+) port'`. The address is `${BASH_REMATCH[3]}`.
? Count with `fails["$ip"]=$(( ${fails[$ip]:-0} + 1 ))`, then print with `for ip in "${!fails[@]}"; do echo "$ip ${fails[$ip]}"; done | sort -k2,2nr`.
? Write the version below and run `scripts/bf-report.sh case/auth.log`. 203.0.113.45 comes first with 16.
! cat > scripts/bf-report.sh <<'EOF'
! #!/bin/bash
! # bf-report.sh: find SSH password guessing in an auth log
! # Exit codes: 0 nothing above the threshold, 1 needs attention, 2 wrong use
! set -euo pipefail
! usage() {
!   echo "Usage: bf-report.sh [-t FAILURES] [-o CSV] [LOG]" >&2
!   echo "  -t FAILURES  flag addresses with at least this many failures (default 5)" >&2
!   echo "  -o CSV       write the report here (default bf-report.csv)" >&2
!   exit 2
! }
! log() {
!   echo "bf-report: $*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 2
! }
! threshold=5
! out=bf-report.csv
! OPTIND=1
! while getopts ":t:o:" opt; do
!   case $opt in
!     t) threshold=$OPTARG ;;
!     o) out=$OPTARG ;;
!     :) log "option -$OPTARG needs a value"; usage ;;
!     \?) log "unknown option -$OPTARG"; usage ;;
!   esac
! done
! shift "$((OPTIND - 1))"
! (( $# <= 1 )) || usage
! logfile=${1:-/var/log/auth.log}
! [[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number, not '$threshold'"
! [[ -r $logfile ]] || die "cannot read $logfile"
! declare -A fails=()
! fail_re='Failed password for (invalid user )?([^ ]+) from ([0-9.]+) port'
! mapfile -t lines < "$logfile"
! for line in "${lines[@]}"; do
!   if [[ $line =~ $fail_re ]]; then
!     ip=${BASH_REMATCH[3]}
!     fails["$ip"]=$(( ${fails[$ip]:-0} + 1 ))
!   fi
! done
! for ip in "${!fails[@]}"; do
!   echo "$ip ${fails[$ip]}"
! done | sort -k2,2nr
! EOF
! scripts/bf-report.sh case/auth.log
~ if has(/home/learner/scripts/bf-report.sh, /=~\s*["']/): Write the pattern into a variable and use `=~ $fail_re` without quotes. Quoted, bash compares plain text.
~ if has(/home/learner/scripts/bf-report.sh, /\(\(\s*fails\[[^\]]*\]\+\+/): `(( fails[$ip]++ ))` is worth 0 the first time, and `set -e` stops the script. Use an assignment.
~ if has(/home/learner/scripts/bf-report.sh, /declare -a\b/): `-a` makes an indexed array with numbers as keys. For addresses as keys you need `-A`.
~ cmd /bf-report\.sh\s*$/: Without an argument, the script reads /var/log/auth.log. Test it on your copy: `scripts/bf-report.sh case/auth.log`.
## top > Counting with an associative array
Your script now answers in one line what took a long pipe before. The first line of its output is the address with the most failed passwords.
? Run `scripts/bf-report.sh case/auth.log` and read the first line.
? It is an address from 203.0.113.0/24, a range for documentation.
? **203.0.113.45**, with 16 failures.
~ ans 198.51.100.23: That one is second with 12, but watch it. Look at the first line.
~ ans 16: That is the number. The task asks for the address.
## login > Linking a success to the failures
The incident is the login that worked after the failures. A second pattern matches Accepted lines, and two more arrays keep the user and the time of the first success of every address that failed before.
? Add `ok_re='Accepted [a-z]+ for ([^ ]+) from ([0-9.]+) port'` and an `elif` branch for it in the loop.
? Store only when the address has failures and no login yet: `[[ -n ${fails[$ip]:-} && -z ${user[$ip]:-} ]]`. The time is `${line:0:15}`.
? Write the version below and run `scripts/bf-report.sh case/auth.log`. The line of 198.51.100.23 now ends with martin Nov 18 03:17:42.
! cat > scripts/bf-report.sh <<'EOF'
! #!/bin/bash
! # bf-report.sh: find SSH password guessing in an auth log
! # Exit codes: 0 nothing above the threshold, 1 needs attention, 2 wrong use
! set -euo pipefail
! usage() {
!   echo "Usage: bf-report.sh [-t FAILURES] [-o CSV] [LOG]" >&2
!   echo "  -t FAILURES  flag addresses with at least this many failures (default 5)" >&2
!   echo "  -o CSV       write the report here (default bf-report.csv)" >&2
!   exit 2
! }
! log() {
!   echo "bf-report: $*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 2
! }
! threshold=5
! out=bf-report.csv
! OPTIND=1
! while getopts ":t:o:" opt; do
!   case $opt in
!     t) threshold=$OPTARG ;;
!     o) out=$OPTARG ;;
!     :) log "option -$OPTARG needs a value"; usage ;;
!     \?) log "unknown option -$OPTARG"; usage ;;
!   esac
! done
! shift "$((OPTIND - 1))"
! (( $# <= 1 )) || usage
! logfile=${1:-/var/log/auth.log}
! [[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number, not '$threshold'"
! [[ -r $logfile ]] || die "cannot read $logfile"
! declare -A fails=() user=() when=()
! fail_re='Failed password for (invalid user )?([^ ]+) from ([0-9.]+) port'
! ok_re='Accepted [a-z]+ for ([^ ]+) from ([0-9.]+) port'
! mapfile -t lines < "$logfile"
! for line in "${lines[@]}"; do
!   if [[ $line =~ $fail_re ]]; then
!     ip=${BASH_REMATCH[3]}
!     fails["$ip"]=$(( ${fails[$ip]:-0} + 1 ))
!   elif [[ $line =~ $ok_re ]]; then
!     ip=${BASH_REMATCH[2]}
!     if [[ -n ${fails[$ip]:-} && -z ${user[$ip]:-} ]]; then
!       user["$ip"]=${BASH_REMATCH[1]}
!       when["$ip"]=${line:0:15}
!     fi
!   fi
! done
! for ip in "${!fails[@]}"; do
!   echo "$ip ${fails[$ip]} ${user[$ip]:-} ${when[$ip]:-}"
! done | sort -k2,2nr
! EOF
! scripts/bf-report.sh case/auth.log
~ if has(/home/learner/scripts/bf-report.sh, /Accepted password for/): `Accepted password` misses logins with keys. `Accepted [a-z]+` catches both.
~ if has(/home/learner/scripts/bf-report.sh, /Accepted/): Print the user and the time with each address, then run it on `case/auth.log`.
## csv > Writing the CSV
The CSV is for programs and spreadsheets, so its columns are exactly the ones in the ticket and nothing else goes in. The summary and the BREACH line are for people and go to the screen. Braces around the header and the sorted loop give one redirect for both.
? Inside `{ ... } > "$out"`: first the header line, then the loop piped into `sort -t, -k2,2nr`. flagged is yes when the count is at least the threshold.
? After the file, count the flagged addresses and print `BREACH: ...` for each one that has a login. End with a line like `3 of 5 addresses reached 5 failures`.
? Write the version below, then `scripts/bf-report.sh -o case/report.csv case/auth.log` and `cat case/report.csv`.
! cat > scripts/bf-report.sh <<'EOF'
! #!/bin/bash
! # bf-report.sh: find SSH password guessing in an auth log
! # Exit codes: 0 nothing above the threshold, 1 needs attention, 2 wrong use
! set -euo pipefail
! usage() {
!   echo "Usage: bf-report.sh [-t FAILURES] [-o CSV] [LOG]" >&2
!   echo "  -t FAILURES  flag addresses with at least this many failures (default 5)" >&2
!   echo "  -o CSV       write the report here (default bf-report.csv)" >&2
!   exit 2
! }
! log() {
!   echo "bf-report: $*" >&2
! }
! die() {
!   log "ERROR: $*"
!   exit 2
! }
! threshold=5
! out=bf-report.csv
! OPTIND=1
! while getopts ":t:o:" opt; do
!   case $opt in
!     t) threshold=$OPTARG ;;
!     o) out=$OPTARG ;;
!     :) log "option -$OPTARG needs a value"; usage ;;
!     \?) log "unknown option -$OPTARG"; usage ;;
!   esac
! done
! shift "$((OPTIND - 1))"
! (( $# <= 1 )) || usage
! logfile=${1:-/var/log/auth.log}
! [[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number, not '$threshold'"
! [[ -r $logfile ]] || die "cannot read $logfile"
! declare -A fails=() user=() when=()
! fail_re='Failed password for (invalid user )?([^ ]+) from ([0-9.]+) port'
! ok_re='Accepted [a-z]+ for ([^ ]+) from ([0-9.]+) port'
! mapfile -t lines < "$logfile"
! for line in "${lines[@]}"; do
!   if [[ $line =~ $fail_re ]]; then
!     ip=${BASH_REMATCH[3]}
!     fails["$ip"]=$(( ${fails[$ip]:-0} + 1 ))
!   elif [[ $line =~ $ok_re ]]; then
!     ip=${BASH_REMATCH[2]}
!     if [[ -n ${fails[$ip]:-} && -z ${user[$ip]:-} ]]; then
!       user["$ip"]=${BASH_REMATCH[1]}
!       when["$ip"]=${line:0:15}
!     fi
!   fi
! done
! {
!   echo "ip,failures,flagged,login_user,login_time"
!   for ip in "${!fails[@]}"; do
!     flag=no
!     if (( ${fails[$ip]} >= threshold )); then flag=yes; fi
!     echo "$ip,${fails[$ip]},$flag,${user[$ip]:-},${when[$ip]:-}"
!   done | sort -t, -k2,2nr
! } > "$out"
! flagged=0
! for ip in "${!fails[@]}"; do
!   if (( ${fails[$ip]} >= threshold )); then
!     flagged=$((flagged + 1))
!     if [[ -n ${user[$ip]:-} ]]; then
!       echo "BREACH: $ip logged in as ${user[$ip]} at ${when[$ip]} after ${fails[$ip]} failures"
!     fi
!   fi
! done
! echo "$flagged of ${#fails[@]} addresses reached $threshold failures. Report: $out"
! EOF
! scripts/bf-report.sh -o case/report.csv case/auth.log
! cat case/report.csv
~ if has(/home/learner/case/report.csv, /, /): Leave out the spaces after the commas. `sort -t,` and `cut -d,` would count them as part of the value.
~ if has(/home/learner/case/report.csv, /^(?!ip,failures)/): The first line must be the header: `ip,failures,flagged,login_user,login_time`.
~ if has(/home/learner/case/report.csv, /^ip,failures/) && !has(/home/learner/case/report.csv, /^ip[^\n]*\n203\.0\.113\.45/): The rows must be sorted by failures, highest first: `sort -t, -k2,2nr` on the loop only, not on the header.
~ if exists(/home/learner/case/report.csv): Compare each row with the ticket, then look for the BREACH line in the output.
## code > Exit codes for cron
The summary is for people, the exit code is for cron. The ticket promises 1 when something needs attention, so the script ends with a check on the count. With a threshold above 16 nothing is flagged and it must end with 0.
? Add `if (( flagged > 0 )); then exit 1; fi` as the last lines.
? Check with `scripts/bf-report.sh -o case/report.csv case/auth.log; echo $?` and the same with `-t 20`.
? The last lines are added below. The first run ends with 1, the run with `-t 20` with 0.
! printf 'if (( flagged > 0 )); then\n  exit 1\nfi\n' >> scripts/bf-report.sh
! scripts/bf-report.sh -o case/report.csv case/auth.log; echo $?
! scripts/bf-report.sh -t 20 -o case/report.csv case/auth.log; echo $?
~ if has(/home/learner/scripts/bf-report.sh, /\(\(\s*flagged\s*(>|!=)\s*0\s*\)\)\s*&&\s*exit 1\s*$/): When nothing is flagged, that last line fails and the script ends with 1 anyway. Use an `if`.
~ if has(/home/learner/scripts/bf-report.sh, /exit 1/): Now check both cases with `; echo $?` at the end: once as before, once with `-t 20`.
## ten > Exit codes for cron
The threshold decides what is noise and what needs a look. A higher threshold flags fewer addresses. The attacker who got in failed 12 times, so a threshold above 12 would hide the real incident.
? Run `scripts/bf-report.sh -t 10 -o case/report.csv case/auth.log` and read the summary.
? Or count the yes rows in the CSV after that run.
? With `-t 10`, **2** addresses are flagged: 203.0.113.45 and 198.51.100.23.
~ ans 3: That is with the default of 5. Run it with `-t 10`.
~ ans 1: 198.51.100.23 has 12 failures, so it is flagged too.
## lint > Linting
ShellCheck is the last check before the SOC gets the script. It knows the usual traps, like an unquoted variable or a variable that is set but never used.
? Install it with `sudo apt install shellcheck`, password shellschool. Then give it the script.
? Read each finding and fix the line it points at, then run it again.
? `sudo apt install -y shellcheck`, then `shellcheck scripts/bf-report.sh` until it prints nothing.
! sudo apt install -y shellcheck
! shellcheck scripts/bf-report.sh
~ cmd /^apt install/: Installing needs root. Put `sudo` in front.
~ cmd /^shellcheck/: Every finding has a code like SC2086 and points at the place with a caret.
# Close the case
## rep > Reporting
The report turns the output of your tool into facts for people who decide. Each answer comes from the CSV or the summary. The next step comes first in a real incident: close the door, then find out what happened behind it.
? Open the report app. The CSV of the default run has most of the answers.
? The BREACH line names the address, the account, the time and the number of failures.
? 198.51.100.23, martin, 12, 03:17:42, 3 addresses. 10.20.4.66 is internal with two typos. Exit code 1 means at least one address needs a look. Next: lock martin, block the address, check the session.
