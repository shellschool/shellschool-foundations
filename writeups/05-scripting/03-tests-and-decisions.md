# Tests and decisions

Let scripts decide. Test strings, numbers and files, match patterns and regular expressions, and pick the right branch with if and case.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/05-scripting/03-tests-and-decisions) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## True, false and if

### 1. `(( ))` counts a result of 0 as false. Which exit code does `(( 3 - 3 ))` leave in `$?`?

`(( ))` does a sum and turns the result into an exit code: a result that is not 0 gives exit code 0 (true), and a result of 0 gives exit code 1 (false). That is why `(( count ))` reads as "if count is not zero".

- Run the sum, then read `$?` straight away.
- 3 - 3 is 0, and for `(( ))` a result of 0 is false. False is not 0 in `$?`.

**Answer:** `1`

### 2. Write `scripts/load.sh`. It prints `heavy` for a load over 30 tonnes, `normal` for over 10, and `light` for the rest. Prove it with 35, 12 and 4.

`elif` adds a second test that only runs when the first one was false, and `else` catches everything left. The order matters: test for over 30 before over 10, or every heavy load would also count as normal.

```
printf '#!/bin/bash\nif (( $1 > 30 )); then\n  echo heavy\nelif (( $1 > 10 )); then\n  echo normal\nelse\n  echo light\nfi\n' > scripts/load.sh
bash scripts/load.sh 35
bash scripts/load.sh 12
bash scripts/load.sh 4
```

## Single or double brackets

### 3. Run `scripts/check-target.sh` without setting anything. `[` complains. What does its message end with?

`[` is a command, so `$target` without quotes goes through word splitting. When the variable is empty it vanishes completely, and `[` sees only `= ""`. It expects something before the `=`, and says so.

- Run the script and read the line that starts with the script name.
- The message has the form `[: =: ...`. Copy what comes after the last colon.

**Answer:** `unary operator expected`

### 4. Fix `check-target.sh` so that it stops with `BACKUP_TARGET is not set`, and still works with `BACKUP_TARGET=/srv/backup scripts/check-target.sh`

After the error, `[` returned 2, which counts as false, so the script went on and tried to back up to an empty path. `[[ -z $target ]]` says exactly what is meant and has no problem with an empty value. Quotes, `[ -z "$target" ]`, would also work.

```
sed -i 's/\[ \$target = "" \]/[[ -z $target ]]/' scripts/check-target.sh
./scripts/check-target.sh
BACKUP_TARGET=/srv/backup ./scripts/check-target.sh
```

### 5. Berth 10 or berth 9? What does `[[ 10 < 9 ]] && echo yes || echo no` print?

Inside `[[ ]]`, `<` and `>` compare text in sort order, one character at a time. The first characters are 1 and 9, and 1 sorts first, so "10" is less than "9". For numbers use `-lt` or `(( ))`.

- Run it. Then try `(( 10 < 9 )) && echo yes || echo no` for comparison.
- `[[ ]]` compares the two values as text, like `sort` without `-n`.

**Answer:** `yes`

## Files

### 6. Write `scripts/ready.sh FILE`. It prints `missing`, `empty`, `not readable` or `ready`. Prove all four with files in `/srv/drop`.

Each file test asks one question. Put them in order from general to specific: a missing file is also empty and unreadable, so `-e` goes first. `-s` needs no read permission, but `-r` does, and it is about you, not about root.

```
printf '#!/bin/bash\nif [[ ! -e $1 ]]; then\n  echo missing\nelif [[ ! -s $1 ]]; then\n  echo empty\nelif [[ ! -r $1 ]]; then\n  echo "not readable"\nelse\n  echo ready\nfi\n' > scripts/ready.sh
bash scripts/ready.sh /srv/drop/nope
bash scripts/ready.sh /srv/drop/upload.csv
bash scripts/ready.sh /srv/drop/customs.csv
bash scripts/ready.sh /srv/drop/manifest.csv
```

### 7. There are two copies of `manifest.csv`, in `/srv/drop` and `/srv/backup`. Ask `[[ ]]` with `-nt`: which folder holds the newer one?

`a -nt b` is true when a was changed more recently than b. Backup scripts use it to copy only what changed, and `make` works the same way. A file that does not exist counts as older than any file that does.

- Test the drop copy against the backup copy with `-nt` and print something either way.
- `[[ /srv/drop/manifest.csv -nt /srv/backup/manifest.csv ]] && echo drop || echo backup`

**Answer:** `/srv/drop`

## Patterns and regular expressions

### 8. Finish `scripts/zone.sh`: each host in `hosts.txt` is `internal` when it is in 10.20.x.x and `external` otherwise. Run it.

