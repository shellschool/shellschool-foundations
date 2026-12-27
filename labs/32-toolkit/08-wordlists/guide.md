# Clean the lists
## total > Dirt in lists
First count, so that you can see later what the cleaning has changed.
? `wc -l` counts lines.
? Send all three files through one pipe: `cat lists/*.txt | wc -l`. The star with `.txt` leaves out `SOURCES.md`.
? There are **119** lines.
! cat lists/*.txt | wc -l
~ cmd /^wc -l lists\/\*$/: With `*` alone, the file `SOURCES.md` is counted as well. Take `lists/*.txt`.
## crlf > Dirt in lists
Windows ends a line with two signs, `\r\n`, Linux with one. The extra one is invisible, but a tool would ask the server for `berth` plus this sign, and nothing would ever be found.
? `file` tells you which kind of text a file is.
? `file lists/*.txt`, and look for "CRLF".
? It is **harbour.txt**.
! file lists/*.txt
~ ans developers.txt: That one has empty lines, but normal line ends. Ask `file`.
## fix > Dirt in lists
One invisible sign at the end of each line has to go. After that, a word from this file looks the same to the computer as the same word from the other files.
? `sed -i` changes a file in place. The sign is written as `\r`, and `$` means the end of the line.
? `dos2unix` would do it too, if it were installed.
? `sed -i 's/\r$//' lists/harbour.txt`
! sed -i 's/\r$//' lists/harbour.txt
~ cmd /^sed 's.*harbour/: Without `-i`, sed only prints the result and leaves the file as it was.
~ cmd /tr -d .*harbour\.txt *> *lists\/harbour\.txt/: The shell empties the file before `tr` can read it. Use the reset button of the lab, and `sed -i`.
~ if has(/home/learner/words/lists/harbour.txt, /berthberths/): Now all words stand in one line. You have removed too much. Use the reset button of the lab.
## merge > Dirt in lists
Four small programs, joined by pipes, turn three dirty lists into one clean one. The more such lines you know, the fewer special tools you need.
? Read all three with `cat`. `grep -v` leaves lines out: `'^#'` are the comments, `'^$'` the empty lines.
? At the end, `sort -u` sorts them and keeps every line once.
? `cat lists/*.txt | grep -v '^#' | grep -v '^$' | sort -u > web.txt`
! cat lists/*.txt | grep -v '^#' | grep -v '^$' | sort -u > web.txt
~ if exists(/home/learner/words/web.txt) && has(/home/learner/words/web.txt, /#/): There are still comments in it. `grep -v '^#'` leaves them out.
~ if exists(/home/learner/words/web.txt) && has(/home/learner/words/web.txt, /^\n|\n\n/): There is still an empty line in it. `grep -v '^$'` leaves it out.
~ if exists(/home/learner/words/web.txt) && has(/home/learner/words/web.txt, /\r/): The invisible signs of harbour.txt are still in it. Do the step before once more, then this one.
~ cmd /uniq(?! -)/: `uniq` sees only double lines that stand next to each other. Sort first, or use `sort -u`.
# Lists that fit
## time > Size and time
A number that you should have in your head before you press Enter.
? 220,000 words divided by 20 requests in a second gives seconds.
? 11,000 seconds. An hour has 3,600.
? 11,000 / 3,600 = 3.05, so about **3** hours.
! echo $((220000 / 20 / 3600))
~ ans 11000: Those are seconds. How many hours?
~ ans 183: Those are minutes. How many hours?
## policy > Size and time
A rule of the client makes your list shorter: if every password needs 10 characters, you can throw away all the others.
? `awk` knows the length of a line: `length`.
? `awk 'length >= 10' FILE` prints the long ones. Each one once: `sort -u`.
? `awk 'length >= 10' passwords/seen-often.txt | sort -u > policy10.txt`
! awk 'length >= 10' passwords/seen-often.txt | sort -u > policy10.txt
~ cmd /length ?> ?10/: That leaves out the ones with exactly 10. "10 or more" is `>= 10`.
~ cmd /length ?>= ?10' passwords\/seen-often\.txt *>/: Double lines are still in it. Send it through `sort -u`.
~ cmd /passwords\/\*/: Only from `seen-often.txt`. The other file in this folder is a problem of its own.
## order > Size and time
Here the first line is worth more than the last. If three tries are allowed, you want the three most frequent ones, not three that begin with 1.
? `sort -u` would destroy the order. `awk` can remember which lines it has seen.
? The pattern is `'!seen[$0]++'`. Use single quotation marks, because the shell gives `!` and `$` a meaning.
? `awk '!seen[$0]++' passwords/seen-often.txt > top.txt`
! awk '!seen[$0]++' passwords/seen-often.txt > top.txt
~ cmd /sort -u.*top\.txt/: Look at the first line now. The order is gone, and with it the most valuable part.
~ cmd /uniq.*top\.txt/: `uniq` removes only double lines that stand next to each other. Try the `awk` line from the lesson.
# What you must not own
## leak > What you must not own
A list of passwords is a tool. A list of persons with their passwords is something else, no matter how you got it.
? Look at the first lines of both files in `passwords`.
? An e-mail address has an `@`. `grep -l '@' passwords/*` prints the names of the files.
? It is **export-2025.txt**.
! head -3 passwords/*
~ ans seen-often.txt: It contains only passwords, and nobody knows whose they were.
## gone > What you must not own
There is no good reason to keep it. Not encrypted, not "for later", and certainly not for trying if the passwords still work.
? `rm` deletes a file.
? `rm passwords/export-2025.txt`
! rm passwords/export-2025.txt
~ if gone(/home/learner/words/passwords/seen-often.txt): The other one is gone, too. Use the reset button of the lab.
## licence > What you must not own
A good habit of Simon: he has written down the sources. One of them has a condition that a firm cannot fulfil.
? `cat lists/SOURCES.md`, and read the column Licence.
? "Research only, no commercial use" is the problem.
? It is **university-list.txt**.
! cat lists/SOURCES.md
~ ans developers.txt: CC BY-SA allows paid work. You must name the author, and pass on your changes under the same licence.
# The repository
## script > Your own scripts
The script does by itself what you have just typed. But try it with a file called `my words.txt`, and it falls to pieces.
? `cd ~/toolkit`, then `shellcheck bin/mklist`. It wants quotation marks around `$@` and `$out`.
? Then the two missing steps from the lesson: `grep -v '^#'` and `grep -v '^$'`.
? The last line becomes `cat -- "$@" | tr -d "\r" | grep -v '^#' | grep -v '^$' | sort -u > "$out"`. Use `nano bin/mklist`.
! cd ~/toolkit
! printf '%s\n' '#!/bin/bash' '# mklist: makes one clean word list out of several' 'if [ $# -lt 2 ]; then echo "Use: mklist OUTPUT INPUT..." >&2; exit 2; fi' 'out=$1' 'shift' "cat -- \"\$@\" | tr -d '\r' | grep -v '^#' | grep -v '^\$' | sort -u > \"\$out\"" > bin/mklist
! bin/mklist /tmp/x.txt samples/*
~ if script.mklist == space: A name with a space still falls into two pieces. Write `"$@"` with quotation marks.
~ if script.mklist == outspace: The names of the input work now. The name of the output needs quotation marks as well: `> "$out"`.
~ if script.mklist == comment: Names with spaces work. Now the comments: add `grep -v '^#'` to the pipe.
~ if script.mklist == empty: One more thing: empty lines still get through. Add `grep -v '^$'`.
~ if script.mklist == plain: Now even a simple case fails. Run `bin/mklist /tmp/x.txt samples/more.txt` and read the error.
~ if script.mklist == mode: The file is not executable any more. `chmod +x bin/mklist` repairs that.
## scan > A repository that you can show
Git forgets nothing. So look before the first commit, not after the first push.
? In `~/toolkit`: `gitleaks dir . -v`.
? Each finding shows the file and the line.
? It is **bin/notify.sh**, in line 3.
! cd ~/toolkit
! gitleaks dir . -v
~ cmd /^gitleaks git/: There is no repository yet. `dir` looks at the files.
## clean > Your own scripts
The script needs the token, but it does not have to own it. It only has to know the name of the variable.
? Delete the line with `chat_token=`, and use `$CHAT_TOKEN` in the line with `curl`.
? With `nano bin/notify.sh`, or with `sed`: one command deletes the line, one replaces the name.
? `sed -i '/^chat_token=/d; s/\$chat_token/$CHAT_TOKEN/' bin/notify.sh`
! sed -i '/^chat_token=/d; s/\$chat_token/$CHAT_TOKEN/' bin/notify.sh
~ if noleak(/home/learner/toolkit) && !has(/home/learner/toolkit/bin/notify.sh, /CHAT_TOKEN/): The secret is gone. Now the script needs to know where to get it: use `$CHAT_TOKEN` in the line with curl.
~ if has(/home/learner/toolkit/bin/notify.sh, /CHAT_TOKEN=.*byp_/): The token has a new name, but it is still in the file.
## repo > A repository that you can show
Now it is clean, and it can begin its history. The `.gitignore` comes with the first commit, so that logs and results never get in by mistake.
? `git init`, then write `.gitignore` with two lines: `*.log` and `loot/`. Copy the list: `mkdir lists`, `cp ~/words/web.txt lists/`.
? `git add .` takes everything, and `git status` shows what that is. Then `git commit -m "..."`.
? `git init && printf '*.log\nloot/\n' > .gitignore && mkdir -p lists && cp ~/words/web.txt lists/ && git add . && git commit -m "Scripts and lists of the team"`
! cd ~/toolkit
! git init
! printf '*.log\nloot/\n' > .gitignore
! mkdir -p lists
! cp ~/words/web.txt lists/
! git add .
! git commit -m "Scripts and lists of the team"
~ if repo(/home/learner/toolkit) && !cleanhistLike(/home/learner/toolkit, /byp_7Kq2/): The token is in an earlier commit, and Git forgets nothing. Nothing was pushed, so start again: `rm -rf .git`, then `git init`, `git add .` and `git commit`.
~ if repo(/home/learner/toolkit) && !exists(/home/learner/toolkit/.gitignore): The repository is there. Now the file `.gitignore` with `*.log` and `loot/`.
~ if repo(/home/learner/toolkit) && exists(/home/learner/toolkit/.gitignore) && !exists(/home/learner/toolkit/lists/web.txt): Copy the clean list: `mkdir -p lists` and `cp ~/words/web.txt lists/`.
~ if repo(/home/learner/toolkit) && exists(/home/learner/toolkit/lists/web.txt): Everything lies there. `git add .` and `git commit -m "First version"` are missing, or something came later than the last commit.
~ if repo(/home/learner/words): You have made the repository in `~/words`. It belongs into `~/toolkit`.
