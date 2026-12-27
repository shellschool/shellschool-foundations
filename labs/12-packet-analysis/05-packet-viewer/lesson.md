# The Packet Viewer, a full tour

## What you'll learn
- What the parts of the window are for, and how they belong together
- Times: with a date, since the beginning, since the packet before
- Your own columns and colours
- To find, mark and comment packets, and to save your notes
- Profiles, so that you set up everything only once

The Packet Viewer of this lab works like **Wireshark**, the free program that most people use for this work. Menus, columns, filters and shortcuts are the same. Whoever learns it here will find everything there. The real program knows more than 3000 protocols, this one a few dozen.

## The window from top to bottom
| Part | What it is for |
|---|---|
| Menu and tool bar | Everything can be reached from here. The most important buttons: open, save, find, go to a packet, colours |
| Filter line | Shows only the packets that fit. The next lab is about it |
| **Packet list** | One line per packet, with a short summary |
| **Packet details** | The chosen packet, layer by layer: frame, Ethernet, IP, TCP, and the content. Click the arrows to open a layer |
| **Packet bytes** | The same packet as it was on the cable, in hexadecimal and as text |
| Status line | On the left a coloured dot and the name of the field that you clicked. In the middle the numbers of packets. On the right the profile |

The three big parts show the same thing at three depths. Click a line in the list, and the details follow. Click a field in the details, and its bytes light up. This is the best way to learn a protocol: open a packet, and click one field after the other.

Fields in **square brackets** are not in the packet. The viewer has worked them out, for example `[Time since request: 0.004 seconds]`, or `(reply in 19)` behind a ping.

The name of a field in round brackets at the bottom left, for example `dns.qry.name`, is the word that you need for filters, columns and colours.

## Time in three ways
The column **Time** counts seconds from the first packet. That is good for a quick look, but it does not help when somebody says "it happened at ten past nine". Change it with **View > Time Display Format**:

| Format | Good for |
|---|---|
| Date and Time of Day | Comparing with logs and with what people say |
| UTC Date and Time of Day | The same, without questions about time zones. Use it in reports |
| Seconds Since First Captured Packet | A short recording |
| Seconds Since Previous Captured Packet | Pauses. Where does somebody wait? |
| Seconds Since Previous Displayed Packet | Pauses in what the filter shows |

A recording stores the time in UTC. The viewer converts it to the time zone of your computer. In this lab both are the same.

With **Edit > Set/Unset Time Reference** (Ctrl+T), a packet becomes the new zero. It gets `*REF*` in the time column, and everything after it counts from there.

## Columns
A click on a title sorts, a second click turns the order round. A click on **No.** brings back the normal order. If you sort by **Length**, the largest packets are at the end. If you sort by the time since the previous packet, the longest pauses are.

The seven columns at the start are only a beginning. Every field can become a column:
1. Choose a packet that has the field, and find it in the details.
2. Right-click it, and choose **Apply as Column** (Ctrl+Shift+I).

Good candidates are `http.host`, `http.request.uri`, `dns.qry.name`, `tls.handshake.extensions_server_name` and `tcp.stream`. A right-click on a title hides or removes a column. **Edit > Preferences > Columns** shows all of them in a list.

## Colours
The colours come from rules, **View > Coloring Rules**. A rule is a display filter with two colours, for the text and for the background. The viewer reads the rules from top to bottom. **The first one that fits wins.** That is why the rule "Bad TCP" stands above the rule for all other TCP packets.

Add your own rules at the top, for what you are looking for. The button with the coloured stripes switches all colours off and on.

| Colour here | Means |
|---|---|
| Black with red text | TCP noticed a problem |
| Dark red | A connection was cut off (RST) |
| Grey | Beginning or end of a TCP connection |
| Green | HTTP |
| Light blue | UDP |
| Pink | Ping and other ICMP messages |
| Yellow | ARP |

Colours are hints. A black line is not an attack, and an attack does not have to be black.

## Find, mark, comment
**Edit > Find Packet** (Ctrl+F) opens a line for searching. On the left you choose where to search, on the right how:
- **Display filter** finds the next packet that fits a filter.
- **Hex value** finds bytes, for example `50 4b 03 04`, the first bytes of a ZIP file.
- **String** and **Regular Expression** find text, in the packet list, in the details or in the bytes.

The difference to a filter: a search jumps to the next packet, but leaves all others visible. So you see what happened before and after.

**Mark** packets with Ctrl+M. They turn black. **File > Export Specified Packets** can write only the marked ones to a new file. The marks themselves are gone when you close the file.

A **comment** (Ctrl+Alt+C) stays with the packet, if you save in the format **pcapng**. Comments are the best way to hand over a recording: your colleague opens the file, clicks the coloured dot at the bottom left, and sees a list of them. The older format pcap cannot store them.

**Ctrl+D** ignores a packet: it is treated as if it were not there. The file does not change.

## Names in place of numbers
**View > Name Resolution** has three switches:
- **Physical addresses**: the first half of a MAC address belongs to a maker of network cards. `3c:52:82:18:22:29` becomes `HewlettPacka_18:22:29`.
- **Network addresses**: IP addresses become names. The viewer takes them from the DNS answers in the recording.
- **Transport addresses**: 80 becomes http.

Only the display changes, not the recording. The real program can also ask a name server for every address. Be careful with that in an investigation: whoever owns the name server sees what you are looking at.

## Profiles
Columns, colours, filter buttons and the format of the time belong to a **profile**. Its name stands at the bottom right. Click it to change to another one or to create a new one. A new profile starts as a copy, and what you change in it does not touch the others.

Most people have a few: one for web questions, one for slow networks, one for security. Then the right columns are there with one click.

A **filter button** is a filter that you need every day. Type the filter, click the plus sign behind the line, and give it a short name. From then on it stands beside the filter line.

## Walkthrough
1. File > Open, `/srv/captures/office.pcap`
2. Click a line with DNS, open Domain Name System, then Queries, and click the name
3. View > Time Display Format > Date and Time of Day. Ctrl+G goes to a packet number
4. The format Seconds Since Previous Captured Packet, then click the title Time twice
5. Click the title No. to go back. Filter `http.request`, open Hypertext Transfer Protocol and the line that begins with GET, right-click Request URI, Apply as Column
6. The answer with the code 404 stands two or three lines after its request
7. View > Coloring Rules, the plus sign, type a name and the filter, OK
8. Look at the lines with your colour in the first 20 seconds
9. Ctrl+F, Packet bytes, String, `harbour-master`
10. Ctrl+M, then Ctrl+Alt+C
11. File > Save As, type pcapng
12. View > Name Resolution > Resolve Network Addresses
13. Click Profile at the bottom right, New, `Web`. Type `http.request`, then the plus sign

## Further reading
- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/)
- [Working with captured packets, chapter 6 of the guide](https://www.wireshark.org/docs/wsug_html_chunked/ChapterWork.html)
- [Packet colorization](https://www.wireshark.org/docs/wsug_html_chunked/ChCustColorizationSection.html)
- [Configuration profiles](https://www.wireshark.org/docs/wsug_html_chunked/ChCustConfigProfilesSection.html)
