# The way of a letter
## mx > Who gets the mail?
A mail address has a name and a domain. For the domain, the name server knows the mail server. This entry is called **MX** (mail exchanger). The number in front is the priority: the smallest is tried first.
? `dig` can ask for a certain kind of entry.
? `dig +short MX ferry.example`
? The answer is `10 mx.ferry.example.`, so the computer is **mx.ferry.example**
! dig +short MX ferry.example
~ ans 10: That is the priority. The name stands after it.
~ ans ferry.example: That is the domain. Which computer takes its mail?
## offer > SMTP by hand
**SMTP** is a conversation in plain English. After `EHLO` the server lists what it can do. The connection begins without encryption, and one line offers to change that.
? `nc mail01 25`, wait for the 220, then type `EHLO pc1`.
? In one line: `printf 'EHLO pc1\nQUIT\n' | nc -w 2 mail01 25`
? The line is `250-STARTTLS`, so the word is **STARTTLS**
! printf 'EHLO pc1\nQUIT\n' | nc -w 2 mail01 25
~ ans auth: AUTH offers the login. Which line offers encryption?
~ ans pipelining: That only means that several commands may be sent at once.
## forge > Envelope and letter
A mail has an **envelope** (`MAIL FROM`, `RCPT TO`) and a **letter** (From, To, Subject, text). The server delivers by the envelope. Your mail program shows only the letter. Nobody compares the two. That is why forged senders are so easy, and why you only do this with permission.
? `swaks` is a test program for mail. `--from` is the envelope, `--header` changes a line of the letter.
? `--header 'From: Martin Olson <martin@harbourline.lab>'`
? `swaks --server mail01 --to mary@harbourline.lab --from you@harbourline.lab --header 'From: Martin Olson <martin@harbourline.lab>'`
! swaks --server mail01 --to mary@harbourline.lab --from you@harbourline.lab --header 'From: Martin Olson <martin@harbourline.lab>'
~ prog swaks
~ cmd /^swaks (?!.*--header).*--from \S*you/: That is an honest mail. Add the line for the letter: `--header 'From: ...'`
## truth > Envelope and letter
When the server puts a mail into a mailbox, it writes the sender of the envelope on top of the letter. Mail programs hide this line, but every one of them has a menu "show source" or "original message".
? `sudo cat /var/mail/mary` in the window mail01.
? Compare the first lines with the line `From:`. Which one holds your address?
? `Return-Path: <you@harbourline.lab>`. The header is **Return-Path**
! [mail01] sudo cat /var/mail/mary
~ ans from: That is the line of the letter, and you have forged it yourself.
~ ans received: These lines show the way through the servers. The sender of the envelope stands above them.
## invoice > The stamps on the way
Every server puts a line `Received` on **top**. So you read the way from bottom to top. Only the lines of your own server are certain. What stands below them may be invented.
? `cat invoice.eml`
? Our server is mail01. The top line was written when it talked to itself. Look at the next one.
? `Received: from gull.cheap-host.example ([198.51.100.77]) by mail01`. The address is **198.51.100.77**
! cat invoice.eml
~ ans 192.0.2.25: This line stands at the bottom. The sender could have written it himself, to look like the real company.
~ ans 127.0.0.1: That is our server talking to itself, for example to a virus scanner. Look one line further down.
# Who can read it?
## postcard > Postcards and letters
Without encryption, a mail is a postcard. Everybody on the way can read it, and change it.
? Open the file in the Packet Viewer, with the filter `smtp`. Or use `tcpdump -A`.
? The subject stands in the packet after `354 End data with`.
? `tcpdump -A -n -r /srv/captures/mail.pcap | grep Subject` shows **Wages for November**
! tcpdump -A -n -r /srv/captures/mail.pcap | grep Subject
~ if pk.file == /srv/captures/mail.pcap: The mail itself comes after the command DATA. Follow the TCP stream, then you see all of it in one piece.
## secret > Postcards and letters
**Base64** turns any bytes into letters and digits, so that they fit into a text protocol. It is no encryption: there is no key, and everybody can turn it back. Hidden inside are the name and the password, with a zero byte in front of each.
? Find the line: `tcpdump -A -n -r /srv/captures/mail.pcap | grep AUTH`
? Copy what stands behind `AUTH PLAIN` and send it through `base64 -d`.
? `echo AGxpbHkAVGVybi1Jc2xhbmQtNQ== | base64 -d` gives lily and **Tern-Island-5**
! tcpdump -A -n -r /srv/captures/mail.pcap | grep AUTH
! echo AGxpbHkAVGVybi1Jc2xhbmQtNQ== | base64 -d
~ ans lily: That is the name. The password comes directly after it.
~ ans AGxpbHkAVGVybi1Jc2xhbmQtNQ==: That is the Base64 text. Turn it back: `echo ... | base64 -d`
~ ans lilyTern-Island-5: Name and password stand together, because the zero byte between them is invisible. Take only the password.
## sealed > Postcards and letters
**STARTTLS** changes an open connection into an encrypted one. From then on, a stranger sees only that a mail was sent, and how large it was.
? Open `mail-tls.pcap`, filter `smtp`, and read the lines with `C:`.
? After the answer `220 2.0.0 Ready to start TLS` there is only TLS.
? `C: STARTTLS`. The command is **STARTTLS**
! tcpdump -A -n -r /srv/captures/mail-tls.pcap
~ ans ehlo: She says that first. One more command follows in plain text.
~ ans quit: This file is the wrong one, or it was encrypted. Did you open `mail-tls.pcap`?
## authonly > Postcards and letters
Offering STARTTLS is not enough, as with FTP. With this setting, the server offers a login only after the encryption has started. A program that is set up wrongly then gets an error instead of betraying a password.
? `sudo nano /etc/postfix/main.cf`, or `sudo postconf -e 'name = value'`.
? After the change: `sudo systemctl reload postfix`
? `sudo postconf -e 'smtpd_tls_auth_only = yes'`, then `sudo systemctl reload postfix`
! [mail01] sudo postconf -e 'smtpd_tls_auth_only = yes'
! [mail01] sudo systemctl reload postfix
~ if fileLike(mail01:/etc/postfix/main.cf, /^smtpd_tls_auth_only\s*=\s*yes/m): The file is right. Now let Postfix read it: `sudo systemctl reload postfix`
# The post of strangers
## watches > The open relay
The mail log shows each mail under a number, the queue ID: who brought it (`client`), who sent it (`from`), and where it went (`to`, `status`).
? On mail01: `sudo less /var/log/mail.log`, or search for `watches`.
? Take the queue ID of such a line and search for it. The line with `client=` tells who has brought the mail.
? `client=unknown[192.0.2.140]`. The address is **192.0.2.140**
! [mail01] sudo grep watches /var/log/mail.log
! [mail01] sudo grep client= /var/log/mail.log
~ ans 198.51.100.25: That is the server of the ferry company, which has received the mails.
~ ans 203.0.113.2: That is our own address on the internet. The ferry company blocks it now. Who has brought us the mails?
~ ans 10.20.4.22: That is Lily's computer, and her mail was fine.
## relay > The open relay
A mail server takes mail **for** its own people from everybody. Mail to **others** it should take only from its own people. If it does so for everybody, it is an **open relay**. Test your own servers from outside, before others do.
? In the window outside1, with any sender: `swaks --server mail01 --from ... --to anna@watches.example`
? Neither the sender nor the receiver belongs to Harbourline.
? `swaks --server mail01 --from test@outside.example --to anna@watches.example`
! [outside1] swaks --server mail01 --from test@outside.example --to anna@watches.example
~ if swaks == "you@harbourline.lab anna@watches.example": That came from the office. Do it from the window `outside1`.
## close > The open relay
`mynetworks` is the list of computers that Postfix trusts without a login. `0.0.0.0/0` means the whole world. Somebody has written it there for one scanner, and never taken it back.
? `postconf mynetworks` shows the present value.
? `sudo postconf -e 'mynetworks = 127.0.0.0/8 10.20.4.0/24'`
? The command of the second hint, then `sudo systemctl reload postfix`
! [mail01] sudo postconf -e 'mynetworks = 127.0.0.0/8 10.20.4.0/24'
! [mail01] sudo systemctl reload postfix
~ if fileLike(mail01:/etc/postfix/main.cf, /^mynetworks\s*=.*10\.20\.4\.0\/24/m): The file is right. Now let Postfix read it: `sudo systemctl reload postfix`
~ if progLike(mail01:postfix, /"mynetworks":"[^"]*0\.0\.0\.0\/0/) && unit-reloaded == postfix.service: `0.0.0.0/0` is still in the list. It means everybody.
## proof > The open relay
Codes that begin with 4 mean "not now", and codes that begin with 5 mean "never". Postfix is careful here and says "not now", so that no mail is lost if you have made a mistake.
? The same command as before, in the window outside1.
? Look at the line with `<**`, after RCPT TO.
? `454 4.7.1 <anna@watches.example>: Relay access denied`. The number is **454**
! [outside1] swaks --server mail01 --from test@outside.example --to anna@watches.example
~ ans 250: Then the mail was accepted. Is the change active? `postconf mynetworks` on mail01
~ ans 554: Many other servers say 554, which means never. Read exactly what ours says.
## submission > Ports for sending
Port 25 is for servers among each other. People use **587** (submission): first STARTTLS, then the login, and only then the mail. So Lily can send from a hotel, and strangers cannot.
? In `/etc/postfix/master.cf`, three lines begin with `#`. Remove the signs, but keep the spaces in front of `-o`.
? `sudo sed -i 's/^#submission/submission/; s/^#  -o/  -o/' /etc/postfix/master.cf`, then reload.
? `swaks --server mail01 --port 587 --tls --auth-user learner --auth-password shellschool --from learner@harbourline.lab --to sam@ferry.example`
! [mail01] sudo sed -i 's/^#submission/submission/; s/^#  -o/  -o/' /etc/postfix/master.cf
! [mail01] sudo systemctl reload postfix
! swaks --server mail01 --port 587 --tls --auth-user learner --auth-password shellschool --from learner@harbourline.lab --to sam@ferry.example
~ if fileLike(mail01:/etc/postfix/master.cf, /^submission/m) && nolisten(mail01, 587): The file is right. Reload Postfix, then port 587 opens.
~ if listen(mail01, 587): The port is open. Now send a mail through it, with `--port 587 --tls` and your login.
