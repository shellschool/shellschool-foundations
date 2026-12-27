# An echo
## echo > The messenger of the network
ping sends a small packet, and the other side sends it back. You have used it often. Now look inside: record one ping, and open the request.
? Open the Packet Viewer and double-click `eth0`. Then send the ping from the Terminal.
? `ping -c 1 www.example`. The column Protocol says ICMP.
? Click the line with "Echo (ping) request".
! ping -c 1 www.example
~ if frame.ARP && !frame.ICMP: That is ARP. The ping is one or two lines below, with the protocol ICMP.
~ if pinged(pc1, 198.51.100.10) && !pk.live: The ping has worked, but nobody recorded it. Double-click `eth0` in the Packet Viewer first, then ping again.
## type > The messenger of the network
Every ICMP message begins with a type. It is a number, and all systems in the world use the same ones. A request and its reply have different types.
? Open the line "Internet Control Message Protocol" with the small arrow.
? The first field is called Type.
? It says `Type: 8 (Echo (ping) request)`, so the answer is **8**.
~ ans 0: That is the reply. Take the packet that goes out from 10.20.4.21.
~ ans 1: 1 is the number of the protocol ICMP inside IP. Look one layer deeper, at Type.
## ttl > Ping, word by word
Each router takes away 1 from the TTL. The server started its answer with 64. If you know what is left, you know how many routers were on the way.
? Look for `ttl=` in the output of ping.
? 64 minus the TTL that you see.
? `ttl=60`, and 64 - 60 = **4**
! ping -c 1 www.example
~ ans 60: That is what is left. How much is missing from 64?
~ ans 5: The target itself takes nothing away. Only routers count.
# Follow the way
## expire > Follow the way
What happens when the TTL is used up? The router throws the packet away, and tells you. So it also tells you its own address. With a TTL of 1, that is the very first router.
? In ping on Linux, the option for the TTL is `-t`.
? `ping -c 1 -t 1 www.example`, and look at the line that begins with From.
? `From 10.20.4.1 ... Time to live exceeded`. The answer is **10.20.4.1**, your gateway.
! ping -c 1 -t 1 www.example
~ ans 198.51.100.10: The target never got this packet. Who stands behind From?
~ ans 203.0.113.1: That is the second router, with a TTL of 2.
## way > Follow the way
You could go on with TTL 2, 3 and 4. `traceroute` does it for you, three packets for each step. The option `-n` leaves out the names, and that is faster.
? `traceroute -n www.example`
? The number of the line is the TTL that was used.
? In line 3 stands **198.51.100.1**.
! traceroute -n www.example
~ ans 203.0.113.1: That is line 2, the router of your provider. One line further.
~ ans 198.51.100.10: That is the last line, the target. Take the line with the number 3.
## windows > Follow the way
On Windows the program has a shorter name, from the time when a file name could have only eight letters. It sends echo requests instead of UDP. The result is the same.
? Work in the window of `pc2`.
? The command is `tracert`.
? `tracert 198.51.100.10`, or with `-d`, without names.
! [pc2] tracert 198.51.100.10
~ cmd /^traceroute/: On Windows it is called `tracert`. Type it in the window of pc2.
# Messages about trouble
## silent > Silence, unreachable, refused
The monitoring sends a ping, gets no answer, and shouts "down". But silence proves nothing. Many servers ignore pings on purpose. Ask for the service that people need.
? First try the ping yourself. Then ask the web server for a page.
? `ping -c 1 web01`, and then `curl` with the address http://web01/
? `curl http://web01/` prints the page. The server is alive, and the alarm was false.
! ping -c 1 web01
! curl http://web01/
~ if typed(/^curl .*web01/) && !pingfail(pc1, web01): The web server answers. Now see for yourself that ping does not: `ping -c 1 web01`.
~ if pingfail(pc1, web01) && !typed(/^curl/): Silence. Now try the web page: `curl http://web01/`.
## nobody > Silence, unreachable, refused
Here you do get a message. The word **From** is the important part: it tells you which device has given up. Up to there, the way works.
? `ping -c 1 10.20.7.99`. It takes some seconds, because somebody asks with ARP three times.
? Look at the address after From.
? `From 10.20.0.2 ... Destination Host Unreachable`. **10.20.0.2** is the router r2.
! ping -c 1 10.20.7.99
~ ans 10.20.4.1: Your packet has already passed this router. Read the line with From.
~ ans 10.20.4.21: That would be your own computer, for an address in your own network. Read the line with From.
## port > Closed UDP ports
UDP cannot refuse a connection, because it has none. So the target uses ICMP to say that no program waits there. `nc` prints nothing. The Packet Viewer shows what has come back.
? Send it with `nc -vzu 10.20.7.1 9999`, while the capture is running.
? In the Packet Viewer, look for the line "Destination unreachable (Port unreachable)".
? Open Internet Control Message Protocol: Type 3, **Code 3**. The answer is **3**.
! nc -vzu 10.20.7.1 9999
~ ans 1: Code 1 is "host unreachable". Here the host answers itself.
~ ans 0: Look at the last ICMP message in the list. The field Code stands under Type.
# The pictures that never arrive
## big > The MTU: how large may a packet be?
Settings are small, pictures are large. So test with a large packet. Normally routers may cut it into pieces. You forbid that with `-M do`, and then you hear from the router where it does not fit.
? ping counts only the data. 1500 bytes minus 20 for IP and 8 for ICMP are 1472.
? The options are `-M do` and `-s 1472`.
? `ping -c 1 -M do -s 1472 scale1`: Frag needed and DF set.
! ping -c 1 -M do -s 1472 scale1
~ cmd /^ping .*-s ?1500/: That makes a packet of 1528 bytes. It does not even fit on your own cable. Take 1472.
~ if pinged(pc1, scale1) && !pingerr(pc1, scale1, frag): Small packets arrive. Now a large one: `-M do -s 1472`.
## mtu > The MTU: how large may a packet be?
The router is so kind and tells you the size that would fit. `tracepath` finds it out by itself, and also shows where on the way the narrow place is.
? Read the message of the last ping to the end.
? In brackets it says mtu =
? `mtu = 1400`, so the answer is **1400**. `tracepath -n scale1` says the same.
! tracepath -n scale1
~ ans 1500: That is the normal size of Ethernet, and it did not fit. What does the router say in brackets?
~ ans 1372: That is the data without the headers. The whole packet is 28 bytes larger.
## fits > The MTU: how large may a packet be?
Trust, but check. A packet of exactly 1400 bytes has to arrive. One more byte, and it does not.
? The headers need 28 bytes again.
? 1400 - 28 = 1372
? `ping -c 1 -M do -s 1372 scale1`
! ping -c 1 -M do -s 1372 scale1
~ cmd /^ping .*-s ?1400/: `-s` counts only the data. With 28 bytes of headers, this packet has 1428 bytes.
## fix > The black hole
The narrow place is the interface of r2 to the yard. A normal Ethernet cable takes 1500 bytes, so there is no reason for 1400. Set it right where it is wrong.
? On r2: `enable`, `show interfaces Gi0/1`. Look at the line with MTU.
? `configure terminal`, `interface Gi0/1`, and then the command `mtu`.
? `mtu 1500`
! [r2] enable
! [r2] configure terminal
! [r2] interface Gi0/1
! [r2] mtu 1500
~ if mtu(r2, eth0, 1400): You have changed the wrong interface. The yard is behind Gi0/1.
## proof > The black hole
A repair is finished when you have seen it work. Send the same packet that failed before. Then you can close both tickets, and suggest that the monitoring checks the web page and not the ping.
? The same command as before the repair.
? `-M do` and `-s 1472` again.
? `ping -c 1 -M do -s 1472 scale1`
! ping -c 1 -M do -s 1472 scale1
~ cmd /^ping (-c \d+ )?scale1$/: A small ping has always worked. Send the large one, with `-M do -s 1472`.
