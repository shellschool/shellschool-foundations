# Meet the shell

## What you'll learn
- How to read a prompt and build a command
- Where to find help for any command
- The keys that save the most time

## What is a shell?
The **terminal** is the window. The **shell** is the program inside it that reads what you type, starts other programs and shows you what they say. On most Linux systems that shell is **bash**.

It looks old. It is still the fastest way to tell a computer exactly what you want, and it works the same on a server on the other side of the world.

## Reading the prompt
`learner@files01:~$` tells you four things: who you are, which computer you are on, which folder you are in (`~` means your home), and that you are a normal user (`$`). Root gets `#`.

## Shape of a command
`command  options  arguments`

`ls -l /etc` runs `ls`, with the option `-l` (long listing), on the argument `/etc`. Short options can be joined: `ls -l -a` is the same as `ls -la`. Long ones use two dashes: `ls --all`.

## Commands in this lab
| Command | Does |
|---|---|
| `whoami` | Prints your user name |
| `hostname` | Prints the computer's name |
| `uname -a` | Prints the kernel version and more |
| `uptime` | How long it has been running, and how busy it is |
| `date`, `cal` | The time, and a calendar |
| `echo` | Prints its arguments |
| `history` | Everything you typed |
| `clear` | Empties the screen |
| `exit` | Leaves the shell |

## Getting help
- `man ls` opens the full manual. `q` leaves, `/word` searches, `n` jumps to the next match.
- `ls --help` prints a short version.
- `whatis ls` gives one line.
- `apropos copy` searches all manuals when you do not know the name.
- `type cd` tells you whether something is a program or part of the shell itself.

## Keys worth learning today
| Key | Does |
|---|---|
| `Tab` | Completes a name. Twice shows the choices |
| `↑` `↓` | Older and newer commands |
| `Ctrl+C` | Stops the running program |
| `Ctrl+L` | Clears the screen |
| `Ctrl+A`, `Ctrl+E` | Start and end of the line |
| `Ctrl+U`, `Ctrl+K` | Cut everything before or after the cursor |
| `Ctrl+R` | Search your history |
| `!!` | The last command, as in `sudo !!` |

## Walkthrough
1. `whoami`, then `hostname`: files01.
2. `uptime`: up 41 days.
3. `cal 12 2026`: the 25th is a Friday.
4. `echo hello`.
5. `man ls`: the option is `-S`. Press `q`.
6. `apropos checksum`.
7. Type `cat wel`, press Tab, press Enter.
8. Press the up arrow, then Enter.
9. `yes`, then Ctrl+C.
10. `history`, then `clear`.

## Further reading
- [GNU Bash manual](https://www.gnu.org/software/bash/manual/)
