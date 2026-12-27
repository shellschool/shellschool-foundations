# ICMP, ping and traceroute

## What you'll learn
- What ICMP is, and what its types and codes mean
- How ping and traceroute really work
- To tell apart: silence, unreachable and refused
- What the MTU is, and why only large packets get lost
- How attackers use ICMP, and what a firewall should let through

## The messenger of the network
IP carries packets, but it promises nothing. If a packet cannot be delivered, somebody has to tell the sender. That is the job of **ICMP**, the Internet Control Message Protocol. Its messages travel inside IP packets, just like TCP and UDP, but they carry no data of a program. They have no ports either.

Every message begins with two numbers: the **type** says what kind of message it is, and the **code** says more exactly why.

| Type | Code | Name | Who sends it, and when |
|---|---|---|---|
| **8** | 0 | Echo request | ping asks: are you there? |
| **0** | 0 | Echo reply | The answer, with the same data |
| **3** | 0 | Destination net unreachable | A router without a route |
| **3** | 1 | Destination host unreachable | The last router: nobody answers ARP |
| **3** | 3 | Destination port unreachable | The target itself: no program waits on this UDP port |
| **3** | 4 | Fragmentation needed | A router: too large for the next cable, and I must not cut it |
| **3** | 13 | Administratively prohibited | A firewall that says no politely |
| **5** | 0, 1 | Redirect | A router: there is a shorter way |
| **11** | 0 | Time exceeded | A router at which the TTL has reached 0 |

An error message contains the beginning of the packet that caused the trouble. So the sender knows which of its programs is meant.

## Ping, word by word
```
$ ping -c 1 www.example
PING www.example (198.51.100.10) 56(84) bytes of data.
64 bytes from www.example (198.51.100.10): icmp_seq=1 ttl=60 time=24.4 ms
```

| Part | Means |
|---|---|
| `56(84)` | 56 bytes of data. With 8 bytes for ICMP and 20 for IP, the packet has 84 bytes |
| `icmp_seq=1` | The number of the ping. Missing numbers are lost packets |
| `ttl=60` | The TTL that is left in the **answer** |
| `time=24.4 ms` | There and back. This time is called the **round trip time** |

Useful options: `-c 4` stops after four (on Windows, ping stops by itself), `-t 1` sets the TTL, `-s 1000` sets the amount of data. Careful: on Windows the letters are different. There, `-n 4` is the number, `-i 1` the TTL, `-l 1000` the size, and `-t` means "until I press Ctrl+C".

### What the TTL gives away
Most systems start with a TTL of **64** (Linux, macOS, phones) or **128** (Windows). Every router takes away 1. So an answer with `ttl=60` has probably passed four routers. An answer with `ttl=125` probably comes from a Windows computer behind three routers. It is a hint and no proof, because the start value can be changed.

## Follow the way
The TTL prevents packets from circling for ever. When a router would have to lower it to 0, it throws the packet away and sends **Time exceeded** to the sender. With this, it gives away its own address.

```
$ ping -c 1 -t 1 www.example
From 10.20.4.1 icmp_seq=1 Time to live exceeded
```

`traceroute` uses this on purpose. It sends packets with TTL 1, then 2, then 3, and writes down who complains, until the target itself answers. It sends three packets for each step, so you see three times.

| Program | Sends normally | Note |
|---|---|---|
| `traceroute` (Linux) | UDP to high ports | `-I` uses ICMP, `-T` uses TCP, `-n` leaves out the names |
| `tracert` (Windows) | ICMP echo requests | `-d` leaves out the names |
| `tracepath` | UDP | Shows the MTU as well, needs no root |
| `mtr` | ICMP | Repeats, and counts lost packets for each router |

A line with `* * *` means that nobody answered this step. That is common, and not a fault, as long as later lines appear. Many routers answer slowly or never, because forwarding is more important to them.

## Silence, unreachable, refused
| You see | It means |
|---|---|
| `ping: connect: Network is unreachable` | Your own computer has no route. Nothing was sent |
| `From 10.20.4.21 ... Destination Host Unreachable` | Your own computer got no answer to its ARP question |
| `From 10.20.0.2 ... Destination Host Unreachable` | The router 10.20.0.2 got no answer to its ARP question. So the way up to there works! |
| Nothing at all, 100% packet loss | The request or the answer was thrown away without a word: a firewall, a host that ignores ping, or a missing way back |
| `Connection refused` | The host is alive, and says that no program waits on this TCP port |

Always read **who** sends the message. The address behind `From` tells you how far your packet came.

