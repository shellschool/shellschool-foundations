# The trail
## source > Where to begin
In a case file, nobody tells you the next command. Begin with the thing that you hold in your hands, and ask: where does it come from? The line `Received` that our own server has written is the only one that you can trust.
? `cat payment.eml`. You know such headers from labs 6 and 7.
? Look at the line `Received`. The address in square brackets is what our server has seen.
? The mail came from **198.51.100.77**
! cat payment.eml
~ ans pier-supplies.example: That is the domain that the sender claims. Which address has our server seen?
~ ans 10.20.4.25: That is our own mail server.
## file > Where to begin
The amount is on no website, and the supplier has told nobody. So it comes from us. If you know in which file it stands, you know which server you have to look at next.
? In the window files01: `grep` with `-r` searches through all folders, and `-l` shows only the names of the files.
? `grep -rl 8412.50 /srv`
? `/srv/invoices/`**2026-11-pier-supplies.txt**
! [files01] grep -rl 8412.50 /srv
~ ans 2026-10-ferry.txt: That is the invoice of the ferry company. Its amount is a different one.
## thief > Reading the recording
Shared folders mean SMB, and SMB without encryption tells everything: who connects, to which share, and which file is opened. The answer is a surprise. The file did not go to the internet directly.
? Open the recording in the Packet Viewer, filter `smb2`.
? Look for `Create Request File: 2026-11-pier-supplies.txt`. Which address stands under Source?
? The request comes from 10.20.4.9, and that is **jump01**. The user name tyler stands in the Session Setup
! tcpdump -n -r /srv/captures/files01-night.pcap dst port 445
~ ans 198.51.100.77: He was the one who wanted it. But which of our computers did he use for it?
~ ans 10.20.4.30: That is files01 itself, which has sent the file.
## account > Following the address
jump01 is the way in for people who work from home. Everybody who comes from outside leaves a line there. You have an address and a time, so you know what to look for.
? On jump01: `sudo grep 198.51.100.77 /var/log/auth.log`
? Look at the line `Accepted password`.
? `Accepted password for tyler`. The account is **tyler**
! [jump01] sudo grep 198.51.100.77 /var/log/auth.log
~ ans martin: He logs in from the office, with his key. Look for the address of the stranger.
## first > Following the address
One wrong attempt, then the right password: he did not guess here, he only mistyped. So he had learned the password somewhere else, before 02:31. The same person often uses the same address everywhere.
? On mail01: `sudo grep 198.51.100.77 /var/log/mail.log`
? Eight names, one attempt each. Then a line that says `Login:`.
? `2026-11-17T02:12:44 ... Login: user=<tyler>`: **02:12**
! [mail01] sudo grep 198.51.100.77 /var/log/mail.log
~ ans 02:04: That is the first attempt, and it failed. When did it work?
~ ans 08:52: That is the forged mail on the day after. Look for the first line with `Login:`.
~ ans 07:51: That one came from 10.20.4.31, the computer of Tyler himself.
## hint > Following the address
A mailbox is a treasure for a stranger. It explains how the company works, who is responsible for what, and sometimes it contains the next door together with the key. Read Tyler's mails only because Mary has asked you to clear up this case.
? On mail01: `sudo cat /var/mail/tyler`
? One mail names jump01, and in the same breath the share.
? The mail from Owen, with the subject **Working from home**
! [mail01] sudo cat /var/mail/tyler
~ ans cake on monday: Very nice, but it did not help the stranger. Which mail names one of our servers?
## left > What he left behind
Look at the log of jump01 again. On 18 November it says `Accepted publickey for tyler`, from the address of the stranger. A password change would not have disturbed him any more.
? The keys of an account stand in its file `~/.ssh/authorized_keys`. You need sudo for it.
? On jump01: `sudo cat /home/tyler/.ssh/authorized_keys`
? One key belongs to tyler@gate-pc, the other one to **root@vps77**
! [jump01] sudo cat /home/tyler/.ssh/authorized_keys
~ ans tyler@gate-pc: That is the computer of Tyler at the gate. The other key is the one.
# Locking him out
## key > The right order
First take away what he has brought, then what he has stolen, and then close the doors through which he came. If you did it the other way round, he would perhaps notice it, and still be in the house.
? The key is one single line in the file. Delete only this line.
? `sudo nano /home/tyler/.ssh/authorized_keys`, or `sudo sed -i` with `/vps77/d`
? `sudo sed -i '/vps77/d' /home/tyler/.ssh/authorized_keys`
! [jump01] sudo sed -i '/vps77/d' /home/tyler/.ssh/authorized_keys
~ if !fileLike(jump01:/home/tyler/.ssh/authorized_keys, /tyler@gate-pc/): Tyler's own key is gone as well. Use Reset, or ask him for it. Only the line with vps77 has to go.
## password > The right order
The password was used twice, so it has to be changed twice. Tyler will get his new ones by telephone, and a different one for each system. He can put them into a password manager.
? `sudo passwd tyler`, on mail01 and on jump01.
? Type a new password two times. Take a long one.
? In both windows: `sudo passwd tyler`, then for example `Quay-Lantern-42`
! [mail01] sudo passwd tyler
! [jump01] sudo passwd tyler
~ if newpw(mail01, tyler, Grey-Seal-19): mail01 is done. Now the same on `jump01`.
~ if newpw(jump01, tyler, Grey-Seal-19): jump01 is done. Now the same on `mail01`.
## ssh > The right order
With keys only, guessing and stolen passwords are worthless at this door. Tyler and Martin both have a key already, so nobody is locked out.
? The setting is called `PasswordAuthentication`, in `/etc/ssh/sshd_config` on jump01.
? Test with `sudo sshd -t`, then `sudo systemctl reload ssh`.
? `sudo sed -i 's/^PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config`, then `sudo systemctl reload ssh`
! [jump01] sudo sed -i 's/^PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
! [jump01] sudo sshd -t
! [jump01] sudo systemctl reload ssh
~ if fileLike(jump01:/etc/ssh/sshd_config, /^PasswordAuthentication no/m): The file is right. Now `sudo systemctl reload ssh`
## share > The right order
The comment of the share says "only for Paige". The settings said the opposite. A `$` at the end, a comment, a friendly mail: none of these is a lock.
? `/etc/samba/smb.conf` on files01, in the part `[invoices$]`.
? `guest ok = no`, and a new line `valid users = paige`. Then `testparm -s`, and restart smbd.
? `sudo sed -i 's/guest ok = yes/guest ok = no\n   valid users = paige/' /etc/samba/smb.conf`, then `sudo systemctl restart smbd`
! [files01] sudo sed -i 's/guest ok = yes/guest ok = no\n   valid users = paige/' /etc/samba/smb.conf
! [files01] testparm -s
! [files01] sudo systemctl restart smbd
~ if fileLike(files01:/etc/samba/smb.conf, /invoices\$\][^\[]*valid users\s*=\s*paige/): The user is entered. Is `guest ok` set to `no` as well, and has smbd been restarted?
~ if sharing(files01, invoices$, guest ok, no): No guests any more. But now everybody with an account may still look. Add `valid users = paige`.
# The report
## rep > Writing it down
Everything that you know is worth nothing until somebody else can use it. Mary needs one page: what happened, what is certain, what was done, what changes. Open the window Report.
? Go through your answers. All facts are there already.
? The first success was at the mail server, the file left through a shared folder, and the key stayed on jump01.
? 02:12, tyler, one password for many names, SMB, a key on jump01, pay nothing and call, a second factor
~ if app(report): Wrong fields are marked, with a hint. Correct only these, and submit again.
