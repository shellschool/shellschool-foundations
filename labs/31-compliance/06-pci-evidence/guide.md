# Files, not stories
## fw > What evidence is
The first request is the simplest: run a command, write its output into a file, look at the file, hand it in. The same four steps come back in every task. Do not skip the third one: an error message appears on the screen, while the file stays empty.
? Only root may ask for the rules of the firewall: `sudo ufw status verbose`
? `sudo ufw status verbose > ~/evidence/firewall.txt`, and then `cat ~/evidence/firewall.txt`
? In the `Evidence Room`, choose `1.2.7`, choose the file `firewall.txt`, and press `Hand in`.
~ if ev.fw == returned: Read the answer below the file. Was the command run with `sudo`?
~ prog ufw
## leak > No secrets in the evidence folder
Martin wanted to save you some work. Look into his file with `cat`, and think for a moment about who will read this folder. Then hand it in all the same, once, here in the lab where it does no harm. Ellen's answer is one that you will remember.
? The request is `8.3.2`. The file is already in your folder.
? Choose `8.3.2`, then `passwords-martin.txt`, and press `Hand in`.
~ if ev.open == hash: Choose the file in the list, then press `Hand in`.
## hash > No secrets in the evidence folder
Ellen does not want to know the passwords, and not their hashes either. She wants to know whether they are stored in a good way. One single line in a settings file says that. Take away the dangerous file first, because this folder is copied every evening.
? `rm ~/evidence/passwords-martin.txt`
? The setting stands in a file that everybody may read. Take only the line with `pam_unix.so`.
? `grep pam_unix.so /etc/pam.d/common-password > ~/evidence/passwords.txt`, then hand in `passwords.txt` for `8.3.2`.
~ if ev.hash == accepted && exists(/home/learner/evidence/passwords-martin.txt): The answer is accepted. But Martin's file is still in the folder.
~ cmd /shadow/: Never take `/etc/shadow` for this. The setting is in `/etc/pam.d/common-password`.
~ prog rm
## time > Nine requirements and their commands
An assessor compares the log of the door, the log of the server and the log of the bank. This only works if all three have the same time. So there is a requirement for the clocks alone. One command shows whether the server gets its time from the network.
? The command is `timedatectl`.
? `timedatectl > ~/evidence/time.txt`, then hand it in for `10.6.1`.
~ cmd /date > /: `date` shows the time, but not where it comes from. Try `timedatectl`.
~ prog timedatectl
# Look before she does
## lock > Nine requirements and their commands
Now do not hand in blindly. Read the setting, and compare it with the request: at most 10 attempts, at least 30 minutes. One look before is better than a finding afterwards. The file counts in seconds, and it belongs to root.
? `cat /etc/security/faillock.conf`: twenty attempts and ten minutes. Both are wrong.
? `sudo nano` or `sudo sed -i` can change it. 30 minutes are 1800 seconds.
? `sudo sed -i -e 's/^deny = .*/deny = 10/' -e 's/^unlock_time = .*/unlock_time = 1800/' /etc/security/faillock.conf`, then `cat /etc/security/faillock.conf > ~/evidence/lockout.txt`, and hand it in for `8.3.4`.
~ if ev.lock == returned: Have you written the file again after the change? The evidence is a copy, it does not change by itself.
~ prog sed
## mfa > Nine requirements and their commands
Everybody who reaches this server over the network must show two things: something he has, and something he knows or gets on his telephone. The setting looks harmless, but one single character decides whether it means "both" or "one of them".
? Look into the folder: `ls /etc/ssh/sshd_config.d`
? `cat /etc/ssh/sshd_config.d/10-pay.conf > ~/evidence/ssh.txt`
? Hand in `ssh.txt` for `8.4.2`. In real life you would show `sudo sshd -T` as well: these are the settings that really count.
~ if ev.mfa == returned: She wants to see the line `AuthenticationMethods`. It is not in the large file `sshd_config`, but in the small one below `sshd_config.d`.
~ prog cat
## gap > When you find a gap
Twelve months of logs: do we have them? You could hand in the list and wait. Count first. The names have the month in them, so a hole is easy to see if you go through them one by one, from November 2025 to November 2026.
? `ls /var/log/pay` shows one file for each month.
? After February comes April.
? The missing month is **2026-03**.
~ ans 2026-04: This one is there. Look one step earlier.
~ prog ls
## logs > When you find a gap
In March, somebody moved a file to make room and never brought it back. You are lucky: a copy lies in the backups. Put it back where it belongs, and make the list. If it had been lost, the honest answer would have been: lost, since then we have an alarm for it.
? `sudo find /var/backups -name '*2026-03*'` finds the copy.
? `sudo cp /var/backups/logs/pay-2026-03.log /var/log/pay/`
? Then `ls -l /var/log/pay > ~/evidence/logs.txt`, and hand it in for `10.5.1`.
~ if exists(/var/log/pay/pay-2026-03.log) && !has(/var/log/pay/pay-2026-03.log, /tok_4417/): This file is not the original. Never make a log yourself. Copy the one from the backup.
~ prog cp
# Ask the database
## cards > Asking the database
Last week you cleaned up the files. Now show how the database stores a card. Ellen wants whole rows, because a list without a column makes an assessor curious. `psql` runs one statement and ends, so its answer can go straight into a file.
? The database is called `pay`, the table `payments`. `LIMIT 5` gives five rows.
? `psql pay -c "SELECT * FROM payments LIMIT 5" > ~/evidence/cards.txt`
? Look at it with `cat`, and hand it in for `3.5.1`.
~ if ev.cards == returned: She wants all columns: `SELECT *`.
~ prog psql
## count > Asking the database
An account that nobody uses is a door that nobody watches. 90 days before today is 20 August. Count first, so that you know what to expect. And do not count those that are switched off already: they are a door that is closed.
? Two conditions: `active`, and `last_login` before `'2026-08-20'`.
? `psql pay -c "SELECT * FROM accounts WHERE active AND last_login < '2026-08-20'"`
? There are **2**: a test account from 2024, and Sarah, who is away until February.
~ ans 3: Is one of them switched off already? Only active accounts count.
~ prog psql
## idle > Asking the database
Sarah has done nothing wrong, she is on a long leave. The rule counts for her all the same: when she is back, Paige switches her account on again in a minute. The test account with admin rights is another story. Change both, and then make the list.
? `UPDATE accounts SET active = false WHERE ...` changes rows. Try the condition with `SELECT` first.
? `psql pay -c "UPDATE accounts SET active = false WHERE last_login < '2026-08-20'"`
? `psql pay -c "SELECT username, last_login FROM accounts WHERE active ORDER BY last_login" > ~/evidence/idle.txt`, then hand it in for `8.2.6`.
~ if sql(SELECT count(*) < 10 FROM accounts): Some accounts are deleted now. Old logs point to them. Reset the lab, and switch them off instead.
~ if sql(SELECT count(*) = 0 FROM accounts WHERE active): Nobody can work any more. The condition was missing. Reset the lab.
~ prog psql
## left > Asking the database
The list of the database knows accounts, the list of Lily knows people. Put them side by side. Somebody has an active account and is not on Lily's list, and he signed in in September for the last time. The 90 days do not catch him: he left only seven weeks ago.
? `cat ~/people/staff.txt` beside `psql pay -c "SELECT username, person FROM accounts WHERE active"`
? It is Neil Barton: `psql pay -c "UPDATE accounts SET active = false WHERE username = 'neil'"`
? `psql pay -c "SELECT username, person FROM accounts WHERE active" > ~/evidence/people.txt`, then hand it in for `8.2.5`.
~ if ev.left == returned: Read which name Ellen has found. After the change, write the file again.
~ prog psql
# Seal it
## seal > Seal it
Nine files, nine times "accepted". Months later, somebody may say: "this file looked different then". With a check sum you can answer. Change one letter in a file, and its sum is another one. Put the list outside of the folder, or it would try to contain itself.
? `sha256sum` prints the check sum of each file that you name. `*` stands for all of them.
? `sha256sum ~/evidence/* > ~/evidence.sha256`
? If a request is still open in the Evidence Room, finish it first. Then run the command, and test it with `sha256sum -c ~/evidence.sha256`.
~ if exists(/home/learner/evidence/evidence.sha256): The list lies in the folder itself. Write it one level higher: `~/evidence.sha256`.
~ if exists(/home/learner/evidence.sha256) && ev.accepted <= 8: The list is there, but not all nine requests are accepted yet.
~ prog sha256sum
