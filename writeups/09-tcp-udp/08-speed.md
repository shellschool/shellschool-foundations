# How fast may I send?

A fast server must not drown a slow logger, and ten thousand downloads must not choke the internet. TCP has two brakes for that. Find out which one is slowing you down.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/08-speed) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The window of the receiver

### 1. Record on `eth0`, get `cargo.bin` from `files01` with `curl -O`, and click one of **your** [ACK] segments in the middle. By which **scaling factor** must the window be multiplied?

Your computer tells the server in every segment how much space it has. The number in the header is small, because it must be multiplied. The factor was agreed on in the handshake.

- Record, then `curl -O http://files01/cargo.bin`. Click a line with `[ACK]` and `Len=0` that comes from 10.20.4.21.
- Open Transmission Control Protocol. Three lines in a row are about the window.

**Answer:** `128`

### 2. The header says Window: 502. How many bytes may the server send you before it must wait?

Multiply, and you have the amount that the server may send without waiting. After every ACK, the window moves on.

- The shell calculates: `echo $((502 * 128))`
- The Packet Viewer shows the same as "Calculated window size".

**Answer:** `64256`

## The slow logger

### 3. Now send the same file to the old logger: `nc -N logger1 5000 < cargo.bin`. Keep recording

The old logger can write only 20 kilobytes in a second. Your computer is a thousand times faster. Send it the file, and look at what happens in the recording.

```
nc -N logger1 5000 < cargo.bin
```

### 4. It takes long. Look for the reason with the display filter `tcp.analysis.zero_window`

Is the network slow, or the computer behind it? The recording answers this question. When the buffer of the logger is full, it says so.

- Type it into the line above the list, and press Enter.

### 5. Which address says "my window is 0, please wait"?

The side that sends the zero is the side that cannot keep up. So the culprit gives its own name.

- Look at the column Source of the lines that are left.
- All of them come from the same address.

**Answer:** `10.20.4.46`

### 6. Take the filter away, click a packet of this connection, and open Statistics > TCP Stream Graphs > **Window Scaling**

The graph shows both sides: green is the space that the logger reports, blue is what is on the way. Where green touches the ground, everything stops.

- You should see steps, because the space is given back in portions.

## The unknown way

### 7. Open `/srv/captures/faraway.pcap`. The server is 100 ms away. How many segments **with data** does it send in the first burst after your GET?

The other recording comes from a server far away. It has a large window from you, and still it does not send everything at once. It does not know the way, and begins with caution.

- Open `faraway.pcap`, and filter `ip.src == 198.51.100.10 && tcp.len > 0`.
- Look at the times. Many lines begin with 0.200. Then comes a pause until 0.300.

**Answer:** `10`

### 8. And how many in the second burst?

Now the answers have come back: ten confirmed segments, nothing lost. So the server becomes braver. Count the next group.

- The lines whose time begins with 0.300.
- If you do not want to count: the number before the group and the number after it are in the first column.

**Answer:** `20`

### 9. `pc2` holds a connection to `files01`. `ss -ti` there shows its inner values. Which algorithm for congestion control stands at the beginning?

The congestion window is in no packet. Only the sender knows it, and `ss -i` lets you look inside. The backup of Lily keeps such a connection open.

- The window is pc2. `-t` for TCP, `-i` for the information inside.
- `ss -ti`. The second line begins with the name of the algorithm.

**Answer:** `cubic`

## The chart of Lily

### 10. A line has 100 Mbit/s, and an answer takes 0.1 seconds. How many **bytes** must be on the way at the same time to fill it?

A long line is like a long pipe: it must be full, or nothing comes out at the end. Calculate how much fits in.

- First turn bits into bytes: divide by 8.
- 100,000,000 / 8 = 12,500,000 bytes in one second. In 0.1 seconds, it is a tenth of that.

**Answer:** `1250000`

### 11. The chart of Lily: how long does `http://www.example/chart.bin` take?

Now measure what Lily complains about. The file has 3 million bytes. A line with 1000 Mbit/s could carry it in 0.03 seconds.

```
curl -s -o /dev/null -w '%{time_total}\n' http://www.example/chart.bin
```

### 12. Somebody has limited the receive buffer of your computer. Find the setting `net.ipv4.tcp_rmem`, and give it the usual values back

Read the note about the tuning. The third number is the largest buffer that Linux may use for one connection. Somebody has set it to 64 KB, "to make it faster". For near servers nobody noticed.

```
cat ~/tuning.txt
sudo sysctl -w net.ipv4.tcp_rmem="4096 131072 6291456"
```

### 13. Load the chart again. Now it takes less than half the time

Measure again with the same command. The first round trips are still slow, because slow start begins with ten segments again. But after that, nobody stops it at 64 KB.

```
curl -s -o /dev/null -w '%{time_total}\n' http://www.example/chart.bin
```
