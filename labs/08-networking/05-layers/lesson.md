# Layers and packets

## What you'll learn
- Why networks are built in layers, and what each layer does
- How a packet is packed and unpacked
- How to record traffic and read it in a packet analyser
- How to find what you need with display filters

## Why layers?
Your browser does not know if you use a cable or Wi-Fi. The cable does not know if it carries a film or an email. Each part does one job, and hands the rest to the next one. That is the idea of **layers**: you can exchange one of them, and the others do not notice.

There are two well-known drawings of these layers.

| OSI model | TCP/IP model | Job | Examples | Unit |
|---|---|---|---|---|
| 7 Application | Application | What the program wants | HTTP, DNS, SSH | Data |
| 6 Presentation | Application | Format, encryption | TLS, UTF-8 | Data |
| 5 Session | Application | Begin and end of a conversation | | Data |
| 4 Transport | Transport | From program to program | TCP, UDP: **ports** | Segment |
| 3 Network | Internet | From network to network | IP, ICMP: **IP addresses** | Packet |
| 2 Data link | Link | To the next device | Ethernet, Wi-Fi: **MAC addresses** | Frame |
| 1 Physical | Link | Signals | Copper, fibre, radio | Bits |

The **OSI model** has seven layers. It is the language that people use: "a layer 2 switch", "a layer 7 firewall". The **TCP/IP model** has four. It describes how the internet was really built. ARP does not fit well into either of them: it stands between layer 2 and 3.

A sentence helps to remember them from bottom to top: **P**lease **D**o **N**ot **T**hrow **S**ausage **P**izza **A**way.

Layers also help you to find faults, and to talk about them:

| Layer | Question |
|---|---|
| 1 | Is the cable in, is the light green? |
| 2 | Is the MAC address known? Is it the right VLAN? |
| 3 | Is there an address, a gateway, a route? |
| 4 | Is the port open? |
| 7 | Does the program answer correctly? |

## Envelopes in envelopes
When you ask for a web page, this happens on your computer:

1. HTTP writes the request: `GET / HTTP/1.1`
2. TCP puts it into an envelope with port numbers: from 50312 to 80
3. IP puts that into an envelope with IP addresses: from 10.20.4.21 to 10.20.4.20
4. Ethernet puts that into an envelope with MAC addresses, for the next device on the cable

This is called **encapsulation**. The receiver opens the envelopes in the opposite order. Each envelope is a **header**: a few bytes in front of the data.

| Header | Usual size | Important fields |
|---|---|---|
| Ethernet | 14 bytes | MAC addresses, type of the content |
| IPv4 | 20 bytes | IP addresses, time to live, protocol |
| TCP | 20 bytes, more with options | Ports, sequence numbers, flags |
| UDP | 8 bytes | Ports, length |

In every header, one field says what comes next. The Ethernet type `0x0800` means IPv4, `0x0806` ARP, `0x86dd` IPv6. The IP protocol 1 is ICMP, 6 is TCP, 17 is UDP.

### What changes on the way
A router opens the Ethernet envelope, reads the IP address, and puts the packet into a **new** Ethernet envelope for the next cable. So the MAC addresses change at every router. The IP addresses stay the same from one end to the other, unless a router with NAT changes them.

## The Packet Viewer
A **packet analyser** records what passes a network card, and explains every byte. The one that most people use is free and open source, and it is called Wireshark. The Packet Viewer in this lab has the same parts, so you can use there what you learn here.

| Part | Shows |
|---|---|
| Packet list | One line for each packet: number, time, source, destination, protocol, length, info |
| Packet details | The layers of the chosen packet as a tree. Click the small arrow to open a layer |
| Packet bytes | The same packet as raw bytes. A field that you click in the tree is marked here |
| Status bar | The name of the field, such as `ip.ttl`, and how many packets are shown |

To begin, double-click an interface. The red square stops the capture, the blue triangle starts a new one. Bytes are shown in hexadecimal, with the readable letters on the right.

Colours help you to see patterns: ARP, ping, TCP, HTTP and errors each have their own.

This version leaves out many things of the real program: hundreds of protocols, profiles, expert tools. The green line below the tree, which explains a field in simple words, exists only here.

On a server without a screen, `tcpdump` does the recording: `sudo tcpdump -n -i eth0`. Both use the same kind of file, **.pcap**.

## Display filters
A busy computer sends thousands of packets per minute. A **display filter** shows only those that you want to see. The field becomes green when the filter is valid, and red when it is not. Enter applies it.

| Filter | Shows |
|---|---|
| `icmp`, `arp`, `http`, `dns`, `tcp` | One protocol |
| `ip.addr == 10.20.4.20` | From or to this address |
| `ip.src == 10.20.4.21` | Only from this address |
| `tcp.port == 80` | This port, on either side |
| `icmp && ip.addr == 10.20.4.20` | Both must be true |
| `arp \|\| icmp` | One of them is enough |
| `!(arp)` | Everything except ARP |
| `http.request.method == "GET"` | Requests for web pages |

You do not need to know the names by heart. Right-click a line or a field, and choose **Apply as Filter**.

## Follow a conversation
A web page often comes in many packets. Right-click one of them and choose **Follow: TCP Stream**. The viewer puts the content together, in the order in which it was meant: the client in one colour, the server in another.

Everything that is not encrypted can be read like this, by everybody whose device the packets pass. That is why passwords must never travel through HTTP or Telnet. It is also why recording is powerful, and restricted: do it only in networks that belong to you, or with written permission. In many countries, recording other people's traffic is a crime.

## Walkthrough
1. Double-click `eth0` in the Packet Viewer
2. `ping -c 1 web01`, then click the first line with ICMP
3. Open Ethernet II: Type: IPv4 (0x0800)
4. Open Internet Protocol Version 4, click Time to Live: 64
5. Type `icmp` into the filter field, Enter
6. Clear the filter, `curl http://web01/`, click the line with GET
7. TCP
8. Destination Port: 80
9. 14 + 20 + 20 = 54
10. Right-click, Follow: TCP Stream: locker 7
11. `ping -c 1 www.example`: the destination 00:1b:21:77:00:01 is the router r1
12. Statistics, Protocol Hierarchy
13. File, Save As: `/home/learner/capture.pcap`

## Further reading
- [RFC 1122, the layers of the internet](https://www.rfc-editor.org/rfc/rfc1122)
- [Wireshark User's Guide](https://www.wireshark.org/docs/wsug_html_chunked/)
- [Display filter reference](https://www.wireshark.org/docs/dfref/)
