# Record
## start > The Packet Viewer
A packet analyser writes down every frame that passes a network card. First you tell it which card. The curve next to a name shows that something is connected there.
? The window opens with a list of interfaces, under "Capture".
? Your own network card is called `eth0`. `lo` is the computer talking to itself.
? Double-click `eth0`. The packet list opens, and stays empty until something happens.
~ if pk.live && !pk.source == pc1:eth0: That is another card. Close this capture, and choose `eth0` at the top of the list.
## first > Envelopes in envelopes
Now something has to happen on the cable. The first lines are ARP and DNS, because your computer has to find web01 first. They belong to every beginning. The ping itself is called **ICMP**.
? Send one ping from the Terminal, while the capture is running.
? `ping -c 1 web01`. Then look at the column Protocol.
? Click the first line with **ICMP** and "Echo (ping) request".
! ping -c 1 web01
~ if frame.ARP && !frame.ICMP: That is ARP, the question for the MAC address. The ping is a few lines below.
~ if frame.DNS && !frame.ICMP: That is DNS, the question for the address of web01. The ping is below.
# Open the envelopes
## eth > Envelopes in envelopes
The tree shows the layers from the outside to the inside. **Ethernet II** is the outer envelope, for the next device on the cable. One field says what is in it.
? Click the small arrow in front of "Ethernet II" in the packet details.
? Look at the third line, Type.
? It says `Type: IPv4 (0x0800)`, so the answer is **0x0800**.
~ ans 0x0806: That is ARP. Choose a packet with the protocol ICMP.
~ ans 0x86dd: That is IPv6. Choose the ping to web01.
## ttl > Envelopes in envelopes
Inside Ethernet is the IP packet. **Time to Live** is a counter: every router takes away 1, and at 0 the packet is thrown away. When you click a field, its bytes are marked on the right. This one has only a single byte.
? Open the line "Internet Protocol Version 4".
? The field stands in the middle, above "Protocol: ICMP (1)".
? Click `Time to Live: 64`. In the bytes, `40` is marked. That is 64 in hexadecimal.
~ if layer.ip && !field.ip.ttl: The layer is open. Now click the line Time to Live.
## filter > Display filters
You will often have thousands of lines. A **display filter** hides what you do not need. Nothing is deleted. The field becomes green when the filter makes sense.
? The field for it is above the packet list: "Apply a display filter".
? The name of the protocol, in small letters, is already a complete filter.
? Type `icmp` and press Enter.
~ if pk.filter ~ /^ICMP/: Write it in small letters: `icmp`.
~ if pk.filter == ping: The protocol of ping is called `icmp`.
## http > Follow a conversation
Now a web page. Clear the filter first, or you will not see it. `curl` asks for the page. Before the request, you see three packets with SYN and ACK: TCP opens a connection. The request itself has the protocol HTTP.
? The cross next to the filter field clears it. Then type the command into the Terminal.
? `curl http://web01/`, then look for a line with the protocol HTTP.
? Click the line `GET / HTTP/1.1`.
! curl http://web01/
~ if typed(/^curl .*web01/) && !frame.HTTP: The page is here. In the packet list, click a line with the protocol **HTTP**. If there is none, clear the filter.
# The transport layer
## four > Why layers?
Read the tree from top to bottom: Ethernet brings the frame to the next device, IP brings the packet to the right computer. The next layer brings the data to the right **program**, and makes sure that everything arrives.
? Look at the packet with GET. Which line stands below "Internet Protocol Version 4"?
? Its long name is Transmission Control Protocol.
? It is **TCP**.
~ ans udp: UDP is on the same layer, and DNS uses it. What does the tree of the web request say?
~ ans icmp: That is ping. Choose the packet with GET.
## port > Envelopes in envelopes
A server can run many programs at the same time. The **port** says which one is meant. The sender has a port as well, a random high number, so that the answer finds the way back.
? Open the line "Transmission Control Protocol".
? The second field is "Destination Port".
? The destination port is **80**. That is the usual port for web servers.
~ ans 443: That is the port of HTTPS, the encrypted web. What does this packet say?
## envelopes > Envelopes in envelopes
Every layer costs a few bytes. Click a line in the tree, and the status bar at the bottom says how long this part is. Three envelopes are around the request.
? Click "Ethernet II", then "Internet Protocol Version 4", then "Transmission Control Protocol", and read the status bar.
? 14 bytes, 20 bytes, and 20 bytes.
? 14 + 20 + 20 = **54**
~ ans 34: That is Ethernet and IP. TCP is missing.
~ ans 66: That is the size of a SYN packet, which has 12 bytes of options. Take the packet with GET.
~ ans 40: That is IP and TCP. Ethernet is missing.
## follow > Follow a conversation
You do not have to read a page packet by packet. **Follow TCP Stream** puts the pieces together. Somebody has left a comment in the page. A browser does not show it, but it is on the cable, for everybody to read.
? Right-click the packet with GET. On a phone, use the menu **Analyze**.
? Choose "Follow: TCP Stream". Your request has one colour, the answer another.
? The first line of the page says: the spare key is in locker **7**.
# Near and far
## far > What changes on the way
www.example is on the other side of the sea. Your computer cannot reach it directly, so it gives the packet to somebody who knows the way. The IP address names the end of the journey, and the MAC address only the next stop.
? `ping -c 1 www.example`, then open the ICMP request in the list, and there the line Ethernet II.
? The destination is 00:1b:21:77:00:01. `ip n` tells you which IP address belongs to it.
? It belongs to 10.20.4.1, the router **r1**, your default gateway.
! ping -c 1 www.example
! ip n
~ ans www.example: Its MAC address never gets here. Compare the number with `ip n`.
~ ans sw1: A switch passes frames on without being named in them. Compare the number with `ip n`.
## stats > The Packet Viewer
Before you look at single packets, get an overview. The hierarchy shows which protocols are in the capture, and how much of it they make up. In an unknown capture, this is a good first step.
? The menu bar is at the top of the Packet Viewer.
? Open the menu **Statistics**.
? Statistics, then **Protocol Hierarchy**.
## save > The Packet Viewer
A capture is evidence. Save it, and you can look at it again tomorrow, or give it to a colleague. The format `.pcap` is understood by all tools of this kind.
? Use the menu **File**, or the arrow that points down in the toolbar.
? File, Save As. The field already contains a good name.
? Save it as `/home/learner/capture.pcap`. `tcpdump -r ~/capture.pcap` can read it, too.
~ if pk.saved && !exists(/home/learner/capture.pcap): You used another name. Please save it once more as `/home/learner/capture.pcap`.
