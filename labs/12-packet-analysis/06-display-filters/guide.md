# Simple questions
## addr > Protocols, fields and values
The filter line sits above the packet list. It hides what does not fit, and the status line counts what is left. Nothing is deleted.
? The field for "address, no matter if sender or receiver" is `ip.addr`.
? `ip.addr == 10.20.4.44`, then Enter.
? The status line says: Displayed: 269. So **269**
~ ans 1423: That is the number of all packets. Look at the number behind Displayed.
~ ans 134: That is `ip.src`, what Lily has sent. The task asks for both directions.
~ if pk.filter ~ /^host/: That is the language of tcpdump. Here it is `ip.addr == 10.20.4.44`.
## click > Let the viewer write the filter
You do not know the name of the field? No problem. If you see it in the details, the viewer writes the filter for you, with the right name and the right value.
? The filter `tls.handshake.type == 1` shows all Client Hello packets. Choose one with SNI=www.quayweather.example.
? In the details, open Transport Layer Security, then the line below it, then Handshake Protocol, then Extension: server_name, and so on, down to **Server Name**.
? Right-click this line, Apply as Filter, Selected.
~ if field.tls.handshake.extensions_server_name && !pk.filter ~ /server_name/: That is the right field. Now right-click it: Apply as Filter, Selected.
~ if layer.tls && !field.tls.handshake.extensions_server_name: Go on opening: Handshake Protocol, then Extension: server_name. The menu View > Expand All opens everything at once.
## both > And, or, not
Two conditions at the same time make the circle smaller. Protocol names and fields can be mixed freely.
? Combine them with `&&` or `and`.
? `dns && ip.addr == 10.20.4.45`
? **10**, five questions and five answers.
~ ans 5: These are the questions. With `ip.addr` you get the answers, too.
~ ans 80: That is the DNS of everybody. Add Tyler's address.
~ ans 219: That is all traffic of Tyler. Add `dns &&` in front.
## not > And, or, not
This difference has cost many people a lot of time. "The address is not X" and "it is not so that the address is X" sound the same, but a packet without any IP address answers them differently.
? Type both filters, one after the other, and compare the numbers: 1108 and 1138.
? Which packets have no IP header? `!(ip.addr == 10.20.4.20) && !ip` shows them.
? **ARP** has an Ethernet header, but no IP header.
~ ans dns: DNS travels in IP packets, so both filters treat it in the same way.
~ ans icmp: ICMP travels in IP packets, too. Look at `!ip`.
# Sets and texts
## set > Protocols, fields and values
Everything outside of the usual ports is worth a look. With `in` you name several values at once, instead of a long chain of or.
? First what you do not want: `tcp.port in {80, 443}`. Then turn it round, and keep only TCP.
? `tcp && !(tcp.port in {80, 443})`
? **66** packets: SSH, the printer, and attempts at 8080 and 8443.
~ ans 1198: These are the packets with 80 or 443. You want the others.
~ ans 225: That is everything outside of the web, also UDP and ARP. Add `tcp &&`.
## contains > Protocols, fields and values
Texts can be searched, too. `contains` is satisfied with a part of the text.
? The field for the address of the page is `http.request.uri`.
? `http.request.uri contains "berth"`
? **5** requests
~ ans 0: `contains` cares about capital letters. Write berth in small letters.
~ ans 3: Look again: /berths, /berths/12 and /berths/7, some of them more than once.
## matches > Protocols, fields and values
With a regular expression you describe a pattern: how a name begins, how it ends, what may stand in between.
? The end of a text is `$`: `dns.qry.name matches "example$"`
? Only questions: add `dns.flags.response == 0`.
? `dns.flags.response == 0 && dns.qry.name matches "example$"` shows **20**
~ ans 40: These are questions and answers. Add `dns.flags.response == 0`.
## flags > A field without a value
Type `tcp.flags.syn` once without a value, and look at the number. Then with it. You will not forget this again.
? A bit is compared with 1 or 0.
? `tcp.flags.syn == 1 && tcp.flags.ack == 0`
? **66** connections were tried.
~ ans 1264: That is every TCP packet, because the field is always there. Compare it: `tcp.flags.syn == 1`.
~ ans 127: These are SYN and SYN with ACK together. Add `tcp.flags.ack == 0`.
# Special questions
## maker > Protocols, fields and values
The first three bytes of a MAC address belong to the maker of the card. With square brackets you cut them out of the field.
? `[0:3]` means: begin at place 0, take 3 bytes.
? `eth.src[0:3] == a4:83:e7`
? All of them come from **10.20.4.44**, Lily.
~ ans 10.20.4.20: Look at the column Source, not at the receiver.
~ if pk.filter ~ /eth\.addr\[/: eth.addr is both sides. Take `eth.src` for the sender.
## window > Protocols, fields and values
Somebody says "it was shortly after nine". With a filter for the time you see only these minutes, but keep the whole recording.
? The field is `frame.time`. The value is a text with date and time.
? `frame.time >= "2026-12-01 09:05:00" && frame.time < "2026-12-01 09:10:00"`
? **253** packets
~ if pk.filter ~ /frame\.time *>=? *"?09:/: The date belongs to it: `"2026-12-01 09:05:00"`
~ ans 252: Take `>=` for the beginning.
## silent > A field without a value
The viewer connects question and answer. A question without the note "reply in" was never answered. With this trick you find lost packets among thousands.
? Questions have `icmp.type == 8`. The unanswered ones do not have the field `icmp.resp_in`.
? `icmp.type == 8 && !icmp.resp_in`
? It is **10.20.4.45**, Tyler, with the third ping to 203.0.113.77.
~ ans 203.0.113.77: That is who should have answered. Who asked?
~ ans 10.20.4.70: The pings of the camera were all answered. Use `icmp.type == 8 && !icmp.resp_in`.
## slow > A field without a value
"The intranet is slow" is a feeling. `http.time` is a number. The viewer measures from the request to the answer, for every page.
? `http.time > 0.008`. The field counts in seconds, so 8 milliseconds are 0.008.
? Choose the line that is left, open Hypertext Transfer Protocol, and look for Request URI at the end.
? It is **/tides**
~ ans /rota: That one needed 7.6 milliseconds. Use the filter `http.time > 0.008`.
~ if pk.filter ~ /http\.time *> *8/: That would be more than eight seconds. The field counts in seconds: 0.008.
## button > Let the viewer write the filter
This filter answers the question who wanted to talk to whom. You will use it in every one of the next labs, and in daily work, too.
? Type `tcp.flags.syn == 1 && tcp.flags.ack == 0` into the line.
? Click the plus sign behind it, and give the button a short name, for example `New`.
~ if pk.button && !pk.button ~ /syn/: You have a button now, but with another filter. Make one with `tcp.flags.syn == 1 && tcp.flags.ack == 0`.
