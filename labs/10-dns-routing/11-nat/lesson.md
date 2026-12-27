# NAT in depth

## What you'll learn
- What the router changes, and how it remembers it
- How to set up source NAT and port forwarding
- Why a forwarded port sometimes does not work
- Why NAT is not a firewall

In module 8 you have seen what NAT is good for. Here you build it.

## One address for many
Addresses such as 10.20.4.21 are private. Thousands of networks use them, so nobody on the internet knows the way back to yours. Providers throw packets with such a sender away. **NAT** (network address translation) exchanges the address at the border. As many computers share one address, the port is changed, too, if necessary. This is exactly called **PAT**, **NAPT**, or on routers **overload**.

```
inside                             r1                          outside
10.20.4.21:43369  ---------->  203.0.113.2:43369  ---------->  198.51.100.10:80
10.20.4.21:43369  <----------  203.0.113.2:43369  <----------  198.51.100.10:80
```

The computer inside knows nothing of it. The server outside sees only 203.0.113.2.

## The table
The router writes a line for each connection. When an answer comes, it looks for the line and changes the address back.

```
r1# show ip nat translations
Pro  Inside global         Inside local          Outside local         Outside global
tcp  203.0.113.2:43369     10.20.4.21:43369      198.51.100.10:80      198.51.100.10:80
```

| Column | Is |
|---|---|
| **Inside local** | The computer inside, as it is called inside |
| **Inside global** | The same computer, as the world sees it |
| **Outside global** | The server outside |
| **Outside local** | The server outside, as it is called inside. Nearly always the same |

If two computers inside use the same port to the same server, one of them gets another outside port. This router takes the first free one, beginning at 1024. The computer does not notice.

### Lines disappear
Each line takes memory, so unused ones are deleted after a while: ping after 1 minute, UDP after 5 minutes, TCP after 24 hours or shortly after its end. The exact times differ between routers. Programs that keep a connection open for long send a small sign of life now and then, so that their line is not deleted.

For investigators, this table is important: outside there is only one address. **Who** was behind it at 11:30 can be said only by somebody who has logged the ports.

## Set up source NAT
Three things: which side is inside, which one is outside, and who may be translated.

```
r1(config)# interface Gi0/0
r1(config-if)# ip nat inside
r1(config-if)# interface Gi0/1
r1(config-if)# ip nat outside
r1(config-if)# exit
r1(config)# access-list 1 permit 10.20.4.0 0.0.0.255
r1(config)# ip nat inside source list 1 interface Gi0/1 overload
```

The access list is not a filter here, only a list of names: whoever is permitted is translated. The mask is turned round (**wildcard**): 0.0.0.255 means, the last eight bits do not matter. Everybody who is missing in the list goes out with his private address, and never gets an answer.

On a Linux router, one line does the same: `iptables -t nat -A POSTROUTING -o eth1 -j MASQUERADE`.

## A door from outside: port forwarding
A packet from outside that belongs to no line in the table is for nobody. So a server inside cannot be reached. If it should be, you write a fixed line, a **port forwarding** (destination NAT):

```
r1(config)# ip nat inside source static tcp 10.20.4.20 80 interface Gi0/1 8080
```

Read: TCP, the inside server 10.20.4.20 port 80, outside it is port 8080 of Gi0/1. From now on, **everybody in the world** can reach this server at `203.0.113.2:8080`. Another port than 80 hides nothing: scanners try them all, every day.

| It does not work? | Reason |
|---|---|
| From outside it works, from inside not | Many routers do not translate packets that come from inside and go to their own outside address (**hairpin**). Inside, use the private address |
| Nobody gets in | Is the outside address of your router really public? See below |
| The server answers nobody | It has no gateway, so it does not know the way back |

### NAT behind NAT
Public addresses are rare. So many providers translate again, for hundreds of customers together: **carrier-grade NAT** (CGNAT). You recognise it by the outside address of your own router: it begins with 100.64 to 100.127 (`100.64.0.0/10`), or is private. A port forwarding on your router then waits for packets that never arrive. You would need the help of the provider, a tunnel, or IPv6.

## Why NAT is not a firewall
"We have NAT, so nobody gets in." This is half true, and dangerous.

- **It lets everything out.** Malicious programs call home by themselves, and the answers come back in.
- **A forwarded port is open to all**, and some devices open ports by themselves (**UPnP**). Switch UPnP off in a company.
- **IPv6 needs no NAT.** Every device has a public address. If nobody filters IPv6, the camera that is hidden behind NAT with IPv4 is open to the world with IPv6.
- **It does not judge.** It drops only what it cannot assign. There are no rules, and no log.

A firewall decides on purpose: who may talk to whom. That you set up in module 13. For IPv6, the simplest rule is the same that people expect from NAT: nothing new comes in from outside.

## Other kinds
| Kind | What it does |
|---|---|
| Static NAT, one to one | One outside address belongs to exactly one computer inside |
| Pool | A few outside addresses for many computers |
| Destination NAT, load balancer | One outside address, many servers behind it |
| NAT64 | Computers with only IPv6 reach servers with only IPv4 |

## Walkthrough
1. `tcpdump -n -r /srv/captures/outside.pcap`: 203.0.113.2
2. On r1: `interface Gi0/0`, `ip nat inside`, `interface Gi0/1`, `ip nat outside`
3. `ip nat inside source list 1 interface Gi0/1 overload`. On pc1: `ping -c 1 198.51.100.10`
4. `curl http://www.example/`: 203.0.113.2
5. `show ip nat translations`: Inside local
6. pc2 gets port 1024
7. `interface Gi0/2`, `ip nat inside`, `exit`, `access-list 1 permit 10.20.30.0 0.0.0.255`
8. `ip nat inside source static tcp 10.20.4.20 80 interface Gi0/1 8080`. On out1: `curl http://203.0.113.2:8080/`
9. On out1: `curl http://[2001:db8:4::60]/`: CRANE CAMERA
10. `ping -c 1 198.51.100.10`, `sleep 120`, then the table: 0
11. On r9: `show ip interface brief`: 100.64.7.2
12. On r1: `end`, `write memory`

## Further reading
- [RFC 3022, Traditional IP Network Address Translator](https://www.rfc-editor.org/rfc/rfc3022)
- [RFC 6598, the shared address space 100.64.0.0/10](https://www.rfc-editor.org/rfc/rfc6598)
- [RFC 4864, local network protection for IPv6](https://www.rfc-editor.org/rfc/rfc4864)
