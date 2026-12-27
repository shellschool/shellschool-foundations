# Variables
## var > Variables
A **variable** is a name for a value. Write `COLOUR=green` to set it, and `$COLOUR` to use it. No spaces around the `=`, or the shell thinks it is a command.
? Setting it and reading it are two commands.
? Set it with `NAME=value`, without spaces. Read it with a dollar sign: `echo $NAME`.
? `PORT=8443`, then `echo $PORT`
! PORT=8443
! echo $PORT
~ cmd /^PORT /: No spaces around the `=`. The shell thinks PORT is a program.
~ cmd /^\$PORT ?=/: No dollar sign when you set it, only when you read it.
~ cmd /^echo PORT/: That prints the word. Put a dollar sign in front of it.
~ cmd /^PORT=\S+/: It is stored. Now print it with `echo $PORT`.
## env > Variables
The shell already uses many variables. One of them is a list of folders with colons in between. When you type `ls`, the shell looks for it in each folder of that list.
? Type `env` and look for a line with many folders and colons.
? It looks like /usr/local/bin:/usr/bin:/bin.
? The variable is **PATH**.
~ ans HOME: That is your own folder. Look for a list with colons in it.
~ ans PWD: That is where you are now. Look for a list with colons in it.
## exp > Variables
A variable belongs to this shell only. `export` passes it on to every program you start from here. You give it the name, not the value.
? One word in front of the name.
? You are "exporting" the variable to other programs.
? `export PORT`
! export PORT
~ cmd /^export \$PORT/: Use the name without the dollar sign: `export PORT`.
## code > Deciding
Every command ends with a number that you normally do not see: 0 for success, anything else for a problem. Scripts use it to decide what to do next. It is stored in `$?` until the next command.
? First run the command that fails. Then ask for its code straight away.
? The code is in the variable `$?`. If you run anything in between, it changes.
? `ls /nope`, then `echo $?`. It is **2**. Every program has its own numbers, but 0 always means success.
~ ans 0: 0 means the last command worked. Run `ls /nope` first, and `echo $?` right after it.
# Make it yours
## al > Settings that stay
An **alias** is a short name for a longer command: `alias ll='ls -la'`. It is gone when you close the shell, unless it is written in `~/.bashrc`, which runs every time you open one.
? There are two steps: write the line into the file, then load the file.
? The line is `alias logs='cd /var/log'`. Add it with `echo` and two arrows, or open ~/.bashrc in nano.
? `echo "alias logs='cd /var/log'" >> ~/.bashrc`, then `source ~/.bashrc`, then try `logs`.
! echo "alias logs='cd /var/log'" >> ~/.bashrc
! source ~/.bashrc
~ cmd /^alias logs/: That works until you log out. To keep it, add the same line to `~/.bashrc`.
~ cmd /[^>]>\s*~?\/?(home\/learner\/)?\.bashrc/: Careful, one arrow replaces the whole file. Use two: `>>`.
~ if has(/home/learner/.bashrc, /alias logs=/): The line is in the file. Load it now with `source ~/.bashrc`.
# Write programs
## s1 > A script
A **script** is a text file with commands. The first line says which program should read it. Whatever you type after the script's name arrives as `$1`, `$2` and so on.
? The script needs only two lines. Write it with `nano hello.sh`, or in the Text Editor.
? Line 1 is `#!/bin/bash`. Line 2 prints a greeting that contains `$1`, which is the first word after the script's name.
? The file: `#!/bin/bash` and `echo "Hello, $1"`. Save it. Then `chmod +x hello.sh`, and `./hello.sh Miso`.
! printf '#!/bin/bash\necho "Hello, $1"\n' > hello.sh
! chmod +x hello.sh
! ./hello.sh Miso
~ cmd /^\.\/hello\.sh$/: It runs, but you gave it no name. Try `./hello.sh Miso`.
~ cmd /^hello\.sh/: Add `./` in front, so the shell looks in this folder.
~ if has(/home/learner/hello.sh, /echo/) && !has(/home/learner/hello.sh, /\$\{?1/): The script does not use the name you give it yet. Put `$1` in the greeting.
~ if has(/home/learner/hello.sh, /\$\{?1/) && !has(/home/learner/hello.sh, /^#!/): Add `#!/bin/bash` as the very first line.
~ if has(/home/learner/hello.sh, /^#![\s\S]*\$\{?1/): The script looks good. Make it executable with `chmod +x hello.sh`, then run it with a name.
## s2 > Repeating
Anything you can type, a script can do. `grep -L` prints the names of files that do **not** contain a text, and you know how to count lines.
? Find the answer on the command line first. Then put that line into the file.
? `grep -L 'all quiet' reports/*.txt` prints the names of reports without those words. Count them with a pipe.
? Write `grep -L 'all quiet' reports/*.txt | wc -l` into count.sh. Then `bash count.sh`. It prints 1.
! echo "grep -L 'all quiet' reports/*.txt | wc -l" > count.sh
! bash count.sh
~ cmd /^grep -L/: That is the right idea. Now put the line in count.sh and run it with `bash count.sh`.
~ if has(/home/learner/count.sh, /grep|for/): The script is written. Run it with `bash count.sh`.
## s3 > Repeating
A **loop** does the same thing for each item in a list. `if` chooses what happens next. A command that works counts as true, so you can write `if ping -c 1 "$s" > /dev/null; then`.
? Start with a loop that only prints each server. When that works, add the ping.
? The loop: `for s in $(cat servers.txt); do` ... `done`. Inside, an `if` with `ping -c 1 $s > /dev/null`.
? Six lines: `for s in $(cat servers.txt); do` / `if ping -c 1 $s > /dev/null; then` / `echo "$s up"` / `else echo "$s down"` / `fi` / `done`. Then `bash check.sh`.
! printf 'for s in $(cat servers.txt); do\nif ping -c 1 $s > /dev/null; then echo "$s up"; else echo "$s down"; fi\ndone\n' > check.sh
! bash check.sh
~ if has(/home/learner/check.sh, /ping/) && !has(/home/learner/check.sh, /for|while/): It pings, but only once. Put a loop around it, so that every server gets a turn.
~ if has(/home/learner/check.sh, /ping[\s\S]*done/): The script is written. Run it with `bash check.sh`.
~ cmd /^bash check\.sh/: It gave an error. Every `if` needs `then` and `fi`, and every `for` needs `do` and `done`.
# Use them well
## safe > Good habits
When a script does something odd, let it show its work. With `-x`, bash prints each line just before it runs.
? You start the script through bash and add an option.
? The option is `-x`. The lines with a plus sign show what is about to run.
? `bash -x hello.sh Miso`
! bash -x hello.sh Miso
~ cmd /^\.\/\w+\.sh/: Start it through bash this time: `bash -x hello.sh Miso`.
## path > Variables
You had to type `./` because your folder is not in `PATH`. Add your own `bin` folder and your scripts work like any other command. Keep the old list, or `ls` will stop working.
? Three steps: make the folder, move the script, tell the shell about the folder.
? PATH is a list with colons. Put your folder in front and keep the rest: `"$HOME/bin:$PATH"`.
? `mkdir -p bin`, `mv hello.sh bin/`, `export PATH="$HOME/bin:$PATH"`, then `hello.sh Miso` without the `./`.
! mkdir -p bin
! mv hello.sh bin/
! export PATH="$HOME/bin:$PATH"
! hello.sh Miso
~ cmd /^(export )?PATH=(?!.*\$PATH)/: The old list is gone, so most commands are missing now. Repair it with `export PATH="$HOME/bin:/usr/local/bin:/usr/bin:/bin"`.
~ if exists(/home/learner/bin/hello.sh) && !path-changed: It is in the right folder. Now add that folder to PATH.
~ if path-changed && !exists(/home/learner/bin/hello.sh): PATH is ready. Now move the script: `mkdir -p bin`, then `mv hello.sh bin/`.
