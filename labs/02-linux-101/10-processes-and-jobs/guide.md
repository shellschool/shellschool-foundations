# See what is running
## ps > Looking
Every running program has a number, its **PID**. `ps aux` lists all of them, and `| grep word` keeps the lines you want. The PID is in the second column.
? List everything, then keep only the lines about nginx.
? `ps aux | grep nginx` shows three of them. One says "master".
? The number in the second column of that line is **934**.
~ ans 936: That is a worker. You want the line that says master.
~ ans 937: That is a worker. You want the line that says master.
## tree > Looking
Every process was started by another one. `pstree` draws the family, with process 1 at the top.
? The command is `ps` and `tree` in one word.
? It needs no options.
? Type `pstree`. You can also use `ps aux --forest`.
! pstree
## top > Looking
`top` is a live list, with the busiest process first. It updates by itself until you press `q`.
? There is a live list with the busiest process first.
? Type `top`. Look at the first row, in the column COMMAND. Leave with `q`.
? It is **reindex**, with about 96%.
~ ans harbour-sync: That one is a little busy, but not close to a whole core. Look at the first row.
## who > Looking
Before you stop something, find out whose it is. It may be important to them. The USER column tells you.
? In the same list, look for the column USER.
? `ps aux | grep reindex` shows it too. The user is the first word.
? It belongs to **martin**. On a real server, you would ask him before you stop it.
# Stop things
## kill9 > Signals
`kill` sends a **signal**. The normal one asks politely, so the program can save its work. Some programs ignore it. `-9` cannot be ignored, because the kernel does it.
? You need its PID. Find it with `pgrep reindex` or in `top`.
? Try the polite way first: `sudo kill` and the number. Then check with `pgrep reindex` whether it is gone.
? It ignores you, so type `sudo kill -9 3301`. The password is `shellschool`.
! sudo kill -9 3301
~ cmd /^kill .*3301/: It belongs to martin, so you are not allowed. Put `sudo` in front.
~ cmd /^sudo kill (-15 )?3301/: It ignored the polite request. Now use `-9`.
## pkill > Signals
Finding three PIDs by hand is slow. `pkill name` stops every process with that name. Check first with `pgrep -l name`, because it takes everything that matches.
? You could look up three numbers. Or you use the name.
? Check what matches with `pgrep -l oldsync`. Then use the command that kills by name.
? `pkill oldsync`
! pkill oldsync
~ cmd /^kill /: That works one at a time. `pkill oldsync` stops all of them at once.
# Run things in the background
## bg > Jobs
A long command blocks your terminal. Put `&` at the end, and it runs in the background while you carry on. `sleep` does nothing for a number of seconds, so it is good for practice.
? One character at the end sends it to the background.
? It is `&`. Then ask for the list of your jobs.
? `sleep 300 &`, then `jobs`
! sleep 300 &
! jobs
~ cmd /^sleep 300$/: That blocks the terminal. Stop it with Ctrl+C, and add `&` at the end.
~ cmd /^sleep 300 ?&/: It is running in the background. Now type `jobs` to see it.
## stop > Jobs
You forgot the `&`? Ctrl+Z pauses the program and gives you the prompt back. `bg` lets it continue in the background.
? Start it without the `&`. Your terminal is blocked now.
? Ctrl+Z pauses it. It says "Stopped". Now let it go on in the background.
? `sleep 200`, Ctrl+Z, `bg`
~ if ctrlz && !ran(bg): It is paused now, not running. Type `bg` to let it continue.
## fg > Jobs
`fg` brings a background job back to the front, where Ctrl+C can reach it.
? `bg` is for background. What could the other one be called?
? `fg` is for foreground. After that, Ctrl+C reaches the program.
? Type `fg`, then press Ctrl+C.
~ cmd /^fg/: It is in front now. Press Ctrl+C to end it.
## nohup > Jobs
When you log out, your programs get a hang-up signal and stop. `nohup` protects them from it.
? The name means "no hang-up".
? It goes in front of the command, and the `&` still goes at the end.
? `nohup sleep 500 &`
! nohup sleep 500 &
~ cmd /^nohup [^&]*$/: That holds your terminal. Stop it with Ctrl+C, and add `&` at the end.
~ cmd /^sleep 500/: Put `nohup` in front, so that it survives.
## nice > Priority and time
A backup should not slow down everybody else. A higher **nice** value means "I can wait". 0 is normal, and 19 is the most patient.
? The command is called `nice`, because it is nice to the others.
? `-n` and a number, then the command. Higher means more patient.
? `nice -n 10 ls`
! nice -n 10 ls
~ prog nice
# Is the machine healthy?
## df > Is the machine healthy?
A full disk breaks servers in strange ways, so check it early. `-h` makes the numbers readable. Look at the row whose last column is `/`.
? "df" stands for "disk free".
? `df -h` prints a table. The main disk is the row where the last column is only `/`.
? It is **78**% full. Many teams set an alarm at 80%.
~ ans 19: That is /srv. Look at the row whose last column is just a slash.
~ ans 30: That is how many GB are used. The percentage is in the column Use%.
## du > Is the machine healthy?
`du` measures folders, and `-s` gives one total for each. For memory, look at **available** in `free`, not at free: Linux uses spare memory to speed up the disk, and gives it back when needed.
? Two commands: one for folders, one for memory.
? "du" stands for "disk usage". `du -sh /var/*` measures each folder, and `| sort -h` puts the largest last.
? `du -sh /var/* | sort -h`, then `free -h`
! du -sh /var/* | sort -h
! free -h
~ cmd /^du /: Good. Now look at the memory with `free -h`.
~ cmd /^free/: That is the memory. Now measure the folders with `du -sh /var/*`.
