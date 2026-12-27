# Find anything

## What you'll learn
- How to find a file when you only know something about it
- How to search inside thousands of files at once
- Enough patterns to be useful today

## `find`
`find where conditions action`

| Condition | Matches |
|---|---|
| `-name '*.log'` | The name. `-iname` ignores capitals |
| `-type f`, `-type d` | Files, folders |
| `-size +100k` | Larger than 100 KB. `-` is smaller |
| `-mtime -1` | Changed less than a day ago. `-mmin -30`: 30 minutes |
| `-user marble` | The owner. Also `-group` |
| `-perm -4000` | Permission bits, here setuid |
| `-empty` | Nothing inside |
| `-maxdepth 2` | Do not go deeper |

| Action | Does |
|---|---|
| (nothing) | Prints the path |
| `-exec cmd {} \;` | Runs a command on each match |
| `-exec cmd {} +` | Runs it once with all matches |
| `-delete` | Removes. Always print first |

## Other finders
- `locate name` looks in a list that is refreshed once a day. Very fast. `updatedb` refreshes it now.
- `which cmd` shows the program that would run. `whereis` adds the manual.

## `grep`
| Option | Does |
|---|---|
| `-i` | Ignore capitals |
| `-n` | Show line numbers |
| `-c` | Count matching lines |
| `-v` | Show lines that do **not** match |
| `-r` | Search folders |
| `-l` | Only file names |
| `-w` | Whole words |
| `-o` | Only the matching part |
| `-E` | Extended patterns |
| `-A`, `-B`, `-C` | Lines after, before, around |

## Patterns
| Pattern | Matches |
|---|---|
| `^` and `$` | Start and end of the line |
| `.` | Any one character |
| `*` | The thing before it, zero or more times |
| `+`, `?` | One or more, zero or one (with `-E`) |
| `[0-9]` | One from a set |
| `{1,3}` | Between one and three times (with `-E`) |
| <code>a&#124;b</code> | a or b (with `-E`) |

These are **regular expressions**. They look like shell wildcards and are not: `*` means something different.

An IP address, roughly: `grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}'`

## Walkthrough
1. `find / -name lost-manifest.txt 2>/dev/null`
2. `find /etc -name '*.conf' -type f 2>/dev/null | wc -l`: 3
3. `find /var/log -size +100k`: access.log
4. `find /etc -type f -mtime -1 2>/dev/null`: night-job
5. `find /srv/share -user marble`: draft-budget.txt
6. `find scratch -name '*.tmp' -delete`
7. `which python3`
8. `grep -ic error /var/log/syslog`: 43
9. `grep -ri password /etc 2>/dev/null`: sync.conf
10. `grep -vE '^#|^$' /etc/ssh/sshd_config`
11. `grep -C 2 ERROR /var/log/syslog`
12. `grep -r SHELLSCHOOL /opt`

## Further reading
- [GNU grep manual](https://www.gnu.org/software/grep/manual/grep.html)
- [MITRE ATT&CK T1552.001: Credentials In Files](https://attack.mitre.org/techniques/T1552/001/)
