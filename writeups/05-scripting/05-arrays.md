# Arrays and counting

Keep lists in arrays instead of in long strings, count things per key with associative arrays, and turn an auth log into a clear table of who tried to get in.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/05-arrays) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Lists in order

### 1. Make an array `cranes` with `STS-1`, `STS-2` and `STS-3`, add `STS-4` to the end, and print how many elements it has

Round brackets make an array, and `+=( )` adds to its end. `${#cranes[@]}` counts the elements. The brackets after `+=` matter: without them bash glues the text onto the first element.

```
cranes=(STS-1 STS-2 STS-3); cranes+=(STS-4); echo "${#cranes[@]}"
```

### 2. Load `data/ships.txt` into an array `ships` with `mapfile -t`. Which ship is `${ships[3]}`?

`mapfile -t` puts each line of the file into its own element and drops the newline. Indexes start at 0, so `${ships[3]}` is the fourth line, not the third.

- `mapfile -t ships < data/ships.txt`, then `echo "${ships[3]}"`.
- Count from zero: index 0 is the first line of the file.

**Answer:** `Maren Star`

### 3. Run `n=0; for s in ${ships[@]}; do (( n++ )); done; echo $n`, without quotes around the array. How many rounds does the loop make?

Without quotes, `${ships[@]}` is split again at every space, like any unquoted text. A two-word name like `Grey Heron` becomes two rounds. With quotes, each element stays whole.

- Run the loop as written, then once more with `"${ships[@]}"` in quotes, and compare.
- Count the names with a space in them, and add them to the nine lines.

**Answer:** `14`

### 4. Remove Kestrel with `unset 'ships[2]'`, then print every ship with `for (( i=0; i<${#ships[@]}; i++ ))`. Which ship is missing besides Kestrel?

`unset` takes one element away, but the others keep their indexes. Now the length is 8 and the highest index is still 8. A loop from 0 to the length stops one short, and prints an empty line for the gap.

- Run the unset and the loop, then compare with `declare -p ships`, which shows every index that is left.
- The loop goes from 0 to 7. Which index does it never reach?

**Answer:** `North Sound`

### 5. Load the ships in `data/calls.txt` into an array, sorted and without duplicates, and print how many there are

Bash cannot sort by itself. `sort -u` sorts the lines and drops repeats, and `mapfile` reads the result through `< <( )`. The loop and the array stay in your own shell.

```
mapfile -t calls < <(sort -u data/calls.txt); echo "${#calls[@]}"
```

## Counting with keys

### 6. Write `scripts/fails.sh`: count the failed logins per IP in `/var/log/auth.log` with an associative array `fails`, print each IP with its count, and run it

An associative array uses text as keys. `(( fails[$ip]++ ))` adds one to the counter of that IP, and a key that is not there yet starts at 0. `grep -oE` cuts the IPs out of the Failed password lines, and `"${!fails[@]}"` lists the keys at the end.

```
printf '%s\n' '#!/bin/bash' '# Failed logins per IP' 'declare -A fails' 'while read -r ip; do' '  (( fails[$ip]++ ))' "done < <(grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}')" 'for ip in "${!fails[@]}"; do' '  echo "$ip ${fails[$ip]}"' 'done' > scripts/fails.sh
bash scripts/fails.sh
```

### 7. Load the script with `source scripts/fails.sh`, so that `fails` stays in your shell. How many different IPs failed at least once? Ask the array.

A script that runs in its own bash forgets its arrays when it ends. `source` runs it in your shell, so `fails` is still there afterwards. `${#fails[@]}` then counts the keys, which are the different IPs.

- Run `source scripts/fails.sh`, then ask the array how many keys it has.
- `echo "${#fails[@]}"`

**Answer:** `4`

### 8. Go through the `Accepted` lines and test each IP with `[[ -v fails[$ip] ]]`. Which IP failed first and then got in?

`[[ -v fails[$ip] ]]` is true when the key exists. Looping over the Accepted lines and testing each IP finds the address that guessed wrong first and then got in, the classic sign of a guessed password.

- Loop over the IPs of the Accepted lines, with the same `grep -oE` as before, and test each with `[[ -v fails[$ip] ]]`.
- `while read -r ip; do [[ -v fails[$ip] ]] && echo "$ip"; done < <(grep Accepted /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}')`

**Answer:** `192.0.2.45`

### 9. Change `fails.sh` so that it prints the IPs sorted by IP, and run it again

bash keeps the keys of an associative array in a hash table, so they come out in an order that means nothing. Send the lines of the printing loop through `sort`: put `| sort` after its `done`.

```
sed -i 's/^done$/done | sort/' scripts/fails.sh
bash scripts/fails.sh
```

### 10. Load `inventory/owners.txt` into an associative array `owner`. Then print each host in `inventory/alerts.txt` with its owner, or `unknown` when it has none

Read the two columns with `while read -r host name`, and store each pair with `owner[$host]=$name`. Then `[[ -v owner[$h] ]]` tells a known host from an unknown one, without a grep for every line.

```
declare -A owner; while read -r host name; do owner[$host]=$name; done < inventory/owners.txt
while read -r h; do if [[ -v owner[$h] ]]; then echo "$h ${owner[$h]}"; else echo "$h unknown"; fi; done < inventory/alerts.txt
```

### 11. Which person owns the host with the most alerts?

Two arrays work together here: count the alerts per host, then look up the owner of the top host. `sort | uniq -c | sort -rn` gives the same count without an array.

- Count the alerts per host first, with `sort inventory/alerts.txt | uniq -c` or a second associative array.
- web01 has four alerts. Who owns it in `owners.txt`?

**Answer:** `paige`

## Functions and reports

### 12. Write a function `longest` that prints the longest of its arguments, and call it with `longest "${ships[@]}"`

A function gets its arguments in `"$@"`, so `longest "${ships[@]}"` hands it every ship as one argument each. `${#name}` is the length of a text, and `local` keeps the function's variables to itself.

```
longest() { local best='' name; for name in "$@"; do (( ${#name} > ${#best} )) && best=$name; done; echo "$best"; }
mapfile -t ships < data/ships.txt
longest "${ships[@]}"
```

### 13. Make `fails.sh` print a table with a header line `IP` and `FAILS`, the IPs padded with `printf` to one width, and run it

`%-16s` pads the IP to 16 characters, so the counts start in the same column on every line. Print the header once before the loop, then one `printf` per IP inside it.

```
printf '%s\n' '#!/bin/bash' '# Failed logins per IP' 'declare -A fails' 'while read -r ip; do' '  (( fails[$ip]++ ))' "done < <(grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}')" "printf '%-16s %5s\n' IP FAILS" 'for ip in "${!fails[@]}"; do' "  printf '%-16s %5d\n' \"\$ip\" \"\${fails[\$ip]}\"" 'done | sort -k2,2nr' > scripts/fails.sh
bash scripts/fails.sh
```
