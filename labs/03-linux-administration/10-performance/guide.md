# Is it the processor?
## cores > The load average
A **core** is one worker inside the processor. Two programs can really run at the same time only if there are two cores. You need this number before the others make sense.
? There is a short command for it. It means "number of processors".
? `nproc`
? The server has **4** cores.
## trend > The load average
`uptime` shows how many programs run or wait, as an average of the last 1, 5 and 15 minutes. So you can look into the past with it: the last number is the oldest.
? Type `uptime`, and look at the three numbers at the end.
? Is the first number, for the last minute, larger or smaller than the third one, for the last 15 minutes?
? The first is above 4, the last is below 2. It is **growing**.
~ ans down: The order is 1, 5 and 15 minutes. So the first one is the newest.
## cpu > Who uses the processor?
You know that the load is above 4, so programs are waiting in a queue. Now find out who stands in front. `top` shows it live, and `ps` can sort.
? `top` sorts by processor use from the start. Leave it with `q`.
? Or `ps aux --sort=-%cpu | head -3`. The minus sign means: the largest first.
? It is **tide-model**, with more than 300%, so more than 3 cores.
## nice > Who uses the processor?
The **nice value** says how politely a program waits. With 19, it takes only what nobody else wants. Paige's calculation goes on, and the others do not notice it. It belongs to Paige, so you need root rights.
? The command to change a running program is `renice`. You need its process ID.
? `ps aux | grep tide` shows the ID in the second column. Everything from 10 to 19 is fine.
? `sudo renice -n 19 -p 51207`
! sudo renice -n 19 -p 51207
~ if noproc(tide-model): You stopped it, and hours of work are lost. Use "Reset", and only change its priority.
~ cmd /^renice /: It belongs to Paige. You need `sudo` in front.
# Is it the disk?
## wait > Who uses the disk?
`vmstat` puts everything on one line. The part on the right is about the processor: how much it works, how much it does nothing, and how much it can only wait for data from a disk.
? Run `vmstat 1 3`, and look at the header of the last columns: us, sy, id ...
? One of them is short for "wait".
? It is **wa**. More than 10 is a sign that a disk is too slow.
~ ans id: That is idle, doing nothing because there is nothing to do. The other one means waiting.
## disk > Who uses the disk?
There are two disks, and only one has a problem. `iostat -x` shows a line for each. The column **%util** tells you how much of the time the disk was busy.
? Type `iostat -x`, and look at the last column.
? One disk has a value near 100.
? It is **vdb**, the disk with /srv on it.
## io > Who uses the disk?
Now find the program behind it. `iotop` is like `top`, but for disks. It needs root. The options `-bon1` mean: as text, only active programs, one time.
? `sudo iotop -bon1`
? The program with the largest number under DISK WRITE stands at the top.
? It is **photo-dedup**. Ops started it for the old photos.
~ cmd /^iotop/: It needs root rights: `sudo iotop -bon1`.
## idle > Who uses the disk?
Disks have a queue as well. In the class **idle**, a program may use the disk only when nobody else wants to. The photos can wait until lunch.
? The command is `ionice`. The idle class has the number 3.
? You need the process ID of photo-dedup. `pgrep photo-dedup` shows it.
? `sudo ionice -c 3 -p 51388`
! sudo ionice -c 3 -p 51388
~ if noproc(photo-dedup): You stopped it. That helps too, but ops will be sad. Use "Reset", and only change its class.
~ cmd /^ionice /: It belongs to ops. You need `sudo` in front.
# Is it the memory?
## mem > Memory
`free -h` shows that hardly anything is available, and that more than 1 GB is in the slow swap space. So who takes it all? In `ps`, the column **RSS** is the real memory of a program.
? Sort like before, but by memory: `--sort=-rss`.
? `ps aux --sort=-rss | head -3`
? It is **berth-cache**, with about 2 GB. It never forgets anything.
## oom > Memory
When memory and swap are full, the kernel ends one program to save the rest. That is the **OOM killer**, for "out of memory". It writes its decision into the kernel log.
? `journalctl -k` shows only messages of the kernel.
? `journalctl -k | grep -i killed`. The name stands in brackets.
? It killed **crane-feed**, a small and innocent program.
~ ans berth-cache: That one asked for more memory. But who was killed? Look for "Killed process".
## limit > Limits for a service
The guilty one needs a box. With **MemoryMax**, systemd makes sure that this service never gets more. If it wants more, only this service suffers. `systemctl edit` writes a small extra file, so the next update does not delete your change.
? `sudo systemctl edit berth-cache` opens the file. It needs a section and one line.
? The section is `[Service]`, and the line `MemoryMax=512M`. Afterwards, the service needs a restart.
? Write `[Service]` and below it `MemoryMax=512M`, save, then `sudo systemctl restart berth-cache`. Look at `free -h` before and after!
! sudo mkdir -p /etc/systemd/system/berth-cache.service.d
! printf '[Service]\nMemoryMax=512M\n' | sudo tee /etc/systemd/system/berth-cache.service.d/override.conf
! sudo systemctl daemon-reload
! sudo systemctl restart berth-cache
~ if has(/etc/systemd/system/berth-cache.service.d/override.conf, /MemoryMax=512M/) && !has(/etc/systemd/system/berth-cache.service.d/override.conf, /\[Service\]/): The line needs its section above it: `[Service]`.
~ if has(/etc/systemd/system/berth-cache.service.d/override.conf, /\[Service\][\s\S]*MemoryMax=512M/): The limit is written. A running service does not see it yet: `sudo systemctl restart berth-cache`.
# Programs that hang
## hang > Look inside: strace
systemd says that crane-feed is active, but no data arrives. Watch what it asks the kernel, with `strace`. If the same two lines come again and again, the program is stuck there. Stop with Ctrl+C.
? You need its process ID: `pgrep crane-feed`. And you need root rights.
? `sudo strace -p $(pgrep crane-feed)`. Which file does it try to open, and gets the answer "File exists"?
? It is **/run/crane/feed.lock**, a lock file.
~ cmd /^strace -p/: The program belongs to root, so you need `sudo`.
## free > Look inside: strace
A **lock file** means: "I am working here, please wait". The program that made it was killed in the night, so it never cleaned up. The number inside is its process ID. Always check that it is really dead, before you remove a lock.
? `cat /run/crane/feed.lock` shows a number. `ps -p` with that number finds nothing.
? Remove the file with `sudo rm`, then restart the service.
? `sudo rm /run/crane/feed.lock`, then `sudo systemctl restart crane-feed`.
! sudo rm /run/crane/feed.lock
! sudo systemctl restart crane-feed
~ if gone(/run/crane/feed.lock) && unit-restarted != crane-feed.service: The lock is gone. Now give the program a fresh start: `sudo systemctl restart crane-feed`.
~ if unit-restarted == crane-feed.service && exists(/run/crane/feed.lock): It waits for the same lock again. Remove the file first.
## files > Limits for a service
For Linux, a network connection is a file, too. A normal limit is 1024 open files. On a busy web server, the visitor with number 1025 gets nothing. systemd can raise the limit.
? You do it the same way as with the memory: `sudo systemctl edit nginx`.
? The setting is called `LimitNOFILE`, for "number of files". Do not forget the section, and the restart.
? Write `[Service]` and below it `LimitNOFILE=65536`, save, then `sudo systemctl restart nginx`.
! sudo mkdir -p /etc/systemd/system/nginx.service.d
! printf '[Service]\nLimitNOFILE=65536\n' | sudo tee /etc/systemd/system/nginx.service.d/override.conf
! sudo systemctl daemon-reload
! sudo systemctl restart nginx
~ if has(/etc/systemd/system/nginx.service.d/override.conf, /\[Service\][\s\S]*LimitNOFILE=65536/): The limit is written. Now restart nginx.
~ cmd /^(sudo )?ulimit -n/: That changes only your own shell. For a service, use `sudo systemctl edit nginx`.
