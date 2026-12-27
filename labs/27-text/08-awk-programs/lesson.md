# awk, small programs

## What you'll learn
- How to count and add up per address, per user, per minute
- How to look something up in a second file
- How to connect events that belong together
- How to find the holes in a log

## Arrays: drawers with names
An **array** is a cupboard with many drawers. Each drawer has a name, and you can put a value into it. The name may be any text, for example an address:

```
awk '{c[$1]++} END {for (a in c) print c[a], a}' access.log
```

| Part | Does |
|---|---|
| `c[$1]++` | Go to the drawer with the name of field 1, and add 1 |
| `for (a in c)` | For every drawer, put its name into `a` |
| `c[a]` | What is in the drawer |

This does the work of `sort | uniq -c`, without sorting. And it can do more: `b[$1] += $10` adds up the bytes per address.

`for (a in c)` gives the drawers in **no useful order**. Send the output through `sort -rn`.

`if (x in c)` asks whether a drawer exists, without creating it. `delete c[x]` removes it.

## The first time only
```
awk '!seen[$1]++ {print $1}' access.log
```

The first time, the drawer is empty, which counts as false. `!` turns it into true, so the line is printed. After that, `++` has counted, and the condition is false. Unlike `sort -u`, this keeps the order of the file.

## Two files
awk can read two files one after the other. `NR` counts all lines, `FNR` starts at 1 again for each file. So `NR == FNR` is true only for the first file.

```
awk 'NR == FNR {name[$1] = $2; next}
     $1 in name {print name[$1], $0}' hosts.txt other.log
```

The first line fills the cupboard with names. `next` jumps to the next line at once, so that the second part does not run. The second part then looks up the name. Neither file has to be sorted, as `join` would want.

## Cut a text apart
| Function | Does |
|---|---|
| `substr(s, 1, 5)` | 5 characters of `s`, from character 1 on |
| `split(s, a, ":")` | Cut `s` at the colons into `a[1]`, `a[2]` ... |
| `index(s, "x")` | The place of x in `s`, or 0 |
| `length(s)` | The number of characters |
| `gsub(/x/, "y", s)` | Replace every x in `s`. `sub` replaces only the first |
| `sprintf("%02d", n)` | Like printf, but gives back the text |
| `tolower(s)`, `int(n)` | Small letters, whole number |

In some logs, a value moves. In `auth.log`, the address stands behind the word `from`, but "invalid user" shifts it by two fields. A loop finds the word, wherever it is:

```
for (i = 1; i < NF; i++) if ($i == "from") ip = $(i+1)
```

`$(i+1)` is the field with the number i + 1.

## A program in a file
A longer program belongs into its own file. Then you can comment it, keep it and share it. You run it with `awk -f guess.awk auth.log`. In the file there are no single quotes around it.

```
# many failures from one address, and then a login with a password
{ ip = ""; for (i = 1; i < NF; i++) if ($i == "from") ip = $(i+1) }

/Failed password/   { fail[ip]++ }
/Accepted password/ { if (fail[ip] > 10) print $1, $2, $3, $9, ip, fail[ip], "failures" }
```

The program does not look at one line alone. It remembers what happened before. That is the idea behind most **detection rules** of a security platform: many failures, then a success, from the same source.

## Time
Times such as 02:41:39 cannot be subtracted. Turn them into seconds first.

```
split($3, t, ":"); s = t[1] * 3600 + t[2] * 60 + t[3]
```

This is enough if everything happens on one day. For a full date, GNU awk has `mktime`. It wants the text `YYYY MM DD HH MM SS`, and returns the seconds since 1970:

```
t = $1; gsub(/[-TZ:]/, " ", t); s = mktime(t)
```

The other way is `strftime("%H:%M", s)`. Both exist in GNU awk and in newer versions of mawk.

## Rhythm and holes
Keep the time of the line before in a variable, and compare:

```
awk '{t = $1; gsub(/[-TZ:]/, " ", t); s = mktime(t)
      if (p && s - p > 300) print last, $1, s - p
      p = s; last = $1}' fw.log
```

`p &&` makes sure that nothing is compared for the first line.

Two questions can be answered this way:

- **Is something too regular?** Malware often asks its server for orders at fixed times. This is called **beaconing**. Update programs do it too, so it is a reason to look, not a proof.
- **Is something missing?** A log that always has a line every few minutes should not be silent for half an hour. Somebody may have stopped the service or deleted lines. Write it into your report, even if you do not know the reason.

## Pictures from text
A loop prints one sign for every ten requests:

```
for (j = 0; j < c[h] / 10; j++) printf "#"
```

Such a chart needs no program and no permission, and it shows at once when something was different.

## Walkthrough
1. `awk '{c[$9]++} END {for (s in c) print s, c[s]}' access.log`
2. `awk '{b[$1] += $10} END {for (a in b) print b[a], a}' access.log | sort -rn`
3. `awk '!seen[$1]++ {print $1}' access.log > ~/visitors.txt`
4. `awk -F'[ =]+' 'NR == FNR {n[$1] = $2; next} $8 in n {c[n[$8]]++} END {for (h in c) print c[h], h}' hosts.txt fw.log | sort -rn`
5. `awk '/Failed password/ {c[$1 " " $2 " " substr($3, 1, 5)]++} END {for (m in c) print c[m], m}' auth.log | sort -rn`
6. The loop for `from`, with `f[$(i+1)]++`
7. `~/guess.awk` from this lesson
8. `grep martin auth.log | grep session`, and calculate
9. `mktime` for the lines with 198.51.100.77
10. The program for holes
11. The chart

## Further reading
- [The GNU awk user's guide: arrays](https://www.gnu.org/software/gawk/manual/html_node/Arrays.html)
- [MITRE ATT&CK: brute force, password guessing](https://attack.mitre.org/techniques/T1110/001/)
