# Read anything

## What you'll learn
- Which command fits which file
- How to move around in a pager
- How to compare files and look inside programs

## Pick by size
| Command | Best for |
|---|---|
| `cat` | Short files. `-n` numbers the lines, `-A` shows hidden characters |
| `less` | Long files. Scroll, search, leave with `q` |
| `more` | The older, simpler pager |
| `head`, `tail` | The first or last lines. `-n 20` picks how many |
| `tail -f` | Watching a file grow |
| `wc` | Counting. `-l` lines, `-w` words, `-c` bytes |
| `nl` | Numbering lines |
| `tac`, `rev` | Last line first, or each line backwards |
| `fold -w 80` | Breaking long lines |

## Inside `less` and `man`
| Key | Does |
|---|---|
| Space, `b` | Page down, page up |
| `g`, `G` | Start, end |
| `/word` | Search forward. `?word` searches back |
| `n`, `N` | Next and previous match |
| `q` | Leave |

## Comparing
- `diff a b` prints the lines that differ. `<` is the first file, `>` the second. `-u` gives the style used by Git.
- `cmp a b` finds the first byte that differs. Good for binary files.
- `comm a b` compares two sorted lists: only in a, only in b, in both.

When something broke overnight, compare today's settings with yesterday's. It is often one line.

## Binary files
Do not `cat` a program. The bytes confuse the terminal. (If that happens, type `reset`.)

- `file x` says what it is.
- `strings x` prints readable text of four characters or more.
- `xxd x` and `hexdump -C x` show the raw bytes.

## Where logs live
| File | Holds |
|---|---|
| `/var/log/auth.log` | Logins and sudo |
| `/var/log/syslog` | Almost everything else |
| `/var/log/nginx/` | Web requests |
| `/var/log/dpkg.log` | Installed packages |

## Walkthrough
1. `cat -n notes.txt`
2. `head -n 5 /var/log/auth.log`
3. `tail -n 3 /var/log/auth.log`
4. `wc -l /var/log/syslog`: 340
5. `less /var/log/syslog`, then `/ERROR` Enter, `G`, `q`
6. `tail -f /var/log/syslog`, then Ctrl+C
7. `diff configs/sshd-monday.conf configs/sshd-tuesday.conf`: PermitRootLogin went from no to yes.
8. `xxd configs/updater | head`
9. `strings configs/updater`
10. `tac notes.txt`

## Further reading
- [NIST SP 800-92: Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final)
