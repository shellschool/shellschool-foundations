# The three-way handshake

SYN, SYN-ACK, ACK. Before the first byte of data, two computers agree that both can hear each other. Watch it packet by packet, and learn what it looks like when it fails.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/09-tcp-udp/04-handshake) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Hello, can you hear me?

### 1. Record on `eth0` in the Packet Viewer, load the page `http://web01/` with curl, and click the very first segment of the connection: **[SYN]**

Every TCP connection of the world begins with this one segment. It carries no data, only the wish to connect. Record a connection, and catch it.

```
curl http://web01/
```

### 2. In the tree below, open Transmission Control Protocol. Which value do the **Flags** of this segment have?

The flags are eight switches in one byte. Each has a value, and the values of all switches that are on are added. In the first segment only one is on.

- Open the line Transmission Control Protocol, and look for Flags.
- The value stands in front of the bracket: `Flags: 0x... (SYN)`

**Answer:** `0x002`

### 3. Click the answer of the server. Which **two** flags are set in it?

The server answers with one segment that says two things at once: I confirm yours, and here is mine. So two flags are on.

- It is the next line. Source and destination have changed places.
- In the column Info, the flags stand in square brackets.

**Answer:** `SYN, ACK`

### 4. See it as a picture: Statistics > Flow Graph

A list shows the order, a picture shows the conversation. In the flow graph, each computer is a vertical line, and each arrow is one segment.

- If you see too much, take the button "TCP Flows".

### 5. How many segments go over the cable **before** the first byte of data?

In the picture, look for the first arrow with a length. Everything above it was only the agreement. On a fast network you do not notice it. The next task is about a slow one.

- Count the arrows from the top. The first one with `Len:` is the request of curl.
- SYN, then SYN-ACK, then ACK.

**Answer:** `3`

## Where the time goes

### 6. The page of `www.example` is slow for everybody. How many milliseconds does the handshake alone take?

The server of www.example is far away. SYN there, SYN-ACK back: that is one round trip, and nobody can make it shorter. curl can measure when the handshake is over.

- `-w` prints numbers after the transfer. `%{time_connect}` is the end of the handshake, in seconds.
- `curl -s -o /dev/null -w '%{time_connect}\n' http://www.example/`

**Answer:** `180`

## When it goes wrong

### 7. Ticket 1: knock at port 3306 of `web01` with `nc -zv`, and click the answer in the Packet Viewer

Ticket 1: the error comes at once. Repeat it, and look at what the server really says. A computer with nobody at this port answers very clearly.

```
nc -zv web01 3306
```

### 8. Ticket 2: knock at port 443 of `vault1`, and give it 5 seconds: `nc -zv -w 5 vault1 443`. How many times does your computer send the SYN?

Ticket 2: nothing happens for a long time. vault1 has a firewall that drops everything, without a word. Your computer thinks that its SYN was lost, and tries again.

- `nc -zv -w 5 vault1 443`, and watch the Packet Viewer meanwhile.
- The repetitions are marked `[TCP Retransmission]`. Count them together with the first one.

**Answer:** `3`

### 9. Show only the first segments of connections: use a display filter that finds SYN **without** ACK

In a real recording there are thousands of lines. The first segment of each connection is enough to know who wanted to talk to whom. It has SYN, but not ACK.

- `tcp.flags.syn == 1 && tcp.flags.ack == 0`

## The recording of Paige

### 10. `/srv/captures/morning.pcap` is a recording from the computer of Paige. How does `tcpdump` write the flags of a SYN-ACK?

Servers have no windows, so there you read recordings with tcpdump. It writes the flags as single letters in square brackets. The one for ACK looks strange.

- `tcpdump -n -r /srv/captures/morning.pcap tcp`
- The first line is a SYN, `[S]`. The second line is the answer.

**Answer:** `[S.]`

### 11. Two of her attempts were refused. One was port 3306. Which was the other port?

Search the recording for doors that were shut. A refusal is a segment with RST that comes from the server, directly after a SYN.

- RST is the letter R. Its line comes from `10.20.4.20`, with the port behind the address.
- `tcpdump -n -r /srv/captures/morning.pcap 'tcp[tcpflags] & tcp-rst != 0'`

**Answer:** `5900`

### 12. How many of her connections were really opened? Count the SYN-ACKs in the recording

Only a SYN-ACK proves that somebody was at home. One for each connection that was opened.

- tcpdump can filter for exactly these two flags.
- `tcpdump -n -r /srv/captures/morning.pcap 'tcp[tcpflags] == tcp-syn|tcp-ack'`. The single quotes are important.

**Answer:** `3`
