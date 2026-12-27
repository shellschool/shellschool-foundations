# The TCP header and its numbers

## What you'll learn
- What every field of the TCP header is for
- How sequence and acknowledgment numbers count the bytes of a stream
- Why the counting begins at a random number
- What MSS and the other options say
- To read a header from plain hexadecimal digits

## A stream of numbered bytes
TCP promises two things: everything arrives, and in the right order. To keep the promise, it gives a number to **every byte**. Not to every packet: to every byte. This is the **sequence number**.

Imagine a book sent as single pages in envelopes. On each envelope stands the number of the first word on this page. The receiver can sort the envelopes, sees at once if one is missing, and can throw away a page that has come twice.

- The **sequence number** (Seq) of a segment is the number of its **first** byte.
- The next segment has this number plus the length of the data.
- The **acknowledgment number** (Ack) goes the other way. It names the **next byte that I expect**. Everything before it has arrived.

A small example, with relative numbers:

| From | Seq | Length | Ack | Says |
|---|---|---|---|---|
| Client | 1 | 77 | 1 | Here are bytes 1 to 77 |
| Server | 1 | 0 | 78 | Got them. I wait for 78 |
| Server | 1 | 164 | 78 | Here are my bytes 1 to 164 |
| Server | 165 | 1460 | 78 | and 165 to 1624 |
| Client | 78 | 0 | 1625 | Got everything up to 1624 |

Both directions count separately, because a connection carries two streams. One Ack confirms everything before it. If an Ack is lost, the next one repairs that.

### SYN and FIN count as one
The SYN uses up one number, although it carries no data. Therefore the first real byte has the relative number **1**, not 0. The FIN at the end uses up one as well. So the last Ack of a connection is one or two higher than the number of bytes. If you want to know how much data was sent, take away 1 for the SYN, and 1 more for the FIN if it has been confirmed already.

### Relative and raw
The true number does not begin at 0, but at a random value, the **initial sequence number** (ISN). The Packet Viewer and tcpdump hide this: they subtract the start value and show small, **relative** numbers. The true one stands below as "raw". tcpdump shows it with the option `-S`.

Why random? In the 1980s, systems used predictable start values. An attacker who could guess the next number could send forged segments that fitted into a conversation, without ever seeing it. Today the value depends on a secret and on the five-tuple, as RFC 6528 demands. A number has 32 bits, so there are over 4 billion possibilities, and after 4294967295 comes 0 again.

Random numbers stop only strangers who cannot see the traffic. Whoever sits on the way reads the numbers and can insert data or a reset. Against that, only encryption helps.

## The header, field by field
Without options, the header has **20 bytes**. Every line of the picture has 4 bytes:

```
 0                   16                  31
+-------------------+-------------------+
|    Source port    | Destination port  |
+-------------------+-------------------+
|            Sequence number            |
+---------------------------------------+
|         Acknowledgment number         |
+----+------+-------+-------------------+
|Len | Res. | Flags |      Window       |
+----+------+-------+-------------------+
|     Checksum      |  Urgent pointer   |
+-------------------+-------------------+
|      Options, 0 to 40 bytes ...       |
```

| Bytes | Field | Means |
|---|---|---|
| 0-1 | Source port | Program that sends |
| 2-3 | Destination port | Program that should get it |
| 4-7 | Sequence number | Number of the first byte in this segment |
| 8-11 | Acknowledgment number | Next byte that I expect. Valid if ACK is set |
| 12 | Header length | First hexadecimal digit, in steps of 4 bytes. 5 means 20 bytes |
| 13 | Flags | CWR, ECE, URG, ACK, PSH, RST, SYN, FIN |
| 14-15 | Window | So many bytes I can still take. Its own lab follows |
| 16-17 | Checksum | Finds damage in header, data and addresses |
| 18-19 | Urgent pointer | Only with URG, practically unused |

There is no field for the length of the data. The receiver calculates it: length of the IP packet, minus IP header, minus TCP header. The Packet Viewer puts such calculated values into square brackets: `[TCP Segment Len: 77]`.

## Options, told only once
The two SYN segments carry options, so their header is longer, here 32 bytes.

| Option | Means |
|---|---|
| **MSS** (maximum segment size) | The largest amount of data that I want in one segment |
| Window scale | My window numbers must be multiplied, here by 128. Otherwise 65535 bytes would be the limit |
| SACK permitted | You may tell me about gaps: "I have 1 to 1000 and 2001 to 3000" |
| Timestamps | For measuring time. Most Linux systems send them, this simulation leaves them out |
| NOP | Filling, so that the length is a multiple of 4 |

The MSS follows from the MTU, which you know from the module about networks: Ethernet carries packets of **1500** bytes. 20 are for IP, 20 for TCP, and **1460** remain for data. In a tunnel such as a VPN, less fits, so the MSS must be smaller. If it is not, small pages load and large ones hang.

## Reading bytes by hand
Malware analysts, and everybody whose tool fails, read headers from hexadecimal digits. It is easier than it looks. Two digits are one byte. Count along the table:

```
c7 38   0d 3d   00 00 10 01   5e a9 04 d2   50   04   00 00   8f 1c   00 00
sport   dport   sequence      acknowledg.   len  flg  window  check   urgent
```

- **Ports:** 2 bytes, for example `00 50` = 80. The shell calculates for you: `echo $((16#0050))`
- **Length:** the first digit of byte 12. `5` times 4 is 20 bytes, `8` times 4 is 32
- **Flags:** byte 13. `02` SYN, `12` SYN+ACK, `10` ACK, `18` PSH+ACK, `11` FIN+ACK, `04` RST, `14` RST+ACK

To get such digits yourself, use `tcpdump -X`, or the lower right part of the Packet Viewer. If you click a field in the tree, its bytes light up.

## Walkthrough
1. Packet Viewer, `eth0`. Then `curl -O http://web01/plans.txt`, click [SYN], and "Sequence Number (raw)"
2. Header Length of the same segment
3. Options, Maximum segment size
4. 1400 - 20 - 20
5. The segment with GET: Sequence Number
6. The next segment of the server: Ack
7. The segment [FIN, ACK] of your computer: Ack
8. 4164 - 4000
9. Right-click, Follow: TCP Stream
10. `cat ~/printout.txt`, bytes 2 and 3
11. Byte 13
12. Byte 12

## Further reading
- [RFC 9293, section 3.1: the header format](https://www.rfc-editor.org/rfc/rfc9293#section-3.1)
- [RFC 6528: Defending against sequence number attacks](https://www.rfc-editor.org/rfc/rfc6528)
- [TCP parameters, IANA: the list of all options](https://www.iana.org/assignments/tcp-parameters/tcp-parameters.xhtml)
