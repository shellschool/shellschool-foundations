# Read what the server tells you

## What you'll learn
- How to find the right lines among thousands
- How to find out why a server restarted
- How to give a program its own log file
- How to keep logs from filling the disk

## Two places
Modern Linux systems keep logs twice.

| | Journal | Text files |
|---|---|---|
| Written by | systemd-journald | rsyslog |
| Read with | `journalctl` | `less`, `grep`, `tail` |
| Where | `/var/log/journal`, binary | `/var/log`, plain text |
| Good for | filtering by service, time and level | quick searches, sending to other servers |

The most important text files on Ubuntu and Debian:

| File | Holds |
|---|---|
| `/var/log/syslog` | Almost everything |
| `/var/log/auth.log` | Logins, SSH, sudo, new accounts |
| `/var/log/kern.log` | The kernel |
| `/var/log/dpkg.log` | Installed and updated packages |
| `/var/log/nginx/` | The web server |

Red Hat, Rocky and Fedora call the first two `messages` and `secure`.

## Search the journal
| Option | Shows |
|---|---|
| `-u nginx` | One service |
| `-p err` | This level and everything worse |
| `--since today`, `--since "2 hours ago"` | From a time |
| `--until 06:00` | Up to a time |
| `-g timeout` | Only lines with a word |
| `-n 20` | The newest 20 |
| `-f` | New lines as they come |
| `-b`, `-b -1` | Since the last start, or the start before |
| `-k` | Only the kernel |
| `-r` | Newest first |
| `-o cat`, `-o json` | Another format |

You can combine all of them: `journalctl -u ssh -p warning --since yesterday`.

To count who writes the most errors, use the tools from Linux 101:

```
journalctl -p err --since today -o short | awk '{print $5}' | sort | uniq -c | sort -rn
```

## The levels
| Number | Name | Means |
|---|---|---|
| 0 | emerg | Nothing works any more |
| 1 | alert | Act now |
| 2 | crit | Critical |
| 3 | err | An error |
| 4 | warning | Could become a problem |
| 5 | notice | Normal, but important |
| 6 | info | Information |
| 7 | debug | Details for developers |

## Why did it restart?
`journalctl --list-boots` numbers every start of the computer. 0 is now, -1 is the one before. The reason is at the **end** of the old one: `journalctl -b -1 -e`.

| You see | It was |
|---|---|
| `Power key pressed` | A person at the machine |
| `Out of memory: Killed process` | Too little memory. The kernel stopped a program |
| `System is rebooting`, with a user before it | Somebody typed `reboot` |
| Nothing at all, it just stops | A power cut or a crash |

## The kernel
The kernel talks about hardware: disks, network cards, memory. `sudo dmesg -T` shows it with readable times, `journalctl -k` does the same. **I/O error** next to a disk means: check your backups today, not tomorrow.

## Write to the log
```
logger "backup finished"
logger -t backup -p user.err "backup failed"
```
`-t` is the name in front of the message. `-p` is the **facility** and the level. Facilities are categories. `local0` to `local7` are free for your own use.

## Rules for rsyslog
rsyslog decides by facility and level into which file a line goes. Your own rules belong in a file in `/etc/rsyslog.d`. The files are read in the order of their names.

```
# facility.level   file
local3.*           /var/log/cranes.log
& stop
```
`*` means every level. `& stop` keeps these lines out of the general log. After a change: `sudo systemctl restart rsyslog`, then test it with `logger -p local3.info "test"`.

With `*.* @@logs.example.com:514`, all lines also go to another server. That is a good idea, because an attacker with root rights can delete everything here.

## Rotate them
A log grows until the disk is full. **logrotate** runs once a day. It renames the old file, starts a new one, and deletes the oldest. Each program has a file in `/etc/logrotate.d`:

```
/var/log/cranes.log {
    daily
    rotate 7
    compress
    missingok
    notifempty
}
```

| Line | Means |
|---|---|
| `daily`, `weekly`, `monthly` | How often |
| `size 100M` | When it is this big |
| `rotate 7` | Keep seven old ones |
| `compress` | Zip them |
| `delaycompress` | Leave the newest old one readable |
| `create 0640 syslog adm` | Rights of the new file |
| `postrotate` ... `endscript` | Commands afterwards, for example a reload |
| `copytruncate` | For programs that never reopen their file |

`sudo logrotate -d file` only shows what would happen. `sudo logrotate -f file` does it now.

The journal has its own limit, `SystemMaxUse=` in `/etc/systemd/journald.conf`. `journalctl --disk-usage` shows the size, and `sudo journalctl --vacuum-size=100M` deletes the oldest parts.

## Walkthrough
1. `journalctl -u ssh -n 20`
2. `journalctl -p err --since today`: most lines are from quay-cam
3. Log Viewer: choose quay-cam, press Errors. The first bar is at 03:42. Click the oldest event
4. `journalctl -b -1 -e`: Power key pressed
5. `sudo dmesg -T | grep error`: vdb
6. `journalctl -f`, then Ctrl+C
7. `grep sudo /var/log/auth.log`
8. `logger -t drill "This is a test"`
9. `echo 'local3.* /var/log/cranes.log' | sudo tee /etc/rsyslog.d/30-cranes.conf`, `sudo systemctl restart rsyslog`, `logger -p local3.info "crane 4 ready"`
10. `sudo nano /etc/logrotate.d/cranes`, with the example from this lesson
11. `sudo logrotate -d /etc/logrotate.d/cranes`, then with `-f`
12. `journalctl --disk-usage`, `sudo journalctl --vacuum-size=100M`

## Further reading
- [NIST SP 800-92, Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final)
- [journalctl manual](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)