### No ping does not mean dead
Many servers are set up to ignore echo requests. So ask for the service itself:

```
curl http://web01/                 the web server answers
nc -zv web01 80                    is TCP port 80 open?
sudo arping -c 1 10.20.4.20        a neighbour cannot hide from ARP
```

A good monitoring checks the service and not the ping.

### Closed UDP ports
UDP has no "refused". If a packet comes to a UDP port where no program waits, the computer sends ICMP type 3, code 3. `nc -vzu` then prints nothing, and in the Packet Viewer you see the message. Scanners use this to find open UDP ports: no message means open, or filtered.

## The MTU: how large may a packet be?
The **MTU** (maximum transmission unit) is the largest IP packet that fits through an interface. For Ethernet it is **1500 bytes**. Tunnels and VPNs need some bytes for themselves, so there it is smaller, often between 1380 and 1492.

What happens when a packet is too large for the next cable?

- If it may be cut, a router cuts it into **fragments**, and the target puts them together. This costs time, and one lost piece destroys all.
- If the flag **Don't Fragment** (DF) is set, the router throws it away and sends type 3, code 4: `Frag needed and DF set (mtu = 1400)`. The sender then uses smaller packets. This is **path MTU discovery**, and nearly all TCP connections use it.

To test it, forbid the cutting, and set the size yourself. ping counts only the data, so subtract 28: 20 bytes for IP and 8 for ICMP.

| Packet | Data for `-s` |
|---|---|
| 1500 | 1500 - 28 = **1472** |
| 1400 | 1400 - 28 = **1372** |

```
ping -c 1 -M do -s 1472 scale1     Linux: -M do sets Don't Fragment
ping -n 1 -f -l 1472 10.20.7.40    Windows
tracepath -n scale1                finds the size by itself: pmtu 1400
```

A real computer remembers a smaller size that it has learned for about ten minutes. `sudo ip route flush cache` makes Linux forget it. The computers in this lab do not remember it.

### The black hole
If a firewall on the way throws all ICMP messages away, the sender never hears that its packets are too large. It sends the same ones again and again. The connection opens, because its first packets are small, and then it hangs. This is called an **MTU black hole**. It is the best argument against the rule "block all of ICMP".

On a router, the MTU belongs to the interface:

```
r2(config)# interface GigabitEthernet0/1
r2(config-if)# mtu 1500
```

`show interfaces GigabitEthernet0/1` shows it in the line that begins with MTU.

## ICMP and security
- **Discovery.** A ping to every address of a network shows who is there. This is called a ping sweep, and it is one of the first steps of a penetration test. Do it only with written permission.
- **Smurf.** Pings to a broadcast address with a false sender made whole networks answer one victim. Today routers and hosts ignore them.
- **Tunnels.** The data in an echo is not checked by anybody. Programs can hide a conversation in it. Look for pings with unusual sizes, changing content, or a computer that pings one address all day.
- **Redirect.** A false redirect can lead traffic to an attacker. Servers should ignore type 5.

A sensible firewall lets in echo replies, type 3 and type 11, allows echo requests where they are useful, and limits how many per second. It drops redirects.

## Walkthrough
1. Double-click `eth0` in the Packet Viewer, `ping -c 1 www.example`, click the line Echo (ping) request
2. Type: 8 (Echo (ping) request)
3. `ttl=60`, and 64 - 60 = 4
4. `ping -c 1 -t 1 www.example`: From 10.20.4.1
5. `traceroute -n www.example`: line 3 is 198.51.100.1
6. On pc2: `tracert 198.51.100.10`
7. `ping -c 1 web01`, no answer, then `curl http://web01/`
8. `ping -c 1 10.20.7.99`: From 10.20.0.2
9. `nc -vzu 10.20.7.1 9999`: Type 3, Code 3 (Port unreachable)
10. `ping -c 1 -M do -s 1472 scale1`: Frag needed and DF set (mtu = 1400)
11. 1400
12. `ping -c 1 -M do -s 1372 scale1`
13. On r2: `enable`, `configure terminal`, `interface Gi0/1`, `mtu 1500`
14. `ping -c 1 -M do -s 1472 scale1`

## Further reading
- [RFC 792, Internet Control Message Protocol](https://www.rfc-editor.org/rfc/rfc792)
- [RFC 1191, Path MTU Discovery](https://www.rfc-editor.org/rfc/rfc1191)
- [IANA: ICMP types and codes](https://www.iana.org/assignments/icmp-parameters/icmp-parameters.xhtml)
- [ping(8) manual page](https://man7.org/linux/man-pages/man8/ping.8.html)
