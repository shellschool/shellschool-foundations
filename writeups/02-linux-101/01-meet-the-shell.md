# Meet the shell

Your first commands, how to get help for any command, and the keys that make you fast.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/01-meet-the-shell) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Your first commands

### 1. Ask the computer who you are

The **terminal** is a window where you type **commands**. Type one word, press Enter, and the computer answers on the next line. That is all there is to it. Click inside the black window first.

```
whoami
```

### 2. What is this computer called?

Every computer on a network has a name. The prompt shows it as well: the word between `@` and `:`.

- "Host" is an old word for a computer on a network.
- Type `hostname`, or look at the prompt: the name is between the @ and the colon.

**Answer:** `files01`

### 3. How many days has it been running?

Servers often run for weeks without a restart. `uptime` prints the time now, then how long the computer has been on, then how busy it is.

- Run `uptime` and find the word "up".
- The line looks like this: time, "up", days, hours, users, load. You want the number right after "up".

**Answer:** `41`

### 4. Which weekday is 25 December 2026?

Words after a command are its **arguments**: they say what to work on. `cal 3 2027` shows March 2027. The columns start with Sunday.

- `cal` alone shows this month. Give it the month and the year you want.
- Type `cal 12 2026`. Find 25, then go straight up to the name of the day. The first column is Sunday.

**Answer:** `Friday`

### 5. Make the computer say your name

`echo` simply repeats its arguments. It looks useless today. Later you will use it to write files and to see what a script is doing.

```
echo good morning
```

## Find help

### 6. Read the manual for `ls`. Which option sorts by size?

Nobody remembers every option. `man` opens the **manual** for a command. Move with the arrow keys, type `/` and a word to search, and press `q` to leave.

- You are looking for a word like "largest" in the list of options.
- Type `man ls`. Inside the manual, type `/largest` and press Enter to jump there. Press `q` to leave.

**Answer:** `-S`

### 7. You need a checksum, but do not know the command. Search the manuals

Often you know what you want, but not what it is called. `apropos` searches the short description of every manual for a word.

```
apropos checksum
```

## Get faster

### 8. Read welcome.txt without typing the whole name

Tab finishes names for you. Type the first letters, press Tab, and the shell fills in the rest. It is faster and prevents typing mistakes. `cat` prints a file.

- `cat wel`, Tab, Enter.
- If nothing happens after Tab, press it again: it shows you the choices.

### 9. Bring back an old command with the up arrow and run it

The shell remembers what you typed. The up arrow steps back through it, and the down arrow steps forward again.

- Press the up arrow until you see a command you like, then press Enter.

### 10. Run `yes`, then stop it

Some programs never end by themselves. Ctrl+C asks the running program to stop. It is the most useful key combination in this course.

- `yes`, Enter, then Ctrl+C.
- You see `^C`, and the prompt comes back.
- This works for almost every program.

### 11. List everything you typed, then clear the screen

`history` lists every command you typed, with numbers. Attackers read this list too, so never type a password as part of a command.

```
history
clear
```
