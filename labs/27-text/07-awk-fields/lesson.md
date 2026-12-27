# awk, columns that can count

## What you'll learn
- How to print columns in any order
- How to choose lines by the value of a column
- How to add up, count and calculate an average
- How to read CSV files and logs with `key=value`

## Lines and fields
awk reads a file line by line. It splits each line into **fields** and runs your program on it. The program stands in single quotes:

```
awk '{print $1, $9}' access.log
```

| Name | Means |
|---|---|
| `$1`, `$2` | Field 1, field 2 |
| `$0` | The whole line |
| `NF` | The number of fields in this line |
| `$NF` | The last field, `$(NF-1)` the one before |
| `NR` | The number of the line |
| `FILENAME` | The name of the file |

awk takes any number of spaces and tabs as **one** separator. That is why it is so good for the output of other commands, where the columns are filled up with spaces.

A comma between two things prints a space between them. Without the comma, they stick together. Text goes into double quotes: `{print $1 " got " $9}`.

## Condition and action
Every part of an awk program has two halves:

```
condition { action }
```

For each line, awk checks the condition. If it is true, it runs the action. You may leave out one of them:

| Program | Does |
|---|---|
| `{print $1}` | No condition: for every line |
| `$9 == 404` | No action: print the whole line |
| `$9 >= 500 {print $7}` | Both |
| `/admin/ {print $1}` | Condition is a pattern, like grep |
| `$7 ~ /admin/` | The pattern must be in field 7 |
| `$7 !~ /admin/` | It must not be in field 7 |
| `NR > 1` | Skip the first line |

Compare with `==`, `!=`, `<`, `<=`, `>`, `>=`. Combine with `&&` (and), `||` (or) and `!` (not). One `=` is not a comparison: it changes the value.

Numbers are compared as numbers, texts as texts. A text needs quotes: `$4 == "DENY"`.

## Count and add
You can invent a variable by using it. It begins as 0, or as an empty text.

```
awk '$9 >= 500 {n++} END {print n}' access.log
awk '{s += $10} END {print s}' access.log
awk '{s += $10} END {print s / NR}' access.log
```

`n++` adds 1. `s += $10` adds the value of field 10. A `-` in this field counts as 0.

`END` stands for a condition that is true once, after the last line. There, `NR` still holds the number of the last line, so `s / NR` is the average. `BEGIN` is true once, before the first line.

If nothing matched, `print n` prints an empty line. `print n + 0` prints 0.

## Another separator
| Option | Splits at |
|---|---|
| `-F:` | A colon, as in `/etc/passwd` |
| `-F,` | A comma |
| `-F'\t'` | A tab |
| `-F'[ =]'` | A space **or** an equals sign |

More than one character is a regular expression. A line of the firewall then falls apart like this:

```
2026-11-17T06:01:52Z fw01 action=DENY proto=TCP src=203.0.113.142 dst=203.0.113.200 dport=23 bytes=0
1                    2    3      4    5     6   7   8             9   10            11    12 13    14
```

The names are in the odd fields, the values behind them in the even ones. This works as long as every line has the same order.

A simple `-F,` is only good for simple CSV files. If a comma can stand inside of quotes, you need the tools of lab 11.

## Nice output
`printf` prints exactly in the form that you want. It does not add a line end, so you write `\n` yourself.

| Code | Prints |
|---|---|
| `%s` | Text |
| `%d` | A whole number, the rest is cut off |
| `%.0f`, `%.2f` | A rounded number, with 0 or 2 decimals |
| `%-20s` | Text in 20 columns, on the left |
| `%8d` | A number in 8 columns, on the right |

`-v OFS=';'` changes what a comma in `print` puts between the fields.

A small report with everything in it:

```
awk 'BEGIN {print "BIG ANSWERS"}
     $10 > 200000 {print $4, $10; n++}
     END {print "total", n}' access.log
```

## Which awk is it?
awk is a language with several versions. On Ubuntu, the default is often **mawk**, which is small and fast. This server has **GNU awk**, gawk, which knows more functions. `awk --version` tells you. Everything in this lab works in both. If a program from the internet does not run, try `sudo apt install gawk` first.

## Walkthrough
1. `awk '{print $1, $9}' access.log`
2. `awk '$6 == "update-svc" {print $5}' connections.txt`
3. `awk '$9 >= 500 {n++} END {print n}' access.log`
4. `awk '{s += $10} END {print s}' access.log`
5. `awk '{s += $10} END {printf "%.0f\n", s / NR}' access.log`
6. `awk '$10 > 1000000 {print $1, $7}' access.log`
7. `awk -F: '$3 >= 1000 && $3 < 60000 {print $1}' /etc/passwd`
8. `awk -F, 'NR > 1 && $3 < 0 {w += $4} END {print w}' crates.csv`
9. `awk -F, -v OFS=';' 'NR > 1 && $3 >= 20 {print $2, $1}' crates.csv > ~/warm.csv`
10. `awk -F'[ =]' '$4 == "DENY" {n++} END {print n}' fw.log`
11. `awk -F'[ =]' '$4 == "DENY" && $12 == 3389 {n++} END {print n}' fw.log`
12. `awk -F'[ =]' '$8 == "10.20.4.112" && $10 == "198.51.100.77" {b += $14} END {print b}' fw.log`
13. The report, with `BEGIN` and `END`

## Further reading
- [The GNU awk user's guide](https://www.gnu.org/software/gawk/manual/gawk.html)
- [POSIX: awk](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/awk.html)
