# The right lines
## any > What to match
Programs do not agree on how to write "error". This log has ERROR, Error and errors. If you search for only one of them, you miss the others and draw the wrong conclusion.
? One option counts, another one ignores upper and lower case.
? `-c` and `-i`. You can write them together.
? `grep -ci error app01/booking.log` prints **54**.
~ cmd /^grep -c ('|")?error/: That finds only small letters. Add `-i`.
~ cmd /^grep -i(?!.*-\w*c)(?!.*wc)/: Now count them, with `-ci`.
## conf > What to match
Half of a configuration is comments, and some old settings are only switched off, not deleted. `-v` turns the search around: you see what counts and nothing else.
? You want all lines that do **not** begin with `#` or `;` and are not empty.
? `-v` turns it around. `^[#;]` is a comment, `^$` an empty line. Join them with `|`.
? `grep -vE '^[#;]|^$' app01/booking.ini` shows port = **3000**.
~ ans 8080: This line begins with `;`. It is a comment and does not count.
~ cmd /^cat .*booking\.ini/: Two ports! One of them is only a comment. Leave the comments out with `-v`.
## berth > What to match
"berth 4" is also the beginning of "berth 41". `-w` demands that the match stands alone, with no letter or digit next to it. This is a common mistake with short numbers and with addresses.
? There is an option for whole words.
? It is `-w`. Put the text in quotes, because it contains a space.
? `grep -cw 'berth 4' app01/booking.log` prints **30**.
~ cmd /^grep -c ('|")berth 4('|") /: This also counts berth 40 to 48. Add `-w`.
~ cmd /^grep .*berth 4 /: Without quotes, `4` is taken as the name of a file. Write `'berth 4'`.
# What happened at 06:10?
## line > What to print
Programs write FATAL when they give up. A line number helps you to find the place again, in an editor or in a report.
? One option adds the number of the line.
? `-n`, for number.
? `grep -n FATAL app01/booking.log` begins with **526**.
~ cmd /^grep -c FATAL/: `-c` tells you how many. `-n` tells you where.
## before > Around the match
The cause stands before the crash. With `-B 3` you see three more lines. Read them as a story: what changed, what was the first problem, what came next?
? B stands for before.
? `grep -B 3 FATAL app01/booking.log`. The first line of the result tells who changed what.
? Somebody changed **pool_size** from 40 to 4. The service had only four connections to the database left.
~ cmd /^grep -A/: `-A` shows what comes after. For the cause, look before: `-B 3`.
~ ans ops: That is who changed it. The question asks for the setting.
## after > Around the match
Below the message stands a stack trace: the functions that were active, the innermost first. For a developer, the first line is worth more than the whole rest of the log.
? A stands for after.
? `grep -A 3 FATAL app01/booking.log`. Look at the first line that begins with at.
? The first line says /srv/booking/lib/**pool.js**, line 118.
~ ans server.js: That is where it all began, the last line of the trace. The program stopped in the first one.
~ ans berth.js: This function called the one that failed. Look one line higher.
## literal > What to match
As a pattern, `price[eur]` means: price, and then **one** of the letters e, u or r. So it finds nothing here. `-F` switches all special meanings off.
? Try it without an option first. Nothing? Then tell grep that this is not a pattern.
? `-F` stands for fixed string. Quotes are needed for the shell.
? `grep -cF 'price[eur]' app01/booking.log` prints **22**.
~ cmd /^grep -c ('|")?price\[eur\]/: As a pattern, `[eur]` is one letter. Add `-F`.
~ cmd /^grep .*price('|")? /: This also counts the other currencies.
# The stranger
## files > Many files
You have one address, and you do not know which systems it has touched. A search through the whole folder answers that in a second. `-l` shows only names, so that you are not flooded with lines.
? One option goes into all folders, another one prints only the names.
? `grep -rl 198.51.100.201 .` The dot at the end means: this folder.
? `grep -rl 198.51.100.201 .` lists **4** files.
~ cmd /^grep -r (?!.*-l)/: That prints every line. Add `-l` to see only the names.
~ cmd /^grep -l .*(?<! \.)$/: Without `-r`, grep does not go into folders.
~ ans 3: One of them is not a text file, but the address is in there too.
## secret > Many files
Passwords in configuration files are among the first things that an intruder searches for, with exactly this command. So search first. `--include` limits the search to certain names.
? `--include='*.ini'` with `-r`.
? `grep -r --include='*.ini' password .` shows two lines. One of them is a comment.
? The active one is **Crane-Lantern-58**. It belongs into a vault, not into a file.
~ ans changeme: This line begins with `#`. It is not active.
~ cmd /^grep -r password/: That works too, but it also finds the note in README.txt. Limit it with `--include='*.ini'`.
## iocs > A list of indicators
Such lists come from other companies, authorities or your own tools. `-f` reads all patterns from the file. `-o` prints only what was found, `-h` leaves out the file names, and then you can count.
? You need `-f` for the list, and `-F`, because addresses are full of dots.
? `grep -rhoFf ~/iocs.txt .` prints every hit. `sort | uniq -c` sums them up.
? `grep -rhoFf ~/iocs.txt . | sort | uniq -c` shows **2** of the six signs: the address, and the tool curl/8.10.1.
~ cmd /^grep -r?f/: Without `-F`, every dot matches any character. Write `-Ff`.
~ ans 3: The line "binary file matches" is only a message. Count the signs.
~ ans 6: That is how many are in the list. How many of them appear in the logs?
## old > Many files
Logs are packed after a day. If you search only the newest file, you see only the newest part of the story. `zgrep` unpacks in memory and then does the same as grep.
? grep for packed files has one letter more.
? `zgrep` knows all options of grep, also `-c`.
? `zgrep -c WARN app01/booking.log.1.gz` prints **28**.
~ cmd /^grep .*\.gz/: grep sees only the packed bytes. Use `zgrep`.
# Keep it, and automate it
## list > Many files
In an investigation, you save the raw lines about a suspect in one file. Others can check your work with it, and later you can cut it into columns.
? Search in one file and send the result to another one with `>`.
? `grep -F 198.51.100.201 web01/access.log`, and then `> ~/stranger.log`.
? `grep -F 198.51.100.201 web01/access.log > ~/stranger.log`
! grep -F 198.51.100.201 web01/access.log > ~/stranger.log
~ if has(/home/learner/stranger.log, /^web01/m): The file name stands in front of each line. Search in one file only, or add `-h`.
~ if has(/home/learner/stranger.log, /sshd/): These are lines from the gateway. The task wants only web01/access.log.
~ if has(/home/learner/stranger.log, /^\d+:/m): Without `-n`, please. The numbers do not belong to the log.
## script > grep as a question
Now nobody has to look any more. `-q` stays silent and only answers yes or no. In the next months, you will write many small checks like this one.
? The whole script stands in the lesson. Write it with `nano ~/check.sh` or in the Text Editor.
? Make it executable with `chmod +x ~/check.sh`. Then give it a file: `~/check.sh gw01/auth.log`.
? `if grep -qF '198.51.100.201' "$1"; then echo ALARM; else echo clean; fi` below the line `#!/bin/bash`. Then run it with both logs.
! printf '%s\n' '#!/bin/bash' 'if grep -qF "198.51.100.201" "$1"; then' '    echo ALARM' 'else' '    echo clean' 'fi' > ~/check.sh
! chmod +x ~/check.sh
! ~/check.sh gw01/auth.log
! ~/check.sh app01/booking.log
~ if exists(/home/learner/check.sh) && !has(/home/learner/check.sh, /-\w*q/): The script should not print the lines. Add `-q` to grep.
~ if has(/home/learner/check.sh, /-\w*q/) && !tried(/check\.sh /): Now run it: `~/check.sh gw01/auth.log`. If permission is denied, use `chmod +x ~/check.sh`.
~ if said(/check\.sh .*auth/, /^ALARM/) && !tried(/check\.sh .*booking/): The first one is right. Now test it with a log that is clean: `~/check.sh app01/booking.log`.
