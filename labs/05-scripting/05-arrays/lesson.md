# Arrays and counting

## What you'll learn
- How to make, change and read an indexed array, and why the quotes around it matter
- How to load a file or the output of a command into an array with `mapfile`
- How to sort an array and remove duplicates
- How to count per key with an associative array, and test whether a key exists
- How to hand an array to a function and print a neat table

## Indexed arrays
An array holds a list of values, each one whole, even with spaces in it. A plain string can only pretend to be a list, and falls apart at the first space.

```bash
cranes=(STS-1 STS-2 "STS 3")
cranes+=(STS-4)                 # append, with brackets
echo "${cranes[0]}"             # STS-1, counting starts at 0
echo "${cranes[-1]}"            # STS-4, the last one
echo "${#cranes[@]}"            # 4 elements
```

| Write | Gives |
|---|---|
| `a=(x y z)` | A new array with three elements |
| `a+=(w)` | Adds `w` at the end. Without brackets, `a+=w` glues `w` onto element 0 |
| `a[5]=v` | Sets index 5, even when 3 and 4 do not exist |
| `${a[1]}` | One element. The braces are needed: `$a[1]` is `${a[0]}` followed by `[1]` |
| `${a[-1]}` | The last element |
| `${#a[@]}` | The number of elements |
| `${#a[1]}` | The length of element 1, in characters |
| `${!a[@]}` | The indexes that exist |
| `${a[@]:1:2}` | A slice: 2 elements, starting at index 1 |
| `$a` | Only element 0. A common mistake |

## All elements at once
| Form | Becomes |
|---|---|
| `"${a[@]}"` | One word per element, each kept whole. This is the one you want |
| `"${a[*]}"` | One single word, the elements joined by the first character of `IFS` |
| `${a[@]}` without quotes | Split again at every space, like any unquoted text |

```bash
ships=("Grey Heron" Valda)
for s in "${ships[@]}"; do echo "[$s]"; done   # [Grey Heron] [Valda]
for s in ${ships[@]}; do echo "[$s]"; done     # [Grey] [Heron] [Valda]
( IFS=,; echo "${ships[*]}" )                  # Grey Heron,Valda
```

`"${a[*]}"` is useful to print a list with a separator. The parentheses run it in a subshell, so `IFS` is back to normal afterwards.

## Gaps
`unset 'a[2]'` removes one element. The others keep their indexes, so the array now has a gap, and its length is one less than its highest index plus one.

```bash
a=(zero one two three)
unset 'a[1]'
echo "${!a[@]}"                 # 0 2 3
echo "${#a[@]}"                 # 3
```

A loop from 0 to the length misses the last element and prints an empty one for the gap. Loop over the values or over the indexes instead:

```bash
for v in "${a[@]}"; do echo "$v"; done
for i in "${!a[@]}"; do echo "$i: ${a[i]}"; done
```

Put quotes around `'a[2]'` in `unset`. Without them, the shell may read `a[2]` as a glob pattern and match a file called `a2`.

## Loading lines with mapfile
`mapfile` (also called `readarray`) reads lines into an array, one element per line. `-t` removes the newline at the end of each line.

```bash
mapfile -t ships < data/ships.txt               # from a file
mapfile -t users < <(cut -d: -f1 /etc/passwd)   # from a command
echo "${#ships[@]} ships, the first is ${ships[0]}"
```

| Option | Does |
|---|---|
| `-t` | Removes the newline from each element. Almost always wanted |
| `-n 5` | Reads 5 lines at most |
| `-s 1` | Skips the first line, like a header |
| `-d ''` | Splits at zero bytes, for `find -print0` |

Like `while read`, `mapfile` must not sit at the end of a pipe: `cmd | mapfile -t a` fills an array in a subshell that disappears. Use `< <(cmd)`.

`arr=($(cat file))` looks similar, but splits at every space and expands `*` into file names. Use `mapfile`.

## Sorting and removing duplicates
Bash has no sort of its own. Print the elements one per line, let `sort` do the work, and read the result back.

```bash
mapfile -t sorted < <(printf '%s\n' "${ships[@]}" | sort)
mapfile -t unique < <(sort -u data/calls.txt)
mapfile -t biggest < <(printf '%s\n' "${sizes[@]}" | sort -rn)
```

| Want | Use |
|---|---|
| A to Z | `sort` |
| Numbers, small to big | `sort -n` |
| Biggest first | `sort -rn` |
| Without duplicates | `sort -u` |
| IP addresses or versions | `sort -V` |
| How often each line appears | `sort \| uniq -c \| sort -rn` |

`printf '%s\n' "${a[@]}"` repeats its format for every argument, so it prints one element per line. `echo "${a[@]}"` would put them all on one line.

## Associative arrays
An associative array uses text as keys instead of numbers, like a dictionary. It must be declared with `declare -A`, before the first use.

