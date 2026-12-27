# Why is this server so slow?

## What you'll learn
- How to find the reason in one minute
- What load, memory and disk numbers really mean
- How to give a program less, without stopping it
- How to look inside a program that hangs

## Four things that can run out
| What | You look with | A bad sign |
|---|---|---|
| Processor | `uptime`, `top`, `ps` | Load above the number of cores |
| Memory | `free -h`, `vmstat 1` | Little "available", much `si` and `so` |
| Disk speed | `iostat -x`, `sudo iotop` | `%util` near 100, high `wa` |
| Limits | `journalctl`, `ulimit -n` | "Too many open files" |

Never guess, and never restart first. A restart also deletes the traces.

## The load average
`uptime` ends with three numbers, for example `4.52, 4.31, 1.87`. They are the averages of the last 1, 5 and 15 minutes. They say how many programs are running or waiting.

- Compare with the number of cores: `nproc`. With 4 cores, a load of 4 means: all are busy.
- Compare the three with each other: if the first is the highest, it is getting worse.
- On Linux, programs that wait for a disk count too. So a high load does not always mean a busy processor.

## Who uses the processor?
`top` shows it live. Press `P` to sort by processor, `M` by memory, `q` to quit. In a script, use `ps -eo pid,user,comm,%cpu --sort=-%cpu | head`. One core is 100%, so a program on four cores can show 400%.

**Nice values** decide who goes first. They go from -20 (selfish) to 19 (very polite). A program with a nice value of 19 still gets everything that nobody else wants.

| Command | Does |
|---|---|
| `nice -n 10 ./long-job` | Start politely |
| `sudo renice -n 10 -p 51207` | Change it while it runs |
| `sudo renice -n 10 -u paige` | All programs of one user |

You can always become more polite. Only root can take it back.

## Who uses the disk?
| Command | Shows |
|---|---|
| `vmstat 1 5` | Every second, 5 times: everything on one line |
| `iostat -x` | Each disk. `%util` says how busy it is |
| `sudo iotop -bon1` | Which program reads and writes |

In `vmstat`, the columns under `cpu` are the most useful: `us` for programs, `sy` for the kernel, `id` for doing nothing, `wa` for waiting for a disk.

A program that waits for a disk has the state **D** in `ps`. You cannot even kill it, until the disk answers.

`sudo ionice -c 3 -p PID` puts a program into the class **idle**: it may use the disk only when nobody else does. It is perfect for backups.

## Memory
```
               total        used        free      shared  buff/cache   available
Mem:           3.9Gi       3.5Gi        41Mi        21Mi       120Mi       137Mi
```
**free** is always small, because Linux uses spare memory to remember files. Look at **available**.

When nothing is left, the kernel uses the swap space, which is hundreds of times slower. When that is full too, it calls the **OOM killer**, which ends one program to save the others. Often it hits an innocent one. `journalctl -k | grep -i "killed process"` shows who died.

## Limits for a service
systemd can keep a service in a box. Write the limits with `sudo systemctl edit NAME`:

```
[Service]
MemoryMax=512M
CPUQuota=50%
LimitNOFILE=65536
```

| Setting | Limits |
|---|---|
| `MemoryMax` | Memory. If it needs more, only this service is killed |
| `CPUQuota` | Processor time. 100% is one core |
| `LimitNOFILE` | Open files. Every connection counts as a file |
| `TasksMax` | Number of processes |

Then restart the service. `systemctl show NAME -p MemoryMax` tells you the current value.

For normal users, `ulimit -a` shows the limits, and `/etc/security/limits.conf` changes them.

## Look inside: strace
A program cannot do much by itself. For files, network and memory, it asks the kernel, with a **system call**. `sudo strace -p PID` shows these questions and the answers, live. Stop with Ctrl+C.

| You see again and again | It means |
|---|---|
| `openat(...) = -1 ENOENT` | It looks for a file that does not exist |
| `openat(...) = -1 EACCES` | It has no permission |
| `openat(... O_EXCL) = -1 EEXIST` | A lock file is already there |
| `connect(...)`, and then nothing | It waits for another computer |

A **lock file** says "somebody is already working here". If a program is killed, its lock may stay. The number inside is usually the process ID of the owner. Check that it is really dead: `ps -p 40112`.

## Walkthrough
1. `nproc`: 4
2. `uptime`: the first number is higher than the last, so it is growing
3. `ps aux --sort=-%cpu | head -3`: tide-model
4. `sudo renice -n 19 -p 51207`
5. `vmstat 1 3`: wa
6. `iostat -x`: vdb
7. `sudo iotop -bon1`: photo-dedup
8. `sudo ionice -c 3 -p 51388`
9. `ps aux --sort=-rss | head -3`: berth-cache
10. `journalctl -k | grep -i killed`: crane-feed
11. `sudo systemctl edit berth-cache`, write `[Service]` and `MemoryMax=512M`, then `sudo systemctl restart berth-cache`
12. `sudo strace -p $(pgrep crane-feed)`: /run/crane/feed.lock
13. `sudo rm /run/crane/feed.lock`, `sudo systemctl restart crane-feed`
14. `sudo systemctl edit nginx`, write `[Service]` and `LimitNOFILE=65536`, then `sudo systemctl restart nginx`

## Further reading
- [Brendan Gregg: Linux performance analysis in 60 seconds](https://www.brendangregg.com/Articles/Netflix_Linux_Perf_Analysis_60s.pdf)
