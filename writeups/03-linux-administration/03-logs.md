# Read what the server tells you

Follow events across services, find out why the server once restarted, and keep the logs from filling the disk.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/03-logs) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Search the journal

### 1. Show only the last 20 lines of the SSH service

The **journal** collects the messages of every service in one place. `-u` picks one service, and `-n` limits the number of lines. Without them you would get thousands.

```
journalctl -u ssh -n 20
```

### 2. Which service has written the most errors since midnight?

Each message has a level. `-p err` shows errors and everything worse. `--since today` starts at midnight. Together they answer the question that every shift begins with: what went wrong last night?

- Combine a level and a time: `-p` and `--since`.
- `journalctl -p err --since today` shows them. Which name in the fifth column comes up again and again?

**Answer:** `quay-cam`

### 3. Open the Log Viewer and choose that service. At what time did its errors begin?

The **Log Viewer** shows the same journal as a timeline. Each bar is a piece of time, and red means errors. Drag across the bars to zoom in. A sudden start often points to the cause.

- Open the Log Viewer with its blue icon. Choose the service in the list at the top left, and press **Errors**.
- Look for the first red bar and drag across it. The oldest event is at the bottom of the list.

**Answer:** `03:42`

## When the whole server is in trouble

### 4. On 8 October, this server went off in the middle of the night. What did somebody press?

The journal also remembers the time before the last start. `-b -1` means "the start before this one". The reason for a restart is always at the end of the old part.

- `journalctl --list-boots` shows two starts. You want the earlier one.
- `journalctl -b -1` shows it. Read the last few lines.

**Answer:** `power key`

### 5. Ask the kernel: which disk reports read errors?

The kernel reports problems with hardware. `dmesg` shows its messages, and only root may read them. An **I/O error** means that a disk could not read its own data.

- The command is `dmesg`, with `sudo`. `-T` makes the times readable.
- `sudo dmesg -T | grep -i error` keeps only the errors. Look for the word after "dev".

**Answer:** `vdb`

### 6. Watch the log live. Stop it with Ctrl+C

While you repair something, you want to see new lines at once. `-f` means follow. The command does not end by itself.

- Type `journalctl -f`, wait for a moment, then press Ctrl+C.

## Write to the log

### 7. Every use of `sudo` is written down. In which file under `/var/log`?

The classic text files are still there, in `/var/log`. Everything about logins, passwords and permissions goes into one of them. It is the first file to read after a break-in.

- List the folder: `ls /var/log`. Which name sounds like "authentication"?
- Look for your own commands: `grep COMMAND /var/log/auth.log`.

**Answer:** `auth.log`

### 8. Write a message of your own into the log, with the tag `drill`

Your own scripts can use the log as well, with `logger`. The **tag** is the name in front of the message, so that you can find it later.

```
logger -t drill "This is a test"
```

### 9. The cranes will send messages as `local3`. Give them a file of their own, `/var/log/cranes.log`, and test it

**rsyslog** sorts messages into files. A rule has two parts: what, and where to. `local3.*` means "category local3, every level". rsyslog reads its rules only when it starts.

```
echo 'local3.* /var/log/cranes.log' | sudo tee /etc/rsyslog.d/30-cranes.conf
sudo systemctl restart rsyslog
logger -p local3.info "crane 4 ready"
```

## Keep the disk free

### 10. Write `/etc/logrotate.d/cranes`: rotate that file every day, keep 7 old ones, and compress them

A log that nobody limits fills the disk one day. **logrotate** renames it, starts a new one, and throws away the oldest. Each program has its own small file in `/etc/logrotate.d`.

```
printf '/var/log/cranes.log {\n    daily\n    rotate 7\n    compress\n    missingok\n    notifempty\n}\n' | sudo tee /etc/logrotate.d/cranes
```

### 11. Test your rule without changing anything, then rotate the log once by force

A mistake in this file can delete logs that you still need. So test it first: `-d` only talks about what it would do. `-f` does it at once, without waiting for the night.

```
sudo logrotate -d /etc/logrotate.d/cranes
sudo logrotate -f /etc/logrotate.d/cranes
```

### 12. How big is the journal? Cut it down to 100 MB

The journal needs space too. It has its own commands: one shows the size, and another one throws away the oldest parts. That is called vacuum.

```
journalctl --disk-usage
sudo journalctl --vacuum-size=100M
```
