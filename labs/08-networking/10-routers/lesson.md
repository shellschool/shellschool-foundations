# Routers and the way between networks

## What you'll learn
- What the default gateway does
- How to read a routing table
- How to set up a router and write routes
- Why every way needs a way back

## A switch connects devices, a router connects networks
Inside one network, devices find each other with ARP. To another network, nobody can shout across. Somebody has to stand in both, and carry the packets over. That is the **router**. It has one interface and one address in each network.

For the computers, the router is the **default gateway**: the address to which they give everything that is not for a neighbour. It must be in their own network, or they cannot reach it.

```
$ ip r
default via 10.20.4.1 dev eth0
10.20.4.0/24 dev eth0 proto kernel scope link src 10.20.4.21
```

| Line | Means |
|---|---|
| `10.20.4.0/24 dev eth0` | My own network. Directly, through the card eth0 |
| `default via 10.20.4.1` | Everything else: give it to 10.20.4.1 |

Without a default route, you see `Network is unreachable`: the computer has not even sent anything. This is different from `Destination Host Unreachable`, where it tried and nobody answered.

```
sudo ip route add default via 10.20.4.1
```

## The routing table of a router
A router asks for every packet: which line fits the **destination address**? On routers, `show ip route` prints the table:

```
S*    0.0.0.0/0 [1/0] via 203.0.113.1
      10.0.0.0/8 is variably subnetted, 4 subnets, 3 masks
C        10.20.0.0/30 is directly connected, GigabitEthernet0/1
L        10.20.0.1/32 is directly connected, GigabitEthernet0/1
C        10.20.4.0/24 is directly connected, GigabitEthernet0/0
```

| Letter | Meaning |
|---|---|
| **C** | Connected: the router stands in this network itself |
| **L** | Local: the router's own address |
| **S** | Static: written by an administrator |
| **S\*** | The default route, for everything that nothing else fits |
| O, D, B, R | Learned from other routers (OSPF, EIGRP, BGP, RIP) |

Connected networks appear by themselves, as soon as an interface has an address and is up. All others must be written or learned.

### The most exact line wins
Several lines can fit. Then the one with the **longest prefix** wins, because it describes the target most exactly. For 10.20.7.30, the line 10.20.7.0/24 wins against 0.0.0.0/0. The order in the table does not matter.

If no line fits, the router throws the packet away, and tells the sender: `Destination Net Unreachable`.

## Set up a router
The command line is the one from the switch: `enable`, `configure terminal`, `interface`. New are the addresses. The mask is written in the long form.

```
r2> enable
r2# configure terminal
r2(config)# interface GigabitEthernet0/0
r2(config-if)# ip address 10.20.0.2 255.255.255.252
r2(config-if)# no shutdown
```

| Command | Shows |
|---|---|
| `show ip interface brief` | All interfaces with address and state |
| `show ip route` | The routing table |
| `show ip arp` | The neighbours |
| `ping 10.20.0.1`, `traceroute 10.20.4.21` | Tests from the router itself |

In `show ip interface brief`, `administratively down` means that somebody switched the interface off, or that it was never switched on. `up/down` means that it is on, but nobody answers at the other end of the cable.

A line between two routers needs only two addresses. A `/30` (mask 255.255.255.252) is the usual choice.

## Static routes
```
r1(config)# ip route 10.20.7.0 255.255.255.0 10.20.0.2
```
Read it as: to the network 10.20.7.0/24, give the packet to 10.20.0.2. The **next hop** must be a neighbour of this router. The rest of the way is not its business. Each router knows only the next step.

The default route is written with zeros:

```
r2(config)# ip route 0.0.0.0 0.0.0.0 10.20.0.1
```

`no ip route ...` with the same numbers removes a route.

### The way back
Every packet is routed on its own. The answer is a new packet with a new destination, and it needs its own route. If r1 knows the way to the yard, but r2 does not know the way to the office, the ping arrives, and the answer is lost. From the outside it looks as if nothing arrived.

So when two sites are connected, write routes on **both** sides.

### Many routers
With three networks, static routes are fine. With thirty, nobody can do this by hand. Then the routers tell each other what they know, with a routing protocol such as **OSPF** inside a company, and **BGP** between the providers of the internet. They also find another way when a line fails.

## Follow the way
`traceroute` shows every router on the way. How it works is the subject of the next lab. In lines with `* * *`, nobody answered.

```
$ traceroute -n 10.20.7.30
 1  10.20.4.1    0.21 ms
 2  10.20.0.2    0.35 ms
 3  10.20.7.30   0.52 ms
```

## Routers and security
A router is a border. On this border you can check and filter. That is what firewalls do. It also makes routers a target: whoever controls them sees all traffic. Change the default password, allow the administration only from inside, and install updates. For routers that are too old for updates, attackers do not need any skill.

## Walkthrough
1. `ping -c 1 198.51.100.10`: Network is unreachable
2. `sudo ip route add default via 10.20.4.1`
3. On r1: `show ip route`: 10.20.4.0/24 and 203.0.113.0/30, so 2. The line to r2 comes later, when the other end is on
4. 203.0.113.1
5. On r2: `enable`, `configure terminal`, `interface Gi0/0`, `ip address 10.20.0.2 255.255.255.252`, `no shutdown`
6. `interface Gi0/1`, `ip address 10.20.7.1 255.255.255.0`, `no shutdown`
7. On r1: `ping 10.20.0.2`
8. `traceroute -n 10.20.7.30`: the second hop is 203.0.113.1, the internet
9. On r1: `configure terminal`, `ip route 10.20.7.0 255.255.255.0 10.20.0.2`
10. On r2: `ip route 0.0.0.0 0.0.0.0 10.20.0.1`
11. `ping -c 1 yard1`
12. 3
13. /24
14. On both: `end`, `write memory`

## Further reading
- [RFC 1812, Requirements for IP Version 4 Routers](https://www.rfc-editor.org/rfc/rfc1812)
- [ip-route(8) manual page](https://man7.org/linux/man-pages/man8/ip-route.8.html)
- [NIST SP 800-189, Resilient Interdomain Traffic Exchange](https://csrc.nist.gov/pubs/sp/800/189/final)
