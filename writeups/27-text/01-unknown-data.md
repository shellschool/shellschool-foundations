# Look at unknown data

Seven systems sent you seven files. Find out what each one really is, repair the encodings and line ends, and catch a login name that only looks right.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/27-text/01-unknown-data) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## What is it?

### 1. Ask the computer what all the files are. One of them is not text at all. Which one?

Names lie, bytes do not. `file` looks at the content and tells you what it is. Do this first with everything you receive, so that you do not waste time on a tool that cannot read the file.

- You are in the folder `~/inbox`. The command is called like the thing that it examines.
- `file *` examines everything in this folder. Look for the one that does not contain the word text.

**Answer:** `camera.dat`

### 2. How many lines does `door.log` have?

A size in lines tells you which tool fits. A few hundred lines you can read, a few million you can only query.

- One small command counts lines, words and bytes.
- `wc` with the option for lines, and the name of the file.

**Answer:** `404`

### 3. Look at the beginning and the end of `door.log`. When was the last event?

The first and the last line show which time a log covers. If the end is missing, your search will find nothing there, and you would believe that nothing happened.

- Two commands: one shows the top, the other one the bottom.
- `head -n 3 door.log` and `tail -n 3 door.log`.

**Answer:** `2026-11-18 08:59:32`

### 4. `camera.dat` is packed. Read it without unpacking it. At what time did somebody tamper with a camera?

Old logs are packed to save space. `zcat` prints the content, and a pipe hands it to `grep`. Nothing is unpacked on the disk, and the original stays untouched.

- `cat` for packed files is called `zcat`.
- Send its output to `grep`, and search for the word tamper.

**Answer:** `00:58:12`

## Line ends and encodings

### 5. One file has Windows line ends, and a script reads `05:30` as `05:30` plus something invisible. Make them visible

Windows ends each line with two characters, Linux with one. The extra one, a carriage return, sticks to the last word. You cannot see it with `cat`, but `cat -A` prints it as `^M`.

```
cat -A gates.txt
```

### 6. Repair it: write a version with Unix line ends to `~/clean/gates.txt`

Now remove the carriage returns, but do not touch the original. `dos2unix -n` reads one file and writes another one. `tr -d '\r'` does the same on a system without that tool.

```
mkdir -p ~/clean
dos2unix -n gates.txt ~/clean/gates.txt
```

### 7. `grep ZONE alarm.txt` finds nothing, although you can see the word. Convert the file to UTF-8, as `~/clean/alarm.txt`

In UTF-16, each letter has two bytes, and for English text every second one is zero. grep searches for Z, O, N, E next to each other, and between them stand zeros. So convert first, search later.

```
iconv -f UTF-16 -t UTF-8 alarm.txt > ~/clean/alarm.txt
```

### 8. Now search it. Which code silenced the alarm?

Now it is normal text, and grep works. Always search in the converted copy.

- Search in `~/clean/alarm.txt` for the word CODE.
- `grep CODE ~/clean/alarm.txt`

**Answer:** `0419`

### 9. The visitor list shows black question marks. Convert it to UTF-8 as `~/clean/visitors.csv`, so that every name is right

A black question mark means: this byte is not valid UTF-8. `file` says ISO-8859, and the file comes from a Windows program, so Windows-1252 is a good guess. If the names look right afterwards, the guess was right.

```
iconv -f WINDOWS-1252 -t UTF-8 visitors.csv > ~/clean/visitors.csv
cat ~/clean/visitors.csv
```

## What nobody sees

### 10. `grep '^id' staff.csv` finds nothing, although the first line starts with id. Which three bytes stand before it?

Some Windows programs mark UTF-8 files with three invisible bytes at the start. For a program, the first column is then not called `id`. This is a classic reason for "column not found".

- `file staff.csv` already gives you a clue. Now look at the bytes themselves.
- `head -c 3` takes the first three bytes. Send them to `xxd`.

**Answer:** `ef bb bf`

### 11. Write the staff list without these three bytes to `~/clean/staff.csv`

You know that exactly three bytes are too many. `tail -c +4` prints everything from byte 4 on. `sed` and `dos2unix` can do it too.

```
tail -c +4 staff.csv > ~/clean/staff.csv
```

### 12. The staff list has two accounts for Mary Oakley. One of the login names contains a letter that is not a normal a. What is the id of that account?

Unicode has letters that look the same but are different characters. Whoever creates an account `mary` with a foreign a can hide behind the real Mary. A search for everything outside ASCII brings it to light.

- Search the staff list for characters that are not ASCII. The lesson has the pattern.
- `grep -nP '[^\x00-\x7F]' staff.csv`. Line 1 may also appear, because of the BOM.

**Answer:** `108`

### 13. `sort devices.txt | uniq -c` counts `harbour-guest` twice. What is different? Name the character at the end of some lines

For a computer, `harbour-guest` and `harbour-guest` plus a space are two different texts. Such spaces come from copying and from sloppy exports, and they spoil every count.

- Look at the ends of the lines, as you did with gates.txt.
- `cat -A devices.txt`. What stands between the last letter and the `$`?

**Answer:** `space`

### 14. Which character separates the columns in `tracking.txt`?

Before you cut columns, you must know what stands between them. Several spaces and a tab look the same on the screen, but not for `cut` or a spreadsheet.

- The same option of `cat` shows it.
- `cat -A tracking.txt` shows `^I` between the columns.

**Answer:** `tab`
