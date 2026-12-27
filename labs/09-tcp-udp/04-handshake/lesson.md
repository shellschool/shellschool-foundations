# The three-way handshake

## What you'll learn
- Why TCP begins with a conversation about nothing
- What SYN, SYN-ACK and ACK say, and what they agree on
- To recognise the three possible outcomes: accepted, refused, silence
- To read the flags in the Packet Viewer and in tcpdump
- To pull all new connections out of a large recording

## Can you hear me?
UDP throws a postcard into the box. **TCP**, the Transmission Control Protocol, makes a telephone call. Before anybody says something important, both sides check that they can hear each other:

> Hello, can you hear me? I start counting at 1000.
> Yes, I hear you, your 1000 has arrived. Can you hear me? I start counting at 5000.
> Yes, I hear you, your 5000 has arrived.

Three sentences, three segments. This is the **three-way handshake**. A packet of TCP is called a **segment**.

| Step | From | Flags | Says |
|---|---|---|---|
| 1 | Client | **SYN** | I want a connection, and my first number is x |
| 2 | Server | **SYN, ACK** | I agree, your x has arrived. My first number is y |
| 3 | Client | **ACK** | Your y has arrived. We are connected |

SYN stands for synchronize: the two sides synchronize their counters. ACK stands for acknowledge, I confirm. The numbers matter so much that they have the next lab for themselves.

Why not two? After step 2, the client knows that both directions work. The server does not know yet if its answer has arrived. Step 3 tells it. Only then it hands the connection to the program.

The client is allowed to send data directly after its ACK, without waiting again. So a handshake costs exactly **one round trip** before the first byte.

### What else is agreed
The two SYN segments also carry **options**, for example the largest segment that each side wants (MSS), and how to write large windows. They can be told only now. Later they are not allowed any more.

## Flags are single bits
One byte in the TCP header is a row of eight switches, the **flags**. Each is 0 or 1. You will meet six of them all the time:

| Flag | Value | Letter in tcpdump | Means |
|---|---|---|---|
| FIN | 0x01 | F | I have nothing more to send |
| SYN | 0x02 | S | Let us synchronize: new connection |
| RST | 0x04 | R | Reset: there is no such connection |
| PSH | 0x08 | P | Push: give this to the program now |
| ACK | 0x10 | **.** (a dot) | The acknowledgment number is valid |
| URG | 0x20 | U | Urgent data. Hardly used today |

The values are added. SYN and ACK are 0x02 + 0x10 = **0x12**. The Packet Viewer shows `Flags: 0x012 (SYN, ACK)`. tcpdump writes the same as `Flags [S.]`, with the dot for ACK. ACK is set in every segment except the very first one.

```
$ tcpdump -n -r morning.pcap tcp
07:58:04.500085 IP 10.20.4.22.44574 > 10.20.4.20.80: Flags [S], seq 690691362, win 64240, options [...], length 0
07:58:04.500100 IP 10.20.4.20.80 > 10.20.4.22.44574: Flags [S.], seq 1185867794, ack 690691363, win 64240, ...
07:58:04.500100 IP 10.20.4.22.44574 > 10.20.4.20.80: Flags [.], ack 1, win 502, length 0
```

## Three possible outcomes
You knock at a port. One of three things happens. If you can tell them apart, you can solve most tickets of the kind "I cannot connect".

| What comes back | Program says | It means |
|---|---|---|
| **SYN, ACK** | connected | A program waits on this port. The port is **open** |
| **RST, ACK** | Connection refused, at once | The computer is there, the way works, but nobody waits on this port. It is **closed** |
| **Nothing** | Connection timed out, after a long wait | A firewall drops your packets, or the host does not exist, or the way is broken. Scanners say **filtered** |

Refused is good news: network, address and routing are fine. Look at the service. Silence is worse, because it does not say who is to blame.

### Why silence takes so long
If no answer comes, the client believes that the SYN was lost, and sends it again: after 1 second, then after 2 more, then 4, 8, 16. Each time it waits twice as long. Linux gives up after 6 repetitions, and that is more than two minutes. (This simulation is less patient and gives up after 12 seconds.) So a program that "hangs" before it says timed out is a sign of a firewall that drops, not of a slow server. Most tools can be told to be less patient: `nc -w 5`, `curl --connect-timeout 5`.

## What a handshake costs
Light in glass needs time. From Europe to a server in Australia and back, about 250 to 300 ms. The handshake costs one such round trip, before anything useful happens. With encryption (TLS) comes at least one more. A page that opens many new connections feels slow, even on a fast line. That is why browsers keep connections open and use them again.

curl can show where the time goes:

```
$ curl -s -o /dev/null -w '%{time_connect} %{time_starttransfer} %{time_total}\n' http://www.example/
0.180293 0.360441 0.360441
```

`time_connect` is the moment when the handshake is over, in seconds from the beginning. `time_starttransfer` is when the first byte of the answer arrives.

## Filters for new connections
In a recording of a whole day, the SYN segments are the table of contents: one for each attempt.

| Tool | Filter | Finds |
|---|---|---|
| Packet Viewer | `tcp.flags.syn == 1 && tcp.flags.ack == 0` | first segments: who wanted to connect to what |
| Packet Viewer | `tcp.flags.reset == 1` | refused and cut connections |
| tcpdump | `'tcp[tcpflags] & (tcp-syn\|tcp-ack) = tcp-syn'` | first segments |
| tcpdump | `'tcp[tcpflags] == tcp-syn\|tcp-ack'` | answers of open ports |
| tcpdump | `'tcp[tcpflags] & tcp-rst != 0'` | resets |

Put the filters of tcpdump into single quotes. Otherwise the shell takes the & and the | for itself. A defender looks at two things above all: many SYNs from one computer to many ports (a port scan), and many SYNs without a third step (a SYN flood). Both have their own lab in this module.

## Walkthrough
1. Packet Viewer, double-click `eth0`. Then `curl http://web01/`, and click the line with [SYN]
2. Transmission Control Protocol, Flags
3. The next line, [SYN, ACK]
4. Statistics > Flow Graph
5. Count until the first segment with data
6. `curl -s -o /dev/null -w '%{time_connect}\n' http://www.example/`
7. `nc -zv web01 3306`, and click the red line
8. `nc -zv -w 5 vault1 443`, and count the SYNs to port 443
9. Filter `tcp.flags.syn == 1 && tcp.flags.ack == 0`
10. `tcpdump -n -r /srv/captures/morning.pcap tcp`
11. Look for `[R.]`
12. Count `[S.]`

## Further reading
- [RFC 9293, section 3.5: Establishing a connection](https://www.rfc-editor.org/rfc/rfc9293#section-3.5)
- [pcap-filter(7): the filter language of tcpdump](https://www.tcpdump.org/manpages/pcap-filter.7.html)
- [Display filter reference for TCP, Wireshark](https://www.wireshark.org/docs/dfref/t/tcp.html)
