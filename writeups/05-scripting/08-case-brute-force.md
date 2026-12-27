# Case file: the brute-force report

The SOC wants a script for the morning shift. Build a tool that reads auth.log, counts failed logins per address, catches the one that got in, writes a CSV and tells cron with its exit code. Then use it on last night's log.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/08-case-brute-force) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Look before you build

### 1. Read `ticket-2311.txt`. Then copy `/var/log/auth.log` into a folder `~/case` and take its SHA-256 checksum

Read the ticket first, so you know what the tool must do. Then copy the log and take its checksum. The script will be tested on the copy, and the checksum proves later that the evidence did not change.

```
cat ticket-2311.txt
mkdir ~/case
cp /var/log/auth.log ~/case/
sha256sum ~/case/auth.log
```

### 2. How many lines of the log report a failed password?

Before you write a parser, look at the lines by hand. Every wrong password writes one line with Failed password. Invalid user lines come in addition, so they are not counted.

- grep can count the lines that match instead of printing them.
- `grep -c 'Failed password'` on the log or your copy.

**Answer:** `40`

## Build the tool

### 3. Start `~/scripts/bf-report.sh`: strict mode, `usage`, `log`, `die`, getopts for `-t FAILURES` and `-o CSV`, and checks on the input

Every tool starts with the same frame: strict mode, a `usage` for wrong use, `log` and `die` for messages, getopts for the options, and checks on the input. The real work comes last, so it can rely on clean input.

```
cat > scripts/bf-report.sh <<'EOF'
#!/bin/bash
# bf-report.sh: find SSH password guessing in an auth log
# Exit codes: 0 nothing above the threshold, 1 needs attention, 2 wrong use
set -euo pipefail
usage() {
  echo "Usage: bf-report.sh [-t FAILURES] [-o CSV] [LOG]" >&2
  echo "  -t FAILURES  flag addresses with at least this many failures (default 5)" >&2
  echo "  -o CSV       write the report here (default bf-report.csv)" >&2
  exit 2
}
log() {
  echo "bf-report: $*" >&2
}
die() {
  log "ERROR: $*"
  exit 2
}
threshold=5
out=bf-report.csv
OPTIND=1
while getopts ":t:o:" opt; do
  case $opt in
    t) threshold=$OPTARG ;;
    o) out=$OPTARG ;;
    :) log "option -$OPTARG needs a value"; usage ;;
    \?) log "unknown option -$OPTARG"; usage ;;
  esac
done
shift "$((OPTIND - 1))"
(( $# <= 1 )) || usage
logfile=${1:-/var/log/auth.log}
[[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number, not '$threshold'"
[[ -r $logfile ]] || die "cannot read $logfile"
log "reading $logfile, threshold $threshold, report to $out"
EOF
chmod +x scripts/bf-report.sh
scripts/bf-report.sh -x
scripts/bf-report.sh -t many
```

### 4. Count the failed passwords per address with an associative array, and print one line per address, the most failures first

`declare -A fails` makes an array with text keys. Each Failed password line adds one to the key of its address. At the end, one line per key goes through `sort` with the counts as numbers, highest first.

```
cat > scripts/bf-report.sh <<'EOF'
#!/bin/bash
# bf-report.sh: find SSH password guessing in an auth log
# Exit codes: 0 nothing above the threshold, 1 needs attention, 2 wrong use
set -euo pipefail
usage() {
  echo "Usage: bf-report.sh [-t FAILURES] [-o CSV] [LOG]" >&2
  echo "  -t FAILURES  flag addresses with at least this many failures (default 5)" >&2
  echo "  -o CSV       write the report here (default bf-report.csv)" >&2
  exit 2
}
log() {
  echo "bf-report: $*" >&2
}
die() {
  log "ERROR: $*"
  exit 2
}
threshold=5
out=bf-report.csv
OPTIND=1
while getopts ":t:o:" opt; do
  case $opt in
    t) threshold=$OPTARG ;;
    o) out=$OPTARG ;;
    :) log "option -$OPTARG needs a value"; usage ;;
    \?) log "unknown option -$OPTARG"; usage ;;
  esac
done
shift "$((OPTIND - 1))"
(( $# <= 1 )) || usage
logfile=${1:-/var/log/auth.log}
[[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number, not '$threshold'"
[[ -r $logfile ]] || die "cannot read $logfile"
declare -A fails=()
fail_re='Failed password for (invalid user )?([^ ]+) from ([0-9.]+) port'
mapfile -t lines < "$logfile"
for line in "${lines[@]}"; do
  if [[ $line =~ $fail_re ]]; then
    ip=${BASH_REMATCH[3]}
    fails["$ip"]=$(( ${fails[$ip]:-0} + 1 ))
  fi
done
for ip in "${!fails[@]}"; do
  echo "$ip ${fails[$ip]}"
done | sort -k2,2nr
EOF
scripts/bf-report.sh case/auth.log
```

