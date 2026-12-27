# The exit
## backup > Three questions about each upload
Begin with the overview, and with the largest line. Then ask whether you know it. Many false alarms end here.
? Statistics > Conversations, tab IPv4, click the title Bytes until the largest is at the top.
? files01 sends more than 900 kilobytes to an address. Look it up in `/srv/captures/README.txt`.
? **198.51.100.210**, the nightly backup
! cat /srv/captures/README.txt
! tshark -r /srv/captures/friday-night.pcap -q -z conv,ip
~ ans 10.20.4.30: That is files01, the sender. Which address outside receives it?
## drop > Three questions about each upload
Without the known one, the list is short. Two addresses outside are left that Mary's computer has talked to at length. One of them you know from the days before. The other one is new.
? Go down the list. Which address outside has the most bytes after the backup?
? The direction matters: 186 kilobytes went out, only 6 came back.
? **203.0.113.142**
! tshark -r /srv/captures/friday-night.pcap -q -z conv,ip | grep -v ropewalk | head -9
~ ans 198.51.100.177: That is the known bad one. It received only little. Look for the larger amount.
~ ans 198.51.100.80: That address sends updates to us. The bytes flow the other way.
## from > Three questions about each upload
A desk, not a server. And its owner was at home and asleep, more than an hour after midnight.
? The other address in the same line.
? **10.20.4.41**, Mary's computer
! tshark -r /srv/captures/friday-night.pcap -q -z conv,ip | grep 203.0.113.142
~ ans 10.20.4.30: files01 sends only the backup. Look at the line of 203.0.113.142.
## when > Three questions about each upload
Write down the time. From here you go backwards, and each step needs its place in the timeline.
? Filter `ip.addr == 203.0.113.142`, then View > Time Display Format > UTC Time of Day.
? **01:44**
! tshark -r /srv/captures/friday-night.pcap -t ud -Y 'ip.addr == 203.0.113.142' | head -3
~ ans 02:44: This may be your local time. Choose UTC Time of Day.
# Where it came from
## share > Reading SMB
What goes out must first come in. Mary's computer talks to files01 at 01:31, and SMB without encryption tells you everything about it.
? Filter `smb2 && ip.src == 10.20.4.41 && ip.dst == 10.20.4.30`, and look for **Tree Connect**.
? The name stands behind the server: `\\FILES01\...`
? **management**, the share that only Mary may read
! tshark -r /srv/captures/friday-night.pcap -Y 'smb2.cmd == 3 && ip.src == 10.20.4.41 && ip.dst == 10.20.4.30'
~ ans projects: That was Tyler's account at 01:13. Look at the source 10.20.4.41.
~ ans admin$: That share is on Mary's own computer. Look at what her computer opened on files01.
## files > Reading SMB
Now you can say exactly what is lost. That is worth much: the customer, the insurance and perhaps the police will ask.
? `smb2.cmd == 8 && ip.src == 10.20.4.41` shows the Read Requests.
? Three drawings, a report about the soil and an offer.
? **5** files. The holiday list was in the folder, too, but nobody wanted it.
! tshark -r /srv/captures/friday-night.pcap -Y 'smb2.cmd == 8 && ip.src == 10.20.4.41'
~ ans 6: Six files are in the folder. How many were read?
~ ans 10: These are requests and answers. Add the source address.
## infected > Working backwards
Mary did not do it, so something else on her computer did. You know the fingerprint of the program from Tyler's computer. Does it speak here, too?
? `tls.handshake.ja4 contains "97f8aa674fd9" && ip.src == 10.20.4.41`
? Look at the first line, with UTC Time of Day.
? **01:24**, and never before
! tshark -r /srv/captures/friday-night.pcap -t ud -Y 'tls.handshake.ja4 contains "97f8aa674fd9" && ip.src == 10.20.4.41' | head -2
~ ans 01:01: That is Tyler's computer, which has had the program for longer. Add `&& ip.src == 10.20.4.41`.
# The way in
## source > From desk to desk
At 01:24 the program speaks for the first time. So it arrived shortly before. Who had an open connection to this computer?
? Filter `smb2 && ip.dst == 10.20.4.41 && tcp.dstport == 445`.
? A desk talks to another desk, at night.
? **10.20.4.45**, Tyler's computer
! tshark -r /srv/captures/friday-night.pcap -t ud -Y 'smb2 && tcp.dstport == 445 && ip.dst == 10.20.4.41'
~ ans 10.20.4.30: Mary's computer went to files01 itself. Who came **to** port 445 of her computer?
## account > Reading SMB
Not Mary's account and not Tyler's. The one that was used here can do everything, on every computer. And its owner was on holiday.
? In the same list, look at Session Setup with `NTLMSSP_AUTH, User:`.
? **jason**, the administrator
! tshark -r /srv/captures/friday-night.pcap -Y 'ntlmssp.auth.username' -T fields -e ip.src -e ip.dst -e ntlmssp.auth.username
~ ans mary: Her account was used later, on files01. Who signed in on **her** computer?
~ ans tyler: The program is on Tyler's computer, but it used another account here.
## failed > Reading SMB
The program did not know the password. It tried a few on each computer, and on the fourth one it was lucky. An alarm at the third failure would have rung at 01:15.
? `smb2.nt_status == 0xc000006d`
? Three computers with two failures each, and one with a single one before it worked.
? **7**
! tshark -r /srv/captures/friday-night.pcap -Y 'smb2.nt_status == 0xc000006d'
~ ans 1: That is access denied, for the share management. Search for the number 0xc000006d.
~ ans 8: One of the eight attempts worked. Count the failures.
## tool > From desk to desk
Now the new link of the chain is made. The share ADMIN$ leads into the folder of Windows itself. Eight minutes later the computer reports outwards.
? Write Requests have the number 9: `smb2.cmd == 9`.
? The name ends with .exe and looks like a help program of Windows.
? **winhlp.exe**, in the folder Temp
! tshark -r /srv/captures/friday-night.pcap -Y 'smb2.cmd == 9 || (smb2.cmd == 5 && ip.dst == 10.20.4.41)'
~ ans notes.txt: That was read at 01:13, on files01. Look for a Write Request.
## save > Reading SMB
The file is complete in the recording. With it, or with its hash, others can check whether they have it, too. Handle it like poison: save it, name it, never start it.
? File > Export Objects > **SMB...**, and choose the line winhlp.exe.
? Click Save, and type `/home/learner/winhlp.exe`.
? Or `tshark -r /srv/captures/friday-night.pcap -q --export-objects smb,.` in the home folder
! tshark -r /srv/captures/friday-night.pcap -q --export-objects smb,/home/learner
~ if pk.objects == http: This is the list for HTTP. File > Export Objects > SMB.
## rep > Working backwards
Now turn your list round. The first step comes first, and each step explains the next. This is the moment in which single finds become a story that others can follow.
? Your times: 01:11 order, 01:13 share refused, 01:15 passwords, 01:16 file written, 01:24 first report of the second computer, 01:31 files read, 01:44 upload.
? Two computers have the program. One account had the same password in two places.
? The server saw **Mary's account on Mary's computer**, so for it everything was in order.
