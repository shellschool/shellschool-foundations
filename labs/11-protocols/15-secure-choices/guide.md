# The inventory
## count > First the list
Nobody can protect what he does not know. So every clean-up begins with a list: which computer, which port, which service, who needs it? You have scanned single ports so far. Now look at a whole server.
? `nmap old01` looks at the thousand most common ports.
? Count the lines with `open`.
? 21, 22, 23 and 5901: **4**
! nmap old01
~ ans 3: One is easy to miss. Port 5901 belongs to VNC.
~ ans 5: SNMP is there, too, but it uses UDP. Here only the TCP ports count.
## pair > Old and new
Many old protocols have got a twin: the same language, but inside TLS, on a port of its own. In names, an `s` for secure often stands at the end. nmap calls this one `ldapssl`.
? `nmap ldap01`
? 389 is the normal port, and it can only change to TLS later, with StartTLS.
? LDAPS uses port **636**
! nmap ldap01
~ ans 389: It begins in plain text. Encryption comes only if the client asks for StartTLS.
~ ans 22: That is encrypted, too, but it is SSH and not the directory.
# Checking certificates
## good > Testing with openssl
`openssl s_client` opens a TLS connection to any service and tells everything about it. `< /dev/null` ends it at once. Look at three lines: the subject, the version, and `Verify return code: 0 (ok)`.
? The command is in the task. Look near the end of the output.
? The line begins with `New,`.
? `New, TLSv1.3, Cipher is ...`. The version is **TLSv1.3**
! openssl s_client -connect web01:443 < /dev/null
~ ans 1.2: That one would be fine as well. But look at the line with `New,`.
## expired > Three classic errors
A certificate has an end. After that, nobody vouches for it any more. Careful programs refuse the connection, and careless administrators then switch the check off. That is worse than the old certificate.
? `openssl s_client -connect ldap01:636 < /dev/null`
? The line `Verify return code` stands near the end. `v:NotAfter` shows the day.
? `Verify return code: 10 (certificate has expired)`. The number is **10**
! openssl s_client -connect ldap01:636 < /dev/null
~ ans 0: That would be ok. Did you ask `ldap01:636`?
~ ans 636: That is the port. Look at the line `Verify return code`.
## name > Three classic errors
Each certificate names the computers for which it is valid. Somebody has moved the mail server to a new name and taken the old certificate along.
? `openssl s_client -connect mail01:587 -starttls smtp < /dev/null`
? Look for the line `subject=`.
? `subject=CN = mail-old.harbourline.lab`. The name is **mail-old.harbourline.lab**
! openssl s_client -connect mail01:587 -starttls smtp < /dev/null
~ ans mail01.harbourline.lab: So it should be. Read the line `subject=` exactly.
~ cmd /mail01:587(?!.*starttls)/: `wrong version number` means that the server speaks plain text first. Add `-starttls smtp`.
## mismatch > Three classic errors
Without this option, openssl says `ok`, because the certificate itself is genuine. That is the trap: a genuine certificate for **another** name proves nothing. Browsers and mail programs always compare the name. Some scripts do not.
? Put `-verify_hostname mail01.harbourline.lab` into the command.
? Again the line `Verify return code`.
? `Verify return code: 62 (hostname mismatch)`. The number is **62**
! openssl s_client -connect mail01:587 -starttls smtp -verify_hostname mail01.harbourline.lab < /dev/null
~ ans 0: The option is missing, or it is misspelled: `-verify_hostname mail01.harbourline.lab`
# A removed offer
## stripped > Downgrade
STARTTLS is only an offer, and it travels in plain text. Somebody in the middle, here a device in the network of the hotel, can cross it out. The length stays the same, so nobody notices.
? Open the file in the Packet Viewer, filter `smtp`. Or use `tcpdump -A`.
? Compare the list after EHLO with the one of the real server in lab 6: PIPELINING, SIZE, ...
? In the place of STARTTLS stands **XXXXXXXA**
! tcpdump -A -n -r /srv/captures/hotel.pcap
~ ans auth plain login: That is the next line, the offer of the login. What stands above it?
## damage > Downgrade
The mail program was set to "TLS if possible". It was not possible, so it sent the password openly. With the setting "TLS always" it would have stopped, and Mary would have been annoyed, but safe.
? The next line of the client is `AUTH PLAIN` with a Base64 text, as in lab 6.
? `echo AG1hcnkASGFyYm91ci1Sb3NlLTM= | base64 -d`
? It contains mary and **Harbour-Rose-3**
! tcpdump -A -n -r /srv/captures/hotel.pcap
! echo AG1hcnkASGFyYm91ci1Sb3NlLTM= | base64 -d
~ ans maryHarbour-Rose-3: Between name and password there is an invisible zero byte. Take only the password.
# Three ways to act
## close > Replace, encrypt, close
The best repair is the one that makes the list shorter. FTP and Telnet do nothing here that SSH cannot do better. In real life, look into the logs first to see who still uses them.
? On old01: `systemctl disable --now` takes several services at once.
? The names are `vsftpd` and `inetutils-inetd`.
? `sudo systemctl disable --now vsftpd inetutils-inetd`
! [old01] sudo systemctl disable --now vsftpd inetutils-inetd
~ if nolisten(old01, 21) && nolisten(old01, 23): They are stopped, but they come back at the next start. `sudo systemctl disable vsftpd inetutils-inetd`
~ if nolisten(old01, 22): Careful, SSH is off as well. That is your way to this server: `sudo systemctl enable --now ssh`
## local > Replace, encrypt, close
Some services are needed and cannot encrypt. Then they must not be reachable from the network. They listen on `127.0.0.1`, and those who need them come through an SSH tunnel. You know both files from labs 11 and 13.
? VNC: `/etc/tigervnc/vncserver-config-defaults`, the line `$localhost = "yes";` without `#`. Restart `tigervncserver@:1`.
? SNMP: `/etc/snmp/snmpd.conf`, `agentaddress  127.0.0.1`. Restart `snmpd`.
? `sudo sed -i 's/^# \($localhost = \)/\1/' /etc/tigervnc/vncserver-config-defaults`, `sudo sed -i 's/^agentaddress.*/agentaddress  127.0.0.1/' /etc/snmp/snmpd.conf`, and `sudo systemctl restart tigervncserver@:1 snmpd`
! [old01] sudo sed -i 's/^# \($localhost = \)/\1/' /etc/tigervnc/vncserver-config-defaults
! [old01] sudo sed -i 's/^agentaddress.*/agentaddress  127.0.0.1/' /etc/snmp/snmpd.conf
! [old01] sudo systemctl restart tigervncserver@:1 snmpd
~ if listen(old01, 5901, 127.0.0.1): VNC is done. Now SNMP: `agentaddress  127.0.0.1` in `/etc/snmp/snmpd.conf`, then restart snmpd.
~ if progLike(old01:snmpd, /"addr":"127\.0\.0\.1"/): SNMP is done. Now VNC: `$localhost = "yes";` without the `#`, then restart `tigervncserver@:1`.
~ if fileLike(old01:/etc/snmp/snmpd.conf, /^agentaddress\s+(udp:)?127\.0\.0\.1/m): The file of SNMP is right. Restart the service: `sudo systemctl restart snmpd`
## imap > Replace, encrypt, close
On port 143, even a client that is set wrongly gets an answer, and may talk too much. On 993 nothing goes without TLS. So the old port can go. `port = 0` is the way in which Dovecot says: this door does not exist.
? On mail01, in the part `inet_listener imap`, the line `#port = 143`.
? Remove the `#`, and write 0 instead of 143. Then restart dovecot.
? `sudo sed -i 's/#port = 143/port = 0/' /etc/dovecot/conf.d/10-master.conf`, then `sudo systemctl restart dovecot`
! [mail01] sudo sed -i 's/#port = 143/port = 0/' /etc/dovecot/conf.d/10-master.conf
! [mail01] sudo systemctl restart dovecot
~ if fileLike(mail01:/etc/dovecot/conf.d/10-master.conf, /inet_listener imap \{\s*port = 0/): The file is right. Now `sudo systemctl restart dovecot`
~ if nolisten(mail01, 993): Port 993 is closed, too. Only the part `imap` gets `port = 0`, not `imaps`.
## again > Replace, encrypt, close
A change is finished when you have looked at it from outside. Write both scans into the list for the insurance company, before and after, with the date.
? The same command as at the beginning.
? Only SSH should be left.
? Port 22 is the only one: **1**
! nmap old01
~ ans 2: Something is still open. Which port? Look at the last tasks again.
~ ans 4: Then nothing has changed yet. Did you do the last tasks on `old01`?
