# Jobs on a schedule

Plan work for the middle of the night, move the clock to test it, and find out why a job that works by hand fails in cron.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/03-linux-administration/02-schedules) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Read and build a schedule

### 1. Read this line: `30 2 * * 1`. On which weekday does it run?

A cron line begins with five fields: minute, hour, day, month, weekday. A star means "every". So this one runs at minute 30 of hour 2, on one special weekday.

- Count to the fifth field. It is the weekday.
- It says 1. The week starts with 0, which is Sunday.

**Answer:** `monday`

### 2. Use the Schedule Planner to build: every weekday, Monday to Friday, at 07:30

The **Schedule Planner** turns clicks into a cron line and tells you in words what it means. The calendar shows the days on which it runs. `1-5` means "from 1 to 5".

- You can also type into the boxes: Minute **30**, Hour **7**, Day *****, Month *****, Weekday **1-5**.

### 3. Now build: every 15 minutes, but only in the hours from 08 to 17

`*/15` means "every fifteenth": 0, 15, 30 and 45. And `8-17` in the hour field means all hours from 8 to 17, so the last run is at 17:45.

- Type into the boxes: Minute ***/15**, Hour **8-17**, Day *****, Month *****, Weekday *****.

## Your own job

### 4. Let your script `~/bin/tide-report.sh` run every 10 minutes

Every user has a personal schedule, the **crontab**. `crontab -e` opens it in an editor. You add one line: first the five fields, then the command.

```
echo '*/10 * * * * ~/bin/tide-report.sh' | crontab -
```

### 5. Move the lab clock to the next job. Then read the mail from cron. Which command was not found?

cron sends everything that a job prints to its owner, as a mail. When a job "does nothing", the reason is usually waiting there. The planner has the lab clock, so you do not need to wait 10 minutes.

- Open the Schedule Planner, and press **To the next job** at the bottom. Then look for mail.
- Type `cat /var/mail/learner`. The error is at the end, below the empty line.

**Answer:** `tidecalc`

### 6. Repair your schedule, so that the report gets written. Move the clock again to prove it

Your terminal looks for commands in many folders. cron looks only in `/usr/bin` and `/bin`. You can use full paths in your script, or put a `PATH=` line at the top of your crontab.

- The first line is `PATH=/usr/local/bin:/usr/bin:/bin`, and your job stays below it.
- Save, then press **To the next job** in the planner.
- `cat ~/reports/tide.txt` shows the result.

### 7. Find the lines in the log that show when cron started your job

cron writes a line into the log each time it starts something. That proves that the time was right, but it does not say if the job worked.

```
journalctl -u cron -n 20 --no-pager
```

## Jobs of the system

### 8. Every night at 01:15, something copies the shared folder. As which user does it run?

Not every job is in a personal crontab. Packages and administrators put files into `/etc/cron.d`. These lines have one more field, between the time and the command: the user.

- Look into the folder: `ls /etc/cron.d`.
- Read the file with `cat /etc/cron.d/nightly-copy`. The time is `15 1 * * *`. What comes right after it?

**Answer:** `ops`

### 9. One script in `/etc/cron.daily` has never run. Which one?

Scripts in `/etc/cron.daily` run once a day. But a strange old rule applies: the name may contain only letters, digits, `-` and `_`. All others are ignored, without any message.

- Compare two lists: what is in the folder, and what would really run.
- `ls /etc/cron.daily` shows all files. `run-parts --test /etc/cron.daily` shows only those that will run.

**Answer:** `rotate-photos.sh`

### 10. Fix it

The script itself is good. Only its name has to change, and it must stay executable. Moving a file in `/etc` needs `sudo`.

```
sudo mv /etc/cron.daily/rotate-photos.sh /etc/cron.daily/rotate-photos
```

## Other ways

### 11. Plan something for one time only: create the file `~/once.txt` in 5 minutes. Move the clock and check

Sometimes you need a job only once: a restart tonight, a reminder in an hour. That is what `at` is for. It takes the command through a pipe, or you type it and end with Ctrl+D.

- `echo "touch ~/once.txt" | at now + 5 minutes`.
- Then press **To the next job** in the planner, until the file is there.

### 12. systemd has schedules too. Switch on `stock-count.timer`, now and at boot

A **timer** is a unit that starts a service with the same name at a certain time. You switch on the timer, not the service. If you enable the service, it would start at every boot instead.

```
sudo systemctl enable --now stock-count.timer
```

### 13. On which weekday will it count next?

`systemctl list-timers` shows all timers, sorted by their next run. The columns NEXT and LEFT tell you when, and how long it takes until then.

- There is a list of all timers.
- Type `systemctl list-timers` and find the line that ends in stock-count.service. NEXT is the first column.

**Answer:** `thursday`
