# The terminal as a workplace

Split the terminal, leave a job running and come back to it, put times into your history, and record a session so that you can prove what you did.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/32-toolkit/06-terminal) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## A workplace with panes

### 1. Start a tmux session with the name `northpier`

A session is a workplace with a name. One for each client is a good rule, because then you never type a command for one of them into the window of another.

```
tmux new -s northpier
```

### 2. Split the window into two panes side by side

Two shells next to each other: on the left the job, on the right your questions. Press `Ctrl+b`, **let go**, and then `%`.

```
tmux split-window -h
```

### 3. Open a second window with the name `notes`

A **window** in tmux is like a tab. The line at the bottom shows them all, and a star marks the one that you see.

```
tmux new-window -n notes
```

### 4. Start `./probe.sh` in one pane, and leave the session with `Ctrl+b d` while it is working

Now the reason why everybody uses tmux. Start something that takes time, and go away.

```
./probe.sh
tmux detach
```

### 5. You are outside now. List the sessions. How many windows does `northpier` have?

You see the normal prompt again. The session still exists, only nobody looks at it.

- `tmux ls` lists all sessions, with the number of windows.
- If you followed the tasks, there is one with the shells and one called notes.

**Answer:** `2`

### 6. Go back into the session. Is your job still there?

In real life, there would be a night, or a train journey, between leaving and coming back. You could even come from another computer, with ssh.

```
tmux attach -t northpier
```

### 7. Scroll back in the pane with the job: open the copy mode with `Ctrl+b [`, use the arrow or page keys, and leave it with `q`

Long output runs out of the top of the pane. In **copy mode**, the keys no longer write into the shell. They move the view.

- Leave it with `q`.
- If your terminal does not react to typing, you are probably still in copy mode.

### 8. Write a file `~/.tmux.conf`: the mouse on, and 50000 lines of memory for each pane. Then let tmux read it

Two settings that nearly everybody wants. tmux reads the file when it starts, and yours is running already, so tell it.

```
printf 'set -g mouse on\nset -g history-limit 50000\n' > ~/.tmux.conf
tmux source-file ~/.tmux.conf
```

## What did we do, and when?

### 9. Let tmux write everything from this pane into `~/northpier/logs/pane.log`. Then run `keel -host 198.51.100.80`

From this moment, the pane has a witness: what appears on the screen also goes into a file. Do that at the beginning of a test, not when somebody asks.

```
tmux pipe-pane -o 'cat >> ~/northpier/logs/pane.log'
keel -host 198.51.100.80
```

### 10. The client asks when Simon has scanned `198.51.100.81`. His history is in `simon_history`, with the time as a number above each command. What time was it, in UTC?

Because Simon had set the time format, his history has a number above every command: **Unix time**, the seconds since 1970, in UTC.

- `cat simon_history`, and find the command with 198.51.100.81. The number stands above it.
- `date` translates it. `-u` means UTC, and `-d @NUMBER` gives the time.

**Answer:** `14:09`

### 11. Give your own history date and time: set `HISTTIMEFORMAT` in `~/.bashrc`, read the file again, and look at `history`

Now you. Without this line, your history knows what you did, but not when, and half of its value is gone.

```
echo "export HISTTIMEFORMAT='%F %T '" >> ~/.bashrc
source ~/.bashrc
history 5
```

### 12. A password in a command would now be stored for years. Set `HISTCONTROL=ignorespace` and run a command that begins with a **space**, so that it is not kept

The best way is not to have a password in a command at all. For the rare case that there is no other way, this setting helps.

```
HISTCONTROL=ignorespace
 echo secret
```

## A recording

### 13. Record a session: start `script` with the log file `logs/day1.log` and a timing file `logs/day1.tm`, run `keel -host 198.51.100.81`, and leave with `exit`

`script` opens a new shell and records it. Everything between the first line and `exit` goes into the log, with the time at both ends.

```
script -T logs/day1.tm logs/day1.log
keel -host 198.51.100.81
exit
```

### 14. Play the recording back with `scriptreplay`

A log is good for searching. A replay shows what somebody saw, in the same order and with the same pauses.

```
scriptreplay -T logs/day1.tm logs/day1.log 5
```
