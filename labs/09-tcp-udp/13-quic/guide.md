# Far away
## two > Counting round trips
Bandwidth can be bought, distance cannot. First measure how it is today, over TCP. Without numbers, you could not tell Paige later if anything is better.
? The lesson has the whole command, with `-w` and the names of the times.
? `curl -s -o /dev/null -w '%{time_connect} %{time_appconnect}\n' https://booking.harbourline.lab/`
? The second number is 0.2 seconds. That is **2** round trips: one for TCP, one for TLS.
! curl -s -o /dev/null -w '%{time_connect} %{time_appconnect}\n' https://booking.harbourline.lab/
~ ans 1: That is `time_connect`. The connection is there, but not yet encrypted. Look at the second number.
~ ans 3: After three, the page has arrived. When could curl **send** its request?
## only > What it means for the firewall
Normally curl and browsers go back to TCP silently when QUIC does not work. For a test you do not want that.
? `curl --http3-only https://booking.harbourline.lab/`
? Wait 12 seconds. No answer at all came back.
? The message ends with **Connection timed out**
! curl --http3-only https://booking.harbourline.lab/
~ ans Connection refused: Refused would mean that somebody answers "no". Here nobody says anything. Read the end of the line.
~ cmd /--http3 /: This one falls back to TCP. For the test, take `--http3-only`.
# The other half of port 443
## waits > What it means for the firewall
Silence can mean two things: the packets get lost, or somebody throws them away. First check that a program is there to answer.
? In the window web01, `ss` with the options for UDP, listening, numbers and programs.
? `sudo ss -ulnp`. The password is `shellschool`.
? In the column Process stands **nginx**
! [web01] sudo ss -ulnp
~ cmd /^ss -ulnp/: The socket is there, but the name of the program is only shown to root. Put `sudo` in front.
## open > What it means for the firewall
Port 443 for TCP and port 443 for UDP are two different doors. Somebody has opened only one.
? `sudo ufw status` in the window web01 shows the rules.
? A rule for UDP is written like the one for TCP, with the other word behind the slash.
? `sudo ufw allow 443/udp`
! [web01] sudo ufw status
! [web01] sudo ufw allow 443/udp
~ cmd /^ufw/: Only root may change the firewall. Put `sudo` in front.
~ cmd /ufw disable/: That would open everything. Switch it on again with `sudo ufw enable`, and add one rule only.
## one > What QUIC does differently
The same measurement as at the beginning, over the new door.
? Take the command from the first task, and add `--http3-only`.
? `curl -s -o /dev/null --http3-only -w '%{time_connect} %{time_appconnect}\n' https://booking.harbourline.lab/`
? Both times are 0.1 seconds: **1** round trip for everything.
! curl -s -o /dev/null --http3-only -w '%{time_connect} %{time_appconnect}\n' https://booking.harbourline.lab/
~ ans 2: Was it really over QUIC? Add `--http3-only`, and look at the second number.
# What the others see
## size > Reading the packets
Now look at it from outside, as the owner of a network on the way would.
? Open the Packet Viewer, start a capture on `eth0`, and load the page with `--http3-only` again.
? Click the first packet with `QUIC` in the column Protocol, and open the part `User Datagram Protocol`.
? The line `UDP payload` says **1200** bytes.
~ ans 1208: That is the length in the UDP header, with the 8 bytes of the header itself. How much is inside?
~ ans 1242: That is the whole frame, with the headers of Ethernet, IP and UDP. How much is inside of UDP?
## name > Reading the packets
Everything is encrypted, people say. Nearly everything. The first packet is a letter whose key is glued to the envelope.
? Look at the column Info of the first QUIC packet, at the end.
? Or open `QUIC IETF`, `CRYPTO`, and the Client Hello. There is a line `Server Name`.
? It is **booking.harbourline.lab**
~ ans web01: That is what we call the machine. Which name stands in the packet?
## hidden > Reading the packets
A moment later, the readable part is over. After the greeting, only the two ends know what is said.
? Look at the packets with short headers, after the handshake.
? The Info column begins with the same two words in all of them.
? **Protected Payload**
~ ans Handshake: Those carry the certificate. Look at the ones that come after them.
# The cafe
## walk > A connection without a fixed address
Owen worked in a cafe near the harbour. In the middle of his work, the line there failed. The page went on, and he had not even noticed. The recording from web01 shows why.
? Open `walk.pcap` in the Packet Viewer. It lies in your home folder.
? Filter: `quic`. Watch the column Source. In the middle, the address of the phone changes.
? Afterwards the phone arrives from **198.51.100.140**
~ ans 203.0.113.130: That was his address before the line failed. Scroll further down.
~ ans 192.0.2.20: That is web01, the server.
## cid > A connection without a fixed address
For the server it is a complete stranger: a new address, a new port. But the stranger knows a number.
? Click a packet that comes **from** the phone, once before the change and once after it.
? Open `QUIC IETF`. The line `Destination Connection ID` is the same in both.
? **93aa03cbaf968327**
~ ans 21bf2c5fdf4f6dee: That is the ID in the other direction, from the server to the phone. Take a packet that the phone has sent.
~ ans 331370d5506cc7ca: The phone made this one up for its very first packet. The server then gave it another one, for the rest.
## shell > A connection without a fixed address
Not everything survived. In the same minute, his SSH window froze.
? Filter: `tcp`. Go to the end of the list.
? The server has something to say to Owen, and nobody confirms it. So it sends it again.
? In square brackets in the Info column: TCP **Retransmission**
~ ans SSH: That is what is inside. What does the viewer write in square brackets, at the beginning of the Info column?
# At the customer's
## back > What it means for the firewall
Mary does not know what a firewall is, and she does not have to. The page must open for her as well.
? Work in the window mary1. This time with `--http3`, without `only`.
? `curl -s -o /dev/null --http3 -w '%{http_version}\n' https://booking.harbourline.lab/`
? It prints **2**: HTTP/2, over TCP. The page came, only a little later.
! [mary1] curl -s -o /dev/null --http3 -w '%{http_version}\n' https://booking.harbourline.lab/
~ ans 3: At the customer, UDP 443 is blocked. Run the command in the window mary1, not in your own.
~ ans 1.1: Let curl tell you, with `-w '%{http_version}\n'`.
