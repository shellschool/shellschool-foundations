# Who is there
## sweep > Who is there?
A normal computer asks for two or three neighbours: the router, the name server, the printer. Here somebody goes from house to house.
? Type the filter `arp.opcode == 1`, and scroll through the list.
? Behind **Tell** stands the one who asks.
? **10.20.4.77**
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'arp.opcode == 1' | tail -5
~ ans 10.20.4.1: That is the router, it is asked for most often. Who asks?
~ if pk.filter == arp: Good. Questions only: `arp.opcode == 1`.
## name > Who is there?
The device wanted an address like every other one. In its request stand the MAC address and a name, which its owner has chosen.
? Filter `dhcp`. There are two packets.
? Open the first one, and the option **Host Name** (12).
? **meeting-pi**. The MAC address belongs to a maker of tiny computers.
! tshark -r /srv/captures/wednesday-evening.pcap -Y dhcp -T fields -e dhcp.option.hostname -e eth.src
~ ans raspberry pi: That comes from the MAC address, a good find. The name stands in the option Host Name.
## alive > Who is there?
Each answer is one entry in its map of our network. It took two seconds.
? Now the replies: opcode 2.
? `arp.opcode == 2 && arp.dst.proto_ipv4 == 10.20.4.77`
? **12** computers
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'arp.opcode == 2 && arp.dst.proto_ipv4 == 10.20.4.77' | wc -l
~ ans 253: These are the questions. Only the replies count, opcode 2.
~ ans 254: That is the number of possible addresses. Count the replies, opcode 2.
# Which doors
## graph > Which doors are open?
Beginnings of connections are quiet over the day: a few per minute. A scan makes a tower that you can see from the other end of the room.
? Statistics > I/O Graphs, then the button with the plus at the bottom.
? In the new line, write `tcp.flags.syn == 1 && tcp.flags.ack == 0` into the column Display Filter.
? Press Enter. Six small towers stand close together after 370 seconds.
~ if pk.stats == io && !pk.iof: The window is right. Now a second graph with a filter of its own.
## targets > Which doors are open?
It did not knock everywhere. It chose some addresses from its map, probably those that looked like servers.
? Take the filter of the graph, and add `&& ip.src == 10.20.4.77`.
? Statistics > Conversations, tab IPv4, and tick **Limit to display filter**.
? **6** targets: .1, .2, .20, .30, .35 and .60
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'tcp.flags.syn == 1 && tcp.flags.ack == 0 && ip.src == 10.20.4.77' -T fields -e ip.dst | sort | uniq -c
~ ans 12: Twelve answered to ARP. It knocked only on some of them.
## open > Which doors are open?
Now read the result of the scan with the eyes of the scanner. Every SYN-ACK is an open door that he writes down.
? `tcp.flags == 0x012` means exactly SYN and ACK. Add the source 10.20.4.30 and the destination 10.20.4.77.
? Port 22 appears many times, because it comes back to it later. Count each port once.
? **3** ports: 22, 80 and 445
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'tcp.flags == 0x012 && ip.src == 10.20.4.30 && ip.dst == 10.20.4.77' -T fields -e tcp.srcport | sort | uniq -c
~ ans 30: These are all packets. Several of them come from the same port 22.
~ ans 14: These are the open ports of all six computers. Only files01 is asked.
## half > Which doors are open?
A normal program says thank you with an ACK, and begins to talk. This one slams the door before anybody has seen it. The web server writes nothing into its log.
? Choose a SYN-ACK to 10.20.4.77 from the time of the scan. Right-click, Conversation Filter, TCP.
? Only three packets: SYN, SYN-ACK, and one more from the scanner.
? The flag is **RST**
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'ip.addr == 10.20.4.77 && ip.addr == 10.20.4.35 && tcp.port == 21'
~ ans fin: That would be the polite end of a finished conversation. Look at the flags of the third packet.
## mute > Which doors are open?
Closed doors answer with RST. A firewall that drops packets makes the scanner wait and guess. Both are safe, but they look different in the recording.
? Filter the refusals to the scanner: `tcp.flags.reset == 1 && ip.dst == 10.20.4.77`
? Five addresses appear in the column Source. Compare with the six targets.
? **10.20.4.1**, the router
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'tcp.flags.reset == 1 && ip.dst == 10.20.4.77' -T fields -e ip.src | sort | uniq -c
~ ans 10.20.4.77: That is the scanner. Which of its targets keeps silent?
# Which key
## posts > Guessing passwords
After the scan comes a pause of five minutes. Then it goes to the login page. Martin was at this page, too, and mistyped his password once. Do not count him.
? `http.request.method == "POST" && ip.src == 10.20.4.77`
? **28** attempts
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'http.request.method == "POST" && ip.src == 10.20.4.77'
~ ans 30: Two of them are Martin's, from 10.20.4.43. Add `&& ip.src == 10.20.4.77`.
## words > Guessing passwords
This is the difference between brute force and spraying. Nobody was locked out, because each account had only one or two wrong tries.
? Open the part **HTML Form URL Encoded** in some of these packets, or add the field as a column.
? First fourteen names with the same password, then the names again with another one.
? **2** passwords, a season with a year and the company with a 1
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'http.request.method == "POST" && ip.src == 10.20.4.77' -T fields -e urlencoded-form.value
~ ans 14: These are the user names. How many passwords?
~ ans 28: These are the attempts. Many of them use the same password.
## hit > Guessing passwords
27 times no, once yes. An alarm that only counts wrong logins would have been silent about the important one.
? Filter the answer: `http.response.code == 302 && ip.dst == 10.20.4.77`
? Right-click, Follow, HTTP Stream. The form stands in the request above it.
? The user is **reception**
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'ip.addr == 10.20.4.77 && (http.response.code == 302 || http.request.method == "POST")' | tail -2
~ ans martin: Martin has logged in from his own computer, with his own password. Add `&& ip.dst == 10.20.4.77`.
~ ans admin: This one got a 401. Look for the 302.
# The encrypted door
## ssh > The same in encrypted traffic
You cannot read a single user name here. But 26 conversations have the same size, almost to the byte. Number 27 is fifteen times as large, and lasts more than a minute.
? Statistics > Conversations, tab TCP, sort by Bytes. Or filter `tcp.dstport == 22 && tcp.flags.syn == 1 && ip.src == 10.20.4.77`.
? Show the time of day: View > Time Display Format, UTC Time of Day. Look at the last line.
? **18:44**
! tshark -r /srv/captures/wednesday-evening.pcap -q -z conv,tcp | grep '10.20.4.30:22'
~ ans 18:41: That is when the attempts began. The long one is the last.
~ if pk.stats == conversations: Good place. Sort by Bytes, then note the port, and look for its SYN.
## save > What helps
The box is off, but Tyler needs the evidence for the police and for the log comparison. Take the MAC address, not the IP address: then ARP and DHCP are included, too.
? Filter `eth.addr == b8:27:eb:3a:51:07`.
? File > **Export Specified Packets**, choose Displayed, and type the name `/home/learner/evidence.pcapng`.
? Or `tshark -r /srv/captures/wednesday-evening.pcap -Y 'eth.addr == b8:27:eb:3a:51:07' -w evidence.pcapng`
! tshark -r /srv/captures/wednesday-evening.pcap -Y 'eth.addr == b8:27:eb:3a:51:07' -w /home/learner/evidence.pcapng
~ if pcapLike(/home/learner/evidence.pcapng) && !pall(/home/learner/evidence.pcapng, ether host b8:27:eb:3a:51:07): In your file are packets of other people, too. Export only the displayed ones.
~ if pcapLike(/home/learner/evidence.pcapng) && !pcount(/home/learner/evidence.pcapng, 2600): Something is missing, probably ARP. Filter by the MAC address: `eth.addr == b8:27:eb:3a:51:07`.
