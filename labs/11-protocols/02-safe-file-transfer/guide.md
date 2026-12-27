# SFTP
## which > Two names, two protocols
SFTP is not FTP. It is a service inside SSH, so it needs no port of its own.
? `nmap -p 21,22,990 files01`
? 21 is FTP. 990 would be FTP that is encrypted from the first byte. It is closed here.
? SFTP lives inside SSH, on port **22**
! nmap -p 21,22,990 files01
~ ans 21: That is the old FTP. The S in SFTP stands for SSH.
~ ans 990: That would be implicit FTPS, and it is closed here. SFTP belongs to SSH.
## sftp > Working with sftp
The client looks almost like `ftp`. The big difference is on the wire. The first time, SSH asks if you trust the key of this server. Lab 4 is all about this question. Here you may say yes.
? `sftp files01`, and answer the question with `yes`.
? `ls` shows the folder of the server, `get manifest-week47.csv` fetches the file.
? `sftp files01`, `yes`, `shellschool`, `get manifest-week47.csv`, `bye`
! sftp files01
! get manifest-week47.csv
! bye
~ cmd /^get manifest.csv/: This file is on your own computer. On the server it is called `manifest-week47.csv`.
~ cmd /^ftp /: That is the old client. It is called `sftp`.
## put > Working with sftp
For a single file you do not need a session. `scp` copies like `cp`, only that one side has the name of a computer in front.
? Inside sftp: `put manifest.csv`
? Or in one line: `scp manifest.csv files01:`
? The colon at the end is important. Without it, `scp` makes a copy on your own computer, with the name files01.
! scp manifest.csv files01:
~ cmd /^scp \S+ files01$/: The colon is missing: `files01:`. Without it, files01 is only a file name.
~ prog scp
## blind > What is left for a stranger
The same question as in lab 1. This time the stranger on the way is disappointed.
? Look at the recording as text: `tcpdump -A -n -r /srv/captures/sftp.pcap`
? Let `grep` count: `| grep -c HLXU`
? The file has this word twice. In the recording it appears **0** times.
! tcpdump -A -n -r /srv/captures/sftp.pcap | grep -c HLXU
~ ans 2: So often it stands in the file. How often in the recording?
~ ans 1: Count with `grep -c HLXU`, on the text of the recording.
# FTPS, the old server with TLS
## demand > FTP with TLS
`--ssl-reqd` means: encrypted, or not at all. That is the right attitude, because a client that only asks politely can be fooled into plain text.
? `curl --ssl-reqd ftp://learner:shellschool@files01/`. The password stands behind the name, with a colon.
? Read the last line. The number stands in brackets.
? `curl: (64) Requested SSL level failed`. The number is **64**
! curl -sS --ssl-reqd ftp://learner:shellschool@files01/
~ ans 67: 67 means that the login was refused. In the address, the password has to stand behind the name: `learner:shellschool@files01`
~ ans 530: That is a number of the FTP server. The number of curl stands in brackets.
## tls > FTP with TLS
One setting switches it on. At the same time, vsftpd refuses every login without TLS, because `force_local_logins_ssl` is YES if nobody says otherwise.
? At the end of `/etc/vsftpd.conf` stands `ssl_enable=NO`.
? `sudo nano /etc/vsftpd.conf`, or with `sed`. Then restart the service.
? `sudo sed -i 's/^ssl_enable=NO/ssl_enable=YES/' /etc/vsftpd.conf` and `sudo systemctl restart vsftpd`
! [files01] sudo sed -i 's/^ssl_enable=NO/ssl_enable=YES/' /etc/vsftpd.conf
! [files01] sudo systemctl restart vsftpd
~ if fileLike(files01:/etc/vsftpd.conf, /^ssl_enable=YES/m) && progLike(files01:vsftpd, /"ssl_enable":"NO"/): The file is right. Now the service has to read it: `sudo systemctl restart vsftpd`
~ if !active(files01, vsftpd): The service has not started. `sudo journalctl -u vsftpd` shows the reason. Spaces around the `=` are not allowed.
## ftps > FTP with TLS
The same command as before. With `-v` you can watch the change: first plain text, then AUTH, the answer 234, and the TLS handshake.
? `curl --ssl-reqd ftp://learner:shellschool@files01/`
? With `-v` you see every step.
? `curl -v --ssl-reqd ftp://learner:shellschool@files01/`
! curl -v --ssl-reqd ftp://learner:shellschool@files01/
~ cmd /^curl ftp/: Without `--ssl-reqd`, curl does not even try to encrypt.
## refused > FTP with TLS
Encryption that can be left out protects nobody. So test the unprotected way, too. It must fail.
? `ftp files01`, name `learner`
? Read the answer that comes directly after your name. The password is not even asked for.
? `530 Non-anonymous sessions must use encryption.` The word is **encryption**
! ftp files01
! learner
! bye
~ ans 530: That is the number. Which word stands at the end of the line?
~ ans tls: That is meant. But which word does the server use?
~ ans password: It did not ask for one. Read the line that begins with 530.
## cert > The certificate
With FTPS, a certificate proves who the server is, like on a website. It has an end date. When it has passed, all careful clients refuse to connect.
? `openssl s_client -connect files01:21 -starttls ftp < /dev/null` prints the certificate and a lot more.
? `openssl x509 -noout -enddate` picks one line out of it. Connect both with a pipe.
? The line says `notAfter=Mar  2 00:00:00 2027 GMT`, so the answer is **Mar 2 2027**
! openssl s_client -connect files01:21 -starttls ftp < /dev/null 2>/dev/null | openssl x509 -noout -dates
~ ans Mar 2 2026: That is the day on which it begins (notBefore).
# A folder for a partner
## jail > SFTP without a shell
Three settings make a mailbox out of an account. `ChrootDirectory` locks the user into a folder, `ForceCommand internal-sftp` allows nothing but SFTP, and `AllowTcpForwarding no` closes the tunnel.
? The file is ready, but every line begins with `#`. Remove the sign from the last four lines.
? `sudo nano /etc/ssh/sshd_config.d/ferry.conf`. Then test with `sudo sshd -t`. No output means that everything is fine.
? `sudo sed -i 's/^#\(Match\|    \)/\1/' /etc/ssh/sshd_config.d/ferry.conf`, then `sudo systemctl reload ssh`
! [files01] sudo sed -i 's/^#\(Match\|    \)/\1/' /etc/ssh/sshd_config.d/ferry.conf
! [files01] sudo sshd -t
! [files01] sudo systemctl reload ssh
~ if sftponly(files01, ferry): The file is right. Now SSH has to read it: `sudo systemctl reload ssh`
~ cmd /sed .*s\/#\/\//: Careful, that removes the sign from the comments as well, and sshd does not understand them.
## broken > SFTP without a shell
A classic. The client only says `Broken pipe`. The server knows the reason, but tells it only to its log.
? In the window files01: `sudo tail /var/log/auth.log`
? There it stands: `bad ownership or modes for chroot directory "/srv/exchange/ferry"`. This folder must belong to root.
? `sudo chown root:root /srv/exchange/ferry`. The folders `in` and `out` inside still belong to ferry. Then `sftp ferry@files01`
! [files01] sudo tail -4 /var/log/auth.log
! [files01] sudo chown root:root /srv/exchange/ferry
! sftp ferry@files01
! ls
! bye
~ cmd /chown -R/: With `-R`, the folders `in` and `out` belong to root as well, and the ferry company cannot put anything there. Give them back: `sudo chown ferry /srv/exchange/ferry/in /srv/exchange/ferry/out`
~ cmd /chmod 777/: That makes it worse. sshd refuses a folder in which others may write.
## shell > SFTP without a shell
The most important test is the one that must fail. The account exists and the password is right, but there may be no command line.
? `ssh ferry@files01`
? The password is right, and still there is no prompt.
? Type `ssh ferry@files01` and the password `shellschool`. The answer is `This service allows sftp connections only.`
! ssh ferry@files01
~ cmd /^sftp ferry/: That is the allowed way. Try the forbidden one, with `ssh`.
# The end of an old service
## off > Retiring FTP
Stopping is not enough. After the next restart of the computer, the service would be back.
? `systemctl` has one command that stops the service and one that keeps it from starting again.
? Both together: `sudo systemctl disable --now vsftpd`
? Check it with `ss -tln`: port 21 is gone.
! [files01] sudo systemctl disable --now vsftpd
~ if nolisten(files01, 21): It is stopped, but it will start again with the computer. `sudo systemctl disable vsftpd`
~ if unitoff(files01, vsftpd): It will not start again, but it is still running. `sudo systemctl stop vsftpd`
