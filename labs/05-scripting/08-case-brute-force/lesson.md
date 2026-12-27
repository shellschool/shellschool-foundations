# Case file: the brute-force report

## The situation
Every time the monitoring raises an SSH alert, somebody in the SOC opens `auth.log` and greps by hand. It is slow, and at three in the morning it goes wrong. Paige wants a script that the morning shift can run every day, and that cron can run too. Ticket 2311 lists what it must do.

This is the final lab of the bash part of the module. It uses options, checks, functions, arrays, regular expressions, exit codes and ShellCheck together.

## A plan
1. **Preserve.** Copy the log and take a checksum. Test the script on the copy.
2. **Look by hand first.** One or two greps show what the lines look like.
3. **Build the frame.** Strict mode, usage, `log`, `die`, options, input checks.
4. **Count.** One pass over the log, one counter per address.
5. **Link.** Did an address that failed later get in?
6. **Report.** A CSV for programs, a summary for people, an exit code for cron.
7. **Lint and answer.** ShellCheck, then the incident report.

## Brute force in auth.log
Guessing passwords by trying many is called **brute force** (MITRE ATT&CK T1110.001). sshd writes one line per attempt.

| Line in auth.log | Means |
|---|---|
| `Failed password for root from 203.0.113.45 port 44905 ssh2` | A wrong password for an account that exists |
| `Invalid user admin from 203.0.113.45 port 37252` | The account does not exist. A Failed line follows |
| `Failed password for invalid user admin from ...` | The wrong password for that account |
| `Accepted password for martin from 198.51.100.23 port 44015 ssh2` | A login that worked, with a password |
| `Accepted publickey for paige from 10.20.4.52 ...` | A login that worked, with a key |
| `Connection closed by authenticating user root ... [preauth]` | Gave up before logging in |

Count only the `Failed password` lines, or every invalid user is counted twice. The time is the first 15 characters: `${line:0:15}` gives `Nov 18 03:17:42`.

A regular expression with groups takes a line apart. After a match, `BASH_REMATCH` holds the groups.

```bash
fail_re='Failed password for (invalid user )?([^ ]+) from ([0-9.]+) port'
if [[ $line =~ $fail_re ]]; then
  user=${BASH_REMATCH[2]}
  ip=${BASH_REMATCH[3]}
fi
```

Keep the pattern in a variable and write `=~ $fail_re` without quotes. Quotes would make bash compare plain text.

## Counting with an associative array
An associative array uses text as keys. One loop over the lines fills a counter for every address, however many there are.

```bash
declare -A fails=()
mapfile -t lines < "$logfile"
for line in "${lines[@]}"; do
  if [[ $line =~ $fail_re ]]; then
    ip=${BASH_REMATCH[3]}
    fails["$ip"]=$(( ${fails[$ip]:-0} + 1 ))
  fi
done
```

| Expression | Gives |
|---|---|
| `${fails[$ip]:-0}` | The count, or 0 for a new address (safe under `set -u`) |
| `"${!fails[@]}"` | All keys, the addresses |
| `${#fails[@]}` | How many addresses |
| `[[ -n ${user[$ip]:-} ]]` | True when the address has an entry |

The keys come out in no fixed order. Pipe the lines into `sort -k2,2nr` (or `sort -t, -k2,2nr` for CSV) to put the most failures first. Remember the lesson about strict mode: `(( fails[$ip]++ ))` would stop the script on the first address, because its old value is 0.

## Linking a success to the failures
Failures alone are background noise: every server on the internet sees them all day. The incident is the **success after the failures**. Keep a second and a third array for the user and the time of the first login that worked from an address that had failed before.

```bash
elif [[ $line =~ $ok_re ]]; then
  ip=${BASH_REMATCH[2]}
  if [[ -n ${fails[$ip]:-} && -z ${user[$ip]:-} ]]; then
    user["$ip"]=${BASH_REMATCH[1]}
    when["$ip"]=${line:0:15}
  fi
fi
```

A success after a few failures from an internal address is usually a person with a typo. A success after many failures from the internet is an attacker who guessed right. The threshold separates the two.

## Writing the CSV
| Rule | Why |
|---|---|
| One header line, exactly the columns the ticket names | Spreadsheets and other scripts find the columns by name |
| No spaces around the commas | `cut -d,` and `sort -t,` work on it |
| Empty fields stay empty: `,,` | A missing value is not the same as 0 |
| The file goes where `-o` says, the summary to the screen | Results and messages stay apart |

```bash
{
  echo "ip,failures,flagged,login_user,login_time"
  for ip in "${!fails[@]}"; do
    echo "$ip,${fails[$ip]},$flag,${user[$ip]:-},${when[$ip]:-}"
  done | sort -t, -k2,2nr
} > "$out"
```

The braces collect the output of several commands into one redirect. The header stays on top, because only the loop goes through `sort`.

## Exit codes for cron
cron, CI pipelines and other scripts do not read summaries. They read the exit code.

| Code | bf-report.sh means |
|---|---|
| 0 | Nothing reached the threshold |
| 1 | At least one address reached it: somebody should look |
| 2 | Wrong use, or the log could not be read |

```bash
bf-report.sh -o /srv/soc/today.csv || mail -s "SSH alert" soc@harbourline.example < /srv/soc/today.csv
```

A check that ends with `if (( flagged > 0 )); then exit 1; fi` keeps the promise. Without it, the script would report 0 whatever it found.

## Linting
A tool that a whole team relies on gets a last look from ShellCheck. Fix every finding instead of hiding it.

| Common finding in a parser | Fix |
|---|---|
| SC2086, quote to prevent word splitting | `"$ip"` instead of `$ip` |
| SC2034, appears unused | A typo in a name, or a leftover |
| SC2162, read without -r | `read -r`, or `mapfile -t` for whole files |
| SC2068, quote array expansions | `"${!fails[@]}"` instead of `${!fails[@]}` |

## Reporting
Answer from the CSV and the summary, and say how you know. In this case, the report needs the address that got in, the account, the number of failures, the time, and the next step. The next step comes first in a real incident: lock the account, block the address, and find out what the session did.

## Walkthrough
1. `cat ticket-2311.txt`, `mkdir ~/case`, `cp /var/log/auth.log ~/case/`, `sha256sum ~/case/auth.log`.
2. `grep -c 'Failed password' /var/log/auth.log` gives 40.
3. Write `~/scripts/bf-report.sh` with `set -euo pipefail`, `usage`, `log`, `die`, a getopts loop for `:t:o:`, and checks for the number and the log file. `-x` shows the usage, `-t many` complains.
4. Add `declare -A fails` and the loop with `fail_re`. 203.0.113.45 has 16 failures, the most.
5. Add `ok_re` and the arrays `user` and `when`. 198.51.100.23 logged in as martin at 03:17:42.
6. Write the CSV with the header and `sort -t, -k2,2nr`, count the flagged addresses and print a BREACH line for each one that got in.
7. End with `if (( flagged > 0 )); then exit 1; fi`. The default run gives 1, `-t 20` gives 0. With `-t 10`, two addresses are flagged.
8. `sudo apt install shellcheck`, then `shellcheck scripts/bf-report.sh` until it is silent.
9. The report: 198.51.100.23, martin, 12, 03:17:42, 3 addresses at the default threshold. 10.20.4.66 is a colleague with two typos. Lock martin, block the address, check the session.
