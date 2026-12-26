# Jobs on a schedule

## What you'll learn
- How to read and write a schedule
- Why jobs fail in cron although they work by hand
- Where jobs can hide on a server
- How to run something once, and how timers work

## The five fields
```
┌ minute (0-59)
│ ┌ hour (0-23)
│ │ ┌ day of the month (1-31)
│ │ │ ┌ month (1-12)
│ │ │ │ ┌ weekday (0-7, 0 and 7 are Sunday)
30 2 * * 1  /opt/backup/weekly.sh
```

| Write | Means | Example |
|---|---|---|
| `*` | every | `* * * * *` every minute |
| `5` | exactly this | `5 * * * *` five minutes past every hour |
| `1-5` | from, to | `0 9 * * 1-5` at 09:00, Monday to Friday |
| `1,15` | this and that | `0 6 1,15 * *` on the 1st and the 15th |
| `*/10` | every tenth | `*/10 * * * *` every 10 minutes |
| `@daily`, `@hourly`, `@reboot` | short names | `@reboot` once after the start |

If both the day and the weekday are filled in, cron runs when **either** of them fits.

## Your crontab
| Command | Does |
|---|---|
| `crontab -e` | Edit your jobs |
| `crontab -l` | Show them |
| `crontab -r` | Delete all of them, without a question. It is right next to `-e` on the keyboard |
| `sudo crontab -u ops -l` | Somebody else's |

You can also put settings at the top of the file:

| Line | Does |
|---|---|
| `PATH=/usr/local/bin:/usr/bin:/bin` | Where to look for commands |
| `MAILTO=ops` | Who gets the output |
| `SHELL=/bin/bash` | Which shell runs the lines |

## Why it fails in cron
cron does not read your `.bashrc`. It starts your job in your home folder, with a very short `PATH`: only `/usr/bin` and `/bin`. The usual reasons for trouble:

1. **A command is not found.** Use the full path, or set `PATH=` in the crontab.
2. **A relative path.** Start the script with `cd /the/folder || exit 1`.
3. **The script is not executable.** `chmod +x`.
4. **A percent sign.** `%` means "new line" in a crontab. Write `\%`, as in `date +\%F`.
5. **Two copies at once.** If a job may take longer than its interval, use `flock -n /tmp/job.lock command`.

Everything a job prints is sent as a mail to its owner, in `/var/mail/NAME`. To keep it in a file instead, add `>> /home/me/job.log 2>&1`. The log shows only that a job was started, not if it worked: `journalctl -u cron`.

## Where jobs hide
| Place | Who | Note |
|---|---|---|
| `/var/spool/cron/crontabs/` | each user | Edit it only with `crontab -e` |
| `/etc/crontab` | the system | Has a sixth field: the user |
| `/etc/cron.d/` | packages and admins | Also with the user. Files must belong to root |
| `/etc/cron.hourly`, `daily`, `weekly`, `monthly` | the system | Scripts, not lines |
| `systemctl list-timers` | systemd | See below |
| `atq` | `at` | Jobs that run once |

In the folders `cron.daily` and so on, a file name may contain only letters, digits, `-` and `_`. **A script called `backup.sh` is silently ignored**, because of the dot. `run-parts --test /etc/cron.daily` lists what will really run.

When you examine a server that may have been attacked, look at all of these places.

## Once, later: at
```
$ echo "/opt/backup/now.sh" | at 22:00
$ at now + 5 minutes
at> touch done.txt
at> (Ctrl+D)
```
`atq` lists what is waiting. `atrm 7` removes job number 7.

## systemd timers
A timer is a unit that starts another unit with the same name. `stock-count.timer` starts `stock-count.service`.

```
[Timer]
OnCalendar=Mon..Fri *-*-* 07:30
Persistent=true
RandomizedDelaySec=5min
```

| Command | Does |
|---|---|
| `systemctl list-timers` | What runs next, and when |
| `sudo systemctl enable --now name.timer` | Switch it on. The timer, not the service |
| `systemd-analyze calendar "Thu 05:40"` | Shows the next run of an expression |
| `journalctl -u name.service` | What the job printed |

| | cron | Timer |
|---|---|---|
| Written in | one line | two files |
| Missed while off | lost | caught up, with `Persistent=true` |
| Output | mail | journal |
| Limits for memory and CPU | no | yes |

## Walkthrough
1. The fifth field is 1: Monday
2. In the planner: Minute 30, Hour 7, Weekday 1-5
3. Minute `*/15`, Hour `8-17`, Weekday `*`
4. `crontab -e`, add `*/10 * * * * ~/bin/tide-report.sh`
5. In the planner, press **To the next job**. Then `cat /var/mail/learner`: tidecalc was not found
6. `which tidecalc` says `/usr/local/bin`. Add `PATH=/usr/local/bin:/usr/bin:/bin` as the first line of the crontab, and move the clock again
7. `journalctl -u cron -n 20`
8. `cat /etc/cron.d/nightly-copy`: ops
9. `run-parts --test /etc/cron.daily`: `rotate-photos.sh` is not in the list
10. `sudo mv /etc/cron.daily/rotate-photos.sh /etc/cron.daily/rotate-photos`
11. `echo "touch ~/once.txt" | at now + 5 minutes`, move the clock
12. `sudo systemctl enable --now stock-count.timer`
13. `systemctl list-timers`: Thursday

## Further reading
- [crontab(5) manual](https://man7.org/linux/man-pages/man5/crontab.5.html)