On the right of `==` in `[[ ]]`, a `*` matches any text, like in file names. `10.20.*` means "starts with 10.20 and a dot". Without the dot, 10.200.1.5 would count as internal, although it is another network.

```
sed -i '6d' scripts/zone.sh
sed -i '5c\  if [[ $host == 10.20.* ]]; then echo "internal $host"; else echo "external $host"; fi' scripts/zone.sh
./scripts/zone.sh
```

### 9. Write `scripts/isip.sh`. It prints `valid` for an IPv4 address with four parts from 0 to 255, and `invalid` for anything else. Prove it with `10.20.4.17`, `10.20.4.256` and `10.20.4`.

The regex checks the shape: four groups of 1 to 3 digits with dots between, anchored with `^` and `$`. It also lets 256 through, so the values of the groups in `BASH_REMATCH` are checked with `(( ))` afterwards.

```
printf '%s\n' '#!/bin/bash' "re='^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\$'" 'if [[ $1 =~ $re ]] && (( BASH_REMATCH[1] <= 255 && BASH_REMATCH[2] <= 255 && BASH_REMATCH[3] <= 255 && BASH_REMATCH[4] <= 255 )); then' '  echo valid' 'else' '  echo invalid' 'fi' > scripts/isip.sh
bash scripts/isip.sh 10.20.4.17
bash scripts/isip.sh 10.20.4.256
bash scripts/isip.sh 10.20.4
```

### 10. Take the first DENY line of `/var/log/harbour/gate.log` and print its date and time as `02/Dec/2026 05:52`, cut out with `=~` and `BASH_REMATCH`

A regex with groups is a precise knife for log lines. Here `\[` is the bracket, `([^:]+)` takes everything up to the first colon, which is the date, and `([0-9]{2}:[0-9]{2})` takes hours and minutes. The groups land in `BASH_REMATCH[1]` and `[2]`.

```
line=$(grep -m1 DENY /var/log/harbour/gate.log)
re='\[([^:]+):([0-9]{2}:[0-9]{2})'
[[ $line =~ $re ]] && echo "${BASH_REMATCH[1]} ${BASH_REMATCH[2]}"
```

## Chains and case

### 11. The manifest exists. What does `[[ -f /srv/drop/manifest.csv ]] && grep -q MSKU /srv/drop/manifest.csv && echo "MSKU on board" || echo "no manifest"` print?

`||` reacts to the last command before it. Here that is `grep -q`, not the file test. The file exists, but it contains no MSKU, so `grep` fails, and the "else" part runs with a message that is simply wrong.

- Read the manifest first: which containers are in it?
- The first test is true. Then `grep -q MSKU` runs. Does it find anything?

**Answer:** `no manifest`

### 12. Write `scripts/sort-inbox.sh` with a `case`. For a name it prints `NAME: manifest` for .csv, `NAME: log` for .log or .txt, `NAME: archive` for .tar.gz or .tgz, and `NAME: unknown` for the rest.

`case` takes one value and tries the patterns from the top. `*.tar.gz|*.tgz)` is one branch for two patterns, and `*)` at the end catches everything else. It reads better than a long `if`/`elif` chain and is the usual way to dispatch by file type or by option.

```
printf '#!/bin/bash\ncase $1 in\n  *.csv) echo "$1: manifest" ;;\n  *.log|*.txt) echo "$1: log" ;;\n  *.tar.gz|*.tgz) echo "$1: archive" ;;\n  *) echo "$1: unknown" ;;\nesac\n' > scripts/sort-inbox.sh
bash scripts/sort-inbox.sh manifest-0412.csv
bash scripts/sort-inbox.sh crane.log
bash scripts/sort-inbox.sh photos.tar.gz
bash scripts/sort-inbox.sh old.tgz
bash scripts/sort-inbox.sh berth.jpg
```

### 13. Write `scripts/confirm.sh`. It prints `deleting` when `$1` is y or yes in any case, like `YES` or `Y`, and `keeping` otherwise. Use `shopt -s nocasematch`.

`shopt -s nocasematch` makes `[[ == ]]` ignore case, so `YES`, `Yes` and `yes` all match `yes`. In a script it only changes that script, not your shell. Without it, `${1,,}` turns the answer to lower case before the test.

```
printf '#!/bin/bash\nshopt -s nocasematch\nif [[ $1 == y || $1 == yes ]]; then\n  echo deleting\nelse\n  echo keeping\nfi\n' > scripts/confirm.sh
bash scripts/confirm.sh YES
bash scripts/confirm.sh no
```
