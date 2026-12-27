# IMAP and POP3: reading the mailbox

## What you'll learn
- Which protocols hand out mail, and on which ports
- To read a mailbox by hand, with POP3 and with IMAP
- Why POP3 can empty the inbox of all your devices
- To refuse passwords without encryption, and to switch off old doors
- To recognise password spraying in a log

## Four doors to one mailbox
SMTP (lab 6) brings a mail to the server. There it lies in a mailbox. To read it, a program uses one of two other protocols.

| | POP3 | IMAP |
|---|---|---|
| Idea | fetch the post and take it home | read the post at the post office |
| Folders | only the inbox | as many as you like, on the server |
| Several devices | difficult | made for it |
| Works without a connection | yes, after fetching | only what the program has stored |
| Port, begins in plain text | 110 | 143 |
| Port, TLS from the start | 995 | 993 |

Port 110 and 143 can change to TLS, with the command `STLS` (POP3) or `STARTTLS` (IMAP). RFC 8314 recommends the ports with TLS from the start.

Large providers use IMAP, or their own protocols for browser and app. The server program in this lab is **Dovecot**, the most common one on Linux.

## POP3 by hand
```
$ nc mail01 110
+OK Dovecot (Ubuntu) ready.
USER learner
+OK
PASS shellschool
+OK Logged in.
STAT
+OK 4 744
```

| Command | Meaning |
|---|---|
| `USER`, `PASS` | log in |
| `STAT` | number of mails, and size in bytes |
| `LIST` | number and size of each mail |
| `RETR 3` | fetch mail 3 |
| `TOP 3 5` | headers and the first 5 lines |
| `DELE 3` | mark mail 3 for deletion |
| `RSET` | take back all marks |
| `QUIT` | carry out the deletions, and end |

**The trap:** many programs send `DELE` after every `RETR`. If a second device looks into the same mailbox, it finds nothing. So check the setting "leave messages on the server", or use IMAP. The mails are not lost, they are on the device that fetched them.

## IMAP by hand
IMAP begins each line with a **tag**. The server repeats it in its final answer. Lines with `*` are information in between.

```
$ openssl s_client -quiet -connect mail01:993
* OK [CAPABILITY IMAP4rev1 ...] Dovecot (Ubuntu) ready.
a1 LOGIN learner shellschool
a1 OK [CAPABILITY ...] Logged in
a2 LIST "" "*"
a3 SELECT INBOX
* 4 EXISTS
```

| Command | Meaning |
|---|---|
| `LIST "" "*"` | all folders |
| `SELECT INBOX` | open a folder |
| `SEARCH UNSEEN` | numbers of the unread mails |
| `FETCH 2 BODY[]` | the whole mail 2, and mark it as read |
| `FETCH 2 BODY.PEEK[HEADER]` | only the headers, without marking |
| `STORE 2 +FLAGS (\Flagged)` | set a flag |
| `LOGOUT` | end |

The flags `\Seen`, `\Answered`, `\Flagged` and `\Deleted` live on the server. This is why a mail that you have read on the phone is not bold on the computer.

`openssl s_client` opens a TLS connection by hand. `-quiet` hides the details of the certificate. For the plain port it would be `-connect mail01:143 -starttls imap`.

## No password without TLS
In plain text, everybody on the way can read the password and the mails. Dovecot has these settings:

| File | Setting | Effect |
|---|---|---|
| `conf.d/10-auth.conf` | `disable_plaintext_auth = yes` | login only after TLS (default) |
| `conf.d/10-ssl.conf` | `ssl = required` | the same, and stricter |
| `dovecot.conf` | `protocols = imap` | only this protocol |
| `conf.d/10-master.conf` | `port = 0` for `imap` | closes 143 |

(In Dovecot 2.4 the first setting has a new name: `auth_allow_cleartext`, with the opposite meaning.)

After a change: `sudo systemctl restart dovecot`. `doveconf -n` shows everything that differs from the defaults.

If somebody tries without TLS, the server refuses:

```
* BAD [ALERT] Plaintext authentication not allowed without SSL/TLS, but your client did it anyway.
a1 NO [PRIVACYREQUIRED] Plaintext authentication disallowed on non-secure (SSL/TLS) connections.
```

But the password has already been sent. So the safest way is: port 143 and 110 closed, and only 993 open.

## Reading the login log
```
dovecot: imap-login: Login: user=<mary>, method=PLAIN, rip=10.20.4.31, lip=10.20.4.25, TLS
dovecot: imap-login: Disconnected: Connection closed (auth failed, 1 attempts in 2 secs): user=<lily>, ...
```

| Field | Meaning |
|---|---|
| `user` | the name that was typed |
| `rip`, `lip` | remote and local address |
| `TLS` | the connection was encrypted. If it is missing, it was not |

| Pattern | Name |
|---|---|
| one user, very many passwords | **brute force** |
| many users, one or two passwords each | **password spraying** |
| many users, one password each that once was right elsewhere | **credential stuffing**, from a stolen list |

What helps: long passwords that are used only once, a second factor, a limit per **address** (for example with fail2ban), and no old protocols that know nothing of a second factor. If a login has worked: change the password, end the open sessions, and look for new forwarding rules in the mailbox. Attackers like to leave one behind.

## Walkthrough
1. `nmap mail01`
2. `nc mail01 110`, `USER`, `PASS`, `STAT`
3. `RETR` with the number of Sam's mail, then `QUIT`
4. Packet Viewer: `laptop.pcap`, filter `pop`
5. `openssl s_client -quiet -connect mail01:993`, then `a1 LOGIN ...`
6. `a2 LIST "" "*"`
7. `a3 SELECT INBOX`, `a4 STORE 2 +FLAGS (\Flagged)`, `a5 LOGOUT`
8. On mail01: change `10-auth.conf`, restart dovecot
9. `nc mail01 143`, and try a login
10. On mail01: change `protocols` in `dovecot.conf`, restart dovecot
11. `sudo grep 192.0.2.140 /var/log/mail.log`
12. Read the brackets with `auth failed`

## Further reading
- [RFC 1939: Post Office Protocol, Version 3](https://www.rfc-editor.org/rfc/rfc1939)
- [RFC 9051: IMAP4rev2](https://www.rfc-editor.org/rfc/rfc9051)
- [RFC 8314: Cleartext considered obsolete](https://www.rfc-editor.org/rfc/rfc8314)
- [Dovecot: SSL configuration](https://doc.dovecot.org/2.3/configuration_manual/dovecot_ssl_configuration/)
