# The network is slow. Is it?

## What you'll learn
- To split a waiting time into way, server and receiver
- What retransmissions, a zero window and a missing answer look like
- Why a fast line can be slow over a long distance
- To hand a fault to the right team, with proof

How TCP works, with its numbers, confirmations and windows, was the subject of module 9. Here you use it as a measuring instrument.

## Three clocks in one connection
"Slow" is a feeling. A recording gives you numbers, because every packet has a time.

| What you measure | Between | Tells you |
|---|---|---|
| **Round trip time** (RTT) | SYN and the answer to it | How long the way is. No program is involved, the system answers |
| **Confirmation** | Request and its ACK | The request has arrived |
| **Answer time** | Request and the first byte of the answer | Way **plus** the thinking of the program |

The viewer calculates the first one for you: `[iRTT: ...]`, the field `tcp.analysis.initial_rtt`. For HTTP it also calculates the last one: `[Time since request: ...]`, the field `http.time`. For DNS it is `dns.time`.

> Answer time minus round trip time is the time that the **server** needed. If the ACK comes at once and the answer after four seconds, the network is innocent.

Where you record matters. Near the client, you see the whole round trip. At the server, you see only its thinking time. If you are not sure, record at both ends.

Typical round trips: under 1 ms in the same building, 5 to 30 ms in the same country, 80 to 100 ms from Europe to the east coast of the USA, 160 to 250 ms from Europe to East Asia. Nobody can change this, light is not faster.

## Lost pieces
If a segment gets lost, the receiver repeats its last confirmation, and the sender sends the piece again. The viewer marks it:

| Mark | Field | Means |
|---|---|---|
| `TCP Dup ACK` | `tcp.analysis.duplicate_ack` | "I still wait for the piece after ..." |
| `TCP Fast Retransmission` | `tcp.analysis.fast_retransmission` | Sent again after three such notes. Quick repair |
| `TCP Retransmission` | `tcp.analysis.retransmission` | Sent again, often after a long silence |
| `TCP Previous segment not captured` | `tcp.analysis.lost_segment` | A gap. Lost, or only missing in the recording |

A few of them are normal. Many of them make a connection slow, because TCP halves its speed after each loss.

Then ask: **what do the bad connections have in common?**

| In common | Look at |
|---|---|
| One computer, all servers | Its cable, port, network card, Wi-Fi |
| One server, all computers | The connection of this server |
| Everything to the internet | The line, the router, the provider |

## The receiver says stop
With each packet, a computer says how much space it has left: its **window**. If the program does not fetch the data quickly enough, the window gets smaller, and at last it is 0: **Zero Window**. The sender waits, and asks from time to time with a tiny **Zero Window Probe**. When there is space again, a **Window Update** comes.

The one who sends the Zero Window is the slow one. Typical are old storage systems, overloaded databases, and programs that hang.

## Long way, small window
The sender may have only as many bytes on the way as the window allows. Then it waits for a confirmation, and that takes one round trip. So:

```
highest speed = window / round trip time

64 KB at 1 ms    = 65 MB/s     nobody notices the window
64 KB at 180 ms  = 364 KB/s    slow, on every line
```

The number of bytes that fit on the way is called **bandwidth-delay product**. Modern systems offer much larger windows with **window scaling**, an option in the SYN. If a program sets a fixed small buffer, or an old device in the middle removes the option, only 64 KB remain. In the recording you see bursts of packets with equal pauses between them, one per round trip. **Statistics > TCP Stream Graphs** shows them as stairs.

## Missing answers
A pause **before** a connection is often DNS. The computer asks the first server in its list, waits some seconds, and asks the second one. The website itself is quick. You find it when you look at questions without an answer, and at the time between two questions for the same name.

## A fixed order
1. Who, what, when exactly? "Since Monday, only downloads" is worth more than "slow"
2. A pause before the connection: DNS?
3. Round trip: near or far?
4. Answer time: does the server think?
5. Losses: who has them in common?
6. Window: who says stop, or is it small?

> Never write "the network" or "the server" in a ticket without a number. "web01 needs 4.8 s for /berths?week=50, the round trip is 0.4 ms" ends the discussion.

## Walkthrough
1. Filter `tcp.analysis.initial_rtt > 0.1`
2. Filter `http.response`, open the HTTP part, right-click `[Time since request: ...]`, Apply as Column
3. Filter `http.time > 1`, read the number in the status line
4. Filter `http.request.uri contains "week=50"`, right-click, Conversation Filter, TCP. Compare the times
5. Filter `dns && ip.addr == 10.20.4.44`, compare the times of two questions for the same name
6. In the same list: the address that is asked and never answers
7. Filter `tcp.analysis.retransmission`
8. Look at the column Source, or open Statistics > Conversations with Limit to display filter
9. Filter `tcp.analysis.zero_window`
10. Filter `tcp.analysis.zero_window || tcp.analysis.window_update`. A stop lasts from the first ZeroWindow to the Window Update
11. Filter `ip.dst == 192.0.2.150`, choose a later packet, read `[Calculated window size: ...]`
12. `65535 / 0.18`, then divide by 1000
13. Open the app Report, and choose the cause that fits your numbers

## Further reading
- [RFC 9293: Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293)
- [RFC 7323: TCP Extensions for High Performance](https://www.rfc-editor.org/rfc/rfc7323)
- [Wireshark User's Guide: TCP Analysis](https://www.wireshark.org/docs/wsug_html_chunked/ChAdvTCPAnalysis.html)
