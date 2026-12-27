# Capture filters: record only what you need

On a busy server a recording of everything is useless after a minute. Write filters by address, port, protocol, flag and even by single bytes, and avoid the mistakes that make people miss the important packet.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/12-packet-analysis/03-capture-filters) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Who and where

### 1. The recording `/srv/captures/office.pcap` has more than 1400 packets. How many of them have to do with Tyler's computer, 10.20.4.45?

The most important filter is a single address. If one computer has a problem, record this computer, and all its protocols. The fault is often not where you think.

- The word is `host`, followed by the address.
- `tcpdump -n -r /srv/captures/office.pcap --count 'host 10.20.4.45'`

**Answer:** `219`

### 2. And how many of them did Tyler's computer **send**?

What does he send, and what does he get? The direction is one of the first questions when somebody suspects that data is leaving the house.

- Put `src` in front: source.
- `tcpdump -n -r /srv/captures/office.pcap --count 'src host 10.20.4.45'`

**Answer:** `109`

### 3. How many DNS packets are there? Filter by the port

A port stands for a service, as long as everybody keeps to the rules. DNS uses port 53. The filter counts questions and answers, because port 53 is on one side of both.

- The word is `port`.
- `tcpdump -n -r /srv/captures/office.pcap --count 'port 53'`

**Answer:** `80`

### 4. Look at the traffic with the network 192.0.2.0/24, but without port 443. Tyler's computer knocks there at an unusual TCP port and gets no answer. Which port?

Whole networks can be filtered, too. Companies often own such a block of addresses. And "all except the known" is a good way to find something odd.

- Combine two conditions: the network, and not port 443.
- `tcpdump -n -r /srv/captures/office.pcap 'net 192.0.2.0/24 and not port 443'`

**Answer:** `8443`

## Combine

### 5. How many packets are **neither** port 80 nor port 443?

Web traffic makes up most of it. If you take it away, the rest is small enough to read. "Neither nor" sounds easy, but many people write it wrong.

- Both conditions must be true: not 80, **and** not 443.
- `tcpdump -n -r /srv/captures/office.pcap --count 'not port 80 and not port 443'`

**Answer:** `225`

### 6. How many packets of Mary's computer (10.20.4.41) belong to web traffic, port 80 **or** 443?

This is the trap in which most people land. Without brackets the filter is valid, tcpdump does not complain, and the result is wrong by a factor of nine.

- `and` and `or` have the same rank, and are read from left to right.
- Brackets around the two ports, and single quotes around everything.

**Answer:** `112`

## Flags and bytes

### 7. Count the ping questions and the ping answers. How many questions got **no** answer?

If two numbers do not agree, something is missing. This works with pings, with DNS, with every kind of question and answer.

- Count twice, once with `icmp-echo`, once with `icmp-echoreply`.
- `tcpdump -r /srv/captures/office.pcap --count 'icmp[icmptype] == icmp-echo'`

**Answer:** `1`

### 8. Every new TCP connection begins with a packet that has SYN set, but not ACK. How many of these packets are there?

This filter gives you the list of all attempts to connect, also those that failed. On a server it is the fastest answer to the question who talks to it.

- The first packet has SYN, and the ACK bit is not set.
- `'tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn'`

**Answer:** `66`

### 9. One connection was refused with a RST. Which port on web01 is closed?

A closed port answers with RST: nobody is listening here. A few of them are normal. Hundreds within a minute mean that somebody tries doors.

- The filter is `'tcp[tcpflags] & tcp-rst != 0'`.
- The RST comes from the server. So the closed port stands in front of the arrow.

**Answer:** `8080`

### 10. Somebody sent a web form. Such a request begins with `POST`. Find it with a filter for the first four bytes of the content. Which address sent it?

Ports can be chosen freely, but a language gives itself away by its first word. In this way you find web forms, and also SSH on a port where nobody expects it.

- `tcp[20:4]` are the first four bytes of the content.
- `'tcp[20:4] = 0x504f5354'`

**Answer:** `10.20.4.42`

## On the network card

### 11. Now on the network card. Record 5 packets that web01 **sends** from port 80, nothing else

In a file you can try as often as you like. On the card you have one chance. Say clearly which side and which port you mean.

```
sudo tcpdump -n -i eth0 -c 5 'src host web01 and src port 80'
```

### 12. Before a long recording, test your filter. Type one with a mistake, for example `'port 80 and'`, and read what tcpdump says

It is better to know the error message before you need it. A filter is translated before the recording begins, so a mistake shows at once and costs you nothing.

```
tcpdump -r /srv/captures/office.pcap 'port 80 and' || true
```

### 13. The Packet Viewer knows the same language, but only before the start. Enter `port 80 and not host 10.20.4.2` as the capture filter, and start on eth0

In the window, the capture filter stands above the list of the network cards. It turns green when it is valid. After the start it cannot be changed any more. The line above the packet list is for the other language.

- Every few seconds, a visit to web01 appears.
