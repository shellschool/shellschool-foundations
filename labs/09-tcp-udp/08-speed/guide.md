# The window of the receiver
## scale > The receive window
Your computer tells the server in every segment how much space it has. The number in the header is small, because it must be multiplied. The factor was agreed on in the handshake.
? Record, then `curl -O http://files01/cargo.bin`. Click a line with `[ACK]` and `Len=0` that comes from 10.20.4.21.
? Open Transmission Control Protocol. Three lines in a row are about the window.
? `[Window size scaling factor: 128]`. The answer is **128**
! curl -O http://files01/cargo.bin
~ ans 502: That is the number in the header. By what must it be multiplied?
~ ans 64256: That is the result already. Which factor was used?
~ ans 7: That is the exponent, 2 to the power of 7. How much is that?
## calc > The receive window
Multiply, and you have the amount that the server may send without waiting. After every ACK, the window moves on.
? The shell calculates: `echo $((502 * 128))`
? The Packet Viewer shows the same as "Calculated window size".
? 502 * 128 = **64256**
! echo $((502 * 128))
# The slow logger
## feed > Zero window
The old logger can write only 20 kilobytes in a second. Your computer is a thousand times faster. Send it the file, and look at what happens in the recording.
? `<` takes a file as the input of a program.
? `nc -N logger1 5000 < cargo.bin`. The recording must run.
? It takes about ten seconds. The time in this lab runs a little faster.
! nc -N logger1 5000 < cargo.bin
~ if sent(tcp dst port 5000) && !sent(tcp dst port 5000 and greater 1000): The connection is there, but no file was sent. `nc -N logger1 5000 < cargo.bin`
~ cmd /^nc -N logger1 5000$/: And what should be sent? Add `< cargo.bin` at the end.
## zero > Zero window
Is the network slow, or the computer behind it? The recording answers this question. When the buffer of the logger is full, it says so.
? The analysis of the Packet Viewer has a name for it that begins with `tcp.analysis.`
? The filter is `tcp.analysis.zero_window`
? Type it into the line above the list, and press Enter.
~ if pk.filter ~ /retransmission/: Nothing was lost here. Look for the full buffer: `tcp.analysis.zero_window`
## who > Zero window
The side that sends the zero is the side that cannot keep up. So the culprit gives its own name.
? Look at the column Source of the lines that are left.
? All of them come from the same address.
? It is the logger, **10.20.4.46**
~ ans 10.20.4.21: That is you, the side that has to wait. Who sends these lines?
## picture > Zero window
The graph shows both sides: green is the space that the logger reports, blue is what is on the way. Where green touches the ground, everything stops.
? First empty the filter. Click any packet with port 5000.
? Statistics, TCP Stream Graphs. Then the button Window Scaling.
? You should see steps, because the space is given back in portions.
~ if pk.graph == seq: This is the first of four pictures. Click the button Window Scaling above it.
# The unknown way
## burst > The congestion window
The other recording comes from a server far away. It has a large window from you, and still it does not send everything at once. It does not know the way, and begins with caution.
? Open `faraway.pcap`, and filter `ip.src == 198.51.100.10 && tcp.len > 0`.
? Look at the times. Many lines begin with 0.200. Then comes a pause until 0.300.
? In the first group there are **10** lines. This is the normal start value.
~ ans 9: The first one with the HTTP header counts, too. It is a segment with data.
~ ans 11: The SYN-ACK carries no data. Add `tcp.len > 0` to the filter.
## second > The congestion window
Now the answers have come back: ten confirmed segments, nothing lost. So the server becomes braver. Count the next group.
? The lines whose time begins with 0.300.
? If you do not want to count: the number before the group and the number after it are in the first column.
? **20**, twice as many. The next group would have 40.
~ ans 30: Is that both groups together? Count only those at 0.300.
## algo > Looking inside: ss -ti
The congestion window is in no packet. Only the sender knows it, and `ss -i` lets you look inside. The backup of Lily keeps such a connection open.
? The window is pc2. `-t` for TCP, `-i` for the information inside.
? `ss -ti`. The second line begins with the name of the algorithm.
? It is **cubic**, the standard on Linux.
! [pc2] ss -ti
~ ans reno: That is an older one. Which word stands at the beginning of the second line?
~ ans wscale: That is the second value. Take the first word of the line.
# The chart of Lily
## bdp > Long lines need large windows
A long line is like a long pipe: it must be full, or nothing comes out at the end. Calculate how much fits in.
? First turn bits into bytes: divide by 8.
? 100,000,000 / 8 = 12,500,000 bytes in one second. In 0.1 seconds, it is a tenth of that.
? **1250000** bytes. A window of 65535 bytes would fill only a twentieth of the pipe.
! echo $((100000000 / 8 / 10))
~ ans 12500000: That is one second. The answer needs only 0.1 seconds.
~ ans 10000000: Those are bits. Divide by 8.
## far > Long lines need large windows
Now measure what Lily complains about. The file has 3 million bytes. A line with 1000 Mbit/s could carry it in 0.03 seconds.
? The command stands in the task.
? `curl -s -o /dev/null -w '%{time_total}\n' http://www.example/chart.bin`
? It takes about 5 seconds: that is 64 KB for each round trip, not more.
! curl -s -o /dev/null -w '%{time_total}\n' http://www.example/chart.bin
## tune > Long lines need large windows
Read the note about the tuning. The third number is the largest buffer that Linux may use for one connection. Somebody has set it to 64 KB, "to make it faster". For near servers nobody noticed.
? `cat ~/tuning.txt`, and `sysctl net.ipv4.tcp_rmem` for the value of now.
? With `sudo sysctl -w NAME="three numbers"` you change it. The quotes are important, because of the spaces.
? `sudo sysctl -w net.ipv4.tcp_rmem="4096 131072 6291456"`
! cat ~/tuning.txt
! sudo sysctl -w net.ipv4.tcp_rmem="4096 131072 6291456"
~ cmd /^sysctl -w/: Only root may change the kernel. Put `sudo` in front.
~ cmd /^sudo sysctl (-w )?net\.ipv4\.tcp_rmem=4096/: Without quotes, the shell cuts it at the spaces. Put the three numbers into quotes.
## proof > Long lines need large windows
Measure again with the same command. The first round trips are still slow, because slow start begins with ten segments again. But after that, nobody stops it at 64 KB.
? The same command as before.
? `curl -s -o /dev/null -w '%{time_total}\n' http://www.example/chart.bin`
? Less than one second instead of five. In real life, also look into `/etc/sysctl.d/`, or the old value is back after the next start.
! curl -s -o /dev/null -w '%{time_total}\n' http://www.example/chart.bin
