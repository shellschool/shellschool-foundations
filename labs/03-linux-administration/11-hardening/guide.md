# Measure first
## score > What hardening means
You can only show that something became better if you measured it before. **lynis** looks at the whole computer and gives points. It changes nothing, so it is safe to run at any time.
? The tool is called `lynis`. Type only its name to see how to use it.
? It wants to look everywhere, so it needs `sudo`: `sudo lynis audit system`.
? The hardening index is **40**. And you get a list of nine warnings, which is your plan for today.
# Close what nobody needs
## clear > Services that nobody needs
Every open port is a door. Behind each one is a program that can have mistakes. One service here is older than encryption itself: everything you type travels readable through the network, also your password.
? List the open ports: `sudo ss -tlnp`.
? Look for a program with a name that reminds you of the 1970s: telnetd.
? It listens on port **23**.
~ ans 631: That is for printing. Nobody needs it here either, and it is the next one. But which one is for logging in?
~ ans 22: That is SSH, the encrypted replacement. Which one is the old one?
## telnet > Services that nobody needs
Two things are needed. `stop` ends it now, but the next boot would start it again. `disable` removes it from the boot, but does not stop it. One option of systemctl does both together.
? The command is `systemctl disable`, with an option that means "and also now".
? The option is `--now`.
? `sudo systemctl disable --now telnetd`
! sudo systemctl disable --now telnetd
~ if !active(telnetd) && enabled(telnetd): It is stopped, but the next boot starts it again. `sudo systemctl disable telnetd`.
~ if active(telnetd) && !enabled(telnetd): It will not start at the next boot, but it is still running now. `sudo systemctl stop telnetd`.
## cups > Services that nobody needs
A disabled service can still be started, by hand or by another service that wants it. **Masking** connects it to /dev/null, so nothing can start it. Use this for things that must never run.
? The word is `mask`, and it also knows `--now`.
? `sudo systemctl mask --now cups`
! sudo systemctl mask --now cups
~ if !active(cups) && !masked(cups): It is stopped, but something else could start it. Use `mask` instead of `disable`.
~ if active(cups) && masked(cups): It is masked, but still running. Stop it: `sudo systemctl stop cups`.
# Take away rights
## suid > Programs with too many rights
The **SUID bit** lets a program run with the rights of its owner. For a few system programs that is normal. But if one of root's programs in an unusual folder has it, one mistake inside makes everybody root.
? `find` can search for permissions. The number of the SUID bit is 4000.
? `find / -perm -4000 -type f 2>/dev/null`. Which path is not in /usr/bin or /usr/lib?
? It is **/usr/local/bin/disk-helper**.
~ ans /usr/bin/passwd: That one needs it: every user must be able to change the own password. Look for an unusual folder.
~ ans /usr/bin/sudo: That one needs it, or it could not do its job. Look for an unusual folder.
## nosuid > Programs with too many rights
You do not need to delete the program. Without the bit, it runs with the rights of the person who starts it, like every other program.
? The command is `chmod`. You take something away from the user part.
? The letter for the bit is `s`: `u-s`.
? `sudo chmod u-s /usr/local/bin/disk-helper`
! sudo chmod u-s /usr/local/bin/disk-helper
~ if gone(/usr/local/bin/disk-helper): You deleted it. Somebody may still need the program. Use "Reset", and only change its rights.
## ww > Files that everybody can change
Think like an attacker: root runs a script, and everybody may write into it. Then everybody can give orders to root. `find` shows such files, with the test "others may write".
? The test is `-perm -o+w`. Search in /etc, /opt and /usr/local.
? `find /etc /opt /usr/local -type f -perm -o+w`
? It is **/opt/harbour/deploy.sh**. Its first comment says that root runs it.
## fixww > Files that everybody can change
The owner root should keep all rights. Everybody else may read and run it, but not write.
? As a number: 7 for the owner, and 5 for the group and the others.
? `sudo chmod 755 /opt/harbour/deploy.sh`
! sudo chmod 755 /opt/harbour/deploy.sh
~ if mode(/opt/harbour/deploy.sh, 775): Now the group may still write. Take that away too: 755.
# The front door
## ssh > The login
Attackers know one name on every Linux server: root. Without a direct login, they need a name and a password, and `sudo` writes down who did what. The banner comes from a file that you fill in the next step. Test the settings before you load them.
? Write two lines into a new file in `/etc/ssh/sshd_config.d/`, for example `10-harbour.conf`.
? The lines are `PermitRootLogin no` and `Banner /etc/issue.net`. Then test with `sudo sshd -t`.
? Save the file with `sudo nano /etc/ssh/sshd_config.d/10-harbour.conf`, then `sudo systemctl reload ssh`.
! printf 'PermitRootLogin no\nBanner /etc/issue.net\n' | sudo tee /etc/ssh/sshd_config.d/10-harbour.conf
! sudo sshd -t
! sudo systemctl reload ssh
~ if has(/etc/ssh/sshd_config.d/10-harbour.conf, /PermitRootLogin no/) && !sshd(permitrootlogin, no): The file is ready. The running service must read it: `sudo systemctl reload ssh`.
~ if sshd(permitrootlogin, no) && !sshd(banner, /etc/issue.net): root is locked out. The banner line is still missing: `Banner /etc/issue.net`.
## banner > The login
Now the text itself. At the moment, the file tells every stranger which system and version you use. That helps only attackers. Replace it with a warning.
? Overwrite the whole file, do not only add a line.
? `echo` and `sudo tee` can do it, or `sudo nano /etc/issue.net`.
? `echo "Authorised use only. All activity is recorded." | sudo tee /etc/issue.net`
! echo "Authorised use only. All activity is recorded." | sudo tee /etc/issue.net
~ if has(/etc/issue.net, /Ubuntu/) && has(/etc/issue.net, /use only/i): Good text, but the line with the version is still there. Remove it.
~ cmd /^echo .*> *\/etc\/issue/: The arrow is done by your own shell, without root rights. Use `| sudo tee /etc/issue.net`.
## pw > The login
A long password is harder to guess than a short one with strange characters. Lines that begin with `#` are only comments, so the rule in this file is not active yet.
? Open the file with `sudo nano`, and look for `minlen`.
? Remove the `#` in front, and change the number.
? The line should be `minlen = 14`.
! sudo sed -i 's/^# minlen = 8/minlen = 14/' /etc/security/pwquality.conf
~ if has(/etc/security/pwquality.conf, /^#\s*minlen\s*=\s*14/m): The number is right, but the `#` still makes it a comment. Remove it.
# Watch and block
## audit > Who changed that? auditd
**auditd** sits in the kernel, so nobody can go around it. `/etc/shadow` holds the passwords. If it changes, somebody created a user or changed a password. A rule has three parts: the file, the kind of access, and a name for searching.
? The rule goes into a new file, `/etc/audit/rules.d/harbour.rules`. The lesson shows how it looks.
? `-w /etc/shadow -p wa -k accounts`. Afterwards, `augenrules` can load all rules.
? `echo "-w /etc/shadow -p wa -k accounts" | sudo tee /etc/audit/rules.d/harbour.rules`, then `sudo augenrules --load`.
! echo "-w /etc/shadow -p wa -k accounts" | sudo tee /etc/audit/rules.d/harbour.rules
! sudo augenrules --load
~ if has(/etc/audit/rules.d/harbour.rules, /-w \/etc\/shadow/) && !audit(/etc/shadow): The rule is written, but not loaded: `sudo augenrules --load`.
~ if audit(/etc/shadow) && !exists(/etc/audit/rules.d/harbour.rules): It works now, but it is gone after the next boot. Write it into the file, too.
## caught > Who changed that? auditd
An alarm that you never tested is no alarm. So do something that should be recorded, and look for it. In the result, **auid** is the person who logged in. It stays the same, even with `sudo`.
? `sudo useradd probe` changes /etc/shadow.
? Search by the key: `ausearch -k`. The option `-i` turns numbers into names.
? `sudo useradd probe`, then `sudo ausearch -k accounts -i`. Look for `auid=learner`: it was you.
! sudo useradd probe
! sudo ausearch -k accounts -i
~ if account(probe) && !audit(/etc/shadow): The user is there, but the rule was not loaded in time. Finish the step before this one, then change something again.
## f2b > Block those who guess: fail2ban
At this moment, somebody tries one password after the other. **fail2ban** reads the log, counts, and blocks the address in the firewall. It is installed, but nobody switched it on.
? Your settings go into a new file, `/etc/fail2ban/jail.local`. The lesson shows an example.
? You need `[sshd]`, `enabled = true` and `maxretry = 3`. Then start the service, also for every boot.
? Write the file with `sudo nano /etc/fail2ban/jail.local`, then `sudo systemctl enable --now fail2ban`.
! printf '[sshd]\nenabled = true\nmaxretry = 3\nbantime = 1h\n' | sudo tee /etc/fail2ban/jail.local
! sudo systemctl enable --now fail2ban
~ if has(/etc/fail2ban/jail.local, /enabled\s*=\s*true/) && !active(fail2ban): The settings are ready. Now `sudo systemctl enable --now fail2ban`.
~ if active(fail2ban) && !enabled(fail2ban): It runs now, but not after the next boot. `sudo systemctl enable fail2ban`.
~ if active(fail2ban) && !has(/etc/fail2ban/jail.local, /\[sshd\]/): It runs, but no jail is active. Write `[sshd]` and `enabled = true` into `/etc/fail2ban/jail.local`, and restart it.
## unban > Block those who guess: fail2ban
A machine cannot see the difference between an attacker and a tired colleague. So look at who was blocked. Addresses that begin with 10.20.4 are inside your own company.
? `sudo fail2ban-client status sshd` shows the list.
? The other one tried root, admin and oracle. Which address is from the office?
? `sudo fail2ban-client set sshd unbanip 10.20.4.31`
! sudo fail2ban-client set sshd unbanip 10.20.4.31
~ if unbanip == 203.0.113.77: Oh no, that is the attacker! Block it again with `banip`, and let 10.20.4.31 in.
## final > What hardening means
Measure again, with the same tool as at the beginning. If warnings are left, the list tells you where to look.
? It is the same command as in the first task.
? `sudo lynis audit system`. Each warning costs 6 points.
? With everything done, you reach 94 points. Below 85, look at the list of warnings, and go back to that task.
! sudo lynis audit system
~ if lynis < 85: Not yet 85. The list of warnings shows what is still open.
