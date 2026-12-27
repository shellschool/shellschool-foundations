# Overview
## props > An overview in one minute
Somebody gives you a file and says "Wednesday morning". Check it. Is it the right day, is the whole time covered, is the content complete?
? Menu Statistics, Capture File Properties.
? The line **Elapsed** shows hours, minutes and seconds.
? 00:59:27 or 28, so **59** full minutes.
! capinfos -u /srv/captures/wednesday.pcap
~ ans 60: Nearly. The task asks for full minutes.
~ ans 3567: That is the number of seconds. Divide by 60.
## tree > Protocol Hierarchy
The tree shows what the traffic consists of. The outer layers always have large shares, because they carry everything else. Interesting is what is at the end of a branch.
? Statistics > Protocol Hierarchy. Compare the column Percent Bytes.
? Below Transmission Control Protocol, one line has far more than Transport Layer Security.
? It is **SSH**, with about 75 percent of all bytes.
! tshark -r /srv/captures/wednesday.pcap -q -z io,phs
~ ans tcp: TCP carries it. What is inside?
~ ans tls: TLS has about 9 percent. Look one or two lines further.
~ ans http: HTTP has less than 1 percent of the bytes.
# Who
## conv > Conversations and endpoints
Now you know what. The next question is who. In a list sorted by bytes, the answer stands at the top.
? Statistics > Conversations, the tab IPv4.
? Click the title Bytes, until the largest number is at the top.
? The partner outside is **198.51.100.210**
! tshark -r /srv/captures/wednesday.pcap -q -z conv,ip
~ ans 10.20.4.30: That is our side. Which address outside is in the same line?
~ ans 192.0.2.80: That is the second one, with 69 kilobytes. Sort by Bytes.
## who > Conversations and endpoints
An address is not yet an answer. Which computer is it, and what is its job? A file server that sends a lot has another meaning than the computer of a trainee.
? The other address in the same line is 10.20.4.30.
? `cat /srv/captures/README.txt` in the terminal says who that is.
? **files01**, the file server.
! cat /srv/captures/README.txt
~ ans web01: web01 has the address 10.20.4.20. Look at the last number again.
## way > Conversations and endpoints
The direction decides about the meaning. A lot of data in: a download. A lot of data out: a backup, a video conference, or a theft.
? Compare the columns Bytes A → B and Bytes B → A. A is the address on the left.
? From 10.20.4.30 to the internet flow 2766 kB, back come 67 kB.
? The data flows **out**.
~ ans in: Back come only 67 kilobytes, mostly confirmations. The large number is the other direction.
~ ans both: One direction has 40 times more than the other.
## name > Conversations and endpoints
Before a computer talks to a stranger, it usually asks for the address behind a name. This question is in the recording, and it tells you more than the number.
? Statistics > Resolved Addresses lists all names from the DNS answers.
? Or filter `dns.a == 198.51.100.210`.
? **vault.ropewalk-backup.example**
! tshark -r /srv/captures/wednesday.pcap -q -z hosts
~ ans ropewalk-backup.example: Write the whole name, with the first part.
# When
## graph > I/O Graphs
A table cannot show when something began. A picture can. And you can show it to somebody who has never seen a packet.
? Statistics > I/O Graphs.
? Below the picture: choose 1 min as the interval.
? In the table of the graphs, set Y Axis to Bytes in the line All Packets.
~ if pk.stats == io && pk.iostep == 60 && !pk.ioy: The interval is right. Now change Packets to Bytes in the column Y Axis.
~ if pk.stats == io && pk.ioy == bytes && !pk.iostep: The unit is right. Now the interval: 1 min.
## split > I/O Graphs
One line shows that there was a lot. Two lines show whose it was. If the second covers the first, there is nothing left to discuss.
? The plus sign below the table adds a new graph.
? In its field Display Filter, type `ip.addr == 198.51.100.210`. Set its Y Axis to Bytes, too.
? From minute 31 on, both lines are nearly the same.
~ if pk.filter ~ /198\.51\.100\.210/ && !pk.iof: That is the filter line of the window. The graph has its own field, in the table below the picture.
## start > I/O Graphs
Mary said "from about 09:20 on". Now you can name the minute. That helps to find the reason, because many things start at a fixed time.
? Filter `ip.addr == 198.51.100.210 && tcp.flags.syn == 1`.
? View > Time Display Format > Time of Day.
? The first packet was sent at **09:21** (09:21:00.000).
! tshark -r /srv/captures/wednesday.pcap -t ad -Y 'ip.addr == 198.51.100.210 && tcp.flags.syn == 1'
~ ans 09:20: You are very close. Take the time of the first SYN to this address.
~ ans 09:38: That is about the end. When did it begin?
# Checks
## expert > Expert Information
When a line is full, routers throw packets away, and TCP has to repeat them. Is that the case here, and how bad is it?
? Click the coloured dot at the bottom left, or Analyze > Expert Information.
? Look for the line with **fast retransmission**, and its number on the right.
? **17** times. With nearly 2000 data packets, that is about 1 percent: it can be felt.
! tshark -r /srv/captures/wednesday.pcap -q -z expert,note
~ ans 74: These are the normal ends of connections. Look for the words fast retransmission.
~ ans 51: These are the repeated confirmations, three for each lost piece. Look for fast retransmission.
## page > HTTP and DNS
What did the people do who complained? The statistics for HTTP list all pages with their number.
? Statistics > HTTP > Requests.
? **/tides**, 12 of 29 requests.
! tshark -r /srv/captures/wednesday.pcap -q -z http_req,tree
~ ans /rota: That is the second one, with 5 requests.
## pain > From the symptom to the cause
Take the complaints seriously, but measure them. Normally the intranet answers within 10 milliseconds.
? The filter is `http.time > 0.3`. The status line counts.
? There are **8** answers, some of them needed a whole second. All of them fall into the time of the large transfer.
! tshark -r /srv/captures/wednesday.pcap -Y 'http.time > 0.3'
~ ans 29: These are all answers. Add the condition `http.time > 0.3`.
~ ans 1: Is it 0.3 or 1? Only one answer needed more than a second.
## cause > From the symptom to the cause
You have all the pieces: the file server, SSH, a lot of data outwards, a name with the word vault, and a start at exactly 21 minutes past nine. Somebody wanted 21:21 and forgot the evening.
? Look at the name of the partner outside.
? A file server that sends everything to a "vault" once a day makes a copy for bad times.
? It was the **backup**. Paige knows the company, and moves the start to the night.
~ ans attack: Be careful with this word. The partner is a company for backups, and the server speaks proper SSH with it.
~ ans update: An update brings data in. Here it flows out.
~ ans virus: Nothing here points to one. Look at the name of the partner.
