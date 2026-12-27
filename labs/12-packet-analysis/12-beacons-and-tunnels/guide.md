# The heartbeat
## back > The fingerprint comes back
Blocking an address is quick, and so is the attacker with a new one. What stays the same is his program. You have written down its fingerprint on Friday, and now this pays off.
? Take only the two hashes at the end, not the first part.
? `tls.handshake.ja4 contains "f57a46bbacb6_97f8aa674fd9"`
? All go from Tyler's computer to **198.51.100.177**
! tshark -r /srv/captures/thursday-morning.pcap -Y 'tls.handshake.ja4 contains "f57a46bbacb6_97f8aa674fd9"' | head -3
~ if pk.filter ~ /ja4 *==/: The first part has changed, because the program sends a name now. Use `contains` with the two hashes.
~ ans 10.20.4.45: That is Tyler's computer, inside. Which address outside?
## name > The fingerprint comes back
A CDN delivers pictures and scripts for websites, and "metrics" sounds like statistics. Such names make people nod and go on. Nobody else in the office talks to this one.
? Look at the column Info of these packets, behind SNI.
? **cdn.tidewater-metrics.example**
! tshark -r /srv/captures/thursday-morning.pcap -Y 'tls.handshake.type == 1 && ip.dst == 198.51.100.177' -T fields -e tls.handshake.extensions_server_name | sort | uniq -c
~ ans tidewater-metrics.example: Nearly. Give the full name, with its first part.
## count > Command and control
One visit could be chance. Count them. No person visits the same website so often without looking at a single page.
? The status line shows Displayed. Filter only Client Hellos to this address.
? **36** connections
! tshark -r /srv/captures/thursday-morning.pcap -Y 'tls.handshake.type == 1 && ip.dst == 198.51.100.177' | wc -l
~ ans 72: Client Hello and Server Hello? Take only `tls.handshake.type == 1`.
~ ans 484: These are all packets. One connection has many. Count the Client Hellos.
## graph > Making the rhythm visible
A person makes hills and gaps. A program makes a comb: tooth, gap, tooth, gap, for three hours.
? Statistics > I/O Graphs, and choose the interval **1 min**.
? The button with the plus adds a graph. Write the filter `ip.addr == 198.51.100.177` into its line, and press Enter.
? If the first graph hides the comb, switch it off with the box at the beginning of its line.
~ if pk.iof ~ /198\.51\.100\.177/ && pk.iostep ~ /^(?!60$)/: The filter is right. Now the interval: 1 min.
## every > Making the rhythm visible
The number you write into the report is the average. It helps others to look for the same thing in their own network.
? Three hours have 180 minutes.
? 180 divided by 36 is **5**
~ ans 300: That is right in seconds. The task asks for minutes.
~ ans 36: That is the number of reports. Divide 180 minutes by it.
## jitter > Making the rhythm visible
A rule like "alarm for connections every 300 seconds" would find nothing here. No pause is exactly as long as the one before.
? Filter `tls.handshake.type == 1 && ip.dst == 198.51.100.177`, then View > Time Display Format > Seconds Since Previous Displayed Packet.
? Click the title Time to sort. The very first one has 0, it has no predecessor.
? **273** seconds, and the longest ones are around 325
! tshark -r /srv/captures/thursday-morning.pcap -t dd -Y 'tls.handshake.type == 1 && ip.dst == 198.51.100.177' | awk '{print $2}' | sort -n | head -3
~ ans 0: The first packet has no predecessor. Take the next one.
~ ans 300: That is about the average. Sort the column Time.
## order > Making the rhythm visible
35 times the server said "nothing to do", in the same few bytes. Once it had more to say. You cannot read it, but you can look at what Tyler's computer did afterwards.
? Statistics > Conversations, tab TCP, and sort by Bytes.
? Or filter `ip.src == 198.51.100.177 && frame.len > 1500`, with View > Time Display Format > UTC Time of Day.
? **10:41**
! tshark -r /srv/captures/thursday-morning.pcap -t ud -Y 'ip.src == 198.51.100.177 && frame.len > 1500'
~ ans 11:02: Something happens then, too, but in the DNS. When did the server send more than usual?
~ ans 11:41: Your clock may show another time zone. Choose UTC Time of Day.
# The honest ones
## honest > Honest rhythms
If you reported everything with a rhythm, nobody would listen to you after a week. Get to know the honest ones, and put them on a list.
? Filter `tls.handshake.extensions_server_name == "www.quayweather.example"`.
? One address appears again and again, always at the same distance.
? **10.20.4.44**, Lily's computer
! tshark -r /srv/captures/thursday-morning.pcap -Y 'tls.handshake.extensions_server_name == "www.quayweather.example"' -T fields -e ip.src | sort | uniq -c
~ ans 10.20.4.70: That is the camera at the gate. It has a rhythm, too, but it talks to web01.
~ ans 10.20.4.45: That is Tyler. Who visits the weather website?
# Inside of names
## long > Data inside of names
At 10:41 came the order, at 11:02 the answer begins. It does not go to 198.51.100.177 at all. It goes, very innocently, to our own name server.
? Filter `dns.qry.name.len > 60`, and look at the column Info.
? Behind "Standard query" stands a number, and then the type.
? **TXT**, a type for free text
! tshark -r /srv/captures/thursday-morning.pcap -Y 'dns.qry.name.len > 60' | head -2
~ ans a: Most questions of the day ask for A. Look at the long ones.
## chars > Data inside of names
Nobody would type such a name. The longest honest name of this morning has 29 characters.
? Open such a packet: Domain Name System, Queries, then the question. There stands `[Name Length: ...]`.
? **145**
! tshark -r /srv/captures/thursday-morning.pcap -Y dns -T fields -e dns.qry.name.len | sort -n | uniq -c | tail -3
~ ans 253: That is the most that is allowed. What do these names have?
~ ans 60: That is one part between two dots. The field for the whole name is `dns.qry.name.len`.
## decode > Decoding
Hexadecimal text is no encryption, only another way of writing. Whoever has the recording can read it. This is your chance to find out exactly what is lost.
? First only the names: `tshark -r /srv/captures/thursday-morning.pcap -Y 'dns.qry.name.len > 60 && dns.flags.response == 0' -T fields -e dns.qry.name`
? Then add `| sed 's/\.x\..*//' | tr -d '.\n' | xxd -r -p | head`
? The first line is **customers-2027.csv**
! tshark -r /srv/captures/thursday-morning.pcap -Y 'dns.qry.name.len > 60 && dns.flags.response == 0' -T fields -e dns.qry.name | sed 's/\.x\..*//' | tr -d '.\n' | xxd -r -p | head -4
~ cmd /^(?!.*flags\.response).*xxd/: Each piece appears twice, in the question and in the answer. Add `&& dns.flags.response == 0`.
~ cmd /dns\.qry\.name *$/: These are the pieces. Now cut, join and decode them: `| sed 's/\.x\..*//' | tr -d '.\n' | xxd -r -p`
## lines > Decoding
Now you know not only that something was stolen, but what. Mary can call these customers, before somebody else does.
? Leave out the first two lines with `tail -n +3`, and count with `wc -l`.
? **40** customers
! tshark -r /srv/captures/thursday-morning.pcap -Y 'dns.qry.name.len > 60 && dns.flags.response == 0' -T fields -e dns.qry.name | sed 's/\.x\..*//' | tr -d '.\n' | xxd -r -p | tail -n +3 | wc -l
~ ans 42: The first two lines are not customers.
~ ans 21: That is the number of DNS questions. Decode them, and count the lines.
## button > The fingerprint comes back
A find is worth more if the next person does not have to search for it. A button in the filter line is the smallest form of a detection rule.
? Type `tls.handshake.ja4 contains "f57a46bbacb6_97f8aa674fd9"` into the filter line.
? Click the **plus** at the right end of the line, type a name such as Beacon, then OK.
~ if pk.filter ~ /ja4|name\.len/ && !pk.button: The filter is there. Now the plus at the right end of the line.
