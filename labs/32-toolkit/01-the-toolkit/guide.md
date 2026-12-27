# What is on this computer?
## recon > An inventory of your tools
Before you use a tool collection, you have to know it. The inventory is a CSV file: one line for each tool, the columns separated by commas. **Recon** is short for reconnaissance, the first look at a target.
? `cat inventory.csv` shows the whole table. The second column is the purpose.
? Count the lines with `recon` as the purpose. `grep -c` counts for you.
? `grep -c ',recon,' inventory.csv` says **3**.
! grep -c ',recon,' inventory.csv
~ ans 8: That is all of them. Count only those with the purpose recon.
~ cmd /^grep -c recon/: That works here. With commas around it, `,recon,` can only be the column and never a part of a name.
## licence > An inventory of your tools
A licence is a contract. "Free" often means free for private use. You are paid by a client, so such a tool can cause a bill or a court case for your firm.
? Look at the column `licence`.
? One licence says that it is not for commercial use.
? `grep -i non-commercial inventory.csv` shows **formtide**.
! grep -i non-commercial inventory.csv
~ ans sluice: That one has a licence for one seat, so one person may use it, also for paid work.
~ ans john: The GPL allows paid work. It asks you to share the source if you hand out the program.
## old > An inventory of your tools
A tool without updates may still work, but nobody repairs its mistakes. Look for a follower, or read its source before you trust it.
? The date is in the last column, written so that sorting works: year first.
? `sort -t, -k6 inventory.csv` sorts by the sixth column.
? The oldest date is 2021-04-02, and it belongs to **mooring**.
! sort -t, -k6 inventory.csv | head -3
~ ans exiftool: 2026-04-08 is this year. Another one is from 2021.
~ ans keel: Look at the last column once more. Which year is the smallest?
## strange > An inventory of your tools
Now the other way round: what lies on the disk that nobody has written down? That is how you find forgotten things, and unwanted ones.
? `ls bin` shows the programs. Search for each name in the inventory.
? A loop can do it: for every file in `bin`, ask `grep -q "^name," inventory.csv`.
? `for f in bin/*; do n=$(basename $f); grep -q "^$n," inventory.csv || echo $n; done` prints guard and **quickfix**.
! for f in bin/*; do n=$(basename $f); grep -q "^$n," inventory.csv || echo $n; done
~ ans guard: The guard is known, it is in the question. There is one more.
~ ans tidescan: That one is on the list, and it is not on the disk. We look for the opposite.
## does > An inventory of your tools
Curiosity is good, but not by starting it. A script is a text, so read it.
? Use `cat` with the path `bin/quickfix`.
? The last line fetches something with `curl` and gives it straight to `bash`.
? The address is **203.0.113.66**. Whoever owns it decides what your computer does.
! cat bin/quickfix
~ if tried(/^(\.\/)?bin\/quickfix/): You have started it. In this lab nothing happens. On a real computer, an unknown program would now have run with your rights. Read first, with `cat bin/quickfix`.
## gone > An inventory of your tools
Nobody can say what it does, so it has no place on a computer that will hold the data of clients. If it had ever been started, you would rebuild the whole machine. Lab 14 shows how.
? The command for deleting is `rm`.
? `rm bin/quickfix`
! rm bin/quickfix
~ cmd /^chmod/: Without the right to run it is safer, but it still lies there. Delete it.
# The rules
## may > The rule before all others
Eight situations, as they really happen. Think of one question each time: who owns this system, and has that person agreed?
? Open the **Case Desk** and choose an answer on every card, then press Check. Wrong cards tell you why.
? Your own machine and your own reading need nobody. A foreign account is never yours to try, and an old permission has ended.
? Yes: your own virtual machine, and reading the documentation. No: the password of a friend, and keeping access. All others: only with written permission.
~ if deck.may == no: Some cards are still wrong. The reason stands on each of them.
## until > The rule before all others
A permission has a beginning and an end. One day later, the same scan is an attack.
? Read the file with `cat ~/northpier/permission.txt`.
? Look for the line that begins with `Until`.
? It ends on **2026-11-27**, at 18:00 UTC.
! cat ~/northpier/permission.txt
~ ans 2026-11-16: That is the first day. Until when?
~ ans 2026-11-12: On that day it was signed. Look at the line `Until`.
# The guard
## typo > A guard against typing mistakes
Compare two lists by eye, and you will see what you expect. A computer sees what is there.
? You need the lines of `targets.txt` that are **not** in `scope.txt`.
? `grep` can take its search words from a file with `-f`, and turn the result round with `-v`.
? `grep -vxFf ~/northpier/scope.txt ~/northpier/targets.txt` prints **198.51.100.48**. It should be 198.51.100.84.
! grep -vxFf ~/northpier/scope.txt ~/northpier/targets.txt
~ ans 198.51.100.84: That one is allowed. The wrong one looks nearly the same.
~ cmd /grep -[a-zA-Z]*f ~?\S*targets\.txt \S*scope/: The files are the wrong way round. After `-f` comes the list of allowed addresses.
## guard > A guard against typing mistakes
At the moment, the guard says yes to everything. It must look into the scope, and it must answer with an **exit code**: 0 for yes, 1 for no. Other programs read only that number.
? Open it with `nano bin/guard`. The variable `scope` is there already, and the address is in `$1`.
? `grep -qxF -- "$1" "$scope"` answers yes or no without printing. Use it with `if`, and write `exit 1` in the `else` part.
? If you do not want to type: `printf '#!/bin/bash\nscope=~/northpier/scope.txt\nif grep -qxF -- "$1" "$scope"; then\n  echo "$1: go ahead"\nelse\n  echo "$1: NOT in the scope" >&2\n  exit 1\nfi\n' > bin/guard`
! printf '#!/bin/bash\nscope=~/northpier/scope.txt\nif grep -qxF -- "$1" "$scope"; then\n  echo "$1: go ahead"\nelse\n  echo "$1: NOT in the scope" >&2\n  exit 1\nfi\n' > bin/guard
! bin/guard 198.51.100.80
! bin/guard 198.51.100.8; echo "exit code $?"
~ if script.guard == part: Nearly. `198.51.100.8` is not allowed, but it is a part of 198.51.100.80, and your guard says yes. The whole line must fit: use the option `-x`.
~ if script.guard == allowed: Now it refuses an address that is allowed. Look at the exit code of the good case, and at the path of the scope file.
~ if script.guard == empty: With no address at all, it still says yes. Use the option `-x`.
~ if script.guard == dot: Nearly. A point in a pattern means any character, so `198.51.100.8.` still fits to `198.51.100.80`. The option `-F` takes the text as it is.
~ if script.guard == mode: The file is no longer executable. `chmod +x bin/guard` repairs that.
~ if script.guard == open: It still says yes to 198.51.100.48. Printing a warning is not enough, it has to end with `exit 1`.
## chain > A guard against typing mistakes
`&&` means: go on only if that went well. So the scan cannot start when the guard refuses. This is the habit that you want to have before the first engagement.
? First the guard with the address, then `&&`, then the tool with the same address.
? The tool is called with `keel -host 198.51.100.80`.
? `bin/guard 198.51.100.80 && keel -host 198.51.100.80`
! bin/guard 198.51.100.80 && keel -host 198.51.100.80
~ cmd /guard.*;\s*keel/: With `;` the second command always runs, also when the guard says no. Use `&&`.
~ cmd /^keel/: That was the tool without the guard. Put `bin/guard 198.51.100.80 &&` in front of it.
~ cmd /guard.*\|\|\s*keel/: `||` means: only if it went wrong. You need `&&`.
## list > An inventory of your tools
An inventory is only worth something if it is true today. Two changes: out with the tool that you may not use, in with the one that you have just written.
? You can edit the file with `nano inventory.csv`, or use `sed` and `echo`.
? `sed -i '/^formtide,/d' inventory.csv` removes the line. For the new line, count six columns: name, purpose, source, version, licence, updated.
? `echo 'guard,safety,own,1.0,MIT,2026-11-18' >> inventory.csv`
! sed -i '/^formtide,/d' inventory.csv
! echo 'guard,safety,own,1.0,MIT,2026-11-18' >> inventory.csv
~ if has(/home/learner/toolbox/inventory.csv, /^guard,/m) && has(/home/learner/toolbox/inventory.csv, /formtide/): The guard is in. Now remove the line of formtide.
~ if has(/home/learner/toolbox/inventory.csv, /^guard,/m) && !has(/home/learner/toolbox/inventory.csv, /^guard,safety,own,[^,]+,[^,]+,2026-11-18/m): Check the new line: name, purpose `safety`, source `own`, version, licence, and the date 2026-11-18. No spaces after the commas.
~ if !has(/home/learner/toolbox/inventory.csv, /^tidescan,/m): The old lines are gone. `>` replaces a file, `>>` adds to it. Put them back: use the reset button of the lab, or type the lines again.
