# Display filters: ask the recording

## What you'll learn
- To write filters with protocols, fields and values
- To combine them, and to search in texts
- Why `!=` and `tcp.flags.syn` surprise people
- To build filters with the mouse, and to keep the good ones

## Two languages
| | Capture filter | Display filter |
|---|---|---|
| Used | Before the recording, in tcpdump and on the start page | In a recording, in the line above the packet list, and in `tshark -Y` |
| Example | `tcp port 80` | `tcp.port == 80` |
| Knows | Addresses, ports, single bytes | Every field of every protocol, hundreds of thousands in the real program |
| What does not fit | Is never recorded | Is only hidden |

Hidden packets are still there. Clear the line, and you see everything again. So you can play with display filters without any risk.

While you type, the line is **red** as long as the filter is not valid, and **green** when it is. Press Enter to apply it. The status line at the bottom says how many packets are displayed.

## Protocols, fields and values
The easiest filter is the name of a protocol in small letters: `dns`, `http`, `tls`, `arp`, `icmp`, `tcp`.

A **field** has the name of its protocol in front. With an operator and a value it becomes a question:

| Filter | Shows |
|---|---|
| `ip.addr == 10.20.4.44` | This address as sender **or** receiver |
| `ip.src == 10.20.4.44` | Only as sender. `ip.dst` is the receiver |
| `ip.addr == 10.20.4.0/24` | A network |
| `tcp.port == 443` | Port on either side. `tcp.srcport` and `tcp.dstport` for one side |
| `frame.len > 1000` | Large packets |
| `http.response.code >= 400` | Error answers |
| `dns.qry.name == "web01.harbourline.lab"` | Text stands in double quotes |
| `eth.src[0:3] == a4:83:e7` | Three bytes, beginning at place 0: the maker of the card |

| Operator | Word | Means |
|---|---|---|
| `==` | `eq` | equal |
| `!=` | `ne` | not equal |
| `>` `<` `>=` `<=` | `gt` `lt` `ge` `le` | larger, smaller |
| `contains` | | contains this text, with regard to capitals |
| `matches` | `~` | fits this **regular expression**, capitals do not matter |
| `in` | | one of several: `tcp.port in {80, 443, 8000..8100}` |

In a regular expression, `^` is the beginning and `$` the end. `dns.qry.name matches "example$"` finds names that end like this.

**Time** is a field, too: `frame.time >= "2026-12-01 09:05:00"`. And `frame contains "harbour"` searches in the whole packet.

## A field without a value
A field alone asks: **does this packet have it?**
- `http.time` shows all answers for which the viewer could measure the time.
- `icmp.resp_in` shows pings that were answered. The viewer adds this field when it finds the answer. `!icmp.resp_in` turns it round.
- `tcp.analysis.flags` shows everything that TCP finds strange.

That leads to a famous mistake: `tcp.flags.syn` shows **every** TCP packet, because every TCP header has this bit. Whether it is set, you must ask: `tcp.flags.syn == 1`.

## And, or, not
`&&` or `and`, `||` or `or`, `!` or `not`. Here `and` binds more strongly than `or`, other than in capture filters. With brackets nobody has to think about that.

### The trap with "is not"
You want everything except the server 10.20.4.20:

| Filter | Shows |
|---|---|
| `!(ip.addr == 10.20.4.20)` | Everything that does not have this address. **This is the safe form** |
| `ip.addr != 10.20.4.20` | Packets that have an IP address, and none of them is this one. ARP has no IP header, so it is **missing** |

In old versions, `!=` was even worse: a packet has two addresses, and one of them is always a different one. So nearly everything was shown, also the packets of the server. You will still find warnings about it on the internet. The form with `!( )` is right in every version.

## Let the viewer write the filter
You do not have to know the names of the fields.

- Click a field in the details. Its name stands in the status line.
- Right-click it. **Apply as Filter** takes name and value and applies them. **Prepare as Filter** only writes them into the line, so that you can change them.
- **...and Selected** adds the new condition to the filter that is already there. So you make the circle smaller, click by click.
- While you type, the line suggests names. After `http.` you see all fields of HTTP.
- **Conversation Filter**, in the menu of the packet list, shows both directions between two partners.
- **Analyze > Display Filter Expression** builds a filter from lists.

Good filters become **buttons**: type the filter, click the plus sign behind the line. The bookmark in front of the line holds a list of saved filters.

## A small collection
| Question | Filter |
|---|---|
| Who opens connections? | `tcp.flags.syn == 1 && tcp.flags.ack == 0` |
| What was refused? | `tcp.flags.reset == 1` |
| Which names do not exist? | `dns.flags.rcode == 3` |
| Which websites, also encrypted ones? | `http.request \|\| tls.handshake.type == 1` |
| Where are problems with the line? | `tcp.analysis.flags` |
| Which program was it? | `http.user_agent contains "curl"` |
| Everything of one conversation | `tcp.stream eq 12` |

## Walkthrough
1. `ip.addr == 10.20.4.44`, and the number behind Displayed
2. Filter `tls.handshake.type == 1`. Open Transport Layer Security, the record, the handshake, the extension server_name. Right-click Server Name
3. `dns && ip.addr == 10.20.4.45`
4. `!(ip.addr == 10.20.4.20) && !ip`
5. `tcp && !(tcp.port in {80, 443})`
6. `http.request.uri contains "berth"`
7. `dns.flags.response == 0 && dns.qry.name matches "example$"`
8. `tcp.flags.syn == 1 && tcp.flags.ack == 0`
9. `eth.src[0:3] == a4:83:e7`
10. `frame.time >= "2026-12-01 09:05:00" && frame.time < "2026-12-01 09:10:00"`
11. `icmp.type == 8 && !icmp.resp_in`
12. `http.time > 0.008`, then open the line
13. The filter of step 8, and the plus sign

## Further reading
- [Manual page: the filter language](https://www.wireshark.org/docs/man-pages/wireshark-filter.html)
- [Wireshark User's Guide: Building display filter expressions](https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html)
- [Display filter reference: all fields of all protocols](https://www.wireshark.org/docs/dfref/)