```bash
declare -A owner=([web01]=prism [db01]=marble)
owner[mail01]=deploy
echo "${owner[web01]}"          # prism
echo "${#owner[@]}"             # 3 keys
echo "${!owner[@]}"             # the keys
unset 'owner[db01]'
```

Without `declare -A`, bash makes an indexed array and reads the key as arithmetic: `a[web01]` becomes `a[0]`, and `a[203.0.113.77]` is a syntax error.

| Test | True when |
|---|---|
| `[[ -v owner[$h] ]]` | The key exists, even with an empty value |
| `[[ -n ${owner[$h]} ]]` | The key exists and its value is not empty |
| `${owner[$h]:-unknown}` | Not a test: gives the value, or `unknown` |

## Counting per key
To count how often each thing appears, use the thing as the key and add 1 to its value. A key that is not there yet counts as 0.

```bash
declare -A fails
while read -r ip; do
  (( fails[$ip]++ ))
done < <(grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}')

for ip in "${!fails[@]}"; do
  echo "$ip ${fails[$ip]}"
done
```

`grep -oE` prints only the part that matches the pattern, here the IP address. Only `Failed password` lines count: the `Invalid user` line before each one names the same IP again.

Watch out with `set -e`: `(( x++ ))` returns the old value, and when that is 0 the command counts as failed and stops the script. Write `(( ++fails[$ip] ))` or `fails[$ip]=$(( ${fails[$ip]:-0} + 1 ))` in strict scripts.

## Keys in order
The keys of an associative array come out in no fixed order, and the order can change between bash versions. For a report, sort them:

```bash
for ip in "${!fails[@]}"; do echo "$ip ${fails[$ip]}"; done | sort          # by IP
for ip in "${!fails[@]}"; do echo "${fails[$ip]} $ip"; done | sort -rn      # most first
while read -r ip; do echo "$ip ${fails[$ip]}"; done < <(printf '%s\n' "${!fails[@]}" | sort -V)
```

`sort` compares text, so `203.0.113.142` comes before `203.0.113.77`. `sort -V` compares the numbers inside, and puts 77 first.

## Arrays and functions
A function cannot receive an array as one thing. Hand it the elements with `"${a[@]}"`, and inside the function they are its arguments, `"$@"`.

```bash
longest() {
  local best='' name
  for name in "$@"; do
    (( ${#name} > ${#best} )) && best=$name
  done
  echo "$best"
}
longest "${ships[@]}"
```

To get a list back, print one item per line and read it with `mapfile -t result < <(func ...)`. For an associative array, pass its name and use `local -n ref=$1` inside, a reference to the array of the caller.

## Neat tables with printf
`printf` pads every value to the width you give, so the columns line up however long each value is.

| Format | Means |
|---|---|
| `%s` | Text as it is |
| `%-16s` | Text, padded with spaces on the right to 16 characters (left aligned) |
| `%5s` | Text, padded on the left to 5 characters (right aligned) |
| `%5d` | A whole number, right aligned in 5 characters |
| `%05d` | A number padded with zeros: 00042 |
| `\n` | The end of the line. printf adds none by itself |

```bash
printf '%-16s %5s\n' IP FAILS
for ip in "${!fails[@]}"; do
  printf '%-16s %5d\n' "$ip" "${fails[$ip]}"
done | sort -k2,2nr
```

The header is printed before the loop, so `sort` only sorts the rows. `-k2,2nr` sorts by the second column, as numbers, biggest first. `column -t` is another way: it lines up any text that has spaces between the columns.

## Walkthrough
1. `cranes=(STS-1 STS-2 STS-3); cranes+=(STS-4); echo "${#cranes[@]}"` prints 4.
2. `mapfile -t ships < data/ships.txt; echo "${ships[3]}"` prints Maren Star, the fourth line.
3. Without quotes, the five two-word names are split, so the loop runs 14 times instead of 9.
4. After `unset 'ships[2]'` the length is 8, so the C-style loop stops at index 7, prints an empty line for the gap and never reaches North Sound at index 8.
5. `mapfile -t calls < <(sort -u data/calls.txt); echo "${#calls[@]}"` prints 6.
6. Write `scripts/fails.sh` with `declare -A fails` and `(( fails[$ip]++ ))`, and run it: 203.0.113.77 has 9, 198.51.100.23 has 5, 192.0.2.45 has 3 and 203.0.113.142 has 2. After `source scripts/fails.sh`, `${#fails[@]}` is 4.
7. Of the three Accepted IPs, only 192.0.2.45 is a key in `fails`: three wrong passwords for deploy, then a right one.
8. Change the last `done` of the script to `done | sort`.
9. Read `owners.txt` with `while read -r host name; do owner[$host]=$name; done`. cctv03 has no owner. web01 has the most alerts, 4, and belongs to prism.
10. `longest "${ships[@]}"` prints Cormorant Bay.
11. In the script, `printf '%-16s %5s\n' IP FAILS` before the loop, then one `printf '%-16s %5d\n'` per IP.
