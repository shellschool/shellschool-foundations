# UDP, send and forget

## What you'll learn
- What UDP adds to IP, and what it leaves out on purpose
- The four fields of the UDP header
- When UDP is the better choice, and which services use it
- Why a test of a UDP port is hard to read
- How forged senders and chatty services turn UDP into a weapon

## Almost nothing, and that is the point
**UDP** is the User Datagram Protocol. Its official description from 1980 has three pages. IP brings a packet to a computer. UDP adds the ports, so that it reaches the right program, and a checksum against damage. That is all.

A packet of UDP is called a **datagram**. Think of a postcard: you write the address, throw it into the box, and go on with your day. You get no receipt. If it is lost, nobody tells you. If you write three, the third one may arrive first.

| | UDP | TCP |
|---|---|---|
| Before the first data | nothing | a handshake, one round trip |
| Lost packets | stay lost | are sent again |
| Order | as they come in | always the right one |
| Speed limit | none, the program must be careful itself | adapts to the network |
| Borders of messages | one send is one datagram | a stream of bytes without borders |
| To many receivers at once | possible (broadcast, multicast) | no |
| Header | 8 bytes | 20 to 60 bytes |

"Unreliable" is the usual word for it. It does not mean that UDP is bad. It means: no promise.

## The header, 8 bytes
```
 0               16              31
+---------------+---------------+
|  Source port  |   Dest. port  |
+---------------+---------------+
|    Length     |   Checksum    |
+---------------+---------------+
|  Data ...
```

| Field | Bytes | Means |
|---|---|---|
| Source port | 2 | The program that sent it. The answer goes there |
| Destination port | 2 | The program that should get it |
| Length | 2 | Header and data together, so at least 8 |
| Checksum | 2 | Finds damage. It covers the data, the header and the IP addresses |

Look for what is missing: no number, no flag, no "I have got it". In the Packet Viewer, the UDP part of the tree fits on a few lines.

## Who uses it, and why
| Service | Port | Why UDP |
|---|---|---|
| DNS | 53 | One small question, one small answer. A handshake would take longer than the work |
| DHCP | 67, 68 | The computer has no address yet, and must shout to everybody |
| NTP | 123 | The time should arrive now, not after a repetition |
| SNMP, syslog | 161, 514 | Thousands of small messages from many devices |
| Telephone and video | many | A late sound is worth nothing |
| Games | many | Only the newest position counts |
| VPN (WireGuard), QUIC | 51820, 443 | They do their own, modern version of reliability |

The rule: UDP is good when the answer is small, when the newest data makes the old one worthless, or when the program wants to do the work of TCP in its own way.

### Lost and nobody complains
If a program needs to know about losses, it has to count by itself. That is why many UDP programs write a number into every message. The receiver sees `pos 12` and then `pos 15`, and knows that two are gone. The position of a buoy is a good case for UDP: three seconds later comes a new one. Money transfers are a bad case.

## Testing a UDP port
With TCP, an open port says hello, and a closed one says no. UDP has no hello:

| What is there | What comes back |
|---|---|
| A program that answers | Its answer |
| A program that does not like your question | **Nothing** |
| No program | ICMP Port Unreachable, from the target itself |
| A firewall that drops | **Nothing** |

With UDP, nc cannot know when the other side has finished. `-w 1` ends it after one second without an answer.

So silence has two meanings. `nc -zvu` prints `succeeded!` whenever no error comes back, and that can be wrong. The port scanner nmap is more careful, and writes `open|filtered`: open, or a firewall, I cannot tell. If you can, look on the computer itself with `ss -uln`. And remember that a scan of many UDP ports is slow, because Linux sends these ICMP errors only at a limited rate.

## When UDP becomes a weapon
Anybody can write any sender address on a postcard. With TCP this fails, because the handshake needs an answer that really arrives. UDP has no handshake, so a server believes the address in the packet. Attackers use this for **amplification**:

1. The attacker sends a small question to a public UDP service.
2. As the sender, he writes the address of his **victim** (this is called **spoofing**).
3. The server sends its large answer to the victim, who never asked.
4. With thousands of such servers, a few megabits become terabits.

How dangerous a service is depends on its factor: bytes out for each byte in. DNS and NTP servers with bad settings reach 30 to 500, and a service called memcached reached 51,000 in 2018. Ancient test services such as **chargen** (port 19) send up to 512 characters for a single one.

What helps:

- **Switch off** what nobody uses. Old test services (echo 7, discard 9, chargen 19) have no place in a network of today.
- **Do not let the whole internet ask.** A DNS server for the office answers only the office.
- **No forged senders out of your network.** Routers of providers should drop packets whose sender cannot be right. This rule has a name, **BCP 38**.
- A victim cannot stop it alone. The provider has to filter before the line is full.

## Walkthrough
1. Packet Viewer, double-click `eth0`. Then `echo "pier 4" | nc -u -w 1 radio1 5000`, and click the datagram
2. Open User Datagram Protocol: Length
3. Length minus data
4. `echo "pier 4" | nc -N radio1 5000`, then Statistics > Conversations
5. `nc -zvu radio1 5000-5003`
6. Window radio1: `ss -uln`
7. `tcpdump -n -r /srv/captures/buoy-sent.pcap udp`
8. The same with `buoy-got.pcap`
9. `tcpdump -A -r /srv/captures/buoy-got.pcap udp`, and compare the numbers
10. Look for a number that was sent twice
11. `echo -n x | nc -u -w 1 old1 19 | wc -c`
12. Window old1: `sudo systemctl disable --now chargen`

## Further reading
- [RFC 768: User Datagram Protocol](https://www.rfc-editor.org/rfc/rfc768)
- [RFC 8085: UDP usage guidelines](https://www.rfc-editor.org/rfc/rfc8085)
- [UDP-based amplification attacks, CISA](https://www.cisa.gov/news-events/alerts/2014/01/17/udp-based-amplification-attacks)
