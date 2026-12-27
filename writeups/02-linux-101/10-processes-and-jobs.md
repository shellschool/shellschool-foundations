# Processes, jobs and system health

See what is running and how full the machine is, stop what should not be, and keep long jobs alive after you leave.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/02-linux-101/10-processes-and-jobs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## See what is running

### 1. What is the process ID of the nginx master process?

Every running program has a number, its **PID**. `ps aux` lists all of them, and `| grep word` keeps the lines you want. The PID is in the second column.

- List everything, then keep only the lines about nginx.
- `ps aux | grep nginx` shows three of them. One says "master".

**Answer:** `934`

### 2. Draw the tree of processes

Every process was started by another one. `pstree` draws the family, with process 1 at the top.

```
pstree
```

### 3. Something is using almost a whole CPU core. What is it called?

`top` is a live list, with the busiest process first. It updates by itself until you press `q`.

- There is a live list with the busiest process first.
- Type `top`. Look at the first row, in the column COMMAND. Leave with `q`.

**Answer:** `reindex`

### 4. Which user started it?

Before you stop something, find out whose it is. It may be important to them. The USER column tells you.

- In the same list, look for the column USER.
- `ps aux | grep reindex` shows it too. The user is the first word.

**Answer:** `martin`

## Stop things

### 5. Stop it. A polite request will not be enough

`kill` sends a **signal**. The normal one asks politely, so the program can save its work. Some programs ignore it. `-9` cannot be ignored, because the kernel does it.

```
sudo kill -9 3301
```

### 6. Three copies of `oldsync` are left over from last week. Stop all of them with one command

Finding three PIDs by hand is slow. `pkill name` stops every process with that name. Check first with `pgrep -l name`, because it takes everything that matches.

```
pkill oldsync
```

## Run things in the background

### 7. Start `sleep 300` in the background, then list your jobs

A long command blocks your terminal. Put `&` at the end, and it runs in the background while you carry on. `sleep` does nothing for a number of seconds, so it is good for practice.

```
sleep 300 &
jobs
```

### 8. Start `sleep 200` normally, pause it with Ctrl+Z, and let it continue in the background

You forgot the `&`? Ctrl+Z pauses the program and gives you the prompt back. `bg` lets it continue in the background.

- `sleep 200`, Ctrl+Z, `bg`

### 9. Bring a job back with `fg` and end it with Ctrl+C

`fg` brings a background job back to the front, where Ctrl+C can reach it.

- Type `fg`, then press Ctrl+C.

### 10. Start `sleep 500` so that it survives when you log out

When you log out, your programs get a hang-up signal and stop. `nohup` protects them from it.

```
nohup sleep 500 &
```

### 11. Run something with a lower priority

A backup should not slow down everybody else. A higher **nice** value means "I can wait". 0 is normal, and 19 is the most patient.

```
nice -n 10 ls
```

## Is the machine healthy?

### 12. How full is the main disk, the one mounted on `/`?

A full disk breaks servers in strange ways, so check it early. `-h` makes the numbers readable. Look at the row whose last column is `/`.

- "df" stands for "disk free".
- `df -h` prints a table. The main disk is the row where the last column is only `/`.

**Answer:** `78`

### 13. Find out which folder in `/var` is the largest, and how much memory is free

`du` measures folders, and `-s` gives one total for each. For memory, look at **available** in `free`, not at free: Linux uses spare memory to speed up the disk, and gives it back when needed.

```
du -sh /var/* | sort -h
free -h
```
