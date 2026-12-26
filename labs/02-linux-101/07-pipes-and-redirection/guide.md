# Send output to files
## out > Redirection
Normally a command prints to the screen. `>` sends that text into a file instead. Nothing appears on the screen, and that is correct. For example, `ls > list.txt`.
? Run `date` first and look at the output. Then send the same thing to a file.
? The arrow `>` points from the command to the file.
? Type `date > log.txt`. Check it with `cat log.txt`.
! date > log.txt
~ cmd /^echo date\s*>/: That saves the word "date". Leave out `echo`, so that the command itself runs.
~ cmd /^date$/: That prints it on the screen. Add `> log.txt`.
## app > Redirection
A single `>` always starts the file again from empty. Two of them, `>>`, add to the end. Mixing them up is a classic way to lose a file.
? One arrow would erase the date. How do you add something instead?
? Use two arrows.
? Type `uptime >> log.txt`, then `cat log.txt`. You should see two lines.
! uptime >> log.txt
~ cmd /^uptime\s*>\s*(~\/)?log/: One arrow replaced the whole file, so the date is gone. Save the date again, then use two arrows.
## in > Redirection
`<` works in the other direction. The program reads the file as if you had typed it.
? The arrow points the other way, from the file to the command.
? `sort < file`
? Type `sort < hosts.txt`
! sort < hosts.txt
~ cmd /^sort hosts\.txt/: Same result, because `sort` can open files itself. Try it with `<` this time.
# Errors travel separately
## err > Three streams
Results and errors both appear on your screen, but they travel on different channels: 1 for results and 2 for errors. So you can throw away just one of them. `/dev/null` is a bin that never fills up.
? Run `find /etc -name '*.conf'` first, and look at the errors in between.
? Errors travel on channel 2. Send only that channel to the bin, /dev/null.
? Type `find /etc -name '*.conf' 2>/dev/null`. No space between the 2 and the arrow.
! find /etc -name '*.conf' 2>/dev/null
~ cmd /^find .*[^2]>\s*\/dev\/null/: That threw away the results and kept the errors. Put a 2 in front of the arrow.
~ prog find
## both > Redirection
To put both in one file, send the output there first, then say that 2 should go to the same place as 1: `2>&1`. The order matters.
? First send the normal output to the file. Then add something for the errors.
? `2>&1` means "send channel 2 to where channel 1 goes now". So it has to come after the file.
? Type `ls /etc /nope > both.txt 2>&1`, then `cat both.txt`.
! ls /etc /nope > both.txt 2>&1
~ cmd /2>&1.*>\s*both/: The order matters. First `> both.txt`, and after that `2>&1`.
~ cmd /^ls \/etc \/nope\s*>\s*both\.txt$/: The errors still went to the screen. Add `2>&1` at the end.
# Connect commands
## pipe > Pipes
The **pipe** `|` sends the output of one command straight into the next. Small tools become big ones this way. You know a command that counts lines.
? Which command counts lines? You used it in lab 4.
? Put the pipe `|` between the two commands.
? `ls /etc | wc -l` prints **27**.
~ ans 28: One too many. Does your list include an extra line, like the total from `ls -l`?
## uniq > Pipes
`uniq -c` counts repeated lines, but only when they are next to each other. So `sort` comes first. A second `sort -rn` puts the largest number at the top.
? Think in steps: bring equal names together, count them, put the largest first.
? `sort` brings them together, `uniq -c` counts, and `sort -rn` sorts by number, largest first.
? `sort hosts.txt | uniq -c | sort -rn`. The first line says 3 **web01**.
~ cmd /^uniq /: `uniq` only sees repeats that are next to each other. Sort the file first.
~ cmd /^sort hosts\.txt \| uniq -c$/: Nearly there. Add `| sort -rn` to put the largest first.
## tee > Helpers
`tee` is named after the T-shaped pipe that plumbers use. What flows through goes to the screen and into a file at the same time.
? Sort the list, then send it through `tee`.
? `tee` needs the name of the file. It comes after a pipe, not after an arrow.
? Type `sort hosts.txt | tee sorted.txt`
! sort hosts.txt | tee sorted.txt
~ cmd /^sort hosts\.txt\s*>\s*sorted/: That saves it, but you see nothing. Use `| tee sorted.txt` instead.
~ cmd /^(cat )?hosts.*tee/: The list has to be sorted first: `sort hosts.txt | tee sorted.txt`.
# Join them
## and > Joining commands
`&&` runs the second command only if the first one worked. That prevents nasty surprises, such as deleting files in the wrong folder.
? Two commands on one line, joined by something that means "only if that worked".
? It is `&&`, with a space on each side.
? Type `mkdir out && cd out`. If the folder exists already, remove it first with `rmdir out`.
! mkdir out && cd out
~ cmd /^mkdir out;/: With `;` the second command always runs. Use `&&`.
~ cmd /^mkdir out$/: Do both in one line. Remove the folder with `rmdir out`, then try `mkdir out && cd out`.
## sub > Helpers
`$(command)` is replaced by whatever that command prints. For example, `echo "Today is $(date)"`. Use double quotes, because single quotes switch it off.
? Start with `echo` and a sentence in double quotes.
? Where the name should appear, write `$(whoami)`.
? Type `echo "I am $(whoami)"`
! echo "I am $(whoami)"
~ cmd /^echo '.*\$\(/: Single quotes keep everything exactly as typed. Use double quotes.
~ cmd /^echo .*whoami/: That prints the word itself. Put it inside `$( )`.
## xargs > Helpers
`rm` does not read a list from a pipe. `xargs` helps: it takes the lines and puts them behind the command as arguments. Try it with `echo` first to see what would run.
? Go home with `cd`. Look at the list with `cat old-reports.txt`.
? Send the list through a pipe to `xargs`, followed by the command that should run. Test it with `xargs echo`.
? Type `cat old-reports.txt | xargs rm`. nov.txt stays, because it is not in the list.
! cd
! cat old-reports.txt | xargs rm
~ cmd /^cat old-reports\.txt \| rm/: `rm` does not listen to the pipe. Put `xargs` in front of it.
~ cmd /xargs echo/: Good habit. The list looks right, so now use `rm`.
~ cmd /^rm (-r )?reports/: That also touches the report you want to keep. Use only the names in the list.
