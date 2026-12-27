# IMAP and POP3: reading the mailbox

SMTP brings the mail, two other protocols hand it out. Read a mailbox by hand in both languages, find the trap that deletes mails, and let nobody log in without encryption.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/08-imap-pop3) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## POP3, the old way

### 1. Which doors to the mailboxes are open? Scan `mail01`. **How many** open ports belong to POP3 and IMAP, with and without encryption?

There are two protocols for reading mail, and each has a door without and a door with encryption. A server should open only the doors that somebody needs.

- `nmap mail01`
- Count the lines with pop3 and imap, also those with an `s` at the end.

**Answer:** `4`

### 2. Talk to POP3 with `nc mail01 110`. Log in as `learner` with `USER` and `PASS`, then type `STAT`. How many mails are waiting?

**POP3** (Post Office Protocol) is tiny. It has about ten commands, and every answer begins with `+OK` or `-ERR`. You can speak it with `nc`. This connection has no encryption, so only do it in a training network.

- `nc mail01 110`, then `USER learner`, then `PASS shellschool`
- `STAT` shows the number of mails, and how many bytes they have.

**Answer:** `4`

### 3. Sam from the ferry company has written. Fetch the mail with `RETR` and its number. Which **berth** do we get on Friday?

POP3 knows only one box, the inbox, and gives each mail a number. `LIST` shows numbers and sizes. `RETR` (retrieve) fetches a whole mail. A single dot marks the end.

- Try the numbers one after the other: `RETR 1`, `RETR 2` ...
- The one from Sam has the number 3.

**Answer:** `7`

### 4. Now Lily's laptop. `/srv/captures/laptop.pcap` shows what it did last night. Which **command** made her mails disappear?

POP3 comes from a time when people had one computer and the server little space. So most programs fetch all mails and then delete them on the server. The setting "leave messages on the server" was off on Lily's laptop. Her phone reads the same mailbox, and there is nothing left.

- Open the file in the Packet Viewer, filter `pop`, and read the lines with `C:`.
- After every RETR comes a second command.

**Answer:** `DELE`

## IMAP, the mailbox on the server

### 5. Now IMAP, with encryption from the start. Connect with `openssl s_client -quiet -connect mail01:993`, and log in: `a1 LOGIN learner shellschool`

**IMAP** (Internet Message Access Protocol) leaves the mails on the server. Several devices see the same. Each command begins with a word of your choice, the **tag**, and the answer repeats it. So a program can ask several things at once.

```
openssl s_client -quiet -connect mail01:993
a1 LOGIN learner shellschool
```

### 6. In IMAP, folders live on the server. List them with `a2 LIST "" "*"`. Which one contains your **sent** mails?

Folders, read marks and flags: everything lives on the server. The first pair of quotes means: from the top. The star means: all names.

- `a2 LIST "" "*"`
- The words with a backslash say what a folder is for.

**Answer:** `Sent`

### 7. Open the inbox with `a3 SELECT INBOX`, and put a **flag** on mail 2, so that you see it on all your devices

A flag is only a word that the server keeps with the mail. `\Seen` means read, `\Flagged` is the little star or flag in your program, `\Deleted` marks for deletion. All your devices see it the next time they connect.

```
a3 SELECT INBOX
a4 STORE 2 +FLAGS (\Flagged)
a5 LOGOUT
```

## Close what is open

### 8. Without encryption, the server still accepts passwords. Forbid it: `disable_plaintext_auth = yes` in `/etc/dovecot/conf.d/10-auth.conf` on `mail01`, then restart `dovecot`

Dovecot can demand encryption before a login. This is even its default. Somebody has switched it off here, probably for an old program.

```
[mail01] sudo sed -i 's/^disable_plaintext_auth = no/disable_plaintext_auth = yes/' /etc/dovecot/conf.d/10-auth.conf
[mail01] sudo systemctl restart dovecot
```

### 9. Test it: `nc mail01 143`, then try to log in. Which word stands in **square brackets** after `NO`?

Read the answer to the end. The server refuses, and it also says something uncomfortable: the password has already travelled. That is why closing port 143 completely is even better.

- `nc mail01 143`, then `a1 LOGIN learner shellschool`
- The greeting already says `LOGINDISABLED`. Try it all the same, and look at the line with `a1 NO`.

**Answer:** `PRIVACYREQUIRED`

### 10. Nobody needs POP3 any more. Let Dovecot speak only IMAP: the setting `protocols` in `/etc/dovecot/dovecot.conf`

A service that nobody uses is a door that nobody watches. Lily's laptop has been set to IMAP, so POP3 can go.

```
[mail01] sudo sed -i 's/^protocols = .*/protocols = imap/' /etc/dovecot/dovecot.conf
[mail01] sudo systemctl restart dovecot
```

## Who was at the door?

### 11. Last night somebody tried passwords. Look into `/var/log/mail.log` on `mail01`. For which **user** did the stranger find the right one?

Mailboxes are worth a lot: with them, one can reset the passwords of other services. Dovecot writes every login with user, address (`rip`, remote IP) and the kind of encryption.

- On mail01: `sudo grep 192.0.2.140 /var/log/mail.log`
- `Disconnected ... (auth failed` is a miss. `Login:` is a hit.

**Answer:** `tyler`

### 12. How many passwords did he try **per user**? This is why no account was locked

This is called **password spraying**: one popular password, tried for all names. Nobody is locked out, and nobody gets a warning. You notice it only if you look at one **address**, not at one user.

- Look into the brackets: `auth failed, ... attempts`
- It is the same number in every line.

**Answer:** `1`
