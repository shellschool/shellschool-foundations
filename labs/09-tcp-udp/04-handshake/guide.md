# Hello, can you hear me?
## syn > Can you hear me?
Every TCP connection of the world begins with this one segment. It carries no data, only the wish to connect. Record a connection, and catch it.
? Open the Packet Viewer, double-click `eth0`, then go to the terminal.
? `curl http://web01/`
? In the Packet Viewer, click the first grey line. In the column Info stands `[SYN]`.
! curl http://web01/
~ if seg.SYN-ACK && !seg.SYN: That is the answer, [SYN, ACK]. The one before it is the first.
~ if sent(tcp dst port 80) && !pk.live && !pk.stopped: The page is loaded, but nobody has recorded it. Double-click `eth0` in the Packet Viewer, and load it again.
## hex > Flags are single bits
The flags are eight switches in one byte. Each has a value, and the values of all switches that are on are added. In the first segment only one is on.
? Open the line Transmission Control Protocol, and look for Flags.
? The value stands in front of the bracket: `Flags: 0x... (SYN)`
? It is **0x002**
~ ans 0x012: That is the second segment, SYN and ACK together. Click the first one.
~ ans 2: You are right about the value. Write it as it stands there, with 0x.
## reply > Can you hear me?
The server answers with one segment that says two things at once: I confirm yours, and here is mine. So two flags are on.
? It is the next line. Source and destination have changed places.
? In the column Info, the flags stand in square brackets.
? `[SYN, ACK]`. The answer is **SYN, ACK**
~ ans syn: That is one of them. There is a second one.
~ ans ack: That is one of them. There is a second one.
## flow > Can you hear me?
A list shows the order, a picture shows the conversation. In the flow graph, each computer is a vertical line, and each arrow is one segment.
? The menu is above the list of packets.
? Statistics, then Flow Graph.
? If you see too much, take the button "TCP Flows".
## before > Can you hear me?
In the picture, look for the first arrow with a length. Everything above it was only the agreement. On a fast network you do not notice it. The next task is about a slow one.
? Count the arrows from the top. The first one with `Len:` is the request of curl.
? SYN, then SYN-ACK, then ACK.
? **3** segments, therefore the name three-way handshake.
~ ans 4: The fourth already carries data, the request GET. How many are before it?
~ ans 2: After the SYN-ACK comes one more from the client.
# Where the time goes
## rtt > What a handshake costs
The server of www.example is far away. SYN there, SYN-ACK back: that is one round trip, and nobody can make it shorter. curl can measure when the handshake is over.
? `-w` prints numbers after the transfer. `%{time_connect}` is the end of the handshake, in seconds.
? `curl -s -o /dev/null -w '%{time_connect}\n' http://www.example/`
? It says 0.180 seconds, and that is **180** milliseconds.
! curl -s -o /dev/null -w '%{time_connect}\n' http://www.example/
~ ans /^36\d/: That is the time of the whole page, two round trips. Take only the handshake, `time_connect`.
~ ans 0: Look at the digits behind the point: 0.180 seconds. How many milliseconds?
# When it goes wrong
## refused > Three possible outcomes
Ticket 1: the error comes at once. Repeat it, and look at what the server really says. A computer with nobody at this port answers very clearly.
? The recording must still run. If not, start it again with the first button.
? `nc -zv web01 3306`, then look for the red line in the Packet Viewer.
? Click the line with `[RST, ACK]`.
! nc -zv web01 3306
~ if sent(tcp dst port 3306) && !seg.RST: The answer is there: click the red line with [RST, ACK] in the Packet Viewer.
## silent > Three possible outcomes
Ticket 2: nothing happens for a long time. vault1 has a firewall that drops everything, without a word. Your computer thinks that its SYN was lost, and tries again.
? `nc -zv -w 5 vault1 443`, and watch the Packet Viewer meanwhile.
? The repetitions are marked `[TCP Retransmission]`. Count them together with the first one.
? At 0, 1 and 3 seconds: **3** times
! nc -zv -w 5 vault1 443
~ ans 2: Those are the repetitions. The first one counts, too.
~ ans 1: Look at the list again after the 5 seconds are over.
## filter > Filters for new connections
In a real recording there are thousands of lines. The first segment of each connection is enough to know who wanted to talk to whom. It has SYN, but not ACK.
? The display filter is the line above the list. Both conditions are joined with `&&`.
? The fields are called `tcp.flags.syn` and `tcp.flags.ack`.
? `tcp.flags.syn == 1 && tcp.flags.ack == 0`
~ if pk.filter == "tcp.flags.syn == 1": This also shows the answers, SYN-ACK. Add `&& tcp.flags.ack == 0`.
~ if pk.filter == "tcp.flags.syn": This also shows the answers, SYN-ACK. Add `&& !tcp.flags.ack`.
# The recording of Paige
## letters > Flags are single bits
Servers have no windows, so there you read recordings with tcpdump. It writes the flags as single letters in square brackets. The one for ACK looks strange.
? `tcpdump -n -r /srv/captures/morning.pcap tcp`
? The first line is a SYN, `[S]`. The second line is the answer.
? The dot stands for ACK: **[S.]**
! tcpdump -n -r /srv/captures/morning.pcap tcp 2>/dev/null | head -3
~ ans S: Write it exactly as tcpdump prints it, with the square brackets and everything inside.
~ ans [S]: That is the SYN of the client. Look at the next line.
~ ans [.]: That is an ACK alone. Look at the second line of the recording.
## closed > Three possible outcomes
Search the recording for doors that were shut. A refusal is a segment with RST that comes from the server, directly after a SYN.
? RST is the letter R. Its line comes from `10.20.4.20`, with the port behind the address.
? `tcpdump -n -r /srv/captures/morning.pcap 'tcp[tcpflags] & tcp-rst != 0'`
? `10.20.4.20.5900 > ...: Flags [R.]`. The port is **5900**
! tcpdump -n -r /srv/captures/morning.pcap 'tcp[tcpflags] & tcp-rst != 0'
~ ans 443: That one was never refused. It got no answer at all.
~ ans 22: That RST comes from the computer of Paige, not from the server. The connection to 22 was open before.
~ ans 3306: That is the one you know already. There is another one.
## opened > Three possible outcomes
Only a SYN-ACK proves that somebody was at home. One for each connection that was opened.
? tcpdump can filter for exactly these two flags.
? `tcpdump -n -r /srv/captures/morning.pcap 'tcp[tcpflags] == tcp-syn|tcp-ack'`. The single quotes are important.
? The ports 80 of two servers, and port 22: **3**
! tcpdump -n -r /srv/captures/morning.pcap 'tcp[tcpflags] == tcp-syn|tcp-ack' 2>/dev/null | wc -l
~ ans 6: Those are the attempts, or more. Count only the lines with `[S.]`.
~ ans 4: Is the line about the file among them? Add `2>/dev/null`.
