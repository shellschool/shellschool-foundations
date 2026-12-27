# grep in depth

The booking service crashed this morning, and there is a stranger in the logs of three servers. Find the cause and every trace, with one tool and the right options.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/04-grep) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The right lines

### 1. How many lines of `app01/booking.log` contain the word error, in any spelling?

Programs do not agree on how to write "error". This log has ERROR, Error and errors. If you search for only one of them, you miss the others and draw the wrong conclusion.

- One option counts, another one ignores upper and lower case.
- `-c` and `-i`. You can write them together.

**Answer:** `53`

### 2. Show `app01/booking.ini` without comments and empty lines. Which port does the service really use?

Half of a configuration is comments, and some old settings are only switched off, not deleted. `-v` turns the search around: you see what counts and nothing else.

- You want all lines that do **not** begin with `#` or `;` and are not empty.
- `-v` turns it around. `^[#;]` is a comment, `^$` an empty line. Join them with `|`.

**Answer:** `3000`

### 3. How many lines of `booking.log` mention berth 4? Not berth 41 or 48

"berth 4" is also the beginning of "berth 41". `-w` demands that the match stands alone, with no letter or digit next to it. This is a common mistake with short numbers and with addresses.

- There is an option for whole words.
- It is `-w`. Put the text in quotes, because it contains a space.

**Answer:** `27`

## What happened at 06:10?

### 4. The service stopped with the word `FATAL`. In which line of `booking.log`?

Programs write FATAL when they give up. A line number helps you to find the place again, in an editor or in a report.

- One option adds the number of the line.
- `-n`, for number.

**Answer:** `526`

### 5. Look at the three lines before it. Which setting had somebody changed?

The cause stands before the crash. With `-B 3` you see three more lines. Read them as a story: what changed, what was the first problem, what came next?

- B stands for before.
- `grep -B 3 FATAL app01/booking.log`. The first line of the result tells who changed what.

**Answer:** `pool_size`

### 6. And the lines after it: in which file did the program stop? Give the first one

Below the message stands a stack trace: the functions that were active, the innermost first. For a developer, the first line is worth more than the whole rest of the log.

- A stands for after.
- `grep -A 3 FATAL app01/booking.log`. Look at the first line that begins with at.

**Answer:** `pool.js`

### 7. How many lines contain exactly the text `price[eur]`?

As a pattern, `price[eur]` means: price, and then **one** of the letters e, u or r. So it finds nothing here. `-F` switches all special meanings off.

- Try it without an option first. Nothing? Then tell grep that this is not a pattern.
- `-F` stands for fixed string. Quotes are needed for the shell.

**Answer:** `22`

## The stranger

### 8. The stranger came from 198.51.100.201. In how many files below `~/srv-logs` does this address appear?

You have one address, and you do not know which systems it has touched. A search through the whole folder answers that in a second. `-l` shows only names, so that you are not flooded with lines.

- One option goes into all folders, another one prints only the names.
- `grep -rl 198.51.100.201 .` The dot at the end means: this folder.

**Answer:** `4`

### 9. Paige says that a password lies around in an `.ini` file. Search only files of this kind. What is the active password?

Passwords in configuration files are among the first things that an intruder searches for, with exactly this command. So search first. `--include` limits the search to certain names.

- `--include='*.ini'` with `-r`.
- `grep -r --include='*.ini' password .` shows two lines. One of them is a comment.

**Answer:** `Crane-Lantern-58`

### 10. `~/iocs.txt` is a list of known bad signs. Search all logs for the whole list at once. How many of the six signs appear?

Such lists come from other companies, authorities or your own tools. `-f` reads all patterns from the file. `-o` prints only what was found, `-h` leaves out the file names, and then you can count.

- You need `-f` for the list, and `-F`, because addresses are full of dots.
- `grep -rhoFf ~/iocs.txt .` prints every hit. `sort | uniq -c` sums them up.

**Answer:** `2`

### 11. Yesterday's log is packed: `app01/booking.log.1.gz`. How many warnings (`WARN`) does it contain?

Logs are packed after a day. If you search only the newest file, you see only the newest part of the story. `zgrep` unpacks in memory and then does the same as grep.

- grep for packed files has one letter more.
- `zgrep` knows all options of grep, also `-c`.

**Answer:** `28`

## Keep it, and automate it

### 12. Save every line about 198.51.100.201 from the web server's `access.log` to `~/stranger.log`

In an investigation, you save the raw lines about a suspect in one file. Others can check your work with it, and later you can cut it into columns.

```
grep -F 198.51.100.201 web01/access.log > ~/stranger.log
```

### 13. Write a script `~/check.sh` that prints `ALARM` if the address is in the log that you give it, and `clean` if not. It must not print the lines

Now nobody has to look any more. `-q` stays silent and only answers yes or no. In the next months, you will write many small checks like this one.

```
printf '%s\n' '#!/bin/bash' 'if grep -qF "198.51.100.201" "$1"; then' '    echo ALARM' 'else' '    echo clean' 'fi' > ~/check.sh
chmod +x ~/check.sh
~/check.sh gw01/auth.log
~/check.sh app01/booking.log
```
