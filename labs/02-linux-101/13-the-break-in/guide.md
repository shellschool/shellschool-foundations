# Save the evidence
## ev > A plan
Everything you do on a hacked computer changes it. So copy the logs first and take a fingerprint of each copy. Then you can prove later that nobody edited them.
? Make a folder first. Both logs are under /var/log.
? auth.log is directly in /var/log, and access.log is in /var/log/nginx. Copy both with one `cp`.
? `mkdir evidence`, `cp /var/log/auth.log /var/log/nginx/access.log evidence/`, `sha256sum evidence/*`
! mkdir evidence
! cp /var/log/auth.log /var/log/nginx/access.log evidence/
! sha256sum evidence/*
~ if exists(/home/learner/evidence/auth.log) && !exists(/home/learner/evidence/access.log): One of two. The web log is in /var/log/nginx.
~ if exists(/home/learner/evidence/auth.log) && exists(/home/learner/evidence/access.log): Both are copied. Now run `sha256sum evidence/*`.
# Follow the trail
## in > Brute force
Hundreds of failed logins are normal on the internet. What matters is the one that **worked**. Staff here use keys, so a login with a password stands out.
? Failures say "Failed password". What would a success say?
? It says "Accepted". Staff log in with "publickey", so look for "Accepted password".
? `grep 'Accepted password' /var/log/auth.log`. It is deploy from 198.51.100.201, at **02:02**.
~ cmd /^grep .*Accepted (?!password)/: Most of these are staff with their keys. Look only for "Accepted password".
~ ans 09:14: That is the time now. Search auth.log for "Accepted password".
## web > Web shells
One address links the two logs. You found it in the login log. Now see what the same visitor did on the website.
? You have the address. Search the web log for it.
? The web log is /var/log/nginx/access.log, or your copy in evidence. Read the requests from top to bottom, like a story.
? `grep 198.51.100.201 /var/log/nginx/access.log`. They uploaded something, used .thumbs.php, and downloaded export.tar.gz.
! grep 198.51.100.201 /var/log/nginx/access.log
~ cmd /^grep .*Failed/: Many addresses fail. Take the one that got in, and search the web log for it.
## proc > Where attackers hide on Linux
Attackers give programs boring names. Real kernel threads appear in square brackets, like `[kswapd0]`. One entry has a similar name but shows a path to a file.
? List all processes, and look for a name that sounds like the kernel but has a path.
? Kernel threads look like `[kswapd0]` and belong to root. Look at the processes that belong to deploy.
? `ps aux | grep kworker` shows /tmp/.x/kworker with PID **40188**. No kernel thread lives in /tmp.
~ cmd /^ps aux$/: It is a long list. Look at who owns each process. Kernel threads always belong to root.
~ ans 84: That one is genuine: square brackets, owned by root, no file.
## flag > Where attackers hide on Linux
You know the path from the process list. Do not run it. You have a tool that prints the readable text inside a program.
? Which command shows the readable text in a program? You used it in lab 4.
? The path is in the process list: /tmp/.x/kworker.
? `strings /tmp/.x/kworker`. Look for SHELLSCHOOL. Above it is the attacker's server and port.
~ cmd /^\/tmp\/\.x\/kworker/: Never run the suspect. Use `strings` on it.
# Throw them out
## kill > Where attackers hide on Linux
If you only stop the program, it comes back. Something starts it again every few minutes. Look for files in `/etc` that changed last night.
? There are two jobs: stop the program, and find what starts it.
? Scheduled jobs are in /etc/cron.d. `sudo find /etc -type f -mtime -1` shows which file is new.
? `sudo kill 40188`, then `sudo rm /etc/cron.d/logcheck`. The password is `shellschool`.
! sudo kill 40188
! sudo rm /etc/cron.d/logcheck
~ if noproc(kworker): It has stopped for now. Find out what would start it again: `sudo find /etc -type f -mtime -1`.
~ if gone(/etc/cron.d/logcheck): The scheduled job is gone. The program itself is still running.
~ cmd /^kill /: It belongs to deploy, so you need `sudo`.
## shell > Web shells
The web shell lets them run commands through the website, and the hidden program calls them back. Both have to go. `ls -a` shows names that start with a dot.
? You know both paths already: one from the web log, one from the process list.
? The website is in /srv/www/site, and uploads go to the folder uploads. `ls -la` shows the hidden file.
? `sudo rm /srv/www/site/uploads/.thumbs.php /tmp/.x/kworker`
! sudo rm /srv/www/site/uploads/.thumbs.php /tmp/.x/kworker
~ if gone(/tmp/.x/kworker): The program is gone. The web shell is still in the uploads folder.
~ if gone(/srv/www/site/uploads/.thumbs.php): The web shell is gone. The hidden program is still in /tmp/.x.
## keys > Where attackers hide on Linux
An SSH key in `authorized_keys` opens the account without a password, even after you change it. Compare the comment at the end of each line. One of them belongs to the build server and must stay.
? Keys are in the home of the account, in the folder .ssh. Look at the file with `sudo cat`.
? There are two lines. The comment at the end says who each key belongs to. Remove only the one you do not recognise.
? `sudo sed -i '/nowhere/d' /home/deploy/.ssh/authorized_keys` deletes the line that contains "nowhere". `sudo nano` works too.
! sudo sed -i '/nowhere/d' /home/deploy/.ssh/authorized_keys
~ if gone(/home/deploy/.ssh/authorized_keys): Now the build server cannot get in either. Press Reset if you want to try again, and remove only one line.
~ cmd /^(cat|nano|vim|sed) .*authorized_keys/: This file belongs to deploy, so you need `sudo`.
## pw > Brute force
They guessed the old password, so they know it. A long one made of random words is hard to guess. The best fix is to allow only keys.
? It is the command for passwords, with the name of the account behind it.
? You are changing somebody else's password, so you need `sudo`.
? `sudo passwd deploy`, then type the new password twice. Eight characters or more.
! sudo passwd deploy
~ cmd /^passwd/: That would change your own password. Use `sudo passwd deploy`.
# Report it
## rep > A plan
Write what happened, how you know, and what to change. Somebody who was not there should be able to follow it.
? Open **Incident Report** in the dock. Every wrong field tells you where to look.
? To count the failed attempts: `grep 198.51.100.201 /var/log/auth.log | grep 'Nov 18 02' | grep -c Failed`. To see what they packed: `sudo cat /home/deploy/.bash_history`.
? 198.51.100.201, deploy, 38, .thumbs.php, export.tar.gz, /srv/share, a cron job called logcheck, an SSH key in authorized_keys, keys only or limits on login attempts.
