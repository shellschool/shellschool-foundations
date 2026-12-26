# Read and build a schedule
## read > The five fields
A cron line begins with five fields: minute, hour, day, month, weekday. A star means "every". So this one runs at minute 30 of hour 2, on one special weekday.
? Count to the fifth field. It is the weekday.
? It says 1. The week starts with 0, which is Sunday.
? 0 is Sunday, so 1 is **Monday**. The whole line means: every Monday at 02:30.
~ ans sunday: Sunday is 0. This line says 1.
~ ans tuesday: Count from 0, not from 1. Sunday is 0.
## plan1 > The five fields
The **Schedule Planner** turns clicks into a cron line and tells you in words what it means. The calendar shows the days on which it runs. `1-5` means "from 1 to 5".
? Look at the sentence under the five boxes while you click. It should say 07:30, from Monday to Friday.
? Hours: click 07. Minutes: click 30, and click 00 to switch it off. Weekdays: Mon to Fri.
? You can also type into the boxes: Minute **30**, Hour **7**, Day **\***, Month **\***, Weekday **1-5**.
~ if plan.expr == 7 30 * * 1-5: Minute and hour are the wrong way round. The minute comes first.
~ if plan.key == 30|7|*|*|*: The time is right. Now choose the days: Monday to Friday.
~ if plan.key == 0,30|7|*|*|1,2,3,4,5: It runs at 07:00 and at 07:30. Switch off the minute 00.
## plan2 > The five fields
`*/15` means "every fifteenth": 0, 15, 30 and 45. And `8-17` in the hour field means all hours from 8 to 17, so the last run is at 17:45.
? Set Weekday back to a star first. Then think of the two parts: which minutes, and which hours?
? The minute field needs a star, a slash and a number. The hour field needs a range.
? Type into the boxes: Minute **\*/15**, Hour **8-17**, Day **\***, Month **\***, Weekday **\***.
~ if plan.key == 0,15,30,45|8,9,10,11,12,13,14,15,16,17|*|*|1,2,3,4,5: Nearly. It should run on every day, so the weekday field is a star.
~ if plan.key == 0,15,30,45|*|*|*|*: The minutes are right. Now limit the hours to 8-17.
~ if plan.key == 15|8,9,10,11,12,13,14,15,16,17|*|*|*: That is once an hour, at minute 15. Every 15 minutes is written `*/15`.
# Your own job
## add > Your crontab
Every user has a personal schedule, the **crontab**. `crontab -e` opens it in an editor. You add one line: first the five fields, then the command.
? Open it with `crontab -e`. Go to the end of the file and add a new line.
? "Every 10 minutes" is `*/10` in the first field, and stars in the other four. After that comes the path of the script.
? The line is `*/10 * * * * ~/bin/tide-report.sh`. Save with Ctrl+O and Enter, leave with Ctrl+X. `crontab -l` shows it.
! echo '*/10 * * * * ~/bin/tide-report.sh' | crontab -
~ if crontab(learner, /^10 \* \* \* \* /m): That runs once an hour, at minute 10. Every 10 minutes is `*/10`.
~ if crontab(learner, /tide-report/) && !crontab(learner, /^\*\/10 \* \* \* \* /m): The script is there, but the time is different. Every 10 minutes is `*/10 * * * *`.
~ if crontab-error: cron did not accept the line. It needs five fields before the command.
~ cmd /^sudo crontab -e/: That is the schedule of root. This is your own job, so leave out `sudo`.
## mail > Why it fails in cron
cron sends everything that a job prints to its owner, as a mail. When a job "does nothing", the reason is usually waiting there. The planner has the lab clock, so you do not need to wait 10 minutes.
? Open the Schedule Planner, and press **To the next job** at the bottom. Then look for mail.
? Type `cat /var/mail/learner`. The error is at the end, below the empty line.
? It says that **tidecalc** was not found. By hand, the script works. cron looks in fewer places.
~ ans tide-report.sh: That script was found and started. Which command inside it was not found?
~ ans cron: cron worked. Read the last line of the mail.
## path > Why it fails in cron
Your terminal looks for commands in many folders. cron looks only in `/usr/bin` and `/bin`. You can use full paths in your script, or put a `PATH=` line at the top of your crontab.
? Find out where the command lives: `which tidecalc`.
? It is in `/usr/local/bin`. Open `crontab -e` and add a first line: `PATH=` and all three folders, with colons in between.
? The first line is `PATH=/usr/local/bin:/usr/bin:/bin`, and your job stays below it. Save, then press **To the next job** in the planner. `cat ~/reports/tide.txt` shows the result.
~ if crontab(learner, /^PATH=.*local/m) && !has(/home/learner/reports/tide.txt, /high tide/): Your schedule looks right. Now move the lab clock to the next job in the planner.
~ if has(/home/learner/reports/tide.txt, /high tide/) && !cron-ran: You ran it by hand. Now let cron do it: move the clock in the planner.
~ if has(/home/learner/bin/tide-report.sh, /\/usr\/local\/bin\/tidecalc/) && !has(/home/learner/reports/tide.txt, /high tide/): The full path in the script works as well. Now move the lab clock to the next job.
## log > Why it fails in cron
cron writes a line into the log each time it starts something. That proves that the time was right, but it does not say if the job worked.
? cron is a service, so its messages are in the journal, and also in `/var/log/syslog`.
? For the journal: `journalctl` with the unit `cron`. For the file: `grep CRON`.
? Type `journalctl -u cron -n 20`. Look for the lines with **CMD** and your script.
! journalctl -u cron -n 20 --no-pager
~ cmd /^cat .*syslog/: It is in there, between many others. Use `grep CRON /var/log/syslog`.
# Jobs of the system
## sys > Where jobs hide
Not every job is in a personal crontab. Packages and administrators put files into `/etc/cron.d`. These lines have one more field, between the time and the command: the user.
? Look into the folder: `ls /etc/cron.d`.
? Read the file with `cat /etc/cron.d/nightly-copy`. The time is `15 1 * * *`. What comes right after it?
? The sixth field is **ops**.
~ ans root: That would be the usual choice, but not here. Read the word after the five time fields.
~ ans rsync: That is the command. The user stands before it.
## dot > Where jobs hide
Scripts in `/etc/cron.daily` run once a day. But a strange old rule applies: the name may contain only letters, digits, `-` and `_`. All others are ignored, without any message.
? Compare two lists: what is in the folder, and what would really run.
? `ls /etc/cron.daily` shows all files. `run-parts --test /etc/cron.daily` shows only those that will run.
? The one that is missing is **rotate-photos.sh**. The dot in its name is the reason.
~ ans logrotate: That one is fine. Compare `ls` with `run-parts --test /etc/cron.daily`.
~ ans man-db: That one is fine. Compare `ls` with `run-parts --test /etc/cron.daily`.
## name > Where jobs hide
The script itself is good. Only its name has to change, and it must stay executable. Moving a file in `/etc` needs `sudo`.
? Give it a name without a dot.
? `mv` renames files. You need `sudo`, the old path and the new path.
? `sudo mv /etc/cron.daily/rotate-photos.sh /etc/cron.daily/rotate-photos`. Check again with `run-parts --test /etc/cron.daily`.
! sudo mv /etc/cron.daily/rotate-photos.sh /etc/cron.daily/rotate-photos
~ cmd /^mv .*rotate/: That folder belongs to root, so you need `sudo`.
~ if exists(/etc/cron.daily/rotate-photos) && !gone(/etc/cron.daily/rotate-photos.sh): The new name is right, but the old file is still there. Remove it.
# Other ways
## once > Once, later: at
Sometimes you need a job only once: a restart tonight, a reminder in an hour. That is what `at` is for. It takes the command through a pipe, or you type it and end with Ctrl+D.
? Which command creates an empty file? Send it to `at` as text.
? `echo "touch ~/once.txt"`, then a pipe, then `at` and the time. The time can be `now + 5 minutes`.
? `echo "touch ~/once.txt" | at now + 5 minutes`. Then press **To the next job** in the planner, until the file is there.
~ if at-job && !at-ran: It is waiting. `atq` shows it. Now move the lab clock with **To the next job**, or **+10 min**.
~ if exists(/home/learner/once.txt) && !at-job: You created the file yourself. Delete it, and let `at` do the work.
## timer > systemd timers
A **timer** is a unit that starts a service with the same name at a certain time. You switch on the timer, not the service. If you enable the service, it would start at every boot instead.
? It works like every other unit: `enable`, and the option that also starts it now.
? Write the full name, with `.timer` at the end. Otherwise systemd thinks that you mean the service.
? `sudo systemctl enable --now stock-count.timer`
! sudo systemctl enable --now stock-count.timer
~ cmd /enable .*stock-count(\.service)?$/: That is the service. Write the full name: `stock-count.timer`.
~ if active(stock-count.timer) && !enabled(stock-count.timer): It runs now, but it would be gone after a restart. Enable it too.
~ if enabled(stock-count.timer) && !active(stock-count.timer): It will start at the next boot. Start it now as well.
## when > systemd timers
`systemctl list-timers` shows all timers, sorted by their next run. The columns NEXT and LEFT tell you when, and how long it takes until then.
? There is a list of all timers.
? Type `systemctl list-timers` and find the line that ends in stock-count.service. NEXT is the first column.
? It starts with Thu, so it is **Thursday**, at 05:40.
~ ans wednesday: That is today. Look at the column NEXT.
~ ans monday: That is another timer. Look at the line of stock-count.
