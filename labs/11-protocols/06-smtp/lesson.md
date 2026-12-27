# SMTP: how a mail travels

## What you'll learn
- How a mail finds its way, and what the server and the program say to each other
- The difference between the envelope and the letter, and why senders can be forged
- To read the lines `Received` and the mail log
- To protect passwords and mails with TLS
- What an open relay is, and how to close it

## Who gets the mail?
**SMTP** (Simple Mail Transfer Protocol) carries mail from the sender to the mailbox. To **read** mail, other protocols are used (lab 8).

1. Your mail program gives the mail to **your** mail server, with a login.
2. Your server asks the name server for the **MX** entry of the other domain.
3. It connects to that computer on port 25 and hands the mail over.
4. The other server puts it into the mailbox.

```
$ dig +short MX ferry.example
10 mx.ferry.example.
```

If the other server does not answer, the mail waits in the **queue**, and your server tries again, usually for five days. `mailq` shows the queue and the reasons.

## SMTP by hand
| Command | Meaning |
|---|---|
| `EHLO pc1` | hello, what can you do? |
| `MAIL FROM:<lily@harbourline.lab>` | sender on the envelope |
| `RCPT TO:<sam@ferry.example>` | receiver on the envelope |
| `DATA` | now comes the letter, a single dot ends it |
| `QUIT` | goodbye |

Answers begin with a number:

| First digit | Meaning | Example |
|---|---|---|
| 2 | done | `250 2.0.0 Ok: queued as ...` |
| 3 | go on | `354 End data with <CR><LF>.<CR><LF>` |
| 4 | not now, try again later | `454 4.7.1 Relay access denied` |
| 5 | no, never | `550 5.1.1 User unknown` |

`swaks` (Swiss Army Knife for SMTP) does the typing for you and shows both sides: `->` is you, `<-` is the server. With TLS the arrows become `~>`.

## Envelope and letter
Think of a paper letter. The postman reads the envelope. On the letter inside, anybody can write any name.

| | Envelope | Letter |
|---|---|---|
| Sender | `MAIL FROM` | `From:` |
| Receiver | `RCPT TO` | `To:`, `Cc:` |
| Who uses it | the servers | your eyes |
| Afterwards visible as | `Return-Path:` | the line at the top of your mail program |

SMTP does not compare the two. It was written in 1982 for a network in which people trusted each other. So a forged sender is no trick, but a free text field. Most fraud by mail begins this way: "I am in a meeting, please pay this invoice at once." Help comes from SPF, DKIM and DMARC (lab 7), and from the habit of calling back on a number that you know.

Send forged mails only to people who have agreed, on systems that belong to you.

## The stamps on the way
Every server adds a line **on top**:

```
Received: from gull.cheap-host.example (gull.cheap-host.example [198.51.100.77])
        by mail01.harbourline.lab (Postfix) with ESMTP id 4Xq7T96hQpz9sV
```

- Read from bottom to top, then you follow the way of the mail.
- The name after `from` is what the other side **claims**. The address in square brackets is what your server has **seen**.
- Trust only the lines written by your own servers. A sender can add false ones below.

## Postcards and letters
Plain SMTP is readable: sender, receiver, subject, text, and also the login. `AUTH PLAIN` contains name and password in **Base64**. This is a way of writing, not encryption:

```
$ echo AGxpbHkAVGVybi1Jc2xhbmQtNQ== | base64 -d
```

Two places need TLS, and they are different:

| Way | Usual protection | Postfix setting |
|---|---|---|
| program to server (login) | TLS is a must | `smtpd_tls_auth_only = yes` |
| server to server | TLS if both can | `smtpd_tls_security_level = may`, `smtp_tls_security_level = may` |

`smtpd_...` is for mail that comes in, `smtp_...` for mail that goes out. `may` means: if possible. An attacker in the middle can remove the word STARTTLS from the answer, and then the servers talk in plain text. **MTA-STS** (RFC 8461) and **DANE** (RFC 7672) allow a domain to say: deliver to us only with TLS.

TLS protects only the way between two computers. On every server the mail lies open. If nobody but the receiver may read it, the text itself must be encrypted, with S/MIME or OpenPGP.

## The open relay
A mail server has to answer two questions:

1. Mail **for** my own people? Take it, from everybody.
2. Mail for **others**? Take it only from my own people.

If it says yes to everybody in the second case, it is an **open relay**. Spammers find it within hours, send thousands of mails, and hide behind it. The bill comes later: your address lands on **blacklists**, and your own mails are refused.

In Postfix, two settings decide:

```
mynetworks = 127.0.0.0/8 10.20.4.0/24
smtpd_relay_restrictions = permit_mynetworks permit_sasl_authenticated defer_unauth_destination
```

Read it like this: whoever is in my networks may send. Whoever has logged in may send. All others only to my own domains.

Useful commands:

| Command | Does |
|---|---|
| `postconf mynetworks` | shows one setting |
| `sudo postconf -e 'name = value'` | changes it in main.cf |
| `sudo systemctl reload postfix` | reads the files again |
| `mailq` | shows what waits |
| `sudo grep ID /var/log/mail.log` | the way of one mail |

Test from **outside**. From the office, relaying is allowed, so a test there proves nothing.

## Ports for sending
| Port | Name | For |
|---|---|---|
| 25 | smtp | server to server |
| 587 | submission | people, with STARTTLS and login |
| 465 | submissions | people, TLS from the first byte |

In `/etc/postfix/master.cf`, the service `submission` is prepared:

```
submission inet n       -       y       -       -       smtpd
  -o smtpd_tls_security_level=encrypt
  -o smtpd_sasl_auth_enable=yes
```

The spaces in front of `-o` matter: such a line belongs to the one above. `encrypt` means that nothing works without TLS here.

## Walkthrough
1. `dig +short MX ferry.example`
2. `nc mail01 25`, then `EHLO pc1`
3. `swaks` with `--header 'From: ...'`
4. On mail01: `sudo cat /var/mail/mary`
5. `cat invoice.eml`, and read the lines `Received`
6. `tcpdump -A -n -r /srv/captures/mail.pcap | grep Subject`
7. Find the line `AUTH PLAIN`, then `base64 -d`
8. The same with `mail-tls.pcap`
9. `sudo postconf -e 'smtpd_tls_auth_only = yes'`, reload
10. On mail01: `sudo grep watches /var/log/mail.log`, then look for `client=`
11. On outside1: `swaks` from a foreign sender to a foreign receiver
12. Set `mynetworks`, reload
13. The test of step 11 again
14. Switch on `submission` in master.cf, reload, send with `--port 587 --tls` and a login

## Further reading
- [RFC 5321: Simple Mail Transfer Protocol](https://www.rfc-editor.org/rfc/rfc5321)
- [Postfix SMTP relay and access control](https://www.postfix.org/SMTPD_ACCESS_README.html)
- [Postfix TLS support](https://www.postfix.org/TLS_README.html)
- [RFC 8314: Cleartext considered obsolete, use of TLS for mail](https://www.rfc-editor.org/rfc/rfc8314)
