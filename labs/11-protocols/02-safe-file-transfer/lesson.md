# SFTP and FTPS, files in a closed envelope

## What you'll learn
- What SFTP and FTPS have in common: only the letters
- To move files with `sftp` and `scp`
- To switch on TLS for an old FTP server, and to test that nobody gets around it
- To give a partner company a folder without giving it a computer
- To switch off an old service in the right order

## Two names, two protocols
FTP is easy to use and hides nothing. There are two safe ways, and people mix them up all the time.

| | SFTP | FTPS |
|---|---|---|
| Stands for | SSH File Transfer Protocol | FTP over TLS |
| Comes from | SSH | FTP, with TLS around it |
| Port | 22 | 21 (explicit) or 990 (implicit), plus ports for the data |
| Connections | one | one for commands, one for every list and file |
| Proof of the server | host key | certificate, as on websites |
| Proof of the user | password or key pair | password, rarely a certificate |
| In a firewall | easy: one port | difficult: many ports |

If you may choose, take **SFTP**. FTPS is for the cases where the other side can only speak FTP.

`scp` is the third name. It copies single files through SSH, in the style of `cp`. Newer versions of OpenSSH (from 9.0) use the SFTP protocol for it.

## Working with sftp
```
$ sftp files01
learner@files01's password:
Connected to files01.
sftp> ls
sftp> get manifest-week47.csv
sftp> put manifest.csv
sftp> bye
```

The commands are nearly those of `ftp`: `ls`, `cd`, `pwd`, `get`, `put`, `mkdir`, `rm`. An `l` in front means your own computer: `lls`, `lcd`, `lpwd`. There is no active or passive mode, because there is only one connection.

With `scp`, a colon separates the name of the computer from the path:

| Command | Does |
|---|---|
| `scp a.txt files01:` | to your home folder on files01 |
| `scp a.txt files01:/srv/plans/` | into another folder |
| `scp files01:a.txt .` | from there to here |
| `scp -r plans files01:` | a whole folder |
| `scp a.txt files01` | without a colon: a copy **on your own computer**, with the name `files01` |

## What is left for a stranger
Somebody who records an SFTP transfer sees two addresses, port 22, the versions of the programs, the lists of possible encryption methods, and how many bytes have travelled when. He does not see the user, the password, the names of the files, or their content.

## FTP with TLS
There are two kinds of FTPS:

- **Explicit**: the connection begins on port 21 in plain text. The client sends `AUTH TLS`, the server answers `234`, and from then on both sides encrypt. This is the usual way.
- **Implicit**: everything is encrypted from the first byte, on port 990. This is older, and seldom used today.

After the login, the client asks for encrypted data connections as well (`PROT P`). Without that, only the password would be protected, but not the files.

For vsftpd, these lines in `/etc/vsftpd.conf` matter:

| Setting | Meaning |
|---|---|
| `ssl_enable=YES` | offer TLS. The default is NO |
| `force_local_logins_ssl=YES` | refuse logins without TLS. This is the default as soon as TLS is on |
| `force_local_data_ssl=YES` | the same for lists and files. Default, too |
| `rsa_cert_file`, `rsa_private_key_file` | certificate and key |

**Offering is not enough.** If the plain way stays open, an attacker in the middle can remove the offer of TLS from the conversation. The client then believes that the server cannot do it, and sends the password openly. This is called a downgrade. So both sides have to insist: the server with `force_...`, the client with an option such as `--ssl-reqd` in curl. `--ssl` would only try.

## The certificate
A certificate tells the client that it really talks to files01. It contains the name, the issuer (the certification authority, **CA**) and two dates. `openssl` shows it for every service, also for those that begin in plain text:

```
$ openssl s_client -connect files01:21 -starttls ftp < /dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates
```

`-starttls` knows ftp, smtp, imap, pop3 and more. A client that says "accept every certificate" (`-k` in curl) is encrypted, but does not know with whom it speaks.

## SFTP without a shell
An account for SFTP is normally a full account, and its owner can also log in with `ssh`. For a partner company, that is too much. A **Match** block in the configuration of sshd changes the rules for one user or one group:

```
Match User ferry
    ChrootDirectory /srv/exchange/ferry
    ForceCommand internal-sftp
    AllowTcpForwarding no
```

`ChrootDirectory` makes this folder the root of the visible world. The user sees `/in` and `/out`, and nothing else exists for him.

There is one trap, and everybody falls into it once: **the folder itself and all folders above it must belong to root, and nobody else may write there.** Otherwise the locked-in user could change his own prison. If the owner is wrong, the client only shows `Broken pipe`. The reason stands in `/var/log/auth.log` of the server: `fatal: bad ownership or modes for chroot directory`. Files can be stored in folders **inside**, which belong to the user.

Before every reload: `sudo sshd -t`. It checks the files and says nothing if all is well.

## Retiring FTP
The right order for every old service:

1. Look into the log: who still uses it?
2. Offer the new way, and help with the change.
3. Name a day.
4. Stop the service and keep it from starting again: `sudo systemctl disable --now vsftpd`.
5. Check from outside, and wait a few weeks for complaints. Then remove the software and the rule in the firewall.

## Walkthrough
1. `nmap -p 21,22,990 files01`
2. `sftp files01`, `get manifest-week47.csv`, `bye`
3. `scp manifest.csv files01:`
4. `tcpdump -A -n -r /srv/captures/sftp.pcap | grep -c HLXU`
5. `curl --ssl-reqd ftp://learner:shellschool@files01/`
6. `ssl_enable=YES` on files01, then `sudo systemctl restart vsftpd`
7. The command of step 5 again
8. `ftp files01`, name `learner`
9. `openssl s_client -connect files01:21 -starttls ftp`, with `openssl x509 -noout -enddate`
10. Remove the `#` in ferry.conf, `sudo sshd -t`, `sudo systemctl reload ssh`
11. Read auth.log, then change the owner of the folder. `sftp ferry@files01`
12. `ssh ferry@files01`
13. `sudo systemctl disable --now vsftpd`

## Further reading
- [sftp(1), OpenBSD manual page](https://man.openbsd.org/sftp.1)
- [sshd_config(5): Match, ChrootDirectory, ForceCommand](https://man.openbsd.org/sshd_config.5)
- [RFC 4217: Securing FTP with TLS](https://www.rfc-editor.org/rfc/rfc4217)
- [vsftpd.conf(5)](https://security.appspot.com/vsftpd/vsftpd_conf.html)
