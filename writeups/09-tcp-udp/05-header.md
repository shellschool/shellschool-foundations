# The TCP header and its numbers

Every byte of a TCP stream has a number. Take the header apart, follow the counting on both sides, and read a segment from nothing but hexadecimal digits.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/05-header) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The first segment

### 1. Record on `eth0`, get the file with `curl -O http://web01/plans.txt`, click the first segment, and in its TCP part the line **Sequence Number (raw)**

The counting does not begin at 0. Each connection starts at a random number, so that a stranger cannot guess it. The Packet Viewer hides that and shows small numbers, but the true one stands in the next line.

```
curl -O http://web01/plans.txt
```

### 2. This first segment has options, so its header is longer than usual. How many bytes?

Without options, a TCP header has 20 bytes. The first segment has something to say that can be said only now, so it is longer.

- The line is called Header Length, below the acknowledgment number.
- In the segment with [SYN].

**Answer:** `32`

### 3. Open the options. Which **Maximum segment size** does your computer announce?

With the MSS, your computer says: please do not send me larger pieces. It is worked out from the size of packets that its network card can carry.

- At the end of the TCP part, open the line Options.
- The first option is "Maximum segment size".

**Answer:** `1460`

### 4. In a VPN, only packets of 1400 bytes fit. Which MSS would be right there?

A tunnel wraps every packet into another one, so less space is left inside. If nobody lowers the MSS, small things work and large ones hang. This is a classic fault of VPNs.

- The whole packet may have 1400 bytes.
- 20 bytes for the IP header, 20 bytes for the TCP header, the rest is for data.

**Answer:** `1360`

## Counting bytes

### 5. The first byte of real data is the G of GET. Which relative **sequence number** does this segment have?

Click the segment with the request, the green line with GET. It carries the first real data of the connection. You could expect number 0, but the SYN has already used up one number.

- The field is Sequence Number, the relative one.
- It is a small number.

**Answer:** `1`

### 6. The request has 77 bytes. Which **Ack** number does the server put into its next segment?

The server confirms. It does not say "packet received", it says which byte it expects next. That is more precise, and it confirms everything before it at the same time.

- Look at the first line after GET that comes from 10.20.4.20.
- The request begins at 1 and is 77 bytes long. So its last byte has the number 77.

**Answer:** `78`

### 7. Which Ack number does **your** computer send when it has everything, just before the end of the connection?

At the end, your computer has all the data. Its last number tells you how much that was, without opening a single packet.

- Look for the line [FIN, ACK] that comes from 10.20.4.21.
- The number is behind `Ack=`.

**Answer:** `4165`

### 8. So the server has sent 4164 bytes, but the file has 4000. How long was the HTTP header in front of it?

Now check it. 4165 is the next byte that you expect, so 4164 have arrived. The file has 4000. The rest is what the web server wrote in front of it.

- Take the size of the file away from the number of bytes.
- 4164 - 4000

**Answer:** `164`

### 9. Let the Packet Viewer put the pieces together: right-click a segment of this connection and choose **Follow: TCP Stream**

The file came in several pieces. TCP puts them in order by their numbers, and the program sees one stream. The Packet Viewer can do the same for you. It is the most useful function for investigations.

- Red is what your computer said, blue is what the server said.

## The paper of Lily

### 10. Now the paper of Lily, `~/printout.txt`. For which **destination port** was this segment?

Now without a tool. The digits are hexadecimal, two for each byte. The positions of the fields never change, so a small table is enough to read everything.

- `cat ~/printout.txt`. The destination port is in the bytes 2 and 3.
- The bytes are `0d 3d`. The shell can turn them into a normal number: `echo $((16#0d3d))`

**Answer:** `3389`

### 11. Which **flag** is set in it?

Byte 13 holds the eight switches. Only one is on here, and it tells what happened to this connection.

- Count from 0. Byte 12 is `50`, byte 13 comes after it.
- It is `04`. The list below the digits says what that means.

**Answer:** `RST`

### 12. And how long is its header, in bytes?

The receiver must know where the header ends and the data begins. For that, the header tells its own length, in a small number that counts steps of 4 bytes.

- Byte 12 is `50`. Only the first digit counts.
- 5 times 4.

**Answer:** `20`