### 5. Which address tried most often?

Your script now answers in one line what took a long pipe before. The first line of its output is the address with the most failed passwords.

- Run `scripts/bf-report.sh case/auth.log` and read the first line.
- It is an address from 203.0.113.0/24, a range for documentation.

**Answer:** `203.0.113.45`

### 6. Remember the first successful login of every address that failed before: the user and the time

The incident is the login that worked after the failures. A second pattern matches Accepted lines, and two more arrays keep the user and the time of the first success of every address that failed before.

```
cat > scripts/bf-report.sh <<'EOF'
#!/bin/bash
# bf-report.sh: find SSH password guessing in an auth log
# Exit codes: 0 nothing above the threshold, 1 needs attention, 2 wrong use
set -euo pipefail
usage() {
  echo "Usage: bf-report.sh [-t FAILURES] [-o CSV] [LOG]" >&2
  echo "  -t FAILURES  flag addresses with at least this many failures (default 5)" >&2
  echo "  -o CSV       write the report here (default bf-report.csv)" >&2
  exit 2
}
log() {
  echo "bf-report: $*" >&2
}
die() {
  log "ERROR: $*"
  exit 2
}
threshold=5
out=bf-report.csv
OPTIND=1
while getopts ":t:o:" opt; do
  case $opt in
    t) threshold=$OPTARG ;;
    o) out=$OPTARG ;;
    :) log "option -$OPTARG needs a value"; usage ;;
    \?) log "unknown option -$OPTARG"; usage ;;
  esac
done
shift "$((OPTIND - 1))"
(( $# <= 1 )) || usage
logfile=${1:-/var/log/auth.log}
[[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number, not '$threshold'"
[[ -r $logfile ]] || die "cannot read $logfile"
declare -A fails=() user=() when=()
fail_re='Failed password for (invalid user )?([^ ]+) from ([0-9.]+) port'
ok_re='Accepted [a-z]+ for ([^ ]+) from ([0-9.]+) port'
mapfile -t lines < "$logfile"
for line in "${lines[@]}"; do
  if [[ $line =~ $fail_re ]]; then
    ip=${BASH_REMATCH[3]}
    fails["$ip"]=$(( ${fails[$ip]:-0} + 1 ))
  elif [[ $line =~ $ok_re ]]; then
    ip=${BASH_REMATCH[2]}
    if [[ -n ${fails[$ip]:-} && -z ${user[$ip]:-} ]]; then
      user["$ip"]=${BASH_REMATCH[1]}
      when["$ip"]=${line:0:15}
    fi
  fi
done
for ip in "${!fails[@]}"; do
  echo "$ip ${fails[$ip]} ${user[$ip]:-} ${when[$ip]:-}"
done | sort -k2,2nr
EOF
scripts/bf-report.sh case/auth.log
```

### 7. Write the CSV that the ticket asks for, and print a summary with a BREACH line

The CSV is for programs and spreadsheets, so its columns are exactly the ones in the ticket and nothing else goes in. The summary and the BREACH line are for people and go to the screen. Braces around the header and the sorted loop give one redirect for both.

