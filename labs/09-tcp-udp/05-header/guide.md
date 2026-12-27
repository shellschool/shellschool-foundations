# The first segment
## raw > A stream of numbered bytes
The counting does not begin at 0. Each connection starts at a random number, so that a stranger cannot guess it. The Packet Viewer hides that and shows small numbers, but the true one stands in the next line.
? Packet Viewer, double-click `eth0`. Then load the file in the terminal: `curl -O http://web01/plans.txt`
? Click the first line, [SYN]. In the lower part, open Transmission Control Protocol.
? Click the line "Sequence Number (raw)". Its four bytes light up on the right.
! curl -O http://web01/plans.txt
~ if field.tcp.seq && !field.tcp.seq_raw: That is the relative number. The line below it, with "(raw)", shows the true one.
~ if sent(tcp dst port 80) && !pk.live && !pk.stopped: The file is loaded, but nobody has recorded it. Double-click `eth0` in the Packet Viewer, and load it again.
## size > The header, field by field
Without options, a TCP header has 20 bytes. The first segment has something to say that can be said only now, so it is longer.
? The line is called Header Length, below the acknowledgment number.
? In the segment with [SYN].
? `Header Length: 32 bytes (8)`. The answer is **32**
~ ans 8: That is the number in the header, counted in steps of 4 bytes. How many bytes are that?
~ ans 20: That is a segment without options. Click the first one, [SYN].
## mss > Options, told only once
With the MSS, your computer says: please do not send me larger pieces. It is worked out from the size of packets that its network card can carry.
? At the end of the TCP part, open the line Options.
? The first option is "Maximum segment size".
? `Maximum segment size: 1460 bytes`. The answer is **1460**
~ ans 1500: That is the MTU, the whole IP packet. How much of it is left for data?
~ ans 64240: That is the window, another field.
## vpn > Options, told only once
A tunnel wraps every packet into another one, so less space is left inside. If nobody lowers the MSS, small things work and large ones hang. This is a classic fault of VPNs.
? The whole packet may have 1400 bytes.
? 20 bytes for the IP header, 20 bytes for the TCP header, the rest is for data.
? 1400 - 40 = **1360**
! echo $((1400 - 20 - 20))
~ ans 1380: You have taken away one header. There are two, IP and TCP.
# Counting bytes
## first > A stream of numbered bytes
Click the segment with the request, the green line with GET. It carries the first real data of the connection. You could expect number 0, but the SYN has already used up one number.
? The field is Sequence Number, the relative one.
? It is a small number.
? The SYN had 0, so the first byte has **1**
~ ans 0: 0 was the SYN. It carries no data, but it uses up one number.
~ ans 77: That is the length of the data. With which number does it begin?
## ack > A stream of numbered bytes
The server confirms. It does not say "packet received", it says which byte it expects next. That is more precise, and it confirms everything before it at the same time.
? Look at the first line after GET that comes from 10.20.4.20.
? The request begins at 1 and is 77 bytes long. So its last byte has the number 77.
? The next one that the server expects is **78**
~ ans 77: That was the last byte that has arrived. The Ack names the next one.
## total > A stream of numbered bytes
At the end, your computer has all the data. Its last number tells you how much that was, without opening a single packet.
? Look for the line [FIN, ACK] that comes from 10.20.4.21.
? The number is behind `Ack=`.
? `[FIN, ACK] Seq=78 Ack=4165`. The answer is **4165**
~ ans 4166: That is the very last segment. It has confirmed the FIN of the server, too. Take the one with your own FIN.
~ ans 79: That is from the server. Take the line whose source is 10.20.4.21.
## head > A stream of numbered bytes
Now check it. 4165 is the next byte that you expect, so 4164 have arrived. The file has 4000. The rest is what the web server wrote in front of it.
? Take the size of the file away from the number of bytes.
? 4164 - 4000
? The HTTP header has **164** bytes.
! echo $((4164 - 4000))
~ ans 165: Almost. The Ack names the next byte, so one less has arrived.
## follow > A stream of numbered bytes
The file came in several pieces. TCP puts them in order by their numbers, and the program sees one stream. The Packet Viewer can do the same for you. It is the most useful function for investigations.
? Click with the right mouse button on a line of this connection. On a phone, press long.
? Follow: TCP Stream. It is also in the menu Analyze.
? Red is what your computer said, blue is what the server said.
~ if pk.stats == conversations: That is a table of all conversations. Close it, and right-click a line in the list of packets.
# The paper of Lily
## port > Reading bytes by hand
Now without a tool. The digits are hexadecimal, two for each byte. The positions of the fields never change, so a small table is enough to read everything.
? `cat ~/printout.txt`. The destination port is in the bytes 2 and 3.
? The bytes are `0d 3d`. The shell can turn them into a normal number: `echo $((16#0d3d))`
? The answer is **3389**, the remote desktop of Windows.
! cat ~/printout.txt
! echo $((16#0d3d))
~ ans 51000: That is the source port, bytes 0 and 1. The next two are the destination.
~ ans 0d3d: That is right, but still hexadecimal. `echo $((16#0d3d))`
## flags > Reading bytes by hand
Byte 13 holds the eight switches. Only one is on here, and it tells what happened to this connection.
? Count from 0. Byte 12 is `50`, byte 13 comes after it.
? It is `04`. The list below the digits says what that means.
? 04 is **RST**. Somebody has cut the connection, or refused it.
~ ans ACK: That would be `10`. Look at byte 13 once more.
~ ans SYN: That would be `02`. Look at byte 13 once more.
## length > The header, field by field
The receiver must know where the header ends and the data begins. For that, the header tells its own length, in a small number that counts steps of 4 bytes.
? Byte 12 is `50`. Only the first digit counts.
? 5 times 4.
? **20** bytes. So there are no options, and nothing follows.
~ ans 5: Multiply it by 4. The field counts in steps of 4 bytes.
~ ans 50: Only the first digit is the length, and it counts in steps of 4 bytes.
~ ans 80: Only the first digit is the length: 5 times 4.
