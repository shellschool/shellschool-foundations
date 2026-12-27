# A postcard under the magnifying glass
## send > Almost nothing, and that is the point
With `-u`, nc puts your line into one datagram and sends it. No greeting before, no goodbye after. Record it, and click on the packet that leaves your computer.
? Open the Packet Viewer and double-click `eth0`. Then go to the terminal.
? `echo "pier 4" | nc -u -w 1 radio1 5000`
? In the Packet Viewer, click the first line with UDP in the column Protocol. The line above it may be ARP.
! echo "pier 4" | nc -u -w 1 radio1 5000
~ if frame.ARP && !frame.UDP: That is ARP, the search for the MAC address. The datagram is right below, with the protocol UDP.
~ if sent(udp dst port 5000) && !pk.live: The datagram is sent, but nobody recorded it. Double-click `eth0` in the Packet Viewer, then send it again.
~ cmd /nc radio1 5000/: That was TCP. For UDP, nc needs the option `-u`.
## len > The header, 8 bytes
The whole header has only four fields. Two are the ports. The third one tells the receiver where the datagram ends.
? Open the line "User Datagram Protocol" in the lower part with the small arrow.
? The third line is called Length. Take the datagram that goes **to** port 5000.
? It says **15**
~ ans 7: That is only the data. The field counts the header as well.
~ ans 26: That is the answer of radio1. Click the datagram that goes out from 10.20.4.21.
~ ans 49: That is the size of the whole frame. The question is about the field Length inside UDP.
## head > The header, 8 bytes
The length counts everything that belongs to UDP: header and data. If you know the data, the rest is the header. It is the smallest header on this layer.
? 15 bytes in total, and 7 of them are your text.
? Four fields with 2 bytes each.
? 15 - 7 = **8**
~ ans 20: That is the header of IP, or the smallest one of TCP. UDP needs less.
## compare > Almost nothing, and that is the point
The same seven bytes, now with TCP. Look how many packets it takes. The window Conversations sorts the recording by partners, and counts.
? First send the line with TCP: `echo "pier 4" | nc -N radio1 5000`. The recording must still run.
? In the Packet Viewer: menu Statistics, then Conversations.
? Click the tab UDP, look at the column Packets, and then the tab TCP.
! echo "pier 4" | nc -N radio1 5000
~ if sent(tcp dst port 5000) && pk.stats == conversations && pk.conv != tcp: Almost. Now click the tab TCP in this window, and compare the number of packets.
# Is anybody there?
## knock > Testing a UDP port
Test four ports at once. nc sends something to each, and waits a moment for an error.
? `-z` tests only, `-v` tells you the result, `-u` is UDP. A range is written with a minus.
? `nc -zvu radio1 5000-5003`
? Two lines end with `succeeded!`, so the answer is **2**
! nc -zvu radio1 5000-5003
~ ans 4: Count only the lines that nc prints. A closed UDP port gets no line.
~ cmd /^nc -zv radio1/: That was TCP. Add the u: `nc -zvu radio1 5000-5003`
## truth > Testing a UDP port
"Succeeded" only means: no error came back. An open port is silent if the program does not like your question. A firewall that drops everything is silent, too. The computer itself knows more.
? `ss` shows the sockets. `-u` for UDP, `-l` for those that wait.
? `ss -uln` in the window radio1. Compare with the two ports that nc has found.
? 5000 is in the list, 5002 is not. A rule of the firewall swallows it. The answer is **5002**
! [radio1] ss -uln
~ ans 5000: This one is in the list of ss, so there is a program. Which one is missing?
~ ans 5001: This one was already reported as closed: nc printed nothing for it.
# The lost positions
## sent > Lost and nobody complains
ops has recorded the same minute at two places. Begin at the source. Each datagram is one line of tcpdump.
? `tcpdump -r` reads a recording. The word `udp` at the end leaves out everything else.
? `tcpdump -n -r /srv/captures/buoy-sent.pcap udp`, and count, or let `wc -l` count.
? There are **20**
! tcpdump -n -r /srv/captures/buoy-sent.pcap udp 2>/dev/null | wc -l
~ ans 21: One line too many. tcpdump also prints a line about the file. Add `2>/dev/null`.
## got > Lost and nobody complains
The same minute, at the other end. Between the two lies the old radio link.
? The same command with the other file.
? `tcpdump -n -r /srv/captures/buoy-got.pcap udp 2>/dev/null | wc -l`
? **16** have arrived. Four are gone.
! tcpdump -n -r /srv/captures/buoy-got.pcap udp 2>/dev/null | wc -l
~ ans 4: So many are missing. How many have arrived?
~ ans 20: That is the recording at the buoy. Take `buoy-got.pcap`.
## first > Lost and nobody complains
UDP does not notice a gap, because it does not count. But the program of the buoy writes a number into every message. So the receiver can see what is missing.
? `tcpdump -A` shows the content as text.
? `tcpdump -A -r /srv/captures/buoy-got.pcap udp`, and read the numbers behind `pos`.
? After `pos 12` comes `pos 15`. The first missing number is **13**
! tcpdump -A -r /srv/captures/buoy-got.pcap udp 2>/dev/null | grep pos
~ ans 14: That one is missing, too. But one before it is missing as well.
~ ans 12: This one has arrived. It is the last one before the gap.
## again > Lost and nobody complains
TCP would have noticed the gap and sent the data again. What did the buoy do? Look at its side once more: is any number there twice?
? In `buoy-sent.pcap` every number from 1 to 20 is there.
? Each of them exactly once.
? The buoy never learned that something was lost. It sent **0** a second time.
! tcpdump -A -r /srv/captures/buoy-sent.pcap udp 2>/dev/null | grep pos
~ ans 4: Four were lost. But was any of them sent again?
# The loudspeaker
## loud > When UDP becomes a weapon
Port 19 is chargen, the character generator. Once it was used to test printers and lines. Whoever sends it anything gets a pile of letters. Imagine that the question has a false sender.
? `echo -n x` sends exactly one character, without a line end. `wc -c` counts bytes.
? `echo -n x | nc -u -w 1 old1 19 | wc -c`
? One goes in, **444** come out.
! echo -n x | nc -u -w 1 old1 19 | wc -c
~ ans 1: That is what you send. What comes back?
~ cmd /nc old1 19/: That was TCP. This service listens on UDP: `nc -u`.
## close > When UDP becomes a weapon
Nobody has printed over this for years, but everybody can misuse it. Do not hide it behind a rule: switch it off. `disable` keeps it from starting with the computer, and `--now` also stops it at once.
? You know `systemctl` from the module about Linux administration. The window is old1.
? `sudo systemctl disable --now chargen`
? The password for sudo is `shellschool`. Check with `ss -uln` that port 19 is gone.
! [old1] sudo systemctl disable --now chargen
~ cmd /^systemctl (stop|disable)/: This needs root. Put `sudo` in front.
~ if typed(/^sudo systemctl disable chargen/) && !noudp(pc1, old1, 19): It will not start any more with the computer, but it still runs. Stop it now: `sudo systemctl stop chargen`
~ cmd /^sudo systemctl stop chargen/: Port 19 is closed. After the next start of the computer it would be back, so add `sudo systemctl disable chargen`.