```
cat > scripts/bf-report.sh <<'EOF'
#!/bin/bash
# bf-report.sh: find SSH password guessing in an auth log
# Exit codes: 0 nothing above the threshold, 1 needs attention, 2 wrong use
set -euo pipefail
usage() {
  echo "Usage: bf-report.sh [-t FAILURES] [-o CSV] [LOG]" >&2
  echo "  -t FAILURES  flag addresses with at least this many failures (default 5)" >&2
  echo "  -o CSV       write the report here (default bf-report.csv)" >&2
  exit 2
}
log() {
  echo "bf-report: $*" >&2
}
die() {
  log "ERROR: $*"
  exit 2
}
threshold=5
out=bf-report.csv
OPTIND=1
while getopts ":t:o:" opt; do
  case $opt in
    t) threshold=$OPTARG ;;
    o) out=$OPTARG ;;
    :) log "option -$OPTARG needs a value"; usage ;;
    \?) log "unknown option -$OPTARG"; usage ;;
  esac
done
shift "$((OPTIND - 1))"
(( $# <= 1 )) || usage
logfile=${1:-/var/log/auth.log}
[[ $threshold =~ ^[0-9]+$ ]] || die "FAILURES must be a whole number, not '$threshold'"
[[ -r $logfile ]] || die "cannot read $logfile"
declare -A fails=() user=() when=()
fail_re='Failed password for (invalid user )?([^ ]+) from ([0-9.]+) port'
ok_re='Accepted [a-z]+ for ([^ ]+) from ([0-9.]+) port'
mapfile -t lines < "$logfile"
for line in "${lines[@]}"; do
  if [[ $line =~ $fail_re ]]; then
    ip=${BASH_REMATCH[3]}
    fails["$ip"]=$(( ${fails[$ip]:-0} + 1 ))
  elif [[ $line =~ $ok_re ]]; then
    ip=${BASH_REMATCH[2]}
    if [[ -n ${fails[$ip]:-} && -z ${user[$ip]:-} ]]; then
      user["$ip"]=${BASH_REMATCH[1]}
      when["$ip"]=${line:0:15}
    fi
  fi
done
{
  echo "ip,failures,flagged,login_user,login_time"
  for ip in "${!fails[@]}"; do
    flag=no
    if (( ${fails[$ip]} >= threshold )); then flag=yes; fi
    echo "$ip,${fails[$ip]},$flag,${user[$ip]:-},${when[$ip]:-}"
  done | sort -t, -k2,2nr
} > "$out"
flagged=0
for ip in "${!fails[@]}"; do
  if (( ${fails[$ip]} >= threshold )); then
    flagged=$((flagged + 1))
    if [[ -n ${user[$ip]:-} ]]; then
      echo "BREACH: $ip logged in as ${user[$ip]} at ${when[$ip]} after ${fails[$ip]} failures"
    fi
  fi
done
echo "$flagged of ${#fails[@]} addresses reached $threshold failures. Report: $out"
EOF
scripts/bf-report.sh -o case/report.csv case/auth.log
cat case/report.csv
```

### 8. Make the exit code keep the promise of the ticket: 1 when an address is flagged, 0 when none is

The summary is for people, the exit code is for cron. The ticket promises 1 when something needs attention, so the script ends with a check on the count. With a threshold above 16 nothing is flagged and it must end with 0.

```
printf 'if (( flagged > 0 )); then\n  exit 1\nfi\n' >> scripts/bf-report.sh
scripts/bf-report.sh -o case/report.csv case/auth.log; echo $?
scripts/bf-report.sh -t 20 -o case/report.csv case/auth.log; echo $?
```

### 9. Run the script with `-t 10`. How many addresses does it flag?

The threshold decides what is noise and what needs a look. A higher threshold flags fewer addresses. The attacker who got in failed 12 times, so a threshold above 12 would hide the real incident.

- Run `scripts/bf-report.sh -t 10 -o case/report.csv case/auth.log` and read the summary.
- Or count the yes rows in the CSV after that run.

**Answer:** `2`

### 10. Install `shellcheck` and fix `bf-report.sh` until it finds nothing

ShellCheck is the last check before the SOC gets the script. It knows the usual traps, like an unquoted variable or a variable that is set but never used.

```
sudo apt install -y shellcheck
shellcheck scripts/bf-report.sh
```

## Close the case

### 11. Submit the incident report

The report turns the output of your tool into facts for people who decide. Each answer comes from the CSV or the summary. The next step comes first in a real incident: close the door, then find out what happened behind it.

- 198.51.100.23, martin, 12, 03:17:42, 3 addresses. 10.20.4.66 is internal with two typos.
- Exit code 1 means at least one address needs a look.
- Next: lock martin, block the address, check the session.
