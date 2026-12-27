# May I?
## allowed > First the permission
Before the first packet comes the paper. It says what is yours for today, and what is not. If something goes wrong, it protects you.
? The file is in your home folder.
? `cat ~/permission.txt`. The network stands on a line of its own.
? You may scan **10.20.4.0/24**, today between 8 and 18 o'clock.
! cat ~/permission.txt
~ cmd /^(sudo )?nmap/: Read first, scan later. `cat ~/permission.txt`
## hosts > nmap
A list of computers is the beginning of every test, and of every inventory. In your own network, nmap asks for each address with ARP. Nobody can hide from that, not even computers that ignore pings.
? `-sn` means: only look who is there, no ports.
? `sudo nmap -sn 10.20.4.0/24`. The last line counts for you.
? `256 IP addresses (6 hosts up)`. The answer is **6**
! sudo nmap -sn 10.20.4.0/24
~ ans 5: Your own computer counts, too. Look at the last line.
~ ans 256: So many addresses were asked. How many have answered?
# What is open?
## first > nmap
Without options, nmap looks at the 1000 ports that are open most often in the world. For a first impression, that is enough.
? `nmap web01`
? Look at the column STATE, and count only `open`.
? 22 and 80 are open: **2**
! nmap web01
~ ans 3: One of the three lines says `filtered`. Count only `open`.
~ ans 1000: So many were tested. How many are open?
## all > nmap
Attackers have time. They look at all 65535 ports, and so should you. In real life this takes from a few seconds to several minutes.
? The option for ports is `-p`. A single minus means: from the first to the last.
? `sudo nmap -p- web01`
? The new one in the list is **47001**
! sudo nmap -p- web01
~ ans 8443: That one is filtered, and you knew it already. Which new one is open?
~ cmd /^(sudo )?nmap -p ?1-1000 /: That is less than before. For all ports: `sudo nmap -p- web01`
## version > nmap
In the column SERVICE stands `unknown`, because the number is in no list. Only asking helps. nmap connects, reads the banner, and compares it with thousands of patterns.
? The option is `-sV`. Ask only this one port, that is faster.
? `nmap -sV -p 47001 web01`
? It is **vsftpd**, an FTP server. Somebody has forgotten a test.
! nmap -sV -p 47001 web01
~ ans ftp: That is the protocol. Which program speaks it? It stands under VERSION.
## reason > Three answers
Three ports, three different answers. With `--reason`, nmap shows what it bases its opinion on.
? `sudo nmap -p 22,23,8443 --reason web01`
? The reason stands in the last column.
? For 8443 it says **no-response**: silence, so somebody must have swallowed the packet.
! sudo nmap -p 22,23,8443 --reason web01
~ ans reset: That is port 23, closed. Look at the line with 8443.
~ ans syn-ack: That is port 22, open. Look at the line with 8443.
# What the other side notices
## half > Two ways to knock
Look at the scan in slow motion. With root rights, nmap does not finish the handshake. It has learned enough after the second step.
? Double-click `eth0` in the Packet Viewer. Then `sudo nmap -sS -p 80 web01`
? Three segments: [SYN], [SYN, ACK], and then?
? Your computer sends **RST**, and the connection never exists.
! sudo nmap -sS -p 80 web01
~ ans ACK: That would be a normal handshake. Look at the third segment, it is red.
~ ans FIN: That is a polite end of an open connection. This one was never open. Look at the third segment.
## traces > What the defender sees
A connect scan finishes the handshake and hangs up at once. The program behind the port notices that and writes it down. So look at your own traces.
? First `nmap -sT -p 22 web01` in your terminal.
? Then in the window web01: `tail /var/log/auth.log`
? `Connection reset by 10.20.4.21 port ...`: that was you.
! nmap -sT -p 22 web01
! [web01] tail /var/log/auth.log
~ if typed(/auth\.log/) && !scanned: The log is open, but you have not left a trace yet. `nmap -sT -p 22 web01`
~ if typed(/nmap .*-sS .*22/) && !scanned ~ / T/: The SYN scan leaves nothing in this log. That is the point. Now use `-sT`.
## smaller > What helps
Now change the role, and defend. Not by looking for each unwanted program, but the other way round: everything is forbidden, except what is on the list.
? On web01: `sudo ufw allow 22/tcp`, and the same for port 80.
? Then `sudo ufw enable`, and answer with `y`. The password is `shellschool`.
? The order matters. Without the rule for port 22, administrators would be locked out.
! [web01] sudo ufw allow 22/tcp
! [web01] sudo ufw allow 80/tcp
! [web01] sudo ufw --force enable
~ if noreach(pc1, web01, 22) && noreach(pc1, web01, 80): Now nobody can get in, not even you. Add `sudo ufw allow 22/tcp` and `sudo ufw allow 80/tcp`.
~ if noreach(pc1, web01, 80) && reach(pc1, web01, 22): The website is gone. `sudo ufw allow 80/tcp`
~ if typed(/ufw allow/) && reach(pc1, web01, 47001): The rules are written, but the firewall is still off. `sudo ufw enable`
## blocked > What the defender sees
Scan once more. The forgotten FTP server is not visible any more, and this time you leave a trace in any case: the firewall writes it down.
? `nmap web01`, then in the window web01: `sudo tail /var/log/ufw.log`
? Each line has the same two words in square brackets, before `IN=eth0`.
? They are **UFW BLOCK**
! nmap web01
! [web01] sudo tail /var/log/ufw.log
~ ans BLOCK: And the word before it?
# Last night
## who > What the defender sees
At night the office is empty, but the recording is not. Each first segment, a SYN alone, is one attempt. If one address has far more of them than all others, you have found it.
? `tcpdump -n -r /srv/captures/last-night.pcap 'tcp[tcpflags] == tcp-syn'`
? The sender stands before the arrow `>`. Look at the times, too.
? **10.20.4.77** sends one after the other. That is the computer for visitors at the entrance.
! tcpdump -n -r /srv/captures/last-night.pcap 'tcp[tcpflags] == tcp-syn' | head -20
~ ans 10.20.4.20: That is the target, web01. Who knocks there?
~ ans 10.20.4.25: The mail server loads a page now and then, that is normal. Who has many attempts in one second?
## many > What the defender sees
How thorough was the visitor? Do not count by hand. Take the column with the target, throw away doubles, and count.
? In the output, the target with its port is the fifth word: `awk '{print $5}'`
? `tcpdump -n -r /srv/captures/last-night.pcap 'src host 10.20.4.77 and tcp[tcpflags] == tcp-syn' 2>/dev/null | awk '{print $5}' | sort -u | wc -l`
? **100** ports, from 20 to 119
! tcpdump -n -r /srv/captures/last-night.pcap 'src host 10.20.4.77 and tcp[tcpflags] == tcp-syn' 2>/dev/null | awk '{print $5}' | sort -u | wc -l
~ ans 101: One of them is there twice. Use `sort -u` before you count.
~ ans 99: Is the first line missing in your count?
