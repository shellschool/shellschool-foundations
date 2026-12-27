# SMTP: how a mail travels

Send a mail by hand, forge a sender, find a password in a recording, and close a mail server that carries the post of strangers.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/11-protocols/06-smtp) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The way of a letter

### 1. To which computer does a mail for `sam@ferry.example` go? Ask the name server

A mail address has a name and a domain. For the domain, the name server knows the mail server. This entry is called **MX** (mail exchanger). The number in front is the priority: the smallest is tried first.

- `dig` can ask for a certain kind of entry.
- `dig +short MX ferry.example`

**Answer:** `mx.ferry.example`

### 2. Talk to `mail01` on port 25 with `nc`, and greet it with `EHLO pc1`. Which word in the answer offers **encryption**?

**SMTP** is a conversation in plain English. After `EHLO` the server lists what it can do. The connection begins without encryption, and one line offers to change that.

- `nc mail01 25`, wait for the 220, then type `EHLO pc1`.
- In one line: `printf 'EHLO pc1\nQUIT\n' | nc -w 2 mail01 25`

**Answer:** `STARTTLS`

### 3. Mary wants to know how easy it is to forge a sender. Send her a mail with `swaks` that seems to come from `Martin Olson <martin@harbourline.lab>`

A mail has an **envelope** (`MAIL FROM`, `RCPT TO`) and a **letter** (From, To, Subject, text). The server delivers by the envelope. Your mail program shows only the letter. Nobody compares the two. That is why forged senders are so easy, and why you only do this with permission.

```
swaks --server mail01 --to mary@harbourline.lab --from you@harbourline.lab --header 'From: Martin Olson <martin@harbourline.lab>'
```

### 4. Look at this mail on `mail01`, in the file `/var/mail/mary`. Which header line shows the sender of the **envelope**?

When the server puts a mail into a mailbox, it writes the sender of the envelope on top of the letter. Mail programs hide this line, but every one of them has a menu "show source" or "original message".

- `sudo cat /var/mail/mary` in the window mail01.
- Compare the first lines with the line `From:`. Which one holds your address?

**Answer:** `Return-Path`

### 5. Paige has received a strange letter: `invoice.eml` in your home folder. From which **IP address** did our server really get it?

Every server puts a line `Received` on **top**. So you read the way from bottom to top. Only the lines of your own server are certain. What stands below them may be invented.

- `cat invoice.eml`
- Our server is mail01. The top line was written when it talked to itself. Look at the next one.

**Answer:** `198.51.100.77`

## Who can read it?

### 6. Lily has sent a mail this morning, recorded in `/srv/captures/mail.pcap`. What is its **subject**?

Without encryption, a mail is a postcard. Everybody on the way can read it, and change it.

- Open the file in the Packet Viewer, with the filter `smtp`. Or use `tcpdump -A`.
- The subject stands in the packet after `354 End data with`.

**Answer:** `Wages for November`

### 7. In the same recording, the line `AUTH PLAIN` contains Lily's password. It looks encrypted, but it is only Base64. What is the password?

**Base64** turns any bytes into letters and digits, so that they fit into a text protocol. It is no encryption: there is no key, and everybody can turn it back. Hidden inside are the name and the password, with a zero byte in front of each.

- Find the line: `tcpdump -A -n -r /srv/captures/mail.pcap | grep AUTH`
- Copy what stands behind `AUTH PLAIN` and send it through `base64 -d`.

**Answer:** `Tern-Island-5`

### 8. Later she used encryption: `/srv/captures/mail-tls.pcap`. Which is the **last command** of her computer that can still be read?

**STARTTLS** changes an open connection into an encrypted one. From then on, a stranger sees only that a mail was sent, and how large it was.

- Open `mail-tls.pcap`, filter `smtp`, and read the lines with `C:`.
- After the answer `220 2.0.0 Ready to start TLS` there is only TLS.

**Answer:** `STARTTLS`

### 9. Our server accepts passwords without encryption. Change that: `smtpd_tls_auth_only = yes` in `/etc/postfix/main.cf` on `mail01`, then reload Postfix

Offering STARTTLS is not enough, as with FTP. With this setting, the server offers a login only after the encryption has started. A program that is set up wrongly then gets an error instead of betraying a password.

```
[mail01] sudo postconf -e 'smtpd_tls_auth_only = yes'
[mail01] sudo systemctl reload postfix
```

## The post of strangers

### 10. Now the watches. Look into `/var/log/mail.log` on `mail01`. Which address has sent the advertising through our server?

The mail log shows each mail under a number, the queue ID: who brought it (`client`), who sent it (`from`), and where it went (`to`, `status`).

- On mail01: `sudo less /var/log/mail.log`, or search for `watches`.
- Take the queue ID of such a line and search for it. The line with `client=` tells who has brought the mail.

**Answer:** `192.0.2.140`

### 11. How could a stranger do that? Try it from `outside1`: send a mail through `mail01` to `anna@watches.example`

A mail server takes mail **for** its own people from everybody. Mail to **others** it should take only from its own people. If it does so for everybody, it is an **open relay**. Test your own servers from outside, before others do.

```
[outside1] swaks --server mail01 --from test@outside.example --to anna@watches.example
```

### 12. Our server carries mail for everybody. Set `mynetworks` so that only the server itself (`127.0.0.0/8`) and the office (`10.20.4.0/24`) may send to the world

`mynetworks` is the list of computers that Postfix trusts without a login. `0.0.0.0/0` means the whole world. Somebody has written it there for one scanner, and never taken it back.

```
[mail01] sudo postconf -e 'mynetworks = 127.0.0.0/8 10.20.4.0/24'
[mail01] sudo systemctl reload postfix
```

### 13. Repeat the test from `outside1`. Which **number** stands in front of `Relay access denied`?

Codes that begin with 4 mean "not now", and codes that begin with 5 mean "never". Postfix is careful here and says "not now", so that no mail is lost if you have made a mistake.

- The same command as before, in the window outside1.
- Look at the line with `<**`, after RCPT TO.

**Answer:** `454`

### 14. People who travel should use port **587**, with encryption and a login. Switch the service `submission` on in `/etc/postfix/master.cf`, and send a mail through it to `sam@ferry.example`

Port 25 is for servers among each other. People use **587** (submission): first STARTTLS, then the login, and only then the mail. So Lily can send from a hotel, and strangers cannot.

```
[mail01] sudo sed -i 's/^#submission/submission/; s/^#  -o/  -o/' /etc/postfix/master.cf
[mail01] sudo systemctl reload postfix
swaks --server mail01 --port 587 --tls --auth-user learner --auth-password shellschool --from learner@harbourline.lab --to sam@ferry.example
```
