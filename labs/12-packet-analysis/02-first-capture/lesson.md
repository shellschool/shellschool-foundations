# The first recording with tcpdump

## What you'll learn
- To choose a network card, start a recording and stop it
- To read a line of tcpdump, word by word
- The options for names, times and details
- To look into a packet, as text and in hexadecimal

**tcpdump** is a small program from 1988. It prints one line for every packet that passes a network card. Almost every Linux server, router and firewall has it, or can have it in a minute. It needs no window, so it works over SSH, too. The library below it, **libpcap**, is also used by the Packet Viewer and many other programs. That is why they all share the same file format.

## Start and stop
```
sudo tcpdump -i eth0 -c 10
```

| Part | Means |
|---|---|
| `sudo` | Listening to a network card needs administrator rights. Reading a file does not |
| `-i eth0` | The card, in full the **interface**. Without it, tcpdump takes the first one that it finds, and that is not always the right one |
| `-c 10` | Stop after ten packets (count) |

`tcpdump -D` lists the interfaces. `any` is a special one: all cards at once. Then every line names the card and the direction, `In` or `Out`. That is handy on a server with several cards, when you do not know which way a packet takes.

Without `-c` it runs until you press **Ctrl+C**. At the end come three numbers:

```
12 packets captured
12 packets received by filter
0 packets dropped by kernel
```

The last one should be 0. **Dropped by kernel** means that packets came faster than tcpdump could handle them, and your recording has gaps. Then write to a file in place of the screen, or record less.

## Reading a line
```
09:00:03.010000 IP 10.20.4.46.49469 > 10.20.4.20.80: Flags [S], seq 4239574868, win 64240, length 0
```

| Part | Means |
|---|---|
| `09:00:03.010000` | The time, down to a millionth of a second |
| `IP` | IPv4. `IP6` is IPv6, `ARP` is ARP |
| `10.20.4.46.49469` | The sender. The **last number is the port**, after the fourth dot |
| `>` | The direction |
| `10.20.4.20.80` | The receiver, port 80 |
| `Flags [S]` | The flags of TCP: `S` SYN, `.` ACK, `P` push, `F` FIN, `R` reset |
| `seq`, `ack`, `win` | Numbers of TCP, from the module about TCP and UDP. From the second packet on, they count from 1, so that people can read them |
| `length 0` | Bytes of content, without the headers |

Other protocols have other lines. For DNS, `28157+ A? web01.harbourline.lab.` is a question with the number 28157, and `1/0/0 A 10.20.4.20` an answer with one entry. For ping you read `ICMP echo request`. If tcpdump knows the content, the first line of it stands at the end: `HTTP: GET / HTTP/1.1`.

## Names or numbers
Without further options, tcpdump tries to be friendly. It prints `web01.http` in place of `10.20.4.20.80`. To find the names, it asks a name server about every address. This has three disadvantages:
- It is slow. The output waits for the answers.
- The questions are packets, too, and they appear in your recording.
- A name is only a claim. Port 80 is printed as `http`, whatever really runs there.

So make `-n` a habit: **numbers only**. In an investigation it is a must, because the questions would tell the owner of an address that somebody is looking at it.

## More or less detail
| Option | Shows |
|---|---|
| `-q` | Less: only addresses, protocol and length |
| `-v`, `-vv`, `-vvv` | More: TTL, ID, the length of the IP packet, checksums, all lines of an HTTP header |
| `-e` | The Ethernet header, with the MAC addresses |
| `-#` | A number in front of every line |
| `-S` | The real sequence numbers of TCP |

The **TTL** is a small fingerprint. Windows starts with 128, Linux, macOS and phones with 64. Every router takes away 1. A packet with 117 probably left a Windows computer 11 routers away.

Options with one letter can be joined: `-nve` is the same as `-n -v -e`.

### Time
| Option | Time column |
|---|---|
| none | Time of day |
| `-t` | None |
| `-tt` | Seconds since 1 January 1970, good for scripts |
| `-ttt` | Time since the line before, good for finding pauses |
| `-tttt` | **Date** and time, good for reports |
| `-ttttt` | Time since the first line |

## Looking into the packet
| Option | Shows |
|---|---|
| `-A` | The content as text (ASCII) |
| `-x` | In hexadecimal |
| `-X` | Both side by side |
| `-xx`, `-XX` | The same, with the Ethernet header |

`-A` is good for everything that is text: HTTP, mail, FTP. Characters that cannot be printed become dots.

```
tcpdump -n -X -r /srv/captures/morning.pcap -c 1
	0x0000:  4500 0043 9649 4000 8011 4809 0a14 042e  E..C.I@...H......
	0x0010:  0a14 0402 d9b1 0035 002f 78ef 6dfd 0100  .......5./x.m...
```

On the left stands the place of the first byte in the row, in hexadecimal. `45` is the first byte of an IPv4 packet: version 4, and a header of 5 times 4 bytes. At place 0x0009 stands the protocol: `06` TCP, `11` UDP (17 in decimal), `01` ICMP. At 0x000c begins the address of the sender: `0a14 042e` is 10.20.4.46.

What you see with `-A`, everybody on the way can see as well. For HTTP, FTP, telnet and mail without encryption this means names, passwords and letters. That is the reason for the permission in lab 1, and for encryption everywhere.

## Reading a file
`-r FILE` reads a recording in place of a network card. All options for the display work in the same way, and you do not need sudo. `--count` prints only the number of packets. How to write such files is the subject of lab 4.

## Walkthrough
1. `tcpdump -D`
2. `sudo tcpdump -i eth0 -c 5`
3. `sudo tcpdump -i eth0 -n -c 5`
4. `sudo tcpdump -i eth0 -n`, wait, Ctrl+C
5. `sudo tcpdump -i any -n -c 5`
6. `tcpdump -n -r /srv/captures/morning.pcap -c 8`. The name stands behind `A?`
7. The last number of the first address in line 3
8. `tcpdump -r /srv/captures/morning.pcap --count`
9. The table under Time
10. `tcpdump -ne -r /srv/captures/morning.pcap -c 4`. In line 4, web01 is the sender
11. `tcpdump -nv -r /srv/captures/morning.pcap -c 1`
12. `tcpdump -n -A -r /srv/captures/morning.pcap -c 7`
13. `tcpdump -n -X -r /srv/captures/morning.pcap -c 1`

## Further reading
- [Manual page of tcpdump](https://www.tcpdump.org/manpages/tcpdump.1.html)
- [RFC 791: Internet Protocol, with the picture of the header](https://www.rfc-editor.org/rfc/rfc791)
- [IANA: Protocol numbers](https://www.iana.org/assignments/protocol-numbers/protocol-numbers.xhtml)
