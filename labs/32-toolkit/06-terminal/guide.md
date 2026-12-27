# A workplace with panes
## new > tmux: a terminal that stays
A session is a workplace with a name. One for each client is a good rule, because then you never type a command for one of them into the window of another.
? The command is `tmux new`, and `-s` gives the session a name.
? `tmux new -s northpier`
! tmux new -s northpier
~ if tmux(0): A session without a name is called 0. Rename it: `tmux rename-session northpier`.
~ cmd /^tmux new northpier/: Without `-s`, tmux takes the word for a command that it should run. Write `tmux new -s northpier`.
## split > The keys
Two shells next to each other: on the left the job, on the right your questions. Press `Ctrl+b`, **let go**, and then `%`.
? On most keyboards, `%` needs the Shift key. In the green line you can see when tmux is waiting for the second key.
? The same as a command: `tmux split-window -h`. The h stands for horizontal, so the panes stand side by side.
? `tmux split-window -h`
! tmux split-window -h
~ if tmuxLike(northpier, /panes=2 dir=v/): Now they are above each other. That was the quotation mark, or `-v`. Close one with `exit`, and use `%` or `-h`.
~ if !tmux(northpier): The session is gone. Start it again: `tmux new -s northpier`.
## window > The keys
A **window** in tmux is like a tab. The line at the bottom shows them all, and a star marks the one that you see.
? `Ctrl+b` and then `c` makes a new one. `Ctrl+b` and then a comma changes its name.
? As one command: `tmux new-window` with the option `-n`.
? `tmux new-window -n notes`
! tmux new-window -n notes
~ if tmuxLike(northpier, /1:bash/): The window is there. Now the name: `Ctrl+b` and then a comma, or `tmux rename-window notes`.
## job > tmux: a terminal that stays
Now the reason why everybody uses tmux. Start something that takes time, and go away.
? Start `./probe.sh`. If you like, go back to the first window before, with `Ctrl+b 0`.
? While it is counting, press `Ctrl+b`, let go, and press `d` for detach. The job goes on without you.
? You need about five seconds of patience. Without keys: open another pane and type `tmux detach` there.
! ./probe.sh
! tmux detach
~ if tmux.detached == northpier && !exists(/home/learner/northpier/probe-done.txt): You are out, and the job is still working. Wait a few seconds.
~ if exists(/home/learner/northpier/probe-done.txt) && !tmux.detached: The job has finished already. No problem: now leave the session with `Ctrl+b d`.
~ cmd /^exit/: `exit` ends the shell and closes the pane. To leave and let everything go on, use `Ctrl+b d`.
## list > tmux: a terminal that stays
You see the normal prompt again. The session still exists, only nobody looks at it.
? `tmux ls` lists all sessions, with the number of windows.
? If you followed the tasks, there is one with the shells and one called notes.
? It says **2** windows.
! tmux ls
~ ans 1: That is the number of sessions, or you have closed a window. Look at the line of northpier.
~ ans 3: Panes are not windows. The number stands behind the name of the session.
## back > tmux: a terminal that stays
In real life, there would be a night, or a train journey, between leaving and coming back. You could even come from another computer, with ssh.
? The opposite of detach is attach. `-t` names the target.
? `tmux attach -t northpier`
! tmux attach -t northpier
~ cmd /^tmux new/: `new` makes a second workplace. You want to go back into the old one: `tmux attach -t northpier`.
~ if looked(northpier) && !tmuxscreenLike(northpier, /finished, 3 of 12/): You are back, but the job has not run to its end in this session. Start `./probe.sh` once more.
## scroll > The keys
Long output runs out of the top of the pane. In **copy mode**, the keys no longer write into the shell. They move the view.
? `Ctrl+b`, let go, then `[`. A small counter appears in the upper right corner.
? Move with Page Up, Page Down or the arrow keys.
? Leave it with `q`. If your terminal does not react to typing, you are probably still in copy mode.
## conf > Your own settings
Two settings that nearly everybody wants. tmux reads the file when it starts, and yours is running already, so tell it.
? Write two lines into `~/.tmux.conf`: `set -g mouse on` and `set -g history-limit 50000`.
? The command for reading it again is `tmux source-file ~/.tmux.conf`.
? `printf 'set -g mouse on\nset -g history-limit 50000\n' > ~/.tmux.conf`, then `tmux source-file ~/.tmux.conf`
! printf 'set -g mouse on\nset -g history-limit 50000\n' > ~/.tmux.conf
! tmux source-file ~/.tmux.conf
~ if exists(/home/learner/.tmux.conf) && tmuxoptLike(history-limit, /^2000$/): The file is there, but tmux has not read it yet, or the line has a mistake. `tmux source-file ~/.tmux.conf` tells you.
~ if exists(/home/learner/northpier/.tmux.conf): The file belongs into your home folder: `~/.tmux.conf`.
~ if tmuxoptLike(mouse, /on/) && !has(/home/learner/.tmux.conf, /mouse/): That counts for today only. Write it into `~/.tmux.conf`.
# What did we do, and when?
## pipe > pipe-pane
From this moment, the pane has a witness: what appears on the screen also goes into a file. Do that at the beginning of a test, not when somebody asks.
? The command is `tmux pipe-pane -o`, and then, in quotation marks, where the text shall go.
? `tmux pipe-pane -o 'cat >> ~/northpier/logs/pane.log'`
? Then `keel -host 198.51.100.80` in the same pane.
! tmux pipe-pane -o 'cat >> ~/northpier/logs/pane.log'
! keel -host 198.51.100.80
~ if exists(/home/learner/northpier/logs/pane.log): The file exists. Now run `keel -host 198.51.100.80` in this pane. If you typed the pipe-pane command twice, it is switched off again.
~ cmd /pipe-pane.*'cat > /: One arrow would replace the old log every time. Use two, `>>`.
## when > A history with a clock
Because Simon had set the time format, his history has a number above every command: **Unix time**, the seconds since 1970, in UTC.
? `cat simon_history`, and find the command with 198.51.100.81. The number stands above it.
? `date` translates it. `-u` means UTC, and `-d @NUMBER` gives the time.
? `date -u -d @1794924598` prints 14:09:58, so **14:09**.
! grep -B1 198.51.100.81 simon_history
! date -u -d @1794924598
~ ans 14:10: Nearly. It began two seconds earlier, at 14:09:58. Write 14:09.
~ ans 13:10: That was the first computer, .80. The question is about .81.
~ ans 14:55: That is the number of the next command. It stands above the command that it belongs to.
~ cmd /^date -d @/: That shows your own time zone. Add `-u` for UTC, then it is right everywhere.
## times > A history with a clock
Now you. Without this line, your history knows what you did, but not when, and half of its value is gone.
? The line is `export HISTTIMEFORMAT='%F %T '`, with a space before the last quotation mark.
? Add it to `~/.bashrc` with `>>`, and read the file with `source ~/.bashrc`.
? `echo "export HISTTIMEFORMAT='%F %T '" >> ~/.bashrc`, then `source ~/.bashrc`, then `history`
! echo "export HISTTIMEFORMAT='%F %T '" >> ~/.bashrc
! source ~/.bashrc
! history 5
~ if history-times && !has(/home/learner/.bashrc, /HISTTIMEFORMAT/): It works here, until you close this terminal. Write it into `~/.bashrc`, too.
~ if has(/home/learner/.bashrc, /HISTTIMEFORMAT/): The line is in the file. Now `source ~/.bashrc`, and look at `history`.
## secret > Secrets do not belong into a command line
The best way is not to have a password in a command at all. For the rare case that there is no other way, this setting helps.
? Type `HISTCONTROL=ignorespace` first.
? Then a command with a space **in front** of it. Look at the end of `history`: it is missing.
? `HISTCONTROL=ignorespace`, then ` echo secret` with a space at the beginning
! HISTCONTROL=ignorespace
!  echo secret
~ cmd /^echo|^keel|^ls/: There was no space at the beginning, so it is in the history.
# A recording
## rec > script
`script` opens a new shell and records it. Everything between the first line and `exit` goes into the log, with the time at both ends.
? `script` takes the name of the log. `-T` names the file for the timing.
? In the new shell, type `keel -host 198.51.100.81`, and then `exit`. It says "Script done."
? `script -T logs/day1.tm logs/day1.log`, then `keel -host 198.51.100.81`, then `exit`
! script -T logs/day1.tm logs/day1.log
! keel -host 198.51.100.81
! exit
~ if exists(/home/learner/northpier/logs/day1.log) && !has(/home/learner/northpier/logs/day1.log, /Script done on/): The recording is still running. Do what you want to show, and end it with `exit`.
~ if has(/home/learner/northpier/logs/day1.log, /Script done on/) && !exists(/home/learner/northpier/logs/day1.tm): There is a log, but no timing. Record it once more, with `-T logs/day1.tm`.
~ if has(/home/learner/northpier/logs/day1.log, /Script done on/) && !has(/home/learner/northpier/logs/day1.log, /443\/tcp/): The recording has ended without the scan. Record it again, and run `keel -host 198.51.100.81` before `exit`.
## play > script
A log is good for searching. A replay shows what somebody saw, in the same order and with the same pauses.
? `scriptreplay` needs both files: first the timing after `-T`, then the log.
? A number at the end makes it faster.
? `scriptreplay -T logs/day1.tm logs/day1.log 5`
! scriptreplay -T logs/day1.tm logs/day1.log 5
~ cmd /^scriptreplay [^-]/: Give the timing file with `-T`, then the log: `scriptreplay -T logs/day1.tm logs/day1.log`.
