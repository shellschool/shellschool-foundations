# Who and where
## host > Words of the filter
The most important filter is a single address. If one computer has a problem, record this computer, and all its protocols. The fault is often not where you think.
? The word is `host`, followed by the address.
? `tcpdump -n -r /srv/captures/office.pcap --count 'host 10.20.4.45'`
? **219** packets
! tcpdump -n -r /srv/captures/office.pcap --count 'host 10.20.4.45'
~ ans 1423: That is the whole file. The filter stands at the end of the command, in quotes.
~ ans 109: That is only one direction. `host` counts both.
~ cmd /ip\.addr/: That is a display filter for the Packet Viewer. tcpdump says `host 10.20.4.45`.
## from > Words of the filter
What does he send, and what does he get? The direction is one of the first questions when somebody suspects that data is leaving the house.
? Put `src` in front: source.
? `tcpdump -n -r /srv/captures/office.pcap --count 'src host 10.20.4.45'`
? He sent **109** packets, and got 110.
! tcpdump -n -r /srv/captures/office.pcap --count 'src host 10.20.4.45'
~ ans 110: That is the other direction, `dst host`. The task asks for what he sent.
## port > Words of the filter
A port stands for a service, as long as everybody keeps to the rules. DNS uses port 53. The filter counts questions and answers, because port 53 is on one side of both.
? The word is `port`.
? `tcpdump -n -r /srv/captures/office.pcap --count 'port 53'`
? **80**, so 40 questions with 40 answers.
! tcpdump -n -r /srv/captures/office.pcap --count 'port 53'
~ ans 40: That is one direction only. Without src or dst, port counts both.
~ ans 0: Is it `port 53`? With `tcp port 53` you see only the rare DNS over TCP.
## net > And, or, not
Whole networks can be filtered, too. Companies often own such a block of addresses. And "all except the known" is a good way to find something odd.
? Combine two conditions: the network, and not port 443.
? `tcpdump -n -r /srv/captures/office.pcap 'net 192.0.2.0/24 and not port 443'`
? Four lines with `[S]` from 10.20.4.45, always to port **8443**. Nobody answers.
! tcpdump -n -r /srv/captures/office.pcap 'net 192.0.2.0/24 and not port 443'
~ ans 123: That is NTP over UDP, from the servers, and it is answered. Look for Tyler's address and TCP.
~ ans 49482: That is the port on his own side. Which one does he knock at?
~ ans 443: That one is left out with `not port 443`. What remains?
# Combine
## rest > And, or, not
Web traffic makes up most of it. If you take it away, the rest is small enough to read. "Neither nor" sounds easy, but many people write it wrong.
? Both conditions must be true: not 80, **and** not 443.
? `tcpdump -n -r /srv/captures/office.pcap --count 'not port 80 and not port 443'`
? **225** packets
! tcpdump -n -r /srv/captures/office.pcap --count 'not port 80 and not port 443'
~ ans 1423: With `or`, every packet fits: a packet on port 80 is not on 443. You need `and`.
~ ans 1198: That is the web traffic itself. You want the rest.
~ cmd /not port 80 or (not )?port 443/: Read it aloud: not 80, or 443. That is something else. Try `not port 80 and not port 443`.
## brackets > And, or, not
This is the trap in which most people land. Without brackets the filter is valid, tcpdump does not complain, and the result is wrong by a factor of nine.
? `and` and `or` have the same rank, and are read from left to right.
? Brackets around the two ports, and single quotes around everything.
? `'host 10.20.4.41 and (port 80 or port 443)'` finds **112** packets.
! tcpdump -n -r /srv/captures/office.pcap --count 'host 10.20.4.41 and (port 80 or port 443)'
~ ans 1006: That is the trap. Without brackets, you get port 443 of everybody. Put the two ports into brackets.
~ cmd /tcpdump [^']*\(/: The shell wants to read the brackets itself. Put the whole filter into single quotes.
# Flags and bytes
## echo > Flags and types
If two numbers do not agree, something is missing. This works with pings, with DNS, with every kind of question and answer.
? Count twice, once with `icmp-echo`, once with `icmp-echoreply`.
? `tcpdump -r /srv/captures/office.pcap --count 'icmp[icmptype] == icmp-echo'`
? 22 questions, 21 answers. **1** is missing.
! tcpdump -r /srv/captures/office.pcap --count 'icmp[icmptype] == icmp-echo'
! tcpdump -r /srv/captures/office.pcap --count 'icmp[icmptype] == icmp-echoreply'
~ ans 22: That is the number of questions. How many answers are there?
~ ans 43: That is all together. Count questions and answers separately.
## syn > Flags and types
This filter gives you the list of all attempts to connect, also those that failed. On a server it is the fastest answer to the question who talks to it.
? The first packet has SYN, and the ACK bit is not set.
? `'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn'`
? **66** packets
! tcpdump -r /srv/captures/office.pcap --count 'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn'
~ ans 127: These are all packets with SYN, also the answers with SYN and ACK. Look at both bits.
## refused > Flags and types
A closed port answers with RST: nobody is listening here. A few of them are normal. Hundreds within a minute mean that somebody tries doors.
? The filter is `'tcp[tcpflags] & tcp-rst != 0'`.
? The RST comes from the server. So the closed port stands in front of the arrow.
? web01 has nothing on port **8080**
! tcpdump -n -r /srv/captures/office.pcap 'tcp[tcpflags] & tcp-rst != 0'
~ ans 49481: That is the port of the client. The RST comes from the closed port, in front of the arrow.
## bytes > Single bytes
Ports can be chosen freely, but a language gives itself away by its first word. In this way you find web forms, and also SSH on a port where nobody expects it.
? `tcp[20:4]` are the first four bytes of the content.
? `'tcp[20:4] = 0x504f5354'`
? It comes from **10.20.4.42**, Paige, who saves her rota.
! tcpdump -n -r /srv/captures/office.pcap 'tcp[20:4] = 0x504f5354'
~ ans 10.20.4.20: That is the server that gets the form. Who sends it?
~ cmd /tcp\[20:4\] *=+ *['"]?POST/: The filter compares numbers. POST is 0x504f5354.
# On the network card
## live > Words of the filter
In a file you can try as often as you like. On the card you have one chance. Say clearly which side and which port you mean.
? `src host` names the sender, `src port` its port.
? The output must contain only lines that begin with 10.20.4.20.80.
? `sudo tcpdump -n -i eth0 -c 5 'src host web01 and src port 80'`
! sudo tcpdump -n -i eth0 -c 5 'src host web01 and src port 80'
~ cmd /^sudo tcpdump (?!.*src)/: That shows both directions. Add `src`, because only what web01 sends counts.
~ cmd /^tcpdump/: For the network card you need `sudo`.
~ cmd /dst port 80/: That is the direction to the server. Its answers come **from** port 80.
## wrong > When it goes wrong
It is better to know the error message before you need it. A filter is translated before the recording begins, so a mistake shows at once and costs you nothing.
? Leave something out at the end.
? `tcpdump -r /srv/captures/office.pcap 'port 80 and'`
? The answer is always the same: syntax error. It does not say where. So build long filters step by step.
! tcpdump -r /srv/captures/office.pcap 'port 80 and' || true
~ cmd /unknown/: A name that cannot be resolved gives another message. Now leave out a word, for example `'port 80 and'`.
## viewer > Why filter before recording
In the window, the capture filter stands above the list of the network cards. It turns green when it is valid. After the start it cannot be changed any more. The line above the packet list is for the other language.
? Open the Packet Viewer. The field is called "using this filter".
? Type `port 80 and not host 10.20.4.2`, then double-click eth0.
? Every few seconds, a visit to web01 appears.
~ if pk.live && !pk.capfilter: The recording runs without a filter. Capture > Options takes you back to the list, and the field stands above it.
~ if pk.filter: That line is the display filter. The capture filter stands on the page with the network cards.
