# How fast may I send?

## What you'll learn
- How a receiver says "slower, please" with the window
- What a zero window is, and who is to blame
- How TCP feels its way to the right speed on an unknown line
- Why long distances need large windows
- To read the inner values of a connection with `ss -ti`

## Two brakes
A sender would like to push out everything at once. Two things can go wrong. The **receiver** may be too slow. Or the **network** between them may be too narrow. TCP has a brake for each:

| | Flow control | Congestion control |
|---|---|---|
| Protects | the receiver | the network |
| Limit | receive window (**rwnd**) | congestion window (**cwnd**) |
| Who decides | the receiver says it in every segment | the sender guesses it from ACKs and losses |
| Visible in packets | yes, field Window | no, only the sender knows it (`ss -ti`) |

The smaller one of the two counts. So much data may be **on the way**, sent but not confirmed yet. After that, the sender must wait for an ACK.

## The receive window
Arriving data goes into a buffer, and the program takes it out. In every segment, the receiver tells how much space is free: the field **Window**. If the program reads quickly, the number stays large. If it is slow, the number shrinks.

The field has 16 bits, so at most 65535 bytes. In 1981 that was a lot. Today it is not, so both sides agree on a factor in the handshake, the option **window scale**. The Packet Viewer calculates for you:

```
Window: 502
[Calculated window size: 64256]
[Window size scaling factor: 128]        502 * 128 = 64256
```

If a recording begins in the middle of a connection, the handshake is missing, and nobody can know the factor. Then the numbers look much too small.

### Zero window
If the buffer is full, the receiver sends **Win=0**: stop. The sender waits. As soon as there is space again, the receiver sends a **window update**. If this update got lost, both would wait for ever. So the sender knocks from time to time with a tiny probe. The Packet Viewer calls it Keep-Alive.

`[TCP ZeroWindow]` in a recording is a clear message: **the network is fine**. The program on the side that sends the zero is too slow. Look there: slow disk, overloaded processor, a program that hangs.

## The congestion window
Nobody tells the sender how fast the way is. Between two computers there may be 20 cables of different speed, shared with thousands of others. So TCP tries it out:

1. **Slow start.** It begins with **10** segments (about 14 KB). For each confirmed segment it may send one more. So the amount doubles with every round trip: 10, 20, 40, 80...
2. **Loss.** At some point a queue on the way is full, and a packet is dropped. For TCP this is the signal: too fast. It reduces the window, and remembers the level (**ssthresh**).
3. **Careful growth.** From there it grows slowly, until the next loss. Then again.

In a graph this looks like the teeth of a saw. If thousands of connections share a line, each one takes back when there is a loss, and all of them get a fair share. Nobody coordinates that. It is one of the most beautiful ideas of the internet.

The exact rules are called the congestion control **algorithm**. Linux and Windows normally use **CUBIC**. An older one is Reno. Google has developed BBR, which measures the speed and the delay instead of waiting for losses.

Two consequences for daily life:

- **Small files never reach full speed.** A page of 30 KB is over before slow start has really begun. For such pages, the distance counts, not the bandwidth.
- **Loss from a bad cable is misunderstood.** TCP thinks that the network is overloaded, and brakes. You have seen this in the last lab.

## Long lines need large windows
Imagine the line as a water pipe. To keep the tap at the other end running, the whole pipe must be full. How much fits in? Bandwidth times round trip time, the **bandwidth-delay product**:

| Line | Round trip | On the way |
|---|---|---|
| 1000 Mbit/s in the office | 0.0005 s | 62,500 bytes |
| 100 Mbit/s to another continent | 0.1 s | **1,250,000 bytes** |
| 1000 Mbit/s to another continent | 0.1 s | 12,500,000 bytes |

Now the other way round. If the window is only 64 KB, and each answer needs 0.1 seconds, then at most ten windows per second fit: 640 KB per second, about **5 Mbit/s**. No matter how fast the line is. Whoever pays for a faster line then gets nothing for it.

Modern systems make the window larger by themselves while data comes in (**autotuning**). On Linux, the limit is the third number of `net.ipv4.tcp_rmem`: minimum, default, maximum. A usual maximum is 6 MB. Old advice from the internet often sets it too low. If you find such settings, ask why they are there. In most cases, the defaults are better.

## Looking inside: ss -ti
```
$ ss -ti
ESTAB 0 0 10.20.4.22:46751 10.20.4.17:7001
     cubic wscale:7,7 rto:204 rtt:4.2/2.1 mss:1460 cwnd:11 ssthresh:7 bytes_sent:29 retrans:0/3 ...
```

| Value | Means |
|---|---|
| cubic | The algorithm |
| wscale:7,7 | Window scale: 2 to the power of 7 = 128, both sides |
| rto | Timer for repetitions, in milliseconds |
| rtt | Average round trip time and its variation, in milliseconds |
| cwnd | Congestion window, in segments |
| ssthresh | The level from which it grows carefully. Only there after a loss |
| retrans:0/3 | 0 repetitions at the moment, 3 in total |

cwnd times mss divided by rtt is the speed that is possible at the moment.

## Which brake is it?
| What you see | The brake |
|---|---|
| Zero windows | The program at the receiver |
| Retransmissions, small cwnd | The network: losses or overload |
| Neither, but pauses in the rhythm of the round trip | Window too small for the distance |
| None of it | The server delivers slowly, or the line is full |

## Walkthrough
1. Packet Viewer, `eth0`. Then `curl -O http://files01/cargo.bin`, and open one of your [ACK] segments
2. `echo $((502 * 128))`
3. `nc -N logger1 5000 < cargo.bin`
4. Filter `tcp.analysis.zero_window`
5. The column Source
6. Statistics > TCP Stream Graphs, button Window Scaling
7. File > Open, `faraway.pcap`. Filter `ip.src == 198.51.100.10 && tcp.len > 0`
8. The same list, the times around 0.3
9. Window pc2: `ss -ti`
10. `echo $((100000000 / 8 / 10))`
11. `curl -s -o /dev/null -w '%{time_total}\n' http://www.example/chart.bin`
12. `sysctl net.ipv4.tcp_rmem`, then `sudo sysctl -w net.ipv4.tcp_rmem="4096 131072 6291456"`
13. The command from step 11 once more

## Further reading
- [RFC 5681: TCP congestion control](https://www.rfc-editor.org/rfc/rfc5681)
- [RFC 9438: CUBIC for fast and long-distance networks](https://www.rfc-editor.org/rfc/rfc9438)
- [tcp(7), Linux manual page: tcp_rmem and all other settings](https://man7.org/linux/man-pages/man7/tcp.7.html)
