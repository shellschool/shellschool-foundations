# Pipes and redirection

Join small commands into tools nobody has written yet, and decide where every byte goes.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/07-pipes-and-redirection) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Send output to files

### 1. Save the date in a file called `log.txt`

Normally a command prints to the screen. `>` sends that text into a file instead. Nothing appears on the screen, and that is correct. For example, `ls > list.txt`.

```
date > log.txt
```

### 2. Add the output of `uptime` below it

A single `>` always starts the file again from empty. Two of them, `>>`, add to the end. Mixing them up is a classic way to lose a file.

```
uptime >> log.txt
```

### 3. Feed `hosts.txt` into `sort` with `<`

`<` works in the other direction. The program reads the file as if you had typed it.

```
sort < hosts.txt
```

## Errors travel separately

### 4. Search `/etc` with `find` and throw only the error messages away

Results and errors both appear on your screen, but they travel on different channels: 1 for results and 2 for errors. So you can throw away just one of them. `/dev/null` is a bin that never fills up.

```
find /etc -name '*.conf' 2>/dev/null
```

### 5. Save the output and the errors of `ls /etc /nope` in `both.txt`

To put both in one file, send the output there first, then say that 2 should go to the same place as 1: `2>&1`. The order matters.

```
ls /etc /nope > both.txt 2>&1
```

## Connect commands

### 6. How many lines does `ls /etc` print? Let another command count them

The **pipe** `|` sends the output of one command straight into the next. Small tools become big ones this way. You know a command that counts lines.

- Which command counts lines? You used it in lab 4.
- Put the pipe `|` between the two commands.

**Answer:** `27`

### 7. Which host appears most often in `hosts.txt`? Count with a pipeline

`uniq -c` counts repeated lines, but only when they are next to each other. So `sort` comes first. A second `sort -rn` puts the largest number at the top.

- Think in steps: bring equal names together, count them, put the largest first.
- `sort` brings them together, `uniq -c` counts, and `sort -rn` sorts by number, largest first.

**Answer:** `web01`

### 8. See the sorted list and save it to `sorted.txt` at the same time

`tee` is named after the T-shaped pipe that plumbers use. What flows through goes to the screen and into a file at the same time.

```
sort hosts.txt | tee sorted.txt
```

## Join them

### 9. Make a folder `out` and go into it, but only if making it worked

`&&` runs the second command only if the first one worked. That prevents nasty surprises, such as deleting files in the wrong folder.

```
mkdir out && cd out
```

### 10. Print a sentence that contains the output of `whoami`

`$(command)` is replaced by whatever that command prints. For example, `echo "Today is $(date)"`. Use double quotes, because single quotes switch it off.

```
echo "I am $(whoami)"
```

### 11. `old-reports.txt` lists files to delete. Delete them all with `xargs`

`rm` does not read a list from a pipe. `xargs` helps: it takes the lines and puts them behind the command as arguments. Try it with `echo` first to see what would run.

```
cd
cat old-reports.txt | xargs rm
```
