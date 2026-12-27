# jq, reshape and report

## What you'll learn
- How to build new objects, smaller and clearer than the old ones
- How to group, count and add up
- How to get from JSON to CSV, and from times to seconds
- How to combine two files, and use jq in a script

## Build a new object
Curly braces in a filter build a new object. You decide the names and the values:

```
jq -c '{time, action, user: .user.name}' cloud.json
```

`{time}` is short for `{time: .time}`. For everything deeper, write the name yourself.

| Filter | Does |
|---|---|
| `{a: .x, b: .y}` | A new object with two keys |
| `[.x, .y]` | A new array with two values |
| `del(.source_ip)` | Everything except this key |
| `.user = "someone"` | Everything, with a new value for this key |
| `.size \|= . / 1024` | Calculate a new value from the old one |
| `. + {seen: true}` | Add a key |

## Everything at once: slurp
In a file with one object per line, jq runs your filter for each object **alone**. To compare events with each other, you need all of them in one array. `-s` (slurp) does that.

| On an array | Gives |
|---|---|
| `length` | The number of entries |
| `map(f)` | A new array: `f` applied to every entry |
| `map(select(test))` | Only the entries that pass |
| `add` | The sum. Texts are joined |
| `min`, `max`, `min_by(f)`, `max_by(f)` | The smallest, the biggest |
| `sort`, `sort_by(f)`, `reverse` | In order |
| `unique`, `unique_by(f)` | Each value once |
| `first`, `last`, `.[0:10]` | Parts of it |

`map(select(.ok).time)` first chooses, then takes the time. That is the same as `map(select(.ok) | .time)`.

## Group
`group_by(.user.name)` sorts the entries into piles. The result is an array of arrays: one pile for each name. With `map`, you make one object from each pile:

```
jq -s 'group_by(.user.name)
       | map({user: .[0].user.name,
              events: length,
              failed: map(select(.ok | not)) | length})' cloud.json
```

| Part | In one pile |
|---|---|
| `.[0].user.name` | The name, taken from the first entry. It is the same in all |
| `length` | How many entries |
| `map(select(...)) \| length` | How many of them pass a test |
| `map(.source_ip) \| unique` | Which different addresses |

Learn this one by heart. Nearly every question of the form "how many per ..." is a `group_by` with a `map` behind it.

## Time
| Filter | Does |
|---|---|
| `"2026-11-18T01:20:11Z" \| fromdate` | Seconds since 1970 |
| `1794993246 \| todate` | Back into a readable form |
| `now` | The time at this moment |
| `strptime("%d/%b/%Y:%H:%M:%S %z") \| mktime` | Read another format |

`fromdate` wants exactly this form, with `T` and `Z`. The length of an incident is then `max - min`.

Times in this form can also be compared as text, because the biggest unit comes first. `min` works even without `fromdate`.

## From JSON to CSV
```
jq -r '[.time, .action, .ok] | @csv' cloud.json
```

`@csv` turns an **array of simple values** into one line of CSV. It puts texts into quotes and doubles the quotes inside of them, so you do not have to think about commas. `-r` is needed, otherwise you get CSV inside of a JSON text.

A header comes first, as an array of its own. With `-s`, both fit into one filter:

```
jq -rs '["time", "action"], (.[] | [.time, .action]) | @csv' cloud.json
```

| Filter | For |
|---|---|
| `@csv` | Spreadsheets |
| `@tsv` | awk, cut, sort |
| `@sh` | A shell command, with safe quotes |
| `@base64`, `@base64d` | Encode, decode |
| `@uri` | A part of a web address |

## Two files
`--slurpfile name file` reads a second file into the variable `$name`, always as an array of everything in it. `INDEX(.name)` turns a list into a directory with names, so that you can look something up:

```
jq -r --slurpfile p people.json '
    ($p[0] | INDEX(.name)) as $dir
    | select(.ok | not) | $dir[.user.name].mail // empty' cloud.json | sort -u
```

| Part | Does |
|---|---|
| `... as $dir` | Keep a value under a name |
| `$dir[.user.name]` | Look up the entry with this name |
| `// empty` | If there is nothing, print nothing. `// "?"` would print a question mark |

## jq in a script
Never glue a value from outside into the filter. If it contains a quote, it can change what the filter does. Hand it over with `--arg`:

```
#!/bin/bash
jq -r --arg ip "$1" 'select(.source_ip == $ip) | .action' ~/cloud.json | sort -u
```

Inside of the filter, `$ip` is a variable of jq, always a text. For a number, use `--argjson`. The filter stays in single quotes.

`jq -e` sets the exit code: 0 if the last result was neither false nor null. So a script can ask a question, like with `grep -q`.

## What the numbers say
A stolen key of a service leaves a pattern: another address, another region, another hour. First come questions (who am I, what can I see), then the data, and then a new way in: a new account with full rights. At the end, somebody tries to switch off the log. If you find such a chain, the first steps are: lock the key **and** everything that was created with it, keep the logs, and tell the people responsible for the data.

## Walkthrough
1. `jq -c '{time, action, user: .user.name}' cloud.json`
2. The `group_by` from this lesson, with `> ~/summary.json`
3. `jq -sc 'group_by(.user.name) | map({user: .[0].user.name, ips: map(.source_ip) | unique}) | .[]' cloud.json`
4. `jq -r .region cloud.json | sort | uniq -c`
5. `jq -rs 'map(select(.source_ip == "198.51.100.201").time) | min' cloud.json`
6. `jq -s 'map(select(.source_ip == "198.51.100.201").time | fromdate) | max - min' cloud.json`
7. `jq -s 'map(select(.source_ip == "198.51.100.201" and .action == "storage.GetObject").request.bytes) | add' cloud.json`
8. `jq -r 'select(.source_ip == "198.51.100.201") | .action' cloud.json | grep -cE '^iam\.(Create|Attach)'`
9. The CSV with a header, for the stranger only
10. The two files, with `--slurpfile`
11. `jq -c 'del(.source_ip) | .user = "someone"' cloud.json > ~/course.json`
12. `~/who.sh`, with `--arg`

## Further reading
- [The jq manual: builtin operators and functions](https://jqlang.org/manual/#builtin-operators-and-functions)
- [RFC 4180: the CSV format](https://www.rfc-editor.org/rfc/rfc4180)
