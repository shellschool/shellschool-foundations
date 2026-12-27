# Find by property
## name > `find`
`find` walks through a folder and everything below it. Say where to look, then what to look for: `find /home -name notes.txt`. Folders you may not open cause errors, and `2>/dev/null` hides those.
? You know the name, but not the place. So search from the very top.
? `find`, then where to start, then `-name` and the name. Many folders are closed to you, so add `2>/dev/null` to hide those errors.
? `find / -name lost-manifest.txt 2>/dev/null` finds it in **/var/cache/depot/north/old**.
~ cmd /^find lost/: Say where to look first: `find / -name lost-manifest.txt`.
~ cmd /^find \. /: That searches only the folder you are in. Start from the top with `/`.
~ prog find
## conf > `find`
Patterns work here too, but put them in quotes: `'*.conf'`. Otherwise the shell replaces the star before `find` sees it. `| wc -l` counts the lines.
? Search in /etc for every name that ends in .conf, then count the lines.
? The pattern is `'*.conf'`, with quotes. Send the result to `wc -l`.
? `find /etc -name '*.conf' 2>/dev/null | wc -l` prints **3**.
~ cmd /^find .*-name \*/: Put quotes around the pattern, or the shell may change it first.
~ cmd /^ls \/etc\/\*\.conf/: That looks only at the first level. `find` also looks inside the folders below.
## size > `find`
`-size +10k` means larger than 10 KB, and `-size -10k` means smaller. This is how you find what is filling a disk.
? `find` can compare sizes. The plus sign means "more than".
? `-size +100k` means larger than 100 KB. Start in /var/log.
? `find /var/log -size +100k` shows /var/log/nginx/**access.log**.
~ ans auth.log: That one is about 85 KB, just under the limit.
## new > `find`
When something breaks, ask what changed. `-mtime -7` finds what changed in the last week. Add `-type f` to see only files.
? `find` can also compare dates. The option is `-mtime`, and it counts days.
? `-1` means less than one day ago. Add `-type f`, so you see only files.
? `find /etc -type f -mtime -1 2>/dev/null` shows /etc/cron.d/**night-job**. A new scheduled job that nobody mentioned is worth a question.
~ cmd /^find \/etc -mtime 1/: Without the minus it means exactly one day ago. Use `-mtime -1`.
~ ans cron.d: That is the folder. Which file in it is new?
## own > `find`
Every file has an owner. After somebody leaves, or an account is hacked, this shows you everything that account left behind.
? Every file has an owner, and `find` can search for it.
? The option is `-user`, followed by the name.
? `find /srv/share -user marcus` shows **draft-budget.txt**.
## exec > `find`
`find` can also act on what it finds. Always run it without the action first and read the list. Then add `-delete` at the end.
? First make a list of exactly the files you want to delete. Nothing more.
? `find scratch -name '*.tmp'` shows three files. If the list is right, add one word at the end.
? `find scratch -name '*.tmp' -delete`. keep.txt stays, because its name does not match.
! find scratch -name '*.tmp' -delete
~ cmd /^find scratch -name '?\*\.tmp'?$/: That is the right list. Now add `-delete` at the end.
~ cmd /^find scratch -delete/: Careful: that matches everything, also keep.txt. Always include the name.
~ cmd /^rm .*\*\.tmp/: That misses the one in the folder below. Let `find` do it.
## which > Other finders
When you type a name, the shell searches a list of folders and runs the first match. `which` tells you which one it picked. It is useful when two versions are installed.
? The question in one word: "which?"
? `which` and the name of the command. `type` and `whereis` work too.
? Type `which python3`. It answers /usr/bin/python3.
! which python3
# Search inside files
## g1 > `grep`
`grep` prints the lines that contain a word: `grep word file`. Add `-i` to ignore capitals and `-c` to get only the number.
? `grep` can count for you, and it can ignore capital letters.
? `-c` counts and `-i` ignores case. You can join them.
? `grep -ic error /var/log/syslog` prints **43**.
~ cmd /^grep error \/var\/log\/syslog/: Capitals matter by default, and this log says ERROR. Add `-i`.
~ prog grep
## g2 > `grep`
With `-r`, `grep` searches every file below a folder and prints the name in front of each match. Attackers run exactly this after getting in.
? Search inside all files of /etc for the word "password".
? `-r` goes through all folders, and `-i` also finds PASSWORD. Hide the errors with `2>/dev/null`.
? `grep -ri password /etc 2>/dev/null`. Most lines are settings, but in **/etc/harbour-sync/sync.conf** there is a real password.
~ cmd /^grep -\w*r\w* password \/etc/: The word is written in capitals. Add `-i`.
## g3 > Patterns
`-v` turns the search around, so it shows lines that do **not** match. `^` is the start of a line and `$` the end. With `-E` you can give two patterns, separated by `|`.
? You want everything except two kinds of lines. Which option turns a search around?
? It is `-v`. A comment starts with #, so the pattern is `^#`. An empty line has nothing between start and end: `^$`.
? `grep -vE '^#|^$' /etc/ssh/sshd_config`. Now you see only the settings that count.
! grep -vE '^#|^$' /etc/ssh/sshd_config
~ cmd /^cat .*sshd_config/: Now let `grep` remove the noise. Start with `grep -v '^#' /etc/ssh/sshd_config`.
## g4 > `grep`
One line seldom tells the whole story. `-A` shows lines after the match, `-B` before it, and `-C` on both sides.
? Search syslog for ERROR, and ask for some lines around each match.
? `-C` and a number shows that many lines before and after.
? `grep -C 2 ERROR /var/log/syslog`
! grep -C 2 ERROR /var/log/syslog
~ cmd /^grep -[abc] ?\d/: Those letters have to be capitals here.
## flag > `grep`
You know what the text looks like, but not where it is. All flags start with the same word, so search for that.
? The flag is inside a file, so search by content, not by name.
? Every flag starts with SHELLSCHOOL. Search all of /opt for it.
? `grep -r SHELLSCHOOL /opt` prints the file and the line. Copy from S to the closing bracket.
~ cmd /^find \/opt .*flag/i: `find` looks at names. The flag is inside a file, so use `grep -r`.
