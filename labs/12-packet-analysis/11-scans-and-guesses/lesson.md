# Somebody tries every door: scans and password guessing

## What you'll learn
- The patterns of an ARP sweep and a port scan
- What a scanner learns from each kind of answer
- The difference between a typing mistake, spraying and brute force
- To find the one attempt that worked, even in encrypted traffic

> Scan only networks that you own or for which you have written permission. Even a harmless scan can be a reason for dismissal, or a crime. In this lab you look from the other side: you only read.

## Who is there?
Before somebody can open a door, he must know which houses exist. In the own network, **ARP** is the best tool for this, because nobody can refuse an answer: a computer that does not answer ARP cannot work.

| Pattern | Means |
|---|---|
| `Who has 10.20.4.1?`, `.2`, `.3`, `.4` ... within seconds, from one sender | An **ARP sweep** |
| ICMP echo requests to many addresses | A **ping sweep** |
| Few questions, always the same addresses | Normal life |

Inventory programs of your own company do the same. So the first question is always: **who** is it, and may it do that? DHCP often knows the name of a device, and the first half of its MAC address knows the manufacturer.

## Which doors are open?
A **port scan** sends a SYN to many ports. From the answers, the scanner reads:

| Answer | Port is | Because |
|---|---|---|
| `SYN, ACK` | **open** | A program is listening |
| `RST, ACK` | **closed** | The computer is there, but no program |
| Nothing, or an ICMP error | **filtered** | A firewall drops the packet |

Many scanners never finish the handshake. After the SYN-ACK they send **RST**. This is called a **half-open scan** or SYN scan. The program on the server does not even notice the visit, so it is not in its log. In the recording, you see it at once.

| Kind of scan | Pattern |
|---|---|
| Vertical | One target, many ports |
| Horizontal | Many targets, one port, for example 445 everywhere |
| Slow | One port every few minutes. Only a graph over days shows it |

Useful filters:
```
tcp.flags.syn == 1 && tcp.flags.ack == 0        beginnings of connections
tcp.flags == 0x012                              exactly SYN and ACK: open ports
tcp.flags.reset == 1                            refusals
```
Together with **Statistics > Conversations** or the I/O graph, the peak can hardly be overlooked. Also small things betray a scanner: always the same source port, a strange window of 1024, and no usual TCP options.

## Guessing passwords
| Pattern | Name |
|---|---|
| One user, two wrong tries, then right, from his own computer | A typing mistake |
| One user, thousands of passwords | **Brute force**, or a dictionary attack |
| Many users, one or two very common passwords | **Password spraying** |
| Many users, each with one special password | **Credential stuffing**, with lists from old data leaks |

Spraying is popular, because many systems lock an account after five wrong tries. With one try per account, no lock closes. Passwords such as season and year, or the name of the company with a 1, are always among the first.

On a web page, look at the **answers**: `401` or the same page again means wrong. A **302** to another page, or a new cookie, means right. Requests in an exact rhythm, and a User-Agent such as `python-requests`, are signs of a program.

## The same in encrypted traffic
With SSH, RDP or HTTPS you cannot see names and passwords. But failed logins all look alike: a short connection, always the same few packets, then the end. Sort the conversations by bytes or duration. The one that is different is the one to look at.

> This is a strong hint, not a proof. The proof is in the log of the server: `Accepted password for ...`. Compare the times.

## What helps
- **Know your devices**: a list, and an alarm for new MAC addresses
- **Unused wall ports off**, or a login for each device (**802.1X**)
- **Segments**: the meeting room does not need a way to the file server
- **Two factors**, no passwords for SSH but keys, and a list of forbidden common passwords
- **Limits per source**: after some wrong tries, make this address wait
- **Detection**: many SYNs without a handshake, or many wrong logins from one address

After a hit: lock the account, end its sessions, find out what was done with it, and only then clean up. And keep the recording.

## Walkthrough
1. Filter `arp.opcode == 1`. Look who is behind Tell
2. Filter `dhcp`, open the option Host Name
3. Filter `arp.opcode == 2 && arp.dst.proto_ipv4 == 10.20.4.77`
4. Statistics > I/O Graphs, the button with the plus, then the filter in the new line
5. Filter `tcp.flags.syn == 1 && tcp.flags.ack == 0 && ip.src == 10.20.4.77`, then Statistics > Conversations, IPv4, with Limit to display filter
6. Filter `tcp.flags == 0x012 && ip.src == 10.20.4.30 && ip.dst == 10.20.4.77`, compare the source ports
7. Choose one of these packets early in the scan, right-click, Conversation Filter, TCP
8. Filter `tcp.flags.reset == 1 && ip.dst == 10.20.4.77`. Who is missing?
9. Filter `http.request.method == "POST" && ip.src == 10.20.4.77`
10. Open the part HTML Form in some of them
11. Filter `http.response.code == 302 && ip.dst == 10.20.4.77`, then Follow, HTTP Stream
12. Filter `tcp.dstport == 22 && tcp.flags.syn == 1 && ip.src == 10.20.4.77`, with the time of day
13. Filter `eth.addr == b8:27:eb:3a:51:07`, File > Export Specified Packets, Displayed

## Further reading
- [MITRE ATT&CK: Network Service Discovery (T1046)](https://attack.mitre.org/techniques/T1046/)
- [MITRE ATT&CK: Password Spraying (T1110.003)](https://attack.mitre.org/techniques/T1110/003/)
- [Nmap Reference Guide: Port Scanning Techniques](https://nmap.org/book/man-port-scanning-techniques.html)
- [NIST SP 800-63B: Digital Identity Guidelines, Authentication](https://pages.nist.gov/800-63-4/sp800-63b.html)
