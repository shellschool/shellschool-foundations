# POP3, the old way
## ports > Four doors to one mailbox
There are two protocols for reading mail, and each has a door without and a door with encryption. A server should open only the doors that somebody needs.
? `nmap mail01`
? Count the lines with pop3 and imap, also those with an `s` at the end.
? pop3 (110), imap (143), imaps (993), pop3s (995): **4**
! nmap mail01
~ ans 2: These are the two protocols. Count the ports, also the encrypted ones.
~ ans 5: One of them is SSH. It has nothing to do with mail.
## stat > POP3 by hand
**POP3** (Post Office Protocol) is tiny. It has about ten commands, and every answer begins with `+OK` or `-ERR`. You can speak it with `nc`. This connection has no encryption, so only do it in a training network.
? `nc mail01 110`, then `USER learner`, then `PASS shellschool`
? `STAT` shows the number of mails, and how many bytes they have.
? The answer is `+OK 4 744`, so there are **4** mails. `QUIT` ends the session.
! nc mail01 110
! USER learner
! PASS shellschool
! STAT
! QUIT
~ ans 744: That is the size in bytes. The number of mails stands before it.
~ cmd /^(LOGIN|a1)/i: That is IMAP. In POP3 it is `USER` and then `PASS`, on two lines.
## berth > POP3 by hand
POP3 knows only one box, the inbox, and gives each mail a number. `LIST` shows numbers and sizes. `RETR` (retrieve) fetches a whole mail. A single dot marks the end.
? Try the numbers one after the other: `RETR 1`, `RETR 2` ...
? The one from Sam has the number 3.
? `RETR 3` shows: You get berth **7** on Friday
! nc mail01 110
! USER learner
! PASS shellschool
! RETR 3
! QUIT
~ ans 14: That is the time. Which berth?
~ cmd /^DELE/i: Careful, this marks the mail for deletion. `RSET` takes it back, as long as you have not typed `QUIT`.
## gone > POP3 by hand
POP3 comes from a time when people had one computer and the server little space. So most programs fetch all mails and then delete them on the server. The setting "leave messages on the server" was off on Lily's laptop. Her phone reads the same mailbox, and there is nothing left.
? Open the file in the Packet Viewer, filter `pop`, and read the lines with `C:`.
? After every RETR comes a second command.
? The command is **DELE**. It works only when the session ends with QUIT
! tcpdump -A -n -r /srv/captures/laptop.pcap
~ ans quit: QUIT carries it out, that is true. But which command has marked the mails?
~ ans retr: RETR only fetches a mail. What comes after it?
# IMAP, the mailbox on the server
## imap > IMAP by hand
**IMAP** (Internet Message Access Protocol) leaves the mails on the server. Several devices see the same. Each command begins with a word of your choice, the **tag**, and the answer repeats it. So a program can ask several things at once.
? `openssl s_client -quiet` is like `nc`, only with TLS.
? `openssl s_client -quiet -connect mail01:993`. When `* OK ... ready` appears, type the login.
? Then type `a1 LOGIN learner shellschool`
! openssl s_client -quiet -connect mail01:993
! a1 LOGIN learner shellschool
~ cmd /^login /i: In IMAP, every line begins with a tag: `a1 LOGIN learner shellschool`
~ cmd /-connect mail01:143/: Port 143 begins in plain text. Take 993, or add `-starttls imap`.
~ if s_client ~ /mail01:993/: You are connected. Now type `a1 LOGIN learner shellschool`
## folders > IMAP by hand
Folders, read marks and flags: everything lives on the server. The first pair of quotes means: from the top. The star means: all names.
? `a2 LIST "" "*"`
? The words with a backslash say what a folder is for.
? `(\HasNoChildren \Sent) "/" Sent`. The folder is called **Sent**
! a2 LIST "" "*"
~ ans inbox: That is for the mail that arrives. Look for the word `\Sent`.
## flag > IMAP by hand
A flag is only a word that the server keeps with the mail. `\Seen` means read, `\Flagged` is the little star or flag in your program, `\Deleted` marks for deletion. All your devices see it the next time they connect.
? First choose the folder: `a3 SELECT INBOX`
? Then `a4 STORE 2 +FLAGS (\Flagged)`
? `a3 SELECT INBOX`, `a4 STORE 2 +FLAGS (\Flagged)`, and at the end `a5 LOGOUT`
! a3 SELECT INBOX
! a4 STORE 2 +FLAGS (\Flagged)
! a5 LOGOUT
~ cmd /store 2 \+flags/i: If the answer is `No mailbox selected`, open the inbox first: `a3 SELECT INBOX`. The word needs a backslash: `\Flagged`
~ cmd /^select/i: The tag is missing at the beginning: `a3 SELECT INBOX`
# Close what is open
## secure > No password without TLS
Dovecot can demand encryption before a login. This is even its default. Somebody has switched it off here, probably for an old program.
? On mail01: `sudo nano /etc/dovecot/conf.d/10-auth.conf`, change `no` to `yes`.
? Then `sudo systemctl restart dovecot`
? `sudo sed -i 's/^disable_plaintext_auth = no/disable_plaintext_auth = yes/' /etc/dovecot/conf.d/10-auth.conf`, then restart
! [mail01] sudo sed -i 's/^disable_plaintext_auth = no/disable_plaintext_auth = yes/' /etc/dovecot/conf.d/10-auth.conf
! [mail01] sudo systemctl restart dovecot
~ if fileLike(mail01:/etc/dovecot/conf.d/10-auth.conf, /^disable_plaintext_auth\s*=\s*yes/m): The file is right. Now restart the service: `sudo systemctl restart dovecot`
~ if !active(mail01, dovecot): Dovecot is not running. `sudo systemctl status dovecot` shows the reason.
## proof > No password without TLS
Read the answer to the end. The server refuses, and it also says something uncomfortable: the password has already travelled. That is why closing port 143 completely is even better.
? `nc mail01 143`, then `a1 LOGIN learner shellschool`
? The greeting already says `LOGINDISABLED`. Try it all the same, and look at the line with `a1 NO`.
? `a1 NO [PRIVACYREQUIRED] Plaintext authentication disallowed ...`. The word is **PRIVACYREQUIRED**
! nc mail01 143
! a1 LOGIN learner shellschool
! a2 LOGOUT
~ ans alert: That stands in the line before it, after BAD. Which word comes after `NO`?
~ ans logindisabled: That stands in the greeting. Try to log in, and read the answer after `NO`.
## only > No password without TLS
A service that nobody uses is a door that nobody watches. Lily's laptop has been set to IMAP, so POP3 can go.
? The line is `protocols = imap pop3`.
? Take `pop3` out and restart the service. Check with `sudo ss -tln`.
? `sudo sed -i 's/^protocols = .*/protocols = imap/' /etc/dovecot/dovecot.conf`, then `sudo systemctl restart dovecot`
! [mail01] sudo sed -i 's/^protocols = .*/protocols = imap/' /etc/dovecot/dovecot.conf
! [mail01] sudo systemctl restart dovecot
~ if fileLike(mail01:/etc/dovecot/dovecot.conf, /^protocols\s*=\s*imap\s*$/m): The file is right. Now restart the service: `sudo systemctl restart dovecot`
~ if nolisten(mail01, 993): IMAP is gone as well. Lily's phone needs it. `protocols = imap`
# Who was at the door?
## guessed > Reading the login log
Mailboxes are worth a lot: with them, one can reset the passwords of other services. Dovecot writes every login with user, address (`rip`, remote IP) and the kind of encryption.
? On mail01: `sudo grep 192.0.2.140 /var/log/mail.log`
? `Disconnected ... (auth failed` is a miss. `Login:` is a hit.
? Only one line says `Login:`, with `user=<`**tyler**`>`. He needs a new password today
! [mail01] sudo grep 192.0.2.140 /var/log/mail.log
~ ans mary: She has logged in from the office. Look at the address behind `rip=`.
~ ans lily: Her login came from her laptop, 10.20.4.57. Look for 192.0.2.140.
## tries > Reading the login log
This is called **password spraying**: one popular password, tried for all names. Nobody is locked out, and nobody gets a warning. You notice it only if you look at one **address**, not at one user.
? Look into the brackets: `auth failed, ... attempts`
? It is the same number in every line.
? `(auth failed, 1 attempts in 2 secs)`: **1** per user
! [mail01] sudo grep "auth failed" /var/log/mail.log
~ ans 8: That is the number of users for whom it did not work. How many attempts for each of them?
~ ans 9: That is the number of users. How many attempts for each of them?
~ ans 2: That is the time in seconds.
