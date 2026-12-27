# Who are you?
## id > Users and groups
Every user belongs to one or more **groups**, so that a team can share files. `id` shows yours. `/etc/group` lists each group with its members.
? Type `id` and read the last part, after "groups=".
? You are in four groups. Now look up their members: `cat /etc/group`.
? The line `analysts:x:1500:learner,paige,martin` has all three names. The group is **analysts**.
~ ans sudo: Those members may act as root. Which group has paige and martin in it?
~ ans adm: That one may read logs. Which group has paige and martin in it?
~ ans learner: That is your private group. Which one do you share?
# Read and set permissions
## calc > Reading `rwxr-x---`
There are three kinds of people: the **owner**, the **group** and everyone else. Each may read, write or execute. As a number, read is 4, write is 2 and execute is 1, and you add them up.
? Open the Permission Calculator, the golden icon with a shield. Work row by row.
? Owner: Read and Write. Group: only Read. Everyone else: nothing.
? The numbers are 4+2 = 6, then 4, then 0. You can also type **640** into the box "In numbers".
~ if perm.mode == 644: Almost. The last number is for everyone else, and they should get nothing.
~ if perm.mode == 660: Almost. The group should only read, not write.
## x > Changing
A script is just text until you allow it to run. `chmod +x file` adds that permission. `./` in front means "the one in this folder".
? Try to run it first with `./report.sh`, and read the error.
? It is not marked as executable. `chmod` changes that, and `+x` adds the permission.
? `chmod +x report.sh`, then `./report.sh`
! chmod +x report.sh
! ./report.sh
~ cmd /^\.\/report\.sh/: Permission denied, because it is not executable yet. Use `chmod +x report.sh` first.
~ cmd /^report\.sh/: The shell does not look in the current folder by itself. Add `./` in front.
~ cmd /^chmod .*report/: Now run it: `./report.sh`
## key > Changing
A **private key** opens servers, like a house key. If others can read it, they can copy it, and `ssh` refuses to use it. Only the owner should be able to read and write it.
? Look at it with `ls -l keys`. Who may read it now?
? You want `rw-` for the owner, and nothing for the other two. In numbers that is 4+2, 0, 0.
? `chmod 600 keys/id_backup`
! chmod 600 keys/id_backup
~ cmd /^chmod 700 .*id_backup/: Nearly. A key is not a program, so it does not need execute.
~ cmd /^chmod 400 .*id_backup/: Safe, but the task asks for read and write. Which number is that?
~ prog chmod
# Fix real mistakes
## ww > Reading `rwxr-x---`
A file that everyone can change is a gift to an attacker. `find` can search for permissions: `-perm -o+w` means "others may write".
? `find` can search by permission. The word for others is `o`, and writing is `w`.
? `-perm -o+w` finds everything that others may change. Add `-type f` for files only.
? `find /srv -type f -perm -o+w` shows /srv/share/**payments.csv**.
## fix > Changing
`chmod` also understands letters: `u` for the owner, `g` for the group and `o` for others, with `+` or `-`. You may only change your own files, unless you use `sudo`.
? Use letters this time: which group of people, plus or minus, which right?
? `o-w` takes writing away from others. The file is not yours, so you need `sudo`.
? `sudo chmod o-w /srv/share/payments.csv`. The password is `shellschool`. You do not see it while you type.
! sudo chmod o-w /srv/share/payments.csv
~ cmd /^chmod .*payments/: It belongs to paige, so you are not allowed. Put `sudo` in front.
~ cmd /^sudo chmod o\+/: A plus adds access. You want to take it away, so use a minus.
## own > Changing
Often the answer is not more permissions but the right owner. `chown user:group file` changes both, and only root may do it.
? The command for changing the owner is short for "change owner".
? `chown user:group folder`. Only root may do it.
? `sudo chown www-data:www-data /srv/www/intranet/upload`
! sudo chown www-data:www-data /srv/www/intranet/upload
~ cmd /^sudo chmod 777/: That would let everyone in, which is the kind of mistake you just fixed. Change the owner instead.
~ cmd /^chown /: Only root may give files away. Put `sudo` in front.
~ cmd /^sudo chown www-data \S+$/: The user is right. Change the group too: `www-data:www-data`.
# With great power
## shadow > Users and groups
`/etc/shadow` holds everybody's password hashes, so normal users may not read it. `sudo` runs one command as root, and writes it in the log.
? Two commands. The first one is supposed to fail.
? Read the file with `cat`. Then do exactly the same with `sudo` in front.
? `cat /etc/shadow`, then `sudo cat /etc/shadow`. Tip: `sudo !!` repeats the last command as root.
! cat /etc/shadow
! sudo cat /etc/shadow
~ cmd /^cat \/etc\/shadow/: Denied, as it should be. Now do the same with `sudo` in front.
~ cmd /^sudo .*shadow/: That worked. Now try it once without `sudo`, to see the difference.
## suid > Special bits
Some programs run with their owner's rights, whoever starts them. `passwd` needs that to change the shadow file. The bit is called **setuid**, and its number is 4000.
? Search the whole computer for files with that special bit.
? `find / -type f -perm -4000`, and hide the errors with `2>/dev/null`.
? There are **3**: passwd, su and sudo. Any extra one on this list would be worth a closer look.
## umask > Changing
New files get default permissions. `umask` says which ones to leave out. With 022, others may still read. Which number leaves nothing for the group and others?
? `umask` says what to take away. You want the group and others to have nothing.
? 0 takes nothing away and 7 takes everything away. So: 0 for the owner, 7 for the group, 7 for others.
? `umask 077`, then `touch diary.txt`, then `ls -l diary.txt`.
! umask 077
! touch diary.txt
~ cmd /^umask 022/: That still lets others read new files. Take everything away from group and others.
~ cmd /^umask 077/: Good. Now create the file with `touch diary.txt`.
~ if exists(/home/learner/diary.txt) && ran(umask): That file was made with the old setting. Remove it, set the umask, then create it again.
## root > Root, with care
**Root** may do anything, and nothing asks if you are sure. `sudo -i` opens a root shell, and the prompt changes from `$` to `#`. Leave it as soon as you are done.
? `sudo` can also open a whole shell.
? The option is `-i`. Look at how the prompt changes.
? `sudo -i`, then `whoami`, then `exit`. Always go back when you are done.
! sudo -i
! whoami
! exit
~ if became: You are root now. Look at the prompt, type `whoami`, then `exit`.
