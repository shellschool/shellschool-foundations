# Lost packets and second tries

## What you'll learn
- How packets get lost, and why that is normal
- The two ways in which TCP notices a loss
- To read Dup ACKs and retransmissions in a recording
- Where a running system counts its repetitions
- To prove that a repair has worked

## Loss is part of the plan
IP promises nothing. A packet can disappear at many places:

| Place | Reason |
|---|---|
| Cable, plug, radio link | Damaged frames. The receiver throws them away without a word |
| Switch or router | More packets come in than go out. The queue is full, the rest is dropped |
| Firewall | A rule says drop |
| The computer itself | The network card or the program is too slow |

UDP leaves it at that. TCP repairs it, and the program notices nothing, except that it takes longer. That is why a bad cable does not look like a fault. It looks like a **slow** network: pages open, files are correct, and everybody complains.

## Two ways to notice
The sender keeps every segment until its confirmation arrives. If something is lost, it finds out in one of two ways.

### 1. Three equal answers: fast retransmission
The receiver always confirms the next byte that it needs. Suppose segment 3 is lost, and 4, 5, 6 and 7 arrive. The receiver keeps them, but it cannot confirm them. So for each one it says the same thing again: "I still need segment 3."

```
server:  1  2  3x 4  5  6  7
client:     2  3  .  3  3  3  3      <- the Ack number does not move: duplicate ACKs
server:                       3      <- after the third duplicate: here it is again
client:                          8   <- and one single Ack confirms everything
```

A single repeated Ack may only mean that two packets have overtaken each other. After **three** duplicates, the sender is sure enough, and sends the missing piece at once. This is the **fast retransmission**. It costs about one round trip.

Look at the numbers: the Ack number in the duplicates is exactly the Seq number of the segment that is sent again.

### 2. Silence: the timer
If nothing comes back at all, there are no duplicates. Then only the clock helps. For every connection, TCP measures how long an answer usually takes, and calculates a waiting time from it, the **retransmission timeout** (RTO). On Linux it is at least 0.2 seconds. That is an eternity on a fast network.

If the second attempt fails as well, TCP waits twice as long, then four times as long:

| Repetition | Waits for |
|---|---|
| 1st | 0.2 seconds |
| 2nd | 0.4 seconds |
| 3rd | 0.8 seconds |
| 4th | 1.6 seconds |
| 5th | 3.2 seconds |

This is called **exponential backoff**. If a network is overloaded, computers that shout louder and louder make it worse. Computers that wait longer and longer give it a chance. After a normal Linux connection has tried for about 15 minutes, it gives up, and the program reports `Connection timed out`.

It has a pleasant side: you can pull out a cable, plug it in again after a minute, and your SSH session is still alive.

### SACK, the better message
The simple Ack can name only the first gap. With **selective acknowledgment** (SACK), the receiver also says which later pieces it has already. Then the sender repeats only what is really missing, even if there are many gaps. Practically all systems use it today. This simulation agrees on it in the handshake, but repairs one gap after the other, in the older way.

## Finding it in a recording
The Packet Viewer compares all numbers and writes its opinion in square brackets, on a black line:

| Note | Means |
|---|---|
| `[TCP Retransmission]` | These bytes were sent before |
| `[TCP Fast Retransmission]` | The same, right after several duplicate ACKs |
| `[TCP Dup ACK 12#3]` | Third repetition of the Ack in packet 12 |
| `[TCP Previous segment not captured]` | There is a gap in the numbers before this packet |

These notes are conclusions, not fields of the packet. The filters for them are `tcp.analysis.retransmission`, `tcp.analysis.duplicate_ack`, or simply `tcp.analysis.flags` for everything that looks strange.

For a whole connection, take **Statistics > TCP Stream Graphs**. In "Time Sequence", a healthy transfer is a clean rising line. Gaps, steps and points far below the line are repetitions.

**Where you record matters.** On the side of the receiver you see the gap and the duplicates. On the side of the sender you see the same bytes leave twice.

## Finding it on a running system
| Command | Shows |
|---|---|
| `nstat -az TcpRetransSegs` | How many segments this computer has sent again since it started |
| `netstat -st` | The same in words, among other numbers |
| `ss -ti` | For each connection: round trip time, RTO, and `retrans:now/total` |
| `ethtool -S eth0` | Counters of the network card. `rx_crc_errors` means damaged frames: cable, plug, port |

Only the **sender** counts repetitions. For a slow download, look at the server. As a rule of thumb: below 0.1% nobody notices, at 1% it hurts, at 5% it is hardly usable. Ten pings are not a test. A download has thousands of large packets, and 2 lost out of 100 can make it many times slower.

And always measure **after** the repair, with the same test. "It feels faster" is no proof.

## Walkthrough
1. `curl -s -o /dev/null -w '%{time_total}\n' http://web01/photo.bin`, then the same with yard01
2. Window yard01: `nstat -az TcpRetransSegs`
3. Packet Viewer: File > Open, `slow.pcap`. Filter `tcp.analysis.retransmission`
4. Read the status line: Displayed
5. Empty the filter, and look for the first Dup ACK
6. The first [TCP Fast Retransmission]
7. Statistics > TCP Stream Graphs
8. `timeout.pcap`, filter `tcp.len > 0`
9. Compare the times of the last two repetitions
10. Window yard01: `ethtool -S eth0`
11. Network Lab: click the cable between yard01 and sw2, Replace with a new cable
12. The first command again

## Further reading
- [RFC 9293, section 3.8: Data communication](https://www.rfc-editor.org/rfc/rfc9293#section-3.8)
- [RFC 6298: Computing TCP's retransmission timer](https://www.rfc-editor.org/rfc/rfc6298)
- [RFC 2018: TCP selective acknowledgment options](https://www.rfc-editor.org/rfc/rfc2018)
