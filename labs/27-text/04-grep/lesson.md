# grep in depth

## What you'll learn
- How to search whole folders and choose the files
- How to see what happened around a line
- How to look for a list of addresses in one go
- How to use grep as a question in a script

## What to print
You know that grep prints lines that match. With options, you ask for something else:

| Option | Prints |
|---|---|
| `-c` | The number of matching lines |
| `-n` | The line number in front of each line |
| `-o` | Only the part that matched |
| `-l` | Only the names of files with a match |
| `-L` | Only the names of files **without** a match |
| `-h`, `-H` | Never, or always, the name of the file |
| `-m 5` | Stop after five matches |
| `-q` | Nothing. Only the exit code counts |

`-c` counts lines, not matches. A line with the word three times counts once. To count every match, use `grep -o word file | wc -l`.

## What to match
| Option | Means |
|---|---|
| `-i` | Ignore upper and lower case |
| `-v` | Turn it around: lines that do not match |
| `-w` | Only whole words |
| `-x` | Only whole lines |
| `-F` | The text is not a pattern. Every character stands for itself |
| `-E`, `-P` | Extended or Perl patterns |
| `-e` | One more pattern. Useful for several, or if one starts with a hyphen |
| `-f list.txt` | Read the patterns from a file, one per line |

Several options can stand together: `-ci` is `-c -i`.

`grep -w 'berth 4'` finds "berth 4" and "berth 4 is free", but not "berth 41". It looks at the characters directly before and after the match.

To read a configuration, leave out what does not count, that is, comments and empty lines:

```
grep -vE '^[#;]|^$' booking.ini
```

## Around the match
A log line alone rarely explains anything. The cause usually stands before it, the consequences after it.

| Option | Shows |
|---|---|
| `-B 3` | 3 lines before |
| `-A 3` | 3 lines after |
| `-C 3` | 3 lines on both sides |

Between two separate places, grep prints `--`. With `-n`, the matching line has a `:` behind its number, the others a `-`.

Some programs write one event in several lines, for example an error with a **stack trace**. This is the list of functions that were active, with the innermost first. The first line of it is where the program stopped.

## Many files
```
grep -r word folder                  every file below the folder
grep -rl word .                      only their names
grep -r --include='*.ini' word .     only files of this kind
grep -r --exclude='*.gz' word .      without these
grep -r --exclude-dir=.git word .    without a whole folder
```

Put the pattern for the names in quotes, so that the shell does not touch it. With `-r`, grep also looks into files that are not text. It then says only `binary file matches`. `-a` forces it to print the line.

For packed logs there is **zgrep**. It takes the same options, and also reads files that are not packed: `zgrep -c WARN booking.log*`.

## A list of indicators
In security, an **indicator of compromise**, IOC for short, is a trace that points to an attack: an address, a domain, a file name, the name of a tool. You often get a whole list, from another company or an authority. Put them into a file, one per line, and search for all of them at once:

```
grep -rFf iocs.txt logs/
grep -rhoFf iocs.txt logs/ | sort | uniq -c
```

`-F` is important here. An address has dots, and in a pattern, each of them would match any character. Watch out for an empty line in the list: an empty pattern matches **every** line.

The second form shows which signs were found and how often. If a sign does not appear, that is only good news if the logs are complete.

## grep as a question
Every program returns an **exit code**. For grep: 0 if something was found, 1 if not, 2 if there was an error. In a script, you ask a question with it:

```
#!/bin/bash
if grep -qF '198.51.100.201' "$1"; then
    echo ALARM
else
    echo clean
fi
```

`$1` is the first word after the name of the script. `-q` prints nothing and stops at the first match. This is fast, even in a huge file. Before you can run the script, make it executable with `chmod +x check.sh`.

## Walkthrough
1. `grep -ci error app01/booking.log`
2. `grep -vE '^[#;]|^$' app01/booking.ini`
3. `grep -cw 'berth 4' app01/booking.log`
4. `grep -n FATAL app01/booking.log`
5. `grep -B 3 FATAL app01/booking.log`
6. `grep -A 3 FATAL app01/booking.log`
7. `grep -cF 'price[eur]' app01/booking.log`
8. `grep -rl 198.51.100.201 .`
9. `grep -r --include='*.ini' password .`
10. `grep -rhoFf ~/iocs.txt . | sort | uniq -c`
11. `zgrep -c WARN app01/booking.log.1.gz`
12. `grep -F 198.51.100.201 web01/access.log > ~/stranger.log`
13. The script from this lesson, `chmod +x ~/check.sh`, `~/check.sh gw01/auth.log`

## Further reading
- [GNU grep manual](https://www.gnu.org/software/grep/manual/grep.html)
- [NIST SP 800-61 Rev. 3, Incident Response Recommendations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
