# Capture filters: record only what you need

## What you'll learn
- The words of the filter language: host, net, port, src, dst
- To combine them, and why brackets and quotes are so important
- To find attempts, refusals and unanswered pings by the flags
- To look at single bytes
- When it is better not to filter

## Why filter before recording
A line with 1 Gbit/s can fill a disk with 7 gigabytes per minute. Nobody can store or read that. A **capture filter** decides in the kernel of the system which packets are kept. All others cost almost no time. The technique is called **BPF** (Berkeley Packet Filter), and tcpdump, the Packet Viewer, tshark and many security systems use the same language.

But remember: **what the filter leaves out is gone for ever.** If you record only port 80, and the fault is in DNS, you will never see it. As a rule, filter by the computer that you are interested in, not by the protocol that you suspect.

This language is not the one of the filter line in the Packet Viewer. `tcp.port == 80` is a display filter, `tcp port 80` a capture filter. The next lab but two is about display filters.

## Words of the filter
| Filter | Fits |
|---|---|
| `host 10.20.4.45` | Everything from or to this address |
| `net 10.20.4.0/24` | Everything from or to this network |
| `port 53` | TCP or UDP, on either side |
| `portrange 8000-8100` | Several ports |
| `src host ...`, `dst port ...` | Only one direction: source or destination |
| `tcp`, `udp`, `icmp`, `arp`, `ip6` | A protocol |
| `ether host 00:26:b9:4d:8f:14` | A MAC address |
| `broadcast`, `multicast` | Frames for everybody, or for a group |
| `less 100`, `greater 1000` | At most, or at least, so many bytes |
| `vlan 20` | Frames with this VLAN tag |

They can be put together: `tcp dst port 443`, `src net 192.0.2.0/24`. A word that is repeated can be left out: `port 80 or 443` is the same as `port 80 or port 443`.

A host is an address or a name that your computer can resolve. To see how much a filter finds in a file, count first:

```
tcpdump -n -r office.pcap --count 'host 10.20.4.45'
```

## And, or, not
| Word | Sign | Example |
|---|---|---|
| `and` | `&&` | `host 10.20.4.45 and port 443` |
| `or` | `\|\|` | `port 80 or port 443` |
| `not` | `!` | `not port 22` |

Two traps cost people a lot of time.

**The rank.** In this language, `and` and `or` are equal, and are read **from left to right**. So

```
host 10.20.4.41 and port 80 or port 443
```

means: (port 80 of this host) or (port 443 of **everybody**). Use brackets as soon as both words appear:

```
'host 10.20.4.41 and (port 80 or port 443)'
```

**The quotes.** Brackets, `&`, `|`, `!`, `<` and `>` mean something to the shell. Without quotes you get a strange error, or a file with an odd name. Put every filter into **single quotes**. Then the shell leaves it alone.

"Neither 80 nor 443" is `not port 80 and not port 443`, or shorter `not (port 80 or port 443)`. With `not port 80 or not port 443`, everything fits, because every packet is not one of the two.

### The filter for work over SSH
If you are connected to a server over SSH, every line that tcpdump prints is sent to you, and makes new packets, which are printed again. Leave yourself out: `not port 22`. Better is `not host` with your own address, because an attacker may use SSH, too.

## Flags and types
Sometimes neither address nor port helps, but the kind of packet does. For that you look at one byte of the header. `tcp[tcpflags]` is the byte with the flags.

| Filter | Finds |
|---|---|
| `tcp[tcpflags] & tcp-syn != 0` | Everything with SYN, also the answers |
| `tcp[tcpflags] & (tcp-syn\|tcp-ack) == tcp-syn` | Only the first packet of a connection: SYN, but not ACK |
| `tcp[tcpflags] & tcp-rst != 0` | Refused or cut off |
| `icmp[icmptype] == icmp-echo` | Ping, the question |
| `icmp[icmptype] == icmp-echoreply` | Ping, the answer |
| `icmp[icmptype] == icmp-unreach` | "Cannot be delivered" |

Read `&` as "look only at". The second line says: look only at the bits SYN and ACK, and of these, exactly SYN must be set. This filter is one of the most useful of all. On a server with millions of packets per hour, it gives you a list of who wanted to talk to whom.

## Single bytes
`tcp[20:4]` means: from place 20 of the TCP part, four bytes. A TCP header without options has 20 bytes, so that is where the content begins. Compare it with a number in hexadecimal:

| Text | Bytes | Filter |
|---|---|---|
| `GET ` | 47 45 54 20 | `tcp[20:4] = 0x47455420` |
| `POST` | 50 4f 53 54 | `tcp[20:4] = 0x504f5354` |
| `SSH-` | 53 53 48 2d | `tcp[20:4] = 0x5353482d` |

The last one finds SSH on any port, also where somebody wants to hide it. If the header has options, the content begins later. The complete form works out the length of the header from byte 12:

```
tcp[((tcp[12:1] & 0xf0) >> 2):4] = 0x47455420
```

You do not have to learn that by heart. Many people keep a list of such lines.

In the same way `ip[8] < 10` finds packets with a small TTL, which can be a traceroute.

## When it goes wrong
| Message | Reason |
|---|---|
| `can't parse filter expression: syntax error` | A word is missing or wrong, a bracket is open, or it is a display filter |
| `unknown host 'web1'` | The name cannot be resolved. Take the address |
| `non-network bits set in "10.20.4.5/24"` | A network must end with zeros: `10.20.4.0/24` |
| Nothing at all is recorded | The filter is valid, but does not fit. Try again without it: is it the right interface? |

With tagged frames of a **VLAN**, `port 80` finds nothing, because everything is moved by four bytes. Then write `vlan and port 80`.

Test every filter for a few packets before you leave it alone for the night.

## Walkthrough
1. `tcpdump -n -r /srv/captures/office.pcap --count 'host 10.20.4.45'`
2. The same with `src host`
3. `'port 53'`
4. `'net 192.0.2.0/24 and not port 443'`, without `--count`
5. `'not port 80 and not port 443'`
6. `'host 10.20.4.41 and (port 80 or port 443)'`, with brackets
7. Two filters with `icmp[icmptype]`, then subtract
8. `'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn'`
9. `'tcp[tcpflags] & tcp-rst != 0'`: the closed port is the one that sends the RST
10. `'tcp[20:4] = 0x504f5354'`
11. `sudo tcpdump -n -i eth0 -c 5 'src host web01 and tcp src port 80'`
12. `tcpdump -r /srv/captures/office.pcap 'port 80 and'`
13. Packet Viewer: the line "using this filter" above the interfaces, then double-click eth0

## Further reading
- [pcap-filter(7), the complete language](https://www.tcpdump.org/manpages/pcap-filter.7.html)
- [Wireshark Wiki: Capture filters, with many examples](https://wiki.wireshark.org/CaptureFilters)
- [McCanne and Jacobson, The BSD Packet Filter, 1993](https://www.tcpdump.org/papers/bpf-usenix93.pdf)
