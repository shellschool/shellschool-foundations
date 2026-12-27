# Read anything

Peek at huge logs without drowning in them, compare two versions, and read what is hidden in a program.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/04-reading-files) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Short and long files

### 1. Print `notes.txt` with line numbers

`cat` prints a whole file at once, which is fine when it is short. Numbered lines help when you want to tell somebody where to look.

```
cat -n notes.txt
```

### 2. Show only the first 5 lines of `/var/log/auth.log`

Logs can be millions of lines long. `head` shows only the beginning, and `-n` sets how many lines. For example, `head -n 20 file`.

```
head -n 5 /var/log/auth.log
```

### 3. Show only the last 3 lines of `/var/log/auth.log`

New lines are added at the end of a log, so the end is usually what matters. `tail` works just like `head`.

```
tail -n 3 /var/log/auth.log
```

### 4. How many lines does `/var/log/syslog` have?

`wc` stands for word count. It prints lines, words and bytes, in that order. With `-l` you get only the lines.

- "wc" stands for word count, but it counts lines as well.
- With `-l` it prints only the number of lines.

**Answer:** `340`

## Move around in a log

### 5. Open `/var/log/syslog` in `less`. Search for ERROR, jump to the end, then leave

`less` opens a file without loading all of it, so even a huge log opens at once. The manual pages use it too, so you already know some of the keys.

- `/ERROR` and Enter, then Shift+G, then `q`.

### 6. Follow the log live with `tail -f`, then stop

`tail -f` keeps running and shows new lines as they arrive. It is perfect for watching a log while you test something. It never ends by itself, so stop it with Ctrl+C.

- Type `tail -f /var/log/syslog`.
- After a moment, press Ctrl+C.

## Compare

### 7. The ssh settings changed between Monday and Tuesday. Which setting?

`diff` prints only the lines that are different. A line with `<` comes from the first file, and one with `>` from the second.

- Look at what is in the folder first: `ls configs`.
- `diff` needs both files, the older one first. It prints only what is different.

**Answer:** `PermitRootLogin`

## Look inside a program

### 8. Look at the first bytes of `configs/updater` in hex

A program is not text, so `cat` would fill the screen with nonsense. `xxd` shows the bytes safely. Add `| head` to see only the first lines.

```
xxd configs/updater | head
```

### 9. Find the flag inside that program without running it

`strings` prints only the readable parts of a file. It is often the first thing an analyst does with an unknown program, because nothing gets executed.

- You need only the parts that people can read.
- There is a command with exactly that name: `strings`. It does not start the program.

**Answer:** `SHELLSCHOOL{strings_tell_tales}`

### 10. Print the end of a file first, using `tac`

`tac` is `cat` backwards: last line first. It is handy when the newest entries are at the bottom.

```
tac notes.txt
```
