# The night
## open > The case
Begin with what should be there. Then you see what should not.
? `cat files01.txt` shows the list of the services.
? In the Packet Viewer: File, Open, then `/srv/captures/night.pcap`.
? In the terminal it also works: `tcpdump -n -r /srv/captures/night.pcap | less`
! cat files01.txt
! tcpdump -n -r /srv/captures/night.pcap
## scan > Three questions to a recording
Do not read every line. Ask the first question: who knocks at many doors?
? The first step of each handshake is a SYN without ACK. Filter for that.
? `tcp.flags.syn == 1 && tcp.flags.ack == 0`. Look at the column Source, and at the ports.
? One address sends dozens in a moment: **198.51.100.23**
~ ans 203.0.113.140: That is a customer. He goes only to port 443, again and again.
~ ans 198.51.100.24: He comes later, and only to one port. Who asked for many ports?
~ ans 192.0.2.20: That is files01, the server itself.
## found > Three questions to a recording
The second question: what did he find? An open port answers with SYN, ACK.
? `tcp.flags.syn == 1 && tcp.flags.ack == 1` shows all doors that opened. Count only the answers to the scanner.
? Add `&& ip.dst == 198.51.100.23`
? There are **3**
~ ans 24: That is how many he tried. How many answered?
~ ans 21: Those are the ones that stayed silent. How many answered with SYN, ACK?
## odd > The case
Put your list next to the result. Two of the three are expected.
? Which port numbers stand on the left of the arrow in these three packets?
? 22 is ssh and 443 is the portal. Both are in the list.
? The third one is **8081**
~ ans 22: That is sshd, for the administrators. It is in the list.
~ ans 443: That is the portal. It is in the list.
## taker > Three questions to a recording
The third question: who came back? He knew where to go. No searching, one port, one visit.
? Filter: `tcp.port == 8081`
? The scanner is in this list as well. Look at the packets that come much later.
? It is the neighbour of the scanner: **198.51.100.24**
~ ans 198.51.100.23: That is the scanner. Look further down, more than a minute later.
## file > Three questions to a recording
This port spoke plain HTTP. Bad for Harbourline, good for you: you can read everything.
? Filter: `http.request`
? There are two requests. The first one looks around, the second one takes something.
? **rates-2027.csv**
~ ans todo.txt: That was in the folder as well, but he did not ask for it.
~ ans /: That was the first look, at the list of the folder. What did he ask for next?
# The server
## program > From the port to the person
Now go to the window files01. Is the door still open? Which program holds it?
? `ss` with the options for TCP, listening, numbers and programs, and with `sudo`.
? `sudo ss -tlnp`
? In the line with 8081 stands **python3**
! [files01] sudo ss -tlnp
~ ans http.server: That is a part of it. What is the program called in the column Process?
~ cmd /^ss -tlnp/: Without root, you do not see the programs of other people. Put `sudo` in front.
## person > From the port to the person
The program has a number, the PID. With it, you find the account and the start time.
? The PID stands next to the name: pid=2841.
? `ps -o user,pid,start,cmd -p 2841`
? The first column, USER: **tyler**. If you want to know why, look into his folder: `cat /home/tyler/export/todo.txt`
! [files01] ps -o user,pid,start,cmd -p 2841
~ ans root: Look at the line with python3. Who started that one?
~ ans www-data: That is nginx. Look at the line with python3.
## other > If you find more
You have looked at TCP only, because the case was about TCP. UDP has open ports too, and they are forgotten even more often.
? The same command, with `u` instead of `t`: `sudo ss -ulnp`
? 123 is the clock, and it is in the list.
? The other one is TFTP, port **69**. The firewall does not let anybody in from outside. Write it down, and ask Martin.
! [files01] sudo ss -ulnp
~ ans 123: That is chronyd, the clock. It is in the list.
~ ans 161: That would be SNMP. It is not running here. Look again.
# Close it
## save > Save, then stop
Look at `sudo ss -tnp`. There he is, connected, at this moment. When you end the program, this line is gone for ever. So write it down first.
? The sign `>` writes the output of a command into a file.
? In the window files01: `sudo ss -tanp > evidence.txt`
? Look into it with `cat evidence.txt`.
! [files01] sudo ss -tanp > evidence.txt
~ if fileLike(files01:/home/learner/evidence.txt, /LISTEN/) && !fileLike(files01:/home/learner/evidence.txt, /198\.51\.100\.24/): Only the waiting sockets are in the file, not the connections. Take `-tanp`, with `a` for all.
~ if nolisten(files01, 8081): You have already ended the program, and the connection is gone. Start this lab again if you want to do it in the right order.
## close > Save, then stop
Two steps belong together: the program and the rule. If you forget the second one, the door only waits for the next program.
? End the program with `sudo kill` and its number.
? `sudo kill 2841`
? Then the rule: `sudo ufw delete allow 8081/tcp`
! [files01] sudo kill 2841
! [files01] sudo ufw delete allow 8081/tcp
~ cmd /^kill/: The program belongs to tyler. Only root may end it: put `sudo` in front.
~ if nolisten(files01, 8081) && devLike(files01, /"port":"8081"/): The program is gone, but the firewall still lets everybody through. `sudo ufw delete allow 8081/tcp`
~ if listen(files01, 8081) && !devLike(files01, /"port":"8081"/): The rule is gone, but the program still runs, and open connections go on. `sudo kill 2841`
~ if noreach(pc1, files01, 443): Now the customers are locked out as well. Look at `sudo ufw status`. The rules for 22 and 443 must stay.
## look > Save, then stop
The server says that all is well. Now ask from outside, as a stranger would.
? In your own terminal: `nmap` with the three ports.
? `nmap -p 22,443,8081 files01`
? 22 and 443 are open, 8081 is **filtered**
! nmap -p 22,443,8081 files01
~ ans closed: Closed would mean that files01 answers "no". Look again at what nmap writes.
~ ans open: Then the door is not closed yet. Scan once more, after you have ended the program and deleted the rule.
## rep > The report
Now write it down, so that Mary can decide. She has not seen a single packet.
? Everything stands in the recording and in your answers above.
? The time: `tcpdump -n -r /srv/captures/night.pcap | grep 100.23 | head -1` shows it at the beginning of the line.
? Write only what is proven. An address is not a person.
