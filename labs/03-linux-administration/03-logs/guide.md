# Search the journal
## unit > Search the journal
The **journal** collects the messages of every service in one place. `-u` picks one service, and `-n` limits the number of lines. Without them you would get thousands.
? `journalctl` needs two options here: one for the service, one for the number.
? `-u ssh` chooses the service, `-n 20` the last 20 lines.
? Type `journalctl -u ssh -n 20`. If it fills the screen, leave with `q`.
! journalctl -u ssh -n 20
~ cmd /^journalctl$/: That is everything. Choose the service with `-u ssh`, and the number of lines with `-n 20`.
~ cmd /^journalctl -u sshd? *$/: Right service. Now add `-n 20` for the last 20 lines.
~ prog journalctl
## err > Search the journal
Each message has a level. `-p err` shows errors and everything worse. `--since today` starts at midnight. Together they answer the question that every shift begins with: what went wrong last night?
? Combine a level and a time: `-p` and `--since`.
? `journalctl -p err --since today` shows them. Which name in the fifth column comes up again and again?
? It is **quay-cam**. To count them, add `| awk '{print $5}' | sort | uniq -c | sort -rn`.
~ ans harbour-sync: It has some errors, but not the most. Count them: `journalctl -p err --since today | awk '{print $5}' | sort | uniq -c`.
~ ans kernel: Those are serious, but only two. Which name comes up the most?
~ ans sshd: Failed logins are warnings, not errors. Use `-p err`.
## start > Search the journal
The **Log Viewer** shows the same journal as a timeline. Each bar is a piece of time, and red means errors. Drag across the bars to zoom in. A sudden start often points to the cause.
? Open the Log Viewer with its blue icon. Choose the service in the list at the top left, and press **Errors**.
? Look for the first red bar and drag across it. The oldest event is at the bottom of the list.
? The first error is at **03:42**. Until then, the cameras worked.
~ ans 01:07: Those are the errors of the disk, from the kernel. Choose quay-cam in the list at the top.
# When the whole server is in trouble
## boot > Why did it restart?
The journal also remembers the time before the last start. `-b -1` means "the start before this one". The reason for a restart is always at the end of the old part.
? `journalctl --list-boots` shows two starts. You want the earlier one.
? `journalctl -b -1` shows it. Read the last few lines.
? The line says "Power key pressed short", so somebody pressed the **power key**. At 03:00 in the morning. Perhaps a cleaner with a duster.
~ ans ctrl+alt+del: Good guess, but the log says something else. Look at `journalctl -b -1`.
~ ans enter: Look at the last lines of `journalctl -b -1`.
## kern > The kernel
The kernel reports problems with hardware. `dmesg` shows its messages, and only root may read them. An **I/O error** means that a disk could not read its own data.
? The command is `dmesg`, with `sudo`. `-T` makes the times readable.
? `sudo dmesg -T | grep -i error` keeps only the errors. Look for the word after "dev".
? It is **vdb**, the disk with /srv on it. On a real server, you would check the backup now.
! sudo dmesg -T | grep -i error
~ ans vda: That one is healthy. Look for "I/O error, dev".
~ ans eth0: That is the network card. Look for "I/O error, dev".
## follow > Search the journal
While you repair something, you want to see new lines at once. `-f` means follow. The command does not end by itself.
? `journalctl` has the same option as `tail` for this.
? `journalctl -f` waits for new lines. To get your prompt back, stop it.
? Type `journalctl -f`, wait for a moment, then press Ctrl+C.
~ cmd /^tail -f/: That works for one file. `journalctl -f` follows all services at once.
# Write to the log
## auth > Two places
The classic text files are still there, in `/var/log`. Everything about logins, passwords and permissions goes into one of them. It is the first file to read after a break-in.
? List the folder: `ls /var/log`. Which name sounds like "authentication"?
? Look for your own commands: `grep COMMAND /var/log/auth.log`.
? It is **auth.log**. On Red Hat systems the same file is called secure.
~ ans syslog: Almost everything goes there, but not this. Which name sounds like "authentication"?
## tag > Write to the log
Your own scripts can use the log as well, with `logger`. The **tag** is the name in front of the message, so that you can find it later.
? The command is `logger`, then your message in quotes.
? The option for the tag is `-t`.
? Type `logger -t drill "This is a test"`. Then look for it: `journalctl -t drill`.
! logger -t drill "This is a test"
~ cmd /^logger (?!.*-t)/: It is in the log, but under your own name. Add `-t drill`.
## route > Rules for rsyslog
**rsyslog** sorts messages into files. A rule has two parts: what, and where to. `local3.*` means "category local3, every level". rsyslog reads its rules only when it starts.
? You need three steps: write the rule, restart the service, send a test message.
? The rule is one line: `local3.*  /var/log/cranes.log`. Put it into `/etc/rsyslog.d/30-cranes.conf`, with `sudo nano`. Then `sudo systemctl restart rsyslog`.
? After the restart, send a test with `logger -p local3.info "crane 4 ready"`, and check with `sudo cat /var/log/cranes.log`.
! echo 'local3.* /var/log/cranes.log' | sudo tee /etc/rsyslog.d/30-cranes.conf
! sudo systemctl restart rsyslog
! logger -p local3.info "crane 4 ready"
~ if has(/etc/rsyslog.d/30-cranes.conf, /local3/) && unit-restarted != rsyslog.service: The rule is written. rsyslog reads it only when it starts: `sudo systemctl restart rsyslog`.
~ if unit-restarted == rsyslog.service && has(/etc/rsyslog.d/30-cranes.conf, /local3/) && !exists(/var/log/cranes.log): Ready. Now send a test: `logger -p local3.info "crane 4 ready"`.
~ cmd /^logger (?!.*local3)/: That message has the normal category. Add `-p local3.info`.
~ cmd /^(echo|printf).*> *\/etc/: The arrow is done by your own shell, without root rights. Use `| sudo tee` and the file name.
# Keep the disk free
## rot > Rotate them
A log that nobody limits fills the disk one day. **logrotate** renames it, starts a new one, and throws away the oldest. Each program has its own small file in `/etc/logrotate.d`.
? Look at an example first: `cat /etc/logrotate.d/nginx`.
? You need the path of the log, then curly brackets, and between them three lines: how often, how many, and zipped.
? In `sudo nano /etc/logrotate.d/cranes`: `/var/log/cranes.log {`, `daily`, `rotate 7`, `compress`, `}`. Each on its own line.
! printf '/var/log/cranes.log {\n    daily\n    rotate 7\n    compress\n    missingok\n    notifempty\n}\n' | sudo tee /etc/logrotate.d/cranes
~ if exists(/etc/logrotate.d/cranes) && !has(/etc/logrotate.d/cranes, /rotate 7/): "Keep 7 old ones" is the line `rotate 7`.
~ if exists(/etc/logrotate.d/cranes) && !has(/etc/logrotate.d/cranes, /daily/): "Every day" is the line `daily`.
~ if exists(/etc/logrotate.d/cranes) && !has(/etc/logrotate.d/cranes, /compress/): Nearly. The line `compress` is missing.
## force > Rotate them
A mistake in this file can delete logs that you still need. So test it first: `-d` only talks about what it would do. `-f` does it at once, without waiting for the night.
? There are two runs of the same command, with different options.
? First `sudo logrotate -d /etc/logrotate.d/cranes`. Read what it says. Then the same with `-f`.
? `sudo logrotate -d /etc/logrotate.d/cranes`, then `sudo logrotate -f /etc/logrotate.d/cranes`. `ls /var/log/cranes*` shows the zipped old file.
! sudo logrotate -d /etc/logrotate.d/cranes
! sudo logrotate -f /etc/logrotate.d/cranes
~ cmd /^sudo logrotate -d/: That was the test, and nothing has changed. Now the same with `-f`.
~ cmd /^logrotate/: Logs belong to root, so you need `sudo`.
## size > Rotate them
The journal needs space too. It has its own commands: one shows the size, and another one throws away the oldest parts. That is called vacuum.
? Both are options of `journalctl`. The first one asks for the disk usage.
? `journalctl --disk-usage` shows the size. The option for cleaning is `--vacuum-size=` and a size.
? `journalctl --disk-usage`, then `sudo journalctl --vacuum-size=100M`.
! journalctl --disk-usage
! sudo journalctl --vacuum-size=100M
~ cmd /^journalctl --disk/: That is how big it is. Now make it smaller with `sudo journalctl --vacuum-size=100M`.
~ cmd /^journalctl --vacuum/: This deletes data, so it needs `sudo`.
