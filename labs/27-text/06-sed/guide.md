# Replace
## show > A stream
sed reads the file, changes the text on the way, and prints it. The file stays as it is. That is your safety net: look first, change later. The first match in each line is enough here.
? `s` for substitute, then the old text and the new text, separated by slashes.
? Put the command in single quotes, and the name of the file behind it.
? `sed 's/3000/3100/' booking.conf`
! sed 's/3000/3100/' booking.conf
~ cmd /^sed -i/: That already changes the file. Here, look at the result first, without `-i`.
~ cmd /^sed s\/3000\/3100 /: The last slash is missing: `s/old/new/`.
## keep > Change the file
Now it is right, so change the file. With an ending directly behind `-i`, sed keeps the old version. On a server, this copy has saved many evenings.
? `-i` changes the file. Which ending should the copy have?
? The ending stands directly behind `-i`, without a space.
? `sed -i.bak 's/3000/3100/' booking.conf`. Then compare: `diff booking.conf.bak booking.conf`.
! sed -i.bak 's/3000/3100/' booking.conf
~ if has(/home/learner/booking.conf, /port = 3100/) && gone(/home/learner/booking.conf.bak): The change is right, but there is no copy. Change it back with `sed -i 's/3100/3000/' booking.conf`, and use `-i.bak`.
~ if has(/home/learner/booking.conf.bak, /port = 3100/): The copy has the new port too, because you ran it twice. Bring the old one back: `sed -i 's/3100/3000/' booking.conf`, then once more with `-i.bak`.
~ cmd /^sed -i \.bak/: No space between `-i` and `.bak`.
~ cmd /^sed .*booking\.conf ?> ?booking\.conf/: The shell empties the file before sed reads it. Bring it back from the desktop with Reset, or write it again.
## slash > A stream
Two things meet here. A backslash has a special meaning, so you have to write it twice. And there are several in each line, so you need `g` to replace all of them, not only the first.
? The old text is `\\`. If you use slashes as separators, the new slash also needs a backslash: `\/`.
? With another separator, it is easier to read: `s|\\|/|g`.
? `sed 's|\\|/|g' shares.txt > ~/shares-unix.txt`
! sed 's|\\|/|g' shares.txt > ~/shares-unix.txt
~ if has(/home/learner/shares-unix.txt, /files01\/public\\/): Only the first one in each line has changed. Add `g` at the end.
~ cmd /^sed 's.\\.\/.g?' shares/: One backslash takes away the power of the next character. Write two.
## path > A stream
Paths are full of slashes. With `|` or `#` as separator, the command stays readable, and you do not lose count of the backslashes. The old path appears in three lines.
? The character behind `s` becomes the separator.
? `s|/srv/old/www|/srv/www|g`
? `sed -i 's|/srv/old/www|/srv/www|g' site.conf`
! sed -i 's|/srv/old/www|/srv/www|g' site.conf
~ cmd /^sed (?!.*-i).*srv\/old/: Right, but only on the screen. Add `-i`.
~ cmd /^sed (-i\S* )?'s\/\/srv/: sed takes the second slash as the end of the pattern. Use another separator: `s|old|new|`.
# Only certain lines
## debug > Reuse what you found
Debug messages can show more than they should, so this has to be off in production. `&` stands for everything that the pattern has matched. So you do not have to repeat the text.
? Find `debug` at the start of the line. The new text is a `#` and then the same again.
? The same again is `&`.
? `sed -i 's/^debug/#&/' booking.conf`
! sed -i 's/^debug/#&/' booking.conf
~ if !has(/home/learner/booking.conf, /debug/): The line is gone. It should stay, with a `#` in front. Copy it back from `booking.conf.bak`.
~ cmd /s\/\^?debug\/#\//: Now only the `#` is left of the word. Use `#&` as the new text.
## section > Which lines
There are three ports in this file. A range limits the change to one section: from the line `[database]` to the line `[mail]`. Square brackets are special in patterns, so they need a backslash.
? A range is written `/start/,/end/`, directly before the `s`.
? The start is `/^\[database\]/` and the end is `/^\[mail\]/`.
? `sed -i '/^\[database\]/,/^\[mail\]/s/^port = .*/port = 5433/' booking.conf`
! sed -i '/^\[database\]/,/^\[mail\]/s/^port = .*/port = 5433/' booking.conf
~ if has(/home/learner/booking.conf, /\[server\][^[]*port = 5433/): All ports have changed. Bring back the others: 3100 for the server and 25 for mail. Then limit the command to the range.
~ if has(/home/learner/booking.conf, /\[mail\][^[]*port = 5433/): The port for mail has changed as well. Set it back to 25, and use the range from `[database]` to `[mail]`.
~ cmd /\/\[database\]\//: Without a backslash, `[database]` is one letter out of this list. Write `\[database\]`.
## append > Delete, print, add
`a` appends a line behind each line that matches. This is how scripts add a setting to the right section without anybody opening the file. `i` would put it before.
? Which line should it follow? Use it as the address, and then the command `a`.
? `/^\[server\]/a max_upload = 20M`
? `sed -i '/^\[server\]/a max_upload = 20M' booking.conf`
! sed -i '/^\[server\]/a max_upload = 20M' booking.conf
~ if has(/home/learner/booking.conf, /max_upload = 20M\n\[server\]/): That is one line too high. `i` inserts before, `a` appends after.
~ if has(/home/learner/booking.conf, /max_upload = 20M[\s\S]*max_upload = 20M/): The line is there more than once. Delete them with `sed -i '/max_upload/d' booking.conf`, and add it again once.
## clean > Delete, print, add
Without comments and empty lines, you see what really counts. `d` deletes every line that matches. Two commands can stand in one line, separated by `;`.
? One command for lines that begin with `#`, one for empty lines.
? `/^#/d` and `/^$/d`
? `sed '/^#/d;/^$/d' booking.conf > ~/clean.conf`
! sed '/^#/d;/^$/d' booking.conf > ~/clean.conf
~ if exists(/home/learner/clean.conf) && has(/home/learner/clean.conf, /^#/m): There is still a comment in it. Add `/^#/d`.
~ if exists(/home/learner/clean.conf) && has(/home/learner/clean.conf, /\n\n/): There are still empty lines. Add `/^$/d`.
~ cmd /^sed -i .*\/d/: That deletes the comments in the original. Write to a new file instead.
# Rearrange
## names > Reuse what you found
Two groups remember the two parts of the name. In the new text, you call them by number, in any order and with anything between them. `-E` saves you the backslashes before the brackets.
? One group for the first name, a space, and one group for the last name.
? `(.+) (.+)` is the pattern. The new text is `\2, \1`.
? `sed -E 's/(.+) (.+)/\2, \1/' staff.txt > ~/staff-list.txt`
! sed -E 's/(.+) (.+)/\2, \1/' staff.txt > ~/staff-list.txt
~ cmd /^sed (?!.*-\w*[Er]).*\(\.\+\)/: Without `-E`, the brackets are normal characters. Add `-E`.
~ if has(/home/learner/staff-list.txt, /^Bright Lily/): The comma is missing between the names.
## dates > Reuse what you found
If the year comes first, then the month, then the day, a plain sort puts the dates in order. Look at the first line too: `05/40` also has a slash and must not change. So describe the date exactly, and pin it to the start of the line.
? Three groups: two digits, two digits, four digits. Use `#` as the separator.
? `^([0-9]{2})/([0-9]{2})/([0-9]{4})` finds the date. In which order do you want the groups?
? `sed -E 's#^([0-9]{2})/([0-9]{2})/([0-9]{4})#\3-\2-\1#' visits.txt > ~/visits-iso.txt`
! sed -E 's#^([0-9]{2})/([0-9]{2})/([0-9]{4})#\3-\2-\1#' visits.txt > ~/visits-iso.txt
~ if has(/home/learner/visits-iso.txt, /05-40/): The tide 05/40 has changed too. Do not replace every slash. Describe the date with three groups.
~ if has(/home/learner/visits-iso.txt, /2026-16-11/): Day and month are the wrong way round. The order is year, month, day: `\3-\2-\1`.
## range > Delete, print, add
For a report, you want only the lines of the incident. `-n` switches off the normal output, and `p` prints the range. The first and the last line belong to it.
? A range has a start and an end, both written as patterns.
? `sed -n '/06:10:02/,/06:25:31/p' booking.log`
? `sed -n '/06:10:02/,/06:25:31/p' booking.log > ~/crash.log`
! sed -n '/06:10:02/,/06:25:31/p' booking.log > ~/crash.log
~ cmd /^sed '\/06:10:02.*p'/: Without `-n`, sed prints every line, and these lines twice.
~ if exists(/home/learner/crash.log) && !lines(/home/learner/crash.log, 71): The file should have 71 lines, from the first 06:10:02 to 06:25:31.
## count > Join lines
One event, one line: only then can you count and sort. The recipe in the lesson adds the next line, looks whether it belongs to the one before, and glues them together. Try to follow what each part does.
? Take the recipe from the lesson, and send the result to `wc -l`.
? `sed -e ':a' -e '$!N;s/\n    at / < at /;ta' -e 'P;D' booking.log | grep FATAL` shows the joined line.
? The same with `| wc -l` instead of grep prints **591**.
~ ans 594: These are all lines, as they stand in the file. Join the lines of the stack trace first.
~ cmd /^sed '\/\^    at/: You could delete these lines, but then the information is gone. Join them.
