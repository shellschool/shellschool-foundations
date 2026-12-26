# Short and long files
## cat > Pick by size
`cat` prints a whole file at once, which is fine when it is short. Numbered lines help when you want to tell somebody where to look.
? `cat` prints the file. Which option adds numbers?
? `man cat` lists it. The option is the first letter of "number".
? Type `cat -n notes.txt`
! cat -n notes.txt
~ cmd /^cat notes\.txt$/: That prints it. Now add the option for line numbers: `-n`.
## head > Pick by size
Logs can be millions of lines long. `head` shows only the beginning, and `-n` sets how many lines. For example, `head -n 20 file`.
? The command for the beginning of a file is named after a part of the body.
? `head` shows 10 lines unless you say how many with `-n`.
? Type `head -n 5 /var/log/auth.log`
! head -n 5 /var/log/auth.log
~ cmd /^head \/var\/log\/auth\.log$/: That shows ten lines, which is the default. Add `-n 5`.
~ prog head
## tail > Pick by size
New lines are added at the end of a log, so the end is usually what matters. `tail` works just like `head`.
? It is the opposite of head.
? The option is the same: `-n` and the number of lines.
? Type `tail -n 3 /var/log/auth.log`. These are the three newest entries.
! tail -n 3 /var/log/auth.log
~ cmd /^tail \/var\/log\/auth\.log$/: That shows ten lines. Add `-n 3`.
~ prog tail
## wc > Pick by size
`wc` stands for word count. It prints lines, words and bytes, in that order. With `-l` you get only the lines.
? "wc" stands for word count, but it counts lines as well.
? With `-l` it prints only the number of lines.
? `wc -l /var/log/syslog` prints **340**.
~ cmd /^wc \/var\/log\/syslog$/: The first number is the lines, then words, then bytes.
# Move around in a log
## less > Inside `less` and `man`
`less` opens a file without loading all of it, so even a huge log opens at once. The manual pages use it too, so you already know some of the keys.
? Open it first: `less /var/log/syslog`. Everything else happens inside.
? To search, type a slash, then the word, then Enter. A capital G goes to the end, a small g back to the start.
? `/ERROR` and Enter, then Shift+G, then `q`.
~ if pager-search && !pager-end: You found it. Now press a capital `G` to jump to the end, then `q`.
~ if pager-end && !pager-search: You are at the end. Now search: type `/ERROR` and press Enter.
~ if pager-quit && !pager-search: You left without searching. Open it again and type `/ERROR` and Enter.
## follow > Pick by size
`tail -f` keeps running and shows new lines as they arrive. It is perfect for watching a log while you test something. It never ends by itself, so stop it with Ctrl+C.
? `tail` has an option that keeps following the file.
? It is `-f`. The command does not end by itself, so you have to stop it.
? Type `tail -f /var/log/syslog`. After a moment, press Ctrl+C.
# Compare
## diff > Comparing
`diff` prints only the lines that are different. A line with `<` comes from the first file, and one with `>` from the second.
? Look at what is in the folder first: `ls configs`.
? `diff` needs both files, the older one first. It prints only what is different.
? `diff configs/sshd-monday.conf configs/sshd-tuesday.conf` shows that **PermitRootLogin** went from no to yes. Now anyone can try to log in as root.
~ cmd /^diff \S+$/: `diff` needs two files.
~ cmd /^cat configs/: You could compare them by eye. Now imagine 500 lines, and use `diff` with both names.
~ ans yes: That is the new value. Which setting is it?
# Look inside a program
## hexd > Binary files
A program is not text, so `cat` would fill the screen with nonsense. `xxd` shows the bytes safely. Add `| head` to see only the first lines.
? You want to see bytes, not text. Which command did the lesson name for that?
? `xxd` prints them in hex. The file is long, so send the result to `head`.
? Type `xxd configs/updater | head`. The first bytes say ELF, which means a Linux program.
! xxd configs/updater | head
~ cmd /^cat .*updater/: That is a program, not text. If your screen looks strange, type `clear`. Then use `xxd configs/updater | head`.
## str > Binary files
`strings` prints only the readable parts of a file. It is often the first thing an analyst does with an unknown program, because nothing gets executed.
? You need only the parts that people can read.
? There is a command with exactly that name: `strings`. It does not start the program.
? Type `strings configs/updater` and look near the end for **SHELLSCHOOL{strings_tell_tales}**.
~ cmd /^(\.\/)?(configs\/)?\.?\/?updater/: Never run an unknown program to see what it does. Use `strings configs/updater`.
## tac > Pick by size
`tac` is `cat` backwards: last line first. It is handy when the newest entries are at the bottom.
? Write "cat" backwards.
? It prints the last line first. Any text file will do.
? Type `tac notes.txt`
! tac notes.txt
~ prog tac
