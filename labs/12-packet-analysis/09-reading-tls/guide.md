# Names and versions
## hello > The handshake in a recording
The first message of a TLS connection must be readable, because both sides do not have a common key yet. Count these messages, and you know the number of connections.
? Type the filter `tls.handshake.type == 1`.
? The status line counts them.
? There are **23**
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.type == 1'
~ ans 22: Is there another condition in your filter line?
~ if pk.filter == tls: That shows everything of TLS. Only the first messages: `tls.handshake.type == 1`.
## sni > What stays visible
You cannot see which articles Paige has read. But the name of the newspaper stands in plain text in the first message. For many questions that is enough, and for privacy it matters.
? Add her address: `tls.handshake.type == 1 && ip.src == 10.20.4.42`
? Compare the names behind SNI.
? **news.harbourtimes.example** appears twice.
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.type == 1 && ip.src == 10.20.4.42' -T fields -e tls.handshake.extensions_server_name
~ ans booking.pilotage.example: That is Martin, 10.20.4.43. Look at 10.20.4.42.
~ ans tiles.seamaps.example: She was there once. Which name appears two times?
## old > The handshake in a recording
TLS 1.0 is from 1999. It has known weaknesses, and browsers have refused it for years. Old devices in a corner do not know that. Nobody updates them, and nobody looks.
? The server decides about the version, so look at the Server Hello: type 2.
? `tls.handshake.type == 2 && tls.handshake.version == 0x0301`
? The answer goes to **10.20.4.60**, the printer.
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.type == 2 && tls.handshake.version == 0x0301'
~ ans 10.20.4.20: That is web01, the server, which still accepts it. Who is the client?
~ if pk.filter ~ /tls\.record\.version/: The outer version is no help, nearly everybody writes 1.0 there in the first message. Use `tls.handshake.version` in the Server Hello.
## modern > The handshake in a recording
TLS 1.3 disguises itself as 1.2, so that old boxes on the way let it pass. Whoever looks only at the field Version gets a wrong answer.
? Two conditions: a Server Hello, and the extension with 0x0304.
? `tls.handshake.type == 2 && tls.handshake.extensions.supported_version == 0x0304`
? **13** connections
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.type == 2 && tls.handshake.extensions.supported_version == 0x0304'
~ ans 35: These are Client Hellos, too. They only say what they could do. Add `tls.handshake.type == 2`.
~ ans 22: These have version 1.2 in the old field. The truth stands in the extension.
# Certificates
## issuer > Certificates
Up to TLS 1.2, the server shows its passport to everybody on the way. In it you find for whom it is, who has signed it, and until when it is valid.
? `tls.handshake.certificate && ip.src == 198.51.100.40`, and open Transport Layer Security down to Certificates.
? Open the first certificate, then issuer. The common name stands behind id-at-commonName.
? **Harbour Trust CA 3**
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.certificate && ip.src == 198.51.100.40' -O tls | grep -i issuer
~ ans Harbour Trust Services: That is the organisation. The common name (commonName) stands beside it.
~ ans booking.pilotage.example: That is the subject, for whom it was made. Look at the issuer.
## until > Certificates
Expired certificates are one of the most common reasons for "the website does not work". In a recording you can check this without visiting the page.
? In the same certificate, open the line **validity**.
? notBefore is the first day, notAfter the last.
? It ends on **2027-04-01**
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.certificate && ip.src == 198.51.100.40' -O tls | grep -i -A2 validity
~ ans 2026-10-01: That is the first day. Look at notAfter.
~ ans 2034-01-10: That is the second certificate, the one of the authority. Open the first one.
## self > Certificates
A passport that somebody has signed himself. On a test server at home nobody cares. On a machine in the internet that our computers visit every few minutes, it is strange.
? Search in the texts of all certificates: `x509sat.uTF8String == "localhost"`
? The certificate comes from the server, so look at the column Source.
? **203.0.113.199**
! tshark -r /srv/captures/friday.pcap -Y 'x509sat.uTF8String == "localhost"'
~ ans 10.20.4.45: That is the client. The certificate comes from the other side.
~ ans 10.20.4.20: web01 has a certificate of the authority. Look for the name localhost.
# The fingerprint
## nosni > What stays visible
A browser knows the name, because you typed it. A program that goes straight to an address without a name does not behave like a browser. Combined with the odd certificate, this is worth a closer look.
? Client Hellos without the field: `tls.handshake.type == 1 && !tls.handshake.extensions_server_name`
? Look at the column Source in the lines to 203.0.113.199.
? 10.20.4.45 is Tyler, and **10.20.4.46** is Owen.
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.type == 1 && !tls.handshake.extensions_server_name'
~ ans 10.20.4.45: That is Tyler, the one who was named. Which is the other?
~ ans 10.20.4.60: The old printer sends no name either, but it talks to web01.
## ja4 > JA3 and JA4
You cannot read what this program says. But you can describe how it says hello, and this description is the same on every computer.
? Choose a Client Hello to 203.0.113.199, and open Transport Layer Security down to the Handshake Protocol.
? The last lines are in square brackets, because the viewer has calculated them. One begins with JA4.
? **t13i130800_f57a46bbacb6_97f8aa674fd9**
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.type == 1 && ip.dst == 203.0.113.199' -T fields -e tls.handshake.ja4
~ ans t13d1514h2_8daaf6152771_bc9a4605e104: That is the browser of the office. Choose a Client Hello to 203.0.113.199.
~ ans d9bd947817af5d87616eb4ccab985e5a: That is the older JA3. The line above it begins with JA4.
## hunt > JA3 and JA4
Tomorrow the server may have another address. The program will still say hello in the same way. So you search for the fingerprint, not for the address.
? Right-click the JA4 line, Apply as Filter, Selected.
? Or type `tls.handshake.ja4 == "t13i130800_f57a46bbacb6_97f8aa674fd9"`.
? **7** connections, from two computers, in a rhythm of five minutes. The later labs come back to this.
! tshark -r /srv/captures/friday.pcap -Y 'tls.handshake.ja4 == "t13i130800_f57a46bbacb6_97f8aa674fd9"'
~ ans 4: These are Tyler's. Search the whole recording, without an address.
# Your own connection
## keys > The key log
curl has written down the keys of one connection for you. The viewer finds the right one by the random number in the Client Hello, and opens the packets.
? Edit > Preferences, then Protocols: TLS on the left.
? The button below the field already offers the file `/home/learner/keys.log`. Click it, then OK.
? In the list, some lines have HTTP in the column Protocol now.
~ if pk.keylog && !pk.decrypted: No connection could be opened. Is it the file `/home/learner/keys.log`?
~ if typed(/keylog/) && !pk.keylog: That was the command line, and it comes later. Now the viewer: Edit > Preferences.
## read > The key log
Now you see what TLS had protected. The key in this request would be a present for an attacker. Over HTTP, everybody on the way would have had it.
? Filter `http`, and choose the line with GET.
? Open Hypertext Transfer Protocol, or right-click, Follow, TLS Stream.
? `X-Api-Key:` **hl-4471-blue-buoy**
! tshark -r /srv/captures/friday.pcap -o tls.keylog_file:keys.log -Y http -O http
~ ans curl/8.5.0: That is the name of the program, User-Agent. Look one line below Accept.
~ if pk.filter == http && !pk.decrypted: Without the key log there is no HTTP here. First Edit > Preferences, Protocols: TLS.
## shell > The key log
The same preference exists on the command line. With it you can filter, follow and export decrypted content in scripts.
? `-o` sets a preference: name, colon, value. `-T fields -e` prints a field.
? `tshark -r /srv/captures/friday.pcap -o tls.keylog_file:keys.log -Y http.request -T fields -e http.request.full_uri`
! tshark -r /srv/captures/friday.pcap -o tls.keylog_file:keys.log -Y http.request -T fields -e http.request.full_uri
~ cmd /tshark (?!.*keylog).*http/: Without the keys it finds nothing. Add `-o tls.keylog_file:keys.log`.
~ cmd /keylog_file=/: Between name and value stands a colon, not an equals sign.
