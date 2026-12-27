# Make, move and remove

Turn a messy inbox into a tidy case folder, and handle the file names that trip everyone up.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/03-files-and-folders) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Build a case folder

### 1. In your home, make a folder `case` with `logs`, `notes` and `evidence` inside

`mkdir` makes folders. With `-p` it also makes the ones above if they are missing. Braces write out several names at once: `mkdir -p trip/{maps,photos}` makes both inside `trip`.

```
cd
mkdir -p case/{logs,notes,evidence}
```

### 2. Create an empty file `case/notes/day1.txt`

`touch` creates an empty file, or updates the date of one that exists. Give it the path where the file should be.

```
touch case/notes/day1.txt
```

### 3. Copy all three log files from `inbox` to `case/logs` in one command

`cp` copies. First what, then where. A **wildcard** saves typing: `*.txt` stands for every name that ends in .txt. Try `echo inbox/*.log` first to see what it will match.

```
cp inbox/*.log case/logs/
```

### 4. Move `photo.jpg` to `case/evidence` and name it `door.jpg`

`mv` moves a file. If the target ends in a new name, it is renamed on the way. Moving and renaming are the same thing to Linux.

```
mv inbox/photo.jpg case/evidence/door.jpg
```

## Tricky names

### 5. Copy the file with a space in its name to `case/notes`

The shell splits a line at every space, so `my file.txt` looks like two names. Quotes keep it together: `"my file.txt"`. The Tab key also does this for you.

```
cp "inbox/meeting notes.txt" case/notes/
```

### 6. `inbox/mystery` has no ending. What kind of picture is it?

The ending of a name proves nothing. `file` looks at the first bytes and tells you what is really inside.

- There is a command that looks inside and tells you the type. Its name is very simple.
- It is called `file`. Give it the path to the mystery.

**Answer:** `PNG`

### 7. Remove the empty folder with `rmdir`, and `inbox/tmp` with everything in it

`rmdir` only removes empty folders, which makes it safe. `rm -r` removes a folder and everything in it, with no undo. Look with `ls` before you use it.

```
rmdir inbox/empty
rm -r inbox/tmp
```

### 8. Delete the file called `-old.txt`

Options start with a dash, so `rm` takes this name for an option. Give it a path in front of the name, or write `--` first, which means "no more options".

```
rm inbox/-old.txt
```

## Two names, one file

### 9. Make a link called `today` in your home that points to `case/notes/day1.txt`

A **symbolic link** is a signpost that points to another file. Write the target first, then the name of the link: `ln -s /var/log logs`.

```
cd
ln -s case/notes/day1.txt today
```

### 10. Give `case/logs/door.log` a second name, `case/evidence/door.log`, with a hard link

A **hard link** is a second name for the same data. Both names are equal, and the data stays until the last name is gone. It is the same command, without `-s`.

```
ln case/logs/door.log case/evidence/door.log
```

### 11. Copy the whole `case` folder to `case-backup`

`cp` skips folders unless you say `-r`, for **recursive**: the folder and everything below it. Make a copy like this before you change something important.

```
cp -r case case-backup
```
