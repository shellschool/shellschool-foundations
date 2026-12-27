# Somebody starts
## add > Create an account
An account needs a name, a home folder and a login shell. `useradd` makes only what you ask for: without `-m`, there is no home folder. `adduser` asks for everything instead. Both need `sudo`.
? There are two ways: `useradd` with options, or `adduser`, which asks you questions.
? For `useradd`, `-m` makes the home folder and `-s` sets the shell.
? `sudo useradd -m -s /bin/bash -c "Miso Lindqvist" miso`. The password for sudo is `shellschool`.
! sudo useradd -m -s /bin/bash -c "Miso Lindqvist" miso
~ if account(miso) && !isdir(/home/miso): The account exists, but it has no home folder. Delete it with `sudo userdel miso`, and use `-m` this time.
~ if account(miso) && isdir(/home/miso) && !has(/etc/passwd, /^miso:.*:\/bin\/bash$/m): Nearly. Her shell is not bash. Change it: `sudo usermod -s /bin/bash miso`.
~ cmd /^(useradd|adduser)/: Only root may create accounts. Put `sudo` in front.
## pw > Create an account
You choose the first password, so you know it. That is why she should replace it at once. `chage` controls the age of a password, and an age of "day 0" means: too old, change it now.
? Two commands: one sets the password, the other one lets it expire.
? `sudo passwd miso` asks for the new password twice. At least 8 characters. Then `chage` with `-d 0`.
? `sudo passwd miso`, then `sudo chage -d 0 miso`. Check with `sudo chage -l miso`.
! sudo passwd miso
! sudo chage -d 0 miso
~ if passwd-set == miso: The password is set. Now let it expire: `sudo chage -d 0 miso`.
~ cmd /^passwd miso/: You may change only your own password. For somebody else, you need `sudo`.
~ cmd /^sudo passwd$/: That is the password of root. Write her name behind it.
## grp > Groups
Groups decide which files a person can open. `usermod -G` **replaces** the whole list. `-aG` adds to it. Forgetting the `a` has locked many administrators out of their own server.
? Look at her groups first: `id prism`.
? You need `usermod` with two options that belong together: append, and groups.
? `sudo usermod -aG berth prism`, then check with `id prism`. She should be in both groups.
! sudo usermod -aG berth prism
~ if member(prism, berth) && !member(prism, analysts): She is in berth now, but she lost analysts. That is what a missing `-a` does. Repair it: `sudo usermod -aG analysts prism`.
~ cmd /^usermod/: This changes the system, so it needs `sudo`.
## join > Groups
The same again, for the new colleague. The analysts share `/srv/share`, so she needs this group for her work.
? It is the same command as before, with another name and another group.
? `usermod -aG`, then the group, then the person.
? `sudo usermod -aG analysts miso`
! sudo usermod -aG analysts miso
~ cmd /-aG miso analysts/: The group comes first, then the person.
# Clean up
## zero > Find what should not be there
Linux does not look at the name. **Number 0 is root**, whatever it is called. A second account with this number has all rights, and hardly anyone notices it. The number is the third field in `/etc/passwd`.
? Look through `/etc/passwd`, at the third field of every line.
? `awk -F: '$3 == 0' /etc/passwd` prints only the lines where the number is 0.
? The second one is **svc-old**. On a real server, you would now find out who made it, and when.
~ ans root: That one is right. Which other line has a 0 in the third field?
~ ans daemon: That is number 1. Look for a 0 in the third field.
## lock > When somebody leaves
A locked password stops logins with a password. But an SSH key does not need one. So you also give the account an end date. After that day, nobody gets in at all.
? `usermod` can do both: one option locks, another one sets the end date.
? `-L` locks the password. `-e` and a date, written as year-month-day, ends the account.
? `sudo usermod -L -e 2026-11-17 marble`. Check with `sudo chage -l marble`.
! sudo usermod -L -e 2026-11-17 marble
~ if locked(marble) && !has(/etc/shadow, /^marble:(?:[^:]*:){6}\d+:$/m): His password is locked, but an SSH key would still work. Add the end date: `sudo usermod -e 2026-11-17 marble`.
~ if !locked(marble) && has(/etc/shadow, /^marble:(?:[^:]*:){6}\d+:$/m): The end date is set. Lock the password too: `sudo usermod -L marble`.
~ cmd /userdel/: Do not delete it yet. His files are still needed, and we want to know who owned them.
## hand > When somebody leaves
His files still have his name on them. Somebody else has to take over. `find` can search for the owner, and `-exec` runs a command on everything it finds. `{}` stands for the names.
? Look first, change later: `find /srv/share -user marble`.
? Then add the command: `-exec chown prism {} +`. Changing the owner needs `sudo`.
? `sudo find /srv/share -user marble -exec chown prism {} +`
! sudo find /srv/share -user marble -exec chown prism {} +
~ if owner(/srv/share/forecast, prism): You changed everything in the folder, also what belonged to others. Give the folder back: `sudo chown root /srv/share/forecast`.
~ if owner(/srv/share/rates-2026.csv, prism) && !owner(/srv/share/forecast/q4.csv, prism): One file is done. There are more in the subfolder: `find /srv/share -user marble`.
~ cmd /^find .*-user marble *$/: These are his files. Now add `-exec chown prism {} +` and put `sudo` in front.
## del > When somebody leaves
This trainee left long ago, and nothing of theirs is needed. An old account that nobody watches is a gift for attackers. `userdel` removes the account, and with one option also the home folder.
? The command is `userdel`.
? The option `-r` removes the home folder too.
? `sudo userdel -r tempuser`
! sudo userdel -r tempuser
~ if !account(tempuser) && exists(/home/tempuser): The account is gone, but the folder is still there. Delete it with `sudo rm -r /home/tempuser`.
~ cmd /^userdel/: This needs `sudo`.
## svc > Create an account
Services get an account of their own. If somebody breaks into the service, they get only its few rights. Such an account has a low number, no home folder, and a shell that refuses every login.
? `useradd` has an option for system accounts, and one for the shell.
? `-r` makes it a system account. The shell that says no is `/usr/sbin/nologin`.
? `sudo useradd -r -s /usr/sbin/nologin svc-tide`
! sudo useradd -r -s /usr/sbin/nologin svc-tide
~ if account(svc-tide) && !has(/etc/passwd, /^svc-tide:.*(nologin|false)$/m): The account exists, but somebody could log in with it. Change the shell: `sudo usermod -s /usr/sbin/nologin svc-tide`.
~ if has(/etc/passwd, /^svc-tide:x:\d{4}:/m): That is a normal account. Delete it, and use `-r` this time.
# Who may do what
## who > sudo rules
Rules for `sudo` are often spread over several small files. Each line says who may do what. `NOPASSWD: ALL` is the most dangerous one: whoever gets into that account is root at once.
? The files are readable only for root: `sudo ls /etc/sudoers.d`.
? Search all of them for the dangerous word: `sudo grep -r NOPASSWD /etc/sudoers.d`.
? It is **deploy**. The comment says "needed for the release in 2024". Nobody has removed it since.
~ ans learner: You have to type your password. Look for NOPASSWD.
~ ans ops: Ops may do a lot, but with a password. Look for NOPASSWD.
## rule > sudo rules
Give exactly what the job needs, and nothing more. This is called **least privilege**. A rule names the person, where it counts, as whom, and the full command. `visudo` checks it before saving.
? Make a new file with `sudo visudo -f /etc/sudoers.d/miso`. It needs only one line.
? The pattern is: who, `ALL=(root)`, and the full command with its path.
? The line is `miso ALL=(root) /usr/bin/systemctl restart nginx`. Check with `sudo -l -U miso`.
! echo 'miso ALL=(root) /usr/bin/systemctl restart nginx' | sudo tee /etc/sudoers.d/miso
! sudo visudo -c
~ if maysudo(miso, /usr/bin/cat /etc/shadow): She may do everything now. Limit the rule to the one command, and check that she is not in the group sudo.
~ if maysudo(miso, /usr/bin/systemctl stop ssh): This rule allows every `systemctl` command. Write it out completely: `/usr/bin/systemctl restart nginx`.
~ if exists(/etc/sudoers.d/miso) && !maysudo(miso, /usr/bin/systemctl restart nginx): The file is there, but the rule does not work yet. Compare it with: `miso ALL=(root) /usr/bin/systemctl restart nginx`.
~ if visudo-check == 1: `visudo` found a mistake. Every command needs its full path, like `/usr/bin/systemctl`.
## safe > sudo rules
Old rules stay for years, because nobody dares to touch them. The release from 2024 is long done. You can delete the file, or limit the rule to what the account really needs.
? The rule is in its own file in `/etc/sudoers.d`.
? Remove the file with `sudo rm`, or edit it with `sudo visudo -f`.
? `sudo rm /etc/sudoers.d/deploy`. Check with `sudo -l -U deploy`.
! sudo rm /etc/sudoers.d/deploy
~ cmd /^rm /: The file belongs to root, so you need `sudo`.
~ cmd /userdel.*deploy/: The account is still needed for the website. Only the rule has to go.
## skip > sudo rules
A strange detail that has cost people hours: `sudo` ignores files with a dot in their name. So backup copies do no harm, but a file called `miso.conf` does nothing either. `visudo -c` lists the files it really reads.
? Compare what is in the folder with what `sudo` reads.
? `sudo ls /etc/sudoers.d` shows all files. `sudo visudo -c` shows only those that count.
? **ops.bak** is missing in the second list, because of its dot.
~ ans readme: That one is read, but it contains only comments. Compare `sudo ls /etc/sudoers.d` with `sudo visudo -c`.
~ ans deploy: That one was read, and that was the problem. Which name has a dot?
# Share files
## dir > Shared folders
In a shared folder, new files should belong to the whole group. That is what the **setgid** bit does: a 2 in front of the normal numbers. 770 lets owner and group do everything, and all others nothing.
? Three steps: make the folder, give it to the group, set the rights.
? `sudo mkdir`, then `sudo chgrp berth`, then `sudo chmod` with four digits. The first one is 2.
? `sudo mkdir /srv/berths`, `sudo chgrp berth /srv/berths`, `sudo chmod 2770 /srv/berths`. `ls -ld /srv/berths` shows an s.
! sudo mkdir /srv/berths
! sudo chgrp berth /srv/berths
! sudo chmod 2770 /srv/berths
~ if isdir(/srv/berths) && !owner(/srv/berths, root:berth): The folder is there. Now give it to the group: `sudo chgrp berth /srv/berths`.
~ if mode(/srv/berths, 770): Nearly. Without setgid, new files keep the group of their creator. Use `2770`.
~ if owner(/srv/berths, root:berth) && mode(/srv/berths, 755): The group is right. Now the rights: `sudo chmod 2770 /srv/berths`.
## acl > One more person: ACLs
The auditor needs to read one file, for one week. If you put them into the group, they see everything. An **ACL** adds one person to one file, and the normal rights stay as they are.
? There is a command that sets an entry for one more person: `setfacl`.
? The entry has three parts with colons: `u` for user, the name, and the right. `-m` adds it.
? `sudo setfacl -m u:auditor:r /srv/share/rates-2026.csv`. `ls -l` now shows a `+`, and `getfacl` shows the details.
! sudo setfacl -m u:auditor:r /srv/share/rates-2026.csv
~ if member(auditor, analysts): Now the auditor can read everything of the analysts. Take that back with `sudo gpasswd -d auditor analysts`, and use `setfacl`.
~ if !mode(/srv/share/rates-2026.csv, 640): Now others can read it too. Set it back with `sudo chmod 640`, and use `setfacl` for the auditor.
~ if acl(/srv/share/rates-2026.csv, auditor, 6): The auditor can also change the file. Only `r` was asked for.
~ cmd /^setfacl/: Only the owner or root may do that. Put `sudo` in front.
