# Cut, sort and count

## What you'll learn
- How to take columns out of a line
- How to build a top list of anything
- How to sort numbers, sizes and addresses the right way
- How to compare two lists, and how to join them

## Small tools in a row
Each of these programs does one small thing. The pipe `|` hands the output of one to the next. You build such a chain step by step: write the first part, look at the result, then add the next one.

## Cut out columns
```
192.0.2.83 - priya [18/Nov/2026:09:09:02 +0000] "GET /track HTTP/1.1" 200 6188 "-" "Mozilla/5.0 ..."
1          2 3     4                     5       6    7      8         9   10   11  12
```

`cut` splits each line at one character and prints the fields that you ask for:

| Command | Prints |
|---|---|
| `cut -d' ' -f1` | Field 1, split at spaces |
| `cut -d' ' -f1,9` | Fields 1 and 9 |
| `cut -d: -f2-4` | Fields 2 to 4, split at colons |
| `cut -f2` | Field 2, split at tabs. This is the default |
| `cut -c1-15` | The first 15 characters |

You may choose the character freely. If you split the line above at `"`, field 2 is the request, and field 6 is the program of the visitor, although it has spaces inside.

Two spaces in a row have an empty field between them. `tr -s ' '` squeezes them into one first.

## The top list
```
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head
```

| Step | Does |
|---|---|
| `cut` | Take the column that you want to count |
| `sort` | Put equal lines next to each other |
| `uniq -c` | Collapse them, with the number in front |
| `sort -rn` | Biggest number first |
| `head` | Only the top ten |

This is the most useful line of this whole module. It answers "who is the loudest?" for addresses, users, paths, error messages, anything.

`uniq` sees only neighbours. Without the first `sort`, it is wrong. More options:

| Command | Shows |
|---|---|
| `uniq -c` | Each line once, with its number |
| `uniq -d` | Only lines that appear more than once |
| `uniq -u` | Only lines that appear exactly once |
| `sort -u` | Each line once. Short for `sort \| uniq` |

## Sort the right way
Without options, `sort` compares characters, not values: 10 comes before 9.

| Option | Compares |
|---|---|
| `-n` | Numbers |
| `-h` | Sizes such as 20K, 88M, 1.2G |
| `-V` | Texts with numbers inside, such as versions and IP addresses |
| `-M` | Names of months |
| `-r` | Turn the order around |

To sort by a column, use `-k` for key and `-t` for the separator:

```
sort -k10,10n access.log         by column 10, as a number
sort -t, -k2,2 badges.csv        by column 2, split at commas
sort -k1,1 -k3,3nr file          by column 1, then by column 3, biggest first
```

`-k10,10` means "from field 10 to field 10". If you write only `-k10`, the key goes on to the end of the line. Without `-t`, sort takes any number of spaces as one separator.

The order also depends on the **language settings**. In English, upper and lower case and punctuation count little. `LC_ALL=C sort` compares plain bytes. It is faster, and the same everywhere. If two tools disagree about the order, this is the reason.

## Change characters
`tr` replaces or deletes single characters. It reads only from standard input.

| Command | Does |
|---|---|
| `tr A-Z a-z` | To lower case |
| `tr -d '\r'` | Delete all carriage returns |
| `tr -s ' '` | Several spaces become one |
| `tr ',' '\n'` | One entry per line |

Clean first, then count. Otherwise Mira, MIRA and mira are three people.

`paste -sd,` does the opposite of the last line: it joins all lines into one, with commas.

## Compare two lists
`comm` compares two **sorted** files and prints three columns:

| Column | Holds | Hide it with |
|---|---|---|
| 1 | Only in the first file | `-1` |
| 2 | Only in the second file | `-2` |
| 3 | In both | `-3` |

So `comm -13 monday tuesday` shows what is new on Tuesday, and `comm -12` what both have. If the files are not sorted, comm complains. Bash can sort them on the way, without extra files:

```
comm -13 <(sort seen-monday.txt) <(sort seen-tuesday.txt)
```

`<( ... )` runs a command and gives its output to the other program as if it was a file. A list of what is normal, compared with what is there today, is one of the best alarms.

## Join two lists
`join` puts together lines of two files that have the same value in one column, for example a number in one file and the name in the other one.

```
join -t, -1 1 -2 2 people.sorted badges.sorted
```

| Option | Means |
|---|---|
| `-t,` | Split at commas |
| `-1 1` | In the first file, compare field 1 |
| `-2 2` | In the second file, compare field 2 |
| `-a 1` | Also print lines of file 1 without a partner |
| `-v 2` | Print **only** the lines of file 2 without a partner |

Both files must be sorted by the column that you compare. If not, join says `is not sorted`, and the result has holes.

## Walkthrough
1. `cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head`
2. `cut -d' ' -f1 access.log | sort -u | wc -l`
3. `cut -d' ' -f9 access.log | sort | uniq -c`
4. `grep ' 404 ' access.log | cut -d' ' -f1 | sort | uniq -c | sort -rn`
5. `cut -d'"' -f6 access.log | sort -u | wc -l`
6. `sort -k10,10n access.log | tail -1`
7. `grep 18/Nov access.log | cut -d: -f2 | sort | uniq -c`
8. The first line again, with `> ~/top10.txt`
9. `sort -rh folders.txt`
10. `sort -V blocked.txt > ~/blocked-sorted.txt`
11. `paste -sd, blocked.txt > ~/blocked-line.txt`
12. `tr A-Z a-z < logins.txt | sort | uniq -c`
13. `sort printed-badges.txt | uniq -d`
14. `comm -13 <(sort seen-monday.txt) <(sort seen-tuesday.txt)`
15. `join -t, -1 1 -2 2 -v 2 <(sort people.csv) <(sort -t, -k2,2 badges.csv)`

## Further reading
- [GNU coreutils: operating on sorted files](https://www.gnu.org/software/coreutils/manual/html_node/Operating-on-sorted-files.html)
- [GNU coreutils: sort](https://www.gnu.org/software/coreutils/manual/html_node/sort-invocation.html)
