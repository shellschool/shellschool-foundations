# True, false and if
## truth > Exit codes as truth
`(( ))` does a sum and turns the result into an exit code: a result that is not 0 gives exit code 0 (true), and a result of 0 gives exit code 1 (false). That is why `(( count ))` reads as "if count is not zero".
? Run the sum, then read `$?` straight away.
? 3 - 3 is 0, and for `(( ))` a result of 0 is false. False is not 0 in `$?`.
? `(( 3 - 3 )); echo $?` prints **1**.
~ ans 0: 0 is the result of the sum. The exit code is the opposite: run `(( 3 - 3 )); echo $?`.
~ ans 2: 2 means a syntax error. Type it exactly: `(( 3 - 3 ))`, then `echo $?`.
## load > if, elif and else
`elif` adds a second test that only runs when the first one was false, and `else` catches everything left. The order matters: test for over 30 before over 10, or every heavy load would also count as normal.
? Create `scripts/load.sh` with an `if`, one `elif` and an `else`. The load is `$1`.
? `if (( $1 > 30 )); then echo heavy; elif (( $1 > 10 )); then echo normal; else echo light; fi`
? Write `#!/bin/bash` and that `if` into `scripts/load.sh`, then run `bash scripts/load.sh 35`, `bash scripts/load.sh 12` and `bash scripts/load.sh 4`.
! printf '#!/bin/bash\nif (( $1 > 30 )); then\n  echo heavy\nelif (( $1 > 10 )); then\n  echo normal\nelse\n  echo light\nfi\n' > scripts/load.sh
! bash scripts/load.sh 35
! bash scripts/load.sh 12
! bash scripts/load.sh 4
~ if printed(/^normal\s*$/) && has(/home/learner/scripts/load.sh, /10[\s\S]*30/): If 35 says normal, the test for 10 comes first and wins. Put the test for over 30 at the top.
~ cmd /^\.?\/?scripts\/load\.sh/: If it says Permission denied, run it with `bash scripts/load.sh 35` or `chmod +x` it.
~ if has(/home/learner/scripts/load.sh, /\[ \$1 > /): Inside `[ ]`, `>` is a redirection that creates a file. Use `-gt`, or `(( $1 > 30 ))`.
# Single or double brackets
## empty > test, [ ] and [[ ]]
`[` is a command, so `$target` without quotes goes through word splitting. When the variable is empty it vanishes completely, and `[` sees only `= ""`. It expects something before the `=`, and says so.
? Run the script and read the line that starts with the script name.
? The message has the form `[: =: ...`. Copy what comes after the last colon.
? It ends with **unary operator expected**.
! ./scripts/check-target.sh
~ ans BACKUP_TARGET is not set: That is what it should say. Look at the error just before it does something else.
~ ans Backing up to: That is the line after the error. The task asks for the error from `[`.
## emptyfix > test, [ ] and [[ ]]
After the error, `[` returned 2, which counts as false, so the script went on and tried to back up to an empty path. `[[ -z $target ]]` says exactly what is meant and has no problem with an empty value. Quotes, `[ -z "$target" ]`, would also work.
? Change only the test on line 4. Keep the rest of the script.
? Replace `[ $target = "" ]` with `[[ -z $target ]]`.
? Line 4 becomes `if [[ -z $target ]]; then`. Run `scripts/check-target.sh`, then `BACKUP_TARGET=/srv/backup scripts/check-target.sh`.
! sed -i 's/\[ \$target = "" \]/[[ -z $target ]]/' scripts/check-target.sh
! ./scripts/check-target.sh
! BACKUP_TARGET=/srv/backup ./scripts/check-target.sh
~ if has(/home/learner/scripts/check-target.sh, /\[ \$target/): Line 4 still starts with `[ $target`. Use `[[ -z $target ]]` or quote it: `[ -z "$target" ]`.
~ if !has(/home/learner/scripts/check-target.sh, /\[ \$target/): The test is fixed. Run it once without and once with `BACKUP_TARGET=/srv/backup` in front.
## order > String tests
Inside `[[ ]]`, `<` and `>` compare text in sort order, one character at a time. The first characters are 1 and 9, and 1 sorts first, so "10" is less than "9". For numbers use `-lt` or `(( ))`.
? Run it. Then try `(( 10 < 9 )) && echo yes || echo no` for comparison.
? `[[ ]]` compares the two values as text, like `sort` without `-n`.
? It prints **yes**, because "1" sorts before "9".
~ ans no: That is the answer for numbers. Run it: `[[ ]]` with `<` compares text.
# Files
## ready > File tests
Each file test asks one question. Put them in order from general to specific: a missing file is also empty and unreadable, so `-e` goes first. `-s` needs no read permission, but `-r` does, and it is about you, not about root.
? Use `if`, two `elif` and an `else`. Each test gets a `!` in front: "not exists", "not bigger than 0", "not readable".
? `[[ ! -e $1 ]]`, then `[[ ! -s $1 ]]`, then `[[ ! -r $1 ]]`.
? `if [[ ! -e $1 ]]; then echo missing; elif [[ ! -s $1 ]]; then echo empty; elif [[ ! -r $1 ]]; then echo "not readable"; else echo ready; fi`. Run it for `/srv/drop/nope`, `upload.csv`, `customs.csv` and `manifest.csv`.
! printf '#!/bin/bash\nif [[ ! -e $1 ]]; then\n  echo missing\nelif [[ ! -s $1 ]]; then\n  echo empty\nelif [[ ! -r $1 ]]; then\n  echo "not readable"\nelse\n  echo ready\nfi\n' > scripts/ready.sh
! bash scripts/ready.sh /srv/drop/nope
! bash scripts/ready.sh /srv/drop/upload.csv
! bash scripts/ready.sh /srv/drop/customs.csv
! bash scripts/ready.sh /srv/drop/manifest.csv
~ cmd /^sudo\b.*ready\.sh/: As root everything is readable. Run it as yourself.
~ cmd /ready\.sh\s+(upload|customs|manifest)\.csv/: Give the full path: `/srv/drop/upload.csv`.
~ if printed(/^empty\s*$/) && !printed(/^not readable\s*$/): Check the order: a file that you cannot read should say not readable, and it is not empty.
## newer > File tests
`a -nt b` is true when a was changed more recently than b. Backup scripts use it to copy only what changed, and `make` works the same way. A file that does not exist counts as older than any file that does.
? Test the drop copy against the backup copy with `-nt` and print something either way.
? `[[ /srv/drop/manifest.csv -nt /srv/backup/manifest.csv ]] && echo drop || echo backup`
? It prints drop: the newer one is in **/srv/drop**.
~ ans /srv/backup: Run the test: `[[ /srv/drop/manifest.csv -nt /srv/backup/manifest.csv ]] && echo drop || echo backup`.
~ ans backup: Run the test once more, the drop copy on the left.
# Patterns and regular expressions
## zone > Patterns
On the right of `==` in `[[ ]]`, a `*` matches any text, like in file names. `10.20.*` means "starts with 10.20 and a dot". Without the dot, 10.200.1.5 would count as internal, although it is another network.
? Inside the loop, replace the TODO and the `echo "unknown $host"` with an `if` that tests `$host`.
? `if [[ $host == 10.20.* ]]; then echo "internal $host"; else echo "external $host"; fi`
? Replace lines 5 and 6 of `scripts/zone.sh` with `if [[ $host == 10.20.* ]]; then echo "internal $host"; else echo "external $host"; fi`, then run `scripts/zone.sh`.
! sed -i '6d' scripts/zone.sh
! sed -i '5c\  if [[ $host == 10.20.* ]]; then echo "internal $host"; else echo "external $host"; fi' scripts/zone.sh
! ./scripts/zone.sh
~ if printed(/internal 10\.200\./): 10.200.1.5 is not in 10.20.x.x. Put a dot after the 20: `10.20.*`.
~ if printed(/^unknown /m): The old `echo "unknown $host"` still runs. Replace it with your `if`.
~ if has(/home/learner/scripts/zone.sh, /== "10\.20\.\*"/): With quotes the `*` is plain text. Leave the pattern unquoted: `== 10.20.*`.
## isip > Regular expressions
The regex checks the shape: four groups of 1 to 3 digits with dots between, anchored with `^` and `$`. It also lets 256 through, so the values of the groups in `BASH_REMATCH` are checked with `(( ))` afterwards.
? Keep the regex in a variable `re`, with a group around each number, and test `[[ $1 =~ $re ]]`. Then check each group.
? `re='^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$'`, then `(( BASH_REMATCH[1] <= 255 && ... ))` for all four.
? Lines: `re='^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$'` and `if [[ $1 =~ $re ]] && (( BASH_REMATCH[1] <= 255 && BASH_REMATCH[2] <= 255 && BASH_REMATCH[3] <= 255 && BASH_REMATCH[4] <= 255 )); then echo valid; else echo invalid; fi`.
! printf '%s\n' '#!/bin/bash' "re='^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\$'" 'if [[ $1 =~ $re ]] && (( BASH_REMATCH[1] <= 255 && BASH_REMATCH[2] <= 255 && BASH_REMATCH[3] <= 255 && BASH_REMATCH[4] <= 255 )); then' '  echo valid' 'else' '  echo invalid' 'fi' > scripts/isip.sh
! bash scripts/isip.sh 10.20.4.17
! bash scripts/isip.sh 10.20.4.256
! bash scripts/isip.sh 10.20.4
~ if has(/home/learner/scripts/isip.sh, /=~\s*["']/): A quoted regex is matched as plain text. Put it in a variable and write `=~ $re` without quotes.
~ if printed(/^valid\s*$/) && has(/home/learner/scripts/isip.sh, /=~/) && !has(/home/learner/scripts/isip.sh, /255/): The shape is right, but 256 is too big for one part. Check each `BASH_REMATCH` group with `(( ... <= 255 ))`.
~ if has(/home/learner/scripts/isip.sh, /\{1,3\}\.\(/): An unescaped `.` matches any character. Write `\.` for a real dot.
## deny > Regular expressions
A regex with groups is a precise knife for log lines. Here `\[` is the bracket, `([^:]+)` takes everything up to the first colon, which is the date, and `([0-9]{2}:[0-9]{2})` takes hours and minutes. The groups land in `BASH_REMATCH[1]` and `[2]`.
? First store the line: `line=$(grep -m1 DENY /var/log/harbour/gate.log)`. Then match it.
? `re='\[([^:]+):([0-9]{2}:[0-9]{2})'`, then `[[ $line =~ $re ]]`.
? `[[ $line =~ $re ]] && echo "${BASH_REMATCH[1]} ${BASH_REMATCH[2]}"` prints 02/Dec/2026 05:52.
! line=$(grep -m1 DENY /var/log/harbour/gate.log)
! re='\[([^:]+):([0-9]{2}:[0-9]{2})'
! [[ $line =~ $re ]] && echo "${BASH_REMATCH[1]} ${BASH_REMATCH[2]}"
~ cmd /BASH_REMATCH\[0\]/: Element 0 is the whole match. The groups start at 1.
~ cmd /^grep\b(?!.*-m)/: Two lines have DENY. `grep -m1` stops after the first.
~ if printed(/06:31/): That is the second DENY. Take the first one with `grep -m1 DENY`.
# Chains and case
## chain > && and ||
`||` reacts to the last command before it. Here that is `grep -q`, not the file test. The file exists, but it contains no MSKU, so `grep` fails, and the "else" part runs with a message that is simply wrong.
? Read the manifest first: which containers are in it?
? The first test is true. Then `grep -q MSKU` runs. Does it find anything?
? There is no MSKU in it, so `grep` fails and `||` prints **no manifest**.
~ ans MSKU on board: Look inside `/srv/drop/manifest.csv`. There is no MSKU container.
~ ans nothing: Something is always printed. Run the whole line.
## dispatch > case
`case` takes one value and tries the patterns from the top. `*.tar.gz|*.tgz)` is one branch for two patterns, and `*)` at the end catches everything else. It reads better than a long `if`/`elif` chain and is the usual way to dispatch by file type or by option.
? Start with `case $1 in`, write one branch per type, and end with `esac`.
? Branches: `*.csv) echo "$1: manifest" ;;`, `*.log|*.txt) echo "$1: log" ;;`, `*.tar.gz|*.tgz) echo "$1: archive" ;;`, `*) echo "$1: unknown" ;;`.
? Put those branches between `case $1 in` and `esac` in `scripts/sort-inbox.sh`, then run it for `manifest-0412.csv`, `crane.log`, `photos.tar.gz`, `old.tgz` and `berth.jpg`.
! printf '#!/bin/bash\ncase $1 in\n  *.csv) echo "$1: manifest" ;;\n  *.log|*.txt) echo "$1: log" ;;\n  *.tar.gz|*.tgz) echo "$1: archive" ;;\n  *) echo "$1: unknown" ;;\nesac\n' > scripts/sort-inbox.sh
! bash scripts/sort-inbox.sh manifest-0412.csv
! bash scripts/sort-inbox.sh crane.log
! bash scripts/sort-inbox.sh photos.tar.gz
! bash scripts/sort-inbox.sh old.tgz
! bash scripts/sort-inbox.sh berth.jpg
~ if printed(/\.jpg: (manifest|log|archive)/): A jpg should fall through to `*)`. Check that `*)` comes last.
~ if printed(/\.tgz: unknown/): The archive branch needs both patterns: `*.tar.gz|*.tgz)`.
~ if has(/home/learner/scripts/sort-inbox.sh, /\bcase\b/) && !has(/home/learner/scripts/sort-inbox.sh, /\besac\b/): A `case` ends with `esac`.
## nocase > nocasematch
`shopt -s nocasematch` makes `[[ == ]]` ignore case, so `YES`, `Yes` and `yes` all match `yes`. In a script it only changes that script, not your shell. Without it, `${1,,}` turns the answer to lower case before the test.
? Turn the option on at the top of the script, then test `$1` against y and yes.
? `shopt -s nocasematch`, then `if [[ $1 == y || $1 == yes ]]; then echo deleting; else echo keeping; fi`.
? Write both lines under `#!/bin/bash` into `scripts/confirm.sh`, then run `bash scripts/confirm.sh YES` and `bash scripts/confirm.sh no`.
! printf '#!/bin/bash\nshopt -s nocasematch\nif [[ $1 == y || $1 == yes ]]; then\n  echo deleting\nelse\n  echo keeping\nfi\n' > scripts/confirm.sh
! bash scripts/confirm.sh YES
! bash scripts/confirm.sh no
~ if printed(/^keeping\s*$/) && !has(/home/learner/scripts/confirm.sh, /nocasematch/): Without the option, YES is not yes. Add `shopt -s nocasematch` before the test.
~ if has(/home/learner/scripts/confirm.sh, /set -o nocasematch|shopt -s nocase\b/): The option is set with `shopt -s nocasematch`, with the whole name.
