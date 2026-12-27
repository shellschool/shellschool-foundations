# What is it?
## kinds > Look first
Names lie, bytes do not. `file` looks at the content and tells you what it is. Do this first with everything you receive, so that you do not waste time on a tool that cannot read the file.
? You are in the folder `~/inbox`. The command is called like the thing that it examines.
? `file *` examines everything in this folder. Look for the one that does not contain the word text.
? `file *` says "gzip compressed data" for **camera.dat**.
~ ans alarm.txt: This is text, only in UTF-16. Look for the file that `file` does not call text.
~ ans visitors.csv: This is text in an old encoding. Look for the one that is compressed.
~ cmd /^ls/: `ls` shows names and sizes. `file *` shows what is inside.
## count > Look first
A size in lines tells you which tool fits. A few hundred lines you can read, a few million you can only query.
? One small command counts lines, words and bytes.
? `wc` with the option for lines, and the name of the file.
? `wc -l door.log` prints **404**.
~ cmd /^cat .*door/: Counting by eye takes too long. Try `wc -l door.log`.
## ends > Look first
The first and the last line show which time a log covers. If the end is missing, your search will find nothing there, and you would believe that nothing happened.
? Two commands: one shows the top, the other one the bottom.
? `head -n 3 door.log` and `tail -n 3 door.log`.
? `tail -n 1 door.log`. Copy the date and the time at the start of that line. The answer is **2026-11-18 08:59:32**.
~ cmd /^head/: That is the beginning. For the end, use `tail`.
## open > Packed files
Old logs are packed to save space. `zcat` prints the content, and a pipe hands it to `grep`. Nothing is unpacked on the disk, and the original stays untouched.
? `cat` for packed files is called `zcat`.
? Send its output to `grep`, and search for the word tamper.
? `zcat camera.dat | grep tamper` shows one line, at **00:58:12**.
~ cmd /^cat .*camera/: These are the packed bytes. Use `zcat` instead of `cat`.
~ cmd /^(gunzip|gzip -d) .*camera/: gzip wants the ending .gz. You do not need to unpack it: `zcat camera.dat | grep tamper`.
# Line ends and encodings
## crlf > Make the invisible visible
Windows ends each line with two characters, Linux with one. The extra one, a carriage return, sticks to the last word. You cannot see it with `cat`, but `cat -A` prints it as `^M`.
? You need an option of `cat` that shows all characters.
? It is a capital A.
? `cat -A gates.txt`. The `^M` in front of each `$` is the carriage return.
! cat -A gates.txt
~ cmd /^cat gates/: Looks fine, does it not? Add `-A` to see what hides at the end of each line.
~ cmd /^cat -E/: With `-E` you see the ends. `-A` also shows tabs and other hidden characters.
## unix > Line ends
Now remove the carriage returns, but do not touch the original. `dos2unix -n` reads one file and writes another one. `tr -d '\r'` does the same on a system without that tool.
? First `mkdir ~/clean`. Then convert the file into this folder.
? `dos2unix -n` needs two names: the old file and the new one.
? `mkdir -p ~/clean`, then `dos2unix -n gates.txt ~/clean/gates.txt`.
! mkdir -p ~/clean
! dos2unix -n gates.txt ~/clean/gates.txt
~ if !has(/home/learner/inbox/gates.txt, /\r/): You changed the original. That is fine here, but the task wants a copy too: `cp gates.txt ~/clean/`.
~ if has(/home/learner/clean/gates.txt, /\r/): The copy still has the carriage returns. Convert it: `dos2unix -n gates.txt ~/clean/gates.txt`.
~ cmd /dos2unix -n \S+$/: `-n` wants two names, the old file and the new one.
## utf16 > Bytes and characters
In UTF-16, each letter has two bytes, and for English text every second one is zero. grep searches for Z, O, N, E next to each other, and between them stand zeros. So convert first, search later.
? The tool is `iconv`. It wants to know from which encoding, and to which one.
? `-f` stands for from, `-t` for to. `file alarm.txt` tells you the first one.
? `iconv -f UTF-16 -t UTF-8 alarm.txt > ~/clean/alarm.txt`.
! iconv -f UTF-16 -t UTF-8 alarm.txt > ~/clean/alarm.txt
~ if !isdir(/home/learner/clean): The folder is missing. `mkdir ~/clean`.
~ if exists(/home/learner/clean/alarm.txt) && !has(/home/learner/clean/alarm.txt, /ZONE 7/): The words are still torn apart. Did you write `-f UTF-16`?
~ cmd /^iconv (?!.*>)/: That prints the result on the screen. Send it into a file with `> ~/clean/alarm.txt`.
## code > Bytes and characters
Now it is normal text, and grep works. Always search in the converted copy.
? Search in `~/clean/alarm.txt` for the word CODE.
? `grep CODE ~/clean/alarm.txt`
? The line ends in SILENCED BY CODE **0419**.
~ ans 419: Copy it exactly. The zero in front belongs to the code.
~ cmd /^grep .*(inbox\/| )alarm\.txt$/: Search in the converted copy: `grep CODE ~/clean/alarm.txt`.
## latin > Bytes and characters
A black question mark means: this byte is not valid UTF-8. `file` says ISO-8859, and the file comes from a Windows program, so Windows-1252 is a good guess. If the names look right afterwards, the guess was right.
? The same tool as before, only another name after `-f`.
? For files from Windows: `WINDOWS-1252`.
? `iconv -f WINDOWS-1252 -t UTF-8 visitors.csv > ~/clean/visitors.csv`.
! iconv -f WINDOWS-1252 -t UTF-8 visitors.csv > ~/clean/visitors.csv
! cat ~/clean/visitors.csv
~ if exists(/home/learner/clean/visitors.csv) && !has(/home/learner/clean/visitors.csv, /Renée/): Look at the names in your new file. They are not right yet. Try `-f WINDOWS-1252`.
~ cmd /iconv .*-t (WINDOWS-1252|LATIN1)/i: You mixed up from and to. `-f` is what the file is now, `-t` is what you want.
# What nobody sees
## bom > The byte order mark
Some Windows programs mark UTF-8 files with three invisible bytes at the start. For a program, the first column is then not called `id`. This is a classic reason for "column not found".
? `file staff.csv` already gives you a clue. Now look at the bytes themselves.
? `head -c 3` takes the first three bytes. Send them to `xxd`.
? `head -c 3 staff.csv | xxd` shows **ef bb bf**.
~ ans 69 64 2c: These are the letters id and a comma. Something stands before them.
~ cmd /^head -n/: `-n` counts lines. For bytes, use `-c 3`, and send them to `xxd`.
## nobom > The byte order mark
You know that exactly three bytes are too many. `tail -c +4` prints everything from byte 4 on. `sed` and `dos2unix` can do it too.
? Skip the first three bytes and write the rest to a new file.
? `tail -c +4` starts at byte number 4.
? `tail -c +4 staff.csv > ~/clean/staff.csv`. Then test it: `grep '^id' ~/clean/staff.csv`.
! tail -c +4 staff.csv > ~/clean/staff.csv
~ if has(/home/learner/clean/staff.csv, /^\ufeff/): The three bytes are still there. A plain copy keeps them.
~ if has(/home/learner/clean/staff.csv, /^(d|,|login)/): You cut off too much. Start at byte 4: `tail -c +4`.
~ if has(/home/learner/clean/staff.csv, /^101/): Now the whole header is gone. Remove only three bytes, not a line.
## twin > Letters that lie
Unicode has letters that look the same but are different characters. Whoever creates an account `mary` with a foreign a can hide behind the real Mary. A search for everything outside ASCII brings it to light.
? Search the staff list for characters that are not ASCII. The lesson has the pattern.
? `grep -nP '[^\x00-\x7F]' staff.csv`. Line 1 may also appear, because of the BOM.
? `grep -nP '[^\x00-\x7F]' ~/clean/staff.csv` shows the account with the id **108**.
~ ans 101: That is the real Mary. The other one has the strange letter.
~ ans 9: That is the number of the line. The id stands behind it.
~ cmd /^grep (-\w+ )*mary/: This finds only the real one, because you typed a normal a. Search for characters that are **not** ASCII.
## space > Make the invisible visible
For a computer, `harbour-guest` and `harbour-guest` plus a space are two different texts. Such spaces come from copying and from sloppy exports, and they spoil every count.
? Look at the ends of the lines, as you did with gates.txt.
? `cat -A devices.txt`. What stands between the last letter and the `$`?
? There is a **space** before some of the `$` signs.
~ ans tab: A tab would show as `^I`. Look again with `cat -A`.
~ ans $: The `$` only marks the end of the line. What stands in front of it?
## sep > Make the invisible visible
Before you cut columns, you must know what stands between them. Several spaces and a tab look the same on the screen, but not for `cut` or a spreadsheet.
? The same option of `cat` shows it.
? `cat -A tracking.txt` shows `^I` between the columns.
? `^I` is a **tab**.
~ ans space: A space would show as a space. Look with `cat -A tracking.txt`.
~ ans comma: There is no comma in this file. Look with `cat -A tracking.txt`.
