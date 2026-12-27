# Why is this server so slow?

Everybody complains, and nobody knows why. Find out whether it is the processor, the memory or the disk, and help without switching anything off.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/10-performance) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Is it the processor?

### 1. How many processor cores does the server have?

A **core** is one worker inside the processor. Two programs can really run at the same time only if there are two cores. You need this number before the others make sense.

- There is a short command for it. It means "number of processors".
- `nproc`

**Answer:** `4`

### 2. Compare the three numbers of the load average. Is the problem growing or going away?

`uptime` shows how many programs run or wait, as an average of the last 1, 5 and 15 minutes. So you can look into the past with it: the last number is the oldest.

- Type `uptime`, and look at the three numbers at the end.
- Is the first number, for the last minute, larger or smaller than the third one, for the last 15 minutes?

**Answer:** `growing`

### 3. Which program uses the most processor time?

You know that the load is above 4, so programs are waiting in a queue. Now find out who stands in front. `top` shows it live, and `ps` can sort.

- `top` sorts by processor use from the start. Leave it with `q`.
- Or `ps aux --sort=-%cpu | head -3`. The minus sign means: the largest first.

**Answer:** `tide-model`

### 4. Paige needs the result, so do not stop it. Let it wait politely for everybody else

The **nice value** says how politely a program waits. With 19, it takes only what nobody else wants. Paige's calculation goes on, and the others do not notice it. It belongs to Paige, so you need root rights.

```
sudo renice -n 19 -p 51207
```

## Is it the disk?

### 5. Run `vmstat 1 3`. A column shows how long the processor only waits for disks. What is it called?

`vmstat` puts everything on one line. The part on the right is about the processor: how much it works, how much it does nothing, and how much it can only wait for data from a disk.

- Run `vmstat 1 3`, and look at the header of the last columns: us, sy, id ...
- One of them is short for "wait".

**Answer:** `wa`

### 6. Which disk is nearly always busy?

There are two disks, and only one has a problem. `iostat -x` shows a line for each. The column **%util** tells you how much of the time the disk was busy.

- Type `iostat -x`, and look at the last column.
- One disk has a value near 100.

**Answer:** `vdb`

### 7. Which program writes so much to it?

Now find the program behind it. `iotop` is like `top`, but for disks. It needs root. The options `-bon1` mean: as text, only active programs, one time.

- `sudo iotop -bon1`
- The program with the largest number under DISK WRITE stands at the top.

**Answer:** `photo-dedup`

### 8. Let it write only when nobody else needs the disk

Disks have a queue as well. In the class **idle**, a program may use the disk only when nobody else wants to. The photos can wait until lunch.

```
sudo ionice -c 3 -p 51388
```

## Is it the memory?

### 9. Which program uses the most memory?

`free -h` shows that hardly anything is available, and that more than 1 GB is in the slow swap space. So who takes it all? In `ps`, the column **RSS** is the real memory of a program.

- Sort like before, but by memory: `--sort=-rss`.
- `ps aux --sort=-rss | head -3`

**Answer:** `berth-cache`

### 10. In the night, the memory was full. Which program did the kernel kill?

When memory and swap are full, the kernel ends one program to save the rest. That is the **OOM killer**, for "out of memory". It writes its decision into the kernel log.

- `journalctl -k` shows only messages of the kernel.
- `journalctl -k | grep -i killed`. The name stands in brackets.

**Answer:** `crane-feed`

### 11. It was the wrong one! Give `berth-cache` at most `512M` of memory, and restart it

The guilty one needs a box. With **MemoryMax**, systemd makes sure that this service never gets more. If it wants more, only this service suffers. `systemctl edit` writes a small extra file, so the next update does not delete your change.

```
sudo mkdir -p /etc/systemd/system/berth-cache.service.d
printf '[Service]\nMemoryMax=512M\n' | sudo tee /etc/systemd/system/berth-cache.service.d/override.conf
sudo systemctl daemon-reload
sudo systemctl restart berth-cache
```

## Programs that hang

### 12. `crane-feed` runs, but does nothing. Look at what it asks the kernel. Which file is in its way?

systemd says that crane-feed is active, but no data arrives. Watch what it asks the kernel, with `strace`. If the same two lines come again and again, the program is stuck there. Stop with Ctrl+C.

- You need its process ID: `pgrep crane-feed`. And you need root rights.
- `sudo strace -p $(pgrep crane-feed)`. Which file does it try to open, and gets the answer "File exists"?

**Answer:** `/run/crane/feed.lock`

### 13. Its owner died in the night. Remove the file, and restart the service

A **lock file** means: "I am working here, please wait". The program that made it was killed in the night, so it never cleaned up. The number inside is its process ID. Always check that it is really dead, before you remove a lock.

```
sudo rm /run/crane/feed.lock
sudo systemctl restart crane-feed
```

### 14. nginx reports `Too many open files`. Allow it `65536` open files

For Linux, a network connection is a file, too. A normal limit is 1024 open files. On a busy web server, the visitor with number 1025 gets nothing. systemd can raise the limit.

```
sudo mkdir -p /etc/systemd/system/nginx.service.d
printf '[Service]\nLimitNOFILE=65536\n' | sudo tee /etc/systemd/system/nginx.service.d/override.conf
sudo systemctl daemon-reload
sudo systemctl restart nginx
```
