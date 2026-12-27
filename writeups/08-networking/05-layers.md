# Layers and packets

Record real traffic, open a packet envelope by envelope, and see where OSI and TCP/IP live in the bytes. Your first steps with a packet analyser.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/08-networking/05-layers) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Record

### 1. Start a capture on your network card `eth0` in the Packet Viewer

A packet analyser writes down every frame that passes a network card. First you tell it which card. The curve next to a name shows that something is connected there.

- Double-click `eth0`.
- The packet list opens, and stays empty until something happens.

### 2. Ping `web01` once. Then open the first **ICMP** packet in the list

Now something has to happen on the cable. The first lines are ARP and DNS, because your computer has to find web01 first. They belong to every beginning. The ping itself is called **ICMP**.

```
ping -c 1 web01
```

## Open the envelopes

### 3. Open the line **Ethernet II**. Which type number stands for IPv4?

The tree shows the layers from the outside to the inside. **Ethernet II** is the outer envelope, for the next device on the cable. One field says what is in it.

- Click the small arrow in front of "Ethernet II" in the packet details.
- Look at the third line, Type.

**Answer:** `0x0800`

### 4. Open **Internet Protocol Version 4**, and click the field Time to Live

Inside Ethernet is the IP packet. **Time to Live** is a counter: every router takes away 1, and at 0 the packet is thrown away. When you click a field, its bytes are marked on the right. This one has only a single byte.

- Click `Time to Live: 64`.
- In the bytes, `40` is marked.
- That is 64 in hexadecimal.

### 5. Hide everything except ping: use the display filter `icmp`

You will often have thousands of lines. A **display filter** hides what you do not need. Nothing is deleted. The field becomes green when the filter makes sense.

- Type `icmp` and press Enter.

### 6. Clear the filter, get the page with `curl http://web01/`, and open the packet with **GET**

Now a web page. Clear the filter first, or you will not see it. `curl` asks for the page. Before the request, you see three packets with SYN and ACK: TCP opens a connection. The request itself has the protocol HTTP.

```
curl http://web01/
```

## The transport layer

### 7. Look at the tree of this packet from top to bottom. Which protocol stands between IP and HTTP?

Read the tree from top to bottom: Ethernet brings the frame to the next device, IP brings the packet to the right computer. The next layer brings the data to the right **program**, and makes sure that everything arrives.

- Look at the packet with GET. Which line stands below "Internet Protocol Version 4"?
- Its long name is Transmission Control Protocol.

**Answer:** `tcp`

### 8. To which port of the server is the request sent?

A server can run many programs at the same time. The **port** says which one is meant. The sender has a port as well, a random high number, so that the answer finds the way back.

- Open the line "Transmission Control Protocol".
- The second field is "Destination Port".

**Answer:** `80`

### 9. How many bytes of envelope are around the HTTP request? Add Ethernet, IPv4 and TCP

Every layer costs a few bytes. Click a line in the tree, and the status bar at the bottom says how long this part is. Three envelopes are around the request.

- Click "Ethernet II", then "Internet Protocol Version 4", then "Transmission Control Protocol", and read the status bar.
- 14 bytes, 20 bytes, and 20 bytes.

**Answer:** `54`

### 10. Follow the TCP stream of this connection. In which locker is the spare key?

You do not have to read a page packet by packet. **Follow TCP Stream** puts the pieces together. Somebody has left a comment in the page. A browser does not show it, but it is on the cable, for everybody to read.

- Right-click the packet with GET. On a phone, use the menu **Analyze**.
- Choose "Follow: TCP Stream". Your request has one colour, the answer another.

**Answer:** `7`

## Near and far

### 11. Ping `www.example`, and open the request. The IP address belongs to a server far away. To which device does the **destination MAC address** belong?

www.example is on the other side of the sea. Your computer cannot reach it directly, so it gives the packet to somebody who knows the way. The IP address names the end of the journey, and the MAC address only the next stop.

- `ping -c 1 www.example`, then open the ICMP request in the list, and there the line Ethernet II.
- The destination is 00:1b:21:77:00:01. `ip n` tells you which IP address belongs to it.

**Answer:** `r1`

### 12. Which protocols are in your capture? Open the Protocol Hierarchy in the menu Statistics

Before you look at single packets, get an overview. The hierarchy shows which protocols are in the capture, and how much of it they make up. In an unknown capture, this is a good first step.

- Statistics, then **Protocol Hierarchy**.

### 13. Save the capture as `~/capture.pcap`

A capture is evidence. Save it, and you can look at it again tomorrow, or give it to a colleague. The format `.pcap` is understood by all tools of this kind.

- Save it as `/home/learner/capture.pcap`.
- `tcpdump -r ~/capture.pcap` can read it, too.
