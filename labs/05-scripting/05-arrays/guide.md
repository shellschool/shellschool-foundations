# Lists in order
## make > Indexed arrays
Round brackets make an array, and `+=( )` adds to its end. `${#cranes[@]}` counts the elements. The brackets after `+=` matter: without them bash glues the text onto the first element.
? Create it with `cranes=(...)`, append with `cranes+=(...)`, then count with `${#cranes[@]}`.
? `cranes=(STS-1 STS-2 STS-3)`, then `cranes+=(STS-4)`.
? `cranes=(STS-1 STS-2 STS-3); cranes+=(STS-4); echo "${#cranes[@]}"` prints 4.
! cranes=(STS-1 STS-2 STS-3); cranes+=(STS-4); echo "${#cranes[@]}"
~ cmd /cranes\+=[^(]/: Without brackets, `+=` adds text to element 0, which is now `STS-1STS-4`. Start again with `cranes=(STS-1 STS-2 STS-3)` and add with `cranes+=(STS-4)`.
~ cmd /\$\{#cranes\}/: `${#cranes}` is the length of the first element in characters. Count the elements with `${#cranes[@]}`.
~ cmd /\$cranes\[/: `$cranes[1]` is the first element followed by the text `[1]`. Use braces: `${cranes[1]}`.
## index > Loading lines with mapfile
`mapfile -t` puts each line of the file into its own element and drops the newline. Indexes start at 0, so `${ships[3]}` is the fourth line, not the third.
? `mapfile -t ships < data/ships.txt`, then `echo "${ships[3]}"`.
? Count from zero: index 0 is the first line of the file.
? `${ships[3]}` is **Maren Star**, the fourth line.
! mapfile -t ships < data/ships.txt
~ ans Kestrel: Kestrel is the third line, which is index 2. Counting starts at 0.
~ ans Halcyon: That is index 4. Run `echo "${ships[3]}"`.
## split > All elements at once
Without quotes, `${ships[@]}` is split again at every space, like any unquoted text. A two-word name like `Grey Heron` becomes two rounds. With quotes, each element stays whole.
? Run the loop as written, then once more with `"${ships[@]}"` in quotes, and compare.
? Count the names with a space in them, and add them to the nine lines.
? The unquoted loop runs **14** times: 9 ships, five of them with two words.
~ ans 9: That is what `"${ships[@]}"` with quotes gives. Run the loop without the quotes.
~ ans 13: Count the two-word names again: Nordic Tern, Maren Star, Grey Heron, Cormorant Bay and North Sound.
## gap > Gaps
`unset` takes one element away, but the others keep their indexes. Now the length is 8 and the highest index is still 8. A loop from 0 to the length stops one short, and prints an empty line for the gap.
? Run the unset and the loop, then compare with `declare -p ships`, which shows every index that is left.
? The loop goes from 0 to 7. Which index does it never reach?
? It never reaches index 8, so **North Sound** is missing too.
! unset 'ships[2]'
! for (( i=0; i<${#ships[@]}; i++ )); do echo "$i ${ships[i]}"; done
~ ans Cormorant Bay: Cormorant Bay is index 7, and the loop still prints it. Look at the last line of `data/ships.txt`.
~ ans Kestrel: Kestrel is the one you removed. The question is which other ship goes missing.
## unique > Sorting and removing duplicates
Bash cannot sort by itself. `sort -u` sorts the lines and drops repeats, and `mapfile` reads the result through `< <( )`. The loop and the array stay in your own shell.
? `mapfile -t calls < <(sort -u data/calls.txt)`, then count the elements.
? `echo "${#calls[@]}"` prints the number. `printf '%s\n' "${calls[@]}"` shows them, one per line.
? `mapfile -t calls < <(sort -u data/calls.txt); echo "${#calls[@]}"` prints 6.
! mapfile -t calls < <(sort -u data/calls.txt); echo "${#calls[@]}"
~ cmd /\|\s*mapfile/: The end of a pipe runs in a subshell, so the array is gone afterwards. Write `mapfile -t calls < <(sort -u data/calls.txt)`.
~ cmd /=\(\$\(/: `arr=($(...))` splits at the spaces, so Grey Heron becomes two elements. Use `mapfile -t`.
# Counting with keys
## count > Counting per key
An associative array uses text as keys. `(( fails[$ip]++ ))` adds one to the counter of that IP, and a key that is not there yet starts at 0. `grep -oE` cuts the IPs out of the Failed password lines, and `"${!fails[@]}"` lists the keys at the end.
? Write the script in the Text Editor. Start with `declare -A fails`, then `while read -r ip; do (( fails[$ip]++ )); done < <(...)`.
? Inside `< <( )`: `grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}'`. Then print with `for ip in "${!fails[@]}"; do echo "$ip ${fails[$ip]}"; done`.
? `scripts/fails.sh` holds `declare -A fails`, the `while read -r ip; do (( fails[$ip]++ )); done < <(grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}')` loop and the `for ip in "${!fails[@]}"; do echo "$ip ${fails[$ip]}"; done` loop. Run it with `bash scripts/fails.sh`.
! printf '%s\n' '#!/bin/bash' '# Failed logins per IP' 'declare -A fails' 'while read -r ip; do' '  (( fails[$ip]++ ))' "done < <(grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}')" 'for ip in "${!fails[@]}"; do' '  echo "$ip ${fails[$ip]}"' 'done' > scripts/fails.sh
! bash scripts/fails.sh
~ if printed(/invalid arithmetic operator \(error token is "\.0\./): bash took the IP for a sum, so the array is not declared. Put `declare -A fails` before the loop.
~ if printed(/!\w+: event not found/): The terminal read `!fails` as a history command. Put the loop in `scripts/fails.sh`, where `!` has no special meaning, and run the script.
~ cmd /grep -oE[\s\S]*auth\.log(?![\s\S]*Failed)/: Count only the `Failed password` lines. The Invalid user lines name the same IPs a second time.
~ if has(/home/learner/scripts/fails.sh, /declare\s+-A/): The script declares the array. Run it with `bash scripts/fails.sh` and compare the counts with the log.
## distinct > Associative arrays
A script that runs in its own bash forgets its arrays when it ends. `source` runs it in your shell, so `fails` is still there afterwards. `${#fails[@]}` then counts the keys, which are the different IPs.
? Run `source scripts/fails.sh`, then ask the array how many keys it has.
? `echo "${#fails[@]}"`
? It prints **4**: 203.0.113.77, 198.51.100.23, 192.0.2.45 and 203.0.113.142.
! source scripts/fails.sh
~ ans 19: That is the number of failed passwords. The question is how many different IPs.
~ ans 3: Look at the list again, and count every IP with at least one failure.
~ ans 0: The array lived in the bash that ran the script. Load it with `source scripts/fails.sh` first.
## inside > Associative arrays
`[[ -v fails[$ip] ]]` is true when the key exists. Looping over the Accepted lines and testing each IP finds the address that guessed wrong first and then got in, the classic sign of a guessed password.
? Loop over the IPs of the Accepted lines, with the same `grep -oE` as before, and test each with `[[ -v fails[$ip] ]]`.
? `while read -r ip; do [[ -v fails[$ip] ]] && echo "$ip"; done < <(grep Accepted /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}')`
? It prints **192.0.2.45**: three wrong passwords for deploy, then a right one.
~ ans 203.0.113.77: That IP failed most often, but it never got in. Test the Accepted IPs against the array.
~ ans 10.20.4.31: paige logged in from there with her key, and never failed. Test each Accepted IP with `[[ -v fails[$ip] ]]`.
## sorted > Keys in order
bash keeps the keys of an associative array in a hash table, so they come out in an order that means nothing. Send the lines of the printing loop through `sort`: put `| sort` after its `done`.
? Change the last line of the script from `done` to `done | sort`.
? The pipe must come after `done`, so that it sorts the lines the loop prints. `sort -V` would sort the numbers inside the IPs.
? Make the last line `done | sort`, then `bash scripts/fails.sh`. It starts with 192.0.2.45.
! sed -i 's/^done$/done | sort/' scripts/fails.sh
! bash scripts/fails.sh
~ if has(/home/learner/scripts/fails.sh, /\$\{!fails\[@\]\}"?\s*\|/): The pipe must come after `done`, so that it sorts the lines the loop prints.
## owners > Associative arrays
Read the two columns with `while read -r host name`, and store each pair with `owner[$host]=$name`. Then `[[ -v owner[$h] ]]` tells a known host from an unknown one, without a grep for every line.
? Build the map: `declare -A owner; while read -r host name; do owner[$host]=$name; done < inventory/owners.txt`.
? Then loop over `inventory/alerts.txt` and use `if [[ -v owner[$h] ]]; then ... else echo "$h unknown"; fi`.
? `while read -r h; do if [[ -v owner[$h] ]]; then echo "$h ${owner[$h]}"; else echo "$h unknown"; fi; done < inventory/alerts.txt`
! declare -A owner; while read -r host name; do owner[$host]=$name; done < inventory/owners.txt
! while read -r h; do if [[ -v owner[$h] ]]; then echo "$h ${owner[$h]}"; else echo "$h unknown"; fi; done < inventory/alerts.txt
~ cmd /:-unknown/: That prints the right thing too. This task is about testing for a key with `[[ -v owner[$h] ]]`.
~ cmd /-v\s+owner\[\$h\]\s*\]\]/: Good. Check that the alerts file comes in after `done`: `done < inventory/alerts.txt`.
## busiest > Counting per key
Two arrays work together here: count the alerts per host, then look up the owner of the top host. `sort | uniq -c | sort -rn` gives the same count without an array.
? Count the alerts per host first, with `sort inventory/alerts.txt | uniq -c` or a second associative array.
? web01 has four alerts. Who owns it in `owners.txt`?
? web01 has 4 alerts, and `${owner[web01]}` is **paige**.
~ ans web01: That is the host. The question asks for the person who owns it.
~ ans cctv03: cctv03 has two alerts and no owner. Which host has more?
# Functions and reports
## func > Arrays and functions
A function gets its arguments in `"$@"`, so `longest "${ships[@]}"` hands it every ship as one argument each. `${#name}` is the length of a text, and `local` keeps the function's variables to itself.
? Define it with `longest() { ... }`, loop with `for name in "$@"`, and keep the longest in a variable.
? Inside the loop: `(( ${#name} > ${#best} )) && best=$name`. After it: `echo "$best"`.
? `longest() { local best='' name; for name in "$@"; do (( ${#name} > ${#best} )) && best=$name; done; echo "$best"; }`, then `mapfile -t ships < data/ships.txt; longest "${ships[@]}"`. It prints Cormorant Bay.
! longest() { local best='' name; for name in "$@"; do (( ${#name} > ${#best} )) && best=$name; done; echo "$best"; }
! mapfile -t ships < data/ships.txt
! longest "${ships[@]}"
~ cmd /longest\s+\$\{?ships/: Without quotes, the names are split at the spaces before the function sees them. Call it with `longest "${ships[@]}"`.
~ cmd /longest\s+"\$\{ships\[\*\]\}"/: `"${ships[*]}"` is one single text, so the function gets one argument. Use `"${ships[@]}"`.
## table > Neat tables with printf
`%-16s` pads the IP to 16 characters, so the counts start in the same column on every line. Print the header once before the loop, then one `printf` per IP inside it.
? Add `printf '%-16s %5s\n' IP FAILS` before the printing loop, and use the same format in the loop.
? In the loop: `printf '%-16s %5d\n' "$ip" "${fails[$ip]}"`. Keep `| sort` after `done`, or use `sort -k2,2nr` for the biggest first.
? The end of the script becomes `printf '%-16s %5s\n' IP FAILS`, `for ip in "${!fails[@]}"; do`, `  printf '%-16s %5d\n' "$ip" "${fails[$ip]}"`, `done | sort -k2,2nr`. Then `bash scripts/fails.sh`.
! printf '%s\n' '#!/bin/bash' '# Failed logins per IP' 'declare -A fails' 'while read -r ip; do' '  (( fails[$ip]++ ))' "done < <(grep 'Failed password' /var/log/auth.log | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}')" "printf '%-16s %5s\n' IP FAILS" 'for ip in "${!fails[@]}"; do' "  printf '%-16s %5d\n' \"\$ip\" \"\${fails[\$ip]}\"" 'done | sort -k2,2nr' > scripts/fails.sh
! bash scripts/fails.sh
~ if has(/home/learner/scripts/fails.sh, /printf\s+['"]%s\s/): Plain `%s` prints the IP as it is, so the columns wander. Give it a width: `%-16s`.
~ if printed(/^(?!\s*IP\b)[\s\S]*203\.0\.113\.142 {2,}2\b/): The rows line up. Print the header line `IP FAILS` with the same format, before the loop.
