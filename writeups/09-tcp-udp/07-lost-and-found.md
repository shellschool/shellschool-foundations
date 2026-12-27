# Lost packets and second tries

The network loses packets, and still your file arrives without a single wrong byte. Watch how TCP notices a gap, repairs it, and why one bad cable makes everything slow.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/07-lost-and-found) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Slow, but correct

### 1. Get the same photo from both servers, and compare the times: `http://web01/photo.bin` and `http://yard01/photo.bin`

The same file lies on two servers. If one is much slower, the reason is the way, not the file. curl can throw the content away and print only the time.

```
curl -s -o /dev/null -w '%{time_total}\n' http://web01/photo.bin
curl -s -o /dev/null -w '%{time_total}\n' http://yard01/photo.bin
```

### 2. The kernel counts what it sends twice. Ask `yard01` for the counter: `nstat -az TcpRetransSegs`

Nobody gets an error message, but the kernel keeps a record. It counts every segment that it had to send a second time. The sender counts, so you must ask the server.

```
[yard01] nstat -az TcpRetransSegs
```

## The recording of Monday

### 3. Open `/srv/captures/slow.pcap` in the Packet Viewer, and filter for `tcp.analysis.retransmission`

In the recording there are nearly 200 packets. The Packet Viewer has compared all numbers already, and knows which bytes came twice. With a filter, you see only those.

- `tcp.analysis.retransmission`

### 4. How many segments had to be sent again in this recording?

Six out of eighty sounds like little. But each time, the server stops and becomes careful. The next lab shows how much that costs.

- Look at the status line at the bottom of the Packet Viewer.
- It says `Displayed:` and a number.

**Answer:** `6`

### 5. Take the filter away, and look for the first **Dup ACK**. Which Ack number does your computer repeat there?

Go to the first gap. Your computer gets later pieces, but one is missing before them. So it repeats the same sentence with every packet that comes in: I still need this byte.

- Empty the filter line and press Enter. Then look for the first `[TCP Dup ACK`.
- The number is behind `Ack=`. It is the same in all the duplicates that follow.

**Answer:** `3087`

### 6. Which **Seq** number has the first segment that the server sends again?

Now the reaction. After the third duplicate, the server does not wait any longer. Compare the number with the last task.

- Look for the first `[TCP Fast Retransmission]`.
- The number is behind `Seq=`.

**Answer:** `3087`

### 7. See the gaps as a picture: Statistics > TCP Stream Graphs, Time Sequence

A picture shows the whole transfer at once. Every point is a segment: to the right goes the time, upwards go the bytes. A healthy transfer is a clean rising line.

- The red points are the repetitions.
- They hang below the line, because they fill old gaps.

## Nobody answers

### 8. Now `timeout.pcap`. Your side sends `are you there?`, but a cable is unplugged. How many times is this line sent **again**?

Here somebody moved a cabinet, and a cable was unplugged for some seconds. No answer means no duplicates, either. So TCP can only look at the clock, and try again.

- Open `timeout.pcap`. The filter `tcp.len > 0` leaves only segments with data.
- The line has 15 bytes, `Len=15`. The first one is the original.

**Answer:** `6`

### 9. Look at the times. How many seconds lie between the **last two** of these repetitions?

Compare the pauses: 0.2 seconds, 0.4, 0.8... TCP doubles its patience every time. If the network is overloaded, that gives it air.

- The time is in the second column. Subtract the last two repetitions.
- 16.95 - 10.55

**Answer:** `6.4`

## Repair and proof

### 10. Back to the slow server. On `yard01`, `ethtool -S eth0` counts damaged frames. What is the name of the counter that grows?

Lost packets do not say where they were lost. But a network card knows if frames arrive damaged. The server in the yard shows the counters of its card.

- The window is yard01.
- `ethtool -S eth0`, and look for a line that is not 0 and has the word errors in it.

**Answer:** `rx_crc_errors`

### 11. The cable between `yard01` and `sw2` is damaged. Replace it in the Network Lab

Damaged frames right at the server: the last cable is the first suspect. In real life you would try another cable, too. It is the cheapest test of all.

- The button is called "Replace with a new cable".

### 12. Prove it: get the photo from `yard01` once more, now without a single repetition

Without a measurement, a repair is only a hope. Use the same command as in the beginning, so that you can compare.

```
curl -s -o /dev/null -w '%{time_total}\n' http://yard01/photo.bin
```
