# The network is slow. Is it?

Five people say the same sentence, and mean five different faults. Packets carry a clock. Read it, and you can tell a slow server from a bad cable, a long way and a full disk.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/10-slow-network) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## The way

### 1. First an overview: how far away are the servers? One of them needs more than 0.1 seconds for the first round trip (`tcp.analysis.initial_rtt`). What is its address?

Before you search for faults, look at the map. The first round trip of each connection shows how far away a server is, because the system answers it without asking any program.

- Type the filter `tcp.analysis.initial_rtt > 0.1`.
- All these packets belong to one connection. Which address outside?

**Answer:** `192.0.2.150`

## Mary and Lily

### 2. Now Mary. Choose any answer of web01 (`http.response`) and find the line **Time since request** at the end of the HTTP part. Make it a **column**

The viewer has already measured how long each answer took. As a column, this number becomes a list that you can sort.

- Choose **Apply as Column**.

### 3. How many answers in the recording took longer than one second?

Most pages come in a few milliseconds. Some do not. Look at which ones.

- Click the title of the new column to sort by it.
- Or filter `http.time > 1`.

**Answer:** `4`

### 4. Look at Mary's request for `/berths?week=50` and the two packets after it in this connection. web01 confirms the request at once. When does the answer begin? Is the **network** or the **server** slow?

The quick confirmation is the proof. The request was there after half a millisecond. What happened afterwards, happened inside the server.

- Filter `http.request.uri contains "week=50"`, then right-click, Conversation Filter, TCP.
- After the GET, an ACK comes at once. Then a pause of 4.8 seconds, and then the page.

**Answer:** `server`

### 5. Lily: filter `dns && ip.addr == 10.20.4.44`. How many seconds does her computer wait before it asks another DNS server?

Lily says: each **new** website is slow, then it is quick. That is a good description. What does a computer do only at the first visit?

- Compare the times of two questions for the same name.
- The first question goes to one server, the second one later to another.

**Answer:** `5`

### 6. Which DNS server never answers?

A computer always asks the first server in its settings first. If that one is switched off, you wait each time.

- Which server gets questions, but never appears in the column Source?

**Answer:** `10.20.4.3`

## Paige and Owen

### 7. Paige: `tcp.analysis.retransmission` shows the pieces that had to be sent again. How many are there?

Each of these packets was sent twice, and the browser had to wait each time. In twelve minutes of the whole office there should be only a handful.

- Filter `tcp.analysis.retransmission`.
- The status line counts them. Fast retransmissions belong to them.

**Answer:** `27`

### 8. All of them go to Paige. From how many **different servers** do they come?

If one server was bad, only its connections would have losses. If the internet line was bad, the servers in the house would be fine. Find out what they have in common.

- Look at the column Source.
- web01, files01, and 198.51.100.66 outside.

**Answer:** `3`

### 9. Owen: one computer says "stop, my buffer is full" (`tcp.analysis.zero_window`). Which address?

A sender that waits looks like a slow network. In fact it was asked to wait, very politely, and in writing.

- Filter `tcp.analysis.zero_window`.
- The one who sends this packet has no space left. Look at Source.

**Answer:** `10.20.4.35`

### 10. It opens the window again with a **Window Update**. How long did the longest stop last, in seconds?

Between Zero Window and Window Update, no data flows. Owen sees a progress bar that stands still.

- Filter `tcp.analysis.zero_window || tcp.analysis.window_update`.
- There are four stops. Calculate the time from the first ZeroWindow of each one to its Window Update.

**Answer:** `3.2`

## Martin

### 11. Martin and the server at 192.0.2.150: which **calculated window size** does Martin's computer offer, once the connection stands?

No losses, no thinking server, and Martin's line is fast. So how much may be on the way at one time? His own computer decides that.

- Filter `ip.dst == 192.0.2.150`, and choose one of the later packets.
- In the TCP part: `[Calculated window size: ...]`

**Answer:** `65535`

### 12. Only this many bytes may be on the way, and one round trip takes 0.18 seconds. How many **kilobytes per second** are possible at most?

Now a calculation that explains many complaints about "slow" connections to other continents. A faster line would change nothing.

- Bytes per round trip, divided by the time of a round trip.
- 65535 / 0.18 = 364083 bytes per second

**Answer:** `364`

### 13. Fill in the **report** for Tyler: five complaints, five causes

Five sentences with the same words, five causes, and five different people who can help. That is what this kind of analysis is for.

- Owen: the side that sends Zero Window.
- Martin: **window and way**, not the line.
