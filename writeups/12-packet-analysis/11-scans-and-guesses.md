# Somebody tries every door: scans and password guessing

On Wednesday evening the meeting room was empty, but a small computer in it was busy. Follow it from the first question to the first door that opened. One of the patterns is so typical that you will recognise it from now on.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/11-scans-and-guesses) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who is there

### 1. Filter `arp.opcode == 1`. One computer asks for nearly every address of the network, one after the other. Which IP address has it?

A normal computer asks for two or three neighbours: the router, the name server, the printer. Here somebody goes from house to house.

- Type the filter `arp.opcode == 1`, and scroll through the list.
- Behind **Tell** stands the one who asks.

**Answer:** `10.20.4.77`

### 2. It is not in Tyler's list. But it asked for its address by **DHCP**, and introduced itself. Under which name?

The device wanted an address like every other one. In its request stand the MAC address and a name, which its owner has chosen.

- Filter `dhcp`. There are two packets.
- Open the first one, and the option **Host Name** (12).

**Answer:** `meeting-pi`

### 3. How many computers answered it? Filter the ARP **replies** to this address

Each answer is one entry in its map of our network. It took two seconds.

- Now the replies: opcode 2.
- `arp.opcode == 2 && arp.dst.proto_ipv4 == 10.20.4.77`

**Answer:** `12`

## Which doors

### 4. Now the ports. Open **Statistics > I/O Graphs** and add a graph for beginnings of connections: `tcp.flags.syn == 1 && tcp.flags.ack == 0`. Look for the peak

Beginnings of connections are quiet over the day: a few per minute. A scan makes a tower that you can see from the other end of the room.

- Press Enter.
- Six small towers stand close together after 370 seconds.

### 5. On how many different computers did it knock? Filter the same SYN packets with the source 10.20.4.77

It did not knock everywhere. It chose some addresses from its map, probably those that looked like servers.

- Take the filter of the graph, and add `&& ip.src == 10.20.4.77`.
- Statistics > Conversations, tab IPv4, and tick **Limit to display filter**.

**Answer:** `6`

### 6. An open port answers with SYN and ACK. How many **different** ports of files01 (10.20.4.30) were open for the scanner?

Now read the result of the scan with the eyes of the scanner. Every SYN-ACK is an open door that he writes down.

- `tcp.flags == 0x012` means exactly SYN and ACK. Add the source 10.20.4.30 and the destination 10.20.4.77.
- Port 22 appears many times, because it comes back to it later. Count each port once.

**Answer:** `3`

### 7. What does the scanner send after such an answer, instead of the ACK that everybody else sends? Give the name of the flag

A normal program says thank you with an ACK, and begins to talk. This one slams the door before anybody has seen it. The web server writes nothing into its log.

- Choose a SYN-ACK to 10.20.4.77 from the time of the scan. Right-click, Conversation Filter, TCP.
- Only three packets: SYN, SYN-ACK, and one more from the scanner.

**Answer:** `rst`

### 8. Five of the six computers refuse closed ports with RST. One says **nothing** at all, because a firewall drops the packets. Which address?

Closed doors answer with RST. A firewall that drops packets makes the scanner wait and guess. Both are safe, but they look different in the recording.

- Filter the refusals to the scanner: `tcp.flags.reset == 1 && ip.dst == 10.20.4.77`
- Five addresses appear in the column Source. Compare with the six targets.

**Answer:** `10.20.4.1`

## Which key

### 9. At 18:31 it tries the login page of web01. How many times does it send the form (`http.request.method == "POST"`) altogether?

After the scan comes a pause of five minutes. Then it goes to the login page. Martin was at this page, too, and mistyped his password once. Do not count him.

- `http.request.method == "POST" && ip.src == 10.20.4.77`

**Answer:** `28`

### 10. Look at the forms. Many names, but how many different **passwords**?

This is the difference between brute force and spraying. Nobody was locked out, because each account had only one or two wrong tries.

- Open the part **HTML Form URL Encoded** in some of these packets, or add the field as a column.
- First fourteen names with the same password, then the names again with another one.

**Answer:** `2`

### 11. The server says 401 for wrong. Once it answers the device with **302** and sends it on to `/desk`. Which user name was it?

27 times no, once yes. An alarm that only counts wrong logins would have been silent about the important one.

- Filter the answer: `http.response.code == 302 && ip.dst == 10.20.4.77`
- Right-click, Follow, HTTP Stream. The form stands in the request above it.

**Answer:** `reception`

## The encrypted door

### 12. Then SSH on files01. It is encrypted, but 26 connections look alike, and one is much longer and larger. At what time did this one begin?

You cannot read a single user name here. But 26 conversations have the same size, almost to the byte. Number 27 is fifteen times as large, and lasts more than a minute.

- Statistics > Conversations, tab TCP, sort by Bytes. Or filter `tcp.dstport == 22 && tcp.flags.syn == 1 && ip.src == 10.20.4.77`.
- Show the time of day: View > Time Display Format, UTC Time of Day. Look at the last line.

**Answer:** `18:44`

### 13. Save the evidence: only the packets of this device, by its **MAC address**, in `/home/learner/evidence.pcapng`

The box is off, but Tyler needs the evidence for the police and for the log comparison. Take the MAC address, not the IP address: then ARP and DHCP are included, too.

```
tshark -r /srv/captures/wednesday-evening.pcap -Y 'eth.addr == b8:27:eb:3a:51:07' -w /home/learner/evidence.pcapng
```
