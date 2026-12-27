# Get to know the server
## banner > The control connection
An FTP server speaks first. The greeting is called a banner. It is meant for people, but programs and attackers read it as well.
? `nc` opens a plain connection. The port of FTP is 21.
? `nc -w 1 files01 21 < /dev/null` ends by itself after a second.
? The line is `220 (vsFTPd 3.0.5)`. The answer is **vsFTPd 3.0.5**
! nc -w 1 files01 21 < /dev/null
~ ans 220: That is the number of the answer. The name of the program stands behind it.
~ ans ftp: That is the protocol. Which program speaks it here?
## anon > Logging in
Many old servers have an account for everybody, with the name anonymous. The password is not checked. People used to type their mail address, out of politeness.
? `ftp files01` starts the client. It asks for a name first.
? Type `anonymous`, and any word as the password.
? Look around with `ls`. You end the session with `bye`.
! ftp files01
! anonymous
! bye
~ if ftp-login == "files01 learner": You are logged in with your own name. Type `bye` and begin again, with `anonymous`.
## tides > Commands of the client
Inside the client, the commands are those of the program ftp, not of your shell. `ls` and `cd` move on the server, `get` brings a file to you.
? `cd pub` goes into the folder on the server, `ls` shows it.
? `get tides.txt` fetches the file. It lands in the folder in which you started ftp.
? The complete way: `ftp files01`, `anonymous`, any password, `cd pub`, `get tides.txt`, `bye`
! ftp files01
! anonymous
! cd pub
! get tides.txt
! bye
~ cmd /^cat tides/: `cat` is a command of your shell. In the client, take `get tides.txt`, then `bye`, and only then `cat tides.txt`.
~ cmd /^cp /: `cp` copies only on one computer. Between two computers, the client needs `get`.
## put > Commands of the client
The other direction is `put`. A second word gives the file a new name on the other side.
? This time type `learner` as the name. The password stays invisible while you type.
? `put welcome.txt hello.txt`
? `ftp files01`, `learner`, the password `shellschool`, `put welcome.txt hello.txt`, `bye`
! ftp files01
! learner
! put welcome.txt hello.txt
! bye
~ cmd /^put welcome.txt$/: The file has kept its name. Send it once more, with the new name behind it: `put welcome.txt hello.txt`
~ if ftp-login == "files01 anonymous": As anonymous you may not write here. Log in as `learner`.
# On the wire
## open > What a stranger can read
You are now the stranger on the way. A recording of the network card of files01 is enough.
? In the Packet Viewer: File, Open, `/srv/captures/morning.pcap`.
? Type `ftp` into the line for the display filter and press Enter.
? You see questions (Request) and answers (Response), line by line.
~ if pk.file == /srv/captures/morning.pcap: The file is open. Now type `ftp` into the filter line above the list, and press Enter.
## secret > What a stranger can read
Read the conversation like a chat. The second request is the interesting one. This is no trick and no attack: FTP shows it to everybody.
? The command USER carries the name, PASS carries the password.
? Click on the line `Request: PASS ...`, or right-click and choose Follow, then TCP Stream.
? The password is **Blue-Heron-7**
! tcpdump -A -n -r /srv/captures/morning.pcap | grep -E 'USER|PASS'
~ ans paige: That is her name. The password comes one request later.
~ ans blue-heron-7: Almost. Passwords care about capital letters.
## data > Two connections
The commands go to port 21. For the content, both sides open a second connection, use it once, and close it again.
? Delete the filter, so that you see all packets again.
? Look for a packet that comes directly after `150 Here comes the directory listing`.
? In the column Protocol stands **FTP-DATA**
~ ans ftp: That is the control connection, with the commands. Look for the packet with the table inside.
~ ans tcp: The empty packets of the second connection are plain TCP. Find the one that carries the list.
## port > Active and passive
The old answer to PASV writes an address and a port as six numbers with commas. Four for the address, two for the port.
? The last two numbers are the port. The first of them counts 256 times.
? 156 * 256 + 71
? 39936 + 71 = **40007**
! echo $((156 * 256 + 71))
~ ans 15671: Do not write them side by side. The first number counts 256 times.
~ ans 227: That is the number of the answer. The port is hidden in the last two numbers in the brackets.
# Active mode, and why it fails
## active > Active and passive
In active mode the server calls back. Your computer opens a port, tells the server its number, and waits. A firewall sees a stranger who wants to come in, and refuses.
? Log in as `learner`. The command `passive` switches between the two modes.
? After `Passive mode: off`, type `ls`.
? The server says `425 Failed to establish connection.` Type `passive` again to go back, then `bye`.
! ftp files01
! learner
! passive
! ls
! bye
~ cmd /^passive$/: The mode is changed. Now ask for something: `ls`
# Clean up
## guest > Uninvited guests
The log knows everything: who came, with which name, and what he took or left behind. Anonymous users appear as `[ftp]`.
? Go to the window `files01`. The log belongs to root, so you need `sudo`.
? `sudo grep UPLOAD /var/log/vsftpd.log`
? Two uploads of 700 megabytes each, at night, by `[ftp]`, from **198.51.100.77**
! [files01] sudo grep UPLOAD /var/log/vsftpd.log
~ ans 10.20.4.22: That is Paige, in the afternoon, with her own name.
~ ans 203.0.113.60: This stranger is a shipping agent. He only fetched the tides. Who has uploaded something?
## close > Closing anonymous access
One word decides. After that, the program must read its file again.
? The setting is called `anonymous_enable`. Change YES to NO.
? With the editor: `sudo nano /etc/vsftpd.conf`. Or in one line with `sed`.
? `sudo sed -i 's/^anonymous_enable=YES/anonymous_enable=NO/' /etc/vsftpd.conf`, then `sudo systemctl restart vsftpd`
! [files01] sudo sed -i 's/^anonymous_enable=YES/anonymous_enable=NO/' /etc/vsftpd.conf
! [files01] sudo systemctl restart vsftpd
~ if fileLike(files01:/etc/vsftpd.conf, /^anonymous_enable=NO/m) && progLike(files01:vsftpd, /"anonymous_enable":"YES"/): The file is right, but the program still runs with the old settings. `sudo systemctl restart vsftpd`
~ if !active(files01, vsftpd): The service is not running. `sudo systemctl status vsftpd` and `sudo journalctl -u vsftpd` say why. A space around `=` is a mistake in this file.
~ cmd /^(nano|sed)/: The file belongs to root. Put `sudo` in front.
## proof > Closing anonymous access
Never believe a setting that you have not tested from outside, as a stranger would.
? In your own terminal: `ftp files01`, name `anonymous`, any password.
? Read the line that comes after the password.
? `530 Login incorrect.` The number is **530**
! ftp files01
! anonymous
! bye
~ ans 331: That only means: please type a password. The next answer decides.
~ ans 230: 230 is a successful login. Then the change does not work yet.
~ ans 425: That was the failed data connection. Here the login itself is refused.
## still > Closing anonymous access
The second half of every change: does it still work for those who are allowed?
? Log in as `learner` and fetch the file.
? `get manifest.csv`
? `ftp files01`, `learner`, `shellschool`, `get manifest.csv`, `bye`
! ftp files01
! learner
! get manifest.csv
! bye
~ cmd /^get berths/: That file belongs to Paige. Yours is called `manifest.csv`.
