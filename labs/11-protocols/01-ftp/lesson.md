# FTP: two connections and a password

## What you'll learn
- To use an FTP server with the usual client, and to read its answers
- Why FTP opens two connections, and what active and passive mode mean
- What somebody on the way can read: everything
- What anonymous access is, how it is misused, and how to close it

## What FTP is for
**FTP**, the File Transfer Protocol, moves files between two computers. It is one of the oldest protocols that are still in use. The first version was written in 1971, the rules of today are from 1985 (RFC 959). At that time, a few thousand computers were connected, and people trusted each other. So FTP has no encryption at all.

You still find it in printers and scanners that put files into a folder, in old machines, at web hosts and in the exchange between companies. A new system should use something else, and lab 2 shows what. But you will meet FTP, and you must know what it gives away.

## The control connection
The client connects to **port 21** of the server. This is the **control connection**. Only commands and answers travel here, as plain text, one per line. You could type them yourself with `nc`.

| The client says | Means | A good answer |
|---|---|---|
| `USER paige` | my name | `331 Please specify the password.` |
| `PASS ...` | my password | `230 Login successful.` |
| `PWD` | where am I? | `257 "/home/paige" is the current directory` |
| `CWD pub` | go to this folder | `250 Directory successfully changed.` |
| `EPSV` or `PASV` | open a port for data | `229 ...` or `227 ...` |
| `LIST` | show the folder | `150 ...`, then `226 ...` |
| `RETR plan.pdf` | send me this file | `150 ...`, then `226 Transfer complete.` |
| `STOR list.csv` | I am sending a file | `150 Ok to send data.`, then `226 ...` |
| `QUIT` | goodbye | `221 Goodbye.` |

The first digit of an answer is enough for a quick look: 1 means that something begins, 2 that it worked, 3 that the server needs more, 4 that it failed for the moment, 5 that the answer is no.

## Logging in
```
$ ftp files01
Connected to files01.
220 (vsFTPd 3.0.5)
Name (files01:learner): learner
331 Please specify the password.
Password:
230 Login successful.
ftp>
```

In the brackets stands the name that is used if you only press Enter. A server can also have an account for everybody. Its name is `anonymous`, and the password is not checked. This was the normal way to publish software before websites existed.

## Commands of the client
At the prompt `ftp>`, you use the commands of the client. It translates them into the protocol.

| You type | Does |
|---|---|
| `ls`, `cd FOLDER`, `pwd` | look around **on the server** |
| `lcd FOLDER`, `lpwd` | the same on **your** computer (l is for local) |
| `get FILE [NEWNAME]` | fetch a file |
| `put FILE [NEWNAME]` | send a file |
| `mget *.csv`, `mput *.csv` | several files at once |
| `binary`, `ascii` | how to send. `binary` is the normal case and changes nothing. `ascii` changes line ends and destroys pictures and archives |
| `passive` | switch between passive and active mode |
| `status` | all settings |
| `bye` | end |

One line does it too: `curl -O ftp://learner:shellschool@files01/manifest.csv`. The password stands behind the name, with a colon. With `curl -O -u learner ftp://files01/manifest.csv`, curl asks for it, so it does not stay in the history of the shell.

## Two connections
A list or a file never travels through port 21. For each of them, both sides open a **data connection**, use it once, and close it. The Packet Viewer calls its packets `FTP-DATA`. That is why you see many short connections in a recording of FTP, and only one long one.

## Active and passive
Who opens the data connection? There are two ways.

| | Active mode | Passive mode |
|---|---|---|
| Who opens a port? | the client | the server |
| Who connects? | the server, from its port 20, to the client | the client, to the server |
| Command | `PORT` or `EPRT` | `PASV` or `EPSV` |
| Problem | firewalls and NAT on the side of the client stop it | the server needs many open ports |

Active mode is from a time without firewalls. Today a computer at home or in an office refuses strangers who call, and the server gives up with `425 Failed to establish connection`. So nearly all clients begin with passive mode.

In passive mode the server names a port. The newer answer (EPSV) says it directly: `229 Entering Extended Passive Mode (|||40007|)`. The older one (PASV) writes six numbers: `227 Entering Passive Mode (203,0,113,60,156,71)`. The first four are the address. The port is the fifth number times 256, plus the sixth: 156 * 256 + 71 = 40007.

For a firewall in front of the server, the administrator sets a small range, for example `pasv_min_port=40000` and `pasv_max_port=40050`, and opens port 21 and this range.

## What a stranger can read
Everything: the name, the password, the names of the files and their content. "On the way" can be a hacked router, somebody in the same Wi-Fi, or a computer that has lied with ARP (module 8).

In a recording, the display filter `ftp` shows the conversation, `ftp-data` the content, and `ftp.request.command == "PASS"` goes directly to the passwords. This is not an attack. The protocol says it aloud.

The real danger is often the second step: people use the same password for their mail and for the VPN.

## Uninvited guests
An FTP server that allows **anonymous uploads** is a free disk for the whole world. Scanners look for such servers all day. In the 1990s and 2000s they were used to spread stolen software and films. Today it is also malware. The owner pays for the traffic, and the police ask him first.

vsftpd writes everything into `/var/log/vsftpd.log`. A line looks like this:

```
Wed Nov 18 02:58:12 2026 [pid 8533] [ftp] OK UPLOAD: Client "198.51.100.77", "/incoming/...", 734003200 bytes, ...
```

`[ftp]` is the anonymous user. Look for `OK UPLOAD`, for `FAIL LOGIN` (somebody tries passwords), and for times when nobody works.

## Closing anonymous access
The settings of vsftpd stand in `/etc/vsftpd.conf`, as `name=value`, **without spaces** around the `=`.

| Setting | Recommendation |
|---|---|
| `anonymous_enable` | `NO` |
| `anon_upload_enable` | `NO`, always |
| `local_enable` | `YES`, if people have accounts |
| `write_enable` | `NO`, if they only fetch files |
| `chroot_local_user` | `YES`: everybody is locked into his own folder |
| `ssl_enable` | `YES`: see lab 2 |

After every change: `sudo systemctl restart vsftpd`. Then test twice. A stranger must be refused, and the people with an account must still get in. If the service does not start, `sudo journalctl -u vsftpd` shows the reason.

## Walkthrough
1. `nc -w 1 files01 21 < /dev/null`
2. `ftp files01`, name `anonymous`
3. `cd pub`, `get tides.txt`, `bye`
4. `ftp files01`, name `learner`, `put welcome.txt hello.txt`
5. Packet Viewer, open the recording, filter `ftp`
6. Read the request PASS
7. Clear the filter and look at the column Protocol
8. The last two numbers: first times 256, plus second
9. `ftp files01`, `passive`, `ls`
10. Window files01: `sudo grep UPLOAD /var/log/vsftpd.log`
11. `anonymous_enable=NO`, then `sudo systemctl restart vsftpd`
12. `ftp files01`, name `anonymous`
13. `ftp files01`, name `learner`, `get manifest.csv`

## Further reading
- [RFC 959: File Transfer Protocol](https://www.rfc-editor.org/rfc/rfc959)
- [RFC 2428: EPRT and EPSV](https://www.rfc-editor.org/rfc/rfc2428)
- [vsftpd.conf(5), all settings](https://security.appspot.com/vsftpd/vsftpd_conf.html)
- [MITRE ATT&CK T1040: Network Sniffing](https://attack.mitre.org/techniques/T1040/)
