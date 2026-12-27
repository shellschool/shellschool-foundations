# The terminal as a workplace

You will spend more time in the terminal than in any other window. With three tools it becomes a workplace: **tmux** keeps your work alive and shows several things at once, the **history** remembers what you typed and when, and **script** records the rest. Together they answer the question that every client asks some day: what exactly did you do at ten past two?

## What you'll learn

- How to work with sessions, windows and panes in tmux
- How to leave a running job and come back to it
- How to give your history a clock, and how to keep passwords out of it
- How to record a session, and play it again

## tmux: a terminal that stays

Normally, programs belong to the terminal in which you started them. Close it, or lose the connection to a server, and they are gone. `tmux` puts itself in between: the programs run in a **session** that lives on that computer, and your terminal only looks at it.

| Word | What it is |
|---|---|
| **Session** | a workplace with a name, for example one for each client |
| **Window** | like a tab. It fills the whole terminal |
| **Pane** | a part of a window. Two shells side by side |
| **Detach** | leave the session. Everything in it goes on |
| **Attach** | look at it again, also from another computer |

```bash
tmux new -s northpier       # start, with a name
tmux ls                     # which sessions are there?
tmux attach -t northpier    # go back
tmux kill-session -t northpier
```

The green line at the bottom shows the name of the session, the windows, and the clock.

### The keys

Every key of tmux begins with the **prefix**: press `Ctrl+b`, let go, then press one more key.

| Key after `Ctrl+b` | What it does |
|---|---|
| `%` | split into left and right |
| `"` | split into top and bottom |
| arrow keys | go to the pane in this direction |
| `z` | make this pane big, and small again |
| `x` | close this pane |
| `c` | new window |
| `,` | give the window a name |
| `n`, `p`, `0` to `9` | next, previous, this window |
| `d` | detach |
| `[` | scroll back (copy mode). `q` leaves it |
| `?` | list of all keys |

All of it also exists as a command: `tmux split-window -h`, `tmux new-window -n notes`, `tmux detach`. On a phone or tablet, this lab shows a button for `Ctrl+b` under the terminal.

Copy mode: with the arrow keys and Page Up you walk through the old output. `Ctrl+r` searches backwards.

### Your own settings

`~/.tmux.conf` is read when the tmux server starts:

```
set -g mouse on
set -g history-limit 50000
```

With the mouse on, you can click into panes and scroll with the wheel. The second line lets each pane remember 50000 lines instead of 2000. If tmux is running already, tell it: `tmux source-file ~/.tmux.conf`. For panes that are open already, the new limit does not count.

## A log of everything

A tester writes down what he does, and lets the computer do most of the writing.

### pipe-pane

```bash
tmux pipe-pane -o 'cat >> ~/northpier/logs/pane.log'
```

From now on, everything that appears in this pane also goes into the file. The same command once more ends it.

### script

`script` starts a new shell and records it until you type `exit`:

```bash
script -T logs/day1.tm logs/day1.log
...
exit
scriptreplay -T logs/day1.tm logs/day1.log 5
```

The log has a first and a last line with date and time zone. With the timing file (`-T`), `scriptreplay` shows the session again, here five times faster. That is good for training, and for the question "what did you see at that moment?"

Both files contain **everything that was printed**: also passwords and data of the client. So they belong into the encrypted folder of this client, and they are deleted with it. See lab 11.

## A history with a clock

Bash remembers your commands in `~/.bash_history`, but not when. One line changes that:

```bash
export HISTTIMEFORMAT='%F %T '
```

`%F` is the date, `%T` the time. `history` now prints them, and in the file, a line with a number stands above each command. That number is **Unix time**: the seconds since 1 January 1970, in UTC. `date` translates it:

```bash
date -u -d @1794921002
```

Commands that ran before you set the variable have no time of their own.

Other useful settings for `~/.bashrc`:

| Line | Meaning |
|---|---|
| `HISTSIZE=100000`, `HISTFILESIZE=200000` | remember more |
| `HISTCONTROL=ignorespace` | do not store commands that begin with a space |
| `PROMPT_COMMAND='history -a'` | write each command to the file at once, not only at the end |

### Secrets do not belong into a command line

`mysql -pSummer2026` stands in the history, in the log, and for a moment in the list of processes, which other users can read. Better: let the program ask, or take the password from a manager, as in lab 10. If there is no other way, a space in front and `HISTCONTROL=ignorespace` keep it at least out of the history. Log files still have it.

## One clock

Agree on one time zone with the client before the test, best **UTC**, and write it into every log. `date -u` shows it. A log in Bristol and a server in Berlin differ by one hour all year, because both change their clocks in the same night. A server in New York is five hours behind Bristol, but only four hours for about three weeks in March and one week at the end of October, because the United States changes on other days.

## Walkthrough

1. `tmux new -s northpier`.
2. `Ctrl+b %`.
3. `Ctrl+b c`, then `Ctrl+b ,` and the name.
4. `./probe.sh`, then `Ctrl+b d`.
5. `tmux ls`.
6. `tmux attach -t northpier`.
7. `Ctrl+b [`, Page Up, `q`.
8. Write `~/.tmux.conf`, and `tmux source-file ~/.tmux.conf`.
9. `tmux pipe-pane`, then `keel`.
10. Find the number above the command, and give it to `date`.
11. `HISTTIMEFORMAT` in `~/.bashrc`.
12. `HISTCONTROL=ignorespace`, and a command with a space in front.
13. `script -T`, `keel`, `exit`.
14. `scriptreplay`.

## Further reading

- [tmux, Getting Started](https://github.com/tmux/tmux/wiki/Getting-Started)
- [GNU Bash manual: Bash History Facilities](https://www.gnu.org/software/bash/manual/html_node/Bash-History-Facilities.html)
- [script(1)](https://man7.org/linux/man-pages/man1/script.1.html) and [scriptreplay(1)](https://man7.org/linux/man-pages/man1/scriptreplay.1.html)
