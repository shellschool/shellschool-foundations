# SFTP and FTPS, files in a closed envelope

Two safe successors with confusingly similar names. Use SFTP, add TLS to the old FTP server, lock a partner company into one folder, and switch the old door off.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/02-safe-file-transfer) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## SFTP

### 1. Scan the ports 21, 22 and 990 of `files01`. Which of the open ports belongs to **SFTP**?

SFTP is not FTP. It is a service inside SSH, so it needs no port of its own.

- `nmap -p 21,22,990 files01`
- 21 is FTP. 990 would be FTP that is encrypted from the first byte. It is closed here.

**Answer:** `22`

### 2. Connect with `sftp` and fetch the file `manifest-week47.csv`

The client looks almost like `ftp`. The big difference is on the wire. The first time, SSH asks if you trust the key of this server. Lab 4 is all about this question. Here you may say yes.

```
sftp files01
get manifest-week47.csv
bye
```

### 3. Send your `manifest.csv` to `files01` with SFTP or with `scp`

For a single file you do not need a session. `scp` copies like `cp`, only that one side has the name of a computer in front.

```
scp manifest.csv files01:
```

### 4. `/srv/captures/sftp.pcap` shows how Paige fetched a file through SSH. How often can the word `HLXU` be read in the recording?

The same question as in lab 1. This time the stranger on the way is disappointed.

- Look at the recording as text: `tcpdump -A -n -r /srv/captures/sftp.pcap`
- Let `grep` count: `| grep -c HLXU`

**Answer:** `0`

## FTPS, the old server with TLS

### 5. Now the old FTP server. Ask it for a list, but only with encryption: `curl --ssl-reqd ftp://learner:shellschool@files01/`. With which **error number** does curl give up?

`--ssl-reqd` means: encrypted, or not at all. That is the right attitude, because a client that only asks politely can be fooled into plain text.

- `curl --ssl-reqd ftp://learner:shellschool@files01/`. The password stands behind the name, with a colon.
- Read the last line. The number stands in brackets.

**Answer:** `64`

### 6. Switch on TLS for FTP on `files01`: the setting `ssl_enable` in `/etc/vsftpd.conf`. The certificate is already there

One setting switches it on. At the same time, vsftpd refuses every login without TLS, because `force_local_logins_ssl` is YES if nobody says otherwise.

```
[files01] sudo sed -i 's/^ssl_enable=NO/ssl_enable=YES/' /etc/vsftpd.conf
[files01] sudo systemctl restart vsftpd
```

### 7. Ask again with `curl --ssl-reqd`. This time you get the list

The same command as before. With `-v` you can watch the change: first plain text, then AUTH, the answer 234, and the TLS handshake.

```
curl -v --ssl-reqd ftp://learner:shellschool@files01/
```

### 8. And the old client `ftp`, which knows no TLS? Try to log in as `learner`. What does the server say **must** be used?

Encryption that can be left out protects nobody. So test the unprotected way, too. It must fail.

- `ftp files01`, name `learner`
- Read the answer that comes directly after your name. The password is not even asked for.

**Answer:** `encryption`

### 9. Look at the certificate that this server shows. Until when is it valid?

With FTPS, a certificate proves who the server is, like on a website. It has an end date. When it has passed, all careful clients refuse to connect.

- `openssl s_client -connect files01:21 -starttls ftp < /dev/null` prints the certificate and a lot more.
- `openssl x509 -noout -enddate` picks one line out of it. Connect both with a pipe.

**Answer:** `Mar 2 2027`

## A folder for a partner

### 10. The ferry company gets SFTP only. Activate the prepared rules in `/etc/ssh/sshd_config.d/ferry.conf` on `files01`, and reload SSH

Three settings make a mailbox out of an account. `ChrootDirectory` locks the user into a folder, `ForceCommand internal-sftp` allows nothing but SFTP, and `AllowTcpForwarding no` closes the tunnel.

```
[files01] sudo sed -i 's/^#\(Match\|    \)/\1/' /etc/ssh/sshd_config.d/ferry.conf
[files01] sudo sshd -t
[files01] sudo systemctl reload ssh
```

### 11. Test it: `sftp ferry@files01`. The connection breaks at once. Find out why in `/var/log/auth.log` on `files01`, and repair the folder. Then log in as `ferry`

A classic. The client only says `Broken pipe`. The server knows the reason, but tells it only to its log.

```
[files01] sudo tail -4 /var/log/auth.log
[files01] sudo chown root:root /srv/exchange/ferry
sftp ferry@files01
ls
bye
```

### 12. Does ferry still get a shell? Try `ssh ferry@files01`

The most important test is the one that must fail. The account exists and the password is right, but there may be no command line.

```
ssh ferry@files01
```

## The end of an old service

### 13. It is Friday, and nobody needs FTP any more. Stop vsftpd on `files01`, so that it does not come back after a restart either

Stopping is not enough. After the next restart of the computer, the service would be back.

```
[files01] sudo systemctl disable --now vsftpd
```
