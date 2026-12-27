# The way
## far > Three clocks in one connection
Before you search for faults, look at the map. The first round trip of each connection shows how far away a server is, because the system answers it without asking any program.
? Type the filter `tcp.analysis.initial_rtt > 0.1`.
? All these packets belong to one connection. Which address outside?
? **192.0.2.150**, with 0.18 seconds
! tshark -r /srv/captures/monday.pcap -Y 'tcp.analysis.initial_rtt > 0.1'
~ ans 10.20.4.43: That is Martin's computer. The other end is far away.
~ ans 198.51.100.66: That one needs 0.022 seconds. Search for more than 0.1.
# Mary and Lily
## column > Three clocks in one connection
The viewer has already measured how long each answer took. As a column, this number becomes a list that you can sort.
? Filter `http.response`, choose a line, and open Hypertext Transfer Protocol in the details.
? Near the end stands `[Time since request: ...]`. Right-click it.
? Choose **Apply as Column**.
~ if field.http.time && !col.http.time: This is the right line. Now right-click it, and choose Apply as Column.
## mary > Three clocks in one connection
Most pages come in a few milliseconds. Some do not. Look at which ones.
? Click the title of the new column to sort by it.
? Or filter `http.time > 1`.
? There are **4**, and all of them are for `/berths`.
! tshark -r /srv/captures/monday.pcap -Y 'http.time > 1' -T fields -e http.time -e http.response_for.uri
~ ans 1: Search in the whole recording: `http.time > 1`.
## blame > Three clocks in one connection
The quick confirmation is the proof. The request was there after half a millisecond. What happened afterwards, happened inside the server.
? Filter `http.request.uri contains "week=50"`, then right-click, Conversation Filter, TCP.
? After the GET, an ACK comes at once. Then a pause of 4.8 seconds, and then the page.
? It is the **server**
! tshark -r /srv/captures/monday.pcap -Y 'ip.addr == 10.20.4.41 && tcp.port == 80 && frame.time_relative > 100 && frame.time_relative < 110'
~ ans network: The network has carried the request and the confirmation in half a millisecond. Who was slow then?
~ ans dns: No name was asked here. Look at the time between ACK and answer.
## wait > Missing answers
Lily says: each **new** website is slow, then it is quick. That is a good description. What does a computer do only at the first visit?
? Compare the times of two questions for the same name.
? The first question goes to one server, the second one later to another.
? **5** seconds
! tshark -r /srv/captures/monday.pcap -Y 'dns && ip.addr == 10.20.4.44'
~ ans 0.009: That is how quickly the second server answers. How long is the pause before?
## silent > Missing answers
A computer always asks the first server in its settings first. If that one is switched off, you wait each time.
? Which server gets questions, but never appears in the column Source?
? **10.20.4.3**, the old dns2
! tshark -r /srv/captures/monday.pcap -Y 'dns.flags.response == 0 && ip.src == 10.20.4.44'
~ ans 10.20.4.2: This one answers within 9 milliseconds. Look at the other one.
# Paige and Owen
## lost > Lost pieces
Each of these packets was sent twice, and the browser had to wait each time. In twelve minutes of the whole office there should be only a handful.
? Filter `tcp.analysis.retransmission`.
? The status line counts them. Fast retransmissions belong to them.
? **27**
! tshark -r /srv/captures/monday.pcap -Y 'tcp.analysis.retransmission'
~ if pk.filter == tcp.analysis.flags: That shows everything that TCP finds remarkable. Now only `tcp.analysis.retransmission`.
## same > Lost pieces
If one server was bad, only its connections would have losses. If the internet line was bad, the servers in the house would be fine. Find out what they have in common.
? Look at the column Source.
? web01, files01, and 198.51.100.66 outside.
? **3** servers, but only one receiver
! tshark -r /srv/captures/monday.pcap -Y 'tcp.analysis.retransmission' -T fields -e ip.src -e ip.dst | sort | uniq -c
~ ans 5: These are the connections. Several of them go to the same server.
~ ans 1: One receiver, that is Paige. How many senders?
## zero > The receiver says stop
A sender that waits looks like a slow network. In fact it was asked to wait, very politely, and in writing.
? Filter `tcp.analysis.zero_window`.
? The one who sends this packet has no space left. Look at Source.
? **10.20.4.35**, the old storage nas1
! tshark -r /srv/captures/monday.pcap -Y 'tcp.analysis.zero_window'
~ ans 10.20.4.46: Owen receives this message. Who has sent it?
## stop > The receiver says stop
Between Zero Window and Window Update, no data flows. Owen sees a progress bar that stands still.
? Filter `tcp.analysis.zero_window || tcp.analysis.window_update`.
? There are four stops. Calculate the time from the first ZeroWindow of each one to its Window Update.
? The third one is the longest: about **3.2** seconds
! tshark -r /srv/captures/monday.pcap -Y 'tcp.analysis.zero_window || tcp.analysis.window_update'
~ ans 2.6: That is the second stop. The next one is longer.
~ ans 1.4: That is the first stop. There are three more.
# Martin
## window > Long way, small window
No losses, no thinking server, and Martin's line is fast. So how much may be on the way at one time? His own computer decides that.
? Filter `ip.dst == 192.0.2.150`, and choose one of the later packets.
? In the TCP part: `[Calculated window size: ...]`
? **65535** bytes
! tshark -r /srv/captures/monday.pcap -Y 'ip.dst == 192.0.2.150' -T fields -e tcp.window_size | tail -3
~ ans 64240: That stands in the SYN, before the connection exists. Look at a later packet.
~ ans 64128: That is the window of the server. Martin receives the data, so his window counts.
## speed > Long way, small window
Now a calculation that explains many complaints about "slow" connections to other continents. A faster line would change nothing.
? Bytes per round trip, divided by the time of a round trip.
? 65535 / 0.18 = 364083 bytes per second
? **364** kilobytes per second
! echo $(( 65535 * 100 / 18 / 1000 ))
~ ans 364083: These are bytes. Divide by 1000.
~ ans 11796: You have multiplied. Bytes **divided by** seconds.
## rep > A fixed order
Five sentences with the same words, five causes, and five different people who can help. That is what this kind of analysis is for.
? Open the app **Report**, and choose the cause that fits your numbers.
? Mary: thinking time. Lily: the silent DNS server. Paige: what do three servers have in common?
? Owen: the side that sends Zero Window. Martin: **window and way**, not the line.
