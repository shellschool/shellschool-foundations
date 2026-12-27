# Slow, but correct
## both > Loss is part of the plan
The same file lies on two servers. If one is much slower, the reason is the way, not the file. curl can throw the content away and print only the time.
? Take the command from the task, once with web01 and once with yard01.
? `curl -s -o /dev/null -w '%{time_total}\n' http://yard01/photo.bin`
? web01 needs less than a tenth of a second, yard01 needs seconds.
! curl -s -o /dev/null -w '%{time_total}\n' http://web01/photo.bin
! curl -s -o /dev/null -w '%{time_total}\n' http://yard01/photo.bin
~ if typed(/^curl .*yard01/) && !typed(/^curl .*web01/): And now the same from web01, to compare.
## counter > Finding it on a running system
Nobody gets an error message, but the kernel keeps a record. It counts every segment that it had to send a second time. The sender counts, so you must ask the server.
? The window is yard01. The command stands in the task.
? `nstat -az TcpRetransSegs`
? The number in the middle grows with every download.
! [yard01] nstat -az TcpRetransSegs
# The recording of Monday
## filter > Finding it in a recording
In the recording there are nearly 200 packets. The Packet Viewer has compared all numbers already, and knows which bytes came twice. With a filter, you see only those.
? Menu File, Open, and choose `slow.pcap`.
? Then type the filter into the line above the list, and press Enter.
? `tcp.analysis.retransmission`
~ if pk.filter ~ /retransmission/ && pk.file != /srv/captures/slow.pcap: The filter is right. Now open `/srv/captures/slow.pcap` with File, Open.
~ if pk.file == /srv/captures/slow.pcap && pk.filter ~ /dup/: These are the complaints of the receiver. Now show the repetitions: `tcp.analysis.retransmission`
## count > Finding it in a recording
Five out of eighty sounds like little. But each time, the server stops and becomes careful. The next lab shows how much that costs.
? Look at the status line at the bottom of the Packet Viewer.
? It says `Displayed:` and a number.
? There are **5**
~ ans 9: These are the packets of another filter. Use `tcp.analysis.retransmission`.
## dup > Two ways to notice
Go to the first gap. Your computer gets later pieces, but one is missing before them. So it repeats the same sentence with every packet that comes in: I still need this byte.
? Empty the filter line and press Enter. Then look for the first `[TCP Dup ACK`.
? The number is behind `Ack=`. It is the same in all the duplicates that follow.
? `Ack=3087`. The answer is **3087**
~ ans 82: That is the Seq number of your own side. Which Ack number does it repeat?
~ ans 1: Look at the first line that is marked with Dup ACK.
## same > Two ways to notice
Now the reaction. After the third duplicate, the server does not wait any longer. Compare the number with the last task.
? Look for the first `[TCP Fast Retransmission]`.
? The number is behind `Seq=`.
? **3087**, exactly the byte for which your computer has asked.
~ ans 82: That is the Ack in this line. Take the number behind `Seq=`.
## graph > Finding it in a recording
A picture shows the whole transfer at once. Every point is a segment: to the right goes the time, upwards go the bytes. A healthy transfer is a clean rising line.
? Click any packet of the connection first.
? Menu Statistics, then TCP Stream Graphs.
? The red points are the repetitions. They hang below the line, because they fill old gaps.
~ if pk.stats == flow: That is the flow graph with arrows. Take the entry below it, TCP Stream Graphs.
# Nobody answers
## again > Two ways to notice
Here somebody moved a cabinet, and a cable was unplugged for some seconds. No answer means no duplicates, either. So TCP can only look at the clock, and try again.
? Open `timeout.pcap`. The filter `tcp.len > 0` leaves only segments with data.
? The line has 15 bytes, `Len=15`. The first one is the original.
? Count the lines with `[TCP Retransmission]`. There are **6**
~ ans 7: The first one was the original. How many are repetitions?
~ ans 5: Those are the ones before the last. The last one counts, too: it got through.
## pause > Two ways to notice
Compare the pauses: 0.2 seconds, 0.4, 0.8... TCP doubles its patience every time. If the network is overloaded, that gives it air.
? The time is in the second column. Subtract the last two repetitions.
? 16.95 - 10.55
? **6.4** seconds
~ ans 3.2: That is one pause before. Take the last two lines.
~ ans 6.2: Look at the times again: 10.55 and 16.95.
# Repair and proof
## where > Finding it on a running system
Lost packets do not say where they were lost. But a network card knows if frames arrive damaged. The server in the yard shows the counters of its card.
? The window is yard01.
? `ethtool -S eth0`, and look for a line that is not 0 and has the word errors in it.
? The counter is **rx_crc_errors**: frames whose checksum was wrong.
! [yard01] ethtool -S eth0
~ ans rx_dropped: These are the same frames, counted once more because they were thrown away. What was wrong with them? Look for the word errors.
## fix > Finding it on a running system
Damaged frames right at the server: the last cable is the first suspect. In real life you would try another cable, too. It is the cheapest test of all.
? Open the Network Lab, and click the line between yard01 and sw2.
? On the right, you see what is known about the cable.
? The button is called "Replace with a new cable".
~ if lab.cable && !clean(yard01, sw2): It is the cable that ends at yard01. Click it, and then the button "Replace with a new cable" on the right.
## proof > Finding it on a running system
Without a measurement, a repair is only a hope. Use the same command as in the beginning, so that you can compare.
? `curl -s -o /dev/null -w '%{time_total}\n' http://yard01/photo.bin`
? It takes about a tenth of a second now. The rest is the long way to the yard.
? If you like, look at `nstat` on yard01: it does not count any more.
! curl -s -o /dev/null -w '%{time_total}\n' http://yard01/photo.bin
